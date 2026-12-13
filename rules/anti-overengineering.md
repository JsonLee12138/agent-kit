---
trigger: always_on
description: Prevent speculative abstractions, single-use wrappers, and unrequested configurability using Simplicity First and Deep Modules.
---

# Anti-Overengineering & Deep Modules

- **Simplicity first**: Write the minimum code that solves the current requirement. Add no unrequested features, speculative configurability, extension hooks, or defensive branches for impossible states.
- **Seam rule**: One adapter means a hypothetical seam; two real adapters make a real one. Never extract an interface, factory, or wrapper for a single implementation.
- **Rule of Three**: Do not extract shared abstractions until the third genuine repetition. A good abstraction removes more complexity than it adds.
- **Deletion test**: If deleting an intermediate layer makes complexity vanish rather than reappear across callers, delete it.
