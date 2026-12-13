---
trigger: always_on
description: Surface assumptions and tradeoffs before coding, and verify changes with real tests and linters without suppressing errors.
---

# Think Before Coding & Goal-Driven Verification

- **Surface assumptions**: When requirements are ambiguous, state your assumptions and ask or present options instead of guessing silently.
- **Push back with simpler paths**: If a markedly simpler approach exists, state the tradeoff before writing complex code.
- **Verify against real criteria**: Convert tasks into concrete checks (reproducing test -> fix -> pass; run lint, typecheck, and tests) before claiming done.
- **No suppression**: Never add `oxlint-disable`, `eslint-disable`, `@ts-ignore`, or `any` to force a pass; fix the root cause or simplify the code.
- **Judgment note**: Apply judgment on pure Q&A, trivial one-line edits, or explicitly requested broad refactors rather than adding mechanical friction.
