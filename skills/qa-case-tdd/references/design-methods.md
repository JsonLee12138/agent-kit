# QA Test Case Design Methods & Template

Use this reference during **Phase 1** to design rigorous, unambiguous business test cases before any code is written.

## Five Design Methods

| Tag | Method | Apply When | Must Capture |
| :--- | :--- | :--- | :--- |
| `[EP]` | Equivalence Partitioning | Inputs, enums, roles, or categories share common handling rules | At least one valid representative and every distinct invalid class |
| `[BVA]` | Boundary Value Analysis | Numeric ranges, string lengths, counts, dates, quotas, pagination | `min - 1`, `min`, `max`, `max + 1`, empty, zero, negative |
| `[ST]` | State Transition | Workflows, orders, approvals, sessions, lifecycle statuses | Valid transitions, terminal-state locks, and illegal state jumps |
| `[DT]` | Decision Table / Pairwise | >= 3 interacting conditions, pricing/discount rules, permission matrices | Full truth table or pairwise matrix (use a PICT combinatorial tool if available) |
| `[NEG]` | Negative & Risk Heuristics | Any externally reachable endpoint, form, mutation, or async job | Auth bypass, duplicate submit, partial failure, timeout, bad payload |

## Negative & Risk Heuristics Checklist

Scan each feature against these four failure buckets and derive `[NEG]` cases where applicable:

- **Auth & Isolation**: Unauthenticated call, wrong role, cross-tenant / IDOR access to another user's resource ID.
- **Input & Encoding**: Missing required field, wrong type, empty string vs `null`, whitespace-only, Unicode/emoji, negative or zero amount, precision overflow.
- **State & Ordering**: Repeating an action twice, acting on cancelled/archived/expired entities, out-of-order webhook/callback events.
- **Concurrency & Resilience**: Double-submit / idempotency key replay, concurrent balance/inventory mutation, downstream dependency failure or timeout, rollback consistency.

## Observable Expectation Standard

Every expected result must specify **externally verifiable state or output**.

- **Bad**: `"Shows error"`, `"Creates order normally"`, `"Handles invalid input"`
- **Good**: `"Returns HTTP 409 Conflict with code DUPLICATE_ORDER; order count in DB remains 1; no second charge event emitted"`

## Standard Test Case Document Template

Write to the resolved path (default: `<repo-root>/.test-cases/<feature>.md`):

```markdown
# Test Cases: <Feature / Module Name>

- **Status**: Draft | Approved | Verified
- **Last Updated**: YYYY-MM-DD
- **Spec / Ticket**: <link or N/A>
- **Clarified Assumptions**:
  - <Assumption 1 confirmed or pending user review>

| ID | Priority | Method | Scenario | Preconditions | Action & Input | Observable Expected Result | Target Layer |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-001 | P0 | [EP] | Create order with valid items and stock | User authenticated; SKU-1 stock=5 | POST /orders `{sku:"SKU-1", qty:2}` | 201 Created; order status=`PENDING`; SKU-1 stock=3 | Boundary Integration |
| TC-002 | P0 | [BVA] | Reject order when quantity exceeds stock | User authenticated; SKU-1 stock=5 | POST /orders `{sku:"SKU-1", qty:6}` | 422 `INSUFFICIENT_STOCK`; no order row created; stock=5 | Boundary Integration |
| TC-003 | P1 | [NEG] | Prevent double charge on idempotent retry [HOLDOUT] | Order already submitted with key `K1` | Replay POST /orders with header `Idempotency-Key: K1` | 200/201 returns original order ID; total orders=1 | Boundary Integration |
```

### Field Rules

- **Priority**: `P0` (release blocker / core contract), `P1` (important edge, permission, or error flow), `P2` (nice-to-have / low-risk edge).
- **Target Layer**: `Boundary Integration` | `E2E` | `Pure Unit` | `Manual-Only`.
- **Optional `[HOLDOUT]`**: Append `[HOLDOUT]` to the scenario title when a critical edge/security case should be withheld from Phase 2/3 code generation and verified only in Phase 4.
- **Living Spec Maintenance**: When requirements change later, update existing rows in place and mark retired cases as `[DEPRECATED]` instead of creating separate `v2` or `fix` files.
