//! Phase 2: assign idle/stopped elevators to stops via the dispatch strategy.

use crate::components::{DestinationQueue, ElevatorPhase, Route};
use crate::dispatch::{
    self, DispatchDecision, DispatchManifest, DispatchScratch, DispatchStrategy, ElevatorGroup,
    RiderInfo,
};
use crate::entity::EntityId;
use crate::events::{Event, EventBus};
use crate::ids::GroupId;
use crate::rider_index::RiderIndex;
use crate::world::World;

use std::collections::BTreeMap;

use super::PhaseContext;

/// Assign idle/stopped elevators to stops via the dispatch strategy.
#[allow(clippy::too_many_lines)]
pub fn run(
    world: &mut World,
    events: &mut EventBus,
    ctx: &PhaseContext,
    groups: &[ElevatorGroup],
    dispatchers: &mut BTreeMap<GroupId, Box<dyn DispatchStrategy>>,
    rider_index: &RiderIndex,
    scratch: &mut DispatchScratch,
) {
    // Loop cars never enter the Idle/Stopped pool — they patrol forward
    // continuously. Kickstart any Loop car that is currently Idle by
    // pinning it to its forward-next stop *before* the per-group idle
    // pool is built. Covers two cases: (1) freshly-constructed cars
    // (spawn places everything in `Idle`), and (2) a single-car Loop
    // returning from `OutOfService` (the OOS guard still allows OOS on
    // a loop with zero followers).
    kickstart_loop_cars(world, events, ctx, groups);

    for group in groups {
        // Fresh scratch for this group's dispatch pass. Buffers from
        // the previous group (or previous tick) retain their capacity
        // but are cleared of stale contents.
        scratch.clear_all();

        let manifest = build_manifest(world, group, ctx.tick, rider_index);

        // Give strategies a chance to mutate world state (e.g. write rider
        // assignments to extension storage) before per-elevator decisions.
        if let Some(dispatch) = dispatchers.get_mut(&group.id()) {
            dispatch.pre_dispatch(group, &manifest, world);
        }

        // Apply pinned hall-call assignments first. Pinned pairs are
        // committed straight to `GoToStop` and excluded from the normal
        // Hungarian matching so neither the car nor the stop can be
        // reassigned while the pin is in effect. A single pinned call
        // can hold multiple per-line assignments at a multi-line stop;
        // every car whose line this group contains pins independently.
        for c in world.iter_hall_calls() {
            if !c.pinned {
                continue;
            }
            if !group.stop_entities().contains(&c.stop) {
                continue;
            }
            for &car in c.assigned_cars_by_line.values() {
                if group.elevator_entities().contains(&car) {
                    scratch.pinned_pairs.push((car, c.stop));
                }
            }
        }

        // Commitment set: cars mid-trip to a stop that still has
        // demand. Their (car, stop) pair is locked for this pass — the
        // car is excluded from the Hungarian idle pool and its target
        // is excluded by `pending_stops_minus_covered` via the
        // `MovingToStop` branch of the servicing filter. Together
        // these eliminate two classes of wasted motion:
        //
        // - Reassignment ping-pong: a newly-idle car that's closer to
        //   stop X would otherwise steal car A's trip to X every tick;
        //   A is canceled mid-flight, then re-paired, then canceled
        //   again as more idle cars appear.
        //
        // - Double dispatch: without reserving the target, Hungarian
        //   pairs another idle car to the same stop A is servicing;
        //   two cars arrive for one rider and the loser does an empty
        //   touch-and-go (symptom reported by the playground).
        //
        // A car whose target has **no remaining demand** (rider
        // abandoned, call cleared by another car) is *not* committed
        // — it falls back through the normal pool so Hungarian can
        // redirect or idle it rather than waste the rest of the trip.
        for &eid in group.elevator_entities() {
            let Some(car) = world.elevator(eid) else {
                continue;
            };
            if !matches!(car.phase, ElevatorPhase::MovingToStop(_)) {
                continue;
            }
            if !car.riders.is_empty() {
                continue;
            }
            if car.repositioning {
                continue;
            }
            let Some(target) = car.target_stop() else {
                continue;
            };
            if !manifest.has_demand(target) {
                continue;
            }
            scratch.committed_pairs.push((eid, target));
        }

        // Dispatch pool: idle/stopped cars, plus pre-pickup cars
        // whose in-flight trip has become useless (target lost all
        // demand) — those get a chance to be redirected. Committed
        // cars (target still has demand) stay out so their trips
        // run to completion without per-tick reassignment churn.
        for eid in group.elevator_entities() {
            if world.is_disabled(*eid) {
                continue;
            }
            if world
                .service_mode(*eid)
                .is_some_and(|m| m.is_dispatch_excluded())
            {
                continue;
            }
            if scratch.pinned_pairs.iter().any(|(car, _)| car == eid) {
                continue;
            }
            if scratch.committed_pairs.iter().any(|(car, _)| car == eid) {
                continue;
            }
            let Some(car) = world.elevator(*eid) else {
                continue;
            };
            let eligible = matches!(car.phase, ElevatorPhase::Idle | ElevatorPhase::Stopped)
                || (matches!(car.phase, ElevatorPhase::MovingToStop(_))
                    && car.riders.is_empty()
                    && !car.repositioning);
            if !eligible {
                continue;
            }
            // Loop cars are kickstarted upstream and patrol forward
            // continuously. They must never enter the Hungarian idle
            // pool: a `DispatchDecision::Idle` from the strategy would
            // clobber `going_forward = true` and demote the car to
            // `Idle`, breaking the patrol invariant. PRs 7+ introduce
            // Loop-aware dispatch strategies; until then Loop cars
            // simply commit to the next forward stop and the loading
            // phase boards every eligible rider on the way.
            if world
                .line(car.line())
                .is_some_and(crate::components::Line::is_loop)
            {
                continue;
            }
            let Some(pos) = world.position(*eid) else {
                continue;
            };
            scratch.idle_elevators.push((*eid, pos.value));
        }

        // Commit pinned pairs directly — they bypass the Hungarian
        // solver. Mirror the idle-pool eligibility gate so a pin can't
        // clobber a car mid-door-cycle. Cars in Loading / DoorOpening /
        // DoorClosing retain their current trip until doors are back to
        // closed; the pin is honored next tick.
        //
        // `scratch.pinned_pairs` is owned by `scratch` (not borrowed
        // from world), so the inner `commit_go_to_stop(world, …)`
        // can take its own `&mut world` without aliasing our slice.
        for &(car_eid, stop_eid) in &scratch.pinned_pairs {
            let eligible = world.elevator(car_eid).is_some_and(|c| {
                matches!(c.phase, ElevatorPhase::Idle | ElevatorPhase::Stopped)
                    || (matches!(c.phase, ElevatorPhase::MovingToStop(_)) && c.riders.is_empty())
            });
            if eligible {
                commit_go_to_stop(world, events, ctx, groups, car_eid, stop_eid);
            }
        }

        if scratch.idle_elevators.is_empty() {
            continue;
        }

        let Some(dispatch) = dispatchers.get_mut(&group.id()) else {
            continue;
        };

        // `assign` needs `&mut scratch` too, so move the idle-elevator
        // slice out first and pass it as a plain slice. The slice lives
        // for the whole call; scratch can retain its buffer capacity.
        // The next iteration's `clear_all()` will reset the restored
        // buffer — no explicit clear needed here.
        let idle_elevators = std::mem::take(&mut scratch.idle_elevators);
        let result = dispatch::assign_with_scratch(
            dispatch.as_mut(),
            &idle_elevators,
            group,
            &manifest,
            world,
            scratch,
        );
        scratch.idle_elevators = idle_elevators;

        for (eid, decision) in result.decisions {
            match decision {
                DispatchDecision::GoToStop(stop_eid) => {
                    commit_go_to_stop(world, events, ctx, groups, eid, stop_eid);
                    // Update the call's `assigned_car` so games querying
                    // `sim.assigned_car(...)` see dispatch's choice.
                    record_hall_assignment(world, stop_eid, eid);
                }
                DispatchDecision::Idle => {
                    // Safety: never idle a car with riders aboard — route
                    // it to the nearest aboard rider's destination instead.
                    if let Some(car) = world.elevator(eid)
                        && !car.riders.is_empty()
                    {
                        let car_pos = world.position(eid).map_or(0.0, |p| p.value);
                        let dest = car
                            .riders()
                            .iter()
                            .filter_map(|&rid| {
                                world.route(rid).and_then(Route::current_destination)
                            })
                            .min_by(|&a, &b| {
                                let da = world
                                    .stop_position(a)
                                    .map_or(f64::MAX, |p| (p - car_pos).abs());
                                let db = world
                                    .stop_position(b)
                                    .map_or(f64::MAX, |p| (p - car_pos).abs());
                                da.total_cmp(&db)
                            });
                        if let Some(stop) = dest {
                            commit_go_to_stop(world, events, ctx, groups, eid, stop);
                            continue;
                        }
                    }
                    // A stop from the host is a commitment without demand.
                    // `advance_queue` would start the same leg again in this
                    // tick, with one false `ElevatorIdle` for each tick.
                    let has_leg = world
                        .elevator(eid)
                        .is_some_and(|car| matches!(car.phase, ElevatorPhase::MovingToStop(_)))
                        && world
                            .destination_queue(eid)
                            .is_some_and(DestinationQueue::has_committed_entry);
                    if has_leg {
                        continue;
                    }
                    // Check if elevator was already idle before setting phase.
                    let was_idle = world
                        .elevator(eid)
                        .is_some_and(|car| car.phase == ElevatorPhase::Idle);
                    if let Some(car) = world.elevator_mut(eid) {
                        car.phase = ElevatorPhase::Idle;
                    }
                    // Reset indicators to both-lit when returning to idle.
                    update_indicators(world, events, eid, true, true, ctx.tick);
                    if !was_idle {
                        let serves = crate::dispatch::elevator_line_serves(world, groups, eid);
                        let at_stop = world.position(eid).and_then(|p| {
                            serves.map_or_else(
                                || world.find_stop_at_position(p.value),
                                |s| world.find_stop_at_position_in(p.value, s),
                            )
                        });
                        events.emit(Event::ElevatorIdle {
                            elevator: eid,
                            at_stop,
                            tick: ctx.tick,
                        });
                    }
                }
            }
        }
    }
}

/// Commit a `GoToStop(stop_eid)` decision for `eid`. Encapsulates the
/// indicator update, arrive-in-place short-circuit, destination-queue
/// bookkeeping, phase transition, and departure event emission so
/// both the main dispatch loop and the pin-enforcement path share one
/// implementation.
fn commit_go_to_stop(
    world: &mut World,
    events: &mut EventBus,
    ctx: &PhaseContext,
    groups: &[ElevatorGroup],
    eid: EntityId,
    stop_eid: EntityId,
) {
    // Guard: never dispatch an elevator to a stop it is restricted from.
    if world
        .elevator(eid)
        .is_some_and(|car| car.restricted_stops().contains(&stop_eid))
    {
        return;
    }

    // Short-circuit the common reassignment case: the same car
    // already committed to the same stop on a prior tick. Re-emitting
    // `ElevatorAssigned` each tick would drown observability consumers
    // (metrics, UI) in redundant events.
    if let Some(car) = world.elevator(eid)
        && car.phase == ElevatorPhase::MovingToStop(stop_eid)
    {
        return;
    }

    let pos = world.position(eid).map_or(0.0, |p| p.value);
    let serves = crate::dispatch::elevator_line_serves(world, groups, eid);
    let current_stop = serves.map_or_else(
        || world.find_stop_at_position(pos),
        |s| world.find_stop_at_position_in(pos, s),
    );

    events.emit(Event::ElevatorAssigned {
        elevator: eid,
        stop: stop_eid,
        tick: ctx.tick,
    });

    let target_pos = world.stop_position(stop_eid).unwrap_or(pos);
    let (new_up, new_down) = if target_pos > pos {
        (true, false)
    } else if target_pos < pos {
        (false, true)
    } else {
        (true, true)
    };
    update_indicators(world, events, eid, new_up, new_down, ctx.tick);

    if current_stop == Some(stop_eid) {
        if let Some(q) = world.destination_queue_mut(eid)
            && q.front() == Some(stop_eid)
        {
            q.pop_front();
        }
        events.emit(Event::ElevatorArrived {
            elevator: eid,
            at_stop: stop_eid,
            tick: ctx.tick,
        });
        if let Some(car) = world.elevator_mut(eid) {
            car.phase = ElevatorPhase::DoorOpening;
            car.target_stop = Some(stop_eid);
            car.door = crate::door::DoorState::request_open(
                car.door_transition_ticks,
                car.door_open_ticks,
            );
        }
        return;
    }

    if let Some(q) = world.destination_queue_mut(eid)
        && q.push_back_from_dispatch(stop_eid)
    {
        events.emit(Event::DestinationQueued {
            elevator: eid,
            stop: stop_eid,
            tick: ctx.tick,
        });
    }

    if let Some(car) = world.elevator_mut(eid) {
        car.phase = ElevatorPhase::MovingToStop(stop_eid);
        car.target_stop = Some(stop_eid);
        car.repositioning = false;
    }
    if let Some(from) = current_stop {
        events.emit(Event::ElevatorDeparted {
            elevator: eid,
            from_stop: from,
            tick: ctx.tick,
        });
    }
}

/// Mirror dispatch's choice back onto the hall call so games querying
/// `Simulation::assigned_car` see which elevator is coming.
///
/// Dispatch picks a stop, not a direction, so the call is inferred from
/// the car's travel vector toward the stop: the Up call for a car that
/// travels up, the Down call for a car that travels down. The other
/// direction's call then keeps its own assignment bookkeeping. If the
/// stop has no unpinned call in the travel direction, the car comes for
/// the opposite call, so that call gets the assignment. A car that is
/// already at the stop is recorded on both calls.
fn record_hall_assignment(world: &mut World, stop: EntityId, car: EntityId) {
    use crate::components::CallDirection;
    let Some(car_pos) = world.position(car).map(|p| p.value) else {
        return;
    };
    let Some(stop_pos) = world.stop_position(stop) else {
        return;
    };
    if stop_pos > car_pos {
        if !update_assignment(world, stop, CallDirection::Up, car) {
            update_assignment(world, stop, CallDirection::Down, car);
        }
    } else if stop_pos < car_pos {
        if !update_assignment(world, stop, CallDirection::Down, car) {
            update_assignment(world, stop, CallDirection::Up, car);
        }
    } else {
        // Equal position: dispatch picks a stop, not a direction. If both
        // Up and Down calls exist at this stop, mark BOTH so the
        // public `sim.assigned_car(stop, _)` accessor gives a consistent
        // answer. Pre-fix only Up was updated (and only when an Up call
        // existed) — Down's `assigned_car` stayed stale, lying to
        // observability consumers. (#294)
        update_assignment(world, stop, CallDirection::Up, car);
        update_assignment(world, stop, CallDirection::Down, car);
    }
}

/// Helper: record that `car` is assigned to the `(stop, direction)`
/// call if it exists and is unpinned. Keyed by the car's line — a new
/// assignment on a different line is *added*, not overwriting other
/// lines' entries. Within the same line, the latest writer wins.
/// Returns whether the assignment was recorded.
fn update_assignment(
    world: &mut World,
    stop: EntityId,
    direction: crate::components::CallDirection,
    car: EntityId,
) -> bool {
    let Some(line) = world.elevator(car).map(crate::components::Elevator::line) else {
        return false;
    };
    if let Some(call) = world.hall_call_mut(stop, direction)
        && !call.pinned
    {
        call.assigned_cars_by_line.insert(line, car);
        return true;
    }
    false
}

/// Update the direction indicator lamps on an elevator and emit a
/// [`Event::DirectionIndicatorChanged`] iff the pair actually changed.
///
/// Shared with `systems::advance_queue` so both dispatch- and
/// imperative-driven movement keep the indicators in sync.
pub fn update_indicators(
    world: &mut World,
    events: &mut EventBus,
    eid: EntityId,
    new_up: bool,
    new_down: bool,
    tick: u64,
) {
    let Some(car) = world.elevator_mut(eid) else {
        return;
    };
    if car.going_up == new_up && car.going_down == new_down {
        return;
    }
    car.going_up = new_up;
    car.going_down = new_down;
    events.emit(Event::DirectionIndicatorChanged {
        elevator: eid,
        going_up: new_up,
        going_down: new_down,
        tick,
    });
}

/// Build a dispatch manifest with per-rider metadata for a group.
#[allow(clippy::too_many_lines)]
pub fn build_manifest(
    world: &World,
    group: &ElevatorGroup,
    tick: u64,
    rider_index: &RiderIndex,
) -> DispatchManifest {
    let mut manifest = DispatchManifest::default();

    // Per-stop index is O(waiting_riders_in_group); iter_riders would be
    // O(total_riders · groups) and would include residents.
    for &stop in group.stop_entities() {
        for &rid in rider_index.waiting_at(stop) {
            if world.is_disabled(rid) {
                continue;
            }
            let Some(rider) = world.rider(rid) else {
                continue;
            };
            // Route-less riders are untargeted demand; routed riders must
            // match a leg this group can serve.
            let route = world.route(rid);
            if let Some(leg) = route.and_then(Route::current)
                && !group.accepts_leg(leg)
            {
                continue;
            }
            let destination = route.and_then(Route::current_destination);
            // `Patience::waited_ticks` resets each leg; `spawn_tick` is a
            // lifetime counter that overcounts wait at transfer stops.
            let wait_ticks = world.patience(rid).map_or_else(
                || tick.saturating_sub(rider.spawn_tick),
                crate::components::Patience::waited_ticks,
            );
            manifest
                .waiting_at_stop
                .entry(stop)
                .or_default()
                .push(RiderInfo {
                    id: rid,
                    destination,
                    weight: rider.weight,
                    wait_ticks,
                });
        }
    }

    // Riders currently aboard this group's elevators, grouped by destination.
    for &elev_eid in group.elevator_entities() {
        if let Some(car) = world.elevator(elev_eid) {
            for &rider_eid in car.riders() {
                let destination = world.route(rider_eid).and_then(Route::current_destination);
                if let Some(dest) = destination {
                    let rider = world.rider(rider_eid);
                    let weight = rider.map_or(crate::components::Weight::ZERO, |r| r.weight);
                    manifest
                        .riding_to_stop
                        .entry(dest)
                        .or_default()
                        .push(RiderInfo {
                            id: rider_eid,
                            destination: Some(dest),
                            weight,
                            wait_ticks: 0,
                        });
                }
            }
        }
    }

    // Populate resident counts as read-only hints for dispatch strategies.
    for &stop in group.stop_entities() {
        let count = rider_index.resident_count_at(stop);
        if count > 0 {
            manifest.resident_count_at_stop.insert(stop, count);
        }
    }

    // Populate hall calls at group's stops. Strategies read these for
    // call age, pending-rider count, pin flags, and DCS destinations.
    //
    // Filter on `is_acknowledged()` so nonzero `ack_latency_ticks`
    // actually hides calls from dispatch until the controller has
    // surfaced them — matches `HallCall::is_acknowledged`'s contract
    // ("when dispatch is allowed to see this call").
    for &stop in group.stop_entities() {
        if let Some(stop_calls) = world.stop_calls(stop) {
            let calls: Vec<_> = stop_calls
                .iter()
                .filter(|c| c.is_acknowledged())
                .cloned()
                .collect();
            if !calls.is_empty() {
                manifest.hall_calls_at_stop.insert(stop, calls);
            }
        }
    }

    // Populate car calls for each car in the group. Same ack filter —
    // a car call pressed under latency shouldn't be planned against
    // until the controller has registered it.
    for &car in group.elevator_entities() {
        let calls: Vec<_> = world
            .car_calls(car)
            .iter()
            .filter(|c| c.is_acknowledged())
            .cloned()
            .collect();
        if !calls.is_empty() {
            manifest.car_calls_by_car.insert(car, calls);
        }
    }

    // Snapshot rolling per-stop arrival rates. Strategies read this via
    // `DispatchManifest::arrivals_at` to drive mode switches and
    // predictive parking without touching world state directly. The
    // window tracks `ArrivalLogRetention` so `set_arrival_log_retention_ticks`
    // widens what strategies see, not just what the log keeps.
    let window = world
        .resource::<crate::arrival_log::ArrivalLogRetention>()
        .map_or(crate::arrival_log::DEFAULT_ARRIVAL_WINDOW_TICKS, |r| r.0);
    manifest.arrival_window_ticks = window;
    if let Some(log) = world.resource::<crate::arrival_log::ArrivalLog>() {
        for &stop in group.stop_entities() {
            let count = log.arrivals_in_window(stop, tick, window);
            if count > 0 {
                manifest.arrivals_at_stop.insert(stop, count);
            }
        }
    }

    manifest
}

/// Promote any `Idle` car on a `LineKind::Loop` line to `MovingToStop`
/// pointed at its forward-next stop, set `going_forward = true`, clear
/// the `going_up` / `going_down` lamps (their semantics don't apply on a
/// Loop), and emit `ElevatorDeparted` from the current stop if the car
/// is parked at one.
///
/// This is the kickstart that begins continuous patrol. Without it, a
/// freshly-constructed Loop car (spawn defaults `phase = Idle`) would
/// sit forever — Loop strategies don't write `target_stop` the way the
/// Linear Hungarian path does, and Loop cars bypass the destination
/// queue. Cars in any other phase, on Linear lines, in a dispatch-
/// excluded service mode, or whose loop topology is malformed (no
/// served stops) are left untouched.
fn kickstart_loop_cars(
    world: &mut World,
    events: &mut EventBus,
    ctx: &PhaseContext,
    groups: &[ElevatorGroup],
) {
    let mut transitions: Vec<(EntityId, EntityId, Option<EntityId>)> = Vec::new();

    for group in groups {
        for &eid in group.elevator_entities() {
            if world.is_disabled(eid) {
                continue;
            }
            if world
                .service_mode(eid)
                .is_some_and(|m| m.is_dispatch_excluded())
            {
                continue;
            }
            let Some(car) = world.elevator(eid) else {
                continue;
            };
            if car.phase != ElevatorPhase::Idle {
                continue;
            }
            let line_eid = car.line();
            if !world
                .line(line_eid)
                .is_some_and(crate::components::Line::is_loop)
            {
                continue;
            }
            let Some(next_stop) = crate::dispatch::loop_next_stop_for_car(world, groups, eid)
            else {
                continue;
            };
            // Capture the stop we're departing from so the emitted
            // `ElevatorDeparted` event matches the existing Linear shape.
            // A car that started off a stop boundary won't have one and
            // the event is simply skipped. Position is guaranteed to be
            // present here: `loop_next_stop_for_car` already returned
            // None — and the `let Some(next_stop) = …` arm above would
            // have continued — if it were absent, so an explicit guard
            // signals intent more clearly than a `0.0` fallback.
            let Some(pos_component) = world.position(eid) else {
                continue;
            };
            let pos = pos_component.value;
            let serves = crate::dispatch::elevator_line_serves(world, groups, eid);
            let from_stop = serves.and_then(|s| world.find_stop_at_position_in(pos, s));
            transitions.push((eid, next_stop, from_stop));
        }
    }

    for (eid, next_stop, from_stop) in transitions {
        if let Some(car) = world.elevator_mut(eid) {
            car.phase = ElevatorPhase::MovingToStop(next_stop);
            car.target_stop = Some(next_stop);
            car.going_forward = true;
            car.going_up = false;
            car.going_down = false;
        }
        events.emit(Event::DirectionIndicatorChanged {
            elevator: eid,
            going_up: false,
            going_down: false,
            tick: ctx.tick,
        });
        if let Some(stop) = from_stop {
            events.emit(Event::ElevatorDeparted {
                elevator: eid,
                from_stop: stop,
                tick: ctx.tick,
            });
        }
    }
}
