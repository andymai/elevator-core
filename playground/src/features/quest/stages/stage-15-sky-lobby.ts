import { arrivals } from "./seed-helpers";
import type { Stage } from "./types";

/**
 * Stage 15 — Sky Lobby.
 *
 * Two dispatch groups (low-rise and high-rise) sharing a sky-lobby
 * floor. Reads like a small skyscraper: lobby + low floors are
 * one group, sky-lobby + high floors are another, and a transfer
 * at the sky lobby connects them. Introduces assignLineToGroup
 * and reassignElevatorToLine.
 *
 * The starter code leaves two cars on the low line, but most riders
 * need the high line; star tiers reward moving the Floater there.
 */
const STAGE_15_RON = `SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Quest 15",
        stops: [
            StopConfig(id: StopId(0), name: "Lobby", position: 0.0),
            StopConfig(id: StopId(1), name: "L2", position: 4.0),
            StopConfig(id: StopId(2), name: "L3", position: 8.0),
            StopConfig(id: StopId(3), name: "L4", position: 12.0),
            StopConfig(id: StopId(4), name: "Sky", position: 16.0),
            StopConfig(id: StopId(5), name: "H1", position: 20.0),
            StopConfig(id: StopId(6), name: "H2", position: 24.0),
            StopConfig(id: StopId(7), name: "H3", position: 28.0),
            StopConfig(id: StopId(8), name: "H4", position: 32.0),
        ],
        lines: Some([
            LineConfig(
                id: 0, name: "Low",
                serves: [StopId(0), StopId(1), StopId(2), StopId(3), StopId(4)],
                elevators: [
                    ElevatorConfig(
                        id: 0, name: "Low",
                        max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(0),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                    ElevatorConfig(
                        id: 2, name: "Floater",
                        max_speed: 2.5, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(0),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                ],
            ),
            LineConfig(
                id: 1, name: "High",
                serves: [StopId(4), StopId(5), StopId(6), StopId(7), StopId(8)],
                elevators: [
                    ElevatorConfig(
                        id: 1, name: "High",
                        max_speed: 3.0, acceleration: 1.5, deceleration: 2.0,
                        weight_capacity: 800.0,
                        starting_stop: StopId(4),
                        door_open_ticks: 55, door_transition_ticks: 14,
                    ),
                ],
            ),
        ]),
        groups: Some([
            GroupConfig(id: 0, name: "Low", lines: [0], dispatch: Scan),
            GroupConfig(id: 1, name: "High", lines: [1], dispatch: Scan),
        ]),
    ),
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 30,
        weight_range: (50.0, 100.0),
    ),
)`;

const STAGE_15_STARTER = `// Stage 15 — Sky Lobby
//
// Three cars over nine stops, on two lines that meet at Sky. Each
// line has its own dispatcher group:
//   - low line (Lobby to Sky): cars 0n (Low) and 2n (Floater)
//   - high line (Sky to H4): car 1n (High)
//
// lineForElevator(carRef) returns the line of a car;
// reassignElevatorToLine(carRef, lineRef) moves a car;
// assignLineToGroup(lineRef, groupId) puts a line under a group's
// dispatcher (groupId is a plain number, not a bigint ref).
//
// Most riders wait at Sky for the high floors. Which line needs the
// Floater?

sim.setStrategy("etd");
`;

export const STAGE_15_SKY_LOBBY: Stage = {
  id: "sky-lobby",
  title: "Sky Lobby",
  brief: "Three cars, two zones, one sky lobby. Put the Floater where the riders are.",
  section: "topology",
  configRon: STAGE_15_RON,
  unlockedApi: ["setStrategy", "lineForElevator", "assignLineToGroup", "reassignElevatorToLine"],
  // Three-car building with two zones. The lobby stream keeps Low
  // busy and sends some riders through Sky to the high floors. The
  // heavy stream starts at Sky, so one High car cannot keep up.
  // 36 riders gives margin over the 30-pass.
  seedRiders: [
    ...arrivals(10, {
      origin: 0,
      destinations: [2, 3, 6, 1, 7],
      intervalTicks: 70,
    }),
    ...arrivals(18, {
      origin: 4,
      destinations: [8, 6, 7, 5],
      intervalTicks: 30,
    }),
    ...arrivals(8, {
      origin: 7,
      destinations: [4, 5],
      startTick: 200,
      intervalTicks: 60,
    }),
  ],
  maxTicks: 7200,
  baseline: "etd",
  passFn: ({ delivered }) => delivered >= 30,
  starFns: [
    // 2★: a better strategy without a change to the lines.
    ({ delivered, metrics }) => delivered >= 30 && metrics.avg_wait_s < 17,
    // 3★: two cars on the high line.
    ({ delivered, metrics }) => delivered >= 30 && metrics.avg_wait_s < 10,
  ],
  starterCode: STAGE_15_STARTER,
  hints: [
    "`sim.assignLineToGroup(lineRef, groupId)` puts a line under a group's dispatcher; `groupId` is a plain integer (not a ref) and the call returns the group that had the line before. This building already has one group for each line, so you can leave the groups as they are.",
    "`sim.reassignElevatorToLine(carRef, lineRef)` moves a car between lines without rebuilding the topology. `sim.lineForElevator(1n)` gives the line of the High car.",
    "3★ requires sub-10s average wait. The Floater is the lever: put it on whichever side has the bigger queue and let the dedicated cars handle their bands.",
  ],
  failHint: ({ delivered }) =>
    `Delivered ${delivered} of 30. One car serves all the high floors. Move the Floater there with \`sim.reassignElevatorToLine(2n, sim.lineForElevator(1n))\`.`,
  referenceSolution: `// Canonical stage-15 solution.
// Most riders wait on the high line, so move the Floater there.

sim.reassignElevatorToLine(2n, sim.lineForElevator(1n));
sim.setStrategy("etd");
`,
};
