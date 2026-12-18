# Acceptance Mapping, Assertion Lock & Verification Rules

Use this reference during **Phases 2–4** to translate business test cases into durable, non-bloated executable tests without falling into unit-test churn or reward hacking.

## Test Layering Matrix

| Target Layer | Default Share | What Belongs Here | Mocking Policy |
| :--- | :--- | :--- | :--- |
| **Boundary Integration** | **70–80% (Default)** | API routes, controllers, service/use-case entry points, validation, permissions, DB state transitions | Run real schema/validation + test or in-memory DB. Mock **only** external network boundaries (payment, email, third-party HTTP, clock/RNG) |
| **E2E** | **10–20%** | Critical user journeys where browser wiring, routing, auth cookies, or multi-step UI state is the risk | Real app flow; avoid full E2E for permutations already proven at API/integration level |
| **Pure Unit** | **<= 10%** | Complex deterministic logic: pricing/tax math, parsers, rule engines, state reducers | **Zero mocks**. Pure input -> output assertions only |
| **Do Not Write** | **0%** | Thin CRUD wrappers, pass-through adapters, private helpers, getters/setters, framework/ORM behavior | — |

## 1:1 Traceability Convention

Prefix every automated test title with its exact case ID so coverage gaps are immediately visible:

```ts
// Good: 1:1 link to TC-002 + verifies full observable contract
test("[TC-002] rejects order when quantity exceeds available stock", async () => {
  const res = await api.post("/orders").send({ sku: "SKU-1", qty: 6 });
  expect(res.status).toBe(422);
  expect(res.body.code).toBe("INSUFFICIENT_STOCK");
  expect(await db.getStock("SKU-1")).toBe(5);
});
```

One business scenario may contain multiple assertions when verifying its complete observable contract (HTTP status + error code + persisted DB state + side effect). Do not split one business action into redundant micro-tests.

## Genuine RED Verification (Phase 2 Exit Gate)

Before starting Phase 3 implementation, run the new tests and verify the failure output proves **missing or incorrect business behavior**—not syntax errors, missing imports, uninitialized test harnesses, or misconfigured mocks.

## Assertion Lock & Reward-Hacking Red Flags

During Phase 3 and Phase 4, treat any of these behaviors as a hard failure:

| Red Flag | Why It Breaks Business Stability | Required Fix |
| :--- | :--- | :--- |
| Weakening assertions (`toEqual` -> `toBeDefined`, loosening status codes) | Masks wrong payloads or silent errors | Restore strict Phase 2 contract; ask user before changing any spec |
| Skipping or deleting failing tests (`.skip`, `xit`, commenting out) | Ships broken requirements with a green badge | Fix production code or formally revise the case doc with user approval |
| Hardcoding test fixture inputs (`if (sku === "SKU-1") return 422`) | Passes visible tests while failing real users | Replace shortcut with genuine domain logic; enforce `[HOLDOUT]` checks |
| Mocking the system under test | Turns integration test into a tautology | Remove internal mock and exercise the real module/DB boundary |

## Phase 4 Isolated Verification & Mutation Check

The independent reviewer (subagent or isolated pass) must check every `[TC-XXX]` against the `git diff` using three questions:

1. **Traceability**: Is every approved P0/P1 `[TC-XXX]` implemented and passing?
2. **Authenticity (Mutation Sanity Check)**: If you mentally invert or delete the business rule in production code (e.g. remove the stock check or role guard), would at least one `[TC-XXX]` test reliably fail?
3. **Holdout Execution**: Run any `[HOLDOUT]` cases from the test case document now. If a holdout fails, fix the production code without weakening any earlier `[TC-XXX]` assertion.
