# Rust Workspace, Lint & Quality Gate

Unified static quality stack for Rust projects: **rustfmt + Clippy (pedantic + anti-slop restriction lints) + cargo-machete + lefthook**.

## Hard Rules

1. **Single lint source (`Cargo.toml`)**: Define lint policy in root `Cargo.toml` under `[workspace.lints]` (or `[lints]` for single-crate repos). Never scatter crate-level `#![deny(...)]` / `#![allow(...)]` attributes across `lib.rs` or `main.rs`.
2. **Member crates must opt in**: Cargo does not inherit `[workspace.lints]` implicitly—every member crate's `Cargo.toml` must include `[lints] workspace = true`.
3. **Pin the toolchain (`rust-toolchain.toml`)**: Commit `rust-toolchain.toml` with `profile = "minimal"` and `components = ["rustfmt", "clippy"]` so local and CI runs use identical `rustc`/`clippy` versions.
4. **Ban `#[allow(...)]`; require `#[expect(..., reason = "...")]`**: Enable `clippy::allow_attributes`, `clippy::allow_attributes_without_reason`, and `rustc`'s `unfulfilled_lint_expectations` as `deny` so stale suppressions fail CI automatically. Fix root causes instead of silencing lints.

## Workspace Hygiene

Use `resolver = "3"` (Rust 2024 edition default) and treat `[workspace.dependencies]` as the single third-party allowlist so members reference external crates exclusively via `name.workspace = true`:

```toml
[workspace]
resolver = "3"
members = ["crates/*"]

[workspace.package]
edition = "2024"

[workspace.dependencies]
# Centralize versions and feature flags here
serde = { version = "1", default-features = false, features = ["derive"] }
```

## Root `Cargo.toml` & `clippy.toml` Setup

> **Lint group priority gotcha:** Lint groups (`all`, `pedantic`) **must** set `priority = -1` so individual overrides do not fail with Cargo lint priority collisions.

Configure root `Cargo.toml`:

```toml
[workspace.lints.rust]
unsafe_code = "deny"
dead_code = "deny"
unreachable_pub = "warn"
unsafe_op_in_unsafe_fn = "deny"
unfulfilled_lint_expectations = "deny"

[workspace.lints.clippy]
all = { level = "deny", priority = -1 }
pedantic = { level = "warn", priority = -1 }
# Anti-slop: block panic/stub shortcuts in production code
unwrap_used = "deny"
expect_used = "deny"
panic = "deny"
todo = "deny"
unimplemented = "deny"
dbg_macro = "deny"
wildcard_imports = "deny"
indexing_slicing = "warn"
# Anti-suppression: force expirable #[expect(..., reason = "...")]
allow_attributes = "deny"
allow_attributes_without_reason = "deny"
```

Opt in inside every member crate (`crates/<name>/Cargo.toml`):

```toml
[lints]
workspace = true
```

> **Test allowance gotcha:** Add a root `clippy.toml` so tests do not need suppression attributes when `--all-targets` runs:

```toml
allow-unwrap-in-tests = true
allow-expect-in-tests = true
allow-indexing-slicing-in-tests = true
```

### Custom Project Lints & Policy Checks (When Needed)

- Use `dylint` for custom project-specific Rust lints.
- Use `cargo-deny` when license, security advisory, or duplicate-crate policies must be enforced in CI.

## Repo-Wide Dead Code & Unused Dependencies

- `rustc`'s `dead_code` + `unreachable_pub` catch unused internal items and over-broad `pub` visibility.
- Pair with **`cargo-machete`** (`cargo install cargo-machete`) to detect unused dependencies in `Cargo.toml` fast on stable Rust (use `cargo-udeps` on nightly only when deeper compiler-backed precision is needed).
- Delete reported unused code and dependencies rather than ignoring them; only add `[package.metadata.cargo-machete] ignored = [...]` for intentional macro or build-script dependencies with a comment explaining why.

## Git Hooks & Golden CI Gate

Configure `lefthook.yml` (`lefthook install`) for fast pre-commit checks:

```yaml
pre-commit:
  commands:
    fmt:
      glob: "*.rs"
      run: cargo fmt -- --check
    clippy:
      glob: "*.rs"
      run: cargo clippy --workspace --all-targets -- -D warnings
```

Standard `ci` target (`justfile` or `Makefile`):

```bash
cargo fmt --all -- --check \
  && cargo clippy --workspace --all-targets --all-features -- -D warnings \
  && cargo machete \
  && cargo test --workspace
```

Swap `cargo test --workspace` for `cargo nextest run --workspace` when `cargo-nextest` is used.

Verify the full `ci` gate passes before finishing any task.
