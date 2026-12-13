# Distributed, Cloud-Native & Microservices Patterns

> **Anti-overengineering rule:** A well-structured **Modular Monolith** beats premature microservices. Only adopt distributed patterns when network boundaries, independent scaling, or multi-node fault tolerance already exist.

## Resiliency & Availability

- **Timeout + Retry (with Exponential Backoff & Jitter)**: Every remote call needs an explicit deadline. Retry **only idempotent** operations on transient errors (`429`/`503`/network reset); never retry non-idempotent POSTs without an idempotency key.
- **Circuit Breaker**: Fail fast when downstream error rate trips a threshold, avoiding cascading thread/connection exhaustion. *Do NOT add* to in-process calls or low-traffic internal tools where simple timeouts suffice.
- **Bulkhead**: Isolate connection/worker pools per tenant or downstream dependency so one slow dependency cannot starve the whole process.
- **Rate Limiting & Queue-Based Load Leveling**: Smooth burst traffic with token bucket / bounded queue; reject early (`429`) when saturated.
- **Valet Key**: Issue short-lived, scoped pre-signed URLs/tokens so clients upload/download directly to object storage instead of proxying bytes through app servers.

## Data Consistency & Service Boundaries

- **Transactional Outbox (+ Inbox / CDC)**: Commit domain state and outbox event in the **same local ACID transaction**, then relay to broker via polling or log tailing (Debezium). *Prefer over 2PC* across microservices.
- **Idempotent Receiver**: Deduplicate message/API delivery using unique `idempotencyKey` / processed-event table.
- **Saga (Choreography vs Orchestration)**: Sequence of local transactions + compensating actions for multi-service workflows. *Do NOT use* if data can live in one database transaction. Prefer **Orchestration** when >3 steps or failure recovery needs visibility.
- **CQRS & Event Sourcing**: Separate read projections from write models (`CQRS`), or store immutable event logs (`Event Sourcing`). *High complexity tax*: only justify when read/write scaling, audit trails, or temporal replay genuinely require it—never for normal CRUD.
- **Strangler Fig & Anti-Corruption Layer (ACL)**: Migrate legacy monoliths incrementally behind routing (`Strangler Fig`), and isolate legacy/external schemas behind a translation adapter (`ACL`) so foreign models do not pollute your domain.
- **API Gateway & BFF (Backends for Frontends)**: Centralize cross-cutting edge concerns (`Gateway Offloading/Routing`), or tailor thin aggregation backends per client shape (`BFF`).

## Distributed Consensus & Storage Internals (Unmesh Joshi)

- **Write-Ahead Log (WAL) + Segmented Log**: Append mutations sequentially to disk before in-memory mutation for durability; split into segments for retention (`Low-Water Mark`) and commit tracking (`High-Water Mark`).
- **Leader/Followers + Majority Quorum + Generation Clock**: Replicate state via primary leader, require `N/2 + 1` quorum, and attach monotonically increasing term/epoch numbers to fence stale partitioned leaders.
- **Lease & HeartBeat**: Time-bounded leadership/lock grants that auto-expire on node partition; verify clocks or use `Clock-Bound Wait` / `Hybrid Clock` / `Lamport Clock` for causal ordering.
- **Version Vector / Versioned Value**: Track causality and detect concurrent conflicts in leaderless/multi-leader stores.
- **Singular Update Queue**: Serialize state mutations through one single-threaded event queue/loop to eliminate multi-thread lock contention.
