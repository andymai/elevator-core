#![allow(clippy::unwrap_used)]
//! Runs the binary and pins the errors about the command line.

use std::process::{Command, Output};

fn run(dir: &std::path::Path, args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_elevator-tui"))
        .current_dir(dir)
        .args(args)
        .output()
        .unwrap()
}

#[test]
fn missing_config_errors_name_the_positional_argument() {
    let empty = tempfile::tempdir().unwrap();
    for args in [&["--headless"][..], &[]] {
        let output = run(empty.path(), args);
        let stderr = String::from_utf8(output.stderr).unwrap();
        assert!(!output.status.success());
        assert!(stderr.contains("elevator-tui <CONFIG>"), "{stderr}");
        assert!(!stderr.contains("--config"), "{stderr}");
    }
}
