//! Tests that the phase of a car follows its doors when a host disables the
//! car or its stop, or removes the stop.

use crate::components::{Elevator, ElevatorPhase, RiderPhase};
use crate::dispatch::scan::ScanDispatch;
use crate::door::DoorState;
use crate::entity::{ElevatorId, EntityId, RiderId};
use crate::events::Event;
use crate::sim::Simulation;
use crate::stop::StopId;
use crate::tests::helpers::default_config;

const DOOR_CYCLE: [ElevatorPhase; 3] = [
    ElevatorPhase::DoorOpening,
    ElevatorPhase::Loading,
    ElevatorPhase::DoorClosing,
];

type HostCall = fn(&mut Simulation, ElevatorId, EntityId);

const HOST_CALLS: [(&str, HostCall); 3] = [
    ("disable stop", |sim, _, stop| sim.disable(stop).unwrap()),
    ("remove stop", |sim, _, stop| sim.remove_stop(stop).unwrap()),
    ("disable and enable car", |sim, car, _| {
        sim.disable(car.entity()).unwrap();
        sim.step();
        sim.enable(car.entity()).unwrap();
    }),
];

fn make_sim() -> (Simulation, ElevatorId) {
    let sim = Simulation::new(&default_config(), ScanDispatch::new()).unwrap();
    let id = first_car(&sim);
    (sim, id)
}

fn first_car(sim: &Simulation) -> ElevatorId {
    ElevatorId::from(sim.world().iter_elevators().next().unwrap().0)
}

fn car(sim: &Simulation, id: ElevatorId) -> &Elevator {
    sim.world().elevator(id.entity()).unwrap()
}

/// Step until the condition is true. A car whose doors are not closed must
/// have the phase of its doors on each tick, so it cannot move.
#[track_caller]
fn step_until(sim: &mut Simulation, id: ElevatorId, done: impl Fn(&Simulation) -> bool) {
    for _ in 0..2_000 {
        if done(sim) {
            return;
        }
        sim.step();
        let (phase, door) = (car(sim, id).phase(), car(sim, id).door());
        let expected = match door {
            DoorState::Closed => continue,
            DoorState::Opening { .. } => ElevatorPhase::DoorOpening,
            DoorState::Open { .. } => ElevatorPhase::Loading,
            DoorState::Closing { .. } => ElevatorPhase::DoorClosing,
        };
        assert_eq!(phase, expected, "the doors are {door}");
    }
    panic!("the condition is not true after 2000 ticks");
}

#[track_caller]
fn step_to(sim: &mut Simulation, id: ElevatorId, wanted: ElevatorPhase) {
    step_until(sim, id, |s| car(s, id).phase() == wanted);
}

#[track_caller]
fn step_to_closed(sim: &mut Simulation, id: ElevatorId) {
    step_until(sim, id, |s| car(s, id).door().is_closed());
}

/// Send the car to the middle stop and step until it has the given phase.
fn car_at_middle_stop(wanted: ElevatorPhase) -> (Simulation, ElevatorId, EntityId) {
    let (mut sim, id) = make_sim();
    let middle = sim.stop_entity(StopId(1)).unwrap();
    sim.push_destination(id, middle).unwrap();
    step_to(&mut sim, id, wanted);
    (sim, id, middle)
}

#[track_caller]
fn go_to_top(sim: &mut Simulation, id: ElevatorId) {
    let top = sim.stop_entity(StopId(2)).unwrap();
    sim.push_destination(id, top).unwrap();
    step_until(sim, id, |s| {
        car(s, id).phase() == ElevatorPhase::Loading && car(s, id).target_stop() == Some(top)
    });
}

#[test]
fn a_car_completes_its_door_cycle_before_it_moves() {
    for (name, call) in HOST_CALLS {
        for wanted in DOOR_CYCLE {
            let (mut sim, id, middle) = car_at_middle_stop(wanted);
            call(&mut sim, id, middle);
            assert_eq!(car(&sim, id).phase(), wanted, "{name}");
            go_to_top(&mut sim, id);
        }
    }
}

#[test]
fn the_door_commands_act_on_the_open_doors() {
    let commands: [fn(&mut Simulation, ElevatorId); 2] = [
        |sim, id| sim.close_door(id).unwrap(),
        |sim, id| sim.cancel_door_hold(id).unwrap(),
    ];
    for (name, call) in HOST_CALLS {
        for command in commands {
            let (mut sim, id, middle) = car_at_middle_stop(ElevatorPhase::Loading);
            call(&mut sim, id, middle);
            sim.hold_door(id, u32::MAX).unwrap();
            for _ in 0..100 {
                sim.step();
            }
            assert_eq!(car(&sim, id).phase(), ElevatorPhase::Loading, "{name}");
            command(&mut sim, id);
            step_to_closed(&mut sim, id);
        }
    }
}

#[test]
fn a_repositioning_car_takes_a_new_trip() {
    for (name, call) in HOST_CALLS {
        let (mut sim, id) = make_sim();
        let middle = sim.stop_entity(StopId(1)).unwrap();
        let top = sim.stop_entity(StopId(2)).unwrap();
        sim.push_destination(id, top).unwrap();
        step_until(&mut sim, id, |s| car(s, id).phase().is_moving());
        sim.abort_movement(id).unwrap();
        assert!(car(&sim, id).repositioning());
        call(&mut sim, id, middle);
        assert!(!car(&sim, id).repositioning(), "{name}");
        go_to_top(&mut sim, id);
    }
}

/// The doors of an idle car open for a command. Such a car has no target.
#[test]
fn enable_does_not_change_an_active_car() {
    let (mut sim, id) = make_sim();
    sim.open_door(id).unwrap();
    step_to(&mut sim, id, ElevatorPhase::Loading);
    sim.enable(id.entity()).unwrap();
    assert_eq!(car(&sim, id).phase(), ElevatorPhase::Loading);
    assert_eq!(car(&sim, id).target_stop(), None);
}

/// Step until the rider arrives. The hall call must be lit exactly while the
/// rider waits.
#[track_caller]
fn deliver(sim: &mut Simulation, id: ElevatorId, rider: RiderId) {
    let phase = |s: &Simulation| s.world().rider(rider.entity()).unwrap().phase();
    step_until(sim, id, |s| {
        let waits = phase(s) == RiderPhase::Waiting;
        assert_eq!(s.hall_calls().count(), usize::from(waits), "{}", phase(s));
        phase(s) == RiderPhase::Arrived
    });
}

#[test]
fn a_call_at_a_disabled_car_is_lit_while_the_rider_waits() {
    for wanted in DOOR_CYCLE {
        // The doors are in their last tick after 9 of 10 open ticks.
        for (ticks, hold) in [(0, false), (9, false), (9, true)] {
            let (mut sim, id, _) = car_at_middle_stop(wanted);
            for _ in 0..ticks {
                sim.step();
            }
            sim.disable(id.entity()).unwrap();
            let rider = sim.spawn_rider(StopId(1), StopId(2), 70.0).unwrap();
            sim.enable(id.entity()).unwrap();
            if hold {
                sim.hold_door(id, 20).unwrap();
            }
            deliver(&mut sim, id, rider);
        }
    }
}

/// The lamps of the car show up, because it goes to the top stop next.
#[test]
fn a_call_at_open_doors_is_lit_while_the_rider_waits() {
    for destination in [StopId(0), StopId(2)] {
        let (mut sim, id) = make_sim();
        sim.push_destination(id, StopId(1)).unwrap();
        sim.push_destination(id, StopId(2)).unwrap();
        step_to(&mut sim, id, ElevatorPhase::Loading);
        assert!(!car(&sim, id).going_down());
        let rider = sim.spawn_rider(StopId(1), destination, 70.0).unwrap();
        deliver(&mut sim, id, rider);
    }
}

/// The rider in the car gets a new destination while the doors open. The car
/// clears only the hall calls of the stop where it is.
#[test]
fn a_rerouted_rider_does_not_clear_the_call_of_the_next_stop() {
    for (name, call) in &HOST_CALLS[..2] {
        let (mut sim, id) = make_sim();
        sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
        step_until(&mut sim, id, |s| car(s, id).phase().is_moving());
        step_to(&mut sim, id, ElevatorPhase::DoorOpening);
        sim.spawn_rider(StopId(0), StopId(2), 70.0).unwrap();
        sim.spawn_rider(StopId(2), StopId(0), 70.0).unwrap();
        assert_eq!(sim.hall_calls().count(), 2);
        let middle = sim.stop_entity(StopId(1)).unwrap();
        call(&mut sim, id, middle);
        step_to_closed(&mut sim, id);
        assert_eq!(sim.hall_calls().count(), 2, "{name}");
    }
}

#[cfg(feature = "loop_lines")]
#[test]
fn a_loop_car_departs_one_time_from_the_stop() {
    let config = crate::tests::multi_line_tests::loop_only_config();
    for (name, call) in HOST_CALLS {
        for wanted in DOOR_CYCLE {
            let dispatch = crate::dispatch::LoopSweepDispatch::new();
            let mut sim = Simulation::new(&config, dispatch).unwrap();
            let id = first_car(&sim);
            step_to(&mut sim, id, wanted);
            let at = car(&sim, id).target_stop().unwrap();
            sim.drain_events();
            call(&mut sim, id, at);
            step_to_closed(&mut sim, id);
            let events = sim.drain_events().into_iter();
            let departures = events.filter_map(|e| match e {
                Event::ElevatorDeparted { from_stop, .. } => Some(from_stop),
                _ => None,
            });
            let expected = (name != "remove stop").then_some(at);
            assert!(departures.eq(expected), "{name}");
        }
    }
}

/// The schedule must not see the same dwell as a second arrival and hold it.
#[cfg(feature = "loop_lines")]
#[test]
fn a_loop_car_that_is_enabled_again_keeps_its_dwell() {
    let config = crate::tests::multi_line_tests::loop_only_config();
    let dwell = |disable: bool| {
        let dispatch = crate::dispatch::LoopScheduleDispatch::new(30, 600, 200);
        let mut sim = Simulation::new(&config, dispatch).unwrap();
        let id = first_car(&sim);
        step_to(&mut sim, id, ElevatorPhase::Loading);
        sim.step();
        if disable {
            HOST_CALLS[2].1(&mut sim, id, EntityId::default());
        }
        let start = sim.current_tick();
        step_to_closed(&mut sim, id);
        sim.current_tick() - start
    };
    assert_eq!(dwell(true), dwell(false));
}
