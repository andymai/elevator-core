//! A car on a one-way Loop line has its own direction label.

#![allow(clippy::expect_used)]

use elevator_wasm::WasmSim;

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
    let sim = WasmSim::new(LOOP_RON, "loop-sweep", None).expect("construct");
    let car = sim.elevators_on_line(sim.all_lines()[0])[0];
    let direction = sim.elevator_direction(car).expect("the car exists");
    assert_eq!(direction, "forward");
    assert!(sim.best_eta(sim.stop_entity(0), &direction).is_ok());
}
