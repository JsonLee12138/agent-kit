#!/usr/bin/env python3
"""
Deterministic sync from rules/*.md (AGY source) to .cursor/rules/*.mdc (Cursor rules).
Usage:
  python3 scripts/sync-rules.py          # Generate/update .cursor/rules/*.mdc files
  python3 scripts/sync-rules.py --check  # Verify .mdc files are in sync and no stray/orphan files exist
"""

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RULES_DIR = ROOT / "rules"
CURSOR_RULES_DIR = ROOT / ".cursor" / "rules"


def split_frontmatter(text: str, path: Path) -> tuple[dict[str, str], str]:
    match = re.match(r"^---\n(.*?)\n---\n(.*)$", text, re.DOTALL)
    if not match:
        raise ValueError(f"Missing YAML frontmatter in {path}")
    raw_fm, body = match.group(1), match.group(2)
    fields: dict[str, str] = {}
    for line in raw_fm.splitlines():
        if not line.strip() or line.strip().startswith("#"):
            continue
        if ":" not in line:
            raise ValueError(f"Invalid frontmatter line in {path}: {line}")
        key, val = line.split(":", 1)
        val = val.strip()
        if (val.startswith('"') and val.endswith('"')) or (
            val.startswith("'") and val.endswith("'")
        ):
            val = val[1:-1]
        fields[key.strip()] = val
    return fields, body


def render_mdc(fields: dict[str, str], body: str) -> str:
    description = fields.get("description", "").strip()
    if not description:
        raise ValueError("Rule frontmatter must include 'description'")
    trigger = fields.get("trigger", "").strip()
    always_apply = "true" if trigger == "always_on" else "false"

    fm_lines = ["---"]
    escaped_desc = description.replace('"', '\\"')
    fm_lines.append(f'description: "{escaped_desc}"')
    if "globs" in fields and fields["globs"].strip():
        escaped_globs = fields["globs"].strip().replace('"', '\\"')
        fm_lines.append(f'globs: "{escaped_globs}"')
    fm_lines.append(f"alwaysApply: {always_apply}")
    fm_lines.append("---")
    return "\n".join(fm_lines) + "\n" + body.lstrip("\n")


def main() -> int:
    check_only = "--check" in sys.argv[1:]
    if not RULES_DIR.is_dir():
        print(f"[ERROR] Rules directory not found: {RULES_DIR}")
        return 1

    md_files = sorted(RULES_DIR.glob("*.md"))
    if not md_files:
        print("[ERROR] No .md rule files found in rules/")
        return 1

    expected_stems = {p.stem for p in md_files}
    drifted: list[str] = []

    # Fail if any stray .mdc files remain in rules/
    for stray_mdc in sorted(RULES_DIR.glob("*.mdc")):
        drifted.append(f"Stray .mdc inside rules/ (must be in .cursor/rules/): {stray_mdc.name}")

    if not check_only:
        CURSOR_RULES_DIR.mkdir(parents=True, exist_ok=True)

    for md_path in md_files:
        fields, body = split_frontmatter(md_path.read_text(encoding="utf-8"), md_path)
        expected_mdc = render_mdc(fields, body)
        mdc_path = CURSOR_RULES_DIR / f"{md_path.stem}.mdc"

        if check_only:
            if not mdc_path.exists():
                drifted.append(f"Missing: .cursor/rules/{mdc_path.name}")
            elif mdc_path.read_text(encoding="utf-8") != expected_mdc:
                drifted.append(f"Out of sync: .cursor/rules/{mdc_path.name}")
        else:
            mdc_path.write_text(expected_mdc, encoding="utf-8")
            print(f"[SYNC] rules/{md_path.name} -> .cursor/rules/{mdc_path.name}")

    if CURSOR_RULES_DIR.is_dir():
        for mdc_path in sorted(CURSOR_RULES_DIR.glob("*.mdc")):
            if mdc_path.stem not in expected_stems:
                drifted.append(f"Orphaned .mdc without rules/*.md source: .cursor/rules/{mdc_path.name}")

    if drifted:
        for msg in drifted:
            print(f"[FAIL] {msg}")
        return 1

    if check_only:
        print(f"[PASS] All {len(md_files)} .cursor/rules/*.mdc files are in sync")
    return 0


if __name__ == "__main__":
    sys.exit(main())
