---
trigger: always_on
description: Code organization, explicitness over implicit magic, TypeScript boundary clarity, why-only comments, and strict CI gate discipline inspired by Anthony Fu.
---

# Antfu Conventions

## Code Organization
- **Single responsibility**: Keep each source file focused on one clear scope; split large files handling unrelated concerns.
- **Extract shared definitions**: Move shared types/interfaces into `types.ts` or `types/*.ts` and shared constants into `constants.ts` as modules grow.

## Explicitness Over Magic
- **Prefer traceable, explicit code** readable by humans and agents without running IDE tooling.
- **Explicit imports**: Prefer explicit `import` statements; avoid introducing auto-imports in new projects.
- **Relative imports by default**: Use `./foo` and `../bar` unless path aliases (`@/`, `~/`, `#imports`) are already configured in the project.

## Runtime & TypeScript Clarity
- **Prefer isomorphic code**: Write runtime-agnostic code across Node, browser, and workers when practical; mark environment-specific files at the top (`// @env node`, `// @env browser`).
- **Explicit public boundaries**: Declare explicit return types on exported/public functions and extract complex inline types into named `type` or `interface` declarations.

## Comments
- **Self-explanatory code first**: Avoid narrating *what* the code does.
- **Explain "why", not "how"**: Document constraints, workarounds, and non-obvious tradeoffs only.

## CI Gate Discipline
- **Fix root causes**: Never silence lint, typecheck, dead-code, or test failures with `oxlint-disable`, `eslint-disable`, `@ts-ignore`, or explicit `any`—fix the cause or simplify the code.
