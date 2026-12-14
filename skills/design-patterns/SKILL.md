---
name: design-patterns
description: Software design pattern reference and anti-overengineering gatekeeper. Use when explaining or comparing patterns, or when evaluating whether a pattern is warranted during coding or refactoring.
---

# Design Patterns (Gatekeeper & Reference)

Keep code direct and flat by default. Patterns are **last-resort tools for verified complexity**, never starting templates.

## Select Mode

### Mode A · Explanation & Architecture Research
When asked to explain, compare, or survey patterns, read only the matching domain file(s) from [Reference Routing](#reference-routing) and answer concisely with tradeoffs and when **not** to use each pattern.

### Mode B · Implementation & Refactoring Gatekeeper (Default in Coding)
1. **Default = No pattern.** Write straightforward functions, modules, and data structures first.
2. **Activation gate**: Introduce a pattern only when at least one holds **today** (never speculatively):
   - >= 2 real concrete variants already exist;
   - 3rd genuine repetition (Rule of Three);
   - A concrete structural smell (e.g., `Repeated Switches`, `Shotgun Surgery`);
   - Hard concurrency, distributed consistency, or resilience requirements.
3. **Modern equivalent check**: Read [references/deep-modules-principles.md](references/deep-modules-principles.md) and [references/gof-modern-equivalents.md](references/gof-modern-equivalents.md) first—prefer functions, closures, lookup maps, modules, and discriminated unions over GoF class trees.
4. **Domain lookup**: Load **only** the matching domain file below.
5. **Design verification gate**: Before finalizing any introduced pattern, read [references/verification-gate.md](references/verification-gate.md) and pass both its pre-introduction justification and post-design ablation audit.

## Reference Routing

| Need | File |
| :--- | :--- |
| Smell / problem -> simpler alternative -> pattern escalation | [references/decision-matrix.md](references/decision-matrix.md) |
| Deep modules, Deletion Test, Seam rule, pragmatic SOLID/YAGNI | [references/deep-modules-principles.md](references/deep-modules-principles.md) |
| GoF 23 patterns vs modern TS/Go/Python/Rust equivalents | [references/gof-modern-equivalents.md](references/gof-modern-equivalents.md) |
| Async, locking, event loops, Actor/CSP, backpressure | [references/concurrency.md](references/concurrency.md) |
| Cloud resiliency, microservices, distributed consensus & logs | [references/distributed-cloud.md](references/distributed-cloud.md) |
| PoEAA, DDD tactical/strategic, Enterprise Integration (EIP) | [references/enterprise-ddd.md](references/enterprise-ddd.md) |
| Frontend state, rendering architectures, UI component patterns | [references/frontend-ui.md](references/frontend-ui.md) |
| LLM workflows, RAG, tool use, multi-agent orchestration | [references/ai-agentic.md](references/ai-agentic.md) |
| Pre-introduction justification & post-design ablation gate | [references/verification-gate.md](references/verification-gate.md) |
