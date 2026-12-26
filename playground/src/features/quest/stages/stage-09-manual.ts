import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 9 — Take the Wheel.
 *
 * Manual mode. setServiceMode(carRef, "manual") takes the car off
 * the dispatcher's hands; setTargetVelocity(carRef, v) commands
 * direction and speed. A manual car does not serve calls, so the
 * controller drives it for part of the run and then gives it back to
 * the dispatcher with setServiceMode(carRef, "normal").
 */
const STAGE_09_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 9",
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
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 70,
        weight_range: (50.0, 100.0),
    ),
)`;

const STAGE_09_STARTER = `// Stage 9 — Take the Wheel
//
// Manual mode hands the car over to your code. After you switch:
//   sim.setServiceMode(carRef, "manual");
//   sim.setTargetVelocity(carRef, +2.5);  // m/s, +up -down
//
// A manual car goes where you drive it, but it does not stop for
// calls or open its doors. To serve riders, give it back:
//   sim.setServiceMode(carRef, "normal");
//
// sim.onEvent("passing-floor", handler) tells you where the car is.
//
// The dispatcher passes this stage without help. Drive the car
// yourself for a while and see what that costs.

sim.setStrategy("etd");
`;

export const STAGE_09_MANUAL: Stage = {
  id: "manual",
  title: "Take the Wheel",
  brief: "Switch a car to manual control. Drive it yourself.",
  section: "events-manual",
  configRon: STAGE_09_RON,
  unlockedApi: ["setStrategy", "setServiceMode", "setTargetVelocity", "onEvent"],
  // Sparse traffic so the player can focus on manual-drive timing.
  // 10 riders, generously spaced — enough margin over the 8-pass
  // threshold that a small mistake (one missed boarding) doesn't
  // fail the stage outright.
  seedRiders: [
    ...arrivals(10, {
      origin: 0,
      destinations: [3, 5, 2, 4],
      intervalTicks: 70,
    }),
  ],
  maxTicks: 3600,
  baseline: "self-autopilot",
  passFn: ({ delivered }) => delivered >= 8,
  starFns: [
    ({ delivered, metrics }) => delivered >= 8 && metrics.avg_wait_s < 28,
    ({ delivered, metrics }) => delivered >= 8 && metrics.avg_wait_s < 22,
  ],
  starterCode: STAGE_09_STARTER,
  hints: [
    "Manual mode is a tradeoff: the car goes where you want, but nobody gets on or off until you give it back to the dispatcher.",
    "Setting target velocity to 0 does not stop the car at once. The car slows down at its normal rate, so it can stop between two floors.",
    '3★ needs an average wait under 22 s. Start with `setStrategy("etd")` (the starter code), then add a short manual drive and return to `"normal"` in a `passing-floor` handler.',
  ],
  failHint: ({ delivered }) =>
    `Delivered ${delivered} of 8. A manual car does not serve riders. Call \`sim.setServiceMode(0n, "normal")\` in an \`onEvent\` handler to give the car back to the dispatcher.`,
  referenceSolution: `// Canonical stage-9 solution.
// Drive the car up by hand. Give it back to the dispatcher when it
// passes the first floor.

sim.setServiceMode(0n, "manual");
sim.setTargetVelocity(0n, 2.5);

sim.onEvent("passing-floor", () => {
  sim.setServiceMode(0n, "normal");
});
`,
};
