//! Accessors without a status code set `ev_last_error` for the id `0`.

#![allow(unsafe_code, clippy::missing_panics_doc)]

use elevator_ffi::{
    EvSim, EvStatus, ev_last_error, ev_sim_abandoned_count_at, ev_sim_braking_distance,
    ev_sim_create, ev_sim_destroy, ev_sim_elevator_direction, ev_sim_elevator_load,
    ev_sim_elevator_move_count, ev_sim_find_stop_at_position_on_line, ev_sim_future_stop_position,
    ev_sim_line_for_elevator, ev_sim_occupancy, ev_sim_position_at, ev_sim_resident_count_at,
    ev_sim_set_arrival_log_retention_ticks, ev_sim_velocity, ev_sim_waiting_count_at,
};
use std::ffi::{CStr, CString};

fn with_default_sim(check: impl FnOnce(*mut EvSim)) {
    let path = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../../assets/config/default.ron"
    );
    let path = CString::new(path).unwrap();
    // Safety: `path` is a valid C string.
    let sim = unsafe { ev_sim_create(path.as_ptr()) };
    assert!(!sim.is_null());
    check(sim);
    // Safety: `sim` came from `ev_sim_create` and has no other user.
    unsafe { ev_sim_destroy(sim) };
}

fn last_error() -> String {
    let message = ev_last_error();
    if message.is_null() {
        return String::new();
    }
    // Safety: a non-null message is a valid C string until the next call.
    unsafe { CStr::from_ptr(message) }
        .to_str()
        .unwrap()
        .to_owned()
}

macro_rules! assert_last_error {
    ($call:expr, $error:expr) => {
        // Safety: the simulation handle in `$call` is live.
        let _ = unsafe { $call };
        assert_eq!(last_error(), $error, stringify!($call));
    };
}

#[test]
fn accessors_name_an_invalid_id() {
    const STOP: &str = "stop_entity_id is invalid";
    const ELEVATOR: &str = "elevator_entity_id is invalid";
    with_default_sim(|sim| {
        assert_last_error!(ev_sim_waiting_count_at(sim, 0), STOP);
        assert_last_error!(ev_sim_resident_count_at(sim, 0), STOP);
        assert_last_error!(ev_sim_abandoned_count_at(sim, 0), STOP);
        assert_last_error!(ev_sim_occupancy(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_elevator_load(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_elevator_direction(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_elevator_move_count(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_line_for_elevator(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_velocity(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_braking_distance(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_future_stop_position(sim, 0), ELEVATOR);
        assert_last_error!(ev_sim_position_at(sim, 0, 1.0), "entity_id is invalid");
        assert_last_error!(
            ev_sim_find_stop_at_position_on_line(sim, 0.0, 0),
            "line_entity_id is invalid"
        );
    });
}

#[test]
fn arrival_log_retention_accepts_zero() {
    with_default_sim(|sim| {
        // Safety: `sim` is a live handle.
        let status = unsafe { ev_sim_set_arrival_log_retention_ticks(sim, 0) };
        assert_eq!(status, EvStatus::Ok);
    });
}
