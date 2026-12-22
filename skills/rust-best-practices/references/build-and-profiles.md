# Build Profiles, Linkers, PGO & Reproducibility

Tune compilation profiles, linkers, and advanced codegen options based on explicit goals—throughput, binary size, assurance, or reproducibility.

## Dev Profile Bloat & Stack Control

Default `[profile.dev]` emits full DWARF (`debug = 2`), which routinely bloats `target/` to 10–30 GB+ (and 150 GB+ on large test suites). Trim dev debug info and split where supported:

```toml
[profile.dev]
debug = "line-tables-only"   # or debug = 0; override ad hoc via CARGO_PROFILE_DEV_DEBUG=line-tables-only
split-debuginfo = "unpacked" # macOS/Linux: keeps debug info out of final executable
# opt-level = 1              # Enable only if deep recursion overflows stack in unoptimized debug builds
```

## Dedicated Release Profiles (`[profile.dist]`)

Keep everyday `[profile.release]` fast and predictable; isolate expensive distribution settings under a custom profile that inherits from `release`:

```toml
# Throughput-focused (services, compilers, compute)
[profile.dist-fast]
inherits = "release"
opt-level = 3
lto = "thin"                 # Near fat-LTO speed at a fraction of compile time; use "fat" only when measured worthwhile
codegen-units = 1            # Fewer units enable better inlining & keep unrelated edits from reshuffling hot codegen
strip = "symbols"            # Use "debuginfo" + split-debuginfo if production crash symbolication is required

# Size-focused (CLIs, edge, Wasm)
[profile.dist-small]
inherits = "release"
opt-level = "z"              # Always benchmark against "s"—LLVM sometimes yields smaller AND faster code with "s"
lto = "fat"
codegen-units = 1
panic = "abort"              # Removes unwinding tables; see caveat below
strip = true
```

- **`panic = "abort"` caveat**: Skips `Drop` destructors and breaks `std::panic::catch_unwind`. Keep default `unwind` for kernels, plugin hosts, or servers that must catch and report panics rather than aborting the process.
- **Stage overrides via CLI**: For multi-stage builds where an intermediate binary only needs to be fast enough, skip full LTO with `--config profile.release.lto=false --config profile.release.codegen-units=16`.
- **Keep build scripts cheap**: Prevent heavy LTO/optimization from being wasted on `build.rs` and proc-macros:

```toml
[profile.dist-fast.build-override]
opt-level = 0                # or 1 for heavy codegen proc-macros
```

## Safety Checks in Release (High-Assurance Code)

When silent integer wraparound or invariant violations are unacceptable, enable checks selectively instead of blindly trusting default release semantics:

```toml
[profile.release]
overflow-checks = true

# Keep debug assertions and null/alignment checks on critical unsafe crates
[profile.release.package.<unsafe-core-crate>]
debug-assertions = true
```

## Linkers

- **Rust 1.90+ Linux default**: `x86_64-unknown-linux-gnu` enables `rust-lld` by default—do not add redundant `-fuse-ld=lld` flags unless overriding an older toolchain or explicitly opting out via `-C linker-features=-lld`.
- **`mold` for large local Linux workspaces**: When linking still dominates iteration time:

```toml
# .cargo/config.toml
[target.x86_64-unknown-linux-gnu]
linker = "clang"
rustflags = ["-C", "link-arg=-fuse-ld=mold"]
```

## Target CPU & PGO / BOLT

- **Microarchitecture**: `-C target-cpu=native` is valid **only** when building and running on the same machine. For fleet distribution, target an explicit baseline (e.g., `-C target-cpu=x86-64-v3`). **Never** use `native` when cross-compiling—host instructions can crash the target with `SIGILL`.
- **PGO workflow** (manual or via `cargo-pgo` for PGO + BOLT):
  1. Build instrumented binary: `RUSTFLAGS="-C profile-generate=/tmp/pgo" cargo build --release`
  2. Run a representative workload to produce `.profraw` files.
  3. Merge profiles (`rustup component add llvm-tools`): `llvm-profdata merge -o /tmp/pgo/merged.profdata /tmp/pgo`
  4. Rebuild: `RUSTFLAGS="-C profile-use=/tmp/pgo/merged.profdata" cargo build --release`
- **Practical PGO caveats**:
  - Combine PGO with `lto = "thin"` and `codegen-units = 16` for dramatically faster parallel builds that closely approach fat-LTO runtime speed.
  - Pass `-Cllvm-args=-pgso=false` if LLVM's profile-guided size optimization hurts cold paths hit by unseen inputs.
  - When cross-compiling, the instrumented binary **must run on the target architecture** to collect `.profraw` data.

## Nightly Extreme Size & Reproducibility

- **Extreme binary shrinking (nightly, unstable)**:
  - Add `rust-src` and rebuild std with the active profile: `-Z build-std=std,panic_abort`.
  - Strip location metadata and `Debug` formatters: `RUSTFLAGS="-Zlocation-detail=none -Zfmt-debug=none"`.
  - *Caveat*: Breaks `dbg!()`, `unwrap()` failure details, and file/line info in panics.
- **Byte-for-byte reproducibility (nightly `trim-paths`)**:
  - Enable `cargo-features = ["trim-paths"]` in `Cargo.toml` and `trim-paths = "all"` in the release profile to scrub local source paths from outputs and debug info.
  - Add `-Clink-arg=-Wl,--build-id=sha1` when deterministic build IDs are needed for caching or verification.
- **Avoid UPX by default**: Binary packers trigger antivirus false positives, add startup decompression overhead, and break shared memory page mapping.

## Live Upstream Docs

- The Cargo Book — Profiles: https://doc.rust-lang.org/cargo/reference/profiles.html
- The Cargo Book — Configuration: https://doc.rust-lang.org/cargo/reference/config.html
- The rustc Book: https://doc.rust-lang.org/rustc/
- The Rust Performance Book: https://nnethercote.github.io/perf-book/
- `min-sized-rust`: https://github.com/johnthagen/min-sized-rust
