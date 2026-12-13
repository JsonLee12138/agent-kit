# Deep Modules & Pragmatic Design Principles

## Core Architecture Calipers

1. **Deep Modules (John Ousterhout)**: Aim for a **small, simple interface** hiding **substantial implementation complexity**. Avoid shallow pass-through modules whose interface is nearly as complex as their body.
2. **Deletion Test**: Imagine deleting the abstraction. If complexity vanishes, it was pure indirection—delete it. Only keep layers whose removal forces complexity to duplicate across N callers.
3. **Seam Rule**: *One adapter means a hypothetical seam; two adapters mean a real one.* Do not introduce interfaces, ports, or provider abstractions until two concrete implementations exist.
4. **Rule of Three**: Tolerate two copies; extract on the third genuine duplication. Wrong abstraction costs far more than slight duplication.

## Pragmatic Principles (Anti-Dogma)

- **KISS & YAGNI**: Solve today's requirement with the fewest moving concepts. Never build plugin hooks, generic registries, or "future-proof" config for imaginary needs.
- **Composition over Inheritance**: Prefer passing small functions/behaviors or composing structs over multi-level class inheritance (`Refused Bequest` smell).
- **Functional Core, Imperative Shell**: Keep business rules pure (inputs -> outputs, trivial to unit test) and push DB/network/clock side effects to thin outer boundaries.
- **Pragmatic SOLID**:
  - **SRP**: Group code that changes for the *same* business reason—do not shatter one 60-line cohesive file into 12 tiny files.
  - **OCP**: Prefer closed, readable `switch` on a discriminated union inside one module over premature polymorphism; switch to plugins only when external callers must extend without editing core.
  - **DIP**: Depend on minimal caller-defined function signatures or narrow interfaces at true system seams (DB, clock, HTTP), not between every internal helper.
