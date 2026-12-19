---
name: go-lint
description: Configure Go linting, formatting, anti-slop golangci-lint v2 rules, nolintlint anti-suppression, deadcode/go mod tidy checks, and lefthook/CI gates in .golangci.yml.
---

# Go Lint & Quality Gate (`go-lint`)

Unified static quality stack for Go projects: **golangci-lint v2 (gofumpt + goimports + anti-slop linters) + deadcode + go mod tidy -diff + lefthook**.

## Hard Rules

1. **Single config source (`.golangci.yml` v2)**: Put both `formatters` and `linters` in root `.golangci.yml` with `version: "2"`. Never use legacy v1 keys (`linters-settings`, `issues.exclude-rules`) or separate formatting configs.
2. **Isolate tool pinning from main `go.mod`**: On Go 1.24+, pin `golangci-lint` and `deadcode` in a separate `tools.mod` (`go get -tool -modfile=tools.mod ...`) rather than the root `go.mod` so linter transitive dependencies do not pollute module requirements or break `go mod tidy`. Alternatively pin an exact release binary in CI.
3. **Never suppress errors casually**: Do not add bare `//nolint` directives to silence failures. Fix the root cause or simplify the code; `nolintlint` requires a specific linter name, an explanation comment, and rejects unused suppressions.
4. **Always run tests with `-race`**: The golden CI gate must run `go test -race ./...`, not bare `go test ./...`.

## Root `.golangci.yml` Setup (v2)

Pin tools in an isolated `tools.mod` (Go 1.24+):

```bash
go mod init -modfile=tools.mod <module-path>/tools
go get -tool -modfile=tools.mod github.com/golangci/golangci-lint/v2/cmd/golangci-lint@latest
go get -tool -modfile=tools.mod golang.org/x/tools/cmd/deadcode@latest
```

Configure root `.golangci.yml` (v2 schema — `linters.settings` and `linters.exclusions`, not v1 `linters-settings`):

```yaml
version: "2"

formatters:
  enable:
    - gofumpt
    - goimports
  exclusions:
    generated: lax

linters:
  default: standard
  enable:
    # Correctness & anti-slop
    - errcheck
    - errorlint
    - wrapcheck
    - forcetypeassert
    - exhaustive
    - nilnil
    - gocritic
    - revive
    - forbidigo
    - depguard
    - unused
    # Anti-suppression
    - nolintlint
  settings:
    nolintlint:
      allow-unused: false
      require-explanation: true
      require-specific: true
  exclusions:
    generated: lax
    rules:
      - path: _test\.go
        linters:
          - wrapcheck
```

### Custom Project Analyzers (When Needed)

Use `forbidigo` and `depguard` for banned calls and import boundaries; only reach for the `golangci-lint` Module Plugin System (`go/analysis`) when project-specific AST/type rules are truly required.

## Repo-Wide Dead Code & Dependency Hygiene

- `go tool -modfile=tools.mod deadcode ./...` (or `deadcode ./...`) catches unreachable exported functions across packages (Go's counterpart to `knip`). For pure library modules without `main` packages, pass `-test` or inspect exported APIs carefully before deleting.
- `go mod tidy -diff` (Go 1.23+) fails cleanly in CI if `go.mod`/`go.sum` has unused or drifted dependencies without modifying files.
- Delete reported dead code rather than ignoring it.

## Git Hooks & Golden CI Gate

Configure `lefthook.yml` (`lefthook install`) for fast staged checks:

```yaml
pre-commit:
  commands:
    fmt:
      glob: "*.go"
      run: go tool -modfile=tools.mod golangci-lint fmt {staged_files}
      stage_fixed: true
    lint:
      glob: "*.go"
      run: go tool -modfile=tools.mod golangci-lint run --new-from-rev=HEAD
```

Standard `ci` target (`Makefile` or `justfile`):

```bash
go tool -modfile=tools.mod golangci-lint fmt --diff \
  && go tool -modfile=tools.mod golangci-lint run \
  && go mod tidy -diff \
  && go tool -modfile=tools.mod deadcode ./... \
  && go test -race ./...
```

Verify the full `ci` gate passes before finishing any task.
