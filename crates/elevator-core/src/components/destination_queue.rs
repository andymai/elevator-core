//! Per-elevator destination queue (FIFO of target stop `EntityId`s).
//!
//! Games can push stops to the back or front of the queue, or clear it
//! entirely, without writing a custom `DispatchStrategy`. This is the
//! imperative-dispatch escape hatch for scripted scenarios.
//!
//! The built-in dispatch also writes to the queue (via
//! [`Simulation::push_destination`](crate::sim::Simulation::push_destination)),
//! so the queue is always in sync with the elevator's current target.

use crate::entity::EntityId;
use serde::{Deserialize, Serialize};

/// FIFO queue of target stop `EntityId`s for a single elevator.
///
/// Adjacent duplicates are collapsed on push:
///
/// - `push_back` is a no-op if the *last* entry already equals the new stop.
/// - `push_front` is a no-op if the *first* entry already equals the new stop.
/// - When a stop between two equal entries goes away, one of them stays.
///
/// Games interact with the queue via
/// [`Simulation::push_destination`](crate::sim::Simulation::push_destination),
/// [`Simulation::push_destination_front`](crate::sim::Simulation::push_destination_front),
/// and [`Simulation::clear_destinations`](crate::sim::Simulation::clear_destinations).
#[derive(Debug, Clone, Default, Serialize, Deserialize)]
pub struct DestinationQueue {
    /// Ordered FIFO of target stop `EntityId`s.
    queue: Vec<EntityId>,
    /// For each entry, `true` if only the built-in dispatch wants it. Such an
    /// entry is stale when the dispatch has no more work for the car.
    #[serde(default)]
    from_dispatch: Vec<bool>,
}

impl DestinationQueue {
    /// Create an empty queue.
    #[must_use]
    pub const fn new() -> Self {
        Self {
            queue: Vec::new(),
            from_dispatch: Vec::new(),
        }
    }

    /// Read-only view of the current queue in FIFO order.
    #[must_use]
    pub fn queue(&self) -> &[EntityId] {
        &self.queue
    }

    /// `true` if the queue contains no entries.
    #[must_use]
    pub const fn is_empty(&self) -> bool {
        self.queue.is_empty()
    }

    /// Number of entries in the queue.
    #[must_use]
    pub const fn len(&self) -> usize {
        self.queue.len()
    }

    /// The stop at the front of the queue (next destination).
    #[must_use]
    pub fn front(&self) -> Option<EntityId> {
        self.queue.first().copied()
    }

    /// Push a stop onto the back of the queue.
    ///
    /// Returns `true` if the stop was actually appended. Returns `false` if
    /// the queue is non-empty and its last entry already equals `stop`
    /// (adjacent-duplicate dedup).
    pub(crate) fn push_back(&mut self, stop: EntityId) -> bool {
        self.append(stop, false)
    }

    /// Push a stop that the dispatch selected onto the back of the queue.
    ///
    /// Returns `false` if the queue already contains `stop`.
    pub(crate) fn push_back_from_dispatch(&mut self, stop: EntityId) -> bool {
        !self.contains(&stop) && self.append(stop, true)
    }

    /// Append an entry. If the last entry is equal, it stays, and it belongs
    /// to the dispatch only if both do.
    fn append(&mut self, stop: EntityId, from_dispatch: bool) -> bool {
        if self.queue.last() == Some(&stop) {
            if let Some(last) = self.from_dispatch.last_mut() {
                *last &= from_dispatch;
            }
            return false;
        }
        self.queue.push(stop);
        self.from_dispatch.push(from_dispatch);
        true
    }

    /// Insert a stop at the front of the queue (jump to this destination next).
    ///
    /// Returns `true` if the stop was actually inserted. Returns `false` if
    /// the queue is non-empty and its first entry already equals `stop`.
    pub(crate) fn push_front(&mut self, stop: EntityId) -> bool {
        if self.queue.first() == Some(&stop) {
            self.from_dispatch[0] = false;
            return false;
        }
        self.queue.insert(0, stop);
        self.from_dispatch.insert(0, false);
        true
    }

    /// Drain all entries.
    pub(crate) fn clear(&mut self) {
        self.queue.clear();
        self.from_dispatch.clear();
    }

    /// Replace the queue contents with `stops` (order preserved).
    ///
    /// Used by direction-aware dispatch strategies that rebuild the
    /// queue as a two-run monotone sequence.
    pub(crate) fn replace(&mut self, stops: Vec<EntityId>) {
        self.from_dispatch = vec![false; stops.len()];
        self.queue = stops;
    }

    /// Retain only entries that satisfy `predicate`.
    ///
    /// Used by `remove_stop` to scrub references to a despawned stop.
    pub(crate) fn retain(&mut self, mut predicate: impl FnMut(EntityId) -> bool) {
        *self = self.map_entries(|stop, _| predicate(stop).then_some(stop));
    }

    /// Remove the entries that only the dispatch wants.
    pub(crate) fn remove_dispatch_entries(&mut self) {
        *self = self.map_entries(|stop, from_dispatch| (!from_dispatch).then_some(stop));
    }

    /// `true` if the queue has an entry that the car must visit also when the
    /// dispatch has no work for it.
    pub(crate) fn has_committed_entry(&self) -> bool {
        self.from_dispatch.contains(&false)
    }

    /// A queue with the results of `map`, without the entries for which it
    /// gives `None`. Equal entries that are then side by side collapse.
    pub(crate) fn map_entries(
        &self,
        mut map: impl FnMut(EntityId, bool) -> Option<EntityId>,
    ) -> Self {
        let mut mapped = Self::new();
        for (index, &stop) in self.queue.iter().enumerate() {
            // A legacy snapshot does not have the origin of the entries.
            let from_dispatch = self.from_dispatch.get(index).copied().unwrap_or(false);
            if let Some(stop) = map(stop, from_dispatch) {
                mapped.append(stop, from_dispatch);
            }
        }
        mapped
    }

    /// `true` if the queue contains `stop` anywhere.
    #[must_use]
    pub fn contains(&self, stop: &EntityId) -> bool {
        self.queue.contains(stop)
    }

    /// Iterate over stop entities in FIFO order.
    pub fn iter(&self) -> std::slice::Iter<'_, EntityId> {
        self.queue.iter()
    }

    /// Remove and return the front entry.
    pub(crate) fn pop_front(&mut self) -> Option<EntityId> {
        (!self.queue.is_empty()).then(|| {
            self.from_dispatch.remove(0);
            self.queue.remove(0)
        })
    }
}

impl<'a> IntoIterator for &'a DestinationQueue {
    type Item = &'a EntityId;
    type IntoIter = std::slice::Iter<'a, EntityId>;

    fn into_iter(self) -> Self::IntoIter {
        self.queue.iter()
    }
}
