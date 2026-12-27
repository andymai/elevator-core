import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 11 — Fire Alarm.
 *
 * Mid-run the stage sends a fire-alarm event, and later an
 * alarm-cleared event. The controller halts every car with
 * emergencyStop and returns the cars to service when the alarm is
 * over. The grade counts riders only: it does not see if the cars
 * stopped.
 *
 * In the real building, fire-service mode is mandatory. In the
 * curriculum it teaches you that emergencyStop exists and how to
 * react quickly to an event.
 */
const STAGE_11_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 11",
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
        mean_interval_ticks: 50,
        weight_range: (50.0, 100.0),
    ),
)`;

const STAGE_11_STARTER = `// Stage 11 — Fire Alarm
//
// During the run you get two events:
//   - fire-alarm (stop every car)
//   - alarm-cleared (return every car to service)
//
// emergencyStop(carRef) brings a car to a halt. It works only on a
// car in manual mode, so call setServiceMode(carRef, "manual") first.
// The cars are 0n and 1n.

sim.setStrategy("nearest");

sim.onEvent("fire-alarm", () => {
  // Stop every car here.
});
`;

export const STAGE_11_FIRE_ALARM: Stage = {
  id: "fire-alarm",
  title: "Fire Alarm",
  brief: "Halt every car cleanly when an alarm fires. Standard dispatch otherwise.",
  section: "events-manual",
  configRon: STAGE_11_RON,
  unlockedApi: ["setStrategy", "onEvent", "drainEvents", "emergencyStop", "setServiceMode"],
  // Steady traffic before the alarm and a tail after it, so the
  // controller gets graded on both halves of the scenario. A
  // controller that never returns its cars to service cannot reach
  // the 18 deliveries.
  seedRiders: [
    ...arrivals(12, {
      origin: 0,
      destinations: [2, 3, 4, 5, 1],
      intervalTicks: 40,
    }),
    ...arrivals(10, {
      origin: 0,
      destinations: [3, 5, 2, 4],
      startTick: 600,
      intervalTicks: 50,
    }),
  ],
  maxTicks: 4500,
  scheduledEvents: [
    { atTick: 600, event: { kind: "fire-alarm" } },
    { atTick: 900, event: { kind: "alarm-cleared" } },
  ],
  baseline: "scan",
  passFn: ({ delivered, abandoned }) => delivered >= 18 && abandoned <= 2,
  starFns: [
    ({ abandoned, metrics }) => abandoned === 0 && metrics.avg_wait_s < 16,
    ({ abandoned, metrics }) => abandoned === 0 && metrics.avg_wait_s < 8,
  ],
  starterCode: STAGE_11_STARTER,
  hints: [
    "`emergencyStop(carRef)` brakes a car at once, also between two floors. It throws if the car is not in manual mode.",
    'In the `fire-alarm` handler, call `setServiceMode(carRef, "manual")` and then `emergencyStop(carRef)` for each car. Dispatch gives no work to a car in manual mode.',
    '3★ requires an average wait under 8 s and zero abandons. Set each car back to `"normal"` in an `alarm-cleared` handler, and try a stronger strategy than `nearest`.',
  ],
  failHint: ({ delivered, abandoned }) => {
    const issues: string[] = [];
    if (delivered < 18) issues.push(`delivered ${delivered} of 18`);
    if (abandoned > 2) issues.push(`${abandoned} abandoned (max 2)`);
    return `Run short — ${issues.join(", ")}. Stop the cars on \`fire-alarm\`, then set each car to \`"normal"\` on \`alarm-cleared\` so that it serves riders again.`;
  },
  referenceSolution: `// Canonical stage-11 solution.
// Halt both cars on the alarm. Return them to service when it clears.

const cars = [0n, 1n];

sim.setStrategy("etd");

sim.onEvent("fire-alarm", () => {
  for (const car of cars) {
    sim.setServiceMode(car, "manual");
    sim.emergencyStop(car);
  }
});

sim.onEvent("alarm-cleared", () => {
  for (const car of cars) {
    sim.setServiceMode(car, "normal");
  }
});
`,
};
