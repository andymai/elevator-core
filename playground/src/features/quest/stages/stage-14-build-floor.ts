import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 14 — Build a Floor.
 *
 * Mid-run topology mutation. The building starts at five floors;
 * ten seconds in, the stage sends a construction-complete event and
 * the controller needs to add a sixth stop to the line so dispatch
 * starts serving the new floor. Introduces lineForElevator, addStop
 * and addStopToLine.
 *
 * This stage is intentionally low-traffic so the player can focus
 * on the topology change rather than fighting throughput. Riders to
 * and from the new floor arrive only if the floor exists, and the
 * pass needs some of them.
 */
const STAGE_14_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 14",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "F2", position: 4.0),
            StopConfig(id: StopId(2), name: "F3", position: 8.0),
            StopConfig(id: StopId(3), name: "F4", position: 12.0),
            StopConfig(id: StopId(4), name: "F5", position: 16.0),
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
        mean_interval_ticks: 80,
        weight_range: (50.0, 100.0),
    ),
)`;

const STAGE_14_STARTER = `// Stage 14 — Build a Floor
//
// The building starts five stops tall. During the run you get a
// construction-complete event with the name and the position of the
// sixth floor. Riders come for that floor only after you add it:
//
//   const line = sim.lineForElevator(0n);
//   const newStop = sim.addStop(line, event.name, event.position);
//
// Standard dispatch otherwise.

sim.setStrategy("etd");

sim.onEvent("construction-complete", (event) => {
  // Add the floor here.
});
`;

export const STAGE_14_BUILD_FLOOR: Stage = {
  id: "build-floor",
  title: "Build a Floor",
  brief: "Add a stop mid-run. The new floor must join the line dispatch sees.",
  section: "topology",
  configRon: STAGE_14_RON,
  unlockedApi: ["setStrategy", "onEvent", "lineForElevator", "addStop", "addStopToLine"],
  // Sparse low-traffic scenario so the topology mutation is the
  // focus. Eight riders use the five original floors, and eight go to
  // or from the new floor (stop 5). The pass needs 12 deliveries, so
  // a run that never adds the floor fails.
  seedRiders: [
    ...arrivals(8, {
      origin: 0,
      destinations: [2, 3, 4, 1],
      intervalTicks: 75,
    }),
    ...arrivals(5, {
      origin: 0,
      destinations: [5],
      startTick: 660,
      intervalTicks: 90,
    }),
    ...arrivals(3, {
      origin: 5,
      destinations: [0, 2, 0],
      startTick: 720,
      intervalTicks: 150,
    }),
  ],
  addedStops: [5],
  scheduledEvents: [
    { atTick: 600, event: { kind: "construction-complete", name: "F6", position: 20 } },
  ],
  maxTicks: 3600,
  baseline: "none",
  passFn: ({ delivered }) => delivered >= 12,
  starFns: [({ metrics }) => metrics.avg_wait_s < 14, ({ metrics }) => metrics.avg_wait_s < 9],
  starterCode: STAGE_14_STARTER,
  hints: [
    "`sim.addStop(lineRef, name, position)` creates a stop on the supplied line and returns its id. Dispatch serves it from the next tick. `sim.lineForElevator(0n)` gives the line of the car.",
    "`sim.addStopToLine(stopRef, lineRef)` binds an *existing* stop to one more line. You don't need it here, because `addStop` already puts the stop on its line. Note the arg order: stop first, then line.",
    "3★ requires sub-9s average wait. Add the floor as soon as `construction-complete` comes, and compare the strategies.",
  ],
  failHint: ({ delivered }) =>
    `Delivered ${delivered} of 12. The original floors bring only 8 riders. Call \`sim.addStop(sim.lineForElevator(0n), event.name, event.position)\` in a \`construction-complete\` handler to open the new floor.`,
  referenceSolution: `// Canonical stage-14 solution.
// Add the new floor to the car's line when construction is complete.

sim.setStrategy("nearest");

sim.onEvent("construction-complete", (event) => {
  sim.addStop(sim.lineForElevator(0n), event.name, event.position);
});
`,
};
