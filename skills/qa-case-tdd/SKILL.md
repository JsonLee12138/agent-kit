---
name: qa-case-tdd
description: Design QA business test cases before coding and drive outside-in acceptance TDD against locked assertions instead of unit-test bloat. Use when building features, changing business rules, or fixing business-logic bugs where functional stability matters; skip pure refactors, typo fixes, or isolated math-only helpers.
---

# QA Case-Driven TDD (ATDD)

Design verifiable business test cases from a QA engineer's perspective before writing code, lock them as boundary acceptance tests, implement minimal production code to pass them, and verify in an isolated context. Author test case documents in the user's or repository's working language.

## Test Case Storage

Resolve the target file path using this priority order (always anchored at repository root unless explicitly overridden):

1. **Explicit override**: Use the exact path specified in the prompt, or the directory declared in repo instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`—e.g. `.artifacts/test-cases/` or `docs/qa/`).
2. **Existing repo-root convention**: Otherwise, if `.test-cases/` or `.artifacts/test-cases/` already exists at the repository root, reuse it instead of creating a competing directory.
3. **Default fallback**: Store at repository root `.test-cases/<feature>.md` (in a monorepo, keep them unified at repo root as `.test-cases/<pkg>-<feature>.md`).

**Living spec rule**: Name files by capability/module and update them in place as requirements evolve. Never spawn `v2`/`fix` duplicate files; commit to Git unless the repo gitignores it.

## Workflow

### Phase 1: Business Test Case Design (No Code)

Read [design-methods.md](./references/design-methods.md) before authoring cases.

1. **Surface ambiguity first**: List unclear business rules, boundaries, and assumptions upfront—never silently invent product behavior.
2. **Apply QA design techniques**: Tag every case with its primary derivation method:
   - `[EP]` Equivalence Partitioning (valid + invalid classes)
   - `[BVA]` Boundary Value Analysis (min-1, min, max, max+1, empty, zero)
   - `[ST]` State Transition (valid paths + illegal state jumps)
   - `[DT]` Decision Table / Pairwise (when >= 3 interacting factors exist)
   - `[NEG]` Negative / Auth / Idempotency / Concurrency / External Failure
3. **Enforce coverage & precision**:
   - Non-happy-path cases (`[BVA]`, `[ST]`, `[NEG]`, invalid `[EP]`) must be **>= 40%** of total cases.
   - Require concrete, observable expected outcomes (HTTP status, error code, persisted state, side effects); ban vague wording like "works properly" or "shows error".
   - Support optional `[HOLDOUT]` tag on high-risk edge/security cases to withhold from Phase 2/3 and run only in Phase 4.
4. **Hard Gate**: Save the test case document, present the case table and open risks, and **STOP for human approval/edits**. Write zero test or production code before confirmation.

### Phase 2: Executable Acceptance Tests (Locked RED)

Read [mapping-rules.md](./references/mapping-rules.md) before writing test code.

1. **Respect test layering**:
   - **Boundary Integration (~70–80%, default)**: Test API routes, controllers, services, or use-case entry points against real validation and a real/test/in-memory DB. Mock only external network/third-party I/O.
   - **E2E (~10–20%)**: Cover only UI-critical journeys where browser wiring or client state is the risk.
   - **Pure Unit (<= 10%)**: Mock-free tests strictly for complex deterministic formulas, parsers, or state reducers.
   - **Do not write**: Unit tests for thin CRUD pass-throughs, getters/setters, private helpers, or framework behavior.
2. **1:1 Traceability**: Prefix every automated test title with its case ID (e.g. `[TC-001]`).
3. **Holdout isolation**: Exclude `[HOLDOUT]` cases from Phase 2 visible test files so the coding loop cannot overfit to them.
4. **Verify genuine RED**: Run the focused test suite and confirm failures reflect unimplemented/broken business behavior—not syntax, import, or environment setup errors.

### Phase 3: Implement Against Locked Cases (GREEN)

1. Write the smallest production change needed to turn all `[TC-XXX]` tests green (add mock-free unit tests only if a complex pure helper emerges).
2. **Assertion Lock (Anti-Reward-Hacking)**: Never delete, `.skip`, comment out, or weaken assertions locked in Phase 2, and never hardcode test-input special cases in production code. If a test case itself is flawed, stop and ask the user to update the test case document first.
3. Run the repository's full test and check commands to ensure zero regressions.

### Phase 4: Isolated Context Verification

1. Launch a **fresh-context verification subagent** (prefer `staff-gatekeeper` if available in the host environment; otherwise use a standard fresh-context subagent, or a strictly isolated verification pass if subagents are unavailable).
2. Provide the test case document and `git diff` to verify:
   - Every approved `[TC-XXX]` maps to a real, non-trivial assertion.
   - Zero weakened assertions, skipped tests, or hardcoded shortcuts.
   - Mutation sanity check: breaking the underlying business rule would cause at least one test to fail.
3. Execute any `[HOLDOUT]` cases against the completed implementation; if any fail, fix production code without weakening prior cases.
4. Update case status in the test case document before finishing.

## Hard Rules

- **No code before case sign-off**: Phase 1 ends at human review.
- **>= 40% non-happy-path**: Never ship happy-path-only case lists.
- **Test contracts, not internals**: Prefer boundary integration over heavily mocked unit tests.
- **Real RED first**: Confirm tests fail for the right reason before writing production code.
- **Locked assertions**: Never move goalposts in Phase 3; revise the spec with the user first.
- **Independent Phase 4 audit**: Never trust the same coding context to grade its own work alone.
