---
name: vp-lint
description: Configure Vite+ linting, formatting, type-aware Oxlint, @buildkitgg/oxlint-plugin-anti-slop, knip dead-code checks, and vp hooks / vp staged gates in vite.config.ts.
---

# Vite+ Lint & Quality Gate (`vp-lint`)

Unified static quality stack for Vite+ projects: **Oxfmt + Oxlint (`tsrs-lint`) + anti-slop + Knip + native `vp hooks`**.

## Hard Rules

1. **Single config source (`vite.config.ts`)**: Place `fmt`, `lint`, and `staged` blocks inside root `vite.config.ts`. Never create `.oxlintrc.json`, `oxlint.config.ts`, `eslint.config.*`, `.prettierrc*`, `.husky/`, or `.lintstagedrc`.
2. **Always enable type-aware checking**: Both `typeAware: true` and `typeCheck: true` must be enabled in `lint.options`.
3. **Never suppress errors**: Do not add `oxlint-disable`, `eslint-disable`, `@ts-ignore`, or explicit `any` to silence failures. Fix the root cause or simplify the code.
4. **Never install standalone `oxlint` or `@oxlint/plugins`**: Vite+ bundles Oxlint internally; installing separate copies causes version drift and pnpm resolution errors.

## Root `vite.config.ts` Setup

Install plugins:

```bash
vp add -D @buildkitgg/oxlint-plugin-anti-slop knip
```

> **Peer-dependency gotcha:** `@buildkitgg/oxlint-plugin-anti-slop` declares `peerDependencies: { "oxlint": "^1.89.0" }`, while Vite+ forbids installing `oxlint` directly. In pnpm, suppress only the missing-peer warning via `package.json` (`pnpm.peerDependencyRules.ignoreMissing: ["oxlint"]`) or `pnpm-workspace.yaml` (`peerDependencyRules: { ignoreMissing: ['oxlint'] }`).

Configure root `vite.config.ts`:

```ts
import antiSlop from '@buildkitgg/oxlint-plugin-anti-slop/recommended'
import { defineConfig } from 'vite-plus'

export default defineConfig({
  lint: {
    extends: [antiSlop],
    ignorePatterns: ['dist/**'],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  staged: {
    '*': 'vp check --fix',
  },
})
```

### Custom Project Oxlint Rules (When Needed)

Import `definePlugin` / `defineRule` from `vite-plus/lint/plugins` (and `RuleTester` from `vite-plus/lint/plugins-dev`) so rules always match the bundled Oxlint version, then register them in `lint.jsPlugins`.

## Repo-Wide Dead Code (`knip`)

Oxlint inspects single files and types; pair it with `knip` (`knip.json`) to catch unused files, exports, and dependencies across the repository.

- Delete everything Knip reports rather than ignoring it.
- Only add `ignore` entries for intentional external tool anchors (e.g., an empty Tailwind config kept for `shadcn` CLI detection) with an explanatory note.

## Native Git Hooks & Golden CI Gate

- Enable native hooks via `vp config` or `vp hooks enable`: commit `.vite-hooks/pre-commit` (running staged checks) and keep `.vite-hooks/_` git-ignored.
- Standard `ci` script in `package.json`:

```json
{
  "scripts": {
    "ci": "vp check && knip && vp test"
  }
}
```

Verify the full `vp run ci` (or `vp check && knip && vp test`) passes before finishing any task.
