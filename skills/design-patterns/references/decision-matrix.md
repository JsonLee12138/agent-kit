# Decision Matrix: Problem -> Simpler Alternative -> Pattern

Always try the **Simpler Modern Alternative** first. Escalate to the **Candidate Pattern** only when its activation threshold is met today.

| Concrete Problem / Smell | Do NOT Reach For Immediately | Simpler Modern Alternative | Escalate To Pattern When |
| :--- | :--- | :--- | :--- |
| Growing `switch` / `if-else` by type | Full Strategy + Factory class hierarchy | Lookup table (`Record<Type, Fn>`) or tagged union `switch` | `Repeated Switches` across >= 3 modules or extensible plugins |
| Swapping one dependency for tests | Abstract Factory + DI container | Pass function/object parameter directly (`fn(arg, dep)`) | >= 2 real runtime implementations exist (real seam) |
| Many optional constructor params | GoF Builder + Director | Options object `{ host, port = 8080 }` with defaults | Multi-step validation, fluent DSL, or invariant assembly |
| Cross-cutting logging / auth / retry | Deep Decorator class tree | Higher-order function / middleware array / wrapper fn | Dynamic runtime stacking across uniform interface |
| Complex subsystem calls scattered | Heavy Microservices / ESB | One Deep Module facade function hiding 3–5 internal steps | Multiple callers repeatedly orchestrate the same steps |
| Global shared state / config | Classical `Singleton` class | Module-level singleton export (ESM/Go/Rust `OnceLock`) | Almost never; pass explicit context instead |
| Event notifications across modules | Heavy Event Bus / Broker | Direct function callback or typed `EventTarget`/emitter | Truly decoupled 1-to-N subscribers or async queue needed |
| Simple CRUD persistence | Full DDD Aggregates + CQRS + ES | Direct SQL/ORM query module + Transaction Script | Complex invariants, concurrent writes, or read/write scale split |
| Transient network failures | Custom retry loops everywhere | `fetch` wrapper with bounded retry + jitter + timeout | Downstream cascades -> `Circuit Breaker` + `Bulkhead` |
| Multi-step AI task | Autonomous multi-agent swarm | Single prompt or deterministic `Prompt Chaining` + code checks | Unpredictable branching / parallel synthesis -> `Orchestrator` |
