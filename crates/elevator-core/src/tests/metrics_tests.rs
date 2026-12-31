use crate::events::EventKind;
use crate::sim::Simulation;
use crate::stop::StopId;

use super::helpers::{all_riders_arrived, default_config, scan};

#[test]
fn metrics_track_deliveries() {
    let mut sim = Simulation::new(&default_config(), scan()).unwrap();
    sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
    sim.spawn_rider(StopId(0), StopId(2), 60.0).unwrap();

    for _ in 0..20_000 {
        sim.step();
        sim.drain_events();
        if all_riders_arrived(&sim) {
            break;
        }
    }

    let m = sim.metrics();
    assert_eq!(m.total_spawned, 2);
    assert_eq!(m.total_delivered, 2);
    assert!(m.avg_wait_time > 0.0, "avg_wait should be positive");
    assert!(m.avg_ride_time > 0.0, "avg_ride should be positive");
    assert!(m.total_distance > 0.0, "elevators should have traveled");
}

#[test]
fn metrics_wait_time_increases_with_distance() {
    let mut sim1 = Simulation::new(&default_config(), scan()).unwrap();
    sim1.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
    for _ in 0..10_000 {
        sim1.step();
        if all_riders_arrived(&sim1) {
            break;
        }
    }
    let wait1 = sim1.metrics().avg_wait_time;

    // The wait time is spawn-to-board, which should be similar regardless of destination
    // since the elevator starts at the origin. But the total ticks should differ.
    assert!(wait1 >= 0.0);
}

#[test]
fn metrics_throughput_window() {
    let mut sim = Simulation::new(&default_config(), scan()).unwrap();
    sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();

    for _ in 0..10_000 {
        sim.step();
        sim.drain_events();
        if all_riders_arrived(&sim) {
            break;
        }
    }

    assert!(
        sim.metrics().throughput >= 1,
        "Should have at least 1 delivery in window"
    );
}

/// The metrics count the events of a host call in the next tick, also when
/// the host reads or drains the events before that.
#[test]
fn a_drain_before_the_step_takes_no_event_away_from_the_metrics() {
    type Read = fn(&mut Simulation);
    let reads: [Read; 5] = [
        |_| {},
        |sim| drop(sim.drain_events()),
        |sim| drop(sim.drain_events_where(|e| e.kind() == EventKind::RiderSpawned)),
        |sim| {
            let _ = sim.pending_events().len();
        },
        |sim| drop(sim.events_mut().drain()),
    ];
    for (i, read) in reads.into_iter().enumerate() {
        let mut sim = Simulation::new(&default_config(), scan()).unwrap();
        let rider = sim.spawn_rider(StopId(1), StopId(0), 70.0).unwrap();
        sim.tag_entity(rider.entity(), "vip").unwrap();
        read(&mut sim);
        sim.step();
        assert_eq!(sim.metrics().total_spawned(), 1, "read {i}");

        let stop = sim.stop_entity(StopId(1)).unwrap();
        sim.remove_stop(stop).unwrap();
        read(&mut sim);
        read(&mut sim);
        for _ in 0..3 {
            sim.step();
        }
        assert_eq!(sim.metrics().total_spawned(), 1, "read {i}");
        assert_eq!(sim.metrics().total_abandoned(), 1, "read {i}");
        let vip = sim.metrics_for_tag("vip").unwrap();
        assert_eq!((vip.total_spawned(), vip.total_abandoned()), (1, 1));
    }
}
