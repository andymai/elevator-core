//! Phase 1: advance transient rider states and tick patience.

use crate::components::{Patience, Rider, RiderPhase, Route, TransportMode};
use crate::entity::EntityId;
use crate::events::{Event, EventBus};
use crate::rider_index::RiderIndex;
use crate::world::World;

use super::PhaseContext;

/// What to do with a transient rider.
enum TransientAction {
    /// Boarding → Riding.
    Board(EntityId),
    /// Exiting → check route or Arrived.
    Exit,
}

/// Handle a rider that has just exited: advance the route and transition to
/// the appropriate phase. Walk legs are executed immediately (the rider is
/// teleported to the walk destination).
fn handle_exit(
    id: EntityId,
    world: &mut World,
    events: &mut EventBus,
    ctx: &PhaseContext,
    rider_index: &mut RiderIndex,
) {
    // Check if the route has more legs.
    let has_more_legs = world.route_mut(id).is_some_and(Route::advance);

    if has_more_legs {
        // Consume consecutive Walk legs (teleport rider to each destination).
        loop {
            let is_walk = world
                .route(id)
                .and_then(|r| r.current())
                .is_some_and(|leg| matches!(leg.via, TransportMode::Walk));

            if !is_walk {
                break;
            }

            let walk_dest = world.route(id).and_then(Route::current_destination);
            if let Some(dest) = walk_dest {
                // Route the within-Exiting `current_stop` advance through
                // the gateway too, even though `Exiting` isn't an indexed
                // phase and the desync risk is zero today. Keeping the
                // gateway as the *sole* writer of `Rider::current_stop`
                // means the rest of the file (including the
                // `Exiting -> Waiting` call below at line 88) doesn't
                // have to assume "well, this one direct mutation is OK."
                let Some(RiderPhase::Exiting(elevator)) = world.rider(id).map(|r| r.phase) else {
                    break;
                };
                let _ = crate::sim::transition::transition_rider(
                    world,
                    rider_index,
                    ctx.tick,
                    id,
                    crate::components::rider_state::InternalRiderPhase::Exiting {
                        elevator,
                        stop: dest,
                    },
                );
                let more = world.route_mut(id).is_some_and(Route::advance);
                if !more {
                    // Gateway routes Exiting -> Arrived at the walk destination.
                    let _ = crate::sim::transition::transition_rider(
                        world,
                        rider_index,
                        ctx.tick,
                        id,
                        crate::components::rider_state::InternalRiderPhase::Arrived { stop: dest },
                    );
                    // Route complete after walk — skip to invalidation check.
                    break;
                }
            } else {
                break;
            }
        }

        // If still routing (didn't Arrive during walk), wait for next leg.
        if world
            .rider(id)
            .is_some_and(|r| r.phase() != RiderPhase::Arrived)
        {
            // Record arrival at transfer stops so the arrival log and
            // dispatch manifest count demand at sky-lobby floors. Reset
            // both `spawn_tick` and `Patience::waited_ticks` so per-leg
            // wait is measured, not lifetime — `build_manifest` falls
            // back to `spawn_tick` for riders without Patience, so
            // resetting only one of the two would leave that path stuck
            // on the lifetime counter. Matches `reroute_rider`.
            if let Some(stop) = world.rider(id).and_then(|r| r.current_stop) {
                // Gateway routes Exiting -> Waiting at the transfer stop:
                // phase, current_stop, and the waiting bucket of
                // rider_index update atomically.
                let _ = crate::sim::transition::transition_rider(
                    world,
                    rider_index,
                    ctx.tick,
                    id,
                    crate::components::rider_state::InternalRiderPhase::Waiting { stop },
                );
                if let Some(r) = world.rider_mut(id) {
                    r.spawn_tick = ctx.tick;
                }
                // The assignment belongs to the finished leg. Loading keeps
                // every other car away from a rider that still has it.
                world.remove_ext::<crate::dispatch::AssignedCar>(id);
                // Capture the next leg's destination before we take mutable
                // borrows of the arrival log — the destination log pairs
                // with the arrival log on every append so down-peak stays
                // coherent through multi-leg trips.
                let next_destination = world.route(id).and_then(Route::current_destination);
                if let Some(log) = world.resource_mut::<crate::arrival_log::ArrivalLog>() {
                    log.record(ctx.tick, stop);
                }
                if let Some(dest) = next_destination
                    && let Some(log) = world.resource_mut::<crate::arrival_log::DestinationLog>()
                {
                    log.record(ctx.tick, dest);
                }
                if let Some(p) = world.patience_mut(id) {
                    p.waited_ticks = 0;
                }
            }
        }
    } else if let Some(stop) = world.rider(id).and_then(|r| r.current_stop) {
        // Gateway routes Exiting -> Arrived at the rider's current stop.
        let _ = crate::sim::transition::transition_rider(
            world,
            rider_index,
            ctx.tick,
            id,
            crate::components::rider_state::InternalRiderPhase::Arrived { stop },
        );
    }

    // If the rider's next destination is disabled, emit an invalidation event.
    // The game (or a hook) can then reroute the rider.
    let still_routing = world
        .rider(id)
        .is_some_and(|r| r.phase() == RiderPhase::Waiting);
    if still_routing
        && let Some(route) = world.route(id)
        && let Some(dest) = route.current_destination()
        && world.is_disabled(dest)
    {
        let tag = world.rider(id).map_or(0, Rider::tag);
        events.emit(Event::RouteInvalidated {
            rider: id,
            affected_stop: dest,
            reason: crate::events::RouteInvalidReason::StopDisabled,
            tag,
            tick: ctx.tick,
        });
    }
}

/// Advance transient rider phases.
///
/// Boarding → Riding, Exiting → check route:
///   - If more legs remain → Waiting (at transfer stop)
///   - If route complete → Arrived
///
/// These transient states last exactly one tick so they're
/// visible for one frame in the visualization.
#[allow(clippy::too_many_lines)]
pub fn run(
    world: &mut World,
    events: &mut EventBus,
    ctx: &PhaseContext,
    rider_index: &mut RiderIndex,
) {
    // Only collect riders in transient phases to avoid allocating all IDs.
    let actionable: Vec<_> = world
        .iter_riders()
        .filter_map(|(id, r)| {
            if world.is_disabled(id) {
                return None;
            }
            match r.phase {
                RiderPhase::Boarding(eid) => Some((id, TransientAction::Board(eid))),
                RiderPhase::Exiting(_) => Some((id, TransientAction::Exit)),
                _ => None,
            }
        })
        .collect();

    for (id, action) in actionable {
        match action {
            TransientAction::Board(eid) => {
                // Gateway routes Boarding -> Riding. board_tick is preserved
                // (both phases are aboard); current_stop is cleared because
                // the rider is now in transit.
                let _ = crate::sim::transition::transition_rider(
                    world,
                    rider_index,
                    ctx.tick,
                    id,
                    crate::components::rider_state::InternalRiderPhase::Riding { elevator: eid },
                );
            }
            TransientAction::Exit => handle_exit(id, world, events, ctx, rider_index),
        }
    }

    // Tick patience for waiting riders and abandon those who exceed their limit.
    // Collect: (rider_id, stop_id) — only riders with a current_stop can abandon.
    let abandon: Vec<(EntityId, EntityId)> = world
        .iter_riders()
        .filter_map(|(id, r)| {
            if world.is_disabled(id) || r.phase != RiderPhase::Waiting {
                return None;
            }
            let patience = world.patience(id)?;
            let stop = r.current_stop?;
            if patience.waited_ticks >= patience.max_wait_ticks {
                Some((id, stop))
            } else {
                None
            }
        })
        .collect();

    // Increment waited_ticks for all waiting riders with patience (including those about to abandon).
    let waiting_with_patience: Vec<EntityId> = world
        .iter_riders()
        .filter(|(id, r)| {
            !world.is_disabled(*id)
                && r.phase == RiderPhase::Waiting
                && world.patience(*id).is_some()
        })
        .map(|(id, _)| id)
        .collect();

    for id in waiting_with_patience {
        if let Some(p) = world.patience_mut(id) {
            p.waited_ticks = p.waited_ticks.saturating_add(1);
        }
    }

    // Apply abandonments.
    for &(id, stop) in &abandon {
        let tag = world.rider(id).map_or(0, Rider::tag);
        // Gateway routes Waiting -> Abandoned and re-buckets the index
        // entry (waiting -> abandoned) atomically.
        let _ = crate::sim::transition::transition_rider(
            world,
            rider_index,
            ctx.tick,
            id,
            crate::components::rider_state::InternalRiderPhase::Abandoned { stop },
        );
        // An abandoned rider is not a waiter any more; leaving their
        // ID in `pending_riders` would spuriously hold car calls open
        // and count them in mode-detection `is_empty()` checks.
        world.scrub_rider_from_pending_calls(id);
        events.emit(Event::RiderAbandoned {
            rider: id,
            stop,
            tag,
            tick: ctx.tick,
        });
    }

    // Time-triggered abandonment: riders with `Preferences::abandon_after_ticks`
    // give up once their *waiting* time exceeds their budget. Uses
    // `Patience::waited_ticks` when available — that counter only
    // increments while the rider is in `Waiting`, so it excludes ride
    // time for multi-leg routes. Riders without `Patience` fall back
    // to `tick - spawn_tick`; `handle_exit` and `reroute_rider` reset
    // `spawn_tick` on every Waiting re-entry, so the fallback is also
    // per-leg. Runs after the patience path so both limits can coexist.
    let time_abandon: Vec<(EntityId, EntityId)> = world
        .iter_riders()
        .filter_map(|(id, r)| {
            if world.is_disabled(id) || r.phase != RiderPhase::Waiting {
                return None;
            }
            let prefs = world.preferences(id)?;
            let threshold = prefs.abandon_after_ticks()?;
            let stop = r.current_stop?;
            let waited = world.patience(id).map_or_else(
                || ctx.tick.saturating_sub(r.spawn_tick),
                Patience::waited_ticks,
            );
            if waited >= u64::from(threshold) {
                Some((id, stop))
            } else {
                None
            }
        })
        .collect();
    for (id, stop) in time_abandon {
        let tag = world.rider(id).map_or(0, Rider::tag);
        // Gateway routes Waiting -> Abandoned (preference-driven path) with
        // the same atomic re-bucket as the patience-driven branch above.
        let _ = crate::sim::transition::transition_rider(
            world,
            rider_index,
            ctx.tick,
            id,
            crate::components::rider_state::InternalRiderPhase::Abandoned { stop },
        );
        world.scrub_rider_from_pending_calls(id);
        events.emit(Event::RiderAbandoned {
            rider: id,
            stop,
            tag,
            tick: ctx.tick,
        });
    }

    // Acknowledge hall/car calls whose latency window has elapsed.
    ack_hall_calls(world, events, ctx.tick);
    ack_car_calls(world, events, ctx.tick);
}

/// Mark hall calls acknowledged once their ack-latency window elapses
/// and emit [`Event::HallCallAcknowledged`] for each newly-visible call.
fn ack_hall_calls(world: &mut World, events: &mut EventBus, tick: u64) {
    use crate::components::CallDirection;
    // Collect first to avoid long-lived mutable borrow over the iter.
    let mut to_ack: Vec<(EntityId, CallDirection)> = Vec::new();
    for call in world.iter_hall_calls() {
        if call.acknowledged_at.is_some() {
            continue;
        }
        if tick.saturating_sub(call.press_tick) >= u64::from(call.ack_latency_ticks) {
            to_ack.push((call.stop, call.direction));
        }
    }
    for (stop, direction) in to_ack {
        if let Some(call) = world.hall_call_mut(stop, direction) {
            call.acknowledged_at = Some(tick);
        }
        events.emit(Event::HallCallAcknowledged {
            stop,
            direction,
            tick,
        });
    }
}

/// Same as [`ack_hall_calls`] but for per-car floor buttons.
fn ack_car_calls(world: &mut World, _events: &mut EventBus, tick: u64) {
    let car_ids: Vec<EntityId> = world.elevator_ids();
    for car in car_ids {
        let calls = world.car_calls_mut(car);
        let Some(calls) = calls else { continue };
        for call in calls.iter_mut() {
            if call.acknowledged_at.is_some() {
                continue;
            }
            if tick.saturating_sub(call.press_tick) >= u64::from(call.ack_latency_ticks) {
                call.acknowledged_at = Some(tick);
                // Car-call acks don't currently emit an event; dispatch
                // reads `acknowledged_at` directly. Left silent so games
                // don't drown in one event per rider per trip.
            }
        }
    }
}
