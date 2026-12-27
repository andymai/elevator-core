//! Tests for the `fp` floating-point helpers.

use crate::fp::fma;

#[test]
fn fma_returns_a_b_plus_c() {
    // Trivial values where both fused and non-fused agree exactly.
    assert!((fma(2.0, 3.0, 4.0) - 10.0).abs() < f64::EPSILON);
    assert!((fma(-1.5, 2.0, 0.5) - (-2.5)).abs() < f64::EPSILON);
    assert!((fma(0.0, 99.0, 1.0) - 1.0).abs() < f64::EPSILON);
}

/// `a * b` rounds, so one rounded operation leaves the rounding error of the
/// product, and two rounded operations give exactly zero.
#[test]
fn fma_rounds_as_the_build_selects() {
    let (a, b) = (0.1_f64, 0.2_f64);
    let residue = fma(a, b, -(a * b));
    if cfg!(feature = "deterministic-fp") {
        assert_eq!(residue, 0.0, "expected two rounded operations");
    } else {
        assert_ne!(residue, 0.0, "expected one rounded operation");
    }
}
