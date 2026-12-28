import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 10 — Patient Boarding.
 *
 * holdDoor(carRef, ticks) extends the door-open window by that
 * many ticks. cancelDoorHold(carRef) releases the hold early.
 * Useful when a slow rider is boarding or when you want the car
 * to wait at a stop for a brief moment longer.
 *
 * The door-open window is tight. Without holdDoor the car leaves
 * riders at the lobby, and the last one of them gives up. A short
 * hold lets every rider board.
 */
const STAGE_10_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 10",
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
            door_open_ticks: 30, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 80,
        weight_range: (50.0, 100.0),
    ),
)`;

const STAGE_10_STARTER = `// Stage 10 — Patient Boarding
//
// holdDoor(carRef, ticks) keeps the doors open for that many extra
// ticks. cancelDoorHold(carRef) cancels the holds, so open doors close
// after at most their normal open time. The door cycle in this stage is
// deliberately tight (30 ticks instead of 55) — without holdDoor,
// passengers can't always board in time.
//
// The strategy alone leaves one rider behind, and that rider gives
// up. Hold the doors in a handler. event.elevator is the car number:
//
//   sim.onEvent("door-opened", (event) => {
//     // sim.holdDoor(BigInt(event.elevator), ticks);
//   });

sim.setStrategy("nearest");
`;

export const STAGE_10_HOLD_DOORS: Stage = {
  id: "hold-doors",
  title: "Patient Boarding",
  brief: "Tight door cycle. Hold the doors so slow riders make it in.",
  section: "events-manual",
  configRon: STAGE_10_RON,
  unlockedApi: ["setStrategy", "onEvent", "drainEvents", "holdDoor", "cancelDoorHold"],
  // Twelve riders, generous patience so abandons only happen if the
  // player ignores the door-hold mechanic and the tight 30-tick
  // window leaves riders behind.
  seedRiders: [
    ...arrivals(12, {
      origin: 0,
      destinations: [2, 3, 4, 1, 3, 2],
      intervalTicks: 60,
      patienceTicks: 1200,
    }),
  ],
  maxTicks: 3600,
  baseline: "none",
  // Without a hold one rider never boards, so all 12 have to arrive.
  passFn: ({ delivered, abandoned }) => delivered >= 12 && abandoned === 0,
  starFns: [({ metrics }) => metrics.avg_wait_s < 10.5, ({ metrics }) => metrics.avg_wait_s < 9.8],
  starterCode: STAGE_10_STARTER,
  hints: [
    "`holdDoor(carRef, ticks)` extends the open phase by that many ticks; a second call adds its ticks to the first, and `cancelDoorHold(carRef)` cancels them all. Watch for `door-opened` events and hold briefly there.",
    "Holding too long stalls dispatch. Try a hold of 20 to 60 ticks.",
    "3★ requires an average wait under 9.8 s. Hold only as long as riders need to board: a shorter hold gets the car back to the lobby sooner.",
  ],
  failHint: ({ delivered, abandoned }) => {
    const issues: string[] = [];
    if (delivered < 12) issues.push(`delivered ${delivered} of 12`);
    if (abandoned > 0) issues.push(`${abandoned} abandoned`);
    return `Run short — ${issues.join(", ")}. The 30-tick door cycle is tight. Call \`sim.holdDoor(0n, 30)\` on each \`door-opened\` event so slow riders board.`;
  },
  referenceSolution: `// Canonical stage-10 solution.
// Hold the doors for half a second each time that they open.

sim.setStrategy("nearest");

sim.onEvent("door-opened", (event) => {
  sim.holdDoor(BigInt(event.elevator), 30);
});
`,
};
