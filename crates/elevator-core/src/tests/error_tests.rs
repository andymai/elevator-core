use crate::components::{Accel, Route, Speed, Weight};
use crate::error::SimError;
use crate::ids::GroupId;
use crate::sim::Simulation;
use crate::stop::{StopConfig, StopId};

use super::helpers::{default_config, scan};

// ── Config validation ────────────────────────────────────────────

#[test]
fn rejects_zero_stops() {
    let mut config = default_config();
    config.building.stops.clear();
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "building.stops",
            ..
        }
    ));
}

#[test]
fn rejects_duplicate_stop_ids() {
    let mut config = default_config();
    config.building.stops.push(StopConfig {
        id: StopId(0), // duplicate
        name: "Dup".into(),
        position: 12.0,
    });
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "building.stops",
            ..
        }
    ));
}

#[test]
fn rejects_zero_elevators() {
    let mut config = default_config();
    config.elevators.clear();
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "elevators",
            ..
        }
    ));
}

#[test]
fn rejects_negative_max_speed() {
    let mut config = default_config();
    config.elevators[0].max_speed = Speed { value: -1.0 };
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "elevators.max_speed",
            ..
        }
    ));
}

#[test]
fn rejects_zero_acceleration() {
    let mut config = default_config();
    config.elevators[0].acceleration = Accel::from(0.0);
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "elevators.acceleration",
            ..
        }
    ));
}

#[test]
fn rejects_negative_deceleration() {
    let mut config = default_config();
    config.elevators[0].deceleration = Accel { value: -0.5 };
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "elevators.deceleration",
            ..
        }
    ));
}

#[test]
fn rejects_zero_weight_capacity() {
    let mut config = default_config();
    config.elevators[0].weight_capacity = Weight::from(0.0);
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "elevators.weight_capacity",
            ..
        }
    ));
}

#[test]
fn rejects_invalid_starting_stop() {
    let mut config = default_config();
    config.elevators[0].starting_stop = StopId(999);
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "elevators.starting_stop",
            ..
        }
    ));
}

#[test]
fn rejects_zero_ticks_per_second() {
    let mut config = default_config();
    config.simulation.ticks_per_second = 0.0;
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "simulation.ticks_per_second",
            ..
        }
    ));
}

#[test]
fn rejects_negative_ticks_per_second() {
    let mut config = default_config();
    config.simulation.ticks_per_second = -60.0;
    let err = Simulation::new(&config, scan()).unwrap_err();
    assert!(matches!(
        err,
        SimError::InvalidConfig {
            field: "simulation.ticks_per_second",
            ..
        }
    ));
}

#[test]
fn valid_config_succeeds() {
    let config = default_config();
    assert!(Simulation::new(&config, scan()).is_ok());
}

// ── Spawn errors ─────────────────────────────────────────────────

#[test]
fn spawn_rider_unknown_stop_returns_error() {
    let mut sim = Simulation::new(&default_config(), scan()).unwrap();
    let err = sim.spawn_rider(StopId(99), StopId(0), 70.0).unwrap_err();
    assert!(matches!(err, SimError::StopNotFound(StopId(99))));
}

#[test]
fn spawn_rider_unknown_destination_returns_error() {
    let mut sim = Simulation::new(&default_config(), scan()).unwrap();
    let err = sim.spawn_rider(StopId(0), StopId(99), 70.0).unwrap_err();
    assert!(matches!(err, SimError::StopNotFound(StopId(99))));
}

// ── Error message quality ────────────────────────────────────────

#[test]
fn stop_not_found_display_is_readable() {
    let err = SimError::StopNotFound(StopId(42));
    let msg = format!("{err}");
    // Should render as "stop not found: StopId(42)" — NOT "StopId(StopId(42))".
    assert_eq!(msg, "stop not found: StopId(42)");
    assert!(!msg.contains("StopId(StopId"));
}

#[test]
fn duplicate_stop_id_message_readable() {
    let mut config = default_config();
    config.building.stops.push(StopConfig {
        id: StopId(0),
        name: "Dup".into(),
        position: 12.0,
    });
    let err = Simulation::new(&config, scan()).unwrap_err();
    let msg = format!("{err}");
    // Should render "duplicate StopId(0)" not "duplicate StopId(StopId(0))".
    assert!(
        msg.contains("duplicate StopId(0)"),
        "expected readable duplicate message, got: {msg}"
    );
    assert!(!msg.contains("StopId(StopId"));
}

#[test]
fn no_route_display_formats_groups_cleanly() {
    use crate::entity::EntityId;
    use crate::ids::GroupId;
    use slotmap::KeyData;

    let err = SimError::NoRoute {
        origin: EntityId::from(KeyData::from_ffi(1)),
        destination: EntityId::from(KeyData::from_ffi(2)),
        origin_groups: vec![GroupId(0), GroupId(1)],
        destination_groups: vec![],
    };
    let msg = format!("{err}");
    // Groups should render as "[GroupId(0), GroupId(1)]" not Debug format.
    assert!(
        msg.contains("[GroupId(0), GroupId(1)]"),
        "expected clean group list, got: {msg}"
    );
    assert!(msg.contains("[]"), "empty list should render as []");
}

/// A sim whose stop 2 was removed, with the entity of that stop.
fn sim_with_removed_stop() -> (Simulation, crate::entity::EntityId) {
    let mut sim = Simulation::new(&default_config(), scan()).unwrap();
    let removed = sim.stop_entity(StopId(2)).unwrap();
    sim.remove_stop(removed).unwrap();
    (sim, removed)
}

#[test]
fn spawn_through_a_group_rejects_a_removed_stop() {
    let (mut sim, removed) = sim_with_removed_stop();
    let ground = sim.stop_entity(StopId(0)).unwrap();
    for (origin, destination) in [(removed, ground), (ground, removed)] {
        let result = sim
            .build_rider(origin, destination)
            .unwrap()
            .group(GroupId(0))
            .spawn();
        assert_eq!(result, Err(SimError::NotAStop(removed)));
    }
    assert_eq!(sim.world().iter_riders().count(), 0);
}

#[test]
fn spawn_with_a_route_rejects_a_removed_stop() {
    let (mut sim, removed) = sim_with_removed_stop();
    let ground = sim.stop_entity(StopId(0)).unwrap();
    let first = sim.stop_entity(StopId(1)).unwrap();
    let mut transfer_at_removed = Route::direct(ground, removed, GroupId(0));
    transfer_at_removed
        .legs
        .extend(Route::direct(removed, first, GroupId(0)).legs);

    for (origin, destination, route) in [
        (removed, ground, Route::direct(removed, ground, GroupId(0))),
        (ground, removed, Route::direct(ground, removed, GroupId(0))),
        (ground, first, transfer_at_removed),
    ] {
        let result = sim
            .build_rider(origin, destination)
            .unwrap()
            .route(route)
            .spawn();
        assert_eq!(result, Err(SimError::NotAStop(removed)));
    }
    assert_eq!(sim.world().iter_riders().count(), 0);
}

#[test]
fn reroute_rejects_a_removed_stop() {
    let (mut sim, removed) = sim_with_removed_stop();
    let ground = sim.stop_entity(StopId(0)).unwrap();
    let first = sim.stop_entity(StopId(1)).unwrap();
    let rider = sim.spawn_rider(ground, first, 70.0).unwrap();
    let result = sim.reroute(rider, Route::direct(ground, removed, GroupId(0)));
    assert!(
        matches!(result, Err(SimError::NotAStop(id)) if id == removed),
        "got {result:?}"
    );
    assert_eq!(
        sim.world()
            .route(rider.entity())
            .and_then(Route::final_destination),
        Some(first),
        "a refused call must keep the old route"
    );
}

#[test]
fn reroute_rejects_a_complete_route() {
    let (mut sim, removed) = sim_with_removed_stop();
    let rider = sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
    let origin = sim.stop_entity(StopId(0)).unwrap();
    let end = sim.stop_entity(StopId(1)).unwrap();
    let before = sim.world().route(rider.entity()).cloned();
    for destination in [end, removed] {
        let mut route = Route::direct(origin, destination, GroupId(0));
        route.advance();
        let result = sim.reroute(rider, route);
        assert!(
            matches!(result, Err(SimError::EmptyRoute)),
            "got {result:?}"
        );
        let after = sim.world().route(rider.entity()).cloned();
        assert_eq!(format!("{after:?}"), format!("{before:?}"));
    }
}

/// A rider with such a route goes into a car and does not leave it.
#[test]
fn spawn_refuses_a_route_that_has_no_leg_left() {
    let mut sim = Simulation::new(&default_config(), scan()).unwrap();
    let origin = sim.stop_entity(StopId(0)).unwrap();
    let destination = sim.stop_entity(StopId(1)).unwrap();
    let mut complete = Route::direct(origin, destination, GroupId(0));
    complete.advance();
    let empty = Route {
        legs: Vec::new(),
        current_leg: 0,
    };
    for route in [complete, empty] {
        let result = sim
            .build_rider(origin, destination)
            .unwrap()
            .route(route)
            .spawn();
        assert_eq!(result, Err(SimError::EmptyRoute));
    }
    assert_eq!(sim.world().iter_riders().count(), 0);
}
