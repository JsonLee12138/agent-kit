# Coding Guardrails

Pragmatic engineering constraints to prevent AI over-engineering, speculative abstractions, and drive-by edits.

> **Judgment note:** For trivial one-line edits, pure Q&A, or explicitly requested architectural refactors, use judgment rather than applying friction mechanically.

## 1. Think Before Coding
- **State assumptions explicitly.** If a requirement is ambiguous, name what is unclear and ask or present options instead of guessing silently.
- **Surface tradeoffs.** If a simpler approach exists, state it and push back before writing complex code.

## 2. Simplicity First & Deep Modules
- **Minimum code that solves the current requirement.** No unrequested features, speculative configurability, hooks, or defensive branches for impossible states.
- **One adapter means a hypothetical seam; two real adapters make a real one.** Never extract an interface, factory, or wrapper for a single implementation.
- **Rule of Three:** Do not extract shared abstractions until the third genuine repetition. A good abstraction removes more complexity than it adds.
- **Deletion Test:** If deleting an intermediate layer makes complexity vanish rather than reappear across callers, delete it.

## 3. Surgical Changes
- **Touch only what the task requires.** Every changed line must trace directly to the user's request.
- **No drive-by refactoring.** Do not reformat, rename, or "improve" unrelated adjacent code or comments.
- **Clean up only your own mess.** Remove imports, variables, or helpers made unused by *your* edits; leave pre-existing dead code alone unless asked.

## 4. Goal-Driven Verification
- **Verify against real criteria before claiming done.** Turn tasks into concrete checks (reproducing test -> fix -> pass; run lint, typecheck, and tests).
- Never silence linters or type errors (`oxlint-disable`, `eslint-disable`, `@ts-ignore`, `any`) to force a pass; fix the root cause or simplify the code.
