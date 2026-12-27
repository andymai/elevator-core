//! Error types for configuration validation and runtime failures.

use crate::components::{CallDirection, RiderPhaseKind, ServiceMode};
use crate::entity::EntityId;
use crate::ids::GroupId;
use crate::stop::StopId;
use ordered_float::OrderedFloat;
use std::fmt;

/// Errors that can occur during simulation setup or operation.
#[derive(Debug, Clone, PartialEq, Eq)]
#[non_exhaustive]
pub enum SimError {
    /// Configuration is invalid.
    InvalidConfig {
        /// Which config field is problematic.
        field: &'static str,
        /// Human-readable explanation.
        reason: String,
    },
    /// A referenced entity does not exist.
    EntityNotFound(EntityId),
    /// A referenced stop ID does not exist in the config.
    StopNotFound(StopId),
    /// A referenced group does not exist.
    GroupNotFound(GroupId),
    /// The route's origin does not match the expected origin.
    RouteOriginMismatch {
        /// The expected origin entity.
        expected_origin: EntityId,
        /// The origin recorded in the route.
        route_origin: EntityId,
    },
    /// An elevator's line does not serve the target stop.
    LineDoesNotServeStop {
        /// The elevator (or line) entity.
        line_or_car: EntityId,
        /// The stop that is not served.
        stop: EntityId,
    },
    /// No hall call exists at the given stop and direction.
    HallCallNotFound {
        /// The stop entity.
        stop: EntityId,
        /// The call direction.
        direction: CallDirection,
    },
    /// A rider is in the wrong lifecycle phase for the attempted operation.
    WrongRiderPhase {
        /// The rider entity.
        rider: EntityId,
        /// One phase that the operation accepts. An operation can accept
        /// more than one; the `# Errors` section of the method lists them.
        expected: RiderPhaseKind,
        /// The rider's current phase.
        actual: RiderPhaseKind,
    },
    /// An attempted lifecycle transition is not allowed by the legality matrix.
    ///
    /// Emitted by the transition gateway when the requested move from
    /// `from` to `to` would skip a required intermediate state — e.g.
    /// `Resident` → `Riding` (must go via `Waiting`/`Boarding` first).
    IllegalTransition {
        /// The rider whose transition was rejected.
        rider: EntityId,
        /// The rider's current phase.
        from: RiderPhaseKind,
        /// The phase the caller attempted to move into.
        to: RiderPhaseKind,
    },
    /// A rider has no current stop when one is required.
    RiderHasNoStop(EntityId),
    /// A route has no legs left: it is empty, or all its legs are complete.
    EmptyRoute,
    /// The entity is not an elevator.
    NotAnElevator(EntityId),
    /// The elevator is disabled.
    ElevatorDisabled(EntityId),
    /// The elevator is in an incompatible service mode.
    WrongServiceMode {
        /// The elevator entity.
        entity: EntityId,
        /// The service mode required by the operation.
        expected: ServiceMode,
        /// The elevator's current service mode.
        actual: ServiceMode,
    },
    /// The entity is not a stop.
    NotAStop(EntityId),
    /// A line entity was not found.
    LineNotFound(EntityId),
    /// No route over enabled stops exists between origin and destination.
    NoRoute {
        /// The origin stop.
        origin: EntityId,
        /// The destination stop.
        destination: EntityId,
        /// Groups that serve the origin (if any).
        origin_groups: Vec<GroupId>,
        /// Groups that serve the destination (if any).
        destination_groups: Vec<GroupId>,
    },
    /// Multiple groups have a line that serves both origin and destination —
    /// caller must specify.
    AmbiguousRoute {
        /// The origin stop.
        origin: EntityId,
        /// The destination stop.
        destination: EntityId,
        /// The groups that serve both stops.
        groups: Vec<GroupId>,
    },
    /// Snapshot bytes were produced by a different crate version.
    SnapshotVersion {
        /// Crate version recorded in the snapshot header.
        saved: String,
        /// Current crate version attempting the restore.
        current: String,
    },
    /// Snapshot bytes are malformed or not a snapshot at all.
    SnapshotFormat(String),
    /// A custom dispatch strategy in a snapshot could not be resolved.
    UnresolvedCustomStrategy {
        /// The strategy name stored in the snapshot.
        name: String,
        /// The group that references the strategy.
        group: GroupId,
    },
    /// `try_snapshot` was called between phases of an in-progress tick.
    /// Mid-tick snapshots silently lose `EventBus` state from earlier
    /// phases of that tick — surface the constraint instead. (#297)
    MidTickSnapshot,
}

impl fmt::Display for SimError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::InvalidConfig { field, reason } => {
                write!(f, "invalid config '{field}': {reason}")
            }
            Self::EntityNotFound(id) => write!(f, "entity not found: {id:?}"),
            Self::StopNotFound(id) => write!(f, "stop not found: {id}"),
            Self::GroupNotFound(id) => write!(f, "group not found: {id}"),
            Self::RouteOriginMismatch {
                expected_origin,
                route_origin,
            } => {
                write!(
                    f,
                    "route origin {route_origin:?} does not match expected origin {expected_origin:?}"
                )
            }
            Self::LineDoesNotServeStop { line_or_car, stop } => {
                write!(f, "line/car {line_or_car:?} does not serve stop {stop:?}")
            }
            Self::HallCallNotFound { stop, direction } => {
                write!(f, "no hall call at stop {stop:?} direction {direction:?}")
            }
            Self::WrongRiderPhase {
                rider,
                expected,
                actual,
            } => {
                write!(
                    f,
                    "rider {rider:?} is in {actual} phase, expected {expected}"
                )
            }
            Self::IllegalTransition { rider, from, to } => {
                write!(
                    f,
                    "rider {rider:?} cannot transition {from} -> {to}: not in legality matrix"
                )
            }
            Self::RiderHasNoStop(id) => write!(f, "rider {id:?} has no current stop"),
            Self::EmptyRoute => write!(f, "route has no legs left"),
            Self::NotAnElevator(id) => write!(f, "entity {id:?} is not an elevator"),
            Self::ElevatorDisabled(id) => write!(f, "elevator {id:?} is disabled"),
            Self::WrongServiceMode {
                entity,
                expected,
                actual,
            } => {
                write!(
                    f,
                    "elevator {entity:?} is in {actual} mode, expected {expected}"
                )
            }
            Self::NotAStop(id) => write!(f, "entity {id:?} is not a stop"),
            Self::LineNotFound(id) => write!(f, "line entity {id:?} not found"),
            Self::NoRoute {
                origin,
                destination,
                origin_groups,
                destination_groups,
            } => {
                write!(
                    f,
                    "no route from {origin:?} to {destination:?} (origin served by {}, destination served by {})",
                    format_group_list(origin_groups),
                    format_group_list(destination_groups),
                )
            }
            Self::AmbiguousRoute {
                origin,
                destination,
                groups,
            } => {
                write!(
                    f,
                    "ambiguous route from {origin:?} to {destination:?}: served by groups {}",
                    format_group_list(groups),
                )
            }
            Self::SnapshotVersion { saved, current } => {
                write!(
                    f,
                    "snapshot was saved on elevator-core {saved}, but current version is {current}",
                )
            }
            Self::SnapshotFormat(reason) => write!(f, "malformed snapshot: {reason}"),
            Self::MidTickSnapshot => write!(
                f,
                "snapshot taken between phases of an in-progress tick; \
                 call advance_tick() before snapshot() in the substep API"
            ),
            Self::UnresolvedCustomStrategy { name, group } => {
                write!(
                    f,
                    "custom dispatch strategy {name:?} for group {group} could not be resolved — \
                     provide a factory that handles this name",
                )
            }
        }
    }
}

impl std::error::Error for SimError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        None
    }
}

/// Failure modes for [`Simulation::eta`](crate::sim::Simulation::eta) queries.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
#[non_exhaustive]
pub enum EtaError {
    /// The entity is not an elevator.
    NotAnElevator(EntityId),
    /// The entity is not a stop.
    NotAStop(EntityId),
    /// The stop is not in the elevator's destination queue.
    StopNotQueued {
        /// The queried elevator.
        elevator: EntityId,
        /// The queried stop.
        stop: EntityId,
    },
    /// The elevator's service mode excludes it from dispatch-based queries.
    ServiceModeExcluded(EntityId),
    /// A stop in the route vanished during calculation.
    StopVanished(EntityId),
    /// No car has been assigned to serve the hall call at this stop.
    NoCarAssigned(EntityId),
}

impl fmt::Display for EtaError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::NotAnElevator(id) => write!(f, "entity {id:?} is not an elevator"),
            Self::NotAStop(id) => write!(f, "entity {id:?} is not a stop"),
            Self::StopNotQueued { elevator, stop } => {
                write!(f, "stop {stop:?} is not in elevator {elevator:?}'s queue")
            }
            Self::ServiceModeExcluded(id) => {
                write!(f, "elevator {id:?} is in a dispatch-excluded service mode")
            }
            Self::StopVanished(id) => write!(f, "stop {id:?} vanished during ETA calculation"),
            Self::NoCarAssigned(id) => {
                write!(f, "no car assigned to serve hall call at stop {id:?}")
            }
        }
    }
}

impl std::error::Error for EtaError {
    fn source(&self) -> Option<&(dyn std::error::Error + 'static)> {
        None
    }
}

/// Format a list of `GroupId`s as `[GroupId(0), GroupId(1)]` or `[]` if empty.
fn format_group_list(groups: &[GroupId]) -> String {
    if groups.is_empty() {
        return "[]".to_string();
    }
    let parts: Vec<String> = groups.iter().map(GroupId::to_string).collect();
    format!("[{}]", parts.join(", "))
}

/// Reason a rider was rejected from boarding an elevator.
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[non_exhaustive]
pub enum RejectionReason {
    /// Rider's weight exceeds remaining elevator capacity.
    OverCapacity,
    /// Rider's boarding preferences prevented boarding (e.g., crowding threshold).
    PreferenceBased,
    /// Rider lacks access to the destination stop, or the elevator cannot serve it.
    AccessDenied,
}

impl fmt::Display for RejectionReason {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            Self::OverCapacity => write!(f, "over capacity"),
            Self::PreferenceBased => write!(f, "rider preference"),
            Self::AccessDenied => write!(f, "access denied"),
        }
    }
}

/// Additional context for a rider rejection.
///
/// Provides the numeric details that led to the rejection decision.
/// Separated from [`RejectionReason`] to preserve `Eq` on the reason enum.
#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct RejectionContext {
    /// Weight the rider attempted to add.
    pub attempted_weight: OrderedFloat<f64>,
    /// Current load on the elevator at rejection time.
    pub current_load: OrderedFloat<f64>,
    /// Maximum weight capacity of the elevator.
    pub capacity: OrderedFloat<f64>,
}

impl fmt::Display for RejectionContext {
    /// Compact summary for game feedback. The numeric values share the
    /// same unit as [`Weight`](crate::components::Weight) — bare
    /// numbers, no hardcoded suffix; hosts suffix their own unit label
    /// downstream.
    ///
    /// ```
    /// # use elevator_core::error::RejectionContext;
    /// # use ordered_float::OrderedFloat;
    /// let ctx = RejectionContext {
    ///     attempted_weight: OrderedFloat(80.0),
    ///     current_load: OrderedFloat(750.0),
    ///     capacity: OrderedFloat(800.0),
    /// };
    /// assert_eq!(format!("{ctx}"), "over capacity by 30.0 (750.0/800.0 + 80.0)");
    /// ```
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let excess = (*self.current_load + *self.attempted_weight) - *self.capacity;
        if excess > 0.0 {
            write!(
                f,
                "over capacity by {excess:.1} ({:.1}/{:.1} + {:.1})",
                *self.current_load, *self.capacity, *self.attempted_weight,
            )
        } else {
            write!(
                f,
                "load {:.1}/{:.1} + {:.1}",
                *self.current_load, *self.capacity, *self.attempted_weight,
            )
        }
    }
}
