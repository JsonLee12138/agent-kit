# Test Authoring Standards & Anti-Slop Rules

Use this reference in **Mode B** when writing, expanding, or auditing automated tests.

## Test Layering Matrix (Testing Trophy)

| Target Layer | Default Share | What Belongs Here | Mocking Policy |
| :--- | :--- | :--- | :--- |
| **Boundary Integration** | **70–80% (Default)** | API routes, controllers, service/use-case seams, validation, permissions, DB state transitions | Run real schema/validation + test or in-memory DB. Mock **only** unowned external boundaries (network/third-party HTTP, payment, email, clock, randomness) |
| **E2E** | **10–20%** | Critical multi-step user journeys where browser wiring, routing, auth cookies, or client state is the risk | Real app flow; avoid full E2E for permutations already proven at API/integration level |
| **Pure Unit** | **<= 10%** | Complex deterministic logic: pricing/tax math, parsers, rule engines, state reducers | **Zero mocks**. Pure input -> output assertions only |
| **Do Not Write** | **0%** | Thin CRUD wrappers, pass-through adapters, private helpers, getters/setters, type/framework/ORM defaults | — |

## Name-the-Break & Independent Literal Gate

Before writing a test body, answer two questions:

1. **What production change must fail this test?**
   - Must catch a credible regression: wrong branch, off-by-one boundary, missing side effect, broken permission, or violated contract.
   - Do not write change detectors that assert internal constants, exact prose wording, source file text, or private structure.
2. **Where did the expected value come from?**
   - Derive expected values independently from the requirement, spec, or a hand-checked example—write literals or table-driven `want` rows.
   - Never recompute expected values using the code or helper under test:

```ts
// Bad: mirror assertion—reuses the logic under test and passes even when buggy
const expected = applyDiscount(100, 0.2);
expect(applyDiscount(100, 0.2)).toBe(expected);

// Good: hand-derived literal from the pricing requirement
expect(applyDiscount(100, 0.2)).toBe(80);
```

## Authoring Discipline

- **Exercise the real system**: Run real modules and collaborators; mock external unowned boundaries only.
- **Assert observable outcomes**: Check return values, structured error codes/HTTP statuses, and persisted state; assert `toHaveBeenCalledWith` only when an outbound external effect (e.g. payment charge, email) *is* the contract.
- **Use flat table-driven cases**: Parameterize input variations as literal `want` rows instead of loops or conditionals inside test bodies.
- **Control non-determinism**: Inject or fake clocks, randomness, and ordering instead of sleeping.
- **Skip zero-signal edits**: Add tests only when an observable contract is new, changed, or had a reproduced bug.

## 1:1 Traceability (`[TC-XXX]`)

When a `.test-cases/<feature>.md` document exists, prefix automated test titles with its exact case ID so gaps are immediately visible:

```ts
test("[TC-002] rejects order when quantity exceeds available stock", async () => {
  const res = await api.post("/orders").send({ sku: "SKU-1", qty: 6 });
  expect(res.status).toBe(422);
  expect(res.body.code).toBe("INSUFFICIENT_STOCK");
  expect(await db.getStock("SKU-1")).toBe(5);
});
```

Keep one cohesive test per business scenario containing the assertions needed to prove its full observable contract (status + error code + persisted state + side effect). Do not split one action into redundant micro-tests.
