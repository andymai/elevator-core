//! The `ElevatorSim` Godot node — public API for GDScript.
//!
//! # Exported properties
//!
//! | Property              | Type     | Description                         |
//! |-----------------------|----------|-------------------------------------|
//! | `config_path`         | `String` | Filesystem path to a RON config     |
//! | `speed_multiplier`    | `i32`    | Sim steps per frame (0 = paused)    |
//! | `auto_spawn`          | `bool`   | Enable random rider spawning        |
//! | `spawn_interval_ticks`| `i32`    | Mean ticks between auto-spawns      |
//! | `weight_min`          | `f64`    | Minimum auto-spawn rider weight     |
//! | `weight_max`          | `f64`    | Maximum auto-spawn rider weight     |
//!
//! # GDScript methods
//!
//! **Rider management:** `spawn_rider`, `spawn_rider_ex`, `despawn_rider`
//!
//! **Strategy:** `set_strategy`
//!
//! **Frame data (read each frame):**
//! `current_tick`, `stop_count`, `elevator_count`, `rider_count`,
//! `get_stop`, `get_elevator`, `get_rider`, `get_metrics`,
//! `eta_to_stop`, `drain_events`

use std::ops::RangeInclusive;

use godot::prelude::*;
use slotmap::Key;

use elevator_core::components::Weight;
use elevator_core::config::SimConfig;
use elevator_core::dispatch::BuiltinStrategy;
use elevator_core::dispatch::scan::ScanDispatch;
use elevator_core::sim::Simulation;

/// elevator-ffi ABI version this crate is pinned against.
///
/// Watched by `scripts/check-abi-pins.sh` in CI: any drift between
/// this constant and `EV_ABI_VERSION` in the FFI header fails the
/// gate, surfacing a stale gdext pin before runtime. Public so a
/// curious GDScript caller can verify the binding's ABI generation.
pub const ABI_VERSION: u32 = elevator_core::HOST_PROTOCOL_VERSION;

/// Elevator simulation node.
///
/// Attach to your scene tree and configure via exported properties.
/// On `_ready`, loads a RON config and creates the simulation.
/// On `_process`, steps the sim and auto-spawns riders if enabled.
#[derive(GodotClass)]
#[class(base=Node)]
pub struct ElevatorSim {
    base: Base<Node>,

    /// Simulation instance (created on `_ready`).
    sim: Option<Simulation>,

    /// Path to the RON config file (filesystem path, not res://).
    #[export]
    config_path: GString,

    /// Simulation steps per frame. 0 = paused, 1 = normal, 2 = 2x, etc.
    #[export]
    speed_multiplier: i32,

    /// Whether to auto-spawn riders at random stops.
    #[export]
    auto_spawn: bool,

    /// Mean interval (in ticks) between auto-spawned riders.
    #[export]
    spawn_interval_ticks: i32,

    /// Minimum rider weight for auto-spawn.
    #[export]
    weight_min: f64,

    /// Maximum rider weight for auto-spawn.
    #[export]
    weight_max: f64,

    /// Ticks remaining until next auto-spawn.
    ticks_until_spawn: u32,

    /// The last weight range that got an error, as bits.
    reported_range: Option<[u64; 2]>,
}

#[godot_api]
impl INode for ElevatorSim {
    fn init(base: Base<Node>) -> Self {
        Self {
            base,
            sim: None,
            config_path: GString::new(),
            speed_multiplier: 1,
            auto_spawn: true,
            spawn_interval_ticks: 120,
            weight_min: 50.0,
            weight_max: 100.0,
            ticks_until_spawn: 120,
            reported_range: None,
        }
    }

    fn ready(&mut self) {
        let path = self.config_path.to_string();
        if path.is_empty() {
            godot_error!("ElevatorSim: config_path is empty");
            return;
        }
        let ron_str = match std::fs::read_to_string(&path) {
            Ok(s) => s,
            Err(e) => {
                godot_error!("ElevatorSim: failed to read {path}: {e}");
                return;
            }
        };
        let config: SimConfig = match ron::from_str(&ron_str) {
            Ok(c) => c,
            Err(e) => {
                godot_error!("ElevatorSim: failed to parse {path}: {e}");
                return;
            }
        };

        // Extract spawn config before consuming config.
        self.spawn_interval_ticks =
            i32::try_from(config.passenger_spawning.mean_interval_ticks).unwrap_or(120);
        self.weight_min = config.passenger_spawning.weight_range.0;
        self.weight_max = config.passenger_spawning.weight_range.1;
        self.ticks_until_spawn = config.passenger_spawning.mean_interval_ticks;

        match Simulation::new(&config, ScanDispatch::new()) {
            Ok(sim) => self.sim = Some(sim),
            Err(e) => {
                godot_error!("ElevatorSim: simulation build failed: {e}");
            }
        }
    }

    fn process(&mut self, _delta: f64) {
        let Some(sim) = self.sim.as_mut() else {
            return;
        };

        let steps = self.speed_multiplier.max(0) as u32;

        // Auto-spawn riders.
        if self.auto_spawn && steps > 0 {
            if is_new_bad_range(self.weight_min, self.weight_max, &mut self.reported_range) {
                godot_error!(
                    "ElevatorSim: auto_spawn stops, because weight_min ({}) and weight_max ({}) are not a valid range",
                    self.weight_min,
                    self.weight_max
                );
            }

            Self::maybe_spawn_rider(
                sim,
                &mut self.ticks_until_spawn,
                self.spawn_interval_ticks.max(1) as u32,
                self.weight_min,
                self.weight_max,
                steps,
            );
        }

        // Step the simulation.
        for _ in 0..steps {
            sim.step();
        }
    }
}

#[godot_api]
impl ElevatorSim {
    // ── Rider management ────────────────────────────────────────────

    /// Spawn a rider with default preferences.
    ///
    /// Returns the rider entity ID (as i64 for GDScript compatibility),
    /// or -1 on failure.
    #[func]
    fn spawn_rider(&mut self, origin_stop_index: i32, dest_stop_index: i32, weight: f64) -> i64 {
        let Some(sim) = self.sim.as_mut() else {
            return -1;
        };
        let stops: Vec<_> = sim.world().stop_ids();
        let Some(&origin) = stops.get(origin_stop_index as usize) else {
            return -1;
        };
        let Some(&dest) = stops.get(dest_stop_index as usize) else {
            return -1;
        };
        let Ok(weight) = Weight::try_new(weight) else {
            return -1;
        };
        match sim.spawn_rider(origin, dest, weight) {
            Ok(id) => id.entity().data().as_ffi() as i64,
            Err(_) => -1,
        }
    }

    /// Spawn a rider with full preferences and patience.
    ///
    /// Returns the rider entity ID (i64), or -1 on failure.
    /// Pass `max_wait_ticks < 0` to skip attaching a Patience component
    /// (the rider uses default patience behavior).
    #[func]
    fn spawn_rider_ex(
        &mut self,
        origin_stop_index: i32,
        dest_stop_index: i32,
        weight: f64,
        skip_full: bool,
        max_crowding: f64,
        abandon_after_ticks: i32,
        abandon_on_full: bool,
        max_wait_ticks: i64,
    ) -> i64 {
        let Some(sim) = self.sim.as_mut() else {
            return -1;
        };
        let stops: Vec<_> = sim.world().stop_ids();
        let Some(&origin) = stops.get(origin_stop_index as usize) else {
            return -1;
        };
        let Some(&dest) = stops.get(dest_stop_index as usize) else {
            return -1;
        };

        let Ok(weight) = Weight::try_new(weight) else {
            return -1;
        };
        let prefs = elevator_core::components::Preferences::default()
            .with_skip_full_elevator(skip_full)
            .with_max_crowding_factor(max_crowding)
            .with_abandon_after_ticks(u32::try_from(abandon_after_ticks).ok())
            .with_abandon_on_full(abandon_on_full);

        let mut builder = match sim.build_rider(origin, dest) {
            Ok(b) => b,
            Err(_) => return -1,
        };
        builder = builder.weight(weight).preferences(prefs);
        if let Ok(ticks) = u64::try_from(max_wait_ticks) {
            builder = builder.patience(ticks);
        }
        match builder.spawn() {
            Ok(id) => id.entity().data().as_ffi() as i64,
            Err(_) => -1,
        }
    }

    /// Remove a rider from the simulation.
    ///
    /// Pass the entity ID returned by `spawn_rider`; negative IDs are
    /// rejected.
    #[func]
    fn despawn_rider(&mut self, rider_entity_id: i64) -> bool {
        if rider_entity_id < 0 {
            return false;
        }
        let Some(sim) = self.sim.as_mut() else {
            return false;
        };
        let kd = slotmap::KeyData::from_ffi(rider_entity_id as u64);
        let eid = elevator_core::entity::EntityId::from(kd);
        let rid = elevator_core::entity::RiderId::from(eid);
        sim.despawn_rider(rid).is_ok()
    }

    // ── Strategy ────────────────────────────────────────────────────

    /// Set the dispatch strategy for a group.
    ///
    /// Strategy codes: 0 = Scan, 1 = Look, 2 = NearestCar, 3 = Etd.
    #[func]
    fn set_strategy(&mut self, group_id: i32, strategy: i32) {
        let Some(sim) = self.sim.as_mut() else {
            return;
        };
        let gid = elevator_core::ids::GroupId(group_id as u32);
        let (strat, id): (
            Box<dyn elevator_core::dispatch::DispatchStrategy>,
            BuiltinStrategy,
        ) = match strategy {
            0 => (Box::new(ScanDispatch::new()), BuiltinStrategy::Scan),
            1 => (
                Box::new(elevator_core::dispatch::look::LookDispatch::new()),
                BuiltinStrategy::Look,
            ),
            2 => (
                Box::new(elevator_core::dispatch::nearest_car::NearestCarDispatch::new()),
                BuiltinStrategy::NearestCar,
            ),
            3 => (
                Box::new(elevator_core::dispatch::etd::EtdDispatch::new()),
                BuiltinStrategy::Etd,
            ),
            _ => return,
        };
        sim.set_dispatch(gid, strat, id);
    }

    // ── Frame data ──────────────────────────────────────────────────

    /// Get the current simulation tick.
    #[func]
    fn current_tick(&self) -> i64 {
        self.sim.as_ref().map_or(0, |s| s.current_tick() as i64)
    }

    /// Get the number of stops in the simulation.
    #[func]
    fn stop_count(&self) -> i32 {
        self.sim
            .as_ref()
            .map_or(0, |s| s.world().stop_ids().len() as i32)
    }

    /// Get the number of elevators in the simulation.
    #[func]
    fn elevator_count(&self) -> i32 {
        self.sim
            .as_ref()
            .map_or(0, |s| s.world().elevator_ids().len() as i32)
    }

    /// Get stop data as a Dictionary.
    ///
    /// Keys: `entity_id`, `stop_id`, `position`, `name`, `waiting`,
    /// `residents`, `abandoned`.
    #[func]
    fn get_stop(&self, index: i32) -> Dictionary<Variant, Variant> {
        let Some(sim) = self.sim.as_ref() else {
            return Dictionary::new();
        };
        let stop_ids = sim.world().stop_ids();
        let Some(&eid) = stop_ids.get(index as usize) else {
            return Dictionary::new();
        };
        let Some(stop) = sim.world().stop(eid) else {
            return Dictionary::new();
        };
        let waiting = sim.waiting_at(eid).count();
        let residents = sim.residents_at(eid).count();
        let abandoned = sim.abandoned_at(eid).count();

        // Look up the config-time StopId for this entity.
        let stop_id = sim
            .stop_lookup_iter()
            .find(|(_, e)| **e == eid)
            .map_or(0i64, |(sid, _)| i64::from(sid.0));

        dict! {
            "entity_id" => eid.data().as_ffi() as i64,
            "stop_id" => stop_id,
            "position" => stop.position(),
            "name" => stop.name(),
            "waiting" => waiting as i64,
            "residents" => residents as i64,
            "abandoned" => abandoned as i64,
        }
    }

    /// Get elevator data as a Dictionary.
    ///
    /// Keys: `entity_id`, `phase`, `position`, `velocity`, `occupancy`,
    /// `capacity_kg`, `current_load_kg`, `going_up`, `going_down`.
    #[func]
    fn get_elevator(&self, index: i32) -> Dictionary<Variant, Variant> {
        let Some(sim) = self.sim.as_ref() else {
            return Dictionary::new();
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(index as usize) else {
            return Dictionary::new();
        };
        let w = sim.world();
        let Some(elev) = w.elevator(eid) else {
            return Dictionary::new();
        };
        let pos = w
            .position(eid)
            .map_or(0.0, elevator_core::components::Position::value);
        let vel = w
            .velocity(eid)
            .map_or(0.0, elevator_core::components::Velocity::value);
        let phase_str = format!("{:?}", elev.phase());

        dict! {
            "entity_id" => eid.data().as_ffi() as i64,
            "phase" => phase_str.as_str(),
            "position" => pos,
            "velocity" => vel,
            "occupancy" => elev.riders().len() as i64,
            "capacity_kg" => elev.weight_capacity().value(),
            "current_load_kg" => elev.current_load().value(),
            "going_up" => elev.going_up(),
            "going_down" => elev.going_down(),
        }
    }

    /// Get rider data as a Dictionary.
    ///
    /// Keys: `entity_id`, `phase` (int tag), `current_stop`,
    /// `elevator_entity` (entity ID of the elevator if boarding/riding/
    /// exiting, otherwise 0).
    ///
    /// Phase tags: 0 = Waiting, 1 = Boarding, 2 = Riding, 3 = Exiting,
    /// 4 = Walking, 5 = Arrived, 6 = Abandoned, 7 = Resident.
    #[func]
    fn get_rider(&self, index: i32) -> Dictionary<Variant, Variant> {
        let Some(sim) = self.sim.as_ref() else {
            return Dictionary::new();
        };
        let rider_ids: Vec<_> = sim.world().rider_ids();
        let Some(&eid) = rider_ids.get(index as usize) else {
            return Dictionary::new();
        };
        let Some(rider) = sim.world().rider(eid) else {
            return Dictionary::new();
        };

        let (phase_tag, elevator_entity): (i32, i64) = match rider.phase() {
            elevator_core::components::RiderPhase::Waiting => (0, 0),
            elevator_core::components::RiderPhase::Boarding(e) => (1, e.data().as_ffi() as i64),
            elevator_core::components::RiderPhase::Riding(e) => (2, e.data().as_ffi() as i64),
            elevator_core::components::RiderPhase::Exiting(e) => (3, e.data().as_ffi() as i64),
            elevator_core::components::RiderPhase::Walking => (4, 0),
            elevator_core::components::RiderPhase::Arrived => (5, 0),
            elevator_core::components::RiderPhase::Abandoned => (6, 0),
            elevator_core::components::RiderPhase::Resident => (7, 0),
            _ => (-1, 0),
        };

        let current_stop = rider
            .current_stop()
            .map_or(0i64, |s| s.data().as_ffi() as i64);

        dict! {
            "entity_id" => eid.data().as_ffi() as i64,
            "phase" => phase_tag,
            "current_stop" => current_stop,
            "elevator_entity" => elevator_entity,
        }
    }

    /// Get the number of riders currently in the simulation.
    #[func]
    fn rider_count(&self) -> i32 {
        self.sim
            .as_ref()
            .map_or(0, |s| s.world().rider_ids().len() as i32)
    }

    /// Get aggregate metrics as a Dictionary.
    ///
    /// Keys: `total_spawned`, `total_delivered`, `total_abandoned`,
    /// `avg_wait_seconds`, `avg_ride_seconds`.
    #[func]
    fn get_metrics(&self) -> Dictionary<Variant, Variant> {
        let Some(sim) = self.sim.as_ref() else {
            return Dictionary::new();
        };
        let m = sim.metrics();
        dict! {
            "total_spawned" => m.total_spawned() as i64,
            "total_delivered" => m.total_delivered() as i64,
            "total_abandoned" => m.total_abandoned() as i64,
            "avg_wait_seconds" => m.avg_wait_time(),
            "avg_ride_seconds" => m.avg_ride_time(),
        }
    }

    /// Estimate time of arrival for an elevator at a stop.
    ///
    /// Returns estimated seconds as f64, or -1.0 if unavailable (e.g.
    /// the stop is not in the elevator's queue, the elevator is in
    /// manual/independent mode, or the indices are out of range).
    #[func]
    fn eta_to_stop(&self, elevator_index: i32, stop_index: i32) -> f64 {
        let Some(sim) = self.sim.as_ref() else {
            return -1.0;
        };
        let elev_ids = sim.world().elevator_ids();
        let stop_ids = sim.world().stop_ids();
        let Some(&elevator) = elev_ids.get(elevator_index as usize) else {
            return -1.0;
        };
        let Some(&stop) = stop_ids.get(stop_index as usize) else {
            return -1.0;
        };
        let typed_elev = elevator_core::entity::ElevatorId::from(elevator);
        match sim.eta(typed_elev, stop) {
            Ok(dur) => dur.as_secs_f64(),
            Err(_) => -1.0,
        }
    }

    /// Drain all pending events as an Array of Dictionaries.
    ///
    /// Each dict has at least: `kind` (String), `tick` (i64).
    /// Additional keys depend on the event kind: `rider`, `elevator`,
    /// `stop`, `destination`, `tag`.
    ///
    /// `tag` has the 64 bits of the Rust `u64` as a signed int, so a tag
    /// above `i64::MAX` is negative.
    #[func]
    fn drain_events(&mut self) -> Array<Dictionary<Variant, Variant>> {
        let Some(sim) = self.sim.as_mut() else {
            return Array::new();
        };
        let events = sim.drain_events();
        let mut arr = Array::new();
        for event in events {
            use elevator_core::events::Event;
            let d = match event {
                Event::RiderSpawned {
                    rider,
                    origin,
                    destination,
                    tag,
                    tick,
                } => dict! {
                    "kind" => "RiderSpawned",
                    "tick" => tick as i64,
                    "rider" => rider.data().as_ffi() as i64,
                    "stop" => origin.data().as_ffi() as i64,
                    "destination" => destination.data().as_ffi() as i64,
                    "tag" => tag as i64,
                },
                Event::RiderBoarded {
                    rider,
                    elevator,
                    tag,
                    tick,
                } => dict! {
                    "kind" => "RiderBoarded",
                    "tick" => tick as i64,
                    "rider" => rider.data().as_ffi() as i64,
                    "elevator" => elevator.data().as_ffi() as i64,
                    "tag" => tag as i64,
                },
                Event::RiderExited {
                    rider,
                    elevator,
                    stop,
                    tag,
                    tick,
                } => dict! {
                    "kind" => "RiderExited",
                    "tick" => tick as i64,
                    "rider" => rider.data().as_ffi() as i64,
                    "elevator" => elevator.data().as_ffi() as i64,
                    "stop" => stop.data().as_ffi() as i64,
                    "tag" => tag as i64,
                },
                Event::RiderAbandoned {
                    rider,
                    stop,
                    tag,
                    tick,
                } => dict! {
                    "kind" => "RiderAbandoned",
                    "tick" => tick as i64,
                    "rider" => rider.data().as_ffi() as i64,
                    "stop" => stop.data().as_ffi() as i64,
                    "tag" => tag as i64,
                },
                Event::RiderSkipped {
                    rider,
                    elevator,
                    at_stop,
                    tag,
                    tick,
                } => dict! {
                    "kind" => "RiderSkipped",
                    "tick" => tick as i64,
                    "rider" => rider.data().as_ffi() as i64,
                    "elevator" => elevator.data().as_ffi() as i64,
                    "stop" => at_stop.data().as_ffi() as i64,
                    "tag" => tag as i64,
                },
                Event::HallButtonPressed { stop, tick, .. } => dict! {
                    "kind" => "HallButtonPressed",
                    "tick" => tick as i64,
                    "stop" => stop.data().as_ffi() as i64,
                },
                Event::ElevatorAssigned {
                    elevator,
                    stop,
                    tick,
                    ..
                } => dict! {
                    "kind" => "ElevatorAssigned",
                    "tick" => tick as i64,
                    "elevator" => elevator.data().as_ffi() as i64,
                    "stop" => stop.data().as_ffi() as i64,
                },
                _ => continue,
            };
            arr.push(&d);
        }
        arr
    }

    /// Format the currently-pending events as log-style records,
    /// matching the FFI's `ev_drain_log_messages` shape. Non-consuming
    /// — events remain in the queue and are still returned by
    /// [`drain_events`](Self::drain_events).
    ///
    /// Each entry is a `Dictionary` with `level` (int — `1` debug)
    /// and `message` (String — `Debug` rendering of the core event).
    /// Closes the log-drain parity gap so Godot hosts can surface
    /// simulator diagnostics with the same text Unity / `GameMaker`
    /// consumers see.
    #[func]
    fn peek_log_messages(&mut self) -> Array<Dictionary<Variant, Variant>> {
        use elevator_core::events::log_format;
        let Some(sim) = self.sim.as_mut() else {
            return Array::new();
        };
        let mut arr = Array::new();
        for event in sim.pending_events() {
            let (level, message) = log_format::format_event(event);
            let d = dict! {
                "level" => i64::from(level),
                "message" => message,
            };
            arr.push(&d);
        }
        arr
    }

    // ── Manual mode (player-driven cars) ─────────────────────────────
    //
    // Game devs building train-operator / gondola-driver experiences put
    // a car into `Manual` mode and feed it a target velocity. The
    // simulation handles ramp-up via the car's `acceleration` and
    // ramp-down via `deceleration`. Manual cars also bypass dispatch,
    // so the player has full control of when the car moves.

    /// Put an elevator into a specific service mode.
    ///
    /// Modes match the FFI `EvServiceMode` numbering for cross-host
    /// parity: `0` = Normal, `1` = Independent, `2` = Inspection,
    /// `3` = Manual, `4` = `OutOfService`.
    ///
    /// Returns `true` on success, `false` on invalid index/mode or on a
    /// Loop-specific rejection (e.g. `OutOfService` on a Loop car with
    /// followers).
    #[func]
    fn set_service_mode(&mut self, elevator_index: i32, mode: i32) -> bool {
        let Some(sim) = self.sim.as_mut() else {
            return false;
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(elevator_index as usize) else {
            return false;
        };
        let mode = match mode {
            0 => elevator_core::components::ServiceMode::Normal,
            1 => elevator_core::components::ServiceMode::Independent,
            2 => elevator_core::components::ServiceMode::Inspection,
            3 => elevator_core::components::ServiceMode::Manual,
            4 => elevator_core::components::ServiceMode::OutOfService,
            _ => return false,
        };
        sim.set_service_mode(eid, mode).is_ok()
    }

    /// Read the current service mode of an elevator.
    ///
    /// Returns the same integer mapping as `set_service_mode`, or `-1`
    /// for an out-of-range index. Useful for HUDs and conditional
    /// dispatch decisions on the GDScript side.
    #[func]
    fn get_service_mode(&self, elevator_index: i32) -> i32 {
        let Some(sim) = self.sim.as_ref() else {
            return -1;
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(elevator_index as usize) else {
            return -1;
        };
        match sim.world().service_mode(eid).copied().unwrap_or_default() {
            elevator_core::components::ServiceMode::Normal => 0,
            elevator_core::components::ServiceMode::Independent => 1,
            elevator_core::components::ServiceMode::Inspection => 2,
            elevator_core::components::ServiceMode::Manual => 3,
            elevator_core::components::ServiceMode::OutOfService => 4,
            // Defensive — `ServiceMode` is `#[non_exhaustive]`; a future
            // variant would surface as `-1` rather than silently mapping
            // to an existing slot.
            _ => -1,
        }
    }

    /// Command a target velocity on a Manual-mode elevator.
    ///
    /// Returns `true` on success, `false` if the elevator is not in
    /// Manual mode, the index is out of range, the velocity is
    /// non-finite, or the velocity is negative on a Loop line (one-way
    /// topology — surface the rejection as a "reverse on a loop"
    /// warning in your game UI).
    #[func]
    fn set_target_velocity(&mut self, elevator_index: i32, velocity: f64) -> bool {
        let Some(sim) = self.sim.as_mut() else {
            return false;
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(elevator_index as usize) else {
            return false;
        };
        let typed = elevator_core::entity::ElevatorId::from(eid);
        sim.set_target_velocity(typed, velocity).is_ok()
    }

    /// Read the currently commanded target velocity on a Manual-mode
    /// elevator. Returns the velocity, or `0.0` for an out-of-range
    /// index or a car with no command pending. The same value can be
    /// read for non-Manual cars (where it has no effect on motion) so
    /// the HUD doesn't have to special-case mode transitions.
    #[func]
    fn get_target_velocity(&self, elevator_index: i32) -> f64 {
        let Some(sim) = self.sim.as_ref() else {
            return 0.0;
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(elevator_index as usize) else {
            return 0.0;
        };
        sim.world()
            .elevator(eid)
            .and_then(elevator_core::components::Elevator::manual_target_velocity)
            .unwrap_or(0.0)
    }

    /// Command an immediate stop on a Manual-mode elevator. Equivalent
    /// to `set_target_velocity(idx, 0)` but emits a distinct
    /// `ManualVelocityCommanded(None)` event so games can distinguish
    /// "emergency stop" from "deliberate hold".
    #[func]
    fn emergency_stop(&mut self, elevator_index: i32) -> bool {
        let Some(sim) = self.sim.as_mut() else {
            return false;
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(elevator_index as usize) else {
            return false;
        };
        let typed = elevator_core::entity::ElevatorId::from(eid);
        sim.emergency_stop(typed).is_ok()
    }

    // ── Line introspection ───────────────────────────────────────────

    /// Number of lines in the simulation. Pair with [`Self::get_line`]
    /// to iterate.
    #[func]
    fn line_count(&self) -> i32 {
        self.sim.as_ref().map_or(0, |s| s.line_count() as i32)
    }

    /// Get line metadata as a Dictionary.
    ///
    /// Keys: `entity_id`, `name`, `kind` (`"linear"` or `"loop"`),
    /// `orientation` (`"vertical"`, `"horizontal"`, or `"angled:<deg>"`),
    /// `min_position`, `max_position`, `circumference`, `min_headway`.
    /// For Linear lines `circumference` / `min_headway` are `null`; for
    /// Loop lines `min_position` / `max_position` are `null`. An empty
    /// Dictionary signals "no such line" — distinguish from a missing
    /// line by checking `dict.has("kind")`.
    #[func]
    fn get_line(&self, index: i32) -> Dictionary<Variant, Variant> {
        let Some(sim) = self.sim.as_ref() else {
            return Dictionary::new();
        };
        let lines = sim.all_lines();
        let Some(&line_eid) = lines.get(index as usize) else {
            return Dictionary::new();
        };
        let Some(line) = sim.world().line(line_eid) else {
            return Dictionary::new();
        };
        let kind = if line.is_loop() { "loop" } else { "linear" };
        let orientation = match line.orientation() {
            elevator_core::components::Orientation::Vertical => "vertical".to_string(),
            elevator_core::components::Orientation::Horizontal => "horizontal".to_string(),
            elevator_core::components::Orientation::Angled { degrees } => {
                format!("angled:{degrees}")
            }
            _ => "unknown".to_string(),
        };
        // Build with nil placeholders, then overwrite the four optional
        // fields based on line kind. Linear lines have `(min_position,
        // max_position)`; Loop lines have `(circumference, min_headway)`.
        // Cross-kind fields stay nil so GDScript can check via `if
        // dict.circumference == null:` rather than re-reading `kind`.
        let nil = Variant::nil();
        let mut d = dict! {
            "entity_id" => line_eid.data().as_ffi() as i64,
            "name" => line.name(),
            "kind" => kind,
            "orientation" => orientation,
            "min_position" => &nil,
            "max_position" => &nil,
            "circumference" => &nil,
            "min_headway" => &nil,
        };
        if let Some(v) = line.linear_min() {
            d.set("min_position", v);
        }
        if let Some(v) = line.linear_max() {
            d.set("max_position", v);
        }
        if let Some(v) = line.circumference() {
            d.set("circumference", v);
        }
        if let Some(v) = line.min_headway() {
            d.set("min_headway", v);
        }
        d
    }

    // ── Loop topology queries ────────────────────────────────────────
    //
    // Gated by the `loop_lines` cargo feature. With it off, these
    // methods return the "not a Loop" sentinel (`false` / `-1.0` / `-1`).

    /// Whether the line at `line_index` is a closed-loop topology.
    /// Always `false` when the `loop_lines` feature is off.
    #[func]
    fn is_loop(&self, line_index: i32) -> bool {
        let Some(sim) = self.sim.as_ref() else {
            return false;
        };
        let lines = sim.all_lines();
        let Some(&line_eid) = lines.get(line_index as usize) else {
            return false;
        };
        sim.is_loop(line_eid)
    }

    /// Total path length of a Loop line at `line_index`, or `-1.0` for
    /// Linear / missing / feature-off.
    #[func]
    fn loop_circumference(&self, line_index: i32) -> f64 {
        let Some(sim) = self.sim.as_ref() else {
            return -1.0;
        };
        let lines = sim.all_lines();
        let Some(&line_eid) = lines.get(line_index as usize) else {
            return -1.0;
        };
        sim.loop_circumference(line_eid).unwrap_or(-1.0)
    }

    /// Stop index of the forward-next stop on a Loop line after
    /// `position`, or `-1` if the line is not a Loop / has no stops /
    /// the feature is off.
    #[func]
    fn loop_next_stop(&self, line_index: i32, position: f64) -> i32 {
        let Some(sim) = self.sim.as_ref() else {
            return -1;
        };
        let lines = sim.all_lines();
        let Some(&line_eid) = lines.get(line_index as usize) else {
            return -1;
        };
        let Some(stop_eid) = sim.loop_next_stop(line_eid, position) else {
            return -1;
        };
        sim.world()
            .stop_ids()
            .iter()
            .position(|&e| e == stop_eid)
            .map_or(-1, |i| i as i32)
    }

    /// Elevator index of the leader for the car at `elevator_index` on
    /// a Loop line, or `-1` for Linear lines, solo cars, missing, or
    /// feature-off.
    #[func]
    #[cfg(feature = "loop_lines")]
    fn loop_leader(&self, elevator_index: i32) -> i32 {
        let Some(sim) = self.sim.as_ref() else {
            return -1;
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(elevator_index as usize) else {
            return -1;
        };
        let typed = elevator_core::entity::ElevatorId::from(eid);
        let Some(leader) = sim.loop_leader(typed) else {
            return -1;
        };
        elev_ids
            .iter()
            .position(|&e| e == leader.entity())
            .map_or(-1, |i| i as i32)
    }

    /// Feature-off stub: always returns `-1`. Game devs targeting
    /// either build flavour can call this unconditionally.
    #[func]
    #[cfg(not(feature = "loop_lines"))]
    #[allow(
        clippy::unused_self,
        clippy::missing_const_for_fn,
        reason = "godot #[func] requires &self; stub mirrors the feature-on signature"
    )]
    fn loop_leader(&self, _elevator_index: i32) -> i32 {
        -1
    }

    /// Forward cyclic gap from `elevator_index` to its leader, in
    /// `[0, circumference)`. Returns `-1.0` for Linear lines, solo
    /// cars, missing, or feature-off.
    #[func]
    #[cfg(feature = "loop_lines")]
    fn loop_forward_gap(&self, elevator_index: i32) -> f64 {
        let Some(sim) = self.sim.as_ref() else {
            return -1.0;
        };
        let elev_ids = sim.world().elevator_ids();
        let Some(&eid) = elev_ids.get(elevator_index as usize) else {
            return -1.0;
        };
        let typed = elevator_core::entity::ElevatorId::from(eid);
        sim.loop_forward_gap(typed).unwrap_or(-1.0)
    }

    /// Feature-off stub: always returns `-1.0`.
    #[func]
    #[cfg(not(feature = "loop_lines"))]
    #[allow(
        clippy::unused_self,
        clippy::missing_const_for_fn,
        reason = "godot #[func] requires &self; stub mirrors the feature-on signature"
    )]
    fn loop_forward_gap(&self, _elevator_index: i32) -> f64 {
        -1.0
    }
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

impl ElevatorSim {
    /// Poisson-style spawn timer matching the Bevy `passenger_ai.rs` logic.
    ///
    /// Spawns no rider while the weight range is not valid.
    fn maybe_spawn_rider(
        sim: &mut Simulation,
        ticks_until_spawn: &mut u32,
        mean_interval: u32,
        weight_min: f64,
        weight_max: f64,
        steps: u32,
    ) {
        use rand::RngExt;

        let stop_ids: Vec<_> = sim.world().stop_ids();
        if stop_ids.len() < 2 {
            return;
        }
        let Some(weights) = weight_range(weight_min, weight_max) else {
            return;
        };
        let mut rng = rand::rng();
        let mut remaining = steps;

        loop {
            if *ticks_until_spawn <= remaining {
                remaining -= *ticks_until_spawn;

                let origin_idx = rng.random_range(0..stop_ids.len());
                let mut dest_idx = rng.random_range(0..stop_ids.len());
                while dest_idx == origin_idx {
                    dest_idx = rng.random_range(0..stop_ids.len());
                }
                let weight = rng.random_range(weights.clone());
                let _ = sim.spawn_rider(stop_ids[origin_idx], stop_ids[dest_idx], weight);

                let jitter = rng.random_range(0.5f64..1.5);
                *ticks_until_spawn = spawn_delay_ticks(mean_interval, jitter);
            } else {
                *ticks_until_spawn -= remaining;
                break;
            }
        }
    }
}

#[cfg(test)]
#[allow(clippy::unwrap_used)]
mod tests {
    use super::*;
    use elevator_core::builder::SimulationBuilder;

    #[test]
    fn an_interval_of_one_tick_spawns_one_rider_per_tick() {
        let mut sim = SimulationBuilder::demo().build().unwrap();
        let mut ticks_until_spawn = 1;
        ElevatorSim::maybe_spawn_rider(&mut sim, &mut ticks_until_spawn, 1, 50.0, 100.0, 100);
        assert_eq!(sim.world().iter_riders().count(), 100);
    }

    #[test]
    fn an_equal_weight_range_spawns_riders_of_that_weight() {
        let mut sim = SimulationBuilder::demo().build().unwrap();
        ElevatorSim::maybe_spawn_rider(&mut sim, &mut 1, 1, 75.0, 75.0, 10);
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
        for (min, max) in ranges {
            let mut sim = SimulationBuilder::demo().build().unwrap();
            ElevatorSim::maybe_spawn_rider(&mut sim, &mut 1, 1, min, max, 10);
            assert_eq!(sim.world().iter_riders().count(), 0, "{min}..={max}");
        }
    }
}
