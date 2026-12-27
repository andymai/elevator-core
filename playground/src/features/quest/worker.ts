/// <reference lib="webworker" />
/**
 * Quest worker entry. Owns a `WasmSim` and answers requests from the
 * host. Each response carries the request's `id` so the host can match
 * it against a pending promise.
 *
 * The worker doesn't drive its own loop — the host pulls ticks via
 * `tick` requests at the cadence it wants. Keeping that pull-model
 * here matches the existing playground's main-thread pattern where
 * `requestAnimationFrame` decides when to step.
 */
declare const self: DedicatedWorkerGlobalScope;

import type { EventDto, WasmSim } from "../../types";
import {
  CONTROLLER_SOURCE_NAME,
  extractTopFrameLineCol,
  type ControllerErrorLocation,
} from "./controller-error";
import { createPlayerApi, type PlayerApi, type PlayerEvent } from "./player-api";
import type { HostToWorker, InitPayload, TickResultPayload, WorkerToHost } from "./protocol";

/**
 * Line offset between the player's source and the wrapped function
 * body the runtime sees. `handleLoadController` uses the existing
 * `Function` constructor to evaluate the player's code and the
 * runtime synthesises a wrapper around it; different runtimes
 * attribute body line 1 differently. The probe runs once at module
 * load by throwing from a known line and reading back the reported
 * number — the resulting offset gets subtracted from controller
 * stack frames so the line/column we send back to the host matches
 * the player's source.
 *
 * Cached at module load. If the probe doesn't yield a usable stack
 * the offset stays at the default and the resulting markers may
 * sit a line or two off; the inline message still tells the truth.
 */
const PROBE_KNOWN_LINE = 3;
const SOURCE_URL_SUFFIX = `\n//# sourceURL=${CONTROLLER_SOURCE_NAME}`;
let controllerLineOffset = 0;
/** Empty when the runtime leaves the `sourceURL` name out of its stacks. */
let controllerFrameName = CONTROLLER_SOURCE_NAME;
{
  try {
    // Two empty body lines so we don't share line 1 with the wrapper.
    // eslint-disable-next-line @typescript-eslint/no-implied-eval -- the body is a constant
    const throwProbe = new Function(
      `\n\nthrow new Error("__quest_probe__")${SOURCE_URL_SUFFIX}`,
    ) as () => void;
    throwProbe();
  } catch (probe) {
    const { stack } = probe as Error;
    if (!stack?.includes(CONTROLLER_SOURCE_NAME)) controllerFrameName = "";
    const reported = extractTopFrameLineCol(stack, controllerFrameName);
    if (reported && reported.line >= PROBE_KNOWN_LINE) {
      controllerLineOffset = reported.line - PROBE_KNOWN_LINE;
    }
  }
}

/** One leading line — the `"use strict";\n` prefix `handleLoadController` adds. */
const SOURCE_PREFIX_LINES = 1;

function controllerErrorLocation(err: unknown): ControllerErrorLocation | null {
  if (!(err instanceof Error)) return null;
  const reported = extractTopFrameLineCol(err.stack, controllerFrameName);
  if (!reported) return null;
  const sourceLine = reported.line - SOURCE_PREFIX_LINES - controllerLineOffset;
  if (sourceLine < 1) return null;
  return { line: sourceLine, column: reported.column };
}

/**
 * Report an error from a request that runs the player's code. The
 * location lets the host paint a Monaco marker at the offending line.
 * It is absent when the player's code is not on the stack.
 */
function postControllerError(id: number, err: unknown): void {
  const loc = controllerErrorLocation(err);
  post({
    kind: "error",
    id,
    message: errorMessage(err),
    ...(loc !== null ? { line: loc.line, column: loc.column } : {}),
  });
}

interface WasmModule {
  default: (input: string) => Promise<unknown>;
  WasmSim: new (configRon: string, strategy: string, reposition?: string) => WasmSim;
}

let session: { readonly sim: WasmSim; readonly player: PlayerApi } | null = null;

function post(msg: WorkerToHost): void {
  self.postMessage(msg);
}

function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  if (typeof err === "string") return err;
  try {
    return JSON.stringify(err);
  } catch {
    return String(err);
  }
}

async function loadAndConstruct(payload: InitPayload): Promise<WasmSim> {
  // `@vite-ignore` keeps Vite from trying to bundle the URL — at
  // runtime it's whatever path the host resolved against
  // `document.baseURI`, and that path doesn't exist relative to the
  // worker bundle. The worker just imports it raw.
  const mod = (await import(/* @vite-ignore */ payload.wasmJsUrl)) as WasmModule;
  await mod.default(payload.wasmBgUrl);
  return new mod.WasmSim(payload.configRon, payload.strategy, payload.reposition);
}

async function handleInit(id: number, payload: InitPayload): Promise<void> {
  try {
    session?.sim.free();
    session = null;
    const sim = await loadAndConstruct(payload);
    session = { sim, player: createPlayerApi(sim) };
    post({ kind: "ok", id });
  } catch (err) {
    post({ kind: "error", id, message: errorMessage(err) });
  }
}

function handleTick(id: number, ticks: number, wantVisuals: boolean): void {
  if (!session) {
    post({ kind: "error", id, message: "tick before init" });
    return;
  }
  const { sim, player } = session;
  try {
    // Each step drains the wasm `EventBus`, an unbounded `Vec<Event>`
    // that would otherwise grow for the lifetime of the worker.
    const events: EventDto[] = [];
    for (let i = 0; i < ticks; i += 1) events.push(...player.step());
    const tick = Number(sim.currentTick());
    const metrics = sim.metrics();
    // exactOptionalPropertyTypes rejects an explicit `undefined` on
    // optional fields, so build the result with two literal shapes.
    const result: TickResultPayload = wantVisuals
      ? { tick, metrics, snapshot: sim.snapshot(), events }
      : { tick, metrics };
    post({ kind: "tick-result", id, result });
  } catch (err) {
    postControllerError(id, err);
  }
}

function handleSpawnRider(
  id: number,
  origin: number,
  destination: number,
  weight: number,
  patienceTicks: number | undefined,
): void {
  if (!session) {
    post({ kind: "error", id, message: "spawn-rider before init" });
    return;
  }
  const { sim, player } = session;
  try {
    // A stop that the controller adds has no config-time `StopId`, so
    // spawn by entity ref.
    const r = sim.spawnRiderByRef(
      player.stopRef(origin),
      player.stopRef(destination),
      weight,
      patienceTicks,
    );
    if (r.kind === "ok") {
      post({ kind: "spawn-result", id, riderId: BigInt(r.value), error: null });
    } else {
      post({ kind: "spawn-result", id, riderId: null, error: r.error });
    }
  } catch (err) {
    post({ kind: "error", id, message: errorMessage(err) });
  }
}

function handleSetStrategy(id: number, strategy: string): void {
  if (!session) {
    post({ kind: "error", id, message: "set-strategy before init" });
    return;
  }
  try {
    const ok = session.sim.setStrategy(strategy);
    if (ok) {
      post({ kind: "ok", id });
    } else {
      post({ kind: "error", id, message: `unknown strategy: ${strategy}` });
    }
  } catch (err) {
    post({ kind: "error", id, message: errorMessage(err) });
  }
}

/**
 * Strip network-capable globals before running untrusted code.
 *
 * The worker context is *less* isolated than the comment originally
 * claimed: workers retain `fetch`, `WebSocket`, `BroadcastChannel`,
 * the `Worker` constructor, and `importScripts`, any of which would
 * let player code exfiltrate data or pull in arbitrary external
 * script. wasm is already loaded by the time we get here — none of
 * these are needed for sim operations afterwards.
 *
 * We override on `self` *and on every prototype up the chain*. The
 * banned globals (`fetch`, `WebSocket`, etc.) live on
 * `WorkerGlobalScope.prototype`, which is two hops above
 * `DedicatedWorkerGlobalScope`. Shadowing only the first level still
 * lets a hostile controller reach the original via
 * `Object.getPrototypeOf(Object.getPrototypeOf(self)).fetch.call(self, …)`.
 * Walking until `null` covers the chain regardless of how vendors
 * structure it. Each override is wrapped in try/catch — best-effort
 * rather than all-or-nothing — since some prototype slots are
 * non-configurable.
 */
function lockdownWorkerGlobals(): void {
  const banned = [
    "fetch",
    "WebSocket",
    "EventSource",
    "BroadcastChannel",
    "Worker",
    "SharedWorker",
    "importScripts",
    "XMLHttpRequest",
  ];
  // Always shadow on the instance so direct `self.fetch` resolves to
  // `undefined`. Then walk the prototype chain and clear at every
  // level that owns the name — but stop short of `Object.prototype`
  // so we don't pollute every plain object in the worker. In
  // practice the banned names are own properties of either
  // `WorkerGlobalScope.prototype` or its dedicated subclass.
  //
  // `Object.defineProperty` instead of plain assignment because some
  // platforms expose the banned names as getter-only accessors —
  // `bag.fetch = undefined` throws TypeError in strict mode for those,
  // even when the descriptor is `configurable: true`. defineProperty
  // replaces the accessor with a data property cleanly.
  silence(self as unknown as Record<string, unknown>, banned);
  let level: unknown = Object.getPrototypeOf(self);
  while (level !== null && level !== Object.prototype) {
    const bag = level as Record<string, unknown>;
    silence(bag, banned, /* ownOnly */ true);
    level = Object.getPrototypeOf(level);
  }
}

function silence(bag: Record<string, unknown>, names: readonly string[], ownOnly = false): void {
  for (const name of names) {
    if (ownOnly && !Object.prototype.hasOwnProperty.call(bag, name)) continue;
    try {
      Object.defineProperty(bag, name, {
        value: undefined,
        writable: true,
        configurable: true,
        enumerable: false,
      });
    } catch {
      /* non-configurable property — best-effort */
    }
  }
}

function handleLoadController(
  id: number,
  source: string,
  unlockedApi: readonly string[] | null,
): void {
  if (!session) {
    post({ kind: "error", id, message: "load-controller before init" });
    return;
  }
  lockdownWorkerGlobals();
  try {
    // Compile the player's source as a function body and run it once
    // against a gated sim handle. Combined with the worker thread's
    // global lockdown, the controller is now bounded both by the
    // worker boundary (no DOM, no network) and by the per-stage
    // unlockedApi list (only the methods the curriculum has
    // introduced so far).
    //
    // `Function`-compiled code can't be interrupted from inside the
    // worker. The host-side `WorkerSim` adds a race-against-timeout.
    const FunctionCtor = Function;
    const factory = FunctionCtor("sim", `"use strict";\n${source}${SOURCE_URL_SUFFIX}`) as (
      simArg: ReturnType<PlayerApi["simFor"]>,
    ) => void;
    factory(session.player.simFor(unlockedApi));
    post({ kind: "ok", id });
  } catch (err) {
    postControllerError(id, err);
  }
}

function handleStageEvent(id: number, event: PlayerEvent): void {
  if (!session) {
    post({ kind: "error", id, message: "stage-event before init" });
    return;
  }
  try {
    session.player.notify(event);
    post({ kind: "ok", id });
  } catch (err) {
    postControllerError(id, err);
  }
}

self.addEventListener("message", (event: MessageEvent<HostToWorker>) => {
  const msg = event.data;
  switch (msg.kind) {
    case "init":
      void handleInit(msg.id, msg.payload);
      return;
    case "reset":
      void handleInit(msg.id, msg.payload);
      return;
    case "tick":
      handleTick(msg.id, msg.ticks, msg.wantVisuals === true);
      return;
    case "spawn-rider":
      handleSpawnRider(msg.id, msg.origin, msg.destination, msg.weight, msg.patienceTicks);
      return;
    case "set-strategy":
      handleSetStrategy(msg.id, msg.strategy);
      return;
    case "load-controller":
      handleLoadController(msg.id, msg.source, msg.unlockedApi);
      return;
    case "stage-event":
      handleStageEvent(msg.id, msg.event);
      return;
    default: {
      // Reply with an error on the request id so the host's pending
      // promise rejects instead of hanging forever. Casting to silence
      // the exhaustive-switch narrowing — by definition we're here
      // because the protocol added a kind the worker doesn't handle.
      const unknown = msg as { id?: number; kind?: string };
      if (typeof unknown.id === "number") {
        post({
          kind: "error",
          id: unknown.id,
          message: `worker: unknown message kind "${String(unknown.kind)}"`,
        });
      }
      return;
    }
  }
});
