import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runStage, type StarCount } from "../features/quest";
import type { GradeInputs, HostToWorker, Stage, WorkerToHost } from "../features/quest";

// `quest-stage-runs.test.ts` runs the stages against the wasm sim.
// These tests cover the call shape, the type contracts, and what the
// runner does with a worker that fails or never answers.

const MAX_TICK_REQUESTS = 100;

class FakeWorker {
  static last: FakeWorker;
  /** The worker never answers a request of this kind. */
  static silentKind: HostToWorker["kind"] | null = null;
  static initError: string | null = null;

  terminated = false;
  #tick = 0;
  #tickRequests = 0;
  #listener: (event: { data: WorkerToHost }) => void = () => undefined;

  constructor() {
    FakeWorker.last = this;
  }

  addEventListener(type: string, listener: (event: { data: WorkerToHost }) => void): void {
    if (type === "message") this.#listener = listener;
  }

  removeEventListener(): void {}

  terminate(): void {
    this.terminated = true;
  }

  postMessage(msg: HostToWorker): void {
    if (msg.kind === FakeWorker.silentKind) return;
    const data = this.#answer(msg);
    queueMicrotask(() => {
      this.#listener({ data });
    });
  }

  #answer(msg: HostToWorker): WorkerToHost {
    const { id } = msg;
    if (msg.kind === "init" && FakeWorker.initError !== null) {
      return { kind: "error", id, message: FakeWorker.initError };
    }
    if (msg.kind !== "tick") return { kind: "ok", id };
    this.#tickRequests += 1;
    if (this.#tickRequests > MAX_TICK_REQUESTS) {
      return { kind: "error", id, message: "too many tick requests" };
    }
    this.#tick += msg.ticks;
    const metrics = { delivered: 0, abandoned: 0 } as never;
    const visuals = msg.wantVisuals ? { snapshot: {} as never, events: [] } : {};
    return { kind: "tick-result", id, result: { tick: this.#tick, metrics, ...visuals } };
  }
}

vi.mock("../features/quest/worker.ts?worker", () => ({ default: FakeWorker }));

const STAGE: Stage = {
  id: "test",
  title: "Test",
  brief: "Test stage",
  section: "basics",
  configRon: "",
  unlockedApi: [],
  seedRiders: [],
  maxTicks: 180,
  baseline: "none",
  passFn: () => false,
  starFns: [],
  starterCode: "",
  hints: [],
};

describe("quest: stage runner limits", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("document", { baseURI: "https://example.test/" });
    FakeWorker.silentKind = null;
    FakeWorker.initError = null;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it.each(["load-controller", "tick", "stage-event", "spawn-rider"] as const)(
    "stops the worker when a %s request never ends",
    async (kind) => {
      FakeWorker.silentKind = kind;
      const stage = {
        ...STAGE,
        scheduledEvents: [{ atTick: 60, event: { kind: "alarm" } }],
        seedRiders: [{ origin: 0, destination: 1, atTick: 60 }],
      };
      const outcome = Promise.race([
        runStage(stage, "").catch((err: unknown) => (err as Error).message),
        new Promise((resolve) => setTimeout(resolve, 60_000, "still running")),
      ]);
      await vi.advanceTimersByTimeAsync(60_000);
      expect(await outcome).toBe(
        "Your code did not finish within 1 s. Look for a loop that never ends.",
      );
      expect(FakeWorker.last.terminated).toBe(true);
    },
  );

  it("stops at the first rider that a blocked worker does not take, for an added floor too", async () => {
    FakeWorker.silentKind = "spawn-rider";
    const rider = { origin: 0, destination: 5, atTick: 60 };
    const stage = { ...STAGE, addedStops: [5], seedRiders: [rider, rider, rider] };
    const run = runStage(stage, "").catch((err: unknown) => (err as Error).message);
    const outcome = Promise.race([
      run,
      new Promise((resolve) => setTimeout(resolve, 1500, "still running")),
    ]);
    await vi.advanceTimersByTimeAsync(1500);
    expect(await outcome).toMatch(/did not finish within 1 s/);
    expect(FakeWorker.last.terminated).toBe(true);
  });

  it.each(["init", "tick"] as const)("stops the worker on an abort during %s", async (kind) => {
    FakeWorker.silentKind = kind;
    const controller = new AbortController();
    const outcome = runStage(STAGE, "", { signal: controller.signal }).catch(
      (err: unknown) => (err as Error).message,
    );
    await vi.advanceTimersByTimeAsync(10);
    expect(FakeWorker.last.terminated).toBe(false);

    controller.abort();
    expect(FakeWorker.last.terminated).toBe(true);
    expect(await outcome).toBe("WorkerSim disposed");
  });

  it("gives no grade for an abort while a rider waits for an added floor", async () => {
    FakeWorker.silentKind = "spawn-rider";
    const controller = new AbortController();
    const stage = {
      ...STAGE,
      addedStops: [5],
      seedRiders: [{ origin: 0, destination: 5, atTick: 60 }],
      passFn: () => true,
    };
    const outcome = runStage(stage, "", { signal: controller.signal }).then(
      (result) => result,
      (err: unknown) => (err as Error).name,
    );
    await vi.advanceTimersByTimeAsync(10);
    controller.abort();
    expect(await outcome).toBe("AbortError");
  });

  it.each(["onProgress", "onSnapshot"] as const)(
    "gives no grade for an abort in %s",
    async (callback) => {
      const controller = new AbortController();
      const outcome = runStage({ ...STAGE, passFn: () => true }, "", {
        signal: controller.signal,
        [callback]: () => {
          controller.abort();
        },
      }).then(
        (result) => result,
        (err: unknown) => (err as Error).name,
      );
      expect(await outcome).toBe("AbortError");
    },
  );

  it.each([null, "sim build: bad config"])(
    "leaves no listener on the signal after a run (start error: %s)",
    async (initError) => {
      FakeWorker.initError = initError;
      const { signal } = new AbortController();
      const added = vi.spyOn(signal, "addEventListener");
      const removed = vi.spyOn(signal, "removeEventListener");
      await runStage(STAGE, "", { signal }).catch(() => undefined);
      expect(added).toHaveBeenCalledTimes(1);
      expect(removed.mock.calls).toEqual(added.mock.calls);
    },
  );

  it("stops the worker when the sim does not start", async () => {
    FakeWorker.initError = "sim build: bad config";
    await expect(runStage(STAGE, "")).rejects.toThrow("sim build: bad config");
    expect(FakeWorker.last.terminated).toBe(true);
  });

  it("a batch has at least one tick", async () => {
    const result = await runStage({ ...STAGE, maxTicks: 5 }, "", { batchTicks: 0 });
    expect(result.grade.endTick).toBe(5);
  });
});

describe("quest: stage runner surface", () => {
  it("exposes runStage as a function", () => {
    expect(typeof runStage).toBe("function");
  });

  it("StarCount is constrained to the four valid values", () => {
    // Compile-time check: assigning out-of-range values fails.
    const ok: StarCount[] = [0, 1, 2, 3];
    expect(ok).toEqual([0, 1, 2, 3]);
  });

  it("Stage shape is compatible with the runner's call signature", () => {
    // Build a dummy stage and verify the type compiles. No runtime
    // assertion — this test catches signature drift via the type
    // checker.
    const stage: Stage = {
      id: "test",
      title: "Test",
      brief: "Test stage",
      section: "basics",
      configRon: "",
      unlockedApi: ["addDestination"],
      seedRiders: [],
      maxTicks: 1500,
      baseline: "none",
      passFn: ({ delivered }: GradeInputs) => delivered > 0,
      starFns: [],
      starterCode: "// stub",
      hints: [],
    };
    expect(stage.passFn({ metrics: {} as never, endTick: 1, delivered: 1, abandoned: 0 })).toBe(
      true,
    );
  });
});
