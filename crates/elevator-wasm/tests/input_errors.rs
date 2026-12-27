//! Bad arguments from JS return an error result with a clear message.

use elevator_wasm::{WasmSim, WasmU64Result, WasmVoidResult};

const SCENARIO: &str = include_str!("../../../assets/config/default.ron");

fn build() -> WasmSim {
    WasmSim::new(SCENARIO, "scan", None).expect("construct sim")
}

fn spawn(sim: &mut WasmSim) -> u64 {
    match sim.spawn_rider(0, 1, 75.0, None) {
        WasmU64Result::Ok { value } => value,
        WasmU64Result::Err { error } => panic!("{error}"),
    }
}

fn error(result: WasmVoidResult) -> String {
    match result {
        WasmVoidResult::Ok {} => String::new(),
        WasmVoidResult::Err { error } => error,
    }
}

#[test]
fn spawn_refuses_a_bad_weight() {
    let mut sim = build();
    let (from, to) = (sim.stop_entity(0), sim.stop_entity(1));
    for weight in [-1.0, f64::NAN, f64::INFINITY] {
        assert!(matches!(
            sim.spawn_rider(0, 1, weight, None),
            WasmU64Result::Err { .. }
        ));
        assert!(matches!(
            sim.spawn_rider_by_ref(from, to, weight, None),
            WasmU64Result::Err { .. }
        ));
    }
}

#[test]
fn stop_lists_refuse_an_entity_that_is_not_a_stop() {
    let mut sim = build();
    let rider = spawn(&mut sim);
    let car = sim.elevator_entity(0);
    let list = vec![sim.stop_entity(0), rider, car];
    let mut messages = std::collections::BTreeSet::new();
    for _ in 0..20 {
        messages.insert(error(sim.set_elevator_restricted_stops(car, list.clone())));
        messages.insert(error(sim.set_rider_access(rider, list.clone())));
    }
    assert_eq!(messages.len(), 2, "got {messages:?}");
    assert!(messages.iter().all(|m| m.contains("is not a stop")));
}

#[test]
fn a_missing_target_comes_before_a_bad_stop_list() {
    let mut sim = build();
    let rider = spawn(&mut sim);
    let car = sim.elevator_entity(0);
    assert_eq!(error(sim.despawn_rider(rider)), "");
    for result in [
        sim.set_elevator_restricted_stops(rider, vec![car]),
        sim.set_rider_access(rider, vec![car]),
    ] {
        let error = error(result);
        assert!(!error.is_empty());
        assert!(!error.contains("is not a stop"), "got {error:?}");
    }
}

#[test]
fn a_direct_route_refuses_an_entity_that_is_not_a_stop() {
    let mut sim = build();
    let rider = spawn(&mut sim);
    let (from, car) = (sim.stop_entity(0), sim.elevator_entity(0));
    for result in [
        sim.set_rider_route_direct(rider, from, car, 0),
        sim.reroute_rider_direct(rider, from, car, 0),
    ] {
        let error = error(result);
        assert!(error.contains("is not a stop"), "got {error:?}");
    }
}

#[test]
fn a_missing_rider_and_a_riding_rider_give_different_messages() {
    let mut sim = build();
    let to = sim.stop_entity(1);

    let missing = spawn(&mut sim);
    assert_eq!(error(sim.despawn_rider(missing)), "");
    for result in [
        sim.set_rider_route_shortest(missing, to),
        sim.reroute_rider_shortest(missing, to),
    ] {
        let error = error(result);
        assert!(error.ends_with(": rider not found"), "got {error:?}");
    }

    let riding = spawn(&mut sim);
    let left_the_stop = (0..600).any(|_| {
        sim.step_many(1);
        (0..3).map(|id| sim.elevator_entity(id)).any(|car| {
            sim.riders_on(car).contains(&riding) && sim.velocity(car).is_some_and(|v| v != 0.0)
        })
    });
    assert!(left_the_stop, "the rider is not on a moving car");
    for result in [
        sim.set_rider_route_shortest(riding, to),
        sim.reroute_rider_shortest(riding, to),
    ] {
        let error = error(result);
        assert!(
            error.ends_with(": rider has no current stop"),
            "got {error:?}"
        );
    }
}
