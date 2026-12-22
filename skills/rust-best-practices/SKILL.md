---
name: rust-best-practices
description: "Configure and enforce Rust best practices: workspace Cargo.toml lints (Clippy anti-slop, #[expect]-only, cargo-machete), idiomatic error/unsafe/API boundaries, build profiles (size/speed/reproducibility), target/ disk & Docker/CI caching, and cross-compilation (musl, zigbuild, PGO)."
---

# Rust Best Practices

Opinionated rules and toolchain guardrails for Rust workspaces—covering quality gates, coding/API boundaries, build profiles, `target/` caching, and distribution. Load only the reference file(s) matching the current task.

## Always-On Hard Rules

1. **Single workspace truth**: Configure `resolver = "3"`, `[workspace.dependencies]`, and `[workspace.lints]` in root `Cargo.toml`. Member crates must explicitly opt in via `[lints] workspace = true`. Commit `rust-toolchain.toml` pinning channel and `components = ["rustfmt", "clippy"]`.
2. **Ban silent suppressions**: Disallow `#[allow(...)]`; require `#[expect(..., reason = "...")]` with `unfulfilled_lint_expectations = "deny"` so stale suppressions fail CI automatically. Fix root causes instead of silencing checks.
3. **Lean dependencies & boundaries**: Disable `default-features` on heavy crates, audit unused and duplicate crates (`cargo machete`, `cargo tree -d`), isolate `unsafe` to minimal internal modules with `// SAFETY:` invariants, and never expose `anyhow::Error` in public library APIs.
4. **Domain-driven build profiles**: Isolate heavy release flags in a dedicated `[profile.dist]` (`inherits = "release"`) rather than polluting everyday `[profile.release]`. Never copy-paste `panic = "abort"` or `opt-level = "z"` blindly—preserve `unwind`, `overflow-checks = true`, or per-crate `debug-assertions` when correctness or fault reporting requires them.
5. **Target, cache & cross-build guardrails**: Set `CARGO_INCREMENTAL=0` in CI; never share raw `CARGO_TARGET_DIR` across repos (use `sccache` or Cargo 1.91+ `build.build-dir`); never pass `-C target-cpu=native` when cross-compiling; evaluate replacing musl's default allocator with `mimalloc` (`no_thp`) for multithreaded Linux static builds.
6. **Measure before and after**: Record baseline and post-change evidence (`cargo bloat --release --crates`, `cargo build --timings`, `ls -lh`, `file`, `ldd`) for any size, speed, or packaging optimization.

## Reference Routing

| Need | File |
| :--- | :--- |
| Workspace setup, Clippy/rustc anti-slop lints, `#[expect]`-only, `cargo-machete`, `lefthook`, CI lint gate | [references/lint.md](references/lint.md) |
| Error handling (`thiserror` vs `anyhow`), `unsafe` isolation, async/locking traps, API & dependency discipline | [references/coding-and-api.md](references/coding-and-api.md) |
| Cargo profiles (`dev` bloat control, `dist-fast` vs `dist-small`, per-package overrides), linkers (`rust-lld`/`mold`), PGO/BOLT, Nightly `build-std`/`trim-paths` | [references/build-and-profiles.md](references/build-and-profiles.md) |
| `target/` disk & cache governance (`build-dir`, `sccache`), Docker (`cargo-chef` + BuildKit), CI (`rust-cache`), cross-compilation (`musl`+`mimalloc`, `cargo-zigbuild`, `cargo-dist`, Windows `+crt-static`) | [references/target-cache-and-dist.md](references/target-cache-and-dist.md) |

## Golden Verification Gate

For code, workspace, or lint changes:

```bash
cargo fmt --all -- --check \
  && cargo clippy --workspace --all-targets --all-features -- -D warnings \
  && cargo machete \
  && cargo test --workspace
```

Swap `cargo test --workspace` for `cargo nextest run --workspace` when `cargo-nextest` is available.

For packaging, profile, or target changes, also verify artifact size, linkage, and build timing against baseline:

```bash
ls -lh target/<profile>/<bin>
file target/<profile>/<bin>
ldd target/<profile>/<bin>             # expect "not a dynamic executable" for static musl
cargo bloat --release --crates
cargo build --release --timings
```
