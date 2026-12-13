# Authoring Skills in `agent-kit`

Rules here govern **how to write and maintain skills** in this repository. Project-level coding guardrails live in `rules/`, not here.

## Context Pointers

A skill's `description` is a **context pointer**: always loaded on every turn, determining whether the agent reads the skill.

- **Front-load leading words**: Put the action and domain first (`Configure Vite+...`, `Simplify diff...`).
- **One trigger per distinct branch**: Collapse synonyms into a single crisp phrase.
- **Cut identity already in the body**: Never repeat "This skill provides..." filler.
- **Budget strictly**: Keep always-loaded descriptions under ~300–400 chars. Every word spends **context load** on every turn.

## Two Loads & Three-Tier Information Hierarchy

Balance **Context Load** (always-loaded tokens/attention) against **Cognitive Load** (human maintenance overhead). Place every piece of content on the lowest sufficient tier:

1. **In-file steps (`SKILL.md`)**: Ordered actions the agent must execute every run.
2. **In-file reference (`SKILL.md`)**: Flat guardrails and hard constraints needed on every branch.
3. **Disclosed reference (`references/*.md`)**: Detailed specs, tables, and branch-specific procedures reached through an explicit pointer and loaded only when that branch fires.

## Progressive Disclosure & Co-location

- **Branching test**: Inline what *every* branch needs; push what *only some* branches reach into `references/*.md`.
- **Co-location**: Keep a concept's definition, rules, and caveats together under one heading—never scatter fragments across sections.
- **Prevent Sprawl**: Keep `SKILL.md` concise (target <= 150 lines; hard warning > 200 lines). Split by branch or sequence before a file turns into prose soup.

## Omit Known Knowledge & Prefer Live Links

- **Skip what LLMs already know**: Omit basic language syntax, "what is X" intros, and generic install walkthroughs. Record only non-discoverable constraints, opinionated choices, and sharp edges.
- **No static doc dumps**: For fast-moving tools (e.g., Vite+), link to live upstream docs (`https://viteplus.dev/llms-full.txt`) instead of vendoring snapshots that rot.

## Validation Gate

After creating or editing any skill, run:

```bash
python3 skills/skill-creator/scripts/quick_validate.py --all skills
```

Fix all errors (frontmatter, broken local links, stray `.DS_Store` / `__pycache__`) and resolve sprawl warnings before finishing.
