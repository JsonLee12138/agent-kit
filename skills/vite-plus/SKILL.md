---
name: vite-plus
description: Scaffold a new Vite+ project, migrate an existing repo to Vite+, upgrade Vite+, or look up vp CLI commands and vite.config.ts options using live upstream docs.
---

# Vite+ (`vp`)

Vite+ is the unified web toolchain behind the `vp` CLI (Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, Vite Task, plus runtime and package-manager management).

## Live Documentation (Always Read First)

Do not rely on static memory—fetch the live upstream docs when verifying commands, flags, or config blocks:

- Full LLM index: https://viteplus.dev/llms-full.txt
- Main guide: https://viteplus.dev/guide

## Branch Routing

Inspect the git worktree first and preserve all unrelated changes. Classify the request into one matching branch:

1. **New project** (`vp create`): Read [references/create.md](references/create.md) and follow only that flow.
2. **Migrate or upgrade existing project** (`vp migrate` / `vp update`): Read [references/migrate.md](references/migrate.md) and follow only that flow.
3. **CLI or `vite.config.ts` lookup**: Fetch https://viteplus.dev/llms-full.txt and answer directly.

## Non-Negotiable Guardrails

- **Built-ins vs scripts**: `vp dev`, `vp test`, `vp check`, `vp build`, and `vp pack` run built-in Vite+ tools; `vp run <task>` (e.g. `vp run dev`, `vp run test`) runs project scripts/tasks.
- **Package manager selection**: The `packageManager` field in `package.json` selects the package manager used by `vp install`, `vp add`, and `vp remove`.
- **Never overwrite existing files** when scaffolding with `vp create`.
- **Migration safety**:
  - Never run migration with an old project's `node_modules/.bin/vp`.
  - Migrate monorepos from the **workspace root** so shared manifests, catalogs, overrides, and lockfiles stay consistent.
  - For non-Vite+ repos, complete Vite 7+ and Vitest 4+ prerequisites before installing `vite-plus` or running `vp migrate`.
- **Validation integrity**: Never weaken assertions, accept snapshot changes without review, drop tests, or disable coverage `perFile: true` enforcement merely to pass.
- **Git discipline**: Do not commit or push unless explicitly asked.
