//! Bad arguments from the host return a status and a clear message.

#![allow(unsafe_code)]

use elevator_ffi::{
    EvElevatorParams, EvSim, EvStatus, ev_last_error, ev_sim_add_elevator, ev_sim_create,
    ev_sim_default_elevator_params, ev_sim_despawn_rider, ev_sim_destroy, ev_sim_elevator_entity,
    ev_sim_line_for_elevator, ev_sim_reroute, ev_sim_reroute_rider_direct,
    ev_sim_reroute_rider_shortest, ev_sim_set_elevator_restricted_stops, ev_sim_set_rider_access,
    ev_sim_set_rider_route_direct, ev_sim_set_rider_route_shortest, ev_sim_spawn_rider,
    ev_sim_spawn_rider_ex, ev_sim_step, ev_sim_stop_entity,
};
use std::ffi::{CStr, CString};
use std::mem::MaybeUninit;

type SetNumber = fn(&mut EvElevatorParams, f64);
type StopListCall = unsafe extern "C" fn(*mut EvSim, u64, *const u64, u32) -> EvStatus;

const BAD_NUMBERS: [f64; 4] = [-1.0, f64::NAN, f64::INFINITY, f64::NEG_INFINITY];

fn last_error() -> String {
    let p = ev_last_error();
    if p.is_null() {
        return String::new();
    }
    unsafe { CStr::from_ptr(p).to_string_lossy().into_owned() }
}

fn build() -> *mut EvSim {
    let path = concat!(
        env!("CARGO_MANIFEST_DIR"),
        "/../../assets/config/default.ron"
    );
    let c_path = CString::new(path).unwrap();
    let sim = unsafe { ev_sim_create(c_path.as_ptr()) };
    assert!(!sim.is_null(), "failed to build sim: {}", last_error());
    sim
}

fn first_two_stops(sim: *mut EvSim) -> (u64, u64) {
    unsafe { (ev_sim_stop_entity(sim, 0), ev_sim_stop_entity(sim, 1)) }
}

fn spawn(sim: *mut EvSim) -> u64 {
    let (from, to) = first_two_stops(sim);
    let mut rider = 0;
    assert_eq!(
        unsafe { ev_sim_spawn_rider(sim, from, to, 75.0, &raw mut rider) },
        EvStatus::Ok,
        "{}",
        last_error()
    );
    rider
}

fn add_elevator(sim: *mut EvSim, change: impl FnOnce(&mut EvElevatorParams)) -> EvStatus {
    let mut params = MaybeUninit::<EvElevatorParams>::uninit();
    assert_eq!(
        unsafe { ev_sim_default_elevator_params(params.as_mut_ptr()) },
        EvStatus::Ok
    );
    let mut params = unsafe { params.assume_init() };
    change(&mut params);
    let mut elevator = 0;
    unsafe {
        let line = ev_sim_line_for_elevator(sim, ev_sim_elevator_entity(sim, 0));
        ev_sim_add_elevator(
            sim,
            &raw const params,
            std::ptr::null(),
            0,
            line,
            0.0,
            &raw mut elevator,
        )
    }
}

#[test]
fn add_elevator_refuses_bad_physics() {
    let sim = build();
    let fields: [(&str, SetNumber); 4] = [
        ("max_speed", |p, v| p.max_speed = v),
        ("acceleration", |p, v| p.acceleration = v),
        ("deceleration", |p, v| p.deceleration = v),
        ("weight_capacity", |p, v| p.weight_capacity = v),
    ];
    for (name, set) in fields {
        for value in BAD_NUMBERS {
            assert_eq!(
                add_elevator(sim, |p| set(p, value)),
                EvStatus::InvalidArg,
                "{name} = {value}: {}",
                last_error()
            );
            assert!(last_error().contains(name), "got {:?}", last_error());
        }
    }
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn add_elevator_checks_the_documented_ranges() {
    let sim = build();
    assert_eq!(
        add_elevator(sim, |p| p.bypass_load_up_pct = 0.0),
        EvStatus::InvalidArg
    );
    assert_eq!(
        add_elevator(sim, |p| p.bypass_load_down_pct = 1.0),
        EvStatus::Ok
    );
    assert_eq!(
        add_elevator(sim, |p| p.inspection_speed_factor = 0.0),
        EvStatus::InvalidArg
    );
    assert_eq!(
        add_elevator(sim, |p| p.inspection_speed_factor = 1.5),
        EvStatus::Ok
    );
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn spawn_refuses_a_bad_weight() {
    let sim = build();
    let (from, to) = first_two_stops(sim);
    for weight in BAD_NUMBERS {
        let mut rider = 0;
        assert_eq!(
            unsafe { ev_sim_spawn_rider(sim, from, to, weight, &raw mut rider) },
            EvStatus::InvalidArg,
            "{}",
            last_error()
        );
        assert!(last_error().contains("weight"), "got {:?}", last_error());
        assert_eq!(
            unsafe {
                ev_sim_spawn_rider_ex(
                    sim,
                    from,
                    to,
                    weight,
                    false,
                    1.0,
                    -1,
                    false,
                    -1,
                    &raw mut rider,
                )
            },
            EvStatus::InvalidArg,
            "{}",
            last_error()
        );
        assert!(last_error().contains("weight"), "got {:?}", last_error());
    }
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn stop_lists_refuse_an_entity_that_is_not_a_stop() {
    let sim = build();
    let rider = spawn(sim);
    let (stop, _) = first_two_stops(sim);
    let elevator = unsafe { ev_sim_elevator_entity(sim, 0) };
    let list = [stop, rider, elevator];
    let calls: [(StopListCall, u64); 2] = [
        (ev_sim_set_elevator_restricted_stops, elevator),
        (ev_sim_set_rider_access, rider),
    ];
    for (call, target) in calls {
        let mut messages = std::collections::BTreeSet::new();
        for _ in 0..20 {
            assert_eq!(
                unsafe { call(sim, target, list.as_ptr(), 3) },
                EvStatus::InvalidArg
            );
            messages.insert(last_error());
        }
        assert_eq!(messages.len(), 1, "got {messages:?}");
        assert!(messages.iter().all(|m| m.contains("is not a stop")));
    }
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn a_missing_target_comes_before_a_bad_stop_list() {
    let sim = build();
    let rider = spawn(sim);
    let elevator = unsafe { ev_sim_elevator_entity(sim, 0) };
    assert_eq!(unsafe { ev_sim_despawn_rider(sim, rider) }, EvStatus::Ok);
    let calls: [StopListCall; 2] = [
        ev_sim_set_elevator_restricted_stops,
        ev_sim_set_rider_access,
    ];
    for call in calls {
        assert_eq!(
            unsafe { call(sim, rider, &raw const elevator, 1) },
            EvStatus::NotFound
        );
        assert!(!last_error().contains("is not a stop"));
    }
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn a_direct_route_refuses_an_entity_that_is_not_a_stop() {
    let sim = build();
    let rider = spawn(sim);
    let (from, _) = first_two_stops(sim);
    let elevator = unsafe { ev_sim_elevator_entity(sim, 0) };
    for call in [ev_sim_set_rider_route_direct, ev_sim_reroute_rider_direct] {
        assert_eq!(
            unsafe { call(sim, rider, from, elevator, 0) },
            EvStatus::InvalidArg
        );
        assert!(
            last_error().contains("is not a stop"),
            "got {:?}",
            last_error()
        );
    }
    unsafe { ev_sim_destroy(sim) };
}

#[test]
fn a_missing_rider_and_a_riding_rider_give_different_messages() {
    let calls: [unsafe extern "C" fn(*mut EvSim, u64, u64) -> EvStatus; 3] = [
        ev_sim_reroute,
        ev_sim_set_rider_route_shortest,
        ev_sim_reroute_rider_shortest,
    ];
    let sim = build();
    let (_, to) = first_two_stops(sim);

    let missing = spawn(sim);
    assert_eq!(unsafe { ev_sim_despawn_rider(sim, missing) }, EvStatus::Ok);
    for call in calls {
        assert_eq!(unsafe { call(sim, missing, to) }, EvStatus::NotFound);
        assert_eq!(last_error(), "rider not found");
    }

    let riding = spawn(sim);
    let boarded = (0..600).any(|_| {
        unsafe { ev_sim_step(sim) };
        unsafe { ev_sim_reroute(sim, riding, to) == EvStatus::NotFound }
    });
    assert!(boarded, "the rider did not board");
    for call in calls {
        assert_eq!(unsafe { call(sim, riding, to) }, EvStatus::NotFound);
        assert_eq!(last_error(), "rider has no current stop");
    }
    unsafe { ev_sim_destroy(sim) };
}
