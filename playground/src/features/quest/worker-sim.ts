/**
 * Main-thread handle for the Quest worker.
 *
 * Wraps the typed `postMessage` protocol in a promise-based API. Each
 * outbound request gets a unique numeric id; the matching response
 * resolves a pending promise stored in the `pending` map.
 */

import type { RepositionStrategyName, StrategyName } from "../../types";
import { ControllerError, type ControllerErrorLocation } from "./controller-error";
import type { PlayerEvent } from "./player-api";
import type { HostToWorker, InitPayload, TickResultPayload, WorkerToHost } from "./protocol";

interface PendingResolver {
  resolve: (value: unknown) => void;
  reject: (reason: Error) => void;
}

/** The worker did not answer in time, so it is blocked and has to be disposed. */
export class WorkerTimeoutError extends Error {}

/** Time limit for a request that runs the player's code. */
const DEFAULT_TIMEOUT_MS = 1000;

export interface WorkerSimOptions {
  readonly configRon: string;
  readonly strategy: StrategyName;
  readonly reposition?: RepositionStrategyName;
}

/**
 * Instantiate a Quest worker and complete its `init` handshake. Aborting
 * `signal` stops the worker at any time, also before it answers.
 */
export async function createWorkerSim(
  opts: WorkerSimOptions,
  signal?: AbortSignal,
): Promise<WorkerSim> {
  // Vite bundles `?worker` imports as a separate chunk and produces a
  // constructor that builds a fresh Worker per call. The `module`
  // type lets the worker use ESM `import` for protocol types.
  const QuestWorker = (await import("./worker.ts?worker")).default;
  signal?.throwIfAborted();
  const worker = new QuestWorker();
  const onAbort = (): void => {
    const reason: unknown = signal?.reason;
    handle.dispose(reason instanceof Error ? reason : undefined);
  };
  const handle = new WorkerSim(worker, () => signal?.removeEventListener("abort", onAbort));
  signal?.addEventListener("abort", onAbort);
  try {
    await handle.init(opts);
  } catch (err) {
    handle.dispose();
    throw err;
  }
  return handle;
}

export class WorkerSim {
  readonly #worker: Worker;
  readonly #onStop: () => void;
  readonly #pending = new Map<number, PendingResolver>();
  #nextId = 1;
  #disposed = false;

  /** `onStop` runs once, when the worker stops for any reason. */
  constructor(worker: Worker, onStop: () => void = () => undefined) {
    this.#worker = worker;
    this.#onStop = onStop;
    this.#worker.addEventListener("message", this.#onMessage);
    // A wasm panic or unhandled worker exception fires `error` /
    // `messageerror` on the `Worker` object itself, not `message`. Without
    // these listeners every pending promise hangs forever instead of
    // rejecting — and the next request silently posts into a worker
    // that's already dead.
    this.#worker.addEventListener("error", this.#onWorkerError);
    this.#worker.addEventListener("messageerror", this.#onWorkerError);
  }

  async init(opts: WorkerSimOptions): Promise<void> {
    await this.#request<undefined>({
      kind: "init",
      id: this.#takeId(),
      payload: this.#payload(opts),
    });
  }

  /**
   * Step the sim by `ticks` ticks and return the post-step bundle.
   *
   * `wantVisuals` defaults to `false` — the worker skips the wasm
   * `snapshot()` and `drainEvents()` calls when nobody on the host
   * will read them. Visualizers / replay UIs pass `true` to receive
   * the full bundle.
   *
   * A tick runs the controller's rank function and event handlers, so
   * `timeoutMs` applies as in {@link loadController}.
   */
  async tick(
    ticks: number,
    options?: { wantVisuals?: boolean; timeoutMs?: number },
  ): Promise<TickResultPayload> {
    const wantVisuals = options?.wantVisuals ?? false;
    return this.#requestWithTimeout<TickResultPayload>(
      {
        kind: "tick",
        id: this.#takeId(),
        ticks,
        ...(wantVisuals ? { wantVisuals: true } : {}),
      },
      options?.timeoutMs,
    );
  }

  /**
   * Add a rider. `timeoutMs` applies as in {@link loadController}: a promise
   * callback of the controller can block the worker before this request.
   */
  async spawnRider(
    origin: number,
    destination: number,
    weight: number,
    patienceTicks?: number,
    options?: { timeoutMs?: number },
  ): Promise<bigint> {
    return this.#requestWithTimeout<bigint>(
      {
        kind: "spawn-rider",
        id: this.#takeId(),
        origin,
        destination,
        weight,
        // `exactOptionalPropertyTypes` rejects an explicit `undefined` on
        // an optional field — spread when present so the request shape
        // matches the protocol type literally.
        ...(patienceTicks !== undefined ? { patienceTicks } : {}),
      },
      options?.timeoutMs,
    );
  }

  /** Run the controller's `onEvent` handlers for `event`. */
  async stageEvent(event: PlayerEvent, options?: { timeoutMs?: number }): Promise<void> {
    await this.#requestWithTimeout<undefined>(
      { kind: "stage-event", id: this.#takeId(), event },
      options?.timeoutMs,
    );
  }

  async setStrategy(strategy: StrategyName): Promise<void> {
    await this.#request<undefined>({
      kind: "set-strategy",
      id: this.#takeId(),
      strategy,
    });
  }

  /**
   * Run player-authored controller code against the worker's sim.
   *
   * The source is compiled and executed once with `sim` in scope.
   * `unlockedApi` lists method names the controller is allowed to
   * call on `sim`; pass `null` to disable gating entirely. Any
   * registered callbacks (e.g. `sim.setStrategyJs(name, rank)`) fire
   * on subsequent ticks. Throws if the source fails to compile or
   * the controller throws during execution.
   *
   * `timeoutMs` bounds how long the controller's initial run may take.
   * On timeout the host promise rejects; the worker thread itself is
   * still alive but blocked, so the stage runner that wraps this call
   * should `dispose()` and re-spawn the handle.
   */
  async loadController(
    source: string,
    options?: { timeoutMs?: number; unlockedApi?: readonly string[] | null },
  ): Promise<void> {
    const unlockedApi = options?.unlockedApi ?? null;
    await this.#requestWithTimeout<undefined>(
      { kind: "load-controller", id: this.#takeId(), source, unlockedApi },
      options?.timeoutMs,
    );
  }

  async #requestWithTimeout<T>(msg: HostToWorker, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<T> {
    const request = this.#request<T>(msg);
    // Attach a `.catch` so the underlying request promise has a
    // handler regardless of which side of the race wins. Otherwise:
    // when the timeout fires first, `Promise.race` rejects and we
    // throw, but the request is still pending. A later `dispose()`
    // rejects every entry in `#pending`, and that rejection lands on
    // an unhandled promise — every student timeout produces a noisy
    // "Uncaught (in promise) WorkerSim disposed" in the console.
    request.catch(() => undefined);
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(
          new WorkerTimeoutError(
            `Your code did not finish within ${timeoutMs / 1000} s. Look for a loop that never ends.`,
          ),
        );
      }, timeoutMs);
    });
    try {
      return await Promise.race([request, timeout]);
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }

  async reset(opts: WorkerSimOptions): Promise<void> {
    await this.#request<undefined>({
      kind: "reset",
      id: this.#takeId(),
      payload: this.#payload(opts),
    });
  }

  dispose(reason = new Error("WorkerSim disposed")): void {
    this.#stop(reason);
  }

  #stop(reason: Error): void {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#worker.removeEventListener("message", this.#onMessage);
    this.#worker.removeEventListener("error", this.#onWorkerError);
    this.#worker.removeEventListener("messageerror", this.#onWorkerError);
    this.#worker.terminate();
    this.#rejectAllPending(reason);
    this.#onStop();
  }

  #rejectAllPending(reason: Error): void {
    for (const resolver of this.#pending.values()) {
      resolver.reject(reason);
    }
    this.#pending.clear();
  }

  #takeId(): number {
    return this.#nextId++;
  }

  #payload(opts: WorkerSimOptions): InitPayload {
    // `document.baseURI` resolves the deploy-aware path so a
    // GitHub-Pages subpath deploy (`/elevator-core/playground/`) ends
    // up with the right wasm URL. Workers don't have `document`, so we
    // resolve once on the host and forward the absolute URL.
    const wasmJsUrl = new URL("pkg/elevator_wasm.js", document.baseURI).href;
    const wasmBgUrl = new URL("pkg/elevator_wasm_bg.wasm", document.baseURI).href;
    return {
      configRon: opts.configRon,
      strategy: opts.strategy,
      wasmJsUrl,
      wasmBgUrl,
      ...(opts.reposition !== undefined ? { reposition: opts.reposition } : {}),
    };
  }

  async #request<T>(msg: HostToWorker): Promise<T> {
    if (this.#disposed) {
      throw new Error("WorkerSim disposed");
    }
    return new Promise<T>((resolve, reject) => {
      this.#pending.set(msg.id, {
        resolve: resolve as (value: unknown) => void,
        reject,
      });
      this.#worker.postMessage(msg);
    });
  }

  readonly #onWorkerError = (event: Event): void => {
    // `ErrorEvent.message` is the most useful detail. Duck-type the
    // property instead of `instanceof ErrorEvent` so the same code
    // path works in node-based test envs that don't ship the DOM
    // class as a global.
    const candidate: unknown = (event as { message?: unknown }).message;
    const message =
      typeof candidate === "string" && candidate.length > 0
        ? candidate
        : "worker errored before responding";
    this.#stop(new Error(message));
  };

  readonly #onMessage = (event: MessageEvent<WorkerToHost>): void => {
    const msg = event.data;
    const resolver = this.#pending.get(msg.id);
    if (!resolver) {
      // Late reply for an already-disposed request, or a bug. Either
      // way it's not actionable here.
      return;
    }
    this.#pending.delete(msg.id);
    switch (msg.kind) {
      case "ok":
        resolver.resolve(undefined);
        return;
      case "tick-result":
        resolver.resolve(msg.result);
        return;
      case "spawn-result":
        if (msg.error !== null) {
          resolver.reject(new Error(msg.error));
        } else {
          resolver.resolve(msg.riderId);
        }
        return;
      case "error": {
        // Worker-side controller throws come back with line/column
        // populated; surface those as a `ControllerError` so the host
        // can pin a Monaco marker at the source location. Other
        // errors leave both unset and bubble as plain Errors.
        const loc: ControllerErrorLocation | null =
          msg.line !== undefined && msg.column !== undefined
            ? { line: msg.line, column: msg.column }
            : null;
        resolver.reject(
          loc !== null ? new ControllerError(msg.message, loc) : new Error(msg.message),
        );
        return;
      }
      default: {
        // An unknown `kind` from a future worker version would silently
        // leave the host promise unresolved — reject loudly instead so
        // the caller surfaces a debuggable error.
        const kind = (msg as { kind?: unknown }).kind;
        resolver.reject(new Error(`WorkerSim: unknown reply kind "${String(kind)}"`));
        return;
      }
    }
  };
}
