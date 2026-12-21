---
name: simplify-tests
description: Prune low-signal unit-test bloat, eliminate over-mocking, and consolidate brittle implementation-coupled tests into boundary behavior tests. Use when cleaning up redundant or AI-generated test suites, shrinking slow or noisy tests, or aligning existing tests with .test-cases contracts.
---

# Simplify Tests (Test-Suite Ablation & Anti-Slop Pruning)

Keep only tests anchored to caller-observable behavior—tests that fail when intended behavior regresses, pass when internals are refactored, and guard a break no stronger boundary test already catches.

## Hard Rules

- **Green baseline first**: Run the scoped suite before editing. If anything fails or flakes, stop and report.
- **Preserve production logic**: Keep business logic untouched; remove production code only when it was a test-only seam or export (e.g. `_resetForTests`) whose sole callers were deleted tests, and report pre-existing dead code separately.
- **Consolidate sole guards first**: If an over-mocked or implementation-pinned test is the only guard of a real business rule or bug fix, rewrite it into a public boundary test with literal expectations and confirm green before deleting the old unit test.
- **Verify every batch locally**: Re-run tests and project checks after each batch and revert unexpected failures. Do not commit, push, or touch PRs.

## Workflow

### 1. Pin Scope, Baseline & Contract Yardstick

- Use the user-specified files or directory. If no scope is given and the repository has `> 30` test files, propose a module scope and ask before sweeping.
- Run the scoped suite and record baseline **test count, file count, and runtime**.
- Check for a matching `.test-cases/<feature>.md` (or `.artifacts/test-cases/`):
  - If present, use its `[TC-XXX]` rows as the behavior checklist.
  - Otherwise, inventory the module's public entry-point contracts (routes, service methods, persisted state, error codes, critical UI journeys).

### 2. Classify Every Test Against the Pruning Matrix

| Category | Diagnostic Tell | Action |
| :--- | :--- | :--- |
| **Anchored Keep** | Public boundary/integration test (real validation + test DB, mocks only external network/clock/RNG), critical E2E journey, or mock-free complex pure formula/parser/reducer with literal expectations | **Keep** (preserve or add `[TC-XXX]` prefix if `.test-cases/` tracks it) |
| **Depends on Nothing (Slop)** | Assertion-free coverage probe, `toBeDefined` on non-nullable returns, tests type-system/framework/ORM defaults, thin CRUD pass-throughs or getters, or mocks the SUT and asserts the mock | **Delete** |
| **Depends on The Past** | Asserts removed files/exports stay gone or finished migrations stay absent (keep **only** if guarding a closed security or privacy hole) | **Delete** |
| **Duplicate / Subsumed** | Another boundary integration or E2E test already fails on every credible regression this unit test catches | **Delete** (retain the test closest to real callers) |
| **Pinned to Internals (Sole Guard)** | Asserts private state, internal `toHaveBeenCalledWith` call order, large wholesale snapshots, or recomputes expected values via production logic—**but** uniquely covers a real business rule or bug fix | **Rewrite -> Delete** (consolidate into a boundary test with hand-derived literals, update `.test-cases/` if tracked, then delete the old unit test) |

### 3. Break-It-Once Verification on Borderline Cuts

When unsure whether a test is truly subsumed or guards a subtle historical fix (check `git log -S` or `git log --diff-filter=A -- <test-file>`):

1. Make **one** temporary boundary mutation in production code (e.g., `>` to `>=`, off-by-one, or drop a guard/step).
2. Run the surviving boundary test and confirm it fails.
3. Immediately revert the production change and verify `git diff` shows **zero** business-logic edits. If no surviving test catches the break, reclassify as **Pinned to Internals (Sole Guard)**.

### 4. Prune in Small Batches & Sweep Dead Scaffolding

1. Apply rewrites/consolidations and deletions in small, reviewable batches.
2. Delete orphaned mocks, fixtures, snapshot files, test helpers, and test-only production seams made unused by the deleted tests.
3. Re-run the scoped suite and project lint/typecheck after each batch.

### 5. Report

Output a compact summary table of **deleted**, **rewritten/consolidated**, and **kept** items with category reasons, plus before-vs-after test count, file count, runtime, and `git diff --stat`.
