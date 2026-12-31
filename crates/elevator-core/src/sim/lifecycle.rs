//! Rider lifecycle, population queries, and entity state control.
//!
//! Covers reroute/settle/despawn/disable/enable, population queries,
//! per-entity metrics, service mode, and route invalidation. Split out
//! from `sim.rs` to keep each concern readable.

use std::collections::HashSet;

use crate::components::{
    CallDirection, Elevator, ElevatorPhase, RiderPhase, RiderPhaseKind, Route, TransportMode,
};
use crate::dispatch::{ElevatorGroup, LineInfo};
use crate::entity::{ElevatorId, EntityId, RiderId};
use crate::error::SimError;
use crate::events::Event;
use crate::ids::GroupId;
use crate::stop::StopRef;

use super::Simulation;

impl Simulation {
    // ── Extension restore ────────────────────────────────────────────

    /// Deserialize extension components from a snapshot.
    ///
    /// Call this after restoring from a snapshot and registering all
    /// extension types via `world.register_ext::<T>(key)`.
    ///
    /// Returns the names of any extension types present in the snapshot
    /// that were not registered. An empty vec means all extensions were
    /// deserialized successfully.
    ///
    /// Prefer [`load_extensions_with`](Self::load_extensions_with) which
    /// combines registration and loading in one call.
    #[must_use]
    pub fn load_extensions(&mut self) -> Vec<String> {
        let Some(pending) = self
            .world
            .remove_resource::<crate::snapshot::PendingExtensions>()
        else {
            return Vec::new();
        };
        let unregistered = self.world.unregistered_ext_names(pending.0.keys());
        self.world.deserialize_extensions(&pending.0);
        unregistered
    }

    /// Register extension types and load their data from a snapshot
    /// in one step.
    ///
    /// This is the recommended way to restore extensions. It replaces the
    /// manual 3-step ceremony of `register_ext` → `load_extensions`:
    ///
    /// ```no_run
    /// # use elevator_core::prelude::*;
    /// # use elevator_core::__doctest_prelude::*;
    /// # use elevator_core::register_extensions;
    /// # use elevator_core::snapshot::WorldSnapshot;
    /// # use serde::{Serialize, Deserialize};
    /// # #[derive(Clone, Serialize, Deserialize)] struct VipTag;
    /// # #[derive(Clone, Serialize, Deserialize)] struct TeamId;
    /// # fn before(snapshot: WorldSnapshot) -> Result<(), SimError> {
    /// # use elevator_core::snapshot::RestoreOptions;
    /// // Before (3-step ceremony):
    /// let mut sim = snapshot.restore(RestoreOptions::default())?;
    /// sim.world_mut().register_ext::<VipTag>(ExtKey::from_type_name());
    /// sim.world_mut().register_ext::<TeamId>(ExtKey::from_type_name());
    /// sim.load_extensions();
    /// # Ok(()) }
    /// # fn after(snapshot: WorldSnapshot) -> Result<(), SimError> {
    /// # use elevator_core::snapshot::RestoreOptions;
    ///
    /// // After:
    /// let mut sim = snapshot.restore(RestoreOptions::default())?;
    /// let unregistered = sim.load_extensions_with(|world| {
    ///     register_extensions!(world, VipTag, TeamId);
    /// });
    /// assert!(unregistered.is_empty(), "missing: {unregistered:?}");
    /// # Ok(()) }
    /// ```
    ///
    /// Returns the names of any extension types in the snapshot that were
    /// not registered. This catches "forgot to register" bugs at load time.
    #[must_use]
    pub fn load_extensions_with<F>(&mut self, register: F) -> Vec<String>
    where
        F: FnOnce(&mut crate::world::World),
    {
        register(&mut self.world);
        self.load_extensions()
    }

    // ── Helpers ──────────────────────────────────────────────────────

    /// Extract the `GroupId` from the current leg of a route.
    ///
    /// For Walk legs, looks ahead to the next leg to find the group.
    /// Falls back to `GroupId(0)` when no route exists or no group leg is found.
    pub(super) fn group_from_route(&self, route: Option<&Route>) -> GroupId {
        route
            .and_then(|route| self.first_group(route.legs.iter().skip(route.current_leg)))
            .unwrap_or(GroupId(0))
    }

    /// The group of the first leg that uses one. Walk legs have none.
    fn first_group<'a>(
        &self,
        mut legs: impl Iterator<Item = &'a crate::components::RouteLeg>,
    ) -> Option<GroupId> {
        legs.find_map(|leg| match leg.via {
            crate::components::TransportMode::Group(g) => Some(g),
            crate::components::TransportMode::Line(l) => {
                self.world.line(l).map(crate::components::Line::group)
            }
            crate::components::TransportMode::Walk => None,
        })
    }

    // ── Re-routing ───────────────────────────────────────────────────

    /// Replace a rider's remaining route, transitioning Resident → Waiting if
    /// needed.
    ///
    /// Dispatches on the rider's current phase:
    /// - **`Waiting`**: the route is replaced in place; the rider stays
    ///   `Waiting` at the same stop.
    /// - **`Resident`**: the rider transitions Resident → Waiting via the
    ///   transition gateway, the route is set, `spawn_tick` and
    ///   `Patience::waited_ticks` are reset, and arrival/destination logs
    ///   are recorded so dispatch sees the rider as fresh demand.
    /// - **Any other phase**: returns [`SimError::WrongRiderPhase`].
    ///
    /// The rider also leaves the car that destination dispatch assigned to
    /// the old trip, and moves to the hall call of the new first leg.
    ///
    /// # Errors
    ///
    /// - [`SimError::EntityNotFound`] if `rider` does not exist.
    /// - [`SimError::WrongRiderPhase`] if the rider is not `Waiting` or
    ///   `Resident`.
    /// - [`SimError::RiderHasNoStop`] if the rider has no current stop.
    /// - [`SimError::EmptyRoute`] if `route` has no legs, or if all its legs
    ///   are complete.
    /// - [`SimError::RouteOriginMismatch`] if the route's first leg origin
    ///   does not match the rider's current stop.
    /// - [`SimError::NotAStop`] if a leg starts or ends at an entity that is
    ///   not a stop.
    pub fn reroute(&mut self, rider: RiderId, route: Route) -> Result<(), SimError> {
        let id = rider.entity();
        let (stop, was_resident) = self.reroutable_stop(id)?;

        let (Some(first_leg), Some(new_destination)) = (route.current(), route.final_destination())
        else {
            return Err(SimError::EmptyRoute);
        };

        // Validate that the route departs from the rider's current stop.
        if first_leg.from != stop {
            return Err(SimError::RouteOriginMismatch {
                expected_origin: stop,
                route_origin: first_leg.from,
            });
        }
        self.require_stops(route.remaining_stops())?;

        if was_resident {
            // Gateway moves Resident -> Waiting and re-buckets the index
            // entry (residents -> waiting) atomically.
            self.transition_rider(
                id,
                crate::components::rider_state::InternalRiderPhase::Waiting { stop },
            )?;
            // spawn_tick is reroute-specific so it lives outside the
            // gateway. Resetting it ensures manifest wait_ticks measures
            // time since the reroute, not the original spawn-as-Resident.
            if let Some(r) = self.world.rider_mut(id) {
                r.spawn_tick = self.tick;
            }
        }

        if was_resident {
            // A rerouted resident is indistinguishable from a fresh arrival
            // — record it so predictive parking and `arrivals_at` see the
            // demand. Mirror into the destination log so down-peak
            // classification stays coherent for multi-leg riders.
            if let Some(p) = self.world.patience_mut(id) {
                p.waited_ticks = 0;
            }
            if let Some(log) = self.world.resource_mut::<crate::arrival_log::ArrivalLog>() {
                log.record(self.tick, stop);
            }
            if let Some(log) = self
                .world
                .resource_mut::<crate::arrival_log::DestinationLog>()
            {
                log.record(self.tick, new_destination);
            }
            self.metrics.record_reroute();
        }

        let tag = self
            .world
            .rider(id)
            .map_or(0, crate::components::Rider::tag);
        self.events.emit(Event::RiderRerouted {
            rider: id,
            new_destination,
            tag,
            tick: self.tick,
        });
        self.replace_waiting_route(id, stop, route);
        Ok(())
    }

    /// Set the route of a rider who waits at `stop`, and drop what belongs
    /// to the old trip: the car from destination dispatch and the place in
    /// the hall calls.
    fn replace_waiting_route(&mut self, id: EntityId, stop: EntityId, route: Route) {
        let first_destination = route.current_destination();
        let old_destination = self.world.route(id).and_then(Route::current_destination);
        self.world.set_route(id, route);
        self.world.remove_ext::<crate::dispatch::AssignedCar>(id);
        for direction in [CallDirection::Up, CallDirection::Down] {
            if let Some(call) = self.world.hall_call_mut(stop, direction) {
                call.pending_riders.retain(|r| *r != id);
                if call.pending_riders.is_empty() && call.destination == old_destination {
                    call.destination = None;
                }
            }
        }
        if let Some(destination) = first_destination {
            self.press_hall_button_for_rider(id, stop, destination);
        }
    }

    /// Make the route of a rider who left a car at `stop` start there.
    /// The other legs stay when a car can take the rider to the end of the
    /// current leg. If not, the rider gets a new route to the destination.
    ///
    /// A rider at the end of a leg starts the next leg. A Walk leg is an
    /// exception, because a rider starts it only when they leave a car.
    fn restart_route_at(&mut self, id: EntityId, stop: EntityId) {
        let Some(mut route) = self.world.route(id).cloned() else {
            return;
        };
        if route.current_destination() == Some(stop)
            && let Some(next) = route.legs.get(route.current_leg + 1)
            && next.via != TransportMode::Walk
        {
            route.advance();
            if let Some(rider) = self.world.rider_mut(id) {
                rider.spawn_tick = self.tick;
            }
            if let Some(patience) = self.world.patience_mut(id) {
                patience.waited_ticks = 0;
            }
        }
        let destination = route.final_destination();
        let group = self.group_from_route(Some(&route));
        let current = route.current_leg;
        let Some(leg) = route.legs.get_mut(current) else {
            return;
        };
        leg.from = stop;
        let is_served = self.groups.iter().any(|g| {
            g.lines()
                .iter()
                .any(|line| g.line_serves_leg(line.entity(), leg))
        });
        if !is_served
            && let Some(destination) = destination
            && let Ok(new_route) = self.auto_route(stop, destination, Some(group))
        {
            route = new_route;
        }
        self.replace_waiting_route(id, stop, route);
    }

    /// End the trip of a rider who leaves `car` at `stop`, their destination,
    /// when the car goes out of service.
    ///
    /// The metrics count the delivery here. Their phase runs after the next
    /// tick makes the rider `Arrived`, without the tick of boarding.
    fn arrive_from_disabled_car(
        &mut self,
        id: EntityId,
        car: EntityId,
        stop: EntityId,
    ) -> Result<(), SimError> {
        let (tag, board_tick) = self
            .world
            .rider(id)
            .map_or((0, None), |r| (r.tag, r.board_tick));
        // A rider cannot go from `Boarding` to `Exiting` directly.
        if self.world.rider(id).map(|r| r.phase) == Some(RiderPhase::Boarding(car)) {
            self.transition_rider(
                id,
                crate::components::rider_state::InternalRiderPhase::Riding { elevator: car },
            )?;
        }
        // The legs to a transfer stop are not necessary any more.
        if let Some(route) = self.world.route_mut(id) {
            route.current_leg = route.legs.len().saturating_sub(1);
        }
        self.transition_rider(
            id,
            crate::components::rider_state::InternalRiderPhase::Exiting {
                elevator: car,
                stop,
            },
        )?;
        let ride_ticks = board_tick.map_or(0, |board| self.tick.saturating_sub(board));
        self.metrics.record_delivery(ride_ticks, self.tick);
        if let Some(tags) = self
            .world
            .resource_mut::<crate::tagged_metrics::MetricTags>()
        {
            tags.record_delivery(id);
            tags.remove_entity(id);
        }
        self.events.emit(Event::RiderEjected {
            rider: id,
            elevator: car,
            stop,
            tag,
            tick: self.tick,
        });
        self.events.emit_uncounted(Event::RiderExited {
            rider: id,
            elevator: car,
            stop,
            tag,
            tick: self.tick,
        });
        Ok(())
    }

    /// The stop where the riders of `car` leave it when it goes out of
    /// service: the nearest enabled stop of its line. Without one, the
    /// nearest stop.
    fn ejection_stop(&self, car: EntityId, position: f64) -> Option<EntityId> {
        crate::dispatch::elevator_line_serves(&self.world, &self.groups, car)
            .unwrap_or_default()
            .iter()
            .filter(|&&stop| !self.world.is_disabled(stop))
            .filter_map(|&stop| Some((stop, self.world.stop_position(stop)?)))
            .min_by(|(_, a), (_, b)| (a - position).abs().total_cmp(&(b - position).abs()))
            .map(|(stop, _)| stop)
            .or_else(|| self.world.find_nearest_stop(position))
    }

    /// Send a `Waiting` or `Resident` rider to `destination` and let the
    /// simulation pick the route.
    ///
    /// The rider keeps its current dispatch group when a line of that group
    /// serves both the rider's stop and `destination`. Otherwise the route
    /// is picked the same way as in
    /// [`RiderBuilder::spawn`](super::RiderBuilder::spawn): a direct leg
    /// through the one group that connects both stops, or else the
    /// [`shortest_route`](Self::shortest_route). Use
    /// [`reroute`](Self::reroute) to choose the legs yourself.
    ///
    /// If this returns an error, the rider keeps its phase and its route.
    ///
    /// # Errors
    ///
    /// - [`SimError::EntityNotFound`] if `rider` does not exist.
    /// - [`SimError::WrongRiderPhase`] if the rider is not `Waiting` or
    ///   `Resident`.
    /// - [`SimError::RiderHasNoStop`] if the rider has no current stop.
    /// - [`SimError::StopNotFound`] if `destination` is an unknown
    ///   [`StopId`](crate::stop::StopId).
    /// - [`SimError::InvalidConfig`] if `destination` is the rider's stop.
    /// - [`SimError::NoRoute`] if no route connects the rider's stop to
    ///   `destination`, or if one of the two stops is disabled.
    pub fn reroute_to(
        &mut self,
        rider: RiderId,
        destination: impl Into<StopRef>,
    ) -> Result<(), SimError> {
        let id = rider.entity();
        let destination = self.resolve_stop(destination.into())?;
        let (origin, _) = self.reroutable_stop(id)?;

        // A rider that arrived has no current leg, so the last leg gives its group.
        let current_group = self.world.route(id).and_then(|route| {
            self.first_group(route.legs.iter().skip(route.current_leg))
                .or_else(|| self.first_group(route.legs.iter().rev()))
        });
        let route = self.auto_route(origin, destination, current_group)?;
        self.reroute(rider, route)
    }

    /// The stop a rider can be rerouted from, and whether the rider is a
    /// `Resident` there.
    fn reroutable_stop(&self, id: EntityId) -> Result<(EntityId, bool), SimError> {
        let r = self.world.rider(id).ok_or(SimError::EntityNotFound(id))?;

        // Phase precondition takes priority over the missing-stop check —
        // a non-Waiting/Resident rider is the more actionable error for
        // callers, and `Riding` riders intentionally carry
        // `current_stop = None`.
        let is_resident = match r.phase {
            RiderPhase::Waiting => false,
            RiderPhase::Resident => true,
            phase => {
                return Err(SimError::WrongRiderPhase {
                    rider: id,
                    expected: RiderPhaseKind::Waiting,
                    actual: phase.kind(),
                });
            }
        };
        let stop = r.current_stop.ok_or(SimError::RiderHasNoStop(id))?;
        Ok((stop, is_resident))
    }

    // ── Rider settlement & population ─────────────────────────────

    /// Transition an `Arrived` or `Abandoned` rider to `Resident` at their
    /// current stop.
    ///
    /// Resident riders are parked — invisible to dispatch and loading, but
    /// queryable via [`residents_at()`](Self::residents_at). They can later
    /// be given a new route via [`reroute()`](Self::reroute).
    ///
    /// # Errors
    ///
    /// Returns [`SimError::EntityNotFound`] if `id` does not exist.
    /// Returns [`SimError::WrongRiderPhase`] if the rider is not in
    /// `Arrived` or `Abandoned` phase, or [`SimError::RiderHasNoStop`]
    /// if the rider has no current stop.
    pub fn settle_rider(&mut self, id: RiderId) -> Result<(), SimError> {
        let id = id.entity();
        let rider = self.world.rider(id).ok_or(SimError::EntityNotFound(id))?;

        let old_phase = rider.phase;
        match old_phase {
            RiderPhase::Arrived | RiderPhase::Abandoned => {}
            _ => {
                return Err(SimError::WrongRiderPhase {
                    rider: id,
                    expected: RiderPhaseKind::Arrived,
                    actual: old_phase.kind(),
                });
            }
        }

        let stop = rider.current_stop.ok_or(SimError::RiderHasNoStop(id))?;

        // Gateway handles `RiderIndex` (remove-from-Abandoned where
        // applicable, insert-into-Resident) and the phase write atomically.
        self.transition_rider(
            id,
            crate::components::rider_state::InternalRiderPhase::Resident { stop },
        )?;

        self.metrics.record_settle();
        let tag = self
            .world
            .rider(id)
            .map_or(0, crate::components::Rider::tag);
        self.events.emit(Event::RiderSettled {
            rider: id,
            stop,
            tag,
            tick: self.tick,
        });
        Ok(())
    }

    /// Remove a rider from the simulation entirely.
    ///
    /// Cleans up the population index, metric tags, and elevator cross-references
    /// (if the rider is currently aboard). Emits [`Event::RiderDespawned`].
    ///
    /// All rider removal should go through this method rather than calling
    /// `world.despawn()` directly, to keep the population index consistent.
    ///
    /// # Errors
    ///
    /// Returns [`SimError::EntityNotFound`] if `id` does not exist or is
    /// not a rider.
    pub fn despawn_rider(&mut self, id: RiderId) -> Result<(), SimError> {
        let id = id.entity();
        let rider = self.world.rider(id).ok_or(SimError::EntityNotFound(id))?;
        let tag = rider.tag();

        // Targeted index removal based on current phase (O(1) vs O(n) scan).
        if let Some(stop) = rider.current_stop {
            match rider.phase {
                RiderPhase::Waiting => self.rider_index.remove_waiting(stop, id),
                RiderPhase::Resident => self.rider_index.remove_resident(stop, id),
                RiderPhase::Abandoned => self.rider_index.remove_abandoned(stop, id),
                _ => {} // Boarding/Riding/Exiting/Walking/Arrived — not indexed
            }
        }

        if let Some(tags) = self
            .world
            .resource_mut::<crate::tagged_metrics::MetricTags>()
        {
            tags.remove_entity(id);
        }

        // Purge stale `pending_riders` entries before the entity slot
        // is reused. `world.despawn` cleans ext storage keyed on this
        // rider (e.g. `AssignedCar`) but not back-references living on
        // stop/car entities.
        self.world.scrub_rider_from_pending_calls(id);

        self.world.despawn(id);

        self.events.emit(Event::RiderDespawned {
            rider: id,
            tag,
            tick: self.tick,
        });
        Ok(())
    }

    // ── Access control ──────────────────────────────────────────────

    /// Set the allowed stops for a rider.
    ///
    /// When set, the rider will only be allowed to board elevators that
    /// can take them to a stop in the allowed set. See
    /// [`AccessControl`](crate::components::AccessControl) for details.
    ///
    /// # Errors
    ///
    /// Returns [`SimError::EntityNotFound`] if the rider does not exist.
    pub fn set_rider_access(
        &mut self,
        rider: EntityId,
        allowed_stops: HashSet<EntityId>,
    ) -> Result<(), SimError> {
        if self.world.rider(rider).is_none() {
            return Err(SimError::EntityNotFound(rider));
        }
        self.world
            .set_access_control(rider, crate::components::AccessControl::new(allowed_stops));
        Ok(())
    }

    /// Set the restricted stops for an elevator.
    ///
    /// Riders whose current destination is in this set will be rejected
    /// with [`RejectionReason::AccessDenied`](crate::error::RejectionReason::AccessDenied)
    /// during the loading phase.
    ///
    /// # Errors
    ///
    /// Returns [`SimError::EntityNotFound`] if the elevator does not exist.
    /// Returns [`SimError::NotAStop`] if an entry of `restricted_stops` is
    /// not a stop. The elevator then keeps its old set.
    pub fn set_elevator_restricted_stops(
        &mut self,
        elevator: EntityId,
        restricted_stops: HashSet<EntityId>,
    ) -> Result<(), SimError> {
        if self.world.elevator(elevator).is_none() {
            return Err(SimError::EntityNotFound(elevator));
        }
        self.require_stops(restricted_stops.iter().copied())?;
        if let Some(car) = self.world.elevator_mut(elevator) {
            car.restricted_stops = restricted_stops;
        }
        Ok(())
    }

    // ── Population queries ──────────────────────────────────────────

    /// Iterate over resident rider IDs at a stop (O(1) lookup).
    pub fn residents_at(&self, stop: EntityId) -> impl Iterator<Item = EntityId> + '_ {
        self.rider_index.residents_at(stop).iter().copied()
    }

    /// Count of residents at a stop (O(1)).
    #[must_use]
    pub fn resident_count_at(&self, stop: EntityId) -> usize {
        self.rider_index.resident_count_at(stop)
    }

    /// Iterate over waiting rider IDs at a stop (O(1) lookup).
    pub fn waiting_at(&self, stop: EntityId) -> impl Iterator<Item = EntityId> + '_ {
        self.rider_index.waiting_at(stop).iter().copied()
    }

    /// Count of waiting riders at a stop (O(1)).
    #[must_use]
    pub fn waiting_count_at(&self, stop: EntityId) -> usize {
        self.rider_index.waiting_count_at(stop)
    }

    /// Partition waiting riders at `stop` by their route direction.
    ///
    /// Returns `(up, down)` where `up` counts riders whose current route
    /// destination lies above `stop` (they want to go up) and `down` counts
    /// riders whose destination lies below. Riders without a [`Route`] or
    /// whose current leg has no destination are excluded from both counts —
    /// they have no intrinsic direction. The sum `up + down` may therefore
    /// be less than [`waiting_count_at`](Self::waiting_count_at).
    ///
    /// Runs in `O(waiting riders at stop)`. Designed for per-frame rendering
    /// code that wants to show up/down queues separately; dispatch strategies
    /// should read [`HallCall`](crate::components::HallCall)s instead.
    #[must_use]
    pub fn waiting_direction_counts_at(&self, stop: EntityId) -> (usize, usize) {
        let Some(origin_pos) = self.world.stop(stop).map(crate::components::Stop::position) else {
            return (0, 0);
        };
        let mut up = 0usize;
        let mut down = 0usize;
        for rider in self.rider_index.waiting_at(stop) {
            let Some(route) = self.world.route(*rider) else {
                continue;
            };
            let Some(dest_entity) = route.current_destination() else {
                continue;
            };
            let Some(dest_pos) = self
                .world
                .stop(dest_entity)
                .map(crate::components::Stop::position)
            else {
                continue;
            };
            match CallDirection::between(origin_pos, dest_pos) {
                Some(CallDirection::Up) => up += 1,
                Some(CallDirection::Down) => down += 1,
                None => {}
            }
        }
        (up, down)
    }

    /// Partition waiting riders at `stop` by the line that will serve
    /// their current route leg. Each entry is `(line_entity, count)`.
    ///
    /// Attribution rules:
    /// - `TransportMode::Line(l)` riders are attributed to `l` exactly.
    /// - `TransportMode::Group(g)` riders are attributed to the first
    ///   line in group `g` whose `serves` list contains `stop`. Groups
    ///   with a single line (the common case) attribute unambiguously.
    /// - `TransportMode::Walk` riders and route-less / same-position
    ///   riders are excluded — they have no intrinsic line to summon.
    ///
    /// Runs in `O(waiting riders at stop · lines in their group)`.
    /// Intended for per-frame rendering code that needs to split the
    /// waiting queue across multi-line stops (e.g. a sky-lobby shared
    /// by low-bank, express, and service lines).
    #[must_use]
    pub fn waiting_counts_by_line_at(&self, stop: EntityId) -> Vec<(EntityId, u32)> {
        use std::collections::BTreeMap;
        let mut by_line: BTreeMap<EntityId, u32> = BTreeMap::new();
        for &rider in self.rider_index.waiting_at(stop) {
            let Some(line) = self.resolve_line_for_waiting(rider, stop) else {
                continue;
            };
            *by_line.entry(line).or_insert(0) += 1;
        }
        by_line.into_iter().collect()
    }

    /// Resolve the line entity that should "claim" `rider` for their
    /// current leg starting at `stop`. Used by
    /// [`waiting_counts_by_line_at`](Self::waiting_counts_by_line_at).
    fn resolve_line_for_waiting(&self, rider: EntityId, stop: EntityId) -> Option<EntityId> {
        let leg = self.world.route(rider).and_then(Route::current)?;
        match leg.via {
            TransportMode::Line(l) => Some(l),
            TransportMode::Group(g) => self.groups.iter().find(|gr| gr.id() == g).and_then(|gr| {
                gr.lines()
                    .iter()
                    .find(|li| li.serves().contains(&stop))
                    .map(crate::dispatch::LineInfo::entity)
            }),
            TransportMode::Walk => None,
        }
    }

    /// Iterate over abandoned rider IDs at a stop (O(1) lookup).
    pub fn abandoned_at(&self, stop: EntityId) -> impl Iterator<Item = EntityId> + '_ {
        self.rider_index.abandoned_at(stop).iter().copied()
    }

    /// Count of abandoned riders at a stop (O(1)).
    #[must_use]
    pub fn abandoned_count_at(&self, stop: EntityId) -> usize {
        self.rider_index.abandoned_count_at(stop)
    }

    /// Get the rider entities currently aboard an elevator.
    ///
    /// Returns an empty slice if the elevator does not exist.
    #[must_use]
    pub fn riders_on(&self, elevator: ElevatorId) -> &[EntityId] {
        self.world
            .elevator(elevator.entity())
            .map_or(&[], |car| car.riders())
    }

    /// Get the number of riders aboard an elevator.
    ///
    /// Returns 0 if the elevator does not exist.
    #[must_use]
    pub fn occupancy(&self, elevator: ElevatorId) -> usize {
        self.world
            .elevator(elevator.entity())
            .map_or(0, |car| car.riders().len())
    }

    // ── Entity lifecycle ────────────────────────────────────────────

    /// Disable an entity. Disabled entities are skipped by all systems.
    ///
    /// If the entity is an elevator in motion, it is reset to `Idle` with
    /// zero velocity to prevent stale target references on re-enable. Its
    /// riders wait at the nearest enabled stop of its line, and their routes
    /// start there. A rider whose destination is that stop arrives.
    ///
    /// If the entity is a stop, any `Resident` riders parked there are
    /// transitioned to `Abandoned` and appropriate events are emitted. A car
    /// with open doors at the stop completes its door cycle before it moves.
    ///
    /// Emits `EntityDisabled`. Returns `Err` if the entity does not exist.
    ///
    /// # Errors
    ///
    /// Returns [`SimError::EntityNotFound`] if `id` does not refer to a
    /// living entity.
    pub fn disable(&mut self, id: EntityId) -> Result<(), SimError> {
        if !self.world.is_alive(id) {
            return Err(SimError::EntityNotFound(id));
        }
        // If this is an elevator, eject all riders and reset state.
        if let Some(car) = self.world.elevator(id) {
            let rider_ids = car.riders.clone();
            let pos = self.world.position(id).map_or(0.0, |p| p.value);
            let nearest_stop = self.ejection_stop(id, pos);

            // Drop any sticky DCS assignments pointing at this car so
            // routed riders are not stranded behind a dead reference.
            crate::dispatch::destination::clear_assignments_to(&mut self.world, id);
            // Same for hall-call assignments — pre-fix, a pinned hall
            // call to the disabled car was permanently stranded because
            // dispatch kept committing the disabled car as the assignee
            // and other cars couldn't take the call. (#292) Now that
            // assignments are per-line, drop only the line entries that
            // reference the disabled car; other lines at the same stop
            // keep their cars. The pin is lifted only when *every*
            // remaining entry has been cleared, since a pin protects the
            // whole call, not a single line's assignment.
            for hc in self.world.iter_hall_calls_mut() {
                hc.assigned_cars_by_line.retain(|_, car| *car != id);
                if hc.assigned_cars_by_line.is_empty() {
                    hc.pinned = false;
                }
            }

            for rid in &rider_ids {
                let tag = self
                    .world
                    .rider(*rid)
                    .map_or(0, crate::components::Rider::tag);
                // No stop to eject toward (zero-stop simulations) — leave
                // the rider in their current phase rather than producing a
                // ghost (Waiting with no current_stop). The elevator's
                // `riders.clear()` below detaches them from the cab.
                let Some(stop) = nearest_stop else { continue };
                let destination = self.world.route(*rid).and_then(Route::final_destination);
                if destination == Some(stop) {
                    self.arrive_from_disabled_car(*rid, id, stop)?;
                    continue;
                }
                // Gateway routes the Riding/Boarding/Exiting -> Waiting rescue
                // and updates `RiderIndex` atomically. board_tick is cleared
                // because the new state is non-aboard.
                self.transition_rider(
                    *rid,
                    crate::components::rider_state::InternalRiderPhase::Waiting { stop },
                )?;
                self.events.emit(Event::RiderEjected {
                    rider: *rid,
                    elevator: id,
                    stop,
                    tag,
                    tick: self.tick,
                });
                self.restart_route_at(*rid, stop);
            }

            let had_load = self
                .world
                .elevator(id)
                .is_some_and(|c| c.current_load.value() > 0.0);
            let capacity = self.world.elevator(id).map(|c| c.weight_capacity.value());
            if let Some(car) = self.world.elevator_mut(id) {
                car.riders.clear();
                car.current_load = crate::components::Weight::ZERO;
                car.phase = ElevatorPhase::Idle;
                car.target_stop = None;
                car.repositioning = false;
            }
            // Wipe any pressed floor buttons. On re-enable they'd
            // otherwise resurface as active demand with stale press
            // ticks, and dispatch would plan against a rider set that
            // no longer exists.
            if let Some(calls) = self.world.car_calls_mut(id) {
                calls.clear();
            }
            // Tell the group's dispatcher the car left. SCAN/LOOK
            // keep per-car direction state across ticks; without this
            // a disabled-then-enabled car would re-enter service with
            // whatever sweep direction it had before, potentially
            // colliding with the new sweep state. Mirrors the
            // `remove_elevator` / `reassign_elevator_to_line` paths in
            // `topology.rs`, which already do this.
            let group_id = self
                .groups
                .iter()
                .find(|g| g.elevator_entities().contains(&id))
                .map(ElevatorGroup::id);
            if let Some(gid) = group_id
                && let Some(dispatcher) = self.dispatcher_set.strategies_mut().get_mut(&gid)
            {
                dispatcher.notify_removed(id);
            }
            if had_load && let Some(cap) = capacity {
                self.events.emit(Event::CapacityChanged {
                    elevator: id,
                    current_load: ordered_float::OrderedFloat(0.0),
                    capacity: ordered_float::OrderedFloat(cap),
                    tick: self.tick,
                });
            }
        }
        if let Some(vel) = self.world.velocity_mut(id) {
            vel.value = 0.0;
        }

        // If this is a stop, scrub it from elevator targets/queues,
        // abandon resident riders, and invalidate routes.
        if self.world.stop(id).is_some() {
            self.disable_stop_inner(id, false);
        }

        self.world.disable(id);
        self.events.emit(Event::EntityDisabled {
            entity: id,
            tick: self.tick,
        });
        Ok(())
    }

    /// Stop-specific disable work shared by [`Self::disable`] and
    /// [`Self::remove_stop`]. `removed` flips the route-invalidation
    /// reason to [`RouteInvalidReason::StopRemoved`](crate::events::RouteInvalidReason::StopRemoved).
    pub(super) fn disable_stop_inner(&mut self, id: EntityId, removed: bool) {
        self.scrub_stop_from_elevators(id, removed);
        let resident_ids: Vec<EntityId> =
            self.rider_index.residents_at(id).iter().copied().collect();
        for rid in resident_ids {
            let tag = self
                .world
                .rider(rid)
                .map_or(0, crate::components::Rider::tag);
            // Gateway moves Resident -> Abandoned at the same stop and
            // re-buckets the index entry (residents -> abandoned). We
            // ignore the result: a transition error here would only fire
            // on bookkeeping divergence we'd otherwise want to surface
            // upstream, and `disable_stop_inner` has no return type.
            let _ = self.transition_rider(
                rid,
                crate::components::rider_state::InternalRiderPhase::Abandoned { stop: id },
            );
            // The trip of a resident ended before, and the metrics counted
            // its result then.
            self.events.emit_uncounted(Event::RiderAbandoned {
                rider: rid,
                stop: id,
                tag,
                tick: self.tick,
            });
        }
        self.invalidate_routes_for_stop(id, removed);
    }

    /// Re-enable a disabled entity.
    ///
    /// An elevator that was disabled with open doors completes its door
    /// cycle before it moves.
    ///
    /// Emits `EntityEnabled`. Returns `Err` if the entity does not exist.
    ///
    /// # Errors
    ///
    /// Returns [`SimError::EntityNotFound`] if `id` does not refer to a
    /// living entity.
    pub fn enable(&mut self, id: EntityId) -> Result<(), SimError> {
        if !self.world.is_alive(id) {
            return Err(SimError::EntityNotFound(id));
        }
        let was_disabled = self.world.is_disabled(id);
        self.world.enable(id);
        self.events.emit(Event::EntityEnabled {
            entity: id,
            tick: self.tick,
        });
        if was_disabled {
            self.resume_door_cycle(id);
        }
        Ok(())
    }

    /// Continue the door cycle that [`Self::disable`] stopped, at the stop
    /// where the car stands. No-op for other entities.
    ///
    /// A car with closed doors has no trip after `disable`, so this changes
    /// nothing. A host can also disable a car through
    /// [`World::disable`](crate::world::World::disable), which keeps the
    /// trip. This function then ends that trip.
    fn resume_door_cycle(&mut self, id: EntityId) {
        let pos = self.world.position(id).map_or(0.0, |p| p.value);
        let serves = crate::dispatch::elevator_line_serves(&self.world, &self.groups, id);
        let stop = serves.map_or_else(
            || self.world.find_stop_at_position(pos),
            |s| self.world.find_stop_at_position_in(pos, s),
        );
        if let Some(car) = self.world.elevator_mut(id) {
            car.end_trip(stop);
        }
    }

    /// Invalidate routes for all riders who must still go to a disabled stop.
    ///
    /// A Waiting rider at a removed stop is abandoned, because no car can
    /// come there. At a disabled stop, the rider keeps their route.
    ///
    /// Reroutes Waiting and in-car riders to the nearest enabled
    /// alternative stop that they reach without a transfer: on a line of
    /// their group, or on the line of their car. If no alternative exists, a
    /// Waiting rider is abandoned in place; an in-car rider is ejected at
    /// the car's nearest enabled stop (mirrors elevator-disable behavior
    /// at `lifecycle.rs:583-598`).
    ///
    /// `removed` distinguishes a permanent removal (`StopRemoved`) from a
    /// transient disable (`StopDisabled`) for emitted events.
    fn invalidate_routes_for_stop(&mut self, disabled_stop: EntityId, removed: bool) {
        use crate::events::RouteInvalidReason;

        let reroute_reason = if removed {
            RouteInvalidReason::StopRemoved
        } else {
            RouteInvalidReason::StopDisabled
        };

        for rid in self.world.rider_ids() {
            self.invalidate_route_for_rider(rid, disabled_stop, reroute_reason);
        }
    }

    /// Per-rider invalidation: reroute, eject, or abandon depending on
    /// the rider's phase and the availability of alternatives.
    fn invalidate_route_for_rider(
        &mut self,
        rid: EntityId,
        disabled_stop: EntityId,
        reroute_reason: crate::events::RouteInvalidReason,
    ) {
        let Some(phase) = self.world.rider(rid).map(|r| r.phase) else {
            return;
        };
        let is_waiting = phase == RiderPhase::Waiting;
        let aboard_car = match phase {
            RiderPhase::Waiting => None,
            RiderPhase::Boarding(c) | RiderPhase::Riding(c) => Some(c),
            RiderPhase::Exiting(_) => {
                self.invalidate_route_for_exiting_rider(rid, disabled_stop, reroute_reason);
                return;
            }
            _ => return,
        };

        let rider_current_stop = self.world.rider(rid).and_then(|r| r.current_stop);
        if is_waiting
            && rider_current_stop == Some(disabled_stop)
            && reroute_reason == crate::events::RouteInvalidReason::StopRemoved
        {
            self.abandon_waiting_rider(rid, disabled_stop, rider_current_stop, reroute_reason);
            return;
        }

        // The rider is already at the origin of the current leg, or left it.
        let references_stop = self.world.route(rid).is_some_and(|route| {
            let mut legs = route.legs.iter().skip(route.current_leg);
            legs.next().is_some_and(|leg| leg.to == disabled_stop)
                || legs.any(|leg| leg.to == disabled_stop || leg.from == disabled_stop)
        });
        if !references_stop {
            return;
        }

        let group = self.group_from_route(self.world.route(rid));
        let car_line = aboard_car
            .and_then(|c| self.world.elevator(c))
            .map(|c| c.line);
        let alternative =
            self.nearest_alternative(disabled_stop, rider_current_stop, group, car_line);

        if let Some(alt_stop) = alternative {
            self.reroute_to_alternative(rid, disabled_stop, alt_stop, aboard_car, reroute_reason);
        } else if let Some(car_eid) = aboard_car {
            self.eject_or_abandon_in_car_rider(rid, car_eid, disabled_stop, reroute_reason);
        } else {
            self.abandon_waiting_rider(rid, disabled_stop, rider_current_stop, reroute_reason);
        }
    }

    /// The enabled stop nearest to `disabled_stop` that a rider reaches
    /// without a transfer: on `car_line`, or on a line of `group` that serves
    /// `from`.
    fn nearest_alternative(
        &self,
        disabled_stop: EntityId,
        from: Option<EntityId>,
        group: GroupId,
        car_line: Option<EntityId>,
    ) -> Option<EntityId> {
        let disabled_stop_pos = self.world.stop(disabled_stop).map_or(0.0, |s| s.position);
        let is_usable = |g: &ElevatorGroup, line: &LineInfo| match (car_line, from) {
            (Some(own), _) => line.entity() == own,
            (None, Some(stop)) => g.id() == group && line.serves().contains(&stop),
            (None, None) => false,
        };
        self.groups
            .iter()
            .flat_map(|g| g.lines().iter().filter(move |line| is_usable(g, line)))
            .flat_map(|line| line.serves().iter().copied())
            .filter(|&s| s != disabled_stop && Some(s) != from && !self.world.is_disabled(s))
            .filter_map(|s| {
                self.world
                    .stop(s)
                    .map(|stop| (s, (stop.position - disabled_stop_pos).abs()))
            })
            .min_by(|a, b| a.1.total_cmp(&b.1).then_with(|| a.0.cmp(&b.0)))
            .map(|(s, _)| s)
    }

    /// Per-rider invalidation for a rider who left the car. The current leg
    /// is complete, so only the legs after it are important. The complete leg
    /// stays in the route, because the next tick advances the route.
    fn invalidate_route_for_exiting_rider(
        &mut self,
        rid: EntityId,
        disabled_stop: EntityId,
        reroute_reason: crate::events::RouteInvalidReason,
    ) {
        let Some(mut route) = self.world.route(rid).cloned() else {
            return;
        };
        let Some(stop) = self.world.rider(rid).and_then(|r| r.current_stop) else {
            return;
        };
        let after = route.current_leg + 1;
        let next_ride =
            (after..route.legs.len()).find(|&i| route.legs[i].via != TransportMode::Walk);
        let next = next_ride.unwrap_or(after);
        // Without a ride, only the end of the last walk is important.
        let first_checked =
            next_ride.unwrap_or_else(|| after.max(route.legs.len().saturating_sub(1)));
        let Some((leg, later)) = route.legs.get(first_checked..).and_then(<[_]>::split_first)
        else {
            return;
        };
        let from = next_ride.map_or(stop, |_| leg.from);
        let no_car_comes = next_ride.is_some()
            && from == disabled_stop
            && reroute_reason == crate::events::RouteInvalidReason::StopRemoved;
        let references_stop = leg.to == disabled_stop
            || later
                .iter()
                .any(|leg| leg.to == disabled_stop || leg.from == disabled_stop);
        if !no_car_comes && !references_stop {
            return;
        }

        let group = self
            .first_group(route.legs[next..].iter())
            .unwrap_or_else(|| self.group_from_route(Some(&route)));
        let alternative = if no_car_comes {
            None
        } else {
            self.nearest_alternative(disabled_stop, Some(from), group, None)
        };
        let Some(alt_stop) = alternative else {
            self.abandon_waiting_rider(rid, disabled_stop, Some(stop), reroute_reason);
            return;
        };
        let tag = self
            .world
            .rider(rid)
            .map_or(0, crate::components::Rider::tag);
        route.legs.truncate(next);
        route.legs.extend(Route::direct(from, alt_stop, group).legs);
        self.world.set_route(rid, route);
        self.events.emit(Event::RouteInvalidated {
            rider: rid,
            affected_stop: disabled_stop,
            reason: reroute_reason,
            tag,
            tick: self.tick,
        });
    }

    /// Rewrite the rider's route to point at `alt_stop` and (if aboard a
    /// car) re-prime the car's `target_stop` so it resumes movement.
    fn reroute_to_alternative(
        &mut self,
        rid: EntityId,
        disabled_stop: EntityId,
        alt_stop: EntityId,
        aboard_car: Option<EntityId>,
        reroute_reason: crate::events::RouteInvalidReason,
    ) {
        let rider_current_stop = self.world.rider(rid).and_then(|r| r.current_stop);
        let origin = rider_current_stop.unwrap_or(alt_stop);
        let group = self.group_from_route(self.world.route(rid));
        let route = Route::direct(origin, alt_stop, group);
        let tag = self
            .world
            .rider(rid)
            .map_or(0, crate::components::Rider::tag);
        self.events.emit(Event::RouteInvalidated {
            rider: rid,
            affected_stop: disabled_stop,
            reason: reroute_reason,
            tag,
            tick: self.tick,
        });
        let Some(car_eid) = aboard_car else {
            self.replace_waiting_route(rid, origin, route);
            return;
        };
        self.world.set_route(rid, route);
        // For in-car riders, the car's target_stop was just nulled by
        // `scrub_stop_from_elevators`. Re-point it at the new destination
        // so the car resumes movement on the next tick; dispatch picks
        // it up via `riding_to_stop` regardless, but setting target_stop
        // avoids one tick of idle drift. Phase is left untouched — a
        // car mid-travel keeps `MovingToStop` and decelerates naturally.
        // During a door cycle, `target_stop` is the stop of that cycle.
        if let Some(car) = self.world.elevator_mut(car_eid)
            && car.target_stop.is_none()
            && car.door.is_closed()
        {
            car.target_stop = Some(alt_stop);
        }
    }

    /// Handle an in-car rider when no alternative destination exists:
    /// eject at the car's nearest enabled stop, or abandon if no stops
    /// remain anywhere. The reroute reason is forwarded so consumers
    /// can distinguish a permanent removal from a transient disable.
    fn eject_or_abandon_in_car_rider(
        &mut self,
        rid: EntityId,
        car_eid: EntityId,
        disabled_stop: EntityId,
        reroute_reason: crate::events::RouteInvalidReason,
    ) {
        let car_pos = self.world.position(car_eid).map_or(0.0, |p| p.value);
        let eject_stop = self
            .world
            .iter_stops()
            .filter(|(eid, _)| *eid != disabled_stop && !self.world.is_disabled(*eid))
            .map(|(eid, stop)| (eid, (stop.position - car_pos).abs()))
            .min_by(|a, b| a.1.total_cmp(&b.1).then_with(|| a.0.cmp(&b.0)))
            .map(|(eid, _)| eid);

        let tag = self
            .world
            .rider(rid)
            .map_or(0, crate::components::Rider::tag);
        self.events.emit(Event::RouteInvalidated {
            rider: rid,
            affected_stop: disabled_stop,
            reason: reroute_reason,
            tag,
            tick: self.tick,
        });

        let rider_weight = self
            .world
            .rider(rid)
            .map_or(crate::components::Weight::ZERO, |r| r.weight);

        if let Some(stop) = eject_stop {
            // Gateway routes the Riding -> Waiting rescue: phase, current_stop,
            // board_tick, and the rider_index waiting bucket are updated atomically.
            let _ = self.transition_rider(
                rid,
                crate::components::rider_state::InternalRiderPhase::Waiting { stop },
            );
            if let Some(car) = self.world.elevator_mut(car_eid) {
                car.remove_rider(rid, rider_weight);
            }
            // Replace the now-stale Route (still references the removed
            // stop) with a self-loop at the eject stop. Dispatch sees a
            // rider whose destination is its current location and
            // ignores them; consumers observe `RiderEjected` and
            // decide what to do next (game-side respawn, refund, etc.).
            let group = self.group_from_route(self.world.route(rid));
            self.world.set_route(rid, Route::direct(stop, stop, group));
            self.emit_capacity_changed(car_eid);
            self.events.emit(Event::RiderEjected {
                rider: rid,
                elevator: car_eid,
                stop,
                tag,
                tick: self.tick,
            });
        } else {
            // Gateway routes the Riding -> Abandoned rescue, using the
            // disabled stop as the abandonment anchor. Pre-refactor this
            // path left current_stop=None — a "ghost" rider absent from
            // every population query. The gateway forces an at-stop home.
            let _ = self.transition_rider(
                rid,
                crate::components::rider_state::InternalRiderPhase::Abandoned {
                    stop: disabled_stop,
                },
            );
            if let Some(car) = self.world.elevator_mut(car_eid) {
                car.remove_rider(rid, rider_weight);
            }
            self.world.scrub_rider_from_pending_calls(rid);
            self.emit_capacity_changed(car_eid);
            self.events.emit(Event::RiderAbandoned {
                rider: rid,
                stop: disabled_stop,
                tag,
                tick: self.tick,
            });
        }
    }

    /// Emit a `CapacityChanged` event reflecting the car's current load
    /// after a passenger removal. Mirrors the pattern at
    /// `loading.rs:364-371`.
    fn emit_capacity_changed(&mut self, car_eid: EntityId) {
        use ordered_float::OrderedFloat;
        if let Some(car) = self.world.elevator(car_eid) {
            self.events.emit(Event::CapacityChanged {
                elevator: car_eid,
                current_load: OrderedFloat(car.current_load.value()),
                capacity: OrderedFloat(car.weight_capacity.value()),
                tick: self.tick,
            });
        }
    }

    /// Abandon a Waiting rider in place when no alternative stop exists
    /// in their group, or when their own stop is removed. The reroute reason
    /// is forwarded so consumers can distinguish a permanent removal
    /// (`StopRemoved`) from a transient disable (`StopDisabled`); the
    /// supplementary "no alternative was found" signal is implicit in the
    /// `RiderAbandoned` event that fires alongside this one.
    fn abandon_waiting_rider(
        &mut self,
        rid: EntityId,
        disabled_stop: EntityId,
        rider_current_stop: Option<EntityId>,
        reroute_reason: crate::events::RouteInvalidReason,
    ) {
        let abandon_stop = rider_current_stop.unwrap_or(disabled_stop);
        let tag = self
            .world
            .rider(rid)
            .map_or(0, crate::components::Rider::tag);
        self.events.emit(Event::RouteInvalidated {
            rider: rid,
            affected_stop: disabled_stop,
            reason: reroute_reason,
            tag,
            tick: self.tick,
        });
        // Gateway routes Waiting -> Abandoned: re-buckets the index entry
        // (waiting -> abandoned) and updates phase/current_stop. Same
        // stale-ID hazard as the other three abandonment sites — scrub
        // hall/car-call pending lists alongside.
        let _ = self.transition_rider(
            rid,
            crate::components::rider_state::InternalRiderPhase::Abandoned { stop: abandon_stop },
        );
        self.world.scrub_rider_from_pending_calls(rid);
        self.events.emit(Event::RiderAbandoned {
            rider: rid,
            stop: abandon_stop,
            tag,
            tick: self.tick,
        });
    }

    /// Remove a disabled stop from all elevator targets and queues. A car
    /// with open doors at the stop keeps it as the stop of its door cycle,
    /// unless the stop is `removed`.
    fn scrub_stop_from_elevators(&mut self, stop: EntityId, removed: bool) {
        let elevator_ids: Vec<EntityId> =
            self.world.iter_elevators().map(|(eid, _, _)| eid).collect();
        for eid in elevator_ids {
            if let Some(car) = self.world.elevator_mut(eid)
                && car.target_stop == Some(stop)
            {
                car.end_trip((!removed).then_some(stop));
                // The operator gives the velocity of a car in Manual mode.
                let is_manual = self
                    .world
                    .service_mode(eid)
                    .is_some_and(|m| *m == crate::components::ServiceMode::Manual);
                if !is_manual && let Some(velocity) = self.world.velocity_mut(eid) {
                    velocity.value = 0.0;
                }
            }
            if let Some(q) = self.world.destination_queue_mut(eid) {
                q.retain(|s| s != stop);
            }
        }
    }

    /// Check if an entity is disabled.
    #[must_use]
    pub fn is_disabled(&self, id: EntityId) -> bool {
        self.world.is_disabled(id)
    }

    // ── Entity type queries ─────────────────────────────────────────

    /// Check if an entity is an elevator.
    ///
    /// ```
    /// use elevator_core::prelude::*;
    ///
    /// let sim = SimulationBuilder::demo().build().unwrap();
    /// let stop = sim.stop_entity(StopId(0)).unwrap();
    /// assert!(!sim.is_elevator(stop));
    /// assert!(sim.is_stop(stop));
    /// ```
    #[must_use]
    pub fn is_elevator(&self, id: EntityId) -> bool {
        self.world.elevator(id).is_some()
    }

    /// Check if an entity is a rider.
    #[must_use]
    pub fn is_rider(&self, id: EntityId) -> bool {
        self.world.rider(id).is_some()
    }

    /// Check if an entity is a stop.
    #[must_use]
    pub fn is_stop(&self, id: EntityId) -> bool {
        self.world.stop(id).is_some()
    }

    /// Verified [`ElevatorId`] constructor for host code holding a raw
    /// [`EntityId`] (FFI marshalling, wasm boundary, etc).
    ///
    /// Returns `Some` only if `id` is alive and has an elevator
    /// component. Hosts that previously used `ElevatorId::from(id)` —
    /// which silently produced wrong-kind IDs — should switch here:
    /// the runtime kind check catches the bug at the boundary instead
    /// of letting a `RiderId`-shaped value flow into elevator-only
    /// accessors and surface as `None`/`0` deeper in.
    ///
    /// Internal core code that already holds a confirmed-kind id
    /// (snapshot deserialization, lifecycle helpers, defense-in-depth
    /// tests) uses [`ElevatorId::wrap_unchecked`] instead.
    #[must_use]
    pub fn elevator_id(&self, id: EntityId) -> Option<ElevatorId> {
        if self.world.elevator(id).is_some() {
            Some(ElevatorId::wrap_unchecked(id))
        } else {
            None
        }
    }

    /// Verified [`RiderId`] constructor for host code holding a raw
    /// [`EntityId`]. Mirror of [`Simulation::elevator_id`]; same
    /// rationale.
    #[must_use]
    pub fn rider_id(&self, id: EntityId) -> Option<RiderId> {
        if self.world.rider(id).is_some() {
            Some(RiderId::wrap_unchecked(id))
        } else {
            None
        }
    }

    // ── Aggregate queries ───────────────────────────────────────────

    /// Count of elevators currently in the [`Idle`](ElevatorPhase::Idle) phase.
    ///
    /// Excludes disabled elevators (whose phase is reset to `Idle` on disable).
    ///
    /// ```
    /// use elevator_core::prelude::*;
    ///
    /// let sim = SimulationBuilder::demo().build().unwrap();
    /// assert_eq!(sim.idle_elevator_count(), 1);
    /// ```
    #[must_use]
    pub fn idle_elevator_count(&self) -> usize {
        self.world.iter_idle_elevators().count()
    }

    /// Current total weight aboard an elevator, or `None` if the entity is
    /// not an elevator.
    ///
    /// ```
    /// use elevator_core::prelude::*;
    ///
    /// let sim = SimulationBuilder::demo().build().unwrap();
    /// let stop = sim.stop_entity(StopId(0)).unwrap();
    /// assert_eq!(sim.elevator_load(ElevatorId::from(stop)), None); // not an elevator
    /// ```
    #[must_use]
    pub fn elevator_load(&self, id: ElevatorId) -> Option<f64> {
        let id = id.entity();
        self.world.elevator(id).map(|e| e.current_load.value())
    }

    /// Whether the elevator's up-direction indicator lamp is lit.
    ///
    /// Returns `None` if the elevator does not exist. See
    /// [`Elevator::going_up`] for semantics.
    #[must_use]
    pub fn elevator_going_up(&self, id: ElevatorId) -> Option<bool> {
        self.world.elevator(id.entity()).map(Elevator::going_up)
    }

    /// Whether the elevator's down-direction indicator lamp is lit.
    ///
    /// Returns `None` if the elevator does not exist. See
    /// [`Elevator::going_down`] for semantics.
    #[must_use]
    pub fn elevator_going_down(&self, id: ElevatorId) -> Option<bool> {
        self.world.elevator(id.entity()).map(Elevator::going_down)
    }

    /// Direction the elevator is currently signalling, derived from the
    /// indicator-lamp pair. Returns `None` if the elevator does not exist.
    #[must_use]
    pub fn elevator_direction(&self, id: ElevatorId) -> Option<crate::components::Direction> {
        self.world.elevator(id.entity()).map(Elevator::direction)
    }

    /// Count of rounded-floor transitions for an elevator (passing-floor
    /// crossings plus arrivals). Returns `None` if the elevator does not
    /// exist.
    #[must_use]
    pub fn elevator_move_count(&self, id: ElevatorId) -> Option<u64> {
        self.world.elevator(id.entity()).map(Elevator::move_count)
    }

    /// Distance the elevator would travel while braking to a stop from its
    /// current velocity, at its configured deceleration rate.
    ///
    /// Uses the standard `v² / (2·a)` kinematic formula. A stationary
    /// elevator returns `Some(0.0)`. Returns `None` if the elevator does
    /// not exist or lacks a velocity component.
    ///
    /// Useful for writing opportunistic dispatch strategies (e.g. "stop at
    /// this floor if we can brake in time") without duplicating the physics
    /// computation.
    #[must_use]
    pub fn braking_distance(&self, id: ElevatorId) -> Option<f64> {
        let car = self.world.elevator(id.entity())?;
        let vel = self.world.velocity(id.entity())?.value;
        Some(crate::movement::braking_distance(
            vel,
            car.deceleration.value(),
        ))
    }

    /// The position where the elevator would come to rest if it began braking
    /// this instant. Current position plus a signed braking distance in the
    /// direction of travel.
    ///
    /// Returns `None` if the elevator does not exist or lacks the required
    /// components.
    #[must_use]
    pub fn future_stop_position(&self, id: ElevatorId) -> Option<f64> {
        let pos = self.world.position(id.entity())?.value;
        let vel = self.world.velocity(id.entity())?.value;
        let car = self.world.elevator(id.entity())?;
        let dist = crate::movement::braking_distance(vel, car.deceleration.value());
        Some(crate::fp::fma(vel.signum(), dist, pos))
    }

    /// Count of elevators currently in the given phase.
    ///
    /// Excludes disabled elevators (whose phase is reset to `Idle` on disable).
    ///
    /// ```
    /// use elevator_core::prelude::*;
    ///
    /// let sim = SimulationBuilder::demo().build().unwrap();
    /// assert_eq!(sim.elevators_in_phase(ElevatorPhase::Idle), 1);
    /// assert_eq!(sim.elevators_in_phase(ElevatorPhase::Loading), 0);
    /// ```
    #[must_use]
    pub fn elevators_in_phase(&self, phase: ElevatorPhase) -> usize {
        self.world
            .iter_elevators()
            .filter(|(id, _, e)| e.phase() == phase && !self.world.is_disabled(*id))
            .count()
    }

    // ── Service mode ────────────────────────────────────────────────

    /// Set the service mode for an elevator.
    ///
    /// Emits [`Event::ServiceModeChanged`] if the mode actually changes.
    ///
    /// # Errors
    ///
    /// - Returns [`SimError::EntityNotFound`] if the elevator does not exist.
    /// - Returns [`SimError::InvalidConfig`] when transitioning a car
    ///   on a [`LineKind::Loop`](crate::components::LineKind::Loop) into
    ///   [`ServiceMode::OutOfService`](crate::components::ServiceMode::OutOfService)
    ///   if the line has any other car. A stopped car blocks every
    ///   follower around the loop indefinitely; v1 ships without the
    ///   pull-out-of-loop op that would handle this gracefully, so we
    ///   reject loudly. Single-car loops, or removing the only remaining
    ///   car, are still allowed.
    pub fn set_service_mode(
        &mut self,
        elevator: EntityId,
        mode: crate::components::ServiceMode,
    ) -> Result<(), SimError> {
        if self.world.elevator(elevator).is_none() {
            return Err(SimError::EntityNotFound(elevator));
        }
        let old = self
            .world
            .service_mode(elevator)
            .copied()
            .unwrap_or_default();
        if old == mode {
            return Ok(());
        }

        // Loop guard: OutOfService on a Loop car with followers blocks
        // the loop. See the doc-comment above for the v1 limitation.
        #[cfg(feature = "loop_lines")]
        if mode == crate::components::ServiceMode::OutOfService {
            let line = self
                .world
                .elevator(elevator)
                .map(|car| car.line)
                .unwrap_or_default();
            if self
                .world
                .line(line)
                .is_some_and(crate::components::Line::is_loop)
            {
                let other_count = self
                    .world
                    .iter_elevators()
                    .filter(|(eid, _, car)| car.line == line && *eid != elevator)
                    .count();
                if other_count > 0 {
                    return Err(SimError::InvalidConfig {
                        field: "service_mode",
                        reason: format!(
                            "cannot set OutOfService on a Loop car with {other_count} \
                             follower(s); pull-out-of-loop is not supported in v1",
                        ),
                    });
                }
            }
        }
        // Leaving Manual: clear the pending velocity command and zero
        // the velocity component. Otherwise a car moving at transition
        // time is stranded — the Normal movement system only runs for
        // MovingToStop/Repositioning phases, so velocity would linger
        // forever without producing any position change.
        if old == crate::components::ServiceMode::Manual {
            if let Some(car) = self.world.elevator_mut(elevator) {
                car.manual_target_velocity = None;
                car.door_command_queue.clear();
            }
            if let Some(v) = self.world.velocity_mut(elevator) {
                v.value = 0.0;
            }
        }
        self.world.set_service_mode(elevator, mode);
        self.events.emit(Event::ServiceModeChanged {
            elevator,
            from: old,
            to: mode,
            tick: self.tick,
        });
        Ok(())
    }

    /// Get the current service mode for an elevator.
    #[must_use]
    pub fn service_mode(&self, elevator: ElevatorId) -> crate::components::ServiceMode {
        self.world
            .service_mode(elevator.entity())
            .copied()
            .unwrap_or_default()
    }
}
