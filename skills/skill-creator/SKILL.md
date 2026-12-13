---
name: skill-creator
description: Create, refactor, or validate Agent Skills under skills/ using writing-for-agents principles, progressive disclosure, and anti-sprawl checks.
---

# Skill Creator

Build lean, predictable skills that spend context load intentionally and avoid shipping knowledge the model already has.

## Skill Anatomy

```text
skills/<name>/
├── SKILL.md           # Required: frontmatter (name, description) + core workflow
├── references/        # Optional: branch-disclosed tables, specs, domain docs
├── scripts/           # Optional: deterministic CLI helpers or validators
└── assets/            # Optional: templates or config files copied into output
```

## Authoring Rules (`writing-for-agents`)

1. **Context pointers (`description`)**:
   - Front-load the verb and domain (`Configure...`, `Review...`, `Scaffold...`).
   - Write one trigger per distinct branch; collapse synonyms.
   - Cut filler (`This skill helps you...`) and keep total length concise (~150–350 chars).
2. **Three-tier information hierarchy**:
   - **In-file steps**: ordered actions the agent runs every time.
   - **In-file reference**: non-negotiable guardrails consulted on every branch.
   - **Disclosed reference (`references/*.md`)**: deep material loaded only when a specific branch fires.
3. **Branching test & co-location**:
   - Inline what every branch needs; push branch-only details into `references/`.
   - Keep each concept's definition, rules, and caveats under one heading.
4. **Prevent sprawl & omit known basics**:
   - Keep `SKILL.md` <= 150 lines (never exceed 200 without splitting).
   - Skip language basics, generic install instructions, and textbook intros.
   - Link to live upstream docs (`llms-full.txt`, official guides) instead of copying snapshots for fast-moving tools.

## Workflow

1. **Scope branches**: List the distinct user intents the skill handles and what non-obvious constraints exist.
2. **Design structure**: Decide what belongs inline in `SKILL.md` vs `references/` or `scripts/`.
3. **Scaffold or edit**: Initialize via `python3 scripts/init_skill.py <name> --path skills` when creating from scratch, or edit files directly.
4. **Validate**: Run the validation gate from repo root:
   ```bash
   python3 skills/skill-creator/scripts/quick_validate.py --all skills
   ```
5. **Check discovery**: Run `npx skills add . --list` to confirm clean registration.
