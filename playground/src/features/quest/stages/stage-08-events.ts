import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 8 — Event-Driven.
 *
 * The controller runs once at load, so state that changes during the
 * run has to come from events. onEvent handlers keep a Map of call
 * ages, and a custom rank() registered via setStrategyJs reads it.
 */
const STAGE_08_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 8",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
            StopConfig(id: StopId(6), name: "F7", position: 24.0),
            StopConfig(id: StopId(7), name: "F8", position: 28.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
        ElevatorConfig(
            id: 1, name: "Car 2",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 50,
        weight_range: (50.0, 100.0),
    ),
)`;

const STAGE_08_STARTER = `// Stage 8 — Event-Driven
//
// sim.onEvent(kind, handler) runs your handler for each event of
// that kind. Useful for reacting to specific moments:
//   - rider-spawned (a new wait begins)
//   - hall-button-pressed (a call lands)
//   - hall-call-cleared (a car answers the call)
//   - elevator-arrived (a stop completes)
//
// Each event has a \`tick\`. Build a rank() that incorporates
// pending hall-call ages.

const pressedAt = new Map();

sim.onEvent("hall-button-pressed", (event) => {
  pressedAt.set(event.stop, event.tick);
});

sim.setStrategyJs("event-aware", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  // pressedAt.get(Number(ctx.stop)) is the tick of the call.
  return distance;
});
`;

export const STAGE_08_EVENTS: Stage = {
  id: "events",
  title: "Event-Driven",
  brief: "React to events. Use call age to break ties when distance is equal.",
  section: "strategies",
  configRon: STAGE_08_RON,
  unlockedApi: ["setStrategyJs", "onEvent", "drainEvents"],
  // Two waves: an early up-peak burst, then a late top-floor wave
  // that lingers — exactly the case where age-aware ranks (the
  // lesson) outperform pure-distance dispatch. 30 riders across
  // both waves to clear the 25-delivery pass.
  seedRiders: [
    ...arrivals(18, {
      origin: 0,
      destinations: [3, 5, 7, 4, 6, 2],
      intervalTicks: 25,
    }),
    ...arrivals(12, {
      origin: 7,
      destinations: [0, 1, 2],
      startTick: 360,
      intervalTicks: 35,
    }),
  ],
  maxTicks: 6000,
  baseline: "scan",
  passFn: ({ delivered }) => delivered >= 25,
  starFns: [
    ({ delivered, metrics }) => delivered >= 25 && metrics.avg_wait_s < 24,
    ({ delivered, metrics }) => delivered >= 25 && metrics.avg_wait_s < 18,
  ],
  starterCode: STAGE_08_STARTER,
  hints: [
    "`sim.onEvent(kind, handler)` gives you events such as `rider-spawned`, `hall-button-pressed`, `hall-call-cleared` and `elevator-departed`. Each one has a `kind` and a `tick`.",
    "The rank function runs many times per tick. Store the tick of each call in an outer Map, keep the latest tick in a variable, and subtract the two inside `rank()` to get the age of the call.",
    "3★ requires sub-18s average. Lower the cost of a stop a little for each tick that it waits. A small weight, such as 0.02 per tick, is enough.",
  ],
  failHint: ({ delivered }) =>
    `Delivered ${delivered} of 25. Create a Map at load time and fill it in an \`onEvent\` handler. \`rank()\` reads it on each call to prefer older pending hall calls.`,
  referenceSolution: `// Canonical stage-8 solution.
// Nearest car, but a call gets cheaper while it waits.

const pressedAt = new Map();
let now = 0;

sim.onEvent("hall-button-pressed", (event) => {
  now = event.tick;
  if (!pressedAt.has(event.stop)) pressedAt.set(event.stop, now);
});

sim.onEvent("hall-call-cleared", (event) => {
  now = event.tick;
  pressedAt.delete(event.stop);
});

sim.onEvent("elevator-departed", (event) => {
  now = event.tick;
});

sim.setStrategyJs("call-age", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  const age = now - (pressedAt.get(Number(ctx.stop)) ?? now);
  return Math.max(0, 100 + distance - 0.02 * age);
});
`,
};
