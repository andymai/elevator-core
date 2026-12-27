/**
 * Run a Quest stage end-to-end.
 *
 * The runner wires the worker, the controller-source eval path, and
 * the stage's grading callbacks into a single async call:
 *
 *   1. Spawn a `WorkerSim` from `stage.configRon`.
 *   2. Hand the controller source to the worker.
 *   3. Step the sim in batches until the pass condition fires or the
 *      tick budget runs out.
 *   4. Build `GradeInputs` from the latest metrics and apply
 *      `passFn` + `starFns` to compute the result.
 *   5. Tear the worker down on the way out (success or failure).
 *
 * The runner is intentionally headless — `quest-pane` drives the UI
 * (results modal, retry, navigation) on top of the resolved
 * `StageResult`.
 */

import { createWorkerSim, WorkerTimeoutError, type WorkerSim } from "./worker-sim";
import type { GradeInputs, ScheduledEvent, SeededRider, StarCount, Stage } from "./stages";
import type { EventDto, MetricsDto, Snapshot } from "../../types";

const DEFAULT_RIDER_WEIGHT_KG = 75;

/**
 * Drain seed riders whose `atTick` is at or below `throughTick`,
 * advancing the supplied cursor. Returns the new cursor index.
 *
 * The list is assumed to be pre-sorted by `atTick` ascending — the
 * caller does that once at run start so this function stays O(k) per
 * batch (where k is the number of riders crossed).
 */
async function spawnDueRiders(
  sim: WorkerSim,
  riders: readonly SeededRider[],
  addedStops: readonly number[],
  cursor: number,
  throughTick: number,
  timeout: { timeoutMs?: number },
): Promise<number> {
  let i = cursor;
  while (i < riders.length) {
    const rider = riders[i];
    if (rider === undefined) break;
    if ((rider.atTick ?? 0) > throughTick) break;
    // Host-side `spawnRider` bypasses the gate on the controller's
    // `sim`: the worker's `handleSpawnRider` runs on the protocol
    // path, not inside the player's `Function`-compiled controller,
    // so seeding works regardless of what the stage's `unlockedApi`
    // exposes to the player.
    try {
      await sim.spawnRider(
        rider.origin,
        rider.destination,
        rider.weight ?? DEFAULT_RIDER_WEIGHT_KG,
        rider.patienceTicks,
        timeout,
      );
    } catch (err) {
      const needsAddedStop =
        addedStops.includes(rider.origin) || addedStops.includes(rider.destination);
      if (!needsAddedStop || err instanceof WorkerTimeoutError) throw err;
    }
    i += 1;
  }
  return i;
}

/** Send the stage events that are due. Returns the events that are left. */
async function sendDueEvents(
  sim: WorkerSim,
  events: readonly ScheduledEvent[],
  throughTick: number,
  timeout: { timeoutMs?: number },
): Promise<readonly ScheduledEvent[]> {
  for (const { event } of events.filter(({ atTick }) => atTick <= throughTick)) {
    await sim.stageEvent({ ...event, tick: throughTick }, timeout);
  }
  return events.filter(({ atTick }) => atTick > throughTick);
}

export interface StageResult {
  /** `true` iff the stage's `passFn` returned `true` for the final grade. */
  readonly passed: boolean;
  /**
   * Total stars: 0 if not passed, 1 for a bare pass, +1 per star tier
   * the player cleared in order. Caps at 3.
   */
  readonly stars: StarCount;
  /** Inputs the grading callbacks saw — useful for debugging UI. */
  readonly grade: GradeInputs;
}

export interface RunStageOptions {
  /** Aborting this stops the worker, and the run rejects. */
  readonly signal?: AbortSignal;
  /** Hard cap on simulation ticks. Defaults to the stage's own `maxTicks`. */
  readonly maxTicks?: number;
  /**
   * Time limit in ms for each request that the player's code can block: a
   * rider, the initial run, a tick batch, and a stage event. Defaults to 1000.
   */
  readonly timeoutMs?: number;
  /**
   * Number of sim ticks per `tick()` request. Smaller batches let the
   * runner check `passFn` more frequently and exit earlier; larger
   * batches reduce postMessage round trips. Default 60 (one sim-second
   * at the standard tick rate), at least 1.
   */
  readonly batchTicks?: number;
  /**
   * Called after each batch with the latest grade. Lets the host paint
   * tick-by-tick progress while the sim runs. Throws are caught — a
   * UI update error must not abort an in-flight run.
   */
  readonly onProgress?: (grade: GradeInputs) => void;
  /**
   * Called after each batch with the latest sim snapshot and the events
   * of the batch. Setting this implicitly opts into the worker's
   * `wantVisuals: true` path so the snapshot bundle gets serialized —
   * leave it `undefined` for headless grading runs and the runner skips
   * the per-batch snapshot/event computation. Throws are caught for the
   * same reason as `onProgress`.
   */
  readonly onSnapshot?: (snap: Snapshot, events: readonly EventDto[]) => void;
}

/**
 * Run `source` against `stage`, returning the grade.
 *
 * The promise rejects if the worker fails to spawn, the controller
 * source fails to compile, the controller, its rank function or an event
 * handler throws, one of them does not return in time, or `signal` aborts.
 * A `passFn === false` result resolves with `passed: false, stars: 0`
 * — that's a graded outcome, not an error.
 */
export async function runStage(
  stage: Stage,
  source: string,
  opts: RunStageOptions = {},
): Promise<StageResult> {
  const maxTicks = opts.maxTicks ?? stage.maxTicks;
  const batchTicks = Math.max(1, Math.floor(opts.batchTicks ?? 60));
  const timeout = opts.timeoutMs === undefined ? {} : { timeoutMs: opts.timeoutMs };

  const sim = await createWorkerSim(
    {
      configRon: stage.configRon,
      // The baseline strategy seeds dispatch before the controller runs;
      // a `setStrategyJs` call in the controller (when `setStrategyJs`
      // is unlocked) replaces it. SCAN is a safe default — every config
      // accepts it, and it produces movement so a controller that
      // forgets to set its own strategy still makes progress.
      strategy: "scan",
    },
    opts.signal,
  );

  try {
    // Sort seeds by arrival tick so the runner can walk a single
    // cursor as the sim advances. The stable, immutable input is
    // copied to a local list so callers can keep their `readonly`
    // arrays without TypeScript widening the contract.
    const sortedRiders = [...stage.seedRiders].sort((a, b) => (a.atTick ?? 0) - (b.atTick ?? 0));
    // Spawn the tick-0 cohort before the controller runs. Without
    // this, a stage like Stage 1 ("five riders waiting at the
    // lobby") would have an empty lobby when the player's
    // `pushDestination` calls fire and `delivered` would never
    // climb off zero.
    const addedStops = stage.addedStops ?? [];
    let riderCursor = await spawnDueRiders(sim, sortedRiders, addedStops, 0, 0, timeout);
    let pendingEvents = stage.scheduledEvents ?? [];

    // Forward the stage's unlocked API list so the controller's
    // `sim` throws on calls outside the curriculum's current step.
    // `Stage.unlockedApi` is `readonly` and the protocol's field
    // is also readonly — the reference passes straight through
    // structured-clone, no copy involved.
    await sim.loadController(source, { unlockedApi: stage.unlockedApi, ...timeout });

    let lastMetrics: MetricsDto | null = null;
    let endTick = 0;

    const wantVisuals = opts.onSnapshot !== undefined;
    while (endTick < maxTicks) {
      const remaining = maxTicks - endTick;
      const step = Math.min(batchTicks, remaining);
      const result = await sim.tick(step, { wantVisuals, ...timeout });
      lastMetrics = result.metrics;
      endTick = result.tick;
      // Events go first, so that a floor that the controller adds in
      // response is there for the riders of the same batch.
      pendingEvents = await sendDueEvents(sim, pendingEvents, endTick, timeout);
      // Spawn any seed riders whose `atTick` falls inside the just-
      // elapsed batch window. New arrivals show up no later than the
      // start of the next batch — within a few ticks of their
      // requested arrival at the default 60-tick batch size.
      riderCursor = await spawnDueRiders(
        sim,
        sortedRiders,
        addedStops,
        riderCursor,
        endTick,
        timeout,
      );
      // `spawnDueRiders` drops the error of a rider that waits for an added
      // stop, so an abort during that request does not reject it.
      opts.signal?.throwIfAborted();
      const grade = makeGrade(lastMetrics, endTick);
      if (opts.onProgress) {
        try {
          opts.onProgress(grade);
        } catch {
          // A UI bug in the progress renderer must not abort the run.
        }
      }
      if (opts.onSnapshot && result.snapshot) {
        try {
          opts.onSnapshot(result.snapshot, result.events ?? []);
        } catch {
          // A UI bug in the snapshot renderer must not abort the run.
        }
      }
      // Each of the two callbacks can abort the run.
      opts.signal?.throwIfAborted();
      if (stage.passFn(grade)) {
        return finalize(stage, grade, true);
      }
    }

    if (lastMetrics === null) {
      // `maxTicks <= 0` — shouldn't happen with the default, but
      // guard so the type narrows below.
      throw new Error("runStage: maxTicks must be positive");
    }
    // Loop exited because every tested batch's `passFn` returned
    // `false` — pass that through so `finalize` doesn't re-evaluate.
    return finalize(stage, makeGrade(lastMetrics, endTick), false);
  } finally {
    sim.dispose();
  }
}

function makeGrade(metrics: MetricsDto, endTick: number): GradeInputs {
  return {
    metrics,
    endTick,
    delivered: metrics.delivered,
    abandoned: metrics.abandoned,
  };
}

/**
 * Build the final `StageResult` from a grade. `passed` is supplied by
 * the caller — both call sites in `runStage` already know it (one
 * from the early-exit `passFn(grade)` branch, the other from the
 * loop's exit condition), so `finalize` doesn't re-evaluate.
 */
function finalize(stage: Stage, grade: GradeInputs, passed: boolean): StageResult {
  if (!passed) {
    return { passed: false, stars: 0, grade };
  }
  let stars: StarCount = 1;
  // `starFns[0]` → 2★, `starFns[1]` → 3★. Stop at the first tier
  // that fails, so a 3★ requires 2★ to also be `true` — matches the
  // schema's "evaluated in order" contract.
  if (stage.starFns[0]?.(grade)) {
    stars = 2;
    if (stage.starFns[1]?.(grade)) {
      stars = 3;
    }
  }
  return { passed: true, stars, grade };
}
