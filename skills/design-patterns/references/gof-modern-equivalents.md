# GoF 23 Patterns: Modern Equivalents & Abuse Gates

In TS, Go, Python, and Rust, over half of GoF patterns collapse into first-class functions, closures, modules, or sum types.

## Creational (5)

| Pattern | Do NOT Use When | Simpler Modern Equivalent | Genuine Use Case & Threshold |
| :--- | :--- | :--- | :--- |
| **Factory Method** | Only 1 concrete type exists | Plain constructor or factory function `createX()` | Subclasses/plugins must override creation in OOP frameworks |
| **Abstract Factory** | Variants are independent or < 2 families | Object literal of factory functions / config map | Must swap a cohesive family of >= 2 coupled UI/OS widgets |
| **Builder** | < 5 params or simple optional fields | Options object with defaults (`{ timeout = 5000 }`) | Step-by-step invariant checks, compile-time typestate, fluent SQL/query DSL |
| **Prototype** | Object is cheap to construct | `structuredClone()`, object spread `{ ...base }`, `Clone` trait | Deep cloning expensive pre-parsed/initialized graphs dynamically |
| **Singleton** | You just need a shared instance | ESM module export, DI container scope, `sync.Once` / `OnceLock` | Almost never as a global class (hurts test isolation) |

## Structural (7)

| Pattern | Do NOT Use When | Simpler Modern Equivalent | Genuine Use Case & Threshold |
| :--- | :--- | :--- | :--- |
| **Adapter** | You control both sides | Change the caller or target directly | Wrapping third-party / legacy APIs behind a clean app seam |
| **Bridge** | Only 1 dimension varies | Direct implementation | Two orthogonal axes (e.g. N shapes x M renderers) multiplying subclasses |
| **Composite** | Flat lists only | Recursive data structure + `map`/tree helper | True nested part-whole trees (ASTs, UI trees, permissions) |
| **Decorator** | Behavior never composes at runtime | Wrapper function, middleware pipeline `compose(a, b)` | Dynamic stacking of orthogonal behaviors on uniform interface |
| **Facade** | Subsystem already has 1-2 simple calls | One exported Deep Module function | Simplifying noisy legacy/SDK APIs for multiple callers |
| **Flyweight** | < thousands of objects or memory is fine | Normal objects; simple `Map` cache | Huge counts of identical immutable intrinsic state (tiles, glyphs, particles) |
| **Proxy** | No access control, lazy load, or caching needed | Direct reference or ES `Proxy` / wrapper fn | RPC stubs, lazy virtual loading, auth guards, rate-limited clients |

## Behavioral (11)

| Pattern | Do NOT Use When | Simpler Modern Equivalent | Genuine Use Case & Threshold |
| :--- | :--- | :--- | :--- |
| **Chain of Responsibility** | Fixed 2-3 sequential checks | Array of middleware functions / early-return pipeline | Dynamic HTTP/event interceptor chains where handlers short-circuit |
| **Command** | Normal synchronous call | Closure `() => doWork()` or plain action object | Undo/redo history, job queues, transactional audit log |
| **Interpreter** | Standard config or < 3 rules | Direct parser / regex / simple `switch` | User-authored DSL, rule engine, AST evaluator |
| **Iterator** | Language already supports iteration | Generator (`function*`), `Iterable`, slices/streams | Custom lazy traversal over graphs, trees, or paginated remote APIs |
| **Mediator** | 2-3 objects calling directly | Parent orchestrator function or shared state | N-to-N UI widgets or chat/room peers with tangled direct refs |
| **Memento** | State is small JSON | `structuredClone` snapshot or immutable state history | Undo stacks without exposing private internal representation |
| **Observer** | 1-to-1 known callback | Direct callback arg or async stream | Decoupled 1-to-N reactive subscriptions (DOM events, pub/sub) |
| **State** | 2 booleans or simple `if` | Tagged union + `switch (state.kind)` | Complex lifecycle with >= 4 states and distinct per-state transitions |
| **Strategy** | Only 1 algorithm exists | Pass a callback function `(a, b) => ...` or `Map` lookup | Multiple interchangeable algorithms with shared multi-method contract |
| **Template Method** | Only 1-2 steps vary | Higher-order function taking hook callbacks | Rigid multi-step framework invariant (prefer composition over subclassing) |
| **Visitor** | Data types change often (new variants frequent) | `switch (node.type)` / pattern matching (ADT) | Stable AST node set with frequently added independent operations |
