# Concurrency & Async Patterns

Use only when profiling, contention, or correctness requires explicit concurrency coordination. Never invent lock-free or multi-thread machinery when a single-threaded event loop or sequential pipeline meets latency/throughput goals.

## Synchronization & Thread Safety

- **Scoped Locking (RAII)**: Tie lock acquisition/release to lexical scope (`using` / Rust `MutexGuard` / Go `defer mu.Unlock()`) so exceptions/early returns cannot leak locks.
- **Readers-Writer Lock**: Allow concurrent readers and exclusive writer. *Do NOT use when* critical sections are tiny (standard `Mutex` is often faster due to lower overhead) or write-heavy (risks writer starvation).
- **Double-Checked Locking**: Test condition unlocked, acquire lock, re-test before init. *Simpler alternative*: language-native `Once` / `OnceLock` / module-level initialization—hand-rolled DCL is notoriously error-prone across memory models.
- **Balking**: Return/drop immediately if object is in the wrong state (e.g., duplicate button submit, already running job).
- **Guarded Suspension / Condition Variable**: Block until lock + precondition hold. Pair with timeouts to avoid infinite hangs.
- **Monitor Object**: Encapsulate mutex + condition variables inside one synchronized module/struct; keep lock granularity coarse enough to protect invariants, short enough not to hold across I/O.
- **Barrier / Latch**: Wait until N parallel workers reach a sync point before continuing.
- **Thread-Local Storage (TLS)**: Isolate per-thread state (RNG, buffers) to remove contention; watch out for async task-switching leaks (use `AsyncLocalStorage` / context propagation instead in async runtimes).

## Async, I/O & Modern Concurrency Models

- **Structured Concurrency**: Bind child task lifetimes to a parent lexical scope (`Promise.all` / `AbortController`, Go `errgroup`, Kotlin/Swift task groups). Prevents orphaned background tasks and swallowed errors. *Default choice for parallel async work.*
- **Producer-Consumer + Backpressure**: Decouple producers and consumers via a **bounded** queue/channel. Always specify backpressure policy (block, drop oldest, reject/429) — unbounded queues cause OOM.
- **Worker / Thread Pool**: Reuse bounded workers to cap CPU/connection concurrency (semaphore / `p-limit`).
- **Actor Model**: Isolated state + mailbox queue + async message passing (Erlang, Akka). *Do NOT use* for simple request/response CRUD; shines for stateful long-lived entities (chat rooms, IoT sessions).
- **CSP (Channels)**: Communicate by passing messages over typed channels (`Go` goroutines + channels) instead of sharing memory; prefer plain mutexes for protecting simple state structs.
- **Reactor vs Proactor (POSA2)**:
  - *Reactor*: Event demultiplexer (`epoll`/`kqueue`) notifies readiness, user-space performs I/O (Node/libuv, Nginx, Redis).
  - *Proactor*: OS completes async I/O (`io_uring`, IOCP) and fires completion callback.
- **Active Object & Half-Sync/Half-Async**: Decouple async I/O ingress from blocking sync worker pool via queue when mixing fast non-blocking network I/O with blocking DB/CPU drivers.
