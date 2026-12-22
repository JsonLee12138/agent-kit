# `target/` Governance, Docker/CI Caching & Cross-Compilation

Manage disk bloat, speed up container/CI pipelines, and produce portable static binaries without toolchain pitfalls.

## Local `target/` Disk & Cache Governance

- **Decouple intermediate artifacts with `build.build-dir` (Cargo 1.91+)**: Move heavy, high-churn intermediate artifacts out of project directories (or onto fast scratch/tmpfs storage) using path templates:

```toml
# ~/.cargo/config.toml or .cargo/config.toml
[build]
build-dir = "{cargo-cache-home}/build/{workspace-path-hash}"
```

  > **Layout caveat (Cargo 1.92+):** Internal `build-dir` layout is organized by build unit rather than flat `deps/` folders. Never hardcode paths like `target/release/deps/...` in scripts; parse `cargo build --message-format=json` instead.

- **Never share a raw `CARGO_TARGET_DIR` across different repos**: Differing `RUSTFLAGS` and feature sets trigger lock contention and cache thrashing. Use **`sccache`** (`RUSTC_WRAPPER=sccache`) to share compiled artifacts safely across projects.
- **Cleanup & GC**:
  - Cargo's global `~/.cargo` cache has built-in automatic GC; tune it in `~/.cargo/config.toml`:
    ```toml
    [cache]
    auto-clean-frequency = "1 day"
    ```
  - Inspect before wiping project artifacts with `cargo clean --dry-run --verbose`, or prune stale profile builds with `cargo-sweep`.

## Docker & CI Caching

- **Disable incremental compilation in CI and one-off releases**: Set `CARGO_INCREMENTAL=0` (or `incremental = false`). Incremental caches bloat disk/cache uploads and slow cold builds.
- **Pin toolchains and lock dependencies**: Pin Rust base image minor versions (avoid floating `rust:latest`) and `rust-toolchain.toml` so compiler upgrades do not silently invalidate caches; pass `--locked` to `cargo install` and `cargo build`.
- **GitHub Actions**: Prefer `Swatinem/rust-cache` over raw `actions/cache` on `target/`—it strips transient artifacts so cache restore never takes longer than compiling.
- **Docker multi-stage pattern (`cargo-chef` + BuildKit cache mounts)**:

```dockerfile
# syntax=docker/dockerfile:1
FROM rust:1.92-slim AS chef
RUN cargo install --locked cargo-chef
WORKDIR /app

FROM chef AS planner
COPY . .
RUN cargo chef prepare --recipe-path recipe.json

FROM chef AS builder
COPY --from=planner /app/recipe.json recipe.json
RUN --mount=type=cache,target=/usr/local/cargo/registry,sharing=locked \
    --mount=type=cache,target=/usr/local/cargo/git,sharing=locked \
    --mount=type=cache,target=/app/target,sharing=locked \
    cargo chef cook --release --recipe-path recipe.json

COPY . .
# CRITICAL: BuildKit cache mounts are NOT committed to the image layer.
# Copy the compiled binary out of /app/target inside the same RUN instruction.
RUN --mount=type=cache,target=/usr/local/cargo/registry,sharing=locked \
    --mount=type=cache,target=/usr/local/cargo/git,sharing=locked \
    --mount=type=cache,target=/app/target,sharing=locked \
    cargo build --release --locked --bin app && \
    cp /app/target/release/app /usr/local/bin/app

FROM debian:bookworm-slim AS runtime
COPY --from=builder /usr/local/bin/app /usr/local/bin/app
CMD ["app"]
```

## Cross-Compilation, Static Linking & Allocators

### Linux `musl` vs `glibc`

| Target | When to Choose | Key Caveat |
| :--- | :--- | :--- |
| `*-unknown-linux-musl` | Alpine, `scratch`, or fully static distro-independent binaries | Default musl `malloc` bottlenecks severely under multithreaded contention |
| `*-unknown-linux-gnu.<ver>` via `cargo-zigbuild` | Need glibc ecosystem (NSS DNS, C deps) without `GLIBC_X.XX not found` | Pin an older floor explicitly (e.g., `cargo zigbuild --release --target x86_64-unknown-linux-gnu.2.17`) |

- **`cargo-zigbuild`**: Uses Zig's bundled libc headers and cross-linkers for zero-Docker cross-compilation across Linux/musl/glibc targets (`cargo zigbuild --release --target x86_64-unknown-linux-musl`).
- **Replacing the global allocator on `musl`**:
  - Prefer **`mimalloc`** for compact, fast multithreaded allocation:
    ```toml
    [dependencies]
    mimalloc = { version = "0.1", features = ["no_thp"] } # avoids kernel THP compaction latency spikes
    ```
    ```rust
    #[global_allocator]
    static GLOBAL: mimalloc::MiMalloc = mimalloc::MiMalloc;
    ```
  - **`tikv-jemallocator` caveat**: Hardcodes page size at build time, causing issues on ARM64 environments with mixed 4K/16K/64K page sizes.
  - **Zero-C-compiler caveat**: `mimalloc` compiles C sources; if a build or bootstrap strictly forbids a C compiler, omit or stub it for that stage.

### Windows & Multi-Platform CLI Releases

- **Windows static CRT**: Eliminate target `VCRUNTIME*.dll` dependencies via `.cargo/config.toml`:
  ```toml
  [target.x86_64-pc-windows-msvc]
  rustflags = ["-C", "target-feature=+crt-static"]
  ```
- **Release matrices & installers**: Use **`cargo-dist`** (`axodotdev/cargo-dist`) to generate CI workflows, precompiled archives across Linux/macOS/Windows, and Homebrew/shell/npm installers.
