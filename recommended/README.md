# Recommended External Skills (Manual Install)

These third-party skills complement `agent-kit` well, but are **not** bundled or auto-synced so you avoid context bloat and duplicate built-in commands (for example, Antigravity already includes `/grill-me`). Install only what your project or editor needs.

## Design & Alignment

| Skill | Source | When to Install | Manual Command |
| :--- | :--- | :--- | :--- |
| `grill-me` | `mattpocock/skills` | Relentless design interview before coding (useful in Claude Code / Codex / Cursor; AGY has built-in `/grill-me`) | `npx skills add mattpocock/skills --skill grill-me` |
| `codebase-design` | `mattpocock/skills` | Deep-module vocabulary and interface seam design sessions | `npx skills add mattpocock/skills --skill codebase-design` |
| `tdd` | `mattpocock/skills` | Strict red-green-refactor workflow | `npx skills add mattpocock/skills --skill tdd` |
| `writing-for-agents` | `mattpocock/skills` | Deep guide on context load and progressive disclosure | `npx skills add mattpocock/skills --skill writing-for-agents` |

## Ecosystem & Frameworks

| Skill | Source | When to Install | Manual Command |
| :--- | :--- | :--- | :--- |
| `vue` / `vitest` / `pnpm` / `unocss` | `antfu/skills` | Up-to-date framework/tooling docs distilled from upstream repos | `npx skills add antfu/skills --skill vitest pnpm unocss` |
| `nuxt` | `antfu/skills` | Nuxt server/module/routing patterns | `npx skills add antfu/skills --skill nuxt` |

## Quality & Anti-Slop

| Skill | Source | When to Install | Manual Command |
| :--- | :--- | :--- | :--- |
| `unslop` | `cursor/plugins` | Strip AI-sounding prose from docs and writing | `npx skills add cursor/plugins --skill unslop` |
| `dry-refactoring` | `kucherenko/jscpd` | Eliminate cross-file copy-paste duplication detected by `jscpd` | `npx skills add kucherenko/jscpd --skill dry-refactoring` |
| `karpathy-guidelines` | `forrestchang/andrej-karpathy-skills` | Standalone `CLAUDE.md` rules if not using `agent-kit/rules/coding-guardrails.md` | `npx skills add forrestchang/andrej-karpathy-skills --skill karpathy-guidelines` |
