//! A car on a one-way Loop line has its own direction label.

#![allow(clippy::expect_used)]

use elevator_wasm::{WasmSim, WasmU64Result};

const LOOP_RON: &str = include_str!("../../../assets/config/loop_demo.ron");

#[test]
fn a_loop_car_reports_forward() {
    let mut sim = WasmSim::new(LOOP_RON, "loop-sweep", None).expect("construct");
    sim.step_many(60);
    let car = sim.elevators_on_line(sim.all_lines()[0])[0];
    assert_eq!(sim.elevator_direction(car).as_deref(), Some("forward"));
}

#[test]
fn best_eta_takes_the_direction_that_a_loop_car_reports() {
    let mut sim = WasmSim::new(LOOP_RON, "loop-sweep", None).expect("construct");
    let car = sim.elevators_on_line(sim.all_lines()[0])[0];
    let rider = sim.spawn_rider(1, 2, 75.0, None);
    assert!(matches!(rider, WasmU64Result::Ok { .. }));
    let stop = (0..600)
        .find_map(|_| {
            sim.step_many(1);
            sim.destination_queue(car).first().copied()
        })
        .expect("the car gets a destination");
    let direction = sim.elevator_direction(car).expect("the car exists");
    let best = sim
        .best_eta(stop, &direction)
        .ok()
        .expect("a known direction");
    assert_eq!(best.len(), 2);
}
