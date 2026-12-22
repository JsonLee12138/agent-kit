# Coding, Error, `unsafe` & API Boundaries

High-signal engineering rules for idiomatic, maintainable, and fast-compiling Rust code.

## Error Boundaries

- **Libraries use `thiserror`; applications use `anyhow` (or `eyre`)**: Public library APIs must return typed error enums so callers can match and recover. Reserve type-erased error wrappers for binaries, CLIs, and top-level handlers—never leak `anyhow::Error` from a library's public signature.
- **No panic shortcuts in production paths**: Avoid `.unwrap()`, `.expect()`, `panic!()`, and unchecked indexing outside tests; propagate errors with `?` or return `Option`/`Result`.

## `unsafe` Isolation

- Keep `unsafe_code = "deny"` at the workspace root (see [lint.md](lint.md)).
- Confine unavoidable `unsafe` to a dedicated, minimal internal module or crate (e.g., an FFI or low-level storage wrapper) rather than scattering blocks across business logic.
- Every `unsafe` block must include a `// SAFETY:` comment stating the exact invariant upheld by the surrounding code or caller.
- Keep `unsafe_op_in_unsafe_fn = "deny"` so unsafe operations inside an `unsafe fn` remain explicitly delimited.
- For high-assurance workspaces, pair `unsafe`-heavy crates with per-package `debug-assertions = true` in release profiles (see [build-and-profiles.md](build-and-profiles.md)).

## Public API & Allocation Discipline

- **Borrow at boundaries**: Accept `&str`, `&[T]`, `impl AsRef<Path>`, or `impl IntoIterator` instead of forcing callers to allocate `String` or `Vec<T>`.
- **Concrete returns by default**: Return concrete types rather than `Box<dyn Trait>` unless runtime polymorphism or compile-time erasure is genuinely required.
- **Minimal visibility**: Default to private or `pub(crate)`; expose `pub` only at crate boundaries so `unreachable_pub` stays clean and refactors stay local.

## Async & Concurrency Traps

- **Never hold a `std::sync::Mutex` / `RwLock` guard across `.await`**: Drop the guard before yielding, or switch to an async-aware lock only when awaiting inside the critical section is unavoidable.
- **Isolate blocking work**: Offload CPU-heavy loops or synchronous filesystem/FFI calls via `spawn_blocking` (or a dedicated thread pool) so async executor workers are never starved.
- **Bound your queues**: Prefer bounded channels over unbounded ones to surface backpressure and prevent silent memory growth under load.

## Dependencies & Monomorphization Hygiene

- **Trim default features**: Set `default-features = false` on heavy crates (`tokio`, `reqwest`, `serde`, etc.) and opt in only to required features.
- **Audit duplicate crate versions**: Run `cargo tree -d` to catch conflicting major versions that bloat binary size and compile time.
- **Limit generic code bloat**: Extract non-generic inner functions out of large generic functions (e.g., `fn write_impl(path: &Path)` behind `fn write<P: AsRef<Path>>(path: P)`) so LLVM does not monomorphize identical bodies repeatedly.

## Testing Boundaries

- Test observable behavior through public/module boundaries rather than mirroring private helpers.
- Keep test panic exemptions centralized in `clippy.toml` (see [lint.md](lint.md)) so production anti-slop rules remain strict without noisy per-test suppressions.
- Prefer `cargo-nextest` for isolated per-test processes and faster CI execution when test suites grow.
