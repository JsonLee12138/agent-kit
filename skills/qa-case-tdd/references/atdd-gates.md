# Acceptance Mapping, Assertion Lock & Verification Gates

Use this reference during **Phases 2–4** of `qa-case-tdd` to translate approved business test cases into locked acceptance tests and verify them without reward hacking.

## Acceptance Layering & `[TC-XXX]` Traceability

- **Boundary Integration (70–80%, default)**: Test public API routes, controllers, services, or use-case seams against real validation and a test/in-memory DB. Mock **only** external network/third-party I/O, clock, or randomness.
- **E2E (10–20%)**: Critical user journeys where browser wiring, routing, auth cookies, or client state is the risk.
- **Pure Unit (`<= 10%`)**: Mock-free tests strictly for complex deterministic formulas, parsers, rule engines, or state reducers.
- **Do not write (0%)**: Thin CRUD pass-throughs, getters/setters, private helpers, or framework guarantees.

Prefix every automated test title with its exact case ID and derive expected values as independent literals from the approved spec:

```ts
// Good: 1:1 link to TC-002 + verifies full observable contract
test("[TC-002] rejects order when quantity exceeds available stock", async () => {
  const res = await api.post("/orders").send({ sku: "SKU-1", qty: 6 });
  expect(res.status).toBe(422);
  expect(res.body.code).toBe("INSUFFICIENT_STOCK");
  expect(await db.getStock("SKU-1")).toBe(5);
});
```

Keep one cohesive test per business scenario rather than splitting one action into redundant micro-tests.

## Genuine RED Verification (Phase 2 Exit Gate)

Before starting Phase 3 implementation, run the focused test suite and confirm failure output proves **missing or incorrect business behavior**—never syntax errors, missing imports, uninitialized test harnesses, or misconfigured mocks.

## Assertion Lock & Reward-Hacking Red Flags

During Phase 3 and Phase 4, treat any of these behaviors as a hard failure:

| Red Flag | Why It Breaks Business Stability | Required Fix |
| :--- | :--- | :--- |
| Weakening assertions (`toEqual` -> `toBeDefined`, loosening status codes) | Masks wrong payloads or silent errors | Restore strict Phase 2 contract; ask user before changing any spec |
| Skipping or deleting failing tests (`.skip`, `xit`, commenting out) | Ships broken requirements with a green badge | Fix production code or formally revise the case doc with user approval |
| Hardcoding test fixture inputs (`if (sku === "SKU-1") return 422`) | Passes visible tests while failing real users | Replace shortcut with genuine domain logic; enforce `[HOLDOUT]` checks |
| Mocking the system under test | Turns integration test into a tautology | Remove internal mock and exercise the real module/DB boundary |

## Phase 4 Isolated Verification & Mutation Check

The independent reviewer (fresh-context subagent or strictly isolated pass) must check every `[TC-XXX]` against the `git diff` using three questions:

1. **Traceability**: Is every approved P0/P1 `[TC-XXX]` implemented and passing with non-trivial assertions?
2. **Authenticity (Mutation Sanity Check)**: If you mentally invert or delete the business rule in production code (e.g., remove the stock check or role guard), would at least one `[TC-XXX]` test reliably fail?
3. **Holdout Execution**: Execute any `[HOLDOUT]` cases from the test case document now. If a holdout fails, fix production code without weakening any earlier `[TC-XXX]` assertion.
