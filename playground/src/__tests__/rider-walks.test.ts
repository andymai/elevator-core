import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { scenarioById } from "../domain";
import { makePane, type Pane, type PaneHandles } from "../features/compare-pane";
import { bootQuestPane, stageById, type HostToWorker } from "../features/quest";
import { mountQuestEditor, type QuestEditor } from "../features/quest/editor";
import { CanvasRenderer } from "../render";
import { emitAbandonWalks, emitAlightWalks, emitBoardWalks } from "../render/tweens";
import { loop } from "../shell/loop";
import type { State } from "../shell/state";
import type { UiHandles } from "../shell/wire-ui";
import { TrafficDriver } from "../sim";
import type { CarDto, EventDto, Snapshot } from "../types";
import { FakeElement, installFakeDom, type FakeDom } from "./fake-dom";
import { installWorkerGlobals } from "./quest-worker-harness";

vi.mock("../render/tweens", { spy: true });
vi.mock("../features/quest/editor", () => ({ mountQuestEditor: vi.fn(), loadMonaco: vi.fn() }));
vi.mock("../features/quest/worker.ts?worker", async () => {
  const { InProcessWorker } = await import("./quest-worker-harness");
  return {
    /** Draws the last batch before the host asks for the next one. */
    default: class extends InProcessWorker {
      override postMessage(message: HostToWorker): void {
        if (message.kind === "tick") drawFrame();
        super.postMessage(message);
      }
    },
  };
});

let dom: FakeDom;
let nextFrame: (() => void) | null = null;

function drawFrame(): void {
  const frame = nextFrame;
  nextFrame = null;
  frame?.();
}

/** A canvas that accepts each 2D call and draws nothing. */
function asCanvas(element: FakeElement): HTMLCanvasElement {
  const ignore = (): void => undefined;
  const context = new Proxy(
    {
      measureText: () => ({ width: 20 }),
      createLinearGradient: () => ({ addColorStop: ignore }),
    },
    { get: (target, name): unknown => Reflect.get(target, name) ?? ignore, set: () => true },
  );
  const size = { clientWidth: 900, clientHeight: 600, width: 900, height: 600 };
  Object.assign(element, size, { getContext: () => context });
  return element as unknown as HTMLCanvasElement;
}

/** Riders per stop in all calls of a walk emitter. */
function walks(emitter: typeof emitAbandonWalks | typeof emitBoardWalks): Map<number, number> {
  const byStop = new Map<number, number>();
  for (const [, { stopId, count }] of vi.mocked(emitter).mock.calls) {
    byStop.set(stopId, (byStop.get(stopId) ?? 0) + count);
  }
  return byStop;
}

function total(counts: Map<number, number>): number {
  return [...counts.values()].reduce((sum, count) => sum + count, 0);
}

beforeEach(() => {
  installWorkerGlobals();
  const { baseURI } = document;
  dom = installFakeDom();
  Object.assign(dom.document, { baseURI });
  nextFrame = null;
  vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
    nextFrame = callback;
    return 0;
  });
  vi.clearAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("rider walks between two snapshots", () => {
  function snapshotOf(phase: CarDto["phase"], riders: number): Snapshot {
    const stops = [0, 1, 2].map((id) => ({
      entity_id: id,
      stop_id: id,
      name: `Stop ${id}`,
      y: id * 4,
      waiting: 0,
      waiting_up: 0,
      waiting_down: 0,
      waiting_by_line: [],
      residents: 0,
    }));
    const car: CarDto = {
      id: 9,
      line: 8,
      y: 4,
      v: 0,
      phase,
      target: undefined,
      load: 0,
      capacity: 800,
      riders,
      min_served_y: 0,
      max_served_y: 8,
    };
    return { tick: 0, dt: 1 / 60, cars: [car], stops };
  }

  it.each(["loading", "door-closing"] as const)(
    "riders walk in and out when the second snapshot is %s",
    (phase) => {
      const renderer = new CanvasRenderer(asCanvas(new FakeElement()), "#fff");
      renderer.draw(snapshotOf("door-opening", 0), 1);
      renderer.draw(snapshotOf(phase, 2), 1);
      expect(walks(emitBoardWalks)).toEqual(new Map([[1, 2]]));

      renderer.draw(snapshotOf(phase, 1), 1);
      expect(vi.mocked(emitAlightWalks)).toHaveBeenCalledOnce();
      expect(vi.mocked(emitAlightWalks).mock.lastCall?.[1].count).toBe(1);
    },
  );
});

describe("rider walks in a Quest run", () => {
  async function run(stageId: string, source: string): Promise<void> {
    vi.mocked(mountQuestEditor).mockResolvedValue({
      getValue: () => source,
      setValue: () => undefined,
      onDidChange: () => ({ dispose: () => undefined }),
      insertAtCursor: () => undefined,
      setRuntimeMarker: () => undefined,
      clearRuntimeMarker: () => undefined,
      dispose: () => undefined,
    } satisfies QuestEditor);
    asCanvas(dom.document.getElementById("quest-shaft"));
    const toastEl = new FakeElement() as unknown as HTMLElement;
    await bootQuestPane({ initialStageId: stageId, landOn: "stage", toastEl });
    const runBtn = dom.document.getElementById("quest-run");
    runBtn.click();
    expect(runBtn.disabled).toBe(true);
    await vi.waitFor(() => {
      expect(runBtn.disabled).toBe(false);
    }, 5000);
    expect(dom.document.getElementById("quest-result").textContent).toBe("");
  }

  it.each(["listen-up", "car-buttons", "builtin", "events", "sky-lobby"])(
    "%s: nobody gives up, and nobody walks away",
    async (stageId) => {
      await run(stageId, stageById(stageId)?.referenceSolution ?? "");
      expect(total(walks(emitBoardWalks))).toBeGreaterThan(0);
      expect(total(walks(emitAbandonWalks))).toBe(0);
    },
  );

  it("hold-doors: the rider who gives up walks away", async () => {
    await run("hold-doors", 'sim.setStrategy("nearest");');
    expect(total(walks(emitAbandonWalks))).toBe(1);
  });
});

describe("rider walks in compare mode", () => {
  const MAX_WALKS_PER_STOP = 4;

  async function openPane(strategy: "scan" | "etd", gaveUp: Map<number, number>): Promise<Pane> {
    const handles = {
      canvas: asCanvas(new FakeElement()),
      accent: "#fff",
      metrics: new FakeElement(),
      mode: new FakeElement(),
    } as unknown as PaneHandles;
    const scenario = scenarioById("convention-burst");
    const pane = await makePane(handles, strategy, "lobby", scenario, {});
    const drain = pane.sim.drainEvents.bind(pane.sim);
    pane.sim.drainEvents = (): EventDto[] => {
      const events = drain();
      const inFrame = new Map<number, number>();
      for (const event of events) {
        if (event.kind !== "rider-abandoned") continue;
        inFrame.set(event.stop, (inFrame.get(event.stop) ?? 0) + 1);
      }
      for (const [stop, count] of inFrame) {
        gaveUp.set(stop, (gaveUp.get(stop) ?? 0) + Math.min(count, MAX_WALKS_PER_STOP));
      }
      return events;
    };
    return pane;
  }

  /** Run both panes for `seconds` of sim time. Returns who gave up, per stop. */
  async function run(
    speed: number,
    seconds: number,
    patienceSec: number,
  ): Promise<Map<number, number>> {
    const gaveUp = new Map<number, number>();
    const paneA = await openPane("scan", gaveUp);
    const paneB = await openPane("etd", gaveUp);
    const riders = new TrafficDriver(7);
    riders.setPhases(paneA.scenario.phases);
    riders.setPatienceTicks(patienceSec * 60);
    const state = {
      running: true,
      ready: true,
      permalink: { speed, compare: true },
      paneA,
      paneB,
      traffic: new TrafficDriver(1),
      seeding: null,
    } as unknown as State;
    const ui = { phaseStrip: null, phaseLabel: null, phaseProgress: null };
    loop(state, ui as unknown as UiHandles);
    for (let ticks = 0; ticks < seconds * 60; ticks += speed) {
      for (const rider of riders.drainSpawns(paneA.sim.snapshot(), speed / 60)) {
        const { originStopId, destStopId, weight, patienceTicks } = rider;
        paneA.sim.spawnRider(originStopId, destStopId, weight, patienceTicks);
        paneB.sim.spawnRider(originStopId, destStopId, weight, patienceTicks);
      }
      drawFrame();
    }
    paneA.sim.dispose();
    paneB.sim.dispose();
    return gaveUp;
  }

  it.each([2, 64])("speed %i: nobody gives up, and nobody walks away", async (speed) => {
    const gaveUp = await run(speed, 120, 3600);
    expect(total(gaveUp)).toBe(0);
    expect(total(walks(emitBoardWalks))).toBeGreaterThan(50);
    expect(walks(emitAbandonWalks)).toEqual(gaveUp);
  });

  it.each([2, 64])("speed %i: only the riders who give up walk away", async (speed) => {
    const gaveUp = await run(speed, 120, 20);
    expect(total(gaveUp)).toBeGreaterThan(20);
    expect(walks(emitAbandonWalks)).toEqual(gaveUp);
  });
});
