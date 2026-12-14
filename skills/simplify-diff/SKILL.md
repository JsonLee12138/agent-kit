---
name: simplify-diff
description: Simplify uncommitted or branch diffs via an ablation study—inlining one-use helpers, removing speculative abstractions, and verifying each batch against tests and lint.
---

# Simplify Diff (Ablation Study)

Cut the current diff down to the smallest, clearest, robust change by testing each addition with an **ablation study**: remove it, run checks, and keep only what earns its place.

## Hard Rules

- **Preserve behavior**: Simplify only; never add features, alter public APIs, or fix unrelated bugs (report out-of-scope findings separately).
- **Strict diff scope**: Touch only code added or modified by the current change. Never refactor surrounding codebase files.
- **Verify every batch**: Run the project's checks (prefer `vp check && knip && vp test`; otherwise project lint, typecheck, dead-code check, and tests) after each cut batch. If a cut breaks behavior, revert it immediately—that piece is now proven needed. If no test covers a removed piece, reason through reachable edge cases explicitly or keep it; never treat an uncovered passing test run as proof that a guard was unneeded.
- **Clarity over line golf**: Never collapse readable branches into dense nested ternaries or cryptic one-liners. Target the fewest concepts a reader must hold.
- **Local only**: Never commit, push, or touch PRs.

## Workflow

1. **Pin the diff**: Use `git diff HEAD` for uncommitted changes, or `git merge-base HEAD origin/<default>` for a branch diff. Read the diff and surrounding context, and write a one-sentence goal as your yardstick.
2. **Inventory & ablate**: Test each added piece against the table below:

| Added Piece | Ablation Move | Keep Only If |
| :--- | :--- | :--- |
| New helper / function | Inline at call site | Called >= 2 places, or name explains non-obvious intent |
| Wrapper / abstraction layer | Call target directly | Hides real complexity or 2+ concrete implementations |
| Option / config / param | Hardcode the single used value | An actual caller passes a different value today |
| Type / interface / generic | Use inferred or existing type | Exported publicly, or inference produces wrong/worse types |
| Branch / guard / `try-catch` | Delete and run tests | Guards reachable real-world input or failure |
| New file / module | Merge into sole consumer | Multiple consumers or distinct responsibility |
| New dependency | Replace with existing util / few lines | Handles hard edge cases (crypto, timezones, parsing) |
| Duplicate logic | Reuse existing repo util | Grep confirms no equivalent exists |
| Comment | Delete it | Explains *why* (constraint/workaround), not *what* |
| Unrelated edit | Revert it | Never keep drive-by churn |

3. **Apply in small batches & verify**: Cut -> run checks -> revert broken cuts -> repeat.
4. **Report**: Output a compact table of kept/cut items with reasons, plus `git diff --stat` before vs after.
