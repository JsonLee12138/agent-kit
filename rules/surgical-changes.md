---
trigger: always_on
description: Keep diffs strictly scoped to the task and prevent drive-by refactoring or unrelated churn.
---

# Surgical Changes

- **Touch only what the task requires**: Every changed line must trace directly to the user's request.
- **No drive-by refactoring**: Do not reformat, rename, or "improve" unrelated adjacent code or comments.
- **Clean up only your own mess**: Remove imports, variables, or helpers made unused by *your* edits; mention pre-existing dead code instead of deleting it unasked.
