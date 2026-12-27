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
    let mut sim = WasmSim::new(LOOP_RON, "loop-sweep", None).expect("construct");
    sim.step_many(60);
    let cars = sim.elevators_on_line(sim.all_lines()[0]);
    let car = cars[0];
    let direction = sim.elevator_direction(car).expect("the car exists");
    let found: Vec<Vec<u64>> = (0..4)
        .map(|stop| {
            let stop = sim.stop_entity(stop);
            let pair = sim.best_eta(stop, &direction).expect("a valid direction");
            assert_eq!(
                pair,
                sim.best_eta(stop, "either").expect("a valid direction")
            );
            pair
        })
        .filter(|pair| !pair.is_empty())
        .collect();
    assert!(!found.is_empty(), "both cars are on their way to a stop");
    assert!(found.iter().all(|pair| cars.contains(&pair[0])));
}
