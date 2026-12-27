import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loop } from "../shell/loop";
import type { State } from "../shell/state";
import type { UiHandles } from "../shell/wire-ui";
import { TrafficDriver } from "../sim";
import type { MetricsDto, Phase, Snapshot } from "../types";

const TICKS_PER_SEC = 60;

const SNAPSHOT: Snapshot = {
  tick: 0,
  dt: 1 / TICKS_PER_SEC,
  cars: [],
  stops: [0, 1, 2].map((id) => ({
    entity_id: id,
    stop_id: id,
    name: `Stop ${id}`,
    y: id * 4,
    waiting: 0,
    waiting_up: 0,
    waiting_down: 0,
    waiting_by_line: [],
    residents: 0,
  })),
};

class FakeSim {
  readonly dt = 1 / TICKS_PER_SEC;
  ticks = 0;
  readonly arrivals: string[] = [];

  step(n: number): void {
    this.ticks += n;
  }

  spawnRider(origin: number, destination: number, weight: number): { kind: "ok"; value: bigint } {
    this.arrivals.push(`${this.ticks}: ${origin}>${destination} ${weight}`);
    return { kind: "ok", value: 0n };
  }

  snapshot(): Snapshot {
    return SNAPSHOT;
  }

  drainEvents(): [] {
    return [];
  }

  metrics(): Partial<MetricsDto> {
    return { avg_wait_s: 0, max_wait_s: 0, delivered: 0, abandoned: 0, utilization: 0 };
  }

  trafficMode(): string {
    return "Idle";
  }
}

function fakePane(sim: FakeSim): State["paneA"] {
  return {
    sim,
    renderer: { draw: () => {} },
    bubbles: new Map(),
    metricsEl: { children: [] },
    modeEl: { dataset: {} },
    metricHistory: {
      avg_wait_s: [],
      max_wait_s: [],
      delivered: [],
      abandoned: [],
      utilization: [],
    },
    latestMetrics: null,
  } as unknown as State["paneA"];
}

const steady = (ridersPerMin: number): Phase[] => [
  { name: "steady", durationSec: 600, ridersPerMin },
];

let clockMs = 0;
let nextFrame: (() => void) | null = null;

function runFrames(count: number, hz: number): void {
  for (let i = 0; i < count; i++) {
    clockMs += 1000 / hz;
    nextFrame?.();
  }
}

function startLoop(options: { phases: Phase[]; speed: number; compare?: boolean }): {
  state: State;
  simA: FakeSim;
  simB: FakeSim;
} {
  const compare = options.compare ?? false;
  const simA = new FakeSim();
  const simB = new FakeSim();
  const traffic = new TrafficDriver(7);
  traffic.setPhases(options.phases);
  const state = {
    running: true,
    ready: true,
    permalink: { speed: options.speed, compare },
    paneA: fakePane(simA),
    paneB: compare ? fakePane(simB) : null,
    traffic,
    initToken: 0,
    seeding: null,
  } as unknown as State;
  loop(state, { phaseStrip: null, phaseLabel: null, phaseProgress: null } as unknown as UiHandles);
  return { state, simA, simB };
}

beforeEach(() => {
  clockMs = 0;
  nextFrame = null;
  vi.stubGlobal("performance", { now: () => clockMs });
  vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
    nextFrame = callback;
    return 0;
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("shell loop: arrivals follow simulated time", () => {
  it.each([30, 60, 144, 240])(
    "spawns the scenario rate for each simulated minute on a %i Hz display",
    (hz) => {
      const { simA } = startLoop({ phases: steady(60), speed: 1 });

      runFrames(2 * 60 * TICKS_PER_SEC, hz);

      expect(simA.ticks).toBe(2 * 60 * TICKS_PER_SEC);
      expect(simA.arrivals.length).toBeGreaterThanOrEqual(119);
      expect(simA.arrivals.length).toBeLessThanOrEqual(120);
    },
  );

  it.each([1, 2, 16, 64])("moves the phase clock with the sim at speed %i", (speed) => {
    const { state, simA } = startLoop({ phases: steady(0), speed });

    runFrames(60, 60);

    expect(state.traffic.progressInPhase() * 600).toBeCloseTo(simA.ticks / TICKS_PER_SEC, 6);
  });

  it("applies the intensity slider to the simulated rate", () => {
    const { state, simA } = startLoop({ phases: steady(60), speed: 64 });
    state.traffic.setIntensity(2);

    runFrames(225, 60);

    expect(simA.ticks).toBe(4 * 60 * TICKS_PER_SEC);
    expect(simA.arrivals.length).toBeGreaterThanOrEqual(479);
    expect(simA.arrivals.length).toBeLessThanOrEqual(480);
  });

  it("adds no riders for the time that a background tab was asleep", () => {
    const { simA } = startLoop({ phases: steady(60), speed: 1 });
    runFrames(1, 60);

    clockMs += 60_000;
    runFrames(1, 60);

    expect(simA.ticks).toBe(2);
    expect(simA.arrivals).toHaveLength(0);
  });

  it("gives both compare panes the same riders at the same ticks", () => {
    const { simA, simB } = startLoop({ phases: steady(120), speed: 64, compare: true });

    runFrames(225, 144);

    expect(simB.ticks).toBe(simA.ticks);
    expect(simA.arrivals.length).toBeGreaterThanOrEqual(479);
    expect(simB.arrivals).toEqual(simA.arrivals);
  });

  it("repeats a run from the same seed on displays with different refresh rates", () => {
    const slow = startLoop({ phases: steady(60), speed: 2 });
    runFrames(3600, 60);
    const fast = startLoop({ phases: steady(60), speed: 2 });
    runFrames(3600, 144);

    expect(slow.simA.arrivals.length).toBeGreaterThan(0);
    expect(fast.simA.arrivals).toEqual(slow.simA.arrivals);
  });
});
