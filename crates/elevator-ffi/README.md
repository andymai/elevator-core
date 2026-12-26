# elevator-ffi

Stable C ABI over [`elevator-core`](../elevator-core) for native interop —
designed for loading the simulation into Unity (P/Invoke) and other non-Rust
hosts, plus a smoke-test C# console harness.

The crate builds as `cdylib`, `staticlib`, and `rlib`. A C header is generated
by `build.rs` via [cbindgen](https://github.com/mozilla/cbindgen) into
[`include/elevator_ffi.h`](include/elevator_ffi.h) and committed to the repo.

## ABI version

```c
uint32_t v = ev_abi_version();  // must equal EV_ABI_VERSION from the header
```

Always check this at startup. The constant tracks **layout** changes
to the C structs and enums — a bump means existing callers must
recompile against the new header. New entry points (e.g. additional
`ev_*` functions) are additive and do **not** bump the constant; a
v5 caller can safely link against a newer cdylib that exposes more
symbols.

See [`include/elevator_ffi.h`](include/elevator_ffi.h)'s
`EV_ABI_VERSION` doc-comment for the per-version delta.

## Lifecycle

```c
EvSim *sim = ev_sim_create("assets/config/default.ron");
if (!sim) { fprintf(stderr, "%s\n", ev_last_error()); return 1; }

for (int i = 0; i < 1000; ++i) ev_sim_step(sim);

EvFrame frame;
ev_sim_frame(sim, &frame);
// frame.elevators / .stops / .riders are borrowed, valid until the next
// ev_sim_frame call on this handle. Do not free them.

ev_sim_destroy(sim);
```

## Snapshot ownership

`ev_sim_frame` populates an `EvFrame` whose array pointers reference an
internal buffer owned by the handle. **Those pointers are valid only until the
next call to `ev_sim_frame` on the same handle.** Never retain them across
calls; never `free()` them.

Stop-name slices (`EvStopView.name_ptr` / `name_len`) follow the same rule —
they are UTF-8 bytes borrowed from the same buffer and are **not**
null-terminated.

## Thread safety

Each `EvSim *` is single-threaded. Serialize all calls on a given handle.
Distinct handles can be driven from distinct threads. The global log callback
installed via `ev_set_log_callback` is protected by an internal mutex.

## Logs

Two paths, both seeing the same per-step stream:

**Path A: callback** works from any host that can pass a C function
pointer (C, C# P/Invoke, Godot gdnative):

```c
static void on_log(uint8_t level, const char *msg) {
    // msg is null-terminated UTF-8 and is valid only during this call.
    printf("[%u] %s\n", level, msg);
}

ev_set_log_callback(on_log);
ev_set_log_callback(NULL); // removes the callback
```

The callback must return normally. An exception or a Rust panic must not
leave it.

**Path B: polling** — works equally from C, GameMaker (which can't
pass C function pointers), and any other host:

```c
EvLogMessage logs[64];
uint32_t written = 0;
ev_drain_log_messages(sim, logs, 64, &written);
for (uint32_t i = 0; i < written; ++i) {
    // logs[i].msg_ptr / .msg_len: UTF-8 bytes, NOT null-terminated.
    // Always read with the length — never strlen / printf("%s", ...).
    // The slice borrows from sim's internal buffer and is valid only
    // until the next ev_drain_log_messages call on the same handle.
    fwrite(logs[i].msg_ptr, 1, logs[i].msg_len, stdout);
    fputc('\n', stdout);
}
```

**Lazy opt-in:** the per-handle log queue is empty until the first
call to `ev_drain_log_messages` or `ev_pending_log_message_count`.
Callback-only consumers pay zero per-handle buffering. Polling
consumers should drain regularly to bound queue growth.

## Error model

Every entrypoint returns an `EvStatus` (or null for constructors). On a
non-`Ok` status, a thread-local human-readable description is available via
`ev_last_error()`, valid until the next FFI call on the same thread. Panics
in Rust are caught at the boundary and reported as `EvStatus::Panic`.

## Consuming from C#

```csharp
using System.Runtime.InteropServices;

public static class Ev {
    [DllImport("elevator_ffi")] public static extern uint ev_abi_version();
    [DllImport("elevator_ffi")] public static extern IntPtr ev_sim_create(string path);
    [DllImport("elevator_ffi")] public static extern void ev_sim_destroy(IntPtr sim);
    [DllImport("elevator_ffi")] public static extern int ev_sim_step(IntPtr sim);
    // ... see include/elevator_ffi.h for the full surface
}
```

For Unity, drop the compiled `libelevator_ffi.so` / `.dylib` / `.dll` into
`Assets/Plugins/` and call through `DllImport("elevator_ffi")` as above.

## Consuming from GameMaker Studio 2

Desktop x64 only (Windows / macOS / Ubuntu) — GMS dropped 32-bit
Windows in 2022.8 and HTML5 / mobile / consoles need separate build
paths.

GameMaker's `external_define` only supports `ty_real` (double) and
`ty_string` (UTF-8 char\*) as argument and return types. Pointers
(handles, buffer addresses) round-trip through `ty_real` — safe on
x64 because user-space addresses fit in 47 bits, well inside a
double's 53-bit mantissa. Function-pointer arguments (e.g.
`ev_set_log_callback`) are unreachable from GML; use the polling
alternatives like `ev_drain_log_messages`.

The full bundle — auto-generated `external_define` calls for every
exported FFI function plus hand-written GML decoders for the
struct-out-param entry points — lives at
[`examples/gms2-extension`](../../examples/gms2-extension). See its
[README](../../examples/gms2-extension/README.md) for the import
recipe and local-testing flow.

## Building

```bash
cargo build -p elevator-ffi --release
# artefacts in target/release/:
#   libelevator_ffi.so / .dylib / .dll   (cdylib — for P/Invoke)
#   libelevator_ffi.a  / elevator_ffi.lib (staticlib — for embedded linking)
```

The header is regenerated on every build via `build.rs` and checked in.

## CI coverage

The `ffi-harness` job in `.github/workflows/ci.yml` runs the C# smoke
harness against the compiled cdylib on three host platforms:

| Host                  | Runner           | Runtime ID  | Artefact                |
|-----------------------|------------------|-------------|-------------------------|
| Linux (x86-64)        | `ubuntu-latest`  | `linux-x64` | `libelevator_ffi.so`    |
| Windows (x86-64)      | `windows-latest` | `win-x64`   | `elevator_ffi.dll`      |
| macOS (Apple Silicon) | `macos-15`       | `osx-arm64` | `libelevator_ffi.dylib` |

The header-diff check runs only on Linux (all three produce identical
output). `fail-fast: false` is set so a regression on one platform
doesn't hide issues on the others.

A second harness at [`examples/gms2-harness/main.c`](../../examples/gms2-harness/main.c)
exercises the FFI under GameMaker Studio 2's stricter type
constraints (no callbacks, struct out-params via caller buffers,
pointers staged through `double`). It runs on Linux only — the layout
asserts are platform-independent so one OS catches the regression
before the GML decoders in
[`examples/gms2-extension`](../../examples/gms2-extension) break.
