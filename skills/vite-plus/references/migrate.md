# Migrating or Upgrading an Existing Project to Vite+

## Required Guides (Read Before Editing)

- https://viteplus.dev/guide/migrate
- https://viteplus.dev/guide/migrate-rules
- https://viteplus.dev/guide/vitest-v5
- https://vitest.dev/guide/migration/
- https://github.com/rolldown/tsdown/releases/tag/v0.23.0

## Pre-Migration Assessment

1. Inspect the worktree and preserve unrelated changes. Identify workspace root, package manager, scripts, config files, and active tools.
2. **Already uses Vite+**: Follow the upgrade flow in the migration guide and keep the existing setup. Do **not** pass `--full` unless requested.
3. **Not on Vite+ yet**:
   - Check upstream prerequisites: **Vite 7+** and **Vitest 4+**. Complete and validate upstream upgrades first.
   - Keep manifests, lockfile, and installed packages intact so the migrator detects the original Vitest version.
   - Do **not** install `vite-plus` or pre-upgrade Vitest to the bundled version before running migration.

## Running Migration

- Use a supported Node.js runtime and the target release/preview CLI (never an old `node_modules/.bin/vp`).
- **Always execute monorepo migrations from the workspace root.**
- **Global CLI**: Follow https://viteplus.dev/guide/upgrade, check `vp toolchain --global`, run `vp help` and `vp help migrate`, then `vp migrate --no-interactive`.
- **No global CLI**: First run `help migrate`, then run `pnpm dlx --package=vite-plus@<version> vp migrate --no-interactive` (or `npx --package=vite-plus@<version> ...`). For preview builds, pass `--registry=https://registry-bridge.viteplus.dev` before the `vp` command.

## Review Findings & Config Rules

1. Resolve all `BLOCK` findings and rerun migration. Review every `REVIEW` finding and manual-migration warning using linked docs even when migration exits 0.
2. Keep generated `Vitest v4 compatibility` and `tsdown <0.23 compatibility` settings and comments for the first baseline run.
3. Verify against migration rules:
   - Imports use `vite-plus` and `vite-plus/test*`; type augmentations stay on upstream module identities; community WebDriverIO stays on `@vitest/browser-webdriverio`.
   - Preserve migrator-configured dependencies, aliases, catalogs, overrides, and pnpm `vite`/`vitest` entries.
   - Consolidate tool-specific config into `vite.config.ts` blocks without discarding project-specific lint/fmt/pack/hook behavior.

## Baseline Validation

Run from workspace root (via `vp` or `pnpm exec vp` / `npm exec -- vp`):
- `vp install`
- `vp check`
- `vp test` (plus configured browser, coverage, and benchmark suites)
- `vp build` (apps) and `vp pack` (libraries), checking library consumers against emitted imports and `.d.ts` declarations.

Fix failures without weakening assertions or dropping coverage.

## Cleanup 1: Vitest v4 Compatibility Removal

After a passing baseline, attempt to remove generated `Vitest v4 compatibility` settings incrementally:

1. Identify additions from migration diff and generated comments across root, workspace, and inline configs. Read linked explanations and check effective/inherited values. Never remove pre-existing user settings or unclear items.
2. Remove **one added setting at a time** and run affected suites first without code changes. Allow only small, localized fixes that preserve test intent. Never weaken assertions, blindly update snapshots, or add skips.
   - `fakeTimers.toNotFake`: remove only the added `Temporal` entry; keep other exclusions.
   - Coverage: retain `perFile: true` on glob thresholds unless the user approves aggregate checking.
3. Keep a removal only when affected tests pass with identical test execution; remove its generated comment too. If removal requires widespread refactoring, keep compatibility and report follow-up work. Restore setting + comment (and revert trial-only edits) if validation fails or remains uncertain.
4. Re-run full validation with all accepted removals together. Record each candidate's config path, kept/removed status, code edits, commands/results, and retention reason (distinguishing deferred rewrite vs unvalidated).

## Cleanup 2: `tsdown <0.23` Compatibility Removal (`vp pack`)

For packages using `vp pack`, review generated `tsdown <0.23 compatibility` settings one at a time after a passing build:
- `deps.resolveDepSubpath: true`: removing preserves external subpath imports as written; verify consumers still resolve emitted imports.
- `attw.profile: 'strict'`: removing switches to `esm-only` (skips node10/CJS checks); keep `strict` if those targets are supported.
- Never drop declaration checks merely to pass. Run `vp pack` + consumer checks per removal; restore if validation fails or consumer support is unclear.

Report migration changes, validation results, retained compatibility settings, and unresolved findings. Do not commit or push unless asked.
