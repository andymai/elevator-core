import { beforeAll, describe, expect, it, vi } from "vitest";
import { API_REFERENCE, runStage, stageById, STAGES, type Stage } from "../features/quest";
import { createPlayerApi } from "../features/quest/player-api";
import type { WasmSim } from "../types";
import { installWorkerGlobals } from "./quest-worker-harness";

vi.mock("../features/quest/worker.ts?worker", async () => ({
  default: (await import("./quest-worker-harness")).InProcessWorker,
}));

beforeAll(installWorkerGlobals);

function stage(id: string): Stage {
  const found = stageById(id);
  if (!found) throw new Error(`no stage ${id}`);
  return found;
}

const EACH_STAGE = STAGES.map((entry) => [entry.id, entry] as const);

describe("quest: every stage starts in the wasm sim", () => {
  it.each(EACH_STAGE)("%s", async (_id, entry) => {
    const result = await runStage(entry, entry.starterCode, { maxTicks: 60 });
    expect(result.grade.endTick).toBe(60);
  });
});

describe("quest: every reference solution passes its stage", () => {
  it.each(EACH_STAGE)("%s", async (_id, entry) => {
    const result = await runStage(entry, entry.referenceSolution ?? "");
    expect(result.stars).toBeGreaterThanOrEqual(1);
  });

  it("sky-lobby gives 3 stars only when the Floater moves", async () => {
    const skyLobby = stage("sky-lobby");
    const moved = await runStage(skyLobby, skyLobby.referenceSolution ?? "");
    expect(moved.stars).toBe(3);

    const notMoved = await runStage(skyLobby, 'sim.setStrategy("etd");');
    expect(notMoved.stars).toBe(1);
  });

  it("build-floor fails when the controller does not add the floor", async () => {
    const result = await runStage(stage("build-floor"), 'sim.setStrategy("etd");');
    expect(result.passed).toBe(false);
    expect(result.grade.delivered).toBe(8);
  });

  it("hold-doors fails when the controller does not hold the doors", async () => {
    const result = await runStage(stage("hold-doors"), 'sim.setStrategy("nearest");');
    expect(result.passed).toBe(false);
    expect(result.grade.abandoned).toBe(1);
  });
});

/** Run `body` as the controller of `id`. An unmet `expect` in it rejects the run. */
async function check(id: string, body: string): Promise<void> {
  const helper = `const expect = (actual, wanted) => {
    const text = JSON.stringify(actual, (_key, value) => typeof value === "bigint" ? value + "n" : value);
    if (text !== wanted) throw new Error("got " + text + ", wanted " + wanted);
  };\n`;
  await runStage(stage(id), helper + body, { maxTicks: 60 });
}

describe("quest: what a controller sees", () => {
  it("transfers has two lines and one transfer point", async () => {
    await check(
      "transfers",
      `expect(sim.transferPoints(), "[3]");
       expect(sim.shortestRoute(0n, 5n), "[0,3,5]");
       expect(sim.reachableStopsFrom(0n), "[1,2,3,4,5,6]");`,
    );
  });

  it("calls carry the stop numbers of the stage", async () => {
    await check(
      "car-buttons",
      `expect(sim.hallCalls(), '[{"stop":0,"direction":"up"}]');
       expect(sim.carCalls(0n), "[]");`,
    );
  });

  it("addStop returns the number of the new stop", async () => {
    await check(
      "build-floor",
      `const line = sim.lineForElevator(0n);
       expect(sim.addStop(line, "F6", 20.0), '"5n"');
       sim.addStopToLine(5n, line);`,
    );
  });

  it("a failed call throws", async () => {
    await expect(check("build-floor", 'sim.addStop(1n, "F6", 20.0);')).rejects.toThrow(/line/i);
    await expect(check("first-floor", "sim.pushDestination(0n, 9n);")).rejects.toThrow(
      "There is no stop 9. Use one of: 0, 1, 2.",
    );
  });

  it("a locked method names the unlocked methods", async () => {
    await expect(check("first-floor", 'sim.setStrategy("etd");')).rejects.toThrow(
      "sim.setStrategy is locked at this stage. Unlocked methods: pushDestination.",
    );
  });

  it("the API reference lists every method", () => {
    const empty = new BigUint64Array();
    const wasm = { elevatorLookupIter: () => empty, stopLookupIter: () => empty };
    const api = createPlayerApi(wasm as unknown as WasmSim).simFor(null);
    expect(Object.keys(api).sort()).toEqual(API_REFERENCE.map(({ name }) => name).sort());
  });
});
