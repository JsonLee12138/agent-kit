# Enterprise (PoEAA), DDD & Integration (EIP) Patterns

> **Complexity gate:** Simple CRUD apps belong on **Transaction Script** or thin service functions + direct SQL/ORM. Adopt full **Domain Model + Aggregates** only when business invariants span multiple entities and constantly evolve.

## Domain & Persistence Architecture (PoEAA)

- **Transaction Script vs Domain Model**:
  - *Transaction Script*: One procedural function per use case. **Default choice** for straightforward business logic.
  - *Domain Model / Functional Core*: Entities + Value Objects encapsulating rich invariants. Use when conditional business rules repeat across endpoints.
- **Active Record vs Data Mapper + Repository**:
  - *Active Record*: Row wrapper + DB methods (Rails/Prisma simple models). Great when schema ~= domain.
  - *Data Mapper / Repository*: Decouples pure domain objects from persistence schema. Use only when domain shape diverges significantly from tables or tests require pure in-memory domain logic.
- **Unit of Work**: Track dirty objects and commit atomically in one transaction (often built into modern ORMs; do not hand-roll unless building a custom persistence layer).
- **DTO (Data Transfer Object)**: Explicit boundary payload for API/RPC contracts. Keep internal DB models separate from public wire schemas to avoid leaking fields or breaking clients.
- **Offline Concurrency**: Prefer **Optimistic Offline Lock** (version/ETag column check on update) over pessimistic DB locks across HTTP requests.

## Domain-Driven Design (DDD)

- **Bounded Context & Ubiquitous Language**: Split large domains at linguistic/ownership boundaries—two contexts may define "Order" or "User" differently.
- **Value Object**: Immutable type compared by attributes (`Money`, `DateRange`, `Email`)—eliminates `Primitive Obsession` and centralizes validation.
- **Aggregate & Aggregate Root**: Smallest consistency boundary modified in one ACID transaction. Keep aggregates **small** (reference other aggregates by ID, not object graph).
- **Domain Event**: Immutable record of a domain fact (`OrderPaid`), used to decouple side effects or cross-context notifications.
- **Context Mapping**: `Anti-Corruption Layer` (shield from messy upstream), `Open Host Service` + `Published Language` (clean public contract), `Separate Ways` (avoid coupling when integration cost exceeds value).

## Enterprise Integration & Messaging (EIP)

- **Point-to-Point vs Publish-Subscribe Channel**: Queue (1 message -> 1 competing consumer) vs Topic (1 event -> N independent subscribers).
- **Dead Letter Channel (DLQ)**: Route poison/repeatedly failing messages out of the main queue with diagnostics instead of blocking healthy traffic.
- **Claim Check**: Store huge payloads (files/blobs) in object storage and send only the reference token over the message bus.
- **Splitter / Aggregator / Scatter-Gather**: Break batch messages into items, process concurrently, and recombine via `Correlation Identifier`.
- **Routing & Reliability**: `Content-Based Router`, `Idempotent Receiver`, `Competing Consumers`, `Wire Tap` (non-invasive observability copy).
