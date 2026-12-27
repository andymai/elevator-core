//! `WasmSim::reroute` in a building with more than one dispatch group.

use elevator_wasm::{WasmSim, WasmU64Result, WasmVoidResult};

/// Group 0 serves stops 0 and 1. Group 1 serves stops 1, 2, and 3.
/// Group 2 serves stops 4 and 5 and shares no stop with the others.
const THREE_GROUPS: &str = r#"SimConfig(
    schema_version: 1,
    building: BuildingConfig(
        name: "Three Groups",
        stops: [
            StopConfig(id: StopId(0), name: "Ground", position: 0.0),
            StopConfig(id: StopId(1), name: "Transfer", position: 10.0),
            StopConfig(id: StopId(2), name: "High", position: 20.0),
            StopConfig(id: StopId(3), name: "Roof", position: 30.0),
            StopConfig(id: StopId(4), name: "Annex Ground", position: 0.0),
            StopConfig(id: StopId(5), name: "Annex Top", position: 10.0),
        ],
        lines: Some([
            LineConfig(
                id: 1, name: "Low", serves: [StopId(0), StopId(1)],
                elevators: [ElevatorConfig(
                    id: 1, name: "Low car",
                    max_speed: 2.0, acceleration: 1.5, deceleration: 2.0,
                    weight_capacity: 800.0, starting_stop: StopId(0),
                    door_open_ticks: 10, door_transition_ticks: 5,
                )],
            ),
            LineConfig(
                id: 2, name: "High", serves: [StopId(1), StopId(2), StopId(3)],
                elevators: [ElevatorConfig(
                    id: 2, name: "High car",
                    max_speed: 2.0, acceleration: 1.5, deceleration: 2.0,
                    weight_capacity: 800.0, starting_stop: StopId(1),
                    door_open_ticks: 10, door_transition_ticks: 5,
                )],
            ),
            LineConfig(
                id: 3, name: "Annex", serves: [StopId(4), StopId(5)],
                elevators: [ElevatorConfig(
                    id: 3, name: "Annex car",
                    max_speed: 2.0, acceleration: 1.5, deceleration: 2.0,
                    weight_capacity: 800.0, starting_stop: StopId(4),
                    door_open_ticks: 10, door_transition_ticks: 5,
                )],
            ),
        ]),
        groups: Some([
            GroupConfig(id: 0, name: "Low", lines: [1], dispatch: Scan),
            GroupConfig(id: 1, name: "High", lines: [2], dispatch: Scan),
            GroupConfig(id: 2, name: "Annex", lines: [3], dispatch: Scan),
        ]),
    ),
    elevators: [],
    simulation: SimulationParams(ticks_per_second: 60.0),
    passenger_spawning: PassengerSpawnConfig(
        mean_interval_ticks: 120,
        weight_range: (50.0, 100.0),
    ),
)"#;

const TICK_LIMIT: u32 = 6000;

fn ok_u64(r: WasmU64Result) -> u64 {
    match r {
        WasmU64Result::Ok { value } => value,
        WasmU64Result::Err { error } => panic!("u64 result err: {error}"),
    }
}

fn ok_void(r: WasmVoidResult) {
    match r {
        WasmVoidResult::Ok {} => {}
        WasmVoidResult::Err { error } => panic!("void result err: {error}"),
    }
}

fn step_until_delivered(sim: &mut WasmSim, count: u64) -> bool {
    (0..TICK_LIMIT).any(|_| {
        sim.step_many(1);
        sim.metrics().delivered >= count
    })
}

#[test]
fn waiting_rider_in_the_second_group_is_delivered() {
    let mut sim = WasmSim::new(THREE_GROUPS, "scan", None).expect("construct sim");
    let rider = ok_u64(sim.spawn_rider(1, 2, 75.0, None));

    ok_void(sim.reroute(rider, sim.stop_entity(3)));
    assert!(
        step_until_delivered(&mut sim, 1),
        "rerouted rider was not delivered in {TICK_LIMIT} ticks"
    );
}

#[test]
fn resident_in_the_second_group_is_delivered() {
    let mut sim = WasmSim::new(THREE_GROUPS, "scan", None).expect("construct sim");
    let rider = ok_u64(sim.spawn_rider(1, 2, 75.0, None));
    assert!(
        step_until_delivered(&mut sim, 1),
        "first trip did not finish"
    );
    // The rider goes from Exiting to Arrived one tick after the delivery.
    sim.step_many(1);
    ok_void(sim.settle_rider(rider));

    ok_void(sim.reroute(rider, sim.stop_entity(3)));
    assert!(
        step_until_delivered(&mut sim, 2),
        "rerouted resident was not delivered in {TICK_LIMIT} ticks"
    );
}

#[test]
fn unreachable_destination_is_an_error() {
    let mut sim = WasmSim::new(THREE_GROUPS, "scan", None).expect("construct sim");
    let rider = ok_u64(sim.spawn_rider(1, 2, 75.0, None));

    assert!(matches!(
        sim.reroute(rider, sim.stop_entity(4)),
        WasmVoidResult::Err { .. }
    ));
    assert!(
        step_until_delivered(&mut sim, 1),
        "a rejected reroute must keep the original trip"
    );
}
