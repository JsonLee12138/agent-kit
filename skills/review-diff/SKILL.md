---
name: review-diff
description: Conduct a two-axis local diff review separating Standards and Maintenance Surface (repo rules + Fowler smells) from Spec and Scope Creep using isolated contexts before committing.
---

# Review Diff (Local Two-Axis Review)

Evaluate local changes across two deliberately separated axes—**Standards & Maintenance Surface** and **Spec & Scope**—without merging or reranking findings between them. Local workflow only (no GitHub PR commenting, labeling, or merging).

## Process

### 1. Pin the Fixed Point

- For uncommitted work: `git diff HEAD` + untracked files (`git ls-files --others --exclude-standard`).
- For branch work: `git diff --merge-base <base>` (confirm `<base>` resolves and diff is non-empty).

### 2. Locate Spec & Standards Sources

- **Spec source**: Explicit path/arg, matching doc under `docs/` or `.artifacts/specs/`, or stated task requirement. If none exists, skip Axis 2 and note `"No spec available"`.
- **Standards sources**: Collect `AGENTS.md`, `rules/*.md`, `CODING_STANDARDS.md`, `CONTRIBUTING.md` if present. Documented repo rules always override the baseline below; skip anything tooling (`vp check`, `knip`) already enforces.

**Fowler Smell Baseline** (flag as judgement calls only):
- *Speculative Generality* (unneeded abstractions/hooks/options)
- *Middle Man* (pass-through wrappers)
- *Duplicated Code* / *Repeated Switches*
- *Feature Envy* / *Data Clumps* / *Primitive Obsession*
- *Shotgun Surgery* / *Divergent Change*
- *Mysterious Name* / *Message Chains* / *Refused Bequest*

### 3. Run Two Isolated Passes in Parallel

Launch two fresh-context subagents simultaneously (or two strictly isolated passes if subagents are unavailable):

- **Axis 1 — Standards, Smells & Maintenance Surface** (<400 words):
  1. Violations of repo standards (cite file + rule).
  2. Smells from the baseline (name smell + quote hunk).
  3. Unnecessary expansion of maintenance surface (new public APIs, configs, dependencies, single-adapter seams) and obvious boundary/security risks.
- **Axis 2 — Spec & Scope** (<400 words):
  1. Spec requirements missing or only partially implemented.
  2. Implemented behavior that contradicts the spec.
  3. **Scope creep**: unrequested features, speculative config, or drive-by refactors unrelated to the task. Quote spec/requirement lines.

### 4. Aggregate Side-by-Side

Present `## Standards & Maintenance Surface` and `## Spec & Scope` verbatim side by side. **Do not merge or rerank across axes.** End with a one-line count/severity summary per axis, leaving code edits to the user (or follow-up `/simplify-diff`).
