import type { Stage } from "./types";

/**
 * Stage 1 — First Floor.
 *
 * The simplest possible introduction: one car, three stops, five
 * riders waiting at the lobby who all want to go up. The player calls
 * `sim.pushDestination(carId, stopId)` once per rider's destination
 * and watches dispatch carry them.
 *
 * Unlocks: `pushDestination`. Everything else throws "method locked".
 */
const STAGE_01_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 1",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "Floor 2", position: 4.0),
            StopConfig(id: StopId(2), name: "Floor 3", position: 8.0),
        ],
    ),
    elevators: [
        ElevatorConfig(
            id: 0, name: "Car 1",
            max_speed: 2.2, acceleration: 1.5, deceleration: 2.0,
            weight_capacity: 800.0,
            starting_stop: StopId(0),
            door_open_ticks: 55, door_transition_ticks: 14,
        ),
    ],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 90,
        weight_range: (50.0, 100.0),
    ),
)`;

export const STAGE_01_FIRST_FLOOR: Stage = {
  id: "first-floor",
  title: "First Floor",
  brief: "Five riders at the lobby. Pick destinations and dispatch the car.",
  section: "basics",
  configRon: STAGE_01_RON,
  unlockedApi: ["pushDestination"],
  // Five lobby riders matching the brief: three to F2, two to F3.
  // Patience is generous so a player who only queues one destination
  // still sees their riders sit (not abandon) — keeps the failure
  // mode visible and debuggable.
  seedRiders: [
    { origin: 0, destination: 1, weight: 75 },
    { origin: 0, destination: 1, weight: 75 },
    { origin: 0, destination: 1, weight: 75 },
    { origin: 0, destination: 2, weight: 75 },
    { origin: 0, destination: 2, weight: 75 },
  ],
  maxTicks: 1500,
  baseline: "none",
  // Pass: at least 5 riders delivered, no abandons.
  passFn: ({ delivered, abandoned }) => delivered >= 5 && abandoned === 0,
  starFns: [
    // 2★: one pass over both floors, in any order.
    ({ delivered, abandoned, endTick }) => delivered >= 5 && abandoned === 0 && endTick < 720,
    // 3★: serve Floor 2 on the way up to Floor 3.
    ({ delivered, abandoned, endTick }) => delivered >= 5 && abandoned === 0 && endTick < 660,
  ],
  starterCode: `// Stage 1 — First Floor
//
// Five riders at the lobby want to go up to Floor 2 or Floor 3.
// Use \`sim.pushDestination(carId, stopId)\` to send the car after them.
//
// Stop ids: 0 (Lobby), 1 (Floor 2), 2 (Floor 3).

// Send the car to Floor 3 first:
sim.pushDestination(0n, 2n);
`,
  hints: [
    "`sim.pushDestination(carId, stopId)` queues a destination. Both ids are bigints — pass them with the `n` suffix.",
    "There's only one car (id 0n). Queue it to visit each floor riders are waiting for.",
    "Pass: deliver all five riders. 3★: do it before tick 660. Stop at Floor 2 on the way up to Floor 3.",
  ],
  failHint: ({ delivered, abandoned }) => {
    const issues: string[] = [];
    if (delivered < 5) issues.push(`delivered ${delivered} of 5`);
    if (abandoned > 0) issues.push(`${abandoned} abandoned`);
    return `Run short — ${issues.join(", ")}. Call \`sim.pushDestination(0n, stopId)\` for each floor riders are heading to so nobody times out.`;
  },
  referenceSolution: `// Canonical stage-1 solution.
// Five riders at the lobby want F2 or F3 — queue both stops up front
// and let dispatch fan them out.

sim.pushDestination(0n, 1n);
sim.pushDestination(0n, 2n);
`,
};
