//! AI-driven rider spawning at random stops with configurable intervals.

use std::ops::RangeInclusive;

use bevy::prelude::*;
use elevator_core::sim::Simulation;
use rand::RngExt;

use crate::sim_bridge::{SimSpeed, SimulationRes};

/// Tracks time until next rider spawn.
#[derive(Resource)]
pub struct PassengerSpawnTimer {
    /// Ticks remaining until the next rider is spawned.
    pub ticks_until_spawn: u32,
    /// Average interval (in ticks) between spawns.
    pub mean_interval: u32,
    /// Minimum rider weight (kg).
    pub weight_min: f64,
    /// Maximum rider weight (kg).
    pub weight_max: f64,
}

/// The weights of the auto-spawned riders, with both ends included.
///
/// Returns `None` if the range is not valid: an end is negative or not
/// finite, or `min` is larger than `max`.
fn weight_range(min: f64, max: f64) -> Option<RangeInclusive<f64>> {
    (0.0 <= min && min <= max && max.is_finite()).then_some(min..=max)
}

/// Whether the weight range is not valid and differs from the last one that
/// was `reported`.
///
/// `reported` holds the bits, because a NaN is not equal to itself.
fn is_new_bad_range(min: f64, max: f64, reported: &mut Option<[u64; 2]>) -> bool {
    let bits = [min.to_bits(), max.to_bits()];
    let bad = weight_range(min, max).is_none().then_some(bits);
    let is_new = bad.is_some() && bad != *reported;
    *reported = bad;
    is_new
}

/// Ticks until the next spawn. The delay is at least one tick.
fn spawn_delay_ticks(mean_interval: u32, jitter: f64) -> u32 {
    (f64::from(mean_interval) * jitter).round().max(1.0) as u32
}

/// System to periodically spawn riders with random origin/destination.
#[allow(clippy::needless_pass_by_value)]
pub fn spawn_ai_passengers(
    mut sim: ResMut<SimulationRes>,
    mut timer: ResMut<PassengerSpawnTimer>,
    speed: Res<SimSpeed>,
    mut reported_range: Local<Option<[u64; 2]>>,
) {
    if speed.multiplier == 0 {
        return;
    }
    if is_new_bad_range(timer.weight_min, timer.weight_max, &mut reported_range) {
        error!(
            "the auto-spawn stops, because weight_min ({}) and weight_max ({}) are not a valid range",
            timer.weight_min, timer.weight_max
        );
    }

    spawn_due_riders(&mut sim.sim, &mut timer, speed.multiplier);
}

/// Spawn the riders that are due in the next `ticks` ticks.
///
/// Spawns no rider while the weight range is not valid.
fn spawn_due_riders(sim: &mut Simulation, timer: &mut PassengerSpawnTimer, mut ticks: u32) {
    let stop_ids: Vec<_> = sim.world().stop_ids();
    if stop_ids.len() < 2 {
        return;
    }
    let Some(weights) = weight_range(timer.weight_min, timer.weight_max) else {
        return;
    };

    let mut rng = rand::rng();
    while timer.ticks_until_spawn <= ticks {
        ticks -= timer.ticks_until_spawn;

        let origin_idx = rng.random_range(0..stop_ids.len());
        let mut dest_idx = rng.random_range(0..stop_ids.len());
        while dest_idx == origin_idx {
            dest_idx = rng.random_range(0..stop_ids.len());
        }

        let origin = stop_ids[origin_idx];
        let destination = stop_ids[dest_idx];
        let weight = rng.random_range(weights.clone());

        let _ = sim.spawn_rider(origin, destination, weight);

        let jitter = rng.random_range(0.5f64..1.5);
        timer.ticks_until_spawn = spawn_delay_ticks(timer.mean_interval, jitter);
    }
    timer.ticks_until_spawn -= ticks;
}

#[cfg(test)]
#[allow(clippy::unwrap_used)]
mod tests {
    use super::*;
    use elevator_core::builder::SimulationBuilder;

    #[test]
    fn spawn_delay_is_at_least_one_tick() {
        assert_eq!(spawn_delay_ticks(1, 0.5), 1);
        assert_eq!(spawn_delay_ticks(1, 1.49), 1);
    }

    #[test]
    fn spawn_delay_is_centered_on_the_mean_interval() {
        assert_eq!(spawn_delay_ticks(2, 0.6), 1);
        assert_eq!(spawn_delay_ticks(2, 1.0), 2);
        assert_eq!(spawn_delay_ticks(2, 1.4), 3);
    }

    fn timer(ticks_until_spawn: u32, mean_interval: u32) -> PassengerSpawnTimer {
        PassengerSpawnTimer {
            ticks_until_spawn,
            mean_interval,
            weight_min: 60.0,
            weight_max: 90.0,
        }
    }

    #[test]
    fn a_fast_frame_spawns_one_rider_per_interval() {
        let mut sim = SimulationBuilder::demo().build().unwrap();
        let mut timer = timer(1, 1);

        spawn_due_riders(&mut sim, &mut timer, 10);

        assert_eq!(sim.world().iter_riders().count(), 10);
    }

    #[test]
    fn an_equal_weight_range_spawns_riders_of_that_weight() {
        let mut sim = SimulationBuilder::demo().build().unwrap();
        let mut timer = PassengerSpawnTimer {
            weight_min: 75.0,
            weight_max: 75.0,
            ..timer(1, 1)
        };

        spawn_due_riders(&mut sim, &mut timer, 10);

        let weights: Vec<_> = sim
            .world()
            .iter_riders()
            .map(|(_, rider)| rider.weight().value())
            .collect();
        assert_eq!(weights, [75.0; 10]);
    }

    #[test]
    fn each_bad_weight_range_is_reported_one_time() {
        let mut reported = None;
        let ranges = [
            (100.0, 50.0),
            (100.0, 50.0),
            (f64::NAN, 50.0),
            (f64::NAN, 50.0),
            (50.0, 100.0),
            (f64::NAN, 50.0),
        ];
        let is_new = ranges.map(|(min, max)| is_new_bad_range(min, max, &mut reported));
        assert_eq!(is_new, [true, false, true, false, false, true]);
    }

    #[test]
    fn a_weight_range_that_is_not_valid_spawns_no_rider() {
        let ranges = [
            (-10.0, -5.0),
            (-10.0, 5.0),
            (100.0, 50.0),
            (f64::NAN, 100.0),
            (50.0, f64::NAN),
            (50.0, f64::INFINITY),
        ];
        for (weight_min, weight_max) in ranges {
            let mut sim = SimulationBuilder::demo().build().unwrap();
            let mut timer = PassengerSpawnTimer {
                weight_min,
                weight_max,
                ..timer(1, 1)
            };

            spawn_due_riders(&mut sim, &mut timer, 10);

            assert_eq!(
                sim.world().iter_riders().count(),
                0,
                "{weight_min}..={weight_max}"
            );
        }
    }

    #[test]
    fn the_spawn_rate_does_not_depend_on_the_frame_length() {
        for ticks in [1, 10, 40] {
            let mut sim = SimulationBuilder::demo().build().unwrap();
            let mut timer = timer(30, 30);

            for _ in 0..30_000 / ticks {
                spawn_due_riders(&mut sim, &mut timer, ticks);
            }

            let riders = sim.world().iter_riders().count();
            assert!(
                (900..=1100).contains(&riders),
                "{riders} riders in frames of {ticks} ticks"
            );
        }
    }
}
