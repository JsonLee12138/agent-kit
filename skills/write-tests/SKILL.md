---
name: write-tests
description: Design QA business test cases (.test-cases/) and write boundary-focused automated tests. Use when deriving test case specs or risk reviews from requirements, adding integration or regression tests, or auditing test suite quality.
---

# Write Tests (QA Case Design & Boundary Testing)

Design verifiable business test cases and write durable automated tests anchored to caller-observable behavior. Author `.test-cases/` documents in the user's or repository's working language.

## Test Case Storage

Resolve the target file path using this priority order (always anchored at repository root unless explicitly overridden):

1. **Explicit override**: Exact path specified in the prompt, or directory declared in repo instruction files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`—e.g. `.artifacts/test-cases/` or `docs/qa/`).
2. **Existing repo-root convention**: Reuse existing `.test-cases/` or `.artifacts/test-cases/` at repository root.
3. **Default fallback**: `<repo-root>/.test-cases/<feature>.md` (monorepo: `<repo-root>/.test-cases/<pkg>-<feature>.md`).

**Living spec rule**: Name files by capability/module, update rows in place, and mark retired cases `[DEPRECATED]`.

## Select Mode

### Mode A · Business Test Case Spec & Risk Review

Use when authoring `.test-cases/` specs from PRDs/issues/PRs, reviewing edge-case coverage, or preparing manual QA plans.

Read [case-design.md](./references/case-design.md).

1. **Surface ambiguity first**: List unclear business rules, boundaries, and assumptions upfront.
2. **Derive cases systematically**: Tag every case with `[EP]`, `[BVA]`, `[ST]`, `[DT]`, or `[NEG]` across all four risk buckets (Auth & Isolation, Input & Encoding, State & Ordering, Concurrency & Resilience), keeping non-happy-path cases **>= 40%**.
3. **Write observable expectations**: Specify concrete status codes, error codes, persisted state, side effects, `Target Layer`, and optional `[HOLDOUT]` tags.
4. **Deliver spec or audit**: Save/update the `.test-cases/` document (or report audit findings and open risks) without modifying source or test code.

### Mode B · Automated Test Authoring & Quality Audit

Use when adding or expanding automated tests for existing code, uncommitted changes, or bug fixes, or auditing test quality.

Read [test-standards.md](./references/test-standards.md) (and consult [case-design.md](./references/case-design.md) when mapping complex business flows or creating a `.test-cases/` spec first).

1. **Inspect existing coverage**: Run and read tests covering the target module; extend coherent boundary suites rather than creating scattered micro-test files.
2. **Target the right layer**: Follow the layering matrix in `test-standards.md` (Boundary Integration by default, minimal E2E and pure mock-free unit tests).
3. **Write anchored assertions**: Pass the **Name-the-Break & Independent Literal** gate for each test, prefixing `[TC-XXX]` when linked to a `.test-cases/` spec.
4. **Verify & report**: Run the suite to confirm green execution. Keep production logic untouched—if tests expose a real production defect, report it rather than silently altering business code or loosening assertions.
