//! `ev_sim_reroute` in a building with more than one dispatch group.

#![allow(unsafe_code, clippy::missing_panics_doc)]

use elevator_ffi::{
    EvFrame, EvSim, EvStatus, ev_last_error, ev_sim_create, ev_sim_destroy, ev_sim_disable,
    ev_sim_frame, ev_sim_reroute, ev_sim_settle_rider, ev_sim_spawn_rider, ev_sim_step,
    ev_sim_stop_entity,
};
use std::ffi::{CStr, CString};
use std::mem::MaybeUninit;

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

fn last_error() -> String {
    let p = ev_last_error();
    if p.is_null() {
        return String::new();
    }
    unsafe { CStr::from_ptr(p).to_string_lossy().into_owned() }
}

fn build(test_name: &str) -> *mut EvSim {
    let path = std::path::Path::new(env!("CARGO_TARGET_TMPDIR"))
        .join(format!("reroute_{test_name}_{}.ron", std::process::id()));
    std::fs::write(&path, THREE_GROUPS).expect("write temp ron");
    let c_path = CString::new(path.to_str().expect("utf-8 path")).unwrap();
    let sim = unsafe { ev_sim_create(c_path.as_ptr()) };
    std::fs::remove_file(&path).expect("remove temp ron");
    assert!(!sim.is_null(), "failed to build sim: {}", last_error());
    sim
}

fn spawn(sim: *mut EvSim, from: u64, to: u64) -> u64 {
    let mut rider = 0;
    assert_eq!(
        unsafe { ev_sim_spawn_rider(sim, from, to, 75.0, &raw mut rider) },
        EvStatus::Ok,
        "{}",
        last_error()
    );
    rider
}

fn delivered(sim: *mut EvSim) -> u64 {
    let mut frame = MaybeUninit::<EvFrame>::uninit();
    assert_eq!(
        unsafe { ev_sim_frame(sim, frame.as_mut_ptr()) },
        EvStatus::Ok
    );
    unsafe { frame.assume_init() }.metrics.total_delivered
}

fn step_until_delivered(sim: *mut EvSim, count: u64) -> bool {
    (0..TICK_LIMIT).any(|_| {
        assert_eq!(unsafe { ev_sim_step(sim) }, EvStatus::Ok);
        delivered(sim) >= count
    })
}

#[test]
fn waiting_rider_in_the_second_group_is_delivered() {
    let sim = build("waiting");
    let [transfer, high, roof] = [1, 2, 3].map(|id| unsafe { ev_sim_stop_entity(sim, id) });
    let rider = spawn(sim, transfer, high);

    assert_eq!(
        unsafe { ev_sim_reroute(sim, rider, roof) },
        EvStatus::Ok,
        "{}",
        last_error()
    );
    assert!(
        step_until_delivered(sim, 1),
        "rerouted rider was not delivered in {TICK_LIMIT} ticks"
    );
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn resident_in_the_second_group_is_delivered() {
    let sim = build("resident");
    let [transfer, high, roof] = [1, 2, 3].map(|id| unsafe { ev_sim_stop_entity(sim, id) });
    let rider = spawn(sim, transfer, high);
    assert!(step_until_delivered(sim, 1), "first trip did not finish");
    // The rider goes from Exiting to Arrived one tick after the delivery.
    assert_eq!(unsafe { ev_sim_step(sim) }, EvStatus::Ok);
    assert_eq!(unsafe { ev_sim_settle_rider(sim, rider) }, EvStatus::Ok);

    assert_eq!(
        unsafe { ev_sim_reroute(sim, rider, roof) },
        EvStatus::Ok,
        "{}",
        last_error()
    );
    assert!(
        step_until_delivered(sim, 2),
        "rerouted resident was not delivered in {TICK_LIMIT} ticks"
    );
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn closed_destination_returns_not_found_and_own_stop_returns_invalid_arg() {
    let sim = build("refused");
    let [transfer, high, roof] = [1, 2, 3].map(|id| unsafe { ev_sim_stop_entity(sim, id) });
    let rider = spawn(sim, transfer, high);
    assert_eq!(unsafe { ev_sim_disable(sim, roof) }, EvStatus::Ok);

    assert_eq!(
        unsafe { ev_sim_reroute(sim, rider, roof) },
        EvStatus::NotFound
    );
    assert_eq!(
        unsafe { ev_sim_reroute(sim, rider, transfer) },
        EvStatus::InvalidArg
    );
    assert!(
        step_until_delivered(sim, 1),
        "a rejected reroute must keep the original trip"
    );
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn unreachable_destination_returns_not_found() {
    let sim = build("unreachable");
    let [transfer, high, annex] = [1, 2, 4].map(|id| unsafe { ev_sim_stop_entity(sim, id) });
    let rider = spawn(sim, transfer, high);

    assert_eq!(
        unsafe { ev_sim_reroute(sim, rider, annex) },
        EvStatus::NotFound
    );
    assert!(last_error().contains("reroute"), "{}", last_error());
    assert!(
        step_until_delivered(sim, 1),
        "a rejected reroute must keep the original trip"
    );
    unsafe { ev_sim_destroy(sim) };
}
