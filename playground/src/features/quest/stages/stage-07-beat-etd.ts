import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 7 — Beat ETD.
 *
 * Three cars, ten stops, mixed traffic. The baseline is the built-in
 * ETD strategy — the strongest classical dispatcher elevator-core
 * ships with. The player has to write a `rank()` that comes close to
 * it with less information.
 *
 * Pass: deliver under heavy load. 2★/3★: use the traffic pattern to
 * cut the average wait below what distance alone gives.
 */
const STAGE_07_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 7",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
            StopConfig(id: StopId(5), name: "F6", position: 20.0),
            StopConfig(id: StopId(6), name: "F7", position: 24.0),
            StopConfig(id: StopId(7), name: "F8", position: 28.0),
            StopConfig(id: StopId(8), name: "F9", position: 32.0),
            StopConfig(id: StopId(9), name: "F10", position: 36.0),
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
        ElevatorConfig(
            id: 2, name: "Car 3",
            max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 20,
        weight_range: (50.0, 100.0),
    ),
)`;

export const STAGE_07_BEAT_ETD: Stage = {
  id: "beat-etd",
  title: "Beat ETD",
  brief: "Three cars, mixed traffic. The strongest built-in is your baseline.",
  section: "strategies",
  configRon: STAGE_07_RON,
  unlockedApi: ["setStrategyJs"],
  // Heavy mixed traffic over ten stops, three cars. Two streams:
  // a sustained lobby up-rush (where direction-aware ranks earn
  // their keep) and a slower top-down trickle that punishes ranks
  // that ignore the cars on the way back. 48 riders to allow
  // margin over the 40-delivery pass.
  seedRiders: [
    ...arrivals(36, {
      origin: 0,
      destinations: [4, 6, 8, 2, 5, 9, 3, 7, 6, 8, 4, 5],
      intervalTicks: 18,
    }),
    ...arrivals(12, {
      origin: 9,
      destinations: [0, 1, 2, 3],
      startTick: 360,
      intervalTicks: 30,
    }),
  ],
  maxTicks: 7500,
  baseline: "etd",
  passFn: ({ delivered }) => delivered >= 40,
  starFns: [
    // 2★: better than distance alone.
    ({ delivered, metrics }) => delivered >= 40 && metrics.avg_wait_s < 30,
    // 3★: also serve the busy lobby first.
    ({ delivered, metrics }) => delivered >= 40 && metrics.avg_wait_s < 26,
  ],
  starterCode: `// Stage 7 — Beat ETD
//
// ETD minimises estimated time-to-destination. It also knows where
// each rider wants to go. Your rank() knows:
//   - distance between car and stop (Stage 6)
//   - car direction (ctx.carDirection: 1 up, -1 down, 0 idle)
//   - which stop it is (ctx.stop and ctx.stopPosition)
//
// Start with distance, layer the rest in.

sim.setStrategyJs("rival-etd", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  return distance;
});
`,
  hints: [
    "Look at the traffic: 36 of the 48 riders wait at the lobby, and 12 wait at the top floor. Distance treats all floors the same.",
    "`rank()` does not see how full a car is. Use what it has: distance, direction and the stop.",
    "3★ needs an average wait under 26 s. Let the cost go up with `ctx.stopPosition`, so that the cars come back to the lobby first.",
  ],
  failHint: ({ delivered }) =>
    `Delivered ${delivered} of 40. If a car does not leave a stop, give the stop where it stands a high cost. Then change the cost of the other stops to match the traffic.`,
  referenceSolution: `// Canonical stage-7 solution.
// Most riders wait at the lobby, so low stops cost less than high ones.

sim.setStrategyJs("lobby-first", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  if (distance < 0.1) return 1000;
  return distance + ctx.stopPosition;
});
`,
};
