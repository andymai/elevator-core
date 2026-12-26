//! AI-driven rider spawning at random stops with configurable intervals.

use bevy::prelude::*;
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
) {
    if speed.multiplier == 0 {
        return;
    }

    let ticks_this_frame = speed.multiplier;

    if timer.ticks_until_spawn <= ticks_this_frame {
        let stop_ids: Vec<_> = sim.sim.world().stop_ids();
        if stop_ids.len() < 2 {
            return;
        }

        let mut rng = rand::rng();
        let origin_idx = rng.random_range(0..stop_ids.len());
        let mut dest_idx = rng.random_range(0..stop_ids.len());
        while dest_idx == origin_idx {
            dest_idx = rng.random_range(0..stop_ids.len());
        }

        let origin = stop_ids[origin_idx];
        let destination = stop_ids[dest_idx];
        let weight = rng.random_range(timer.weight_min..timer.weight_max);

        let _ = sim.sim.spawn_rider(origin, destination, weight);

        let jitter = rng.random_range(0.5f64..1.5);
        timer.ticks_until_spawn = spawn_delay_ticks(timer.mean_interval, jitter);
    } else {
        timer.ticks_until_spawn -= ticks_this_frame;
    }
}

#[cfg(test)]
mod tests {
    use super::*;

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
}
