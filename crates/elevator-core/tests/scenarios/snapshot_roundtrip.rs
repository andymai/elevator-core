//! Snapshot serialization roundtrip integration test.

#![allow(
    clippy::unwrap_used,
    clippy::expect_used,
    clippy::panic,
    clippy::float_cmp
)]

use elevator_core::arrival_log::{ArrivalLog, DestinationLog};
use elevator_core::dispatch::reposition::{AdaptiveParking, PredictiveParking, ReturnToLobby};
use elevator_core::dispatch::{BuiltinReposition, RepositionStrategy};
use elevator_core::ids::GroupId;
use elevator_core::prelude::*;
use elevator_core::snapshot::{RestoreOptions, WorldSnapshot};
use elevator_core::traffic_detector::{TrafficDetector, TrafficMode};

#[test]
fn snapshot_roundtrip_preserves_state() {
    let mut sim = SimulationBuilder::demo().build().unwrap();

    // Spawn riders and run for a while.
    for _ in 0..3 {
        sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
    }
    for _ in 0..100 {
        sim.step();
    }

    let original_tick = sim.current_tick();
    let original_delivered = sim.metrics().total_delivered();

    // Snapshot and restore.
    let snap = sim.snapshot();
    let ron_str = ron::to_string(&snap).unwrap();
    let snap2: WorldSnapshot = ron::from_str(&ron_str).unwrap();
    let restored = snap2.restore(RestoreOptions::default()).unwrap();

    assert_eq!(restored.current_tick(), original_tick);
    assert_eq!(restored.metrics().total_delivered(), original_delivered);

    // Entity counts should match.
    let orig_riders = sim.world().iter_riders().count();
    let rest_riders = restored.world().iter_riders().count();
    assert_eq!(orig_riders, rest_riders);
}

#[test]
fn snapshot_roundtrip_remaps_repositioning_phase() {
    // Build a sim with a reposition strategy so the elevator enters
    // Repositioning(_) when idle — the new phase variant must survive
    // the serialize / EntityId-remap / deserialize cycle.
    let mut sim = SimulationBuilder::demo()
        .reposition(ReturnToLobby::new(), BuiltinReposition::ReturnToLobby)
        .build()
        .unwrap();

    // Send the elevator to the top, then wait for it to reposition back.
    sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
    // Run until the elevator is in Repositioning phase.
    let elev = sim.world().elevator_ids()[0];
    let mut saw_repositioning = false;
    for _ in 0..2000 {
        sim.step();
        if let Some(car) = sim.world().elevator(elev)
            && matches!(car.phase(), ElevatorPhase::Repositioning(_))
        {
            saw_repositioning = true;
            break;
        }
    }
    assert!(
        saw_repositioning,
        "fixture must actually enter Repositioning for this test to be meaningful"
    );

    // Snapshot mid-reposition and restore.
    let snap = sim.snapshot();
    let ron_str = ron::to_string(&snap).unwrap();
    let snap2: WorldSnapshot = ron::from_str(&ron_str).unwrap();
    let restored = snap2.restore(RestoreOptions::default()).unwrap();

    // The elevator must still be in Repositioning, and its target stop
    // entity must resolve to a real stop in the restored world.
    let elev_restored = restored.world().elevator_ids()[0];
    let restored_phase = restored.world().elevator(elev_restored).unwrap().phase();
    match restored_phase {
        ElevatorPhase::Repositioning(target) => {
            assert!(
                restored.world().stop(target).is_some(),
                "remapped Repositioning target must reference a valid stop"
            );
        }
        other => panic!("expected Repositioning after restore, got {other:?}"),
    }
}

/// Snapshot restore must carry the reposition *strategy discriminant*
/// forward — `Simulation::from_parts` initialises with empty
/// repositioners and relies on the snapshot restore to re-install
/// them from the serialised `BuiltinReposition` ids. Without this
/// pin, a silent regression in that restore loop (snapshot.rs
/// `set_reposition` calls) would leave the restored sim with no
/// reposition strategy despite the snapshot carrying one.
#[test]
fn snapshot_roundtrip_preserves_adaptive_repositioner() {
    let sim = SimulationBuilder::demo()
        .reposition(AdaptiveParking::new(), BuiltinReposition::Adaptive)
        .build()
        .unwrap();
    assert_eq!(
        sim.reposition_id(GroupId(0)),
        Some(&BuiltinReposition::Adaptive),
        "fixture must start with Adaptive — guards against a test that \
         passes vacuously"
    );

    let snap = sim.snapshot();
    let ron_str = ron::to_string(&snap).unwrap();
    let snap2: WorldSnapshot = ron::from_str(&ron_str).unwrap();
    let restored = snap2.restore(RestoreOptions::default()).unwrap();

    assert_eq!(
        restored.reposition_id(GroupId(0)),
        Some(&BuiltinReposition::Adaptive),
        "restored sim must carry the same reposition id as the snapshot"
    );
}

/// Snapshot must carry both logs forward. Before this pin,
/// `DestinationLog` was written to the snapshot write path but never
/// listed in the payload — round-trip silently reset it to empty,
/// blanking the down-peak signal until enough new arrivals refilled
/// the window.
#[test]
fn snapshot_roundtrip_preserves_arrival_and_destination_logs() {
    let mut sim = SimulationBuilder::demo().build().unwrap();
    for _ in 0..5 {
        sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
    }
    // Tick once to let the metrics phase process the spawns, but the
    // logs themselves are populated synchronously in spawn.
    sim.step();

    let orig_arrivals = sim.world().resource::<ArrivalLog>().unwrap().len();
    let orig_destinations = sim.world().resource::<DestinationLog>().unwrap().len();
    assert!(
        orig_arrivals > 0,
        "fixture must have arrivals to be meaningful"
    );
    assert!(
        orig_destinations > 0,
        "fixture must have destinations to be meaningful"
    );

    let snap = sim.snapshot();
    let ron_str = ron::to_string(&snap).unwrap();
    let snap2: WorldSnapshot = ron::from_str(&ron_str).unwrap();
    let restored = snap2.restore(RestoreOptions::default()).unwrap();

    assert_eq!(
        restored.world().resource::<ArrivalLog>().unwrap().len(),
        orig_arrivals,
        "arrival log size must survive round-trip"
    );
    assert_eq!(
        restored.world().resource::<DestinationLog>().unwrap().len(),
        orig_destinations,
        "destination log size must survive round-trip"
    );
}

/// The classified `TrafficMode` and thresholds must survive a
/// snapshot. Otherwise a sim snapshotted mid-peak restores into
/// `Idle` (the default) and immediately branches into the wrong
/// reposition path until the metrics phase reclassifies.
#[test]
fn snapshot_roundtrip_preserves_traffic_detector_state() {
    let mut sim = SimulationBuilder::demo().build().unwrap();
    for _ in 0..8 {
        sim.spawn_rider(StopId(0), StopId(1), 70.0).unwrap();
    }
    // Run long enough for the detector to classify at least once.
    for _ in 0..200 {
        sim.step();
    }
    let orig_detector = sim.world().resource::<TrafficDetector>().unwrap();
    let orig_mode = orig_detector.current_mode();
    let orig_last_update = orig_detector.last_update_tick();

    let snap = sim.snapshot();
    let ron_str = ron::to_string(&snap).unwrap();
    let snap2: WorldSnapshot = ron::from_str(&ron_str).unwrap();
    let restored = snap2.restore(RestoreOptions::default()).unwrap();

    let restored_detector = restored.world().resource::<TrafficDetector>().unwrap();
    assert_eq!(
        restored_detector.current_mode(),
        orig_mode,
        "classified mode must carry across snapshot"
    );
    assert_eq!(
        restored_detector.last_update_tick(),
        orig_last_update,
        "last_update_tick must carry across snapshot"
    );
}

const TOP_POSITION: f64 = 10.0;

/// A sim whose only riders arrived 20 000 ticks ago: outside the default
/// parking window of 18 000 ticks, inside a window of 36 000.
fn sim_with_old_arrivals(
    strategy: impl RepositionStrategy + 'static,
    id: BuiltinReposition,
    origin: StopId,
    destination: StopId,
) -> Simulation {
    let mut sim = SimulationBuilder::demo()
        .reposition(strategy, id)
        .build()
        .unwrap();
    sim.world_mut().insert_resource(
        TrafficDetector::new()
            .with_window_ticks(36_000)
            .with_idle_rate_threshold(0.0),
    );
    for _ in 0..3 {
        sim.spawn_rider(origin, destination, 70.0).unwrap();
    }
    for _ in 0..20_000 {
        sim.step();
    }
    sim
}

fn restore_from_ron(ron_str: &str) -> Simulation {
    ron::from_str::<WorldSnapshot>(ron_str)
        .unwrap()
        .restore(RestoreOptions::default())
        .unwrap()
}

/// The same sim after a round trip through each save format.
fn restored_copies(sim: &Simulation) -> [(&'static str, Simulation); 2] {
    let ron_str = ron::to_string(&sim.snapshot()).unwrap();
    let bytes = sim.snapshot_bytes().unwrap();
    [
        ("RON", restore_from_ron(&ron_str)),
        (
            "bytes",
            Simulation::restore_bytes(&bytes, RestoreOptions::default()).unwrap(),
        ),
    ]
}

/// Send the car to the ground stop, then return the position where the
/// reposition strategy parks it.
fn parking_position(mut sim: Simulation) -> f64 {
    let car = sim.world().elevator_ids()[0];
    sim.push_destination(ElevatorId::from(car), StopId(0))
        .unwrap();
    for _ in 0..2_000 {
        sim.step();
    }
    sim.world().position(car).unwrap().value()
}

fn assert_parks_at_top_after_restore(sim: Simulation) {
    for (format, restored) in restored_copies(&sim) {
        assert_eq!(
            parking_position(restored),
            TOP_POSITION,
            "a sim restored from {format} must park its car where the original does"
        );
    }
    assert_eq!(parking_position(sim), TOP_POSITION);
}

#[test]
fn snapshot_roundtrip_preserves_predictive_parking_window() {
    assert_parks_at_top_after_restore(sim_with_old_arrivals(
        PredictiveParking::with_window_ticks(36_000),
        BuiltinReposition::PredictiveParking,
        StopId(1),
        StopId(0),
    ));
}

#[test]
fn snapshot_roundtrip_preserves_return_to_lobby_home() {
    assert_parks_at_top_after_restore(sim_with_old_arrivals(
        ReturnToLobby::with_home(1),
        BuiltinReposition::ReturnToLobby,
        StopId(0),
        StopId(1),
    ));
}

#[test]
fn snapshot_roundtrip_preserves_adaptive_parking_window() {
    let sim = sim_with_old_arrivals(
        AdaptiveParking::new().with_window_ticks(36_000),
        BuiltinReposition::Adaptive,
        StopId(1),
        StopId(0),
    );
    let detector = sim.world().resource::<TrafficDetector>().unwrap();
    assert_eq!(detector.current_mode(), TrafficMode::DownPeak);
    assert_parks_at_top_after_restore(sim);
}

#[test]
fn snapshot_roundtrip_preserves_adaptive_parking_home() {
    let sim = sim_with_old_arrivals(
        AdaptiveParking::new()
            .with_home(1)
            .with_window_ticks(36_000),
        BuiltinReposition::Adaptive,
        StopId(0),
        StopId(1),
    );
    let detector = sim.world().resource::<TrafficDetector>().unwrap();
    assert_eq!(detector.current_mode(), TrafficMode::UpPeak);
    assert_parks_at_top_after_restore(sim);
}

/// Snapshots that do not have the `reposition_config` field load, and
/// the strategy gets its default home stop.
#[test]
fn snapshot_without_reposition_config_restores_defaults() {
    let sim = sim_with_old_arrivals(
        ReturnToLobby::with_home(1),
        BuiltinReposition::ReturnToLobby,
        StopId(0),
        StopId(1),
    );
    let ron_str = ron::to_string(&sim.snapshot()).unwrap();
    let (before_field, _) = ron_str.split_once(",reposition_config:").unwrap();

    let mut restored = restore_from_ron(&format!("{before_field})"));

    assert!(restored.drain_events().is_empty());
    assert_eq!(parking_position(restored), 0.0);
}

/// Settings that the strategy refuses, such as a window of zero, leave
/// the defaults in place and tell the host.
#[test]
fn snapshot_with_invalid_reposition_config_reports_and_uses_defaults() {
    let sim = SimulationBuilder::demo()
        .reposition(
            AdaptiveParking::new()
                .with_home(1)
                .with_window_ticks(36_000),
            BuiltinReposition::Adaptive,
        )
        .build()
        .unwrap();
    let mut snap = sim.snapshot();
    let config = snap.reposition_config.get_mut(&GroupId(0)).unwrap();
    assert!(config.contains("36000"));
    *config = config.replace("36000", "0");

    let mut restored = snap.restore(RestoreOptions::default()).unwrap();

    let events = restored.drain_events();
    let [Event::RepositionConfigNotRestored { group, reason }] = events.as_slice() else {
        panic!("expected one RepositionConfigNotRestored event, got {events:?}");
    };
    assert_eq!(*group, GroupId(0));
    assert!(reason.contains("window_ticks must be positive"), "{reason}");

    let defaults = SimulationBuilder::demo()
        .reposition(AdaptiveParking::new(), BuiltinReposition::Adaptive)
        .build()
        .unwrap();
    assert_eq!(
        restored.snapshot().reposition_config,
        defaults.snapshot().reposition_config
    );
}
