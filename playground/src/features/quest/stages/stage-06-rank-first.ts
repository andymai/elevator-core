import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 6 — Your First rank().
 *
 * The trait unlock. Introduces `setStrategyJs(name, rankFn)`: the
 * controller registers a JS function that elevator-core calls for
 * every (car, stop) candidate during dispatch. Returning a number
 * scores the pair (lower is better); returning `null` excludes it.
 *
 * Implement nearest-car-style ranking. The starter code scores the
 * distance from car to stop and excludes the stop where the car
 * stands. Without that rule a waiting call at the car's own stop
 * always costs 0, and the car never leaves.
 */
const STAGE_06_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 6",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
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
        mean_interval_ticks: 40,
        weight_range: (50.0, 100.0),
    ),
)`;

const STAGE_06_STARTER = `// Stage 6 — Your First rank()
//
// sim.setStrategyJs(name, rank) registers a JS function as the
// dispatch strategy. rank({ car, carPosition, stop, stopPosition })
// returns a number (lower = better) or null to exclude the pair.
//
// Implement nearest-car ranking: distance between car and stop.
// The distance to the stop where the car stands is 0. That is always
// the best score, so the car would never leave. Exclude that stop.

sim.setStrategyJs("my-rank", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return null;
  return distance;
});
`;

export const STAGE_06_RANK_FIRST: Stage = {
  id: "rank-first",
  title: "Your First rank()",
  brief: "Implement dispatch as a function. Score each (car, stop) pair.",
  section: "strategies",
  configRon: STAGE_06_RON,
  unlockedApi: ["setStrategyJs"],
  // Mixed bidirectional traffic over six stops. The starter rank()
  // clears 1★. A rank that keeps the car's own stop as a last choice
  // earns the star tiers. 24 riders gives players margin over the
  // 20-delivery pass threshold.
  seedRiders: [
    ...arrivals(12, { origin: 0, destinations: [2, 4, 5, 3], intervalTicks: 30 }),
    ...arrivals(12, {
      origin: 5,
      destinations: [0, 1, 2, 3],
      startTick: 240,
      intervalTicks: 35,
    }),
  ],
  maxTicks: 3600,
  baseline: "nearest",
  passFn: ({ delivered }) => delivered >= 20,
  starFns: [
    // 2★: better than the starter code.
    ({ delivered, metrics }) => delivered >= 20 && metrics.avg_wait_s < 16,
    // 3★: close to the built-in nearest-car strategy.
    ({ delivered, metrics }) => delivered >= 20 && metrics.avg_wait_s < 13,
  ],
  starterCode: STAGE_06_STARTER,
  hints: [
    "The context object has `car` and `stop` (ids as bigints), and `carPosition` and `stopPosition` (numbers, in metres).",
    "Returning `null` excludes the pair from assignment. If you exclude the stop where the car stands, a rider who arrives there waits until the car leaves and comes back.",
    "3★ needs an average wait under 13 s. Return a high cost, such as 1000, for the stop where the car stands. The car then picks up riders there when it has no other work.",
  ],
  failHint: ({ delivered }) =>
    `Delivered ${delivered} of 20. If a car does not leave a stop, give the stop where it stands a high cost. Also make sure that \`rank()\` returns a number or \`null\`: \`undefined\` or a string drops the pair from assignment.`,
  referenceSolution: `// Canonical stage-6 solution.
// Nearest car, with the car's own stop as the last choice.

sim.setStrategyJs("my-rank", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  return distance;
});
`,
};
