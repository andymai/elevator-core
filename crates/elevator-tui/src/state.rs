//! Pure app state — no I/O, no terminal, no `Simulation` reference.
//!
//! Splitting this out keeps the rendering and input layers thin and lets
//! us unit-test the state machine (filter toggles, follow target, mode
//! flips) without standing up a real `Simulation`.

use std::collections::HashSet;

use elevator_core::events::{Event, EventCategory};

/// How much vertical space the shaft devotes to each stop.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ShaftMode {
    /// One row per stop, ignoring the gap between them. Compact, fits
    /// tall buildings without scrolling.
    Index,
    /// Rows scaled to the actual stop positions. Honours non-uniform
    /// configs (e.g. `space_elevator.ron`) at the cost of vertical
    /// space when stops are clumped.
    Distance,
}

/// Which side panel currently dominates the right column.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum RightPanel {
    /// Events / Dispatch / Metrics stack (default).
    Overview,
    /// Per-car drill-down (queue, riders, recent car-touching events).
    DrillDown,
}

/// Which panel currently has keyboard focus.
///
/// Tab cycles forward through the visible panes, Shift+Tab cycles
/// backward. The focused panel gets an accent-colored bold border;
/// non-focused panels render with the dim border tint. Focus persists
/// while the right column toggles between Overview and `DrillDown` —
/// when `DrillDown` is active the right-column entries are simply not
/// painted.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum FocusedPane {
    /// Left-column shaft view.
    Shaft,
    /// Per-car dispatch summary in the right column.
    Dispatch,
    /// Filtered rolling event log in the right column.
    Events,
    /// Aggregate-health counters and sparklines in the right column.
    Metrics,
    /// Arrivals/sec sparkline in the right column.
    Traffic,
}

impl FocusedPane {
    /// Step to the next pane in cycle order.
    #[must_use]
    pub const fn next(self) -> Self {
        match self {
            Self::Shaft => Self::Dispatch,
            Self::Dispatch => Self::Events,
            Self::Events => Self::Metrics,
            Self::Metrics => Self::Traffic,
            Self::Traffic => Self::Shaft,
        }
    }

    /// Step to the previous pane in cycle order.
    #[must_use]
    pub const fn prev(self) -> Self {
        match self {
            Self::Shaft => Self::Traffic,
            Self::Dispatch => Self::Shaft,
            Self::Events => Self::Dispatch,
            Self::Metrics => Self::Events,
            Self::Traffic => Self::Metrics,
        }
    }

    /// Lowercase short label, used in the status bar and panel titles.
    #[must_use]
    pub const fn label(self) -> &'static str {
        match self {
            Self::Shaft => "shaft",
            Self::Dispatch => "dispatch",
            Self::Events => "events",
            Self::Metrics => "metrics",
            Self::Traffic => "traffic",
        }
    }
}

/// A captured event plus the tick it was drained on.
///
/// Tagged with the drain tick because [`Event`] variants don't all
/// carry a tick field uniformly, and the drain tick is sufficient for
/// ordering and follow-mode queries.
#[derive(Debug, Clone)]
pub struct LoggedEvent {
    /// Tick at which the event was drained.
    pub tick: u64,
    /// The event itself.
    pub event: Event,
}

/// Bounded ring of recent samples used by sparkline panels.
///
/// Backed by a contiguous `Vec` (not `VecDeque`) so the renderer can
/// borrow the buffer as `&[u64]` without allocating per frame. When
/// the ring is full, `push` shifts existing samples down by one slot
/// — O(n) but n ≤ `SPARKLINE_CAP` (256) is a single cache line and
/// happens at most once per tick, dwarfed by the surrounding sim work.
/// The trade is worth it: render runs at ~30 Hz and reads the slice
/// twice per frame, so a per-render `collect` adds up.
#[derive(Debug, Clone)]
pub struct Sparkline {
    /// Samples in insertion order; oldest at index 0.
    pub samples: Vec<u64>,
    /// Maximum sample count retained.
    pub capacity: usize,
}

impl Sparkline {
    /// New empty sparkline of the given capacity.
    #[must_use]
    pub fn new(capacity: usize) -> Self {
        Self {
            samples: Vec::with_capacity(capacity),
            capacity,
        }
    }

    /// Push a sample, dropping the oldest if at capacity.
    pub fn push(&mut self, value: u64) {
        if self.samples.len() == self.capacity {
            // Shift everything down by one. See struct doc for the
            // rationale (small cap, infrequent calls, alloc-free reads).
            self.samples.copy_within(1.., 0);
            self.samples.pop();
        }
        self.samples.push(value);
    }

    /// Slice view of the buffered samples (oldest first), suitable for
    /// `ratatui::widgets::Sparkline::data`. Zero-cost; no allocation.
    #[must_use]
    pub fn as_slice(&self) -> &[u64] {
        &self.samples
    }
}

/// One entry in the rolling auto-snapshot ring used by the scrubber.
#[derive(Debug, Clone)]
pub struct RingEntry {
    /// Tick at which the snapshot was taken.
    pub tick: u64,
    /// The world snapshot itself.
    pub snapshot: elevator_core::snapshot::WorldSnapshot,
}

/// Snapshot of the live sim plus the pre-scrub pause state.
///
/// Captured when the user first enters scrub mode. Restoring both
/// fields on `Esc` returns the user exactly to the moment they
/// started inspecting — the pause state isn't silently un-paused.
#[derive(Debug, Clone)]
pub struct LiveSnapshot {
    /// The live sim snapshot.
    pub snapshot: elevator_core::snapshot::WorldSnapshot,
    /// Whether the sim was paused before scrub mode entered.
    pub was_paused: bool,
}

/// How many sim ticks an accent flash on a car glyph stays bright.
///
/// Tuned for ~100 ms at 60 t/s — long enough to register
/// peripherally but short enough that the panel doesn't strobe
/// under heavy traffic.
pub const FLASH_DURATION_TICKS: u64 = 6;

/// Take an auto-snapshot every N ticks.
///
/// Tuned so that 30 entries (`SNAPSHOT_RING_CAP`) covers roughly 15
/// seconds of sim time at the default 60 t/s — enough history to
/// step back and watch what just happened without burning memory on
/// every tick.
pub const SNAPSHOT_INTERVAL_TICKS: u64 = 30;

/// Capacity of the ring; oldest entries drop when full.
pub const SNAPSHOT_RING_CAP: usize = 30;

/// Last-rendered bounding box for one pane, in terminal cells.
/// State holds a plain tuple so it doesn't need a ratatui dep — the
/// renderer is the only place that constructs these.
#[derive(Debug, Default, Clone, Copy, PartialEq, Eq)]
pub struct PaneBox {
    /// Inclusive left column.
    pub x: u16,
    /// Inclusive top row.
    pub y: u16,
    /// Width in cells (border-inclusive).
    pub w: u16,
    /// Height in cells (border-inclusive).
    pub h: u16,
}

impl PaneBox {
    /// `true` when the cell at `(col, row)` lies inside this box.
    #[must_use]
    pub const fn contains(&self, col: u16, row: u16) -> bool {
        col >= self.x
            && col < self.x.saturating_add(self.w)
            && row >= self.y
            && row < self.y.saturating_add(self.h)
    }
}

/// Most recently rendered bounding boxes for each focusable pane.
/// `None` for a pane means it wasn't on screen this frame.
#[derive(Debug, Default, Clone, Copy)]
pub struct PaneRects {
    /// Left-column shaft view bounds.
    pub shaft: Option<PaneBox>,
    /// Dispatch panel bounds (right column).
    pub dispatch: Option<PaneBox>,
    /// Events panel bounds (right column).
    pub events: Option<PaneBox>,
    /// Metrics panel bounds (right column).
    pub metrics: Option<PaneBox>,
    /// Traffic panel bounds (right column).
    pub traffic: Option<PaneBox>,
}

impl PaneRects {
    /// Hit-test a `(col, row)` against every recorded pane and return
    /// the matching `FocusedPane`. `None` if the click landed in a
    /// gap or outside any tracked pane (footer, title bar, popup).
    #[must_use]
    pub fn hit(&self, col: u16, row: u16) -> Option<FocusedPane> {
        for (pane, b) in [
            (FocusedPane::Shaft, &self.shaft),
            (FocusedPane::Dispatch, &self.dispatch),
            (FocusedPane::Events, &self.events),
            (FocusedPane::Metrics, &self.metrics),
            (FocusedPane::Traffic, &self.traffic),
        ] {
            if b.is_some_and(|b| b.contains(col, row)) {
                return Some(pane);
            }
        }
        None
    }
}

/// Vim-style scroll motions the events pane responds to.
///
/// The motions are intentionally pane-agnostic — once the metrics
/// or drilldown panes pick up scrollable content (PR4) the same
/// helper can drive their offsets too.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum ScrollMotion {
    /// `j` / Down — one line older.
    Down,
    /// `k` / Up — one line newer.
    Up,
    /// `Ctrl+f` / `Ctrl+d` — half page older.
    HalfPageDown,
    /// `Ctrl+b` / `Ctrl+u` — half page newer.
    HalfPageUp,
    /// `gg` — newest event.
    Top,
    /// `G` — oldest visible event (clamped at render).
    Bottom,
}

/// Mutually-exclusive UI overlays the viewer can show on top of the
/// active panels.
///
/// Replaces the old pair of `show_welcome` / `show_help` booleans,
/// which carried an implicit "at most one is `true`" invariant the
/// type system didn't enforce.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum UiOverlay {
    /// First-launch welcome card. Default on a fresh session unless
    /// suppressed by `--no-welcome`.
    Welcome,
    /// Help cheat-sheet (toggled by `?`).
    Help,
}

/// Top-level interactive app state.
///
/// `clippy::struct_excessive_bools` triggers because `paused`,
/// `follow_focused`, `gg_pending`, and `quit` are all distinct viewer
/// modes — each is genuinely independent and refactoring into a
/// bitflag struct would just add ceremony without making the state
/// machine clearer.
#[derive(Debug)]
#[allow(clippy::struct_excessive_bools)]
pub struct AppState {
    /// Sim is paused (no auto-stepping). `space` toggles, `.` single-steps.
    pub paused: bool,
    /// Multiplier on the config's `ticks_per_second`. `+`/`-` adjust.
    pub tick_rate: f64,
    /// Index vs. distance shaft layout.
    pub shaft_mode: ShaftMode,
    /// Set of categories included in the events panel. Hotkey toggles.
    pub category_filter: HashSet<EventCategory>,
    /// Index of the currently focused car within the flat car list.
    pub focused_car_idx: usize,
    /// Whether to filter the events panel to events touching the
    /// focused car's entity id.
    pub follow_focused: bool,
    /// Right-column mode: overview vs. per-car drill-down.
    pub right_panel: RightPanel,
    /// Currently focused pane (accent border, mode-aware footer keys).
    pub focused_pane: FocusedPane,
    /// Bounded ring of drained events (newest at end).
    pub event_log: std::collections::VecDeque<LoggedEvent>,
    /// Cap for `event_log`.
    pub event_log_cap: usize,
    /// p95 wait-time samples per tick.
    pub wait_sparkline: Sparkline,
    /// Total occupancy across all cars per tick.
    pub occupancy_sparkline: Sparkline,
    /// Spawns-per-second samples, one per second of sim time.
    /// Updated from the spawn counter every `ticks_per_second` ticks.
    pub spawn_rate_sparkline: Sparkline,
    /// Spawns observed in the current 1-second bucket. Reset to 0 each
    /// time we push to [`spawn_rate_sparkline`](Self::spawn_rate_sparkline).
    pub spawn_bucket: u64,
    /// Tick at which the current spawn-rate bucket started; rolled over
    /// once `current_tick - bucket_started_at >= ticks_per_second`.
    pub bucket_started_at: u64,
    /// In-memory snapshot slot (`s` saves, `l` restores).
    pub snapshot_slot: Option<elevator_core::snapshot::WorldSnapshot>,
    /// Rolling ring of auto-snapshots taken every
    /// [`SNAPSHOT_INTERVAL_TICKS`] ticks. Drives the time scrubber:
    /// `<` steps back, `>` steps forward, `Esc` resumes live.
    pub snapshot_ring: std::collections::VecDeque<RingEntry>,
    /// Context captured on entry into scrub mode so `Esc` can fully
    /// restore the user to the moment they started inspecting —
    /// including their pre-scrub pause state. `None` outside scrub
    /// mode.
    pub live_snapshot: Option<LiveSnapshot>,
    /// Position in `snapshot_ring` currently being viewed. `None` =
    /// live (not scrubbing); `Some(N)` = `N` entries back from the
    /// newest auto-snapshot. Bounded by `snapshot_ring.len() - 1`.
    pub scrub_offset: Option<usize>,
    /// Status banner (transient feedback after a hotkey action).
    pub status: Option<String>,
    /// Monotonically incrementing counter bumped each time [`flash`] is
    /// called. The event loop watches this to reset its wall-clock
    /// timer when one flash *replaces* another, so a new banner gets
    /// its full display time even when the previous one was still
    /// showing. (See `Self::flash`.)
    ///
    /// [`flash`]: Self::flash
    pub status_seq: u64,
    /// Currently-displayed overlay (welcome card or help cheat-sheet),
    /// or `None` for the active viewer. The two were previously
    /// flat `show_welcome`/`show_help` booleans with an implicit
    /// "never both `true`" invariant; the enum makes the contract
    /// explicit.
    pub overlay: Option<UiOverlay>,
    /// Scroll offset (in events, newest-first) into the events panel.
    /// `0` keeps the newest event glued to the top; positive values
    /// scroll older events into view. Vim-style `j` / `k` step by one;
    /// `Ctrl+f` / `Ctrl+b` step by `EVENTS_HALF_PAGE`; `gg` / `G` jump
    /// to bounds.
    pub events_scroll: usize,
    /// Largest scroll offset that the events panel had content for in the
    /// last frame. The events renderer writes it, in the same way as
    /// `pane_rects`. `usize::MAX` until the first frame.
    pub events_max_scroll: std::cell::Cell<usize>,
    /// Committed substring filter applied to the events log
    /// (case-insensitive match against the rendered event body). Empty
    /// = no filter. `/` opens an input that writes here on Enter.
    pub events_filter: String,
    /// In-progress filter input. `Some` means the user is typing a
    /// filter (footer becomes a `/ {text}` prompt and most other keys
    /// are routed to the input). `Enter` commits to `events_filter`,
    /// `Esc` cancels.
    pub pending_filter: Option<String>,
    /// `gg` chord state — `true` after a `g` keypress, cleared on the
    /// next key. The second `g` jumps the active scroll to the top.
    pub gg_pending: bool,
    /// In-progress `:` command-palette buffer. `Some` means the user
    /// is typing a command (footer becomes `: <text>` prompt and most
    /// keys are routed to the buffer). `Enter` parses + executes,
    /// `Esc` cancels. Mutually exclusive with `pending_filter` —
    /// the dispatcher checks both.
    pub pending_command: Option<String>,
    /// Most recently rendered panel bounding boxes, keyed by pane.
    /// Populated each frame by `ui::draw` and consumed by the mouse
    /// handler to map a click to a focus target. `None` (default)
    /// values mean the pane wasn't on screen this frame.
    ///
    /// Wrapped in [`std::cell::Cell`] so the renderer can write to it
    /// through a `&AppState` borrow without cascading `&mut` through
    /// every panel's `draw` signature; `PaneRects: Copy` makes
    /// `Cell::set` / `Cell::get` cheap.
    pub pane_rects: std::cell::Cell<PaneRects>,
    /// Per-entity accent-flash expiry: entity → tick at which the
    /// flash fades. `record_step` writes here on `ElevatorArrived`
    /// and `DoorOpened`; the shaft renderer overlays an accent style
    /// while `current_tick < expiry`.
    pub flash_until: std::collections::HashMap<elevator_core::entity::EntityId, u64>,
    /// User has requested a clean exit.
    pub quit: bool,
}

impl AppState {
    /// Default state for an interactive session.
    #[must_use]
    pub fn new(initial_tick_rate: f64) -> Self {
        Self {
            paused: false,
            tick_rate: initial_tick_rate.max(0.0),
            shaft_mode: ShaftMode::Index,
            category_filter: all_categories(),
            focused_car_idx: 0,
            follow_focused: false,
            right_panel: RightPanel::Overview,
            focused_pane: FocusedPane::Shaft,
            event_log: std::collections::VecDeque::with_capacity(EVENT_LOG_CAP),
            event_log_cap: EVENT_LOG_CAP,
            wait_sparkline: Sparkline::new(SPARKLINE_CAP),
            occupancy_sparkline: Sparkline::new(SPARKLINE_CAP),
            spawn_rate_sparkline: Sparkline::new(SPARKLINE_CAP),
            spawn_bucket: 0,
            bucket_started_at: 0,
            snapshot_slot: None,
            snapshot_ring: std::collections::VecDeque::with_capacity(SNAPSHOT_RING_CAP),
            live_snapshot: None,
            scrub_offset: None,
            status: None,
            status_seq: 0,
            overlay: Some(UiOverlay::Welcome),
            events_scroll: 0,
            events_max_scroll: std::cell::Cell::new(usize::MAX),
            events_filter: String::new(),
            pending_filter: None,
            gg_pending: false,
            pending_command: None,
            pane_rects: std::cell::Cell::default(),
            flash_until: std::collections::HashMap::new(),
            quit: false,
        }
    }

    /// Suppress the first-launch welcome overlay. Honoured by `--no-welcome`.
    #[must_use]
    pub const fn without_welcome(mut self) -> Self {
        // Only clears the welcome overlay, not other overlays (the
        // help overlay can't be active at construction anyway, but
        // matching on `Welcome` keeps the intent obvious).
        if matches!(self.overlay, Some(UiOverlay::Welcome)) {
            self.overlay = None;
        }
        self
    }

    /// Roll the 1-second spawn-rate bucket forward, pushing samples to
    /// [`spawn_rate_sparkline`](Self::spawn_rate_sparkline) every full
    /// second of sim time. Called once per `step_once`.
    pub fn advance_spawn_bucket(&mut self, current_tick: u64, ticks_per_second: f64) {
        let window = ticks_per_second.max(1.0).round() as u64;
        // Push at most one sample per call: even if `current_tick` jumps
        // (`,` step×10), the bucket math is monotonic — leftover ticks
        // roll into the next iteration. We don't backfill missed
        // buckets because the metric is "spawns observed per real
        // second", not "rate at every wall-clock second".
        if current_tick.saturating_sub(self.bucket_started_at) >= window {
            self.spawn_rate_sparkline.push(self.spawn_bucket);
            self.spawn_bucket = 0;
            self.bucket_started_at = current_tick;
        }
    }

    /// Increment the rolling spawn bucket. Call once per `RiderSpawned`
    /// event drained from the sim.
    pub const fn observe_spawn(&mut self) {
        self.spawn_bucket = self.spawn_bucket.saturating_add(1);
    }

    /// Append events drained from the sim, capped at `event_log_cap`.
    pub fn push_events(&mut self, tick: u64, events: impl IntoIterator<Item = Event>) {
        for event in events {
            if self.event_log.len() == self.event_log_cap {
                self.event_log.pop_front();
            }
            self.event_log.push_back(LoggedEvent { tick, event });
        }
    }

    /// Toggle a category in the active filter set.
    pub fn toggle_category(&mut self, category: EventCategory) {
        if !self.category_filter.remove(&category) {
            self.category_filter.insert(category);
        }
    }

    /// Iterator over events the user wants to see, optionally filtered
    /// by entity when follow mode is on. Double-ended so the renderer
    /// can `.rev()` to show newest at the top of the panel.
    pub fn visible_events(
        &self,
        focused_entity: Option<elevator_core::entity::EntityId>,
    ) -> impl DoubleEndedIterator<Item = &LoggedEvent> {
        let follow = self.follow_focused.then_some(()).and(focused_entity);
        self.event_log.iter().filter(move |logged| {
            if !self.category_filter.contains(&logged.event.category()) {
                return false;
            }
            follow.is_none_or(|target| event_touches(&logged.event, target))
        })
    }

    /// Half-page step used by `Ctrl+f` / `Ctrl+b`. Tuned to roughly
    /// match a typical events-panel half-height; the renderer clamps
    /// the resulting scroll offset to the available content.
    pub const EVENTS_HALF_PAGE: usize = 5;

    /// Apply a vim-style scroll motion to `events_scroll`.
    ///
    /// The motion starts from the offset that is on screen, so a step up
    /// from past the end moves the log at once. The renderer clamps the
    /// result to the available content.
    pub const fn scroll_events(&mut self, motion: ScrollMotion) {
        let max = self.events_max_scroll.get();
        let shown = if self.events_scroll < max {
            self.events_scroll
        } else {
            max
        };
        self.events_scroll = match motion {
            ScrollMotion::Down => shown.saturating_add(1),
            ScrollMotion::Up => shown.saturating_sub(1),
            ScrollMotion::HalfPageDown => shown.saturating_add(Self::EVENTS_HALF_PAGE),
            ScrollMotion::HalfPageUp => shown.saturating_sub(Self::EVENTS_HALF_PAGE),
            ScrollMotion::Top => 0,
            ScrollMotion::Bottom => usize::MAX,
        };
    }

    /// Begin filter-input mode, pre-filling the buffer with the
    /// currently-committed filter so a user editing an existing query
    /// doesn't have to retype it.
    pub fn open_filter_input(&mut self) {
        self.pending_filter = Some(self.events_filter.clone());
    }

    /// Append a typed character to the in-progress filter input.
    pub fn filter_input_push(&mut self, c: char) {
        if let Some(buf) = self.pending_filter.as_mut() {
            buf.push(c);
        }
    }

    /// Backspace one char from the in-progress filter input.
    pub fn filter_input_backspace(&mut self) {
        if let Some(buf) = self.pending_filter.as_mut() {
            buf.pop();
        }
    }

    /// Commit the in-progress filter, leaving filter-input mode. The panel
    /// goes back to the newest event that matches.
    pub fn filter_input_commit(&mut self) {
        if let Some(text) = self.pending_filter.take() {
            self.events_filter = text;
            self.events_scroll = 0;
        }
    }

    /// Cancel the in-progress filter, leaving filter-input mode and
    /// keeping the previously-committed filter intact.
    pub fn filter_input_cancel(&mut self) {
        self.pending_filter = None;
    }

    /// Begin command-palette mode with an empty buffer.
    pub fn open_command_palette(&mut self) {
        self.pending_command = Some(String::new());
    }

    /// Append a typed character to the in-progress command.
    pub fn command_input_push(&mut self, c: char) {
        if let Some(buf) = self.pending_command.as_mut() {
            buf.push(c);
        }
    }

    /// Backspace one char from the in-progress command.
    pub fn command_input_backspace(&mut self) {
        if let Some(buf) = self.pending_command.as_mut() {
            buf.pop();
        }
    }

    /// Cancel the in-progress command, leaving palette mode.
    pub fn command_input_cancel(&mut self) {
        self.pending_command = None;
    }

    /// Take the in-progress command for execution. Returns the buffer
    /// (so the caller can parse + dispatch) and exits palette mode.
    /// `None` if the palette wasn't open.
    ///
    /// `#[allow(clippy::missing_const_for_fn)]` keeps this consistent
    /// with every other `&mut self` method on `AppState` — the
    /// receiver type contains heap collections so this could never
    /// actually be called in a const context, and marking it `const`
    /// would mislead readers into thinking otherwise.
    #[allow(clippy::missing_const_for_fn)]
    pub fn command_input_take(&mut self) -> Option<String> {
        self.pending_command.take()
    }

    /// Set a transient status banner.
    ///
    /// Increments [`status_seq`](Self::status_seq) so the event loop
    /// can detect a back-to-back replacement and reset its display
    /// timer.
    pub fn flash(&mut self, msg: impl Into<String>) {
        self.status = Some(msg.into());
        self.status_seq = self.status_seq.wrapping_add(1);
    }
}

/// Every known [`EventCategory`] variant.
///
/// `EventCategory` is `#[non_exhaustive]`, so a downstream crate can't
/// write an exhaustive `match` against it — adding a new variant in
/// `elevator-core` would not be a compile error here. The test
/// `all_categories_set_size_matches_known_variants` pins the count at
/// runtime; if it fails after a core update, add the new variant
/// here and a matching digit hotkey in `app::digit_to_category`.
#[must_use]
pub fn all_categories() -> HashSet<EventCategory> {
    HashSet::from([
        EventCategory::Elevator,
        EventCategory::Rider,
        EventCategory::Dispatch,
        EventCategory::Topology,
        EventCategory::Reposition,
        EventCategory::Direction,
        EventCategory::Observability,
    ])
}

/// Extract the elevator entity an event most directly concerns,
/// if any.
///
/// Used by mouse click-on-event-row to map the clicked event back
/// to a focusable car. Rider-only events return `None` — the
/// follow target is keyed off cars in the current UI.
#[must_use]
pub const fn event_elevator(event: &Event) -> Option<elevator_core::entity::EntityId> {
    use Event::{
        CapacityChanged, DoorClosed, DoorCommandApplied, DoorCommandQueued, DoorOpened,
        ElevatorArrived, ElevatorAssigned, ElevatorDeparted, ElevatorIdle, ElevatorRecalled,
        ElevatorRepositioned, ElevatorRepositioning, MovementAborted, PassingFloor, RiderBoarded,
        RiderEjected, RiderExited, RiderRejected, ServiceModeChanged,
    };
    match event {
        ElevatorDeparted { elevator, .. }
        | ElevatorArrived { elevator, .. }
        | DoorOpened { elevator, .. }
        | DoorClosed { elevator, .. }
        | DoorCommandQueued { elevator, .. }
        | DoorCommandApplied { elevator, .. }
        | PassingFloor { elevator, .. }
        | MovementAborted { elevator, .. }
        | ElevatorIdle { elevator, .. }
        | ElevatorRepositioning { elevator, .. }
        | ElevatorRepositioned { elevator, .. }
        | ElevatorRecalled { elevator, .. }
        | CapacityChanged { elevator, .. }
        | ServiceModeChanged { elevator, .. }
        | ElevatorAssigned { elevator, .. }
        | RiderBoarded { elevator, .. }
        | RiderExited { elevator, .. }
        | RiderRejected { elevator, .. }
        | RiderEjected { elevator, .. } => Some(*elevator),
        _ => None,
    }
}

/// True when an event references the given entity in any of its
/// commonly-named slots.
#[must_use]
pub fn event_touches(event: &Event, target: elevator_core::entity::EntityId) -> bool {
    use Event::{
        CapacityChanged, DoorClosed, DoorCommandApplied, DoorCommandQueued, DoorOpened,
        ElevatorArrived, ElevatorAssigned, ElevatorDeparted, ElevatorIdle, ElevatorRecalled,
        ElevatorRepositioned, ElevatorRepositioning, MovementAborted, PassingFloor, RiderAbandoned,
        RiderBoarded, RiderEjected, RiderExited, RiderRejected, RiderRerouted, RiderSettled,
        RiderSpawned, ServiceModeChanged,
    };
    match event {
        ElevatorDeparted { elevator, .. }
        | ElevatorArrived { elevator, .. }
        | DoorOpened { elevator, .. }
        | DoorClosed { elevator, .. }
        | DoorCommandQueued { elevator, .. }
        | DoorCommandApplied { elevator, .. }
        | PassingFloor { elevator, .. }
        | MovementAborted { elevator, .. }
        | ElevatorIdle { elevator, .. }
        | ElevatorRepositioning { elevator, .. }
        | ElevatorRepositioned { elevator, .. }
        | ElevatorRecalled { elevator, .. }
        | CapacityChanged { elevator, .. }
        | ServiceModeChanged { elevator, .. }
        | ElevatorAssigned { elevator, .. } => *elevator == target,
        RiderSpawned { rider, .. }
        | RiderBoarded { rider, .. }
        | RiderExited { rider, .. }
        | RiderRejected { rider, .. }
        | RiderAbandoned { rider, .. }
        | RiderEjected { rider, .. }
        | RiderRerouted { rider, .. }
        | RiderSettled { rider, .. } => *rider == target,
        _ => false,
    }
}

/// Cap on retained events in the rolling log.
const EVENT_LOG_CAP: usize = 1024;
/// Cap on retained sparkline samples.
const SPARKLINE_CAP: usize = 256;

#[cfg(test)]
#[allow(clippy::expect_used, clippy::panic, clippy::unwrap_used)]
mod tests {
    use super::*;

    #[test]
    fn category_filter_toggles_round_trip() {
        let mut state = AppState::new(1.0);
        let initial = state.category_filter.len();
        state.toggle_category(EventCategory::Rider);
        assert_eq!(state.category_filter.len(), initial - 1);
        state.toggle_category(EventCategory::Rider);
        assert_eq!(state.category_filter.len(), initial);
    }

    #[test]
    fn event_log_caps_at_capacity() {
        let mut state = AppState::new(1.0);
        state.event_log_cap = 3;
        let elev = elevator_core::entity::EntityId::from(slotmap::KeyData::from_ffi(1));
        let make = |n| Event::ElevatorIdle {
            elevator: elev,
            at_stop: None,
            tick: n,
        };
        state.push_events(0, (0..10).map(make));
        assert_eq!(state.event_log.len(), 3);
        let latest = state.event_log.back().expect("non-empty after push");
        match &latest.event {
            Event::ElevatorIdle { tick, .. } => assert_eq!(*tick, 9),
            other => panic!("unexpected event variant: {other:?}"),
        }
    }

    #[test]
    fn sparkline_pushes_drop_oldest() {
        let mut spark = Sparkline::new(3);
        spark.push(1);
        spark.push(2);
        spark.push(3);
        spark.push(4);
        assert_eq!(spark.as_slice(), &[2, 3, 4]);
    }

    #[test]
    fn flash_increments_status_seq_each_call() {
        let mut state = AppState::new(1.0);
        assert_eq!(state.status_seq, 0);
        state.flash("first");
        assert_eq!(state.status_seq, 1);
        state.flash("second"); // replaces the first while still set
        assert_eq!(state.status_seq, 2);
        // The event loop in app.rs uses this counter to reset its
        // wall-clock display timer; a stale counter would let the
        // second flash inherit the first's age and disappear early.
    }

    #[test]
    fn all_categories_set_size_matches_known_variants() {
        // Pin the expected count so a new EventCategory variant in core
        // forces an update here. Bumping this is a one-line ack that the
        // TUI's filter UI needs a new toggle hotkey too.
        assert_eq!(all_categories().len(), 7);
    }
}
