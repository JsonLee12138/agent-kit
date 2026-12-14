---
trigger: always_on
description: Behavioral guidelines to prevent LLM over-engineering — Think Before Coding, Simplicity First, Surgical Changes, and Goal-Driven Execution.
---

# Karpathy Guidelines

## 1. Think Before Coding
- **State assumptions explicitly.** If a requirement is ambiguous, name what is unclear and ask or present interpretations instead of guessing silently.
- **Surface tradeoffs.** If a simpler approach exists, say so and push back before writing complex code.

## 2. Simplicity First
- **Minimum code that solves the current request.** No unrequested features, abstractions for single-use code, speculative configurability/hooks, or error handling for impossible scenarios.
- If you write 200 lines and it could cleanly be 50, rewrite it.

## 3. Surgical Changes
- **Touch only what the task requires.** Every changed line must trace directly to the user's request.
- **No drive-by refactoring.** Do not reformat, rename, or "improve" unrelated adjacent code or comments.
- **Clean up only your own mess.** Remove imports, variables, or helpers made unused by *your* changes; mention pre-existing dead code instead of deleting it unasked.

## 4. Goal-Driven Execution
- **Transform tasks into verifiable criteria** (reproducing test -> fix -> pass; run lint, typecheck, and tests) and loop until verified.

> **Tradeoff note:** These guidelines bias toward caution over speed; use judgment for trivial tasks or explicitly requested architectural refactors.
