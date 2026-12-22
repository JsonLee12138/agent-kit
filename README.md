# Agent Kit

[中文文档](./README.zh.md)

[![npm version](https://img.shields.io/npm/v/@jsonlee_12138/agent-kit?style=flat&colorA=080f12&colorB=1fa669)](https://www.npmjs.com/package/@jsonlee_12138/agent-kit)
[![License: MIT](https://img.shields.io/github/license/JsonLee12138/agent-kit?style=flat&colorA=080f12&colorB=1fa669)](./LICENSE)
[![Agent Skills](https://img.shields.io/badge/standard-agentskills.io-1fa669?style=flat&colorA=080f12)](https://agentskills.io)

> Anti-overengineering AI agent rules, **Vite+ (`vp`) / Oxlint** guardrails, local ablation & two-axis diff review workflows, and modular **Agent Skills** for **Antigravity (AGY)**, **Claude Code**, **OpenAI Codex**, and **Cursor**.

## Why Agent Kit?

- **Progressive Disclosure, Zero Context Bloat**: Built on the `agentskills.io` standard and `writing-for-agents` hierarchy—descriptions act as sharp context pointers, while heavy domain references load only when triggered.
- **Deterministic Guardrails Over Long Prompts**: Combines concise anti-overengineering rules ([`rules/`](./rules/)) with hard toolchain gates (`vp check`, `@buildkitgg/oxlint-plugin-anti-slop`, `knip`, and ablation checks).
- **Single Source, Multi-Tool Ready**: Root manifests (`.antigravity-plugin/`, `.claude-plugin/`, `.codex-plugin/`, `.cursor-plugin/`) share one unified `skills/` and `rules/` source of truth.

---

## Quick Install

### Option 1: Project-Level Sync (`agent-kit sync`)

Install as a devDependency and keep both **Skills** and **Rules** synced for **Antigravity (AGY)** and **Cursor** via `prepare`:

```bash
pnpm i -D @jsonlee_12138/agent-kit
```

```json
{
  "scripts": {
    "prepare": "agent-kit sync"
  }
}
```

Manual project install / sync / uninstall:

```bash
# Auto-detect AGY (~/.gemini/config) / Cursor (~/.cursor), or specify --target agy|cursor|all
pnpm exec agent-kit install
pnpm exec agent-kit sync --target all
pnpm exec agent-kit uninstall
```

- **Antigravity (AGY)** syncs the full plugin bundle to `.agents/plugins/agent-kit/`.
- **Cursor** syncs rules to `.cursor/rules/agent-kit/*.mdc` and skills to `.cursor/skills/<skill>/` (tracked via `.manifest.json` so stale skills are pruned cleanly without touching your own rules/skills).

### Option 2: Global Plugin Install (`install -g`)

```bash
# Auto-detect installed clients, or pass --target agy|cursor|all
npx @jsonlee_12138/agent-kit install -g

# Uninstall global plugin
npx @jsonlee_12138/agent-kit uninstall -g
```

- **Antigravity (AGY)** installs to `~/.gemini/config/plugins/agent-kit/`.
- **Cursor** installs a local plugin copy to `~/.cursor/plugins/local/agent-kit/`.

### Option 3: Skills-Only CLI (`npx skills`)

If you only need `skills/` (e.g. for Claude Code, Codex, or standalone skills):

```bash
# Interactive install
npx skills add JsonLee12138/agent-kit

# List available skills
npx skills add JsonLee12138/agent-kit --list

# Install all active skills
npx skills add JsonLee12138/agent-kit --all

# Install specific skills globally
npx skills add JsonLee12138/agent-kit --skill vite-plus vp-lint simplify-diff review-diff -g
```

### Multi-Tool Root Plugin Manifests

| Tool | Root Manifest | Capabilities |
| :--- | :--- | :--- |
| **Antigravity (AGY)** | [`.antigravity-plugin/plugin.json`](./.antigravity-plugin/plugin.json) | Auto-loads `skills/` + `rules/*.md` |
| **Cursor** | [`.cursor-plugin/plugin.json`](./.cursor-plugin/plugin.json) | Auto-loads `skills/` + `.cursor/rules/*.mdc` |
| **OpenAI Codex** | [`.codex-plugin/plugin.json`](./.codex-plugin/plugin.json) | Auto-loads `skills/` (include `rules/*.md` via project `AGENTS.md`) |
| **Claude Code** | [`.claude-plugin/plugin.json`](./.claude-plugin/plugin.json) | Auto-loads `skills/` (include `rules/*.md` via project `CLAUDE.md` `@import` or `.claude/rules/`) |

---

## Active Skills (`skills/`)

| Skill | Purpose | Link |
| :--- | :--- | :--- |
| **skill-creator** | Create, refactor, and validate skills with `writing-for-agents` + sprawl/link checks | [`skills/skill-creator`](./skills/skill-creator/SKILL.md) |
| **vite-plus** | Official Vite+ (`vp`) create, migrate, and upgrade workflows powered by live `llms-full.txt` | [`skills/vite-plus`](./skills/vite-plus/SKILL.md) |
| **vp-lint** | Unified `vite.config.ts` linting (`typeAware` + `typeCheck`), `@buildkitgg/oxlint-plugin-anti-slop`, `knip`, `vp hooks` | [`skills/vp-lint`](./skills/vp-lint/SKILL.md) |
| **go-lint** | Unified `.golangci.yml` v2 (`gofumpt` + `goimports` + anti-slop + `nolintlint`), `deadcode`, `go mod tidy -diff`, `lefthook` | [`skills/go-lint`](./skills/go-lint/SKILL.md) |
| **rust-best-practices** | Workspace `Cargo.toml` lints (`pedantic` + anti-slop + `#[expect]`-only), idiomatic error/unsafe/API boundaries, build profiles, `target/` & Docker/CI caching, cross-compilation | [`skills/rust-best-practices`](./skills/rust-best-practices/SKILL.md) |
| **simplify-diff** | Post-implementation ablation study to cut speculative wrappers, one-use helpers, and bloat | [`skills/simplify-diff`](./skills/simplify-diff/SKILL.md) |
| **simplify-tests** | Test-suite ablation & anti-slop pruning: cut over-mocked/redundant unit tests and consolidate sole guards to public boundaries | [`skills/simplify-tests`](./skills/simplify-tests/SKILL.md) |
| **review-diff** | Local two-axis diff review: Standards & Maintenance Surface vs Spec & Scope Creep | [`skills/review-diff`](./skills/review-diff/SKILL.md) |
| **write-tests** | QA business test-case specs (`.test-cases/`) and boundary-focused automated test authoring & audit | [`skills/write-tests`](./skills/write-tests/SKILL.md) |
| **qa-case-tdd** | Case-driven ATDD: approved `.test-cases/` spec -> locked RED + holdouts -> minimal GREEN -> isolated mutation audit | [`skills/qa-case-tdd`](./skills/qa-case-tdd/SKILL.md) |
| **design-patterns** | Anti-overengineering pattern gatekeeper + 8 domain references (GoF, Concurrency, Cloud, DDD, UI, AI) | [`skills/design-patterns`](./skills/design-patterns/SKILL.md) |
| **unocss-shadcn** | `unocss-preset-shadcn` + `unocss-preset-animations`, themes in `uno.config`, empty Tailwind CLI anchor | [`skills/unocss-shadcn`](./skills/unocss-shadcn/SKILL.md) |
| **actions-npm** | GitHub Actions npm Trusted Publishing (OIDC) without `NPM_TOKEN` | [`skills/actions-npm`](./skills/actions-npm/SKILL.md) |

---

## Modular Rules (`rules/`)

Three cohesive rule sources (`rules/*.md` for AGY, with paired `.cursor/rules/*.mdc` generated for Cursor via `pnpm run sync:rules`):

| Rule | Activation | Focus | Source |
| :--- | :--- | :--- | :--- |
| **karpathy-guidelines** | `always_on` | Think Before Coding, Simplicity First, Surgical Changes, and Goal-Driven Execution | [`rules/karpathy-guidelines.md`](./rules/karpathy-guidelines.md) |
| **antfu-conventions** | `always_on` | Code organization, explicit imports/types, why-only comments, and strict CI gate discipline | [`rules/antfu-conventions.md`](./rules/antfu-conventions.md) |
| **skill-os** | `model_decision` | Doc-to-skills generation & SHA-tracked incremental updates (adapted from `antfu/skills/AGENTS.md`) | [`rules/skill-os.md`](./rules/skill-os.md) |

---

## Recommended External Skills

Curated third-party skills (e.g. `mattpocock/skills`, `antfu/skills`, `cursor/plugins`) are listed for optional manual installation in [`recommended/README.md`](./recommended/README.md) without bloating automatic syncs.

---

## Deprecated Skills (`deprecated/`)

Legacy skills moved out of `skills/` and excluded from npm packaging & `skills` CLI discovery:

| Deprecated Skill | Status / Replacement | Location |
| :--- | :--- | :--- |
| `eslint-config` | Replaced by [`vp-lint`](./skills/vp-lint/SKILL.md) | [`deprecated/eslint-config`](./deprecated/eslint-config) |
| `rust-lint` | Consolidated into [`rust-best-practices`](./skills/rust-best-practices/SKILL.md) | [`deprecated/rust-lint`](./deprecated/rust-lint) |
| `vite-tanstack` | Superseded by TanStack Start & [`vite-plus`](./skills/vite-plus/SKILL.md) | [`deprecated/vite-tanstack`](./deprecated/vite-tanstack) |
| `components` | Archived to avoid premature component layer bloat | [`deprecated/components`](./deprecated/components) |
| `makefile` | Archived | [`deprecated/makefile`](./deprecated/makefile) |
| `solo-ops` | Archived (replaced by native worktrees / `orca`) | [`deprecated/solo-ops`](./deprecated/solo-ops) |
| `brainstorming` | Archived (use built-in `/grill-me` or [`recommended/`](./recommended/README.md)) | [`deprecated/brainstorming`](./deprecated/brainstorming) |
| `claude-design` | Archived | [`deprecated/claude-design`](./deprecated/claude-design) |

---

## Repository Maintenance

This repository's own [`AGENTS.md`](./AGENTS.md) governs how skills are authored here. Validate all skills locally with:

```bash
pnpm run validate
# or: python3 skills/skill-creator/scripts/quick_validate.py --all skills
```

## License

[MIT](./LICENSE) © JsonLee12138
