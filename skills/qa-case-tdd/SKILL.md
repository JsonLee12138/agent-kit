---
name: qa-case-tdd
description: Drive test-first feature implementation and bug fixes from approved QA business test cases using locked RED assertions and isolated verification. Use when building features, changing business rules, or fixing bugs via TDD or ATDD.
---

# QA Case-Driven TDD (ATDD)

Implement or change business logic test-first against approved QA cases, with human sign-off, `[HOLDOUT]` isolation, locked assertions, and isolated verification.

## Test Case Source & Storage

Resolve the `.test-cases/` file path using this priority order (always anchored at repository root unless explicitly overridden):

1. **Explicit override**: Exact path specified in the prompt, or directory declared in repo instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`—e.g. `.artifacts/test-cases/` or `docs/qa/`).
2. **Existing repo-root convention**: Reuse existing `.test-cases/` or `.artifacts/test-cases/` at repository root.
3. **Default fallback**: `<repo-root>/.test-cases/<feature>.md` (monorepo: `<repo-root>/.test-cases/<pkg>-<feature>.md`).

**Living spec rule**: Name files by capability/module, update rows in place, and mark retired cases `[DEPRECATED]`. Author documents in the user's or repository's working language.

## Workflow

### Phase 1: Lock Business Test Cases (Human Gate, No Code)

- **If an approved `.test-cases/<feature>.md` already exists**: Verify in-scope `TC-XXX` rows have concrete observable expectations and **>= 40%** non-happy-path coverage, then proceed directly to Phase 2.
- **If missing or still `Draft`**:
  1. Surface unclear business rules, boundaries, and assumptions upfront.
  2. Author/complete the case table (`ID | Priority | Method | Scenario | Preconditions | Action & Input | Observable Expected Result | Target Layer`) using `[EP]`, `[BVA]`, `[ST]`, `[DT]`, `[NEG]`, **>= 40%** non-happy-path coverage, and optional `[HOLDOUT]` tags on high-risk edge/security cases.
  3. Save the document, present the table and open risks, and **STOP for human approval/edits** before writing any test or production code.

### Phase 2: Executable Acceptance Tests (Locked RED)

Read [atdd-gates.md](./references/atdd-gates.md) before writing test code.

1. Map approved cases to the target layers defined in `atdd-gates.md` and prefix every test title with its exact case ID (e.g. `[TC-001]`).
2. **Holdout isolation**: Exclude `[HOLDOUT]` cases from Phase 2 visible test files so Phase 3 cannot overfit to them.
3. **Verify genuine RED**: Run the focused suite and confirm failures reflect unimplemented/broken business behavior—not syntax, import, or environment setup errors.

### Phase 3: Minimal Implementation (GREEN + Assertion Lock)

1. Write the smallest production change needed to turn all `[TC-XXX]` tests green (add mock-free unit tests only if a complex pure helper emerges).
2. **Assertion Lock (Anti-Reward-Hacking)**: Never delete, `.skip`, comment out, or weaken Phase 2 assertions, and never hardcode test-input special cases in production code. If a test case itself is flawed, stop and ask the user to update the test case document first.
3. Run the repository's full test and check commands to ensure zero regressions.

### Phase 4: Isolated Context Verification & Holdouts

1. Launch a **fresh-context verification subagent** (prefer `staff-gatekeeper` if available; otherwise a fresh subagent or strictly isolated verification pass).
2. Supply the `.test-cases/` document and `git diff` to verify:
   - Every approved `[TC-XXX]` maps to a real, non-trivial assertion.
   - Zero weakened assertions, skipped tests, or hardcoded shortcuts.
   - Mutation sanity check: breaking the underlying business rule would fail at least one test.
3. Execute all `[HOLDOUT]` cases against the completed implementation; if any fail, fix production code without weakening prior cases.
4. Update case status to `Verified` in the test case document before finishing.
