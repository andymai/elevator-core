#![allow(clippy::expect_used, clippy::unwrap_used, clippy::panic)]
//! Snapshot test: render one frame against a known fixture and pin
//! the resulting buffer with `insta`.
//!
//! What this catches:
//!   - Layout regressions (panel widths/heights, missing borders).
//!   - Format-string drift in the title / footer / per-line widgets.
//!   - Accidental field renames in `Event` / `Elevator` / `Stop` that
//!     change how the TUI renders them.
//!
//! What this *doesn't* catch:
//!   - Live behaviour (key handling, follow-mode filtering, sparkline
//!     evolution). Those are covered by unit tests in `src/`.
//!
//! Snapshots are regenerated with `INSTA_UPDATE=auto cargo test`.

use elevator_core::dispatch::scan::ScanDispatch;
use elevator_core::sim::Simulation;
use elevator_tui::state::{AppState, ScrollMotion, ShaftMode};
use elevator_tui::ui;
use ratatui::Terminal;
use ratatui::backend::TestBackend;

fn render(sim: &Simulation, state: &AppState, width: u16, height: u16) -> String {
    let backend = TestBackend::new(width, height);
    let mut terminal = Terminal::new(backend).expect("test terminal");
    terminal
        .draw(|frame| ui::draw(frame, state, sim))
        .expect("draw");
    let buffer = terminal.backend().buffer().clone();
    let mut out = String::new();
    for y in 0..buffer.area.height {
        for x in 0..buffer.area.width {
            out.push_str(buffer[(x, y)].symbol());
        }
        out.push('\n');
    }
    out
}

fn demo_sim(steps: u64) -> Simulation {
    let mut sim = elevator_core::builder::SimulationBuilder::demo()
        .dispatch(ScanDispatch::new())
        .build()
        .expect("demo sim builds");
    sim.spawn_rider(
        elevator_core::stop::StopId(0),
        elevator_core::stop::StopId(1),
        75.0,
    )
    .expect("spawn rider");
    for _ in 0..steps {
        sim.step();
    }
    sim
}

#[test]
fn frame_renders_after_a_few_ticks() {
    let sim = demo_sim(120);
    let state = AppState::new(1.0).without_welcome();
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("default_after_120_ticks", frame);
}

#[test]
fn frame_in_distance_mode() {
    let sim = demo_sim(60);
    let mut state = AppState::new(1.0).without_welcome();
    state.shaft_mode = ShaftMode::Distance;
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("distance_mode_after_60_ticks", frame);
}

#[test]
fn frame_with_welcome_overlay() {
    let sim = demo_sim(60);
    let state = AppState::new(1.0); // welcome shown by default
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("welcome_overlay", frame);
}

#[test]
fn frame_with_drilldown_open_overrides_footer() {
    // Pins the fix for greptile's DrillDown/footer-hint mismatch:
    // when the right column is owned by drilldown, the footer label
    // and key hints describe drilldown rather than the underlying
    // focused pane (which is hidden behind the drilldown panel).
    let sim = demo_sim(60);
    let mut state = AppState::new(1.0).without_welcome();
    state.focused_pane = elevator_tui::state::FocusedPane::Events;
    state.right_panel = elevator_tui::state::RightPanel::DrillDown;
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("drilldown_footer_overrides_pane_hints", frame);
}

#[test]
fn frame_with_events_pane_focused() {
    // Pins the "Tab cycled to events" outcome: events panel border
    // brightens to the accent, footer hints adapt to events-pane verbs.
    let sim = demo_sim(120);
    let mut state = AppState::new(1.0).without_welcome();
    state.focused_pane = elevator_tui::state::FocusedPane::Events;
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("events_pane_focused", frame);
}

#[test]
fn frame_renders_loop_topology_as_horizontal_strip() {
    // The shipped loop demo exercises the LoopSweep + cyclic motion +
    // door FSM continuation path end-to-end. Render after a few
    // hundred ticks — long enough for both cars to be patrolling,
    // doors cycling, and waiters accumulating. The buffer must
    // contain the seam markers (`┃`) at each strip end and a car
    // glyph (`▼`) somewhere on the cars-overlay row. Existence of
    // those glyphs is what differentiates the loop strip from the
    // vertical shaft view, so this is the load-bearing assertion.
    use elevator_core::config::SimConfig;
    use elevator_core::dispatch::LoopSweepDispatch;

    let ron_str = include_str!("../../../assets/config/loop_demo.ron");
    let config: SimConfig = ron::from_str(ron_str).expect("loop_demo deserializes");
    let mut sim = Simulation::new(&config, LoopSweepDispatch::new()).expect("loop_demo constructs");
    for _ in 0..600 {
        sim.step();
    }

    let state = AppState::new(1.0).without_welcome();
    let frame = render(&sim, &state, 100, 30);

    assert!(
        frame.contains('┃'),
        "loop topology must render seam markers in the strip; got:\n{frame}"
    );
    assert!(
        frame.contains('▼') || frame.contains('★'),
        "loop topology must render at least one car glyph on the overlay row; got:\n{frame}"
    );
    // Don't snapshot this one — the precise glyph layout depends on
    // the RNG seed for rider spawning and the exact tick at which
    // each car arrives. Behavioural-glyph assertions stay stable
    // across RON-schema drift; the existing snapshot tests cover
    // the Linear path's full-pixel buffer.
}

#[test]
fn frame_with_help_overlay() {
    // The help modal grew with the events-pane scroll/filter section
    // landing in PR2. Render at a taller viewport so every binding is
    // legible — most terminals are >= 30 rows in practice. PR7 will
    // revisit the layout for ≤ 24-row terminals.
    let sim = demo_sim(60);
    let mut state = AppState::new(1.0).without_welcome();
    state.overlay = Some(elevator_tui::state::UiOverlay::Help);
    let frame = render(&sim, &state, 100, 40);
    insta::assert_snapshot!("help_overlay", frame);
}

#[test]
fn frame_with_filter_input_open() {
    // Pins the / filter prompt visible in the footer while the user
    // is typing.
    let sim = demo_sim(120);
    let mut state = AppState::new(1.0).without_welcome();
    state.focused_pane = elevator_tui::state::FocusedPane::Events;
    state.pending_filter = Some("rider".into());
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("filter_input_open", frame);
}

#[test]
fn frame_with_command_palette_open() {
    // Pins the `:` palette prompt visible in the footer while the
    // user is typing a verb.
    let sim = demo_sim(120);
    let mut state = AppState::new(1.0).without_welcome();
    state.pending_command = Some("metr".into());
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("command_palette_open", frame);
}

#[test]
fn frame_with_committed_filter_and_scroll() {
    // Pins the events-panel suffix updating when a filter is active
    // and the user has scrolled into the log.
    let sim = demo_sim(120);
    let mut state = state_with_event_log();
    state.events_filter = "idle".into();
    state.events_scroll = 3;
    let frame = render(&sim, &state, 100, 30);
    insta::assert_snapshot!("filter_and_scroll", frame);
}

/// Rows of the events panel, without the borders.
fn event_rows(frame: &str) -> Vec<&str> {
    frame.lines().filter(|line| line.contains("t= ")).collect()
}

/// State with the events pane in focus and one log entry per tick.
fn state_with_event_log() -> AppState {
    let mut state = AppState::new(1.0).without_welcome();
    state.focused_pane = elevator_tui::state::FocusedPane::Events;
    let elevator = elevator_core::entity::EntityId::from(slotmap::KeyData::from_ffi(1));
    for tick in 0..100 {
        state.push_events(
            tick,
            [elevator_core::events::Event::ElevatorIdle {
                elevator,
                at_stop: None,
                tick,
            }],
        );
    }
    state
}

#[test]
fn scroll_up_from_the_bottom_moves_the_log() {
    let sim = demo_sim(1);
    let mut state = state_with_event_log();

    state.scroll_events(ScrollMotion::Bottom);
    let bottom = render(&sim, &state, 100, 30);
    let bottom_rows = event_rows(&bottom);
    assert!(bottom_rows.last().unwrap().contains("t=     0 "));
    assert!(
        bottom.contains(&format!("scroll {}", 100 - bottom_rows.len())),
        "the title must show the scroll offset that is on screen:\n{bottom}"
    );

    state.scroll_events(ScrollMotion::Up);
    let up = render(&sim, &state, 100, 30);
    assert!(event_rows(&up).last().unwrap().contains("t=     1 "));
}

#[test]
fn a_new_filter_starts_at_the_newest_event() {
    let sim = demo_sim(1);
    let mut state = state_with_event_log();
    state.scroll_events(ScrollMotion::HalfPageDown);
    state.open_filter_input();
    state.filter_input_push('i');
    state.filter_input_commit();
    let frame = render(&sim, &state, 100, 30);
    assert!(event_rows(&frame)[0].contains("t=    99 "));
    assert!(!frame.contains("scroll"));
}

#[test]
fn the_same_filter_keeps_the_place_in_the_log() {
    let sim = demo_sim(1);
    let mut state = state_with_event_log();
    state.scroll_events(ScrollMotion::HalfPageDown);
    render(&sim, &state, 100, 30);
    state.open_filter_input();
    state.filter_input_commit();
    let frame = render(&sim, &state, 100, 30);
    assert!(event_rows(&frame)[0].contains("t=    94 "));
}

#[test]
fn a_step_down_at_the_bottom_still_follows_the_oldest_event() {
    let sim = demo_sim(1);
    let mut state = state_with_event_log();
    state.scroll_events(ScrollMotion::Bottom);
    render(&sim, &state, 100, 30);
    state.scroll_events(ScrollMotion::Down);
    state.scroll_events(ScrollMotion::HalfPageDown);
    let more: Vec<_> = state.event_log.iter().take(9).cloned().collect();
    state.event_log.extend(more);
    let frame = render(&sim, &state, 100, 30);
    assert!(event_rows(&frame).last().unwrap().contains("t=     0 "));
}

#[test]
fn distance_mode_draws_each_car_once() {
    let mut state = AppState::new(1.0).without_welcome();
    state.shaft_mode = ShaftMode::Distance;
    for steps in [0, 60, 120, 180, 240] {
        let sim = demo_sim(steps);
        let frame = render(&sim, &state, 100, 30);
        let car_column = usize::from(ui::shaft::TEXT_PREFIX_CELLS) + 1;
        let glyphs: Vec<char> = frame
            .lines()
            .skip(2)
            .take(26)
            .filter_map(|line| line.chars().nth(car_column))
            .filter(|&c| c != '·')
            .collect();
        assert_eq!(glyphs.len(), 1, "after {steps} ticks: {glyphs:?}\n{frame}");
    }
}
