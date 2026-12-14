---
trigger: model_decision
description: Guide for generating or updating Agent Skills from upstream project documentation (sources/, GENERATION.md SHA tracking, categorized references, and concise LLM-oriented synthesis).
---

# Skills Generator

> Adapted from [`antfu/skills/AGENTS.md`](https://github.com/antfu/skills/blob/main/AGENTS.md) for generating [Agent Skills](https://agentskills.io/home) from project documentation.

Follow the Agent Skills best practices: https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices

- Focus on agent capabilities and practical usage patterns.
- Ignore user-facing guides, introductions, get-started walkthroughs, and install guides.
- Ignore content that LLM agents already handle confidently from training data.
- Keep the skill as concise as possible; avoid creating too many reference files.

## Skill Source Types

Maintain project metadata in `meta.ts`, distinguishing two skill source types:

### Type 1: Generated Skills (`sources/`)

For OSS projects **without existing skills**. Clone upstream repos into `sources/` (git-ignored, not git submodules) and generate skills from their documentation (`sources/{project}/docs/`).

- Workflow: Read docs -> Understand -> Generate skills
- **Important:** `skills/{project}/` name must match `sources/{project}/`.

### Type 2: Hand-written Skills

Opinionated skills encoding author preferences, experience, tastes, and best practices. Do not modify them unless explicitly asked.

## Repository Structure

```text
.
├── meta.ts                     # Upstream repo metadata (repos & URLs)
├── instructions/               # Project-specific generation overrides
│   └── {project}.md
├── sources/                    # Type 1: git-ignored OSS doc clones
│   └── {project}/
│       └── docs/
└── skills/                     # Generated or hand-written skills
    └── {output-name}/
        ├── SKILL.md            # Index of all references
        ├── GENERATION.md       # Tracking metadata (Type 1 only)
        └── references/
            └── *.md            # Categorized reference files
```

## Workflows (Generated Skills)

### Adding a New Project

1. Add an entry to `sources` in `meta.ts` (`'new-project': 'https://github.com/org/repo'`).
2. Clone/sync upstream docs into `sources/{project}/` (e.g., via repo init/sync script).
3. Follow the generation steps below.

### Categorizing & Creating New Skills

- Categorize references using filename prefixes such as `core-`, `features-`, `best-practices-`, `advanced-` (add domain categories when helpful).
- **Read** source docs from `sources/{project}/docs/` and any `instructions/{project}.md` overrides.
- **Create** individual files under `skills/{project}/references/`.
- **Create** `SKILL.md` as a concise index table.
- **Create** `GENERATION.md` recording the source git SHA.

### Updating Generated Skills

1. Inspect upstream changes since the SHA recorded in `GENERATION.md`:
   ```bash
   cd sources/{project}
   git diff {old-sha}..HEAD -- docs/
   ```
2. Update affected reference files based on the diff.
3. Update `SKILL.md` with the new project version, sync date, and index table.
4. Update `GENERATION.md` with the new `HEAD` SHA.

## File Formats

### `SKILL.md` (Generated Index)

Use `kebab-case` for `name`, set `metadata.version` to the sync date, and record the upstream project version:

```markdown
---
name: {name}
description: {description}
metadata:
  author: <author>
  version: "2026.1.1"
  source: Generated from {source-url}
---

> Based on {project} v{version}, generated at {date}.

Brief summary of the project context.

## Core References

| Topic | Description | Reference |
|-------|-------------|-----------|
| Core Concept | Concise scope summary | [core-concept](references/core-concept.md) |
```

### `GENERATION.md`

```markdown
# Generation Info

- **Source:** `sources/{project}`
- **Git SHA:** `abc123def456...`
- **Generated:** 2026-01-15
```

### `references/*.md`

One concept per file, with trailing source links:

```markdown
---
name: {name}
description: {description}
---

# {Concept Name}

Brief description of what this reference covers.

## Usage

Code examples and practical patterns.

## Key Points

- Important detail 1
- Important detail 2

<!--
Source references:
- {source-url}
-->
```

## Writing Guidelines

1. **Rewrite for agents** — synthesize for LLM consumption; never copy docs verbatim.
2. **Be practical** — prioritize usage patterns and working code examples.
3. **Be concise** — cut fluff and keep only essential details.
4. **One concept per file** — split large topics cleanly.
5. **Include code** — always provide concrete, working examples.
6. **Explain why** — state when and why to use a pattern, not just how.
