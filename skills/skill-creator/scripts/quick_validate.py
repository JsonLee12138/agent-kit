#!/usr/bin/env python3
"""
Validation script for Agent Skills in agent-kit.
Supports validating a single skill directory or `--all <skills_root>`.
"""

import re
import sys
from pathlib import Path

SPRAWL_LINE_LIMIT = 200
DESC_WARN_LIMIT = 500
JUNK_NAMES = {".DS_Store", "__pycache__"}


def extract_frontmatter(content: str) -> tuple[str | None, str | None]:
    if not content.startswith("---\n"):
        return None, "No YAML frontmatter found at start of SKILL.md"
    match = re.match(r"^---\n(.*?)\n---\n?", content, re.DOTALL)
    if not match:
        return None, "Invalid YAML frontmatter closing delimiter"
    return match.group(1), None


def parse_scalar_field(frontmatter: str, field: str) -> str | None:
    pattern = rf"^{re.escape(field)}:\s*(.+)$"
    match = re.search(pattern, frontmatter, re.MULTILINE)
    if not match:
        return None
    val = match.group(1).strip()
    if (val.startswith('"') and val.endswith('"')) or (
        val.startswith("'") and val.endswith("'")
    ):
        val = val[1:-1]
    return val.strip()


def validate_skill(skill_path: Path) -> tuple[bool, list[str], list[str]]:
    """Return (is_valid, errors, warnings)."""
    errors: list[str] = []
    warnings: list[str] = []

    if not skill_path.is_dir():
        return False, [f"Not a directory: {skill_path}"], warnings

    skill_md = skill_path / "SKILL.md"
    if not skill_md.exists():
        return False, ["SKILL.md not found"], warnings

    content = skill_md.read_text(encoding="utf-8")
    lines = content.splitlines()
    if len(lines) > SPRAWL_LINE_LIMIT:
        warnings.append(
            f"Sprawl warning: SKILL.md has {len(lines)} lines (> {SPRAWL_LINE_LIMIT})"
        )

    frontmatter, fm_err = extract_frontmatter(content)
    if fm_err or frontmatter is None:
        errors.append(fm_err or "Invalid frontmatter")
        return False, errors, warnings

    name = parse_scalar_field(frontmatter, "name")
    if not name:
        errors.append("Missing 'name' in frontmatter")
    else:
        if not re.match(r"^[a-z0-9-]+$", name) or name.startswith("-") or name.endswith("-") or "--" in name:
            errors.append(f"Invalid kebab-case name '{name}'")
        if name != skill_path.name:
            errors.append(f"Frontmatter name '{name}' does not match directory '{skill_path.name}'")

    description = parse_scalar_field(frontmatter, "description")
    if not description:
        errors.append("Missing 'description' in frontmatter")
    else:
        if "<" in description or ">" in description:
            errors.append("Description cannot contain '<' or '>'")
        if len(description) > DESC_WARN_LIMIT:
            warnings.append(
                f"Context-load warning: description is {len(description)} chars (> {DESC_WARN_LIMIT})"
            )

    # Check local markdown links inside SKILL.md (outside fenced code blocks)
    in_fence = False
    for line_no, line in enumerate(lines, start=1):
        stripped = line.strip()
        if stripped.startswith("```"):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        for match in re.finditer(r"\[[^\]]+\]\(([^)]+)\)", line):
            target = match.group(1).strip().split("#", 1)[0]
            if not target or target.startswith(("http://", "https://", "mailto:")):
                continue
            resolved = (skill_path / target).resolve()
            if not resolved.exists():
                errors.append(f"Broken local link at line {line_no}: {target}")

    # Check junk files inside skill folder
    for item in skill_path.rglob("*"):
        if item.name in JUNK_NAMES or item.suffix == ".pyc":
            errors.append(f"Junk artifact found: {item.relative_to(skill_path)}")

    return len(errors) == 0, errors, warnings


def main() -> int:
    args = sys.argv[1:]
    if len(args) == 2 and args[0] == "--all":
        root = Path(args[1])
        if not root.is_dir():
            print(f"[ERROR] Skills root not found: {root}")
            return 1
        targets = sorted(p for p in root.iterdir() if p.is_dir() and not p.name.startswith("."))
    elif len(args) == 1:
        targets = [Path(args[0])]
    else:
        print("Usage: quick_validate.py <skill_directory> | --all <skills_root>")
        return 1

    if not targets:
        print("[ERROR] No skill directories found")
        return 1

    failed = False
    for target in targets:
        ok, errs, warns = validate_skill(target)
        status = "PASS" if ok else "FAIL"
        print(f"[{status}] {target.name}")
        for w in warns:
            print(f"  WARN: {w}")
        for e in errs:
            print(f"  ERR:  {e}")
        if not ok:
            failed = True

    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
