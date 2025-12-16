#!/usr/bin/env python3

from __future__ import annotations

import glob
import os
import re
import sys
from dataclasses import dataclass
from pathlib import Path


NAME_RE = re.compile(r"^[a-z0-9-]{1,64}$")
MCP_TOOL_RE = re.compile(r"\bmcp__openwebf__[A-Za-z0-9_]+\b")
MD_LINK_RE = re.compile(r"\[[^\]]+\]\(([^)]+)\)")

EXCLUSIVE_DESCRIPTION_TOKENS: dict[str, str] = {
    "devtools://": "openwebf-app-webf-go",
    "WEBF_NATIVE_LOG": "openwebf-app-webf-go",
    "performance.mark": "openwebf-app-performance-js",
    "Vitest": "openwebf-app-testing-vitest",
    "React Testing Library": "openwebf-app-testing-vitest",
    "WebFBundle": "openwebf-host-bundle-loading",
    "WebFControllerManager": "openwebf-host-controller-manager",
    "WebFSubView": "openwebf-host-hybrid-routing",
    "HttpCacheMode": "openwebf-host-caching-httpcachemode",
    "WebF.clearAllCaches": "openwebf-host-caching-httpcachemode",
    "dumpLoadingState": "openwebf-host-performance-metrics",
    "module-codegen": "openwebf-bridge-module-codegen",
    "*.module.d.ts": "openwebf-bridge-module-codegen",
}


@dataclass(frozen=True)
class SkillError:
    path: str
    message: str


def _plugin_root() -> Path:
    return Path(__file__).resolve().parent.parent


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _parse_frontmatter(text: str, *, path: str) -> tuple[dict[str, str], str | None]:
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return {}, f"{path}: missing YAML frontmatter (expected --- on line 1)"

    end = None
    for i in range(1, len(lines)):
        if lines[i].strip() == "---":
            end = i
            break
    if end is None:
        return {}, f"{path}: missing closing --- for YAML frontmatter"

    fm: dict[str, str] = {}
    for idx, raw in enumerate(lines[1:end], start=2):
        if "\t" in raw:
            return {}, f"{path}:{idx}: tab found in YAML frontmatter (use spaces)"
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        if ":" not in line:
            return {}, f"{path}:{idx}: invalid YAML line (expected key: value): {raw!r}"
        key, value = line.split(":", 1)
        key = key.strip()
        value = value.strip()
        if not key:
            return {}, f"{path}:{idx}: empty YAML key"
        fm[key] = value

    return fm, None


def _split_tools(value: str) -> list[str]:
    # Our plugin uses comma-separated lists in YAML scalars. Keep it simple and deterministic.
    parts = [p.strip() for p in value.split(",")]
    return [p for p in parts if p]


def _validate_links(skill_dir: Path, skill_md_text: str, *, path: str) -> list[SkillError]:
    errors: list[SkillError] = []
    for target in MD_LINK_RE.findall(skill_md_text):
        target = target.strip()
        if not target:
            continue
        if "://" in target:
            continue
        if target.startswith("#"):
            continue
        # Allow mailto:
        if target.lower().startswith("mailto:"):
            continue

        resolved = (skill_dir / target).resolve()
        # Ensure it stays inside the skill dir.
        try:
            resolved.relative_to(skill_dir.resolve())
        except ValueError:
            errors.append(SkillError(path, f"link points outside skill directory: {target}"))
            continue

        if not resolved.exists():
            errors.append(SkillError(path, f"linked file not found: {target}"))
    return errors


def _find_mcp_tools_in_dir(skill_dir: Path) -> set[str]:
    tokens: set[str] = set()
    for md_path in skill_dir.glob("*.md"):
        try:
            text = _read_text(md_path)
        except UnicodeDecodeError:
            continue
        tokens.update(MCP_TOOL_RE.findall(text))
    return tokens


def main() -> int:
    plugin_root = _plugin_root()
    skills_glob = str(plugin_root / "skills" / "*" / "SKILL.md")

    skill_files = sorted(glob.glob(skills_glob))
    if not skill_files:
        print("No skills found.", file=sys.stderr)
        return 1

    errors: list[SkillError] = []
    skill_index: list[tuple[str, str, str, bool]] = []

    for skill_path_str in skill_files:
        skill_path = Path(skill_path_str)
        rel_path = os.path.relpath(skill_path, plugin_root)
        skill_dir = skill_path.parent

        text = _read_text(skill_path)
        fm, err = _parse_frontmatter(text, path=rel_path)
        if err:
            errors.append(SkillError(rel_path, err))
            continue

        name = fm.get("name", "")
        desc = fm.get("description", "")
        allowed_tools_raw = fm.get("allowed-tools", "")

        if not name:
            errors.append(SkillError(rel_path, "missing frontmatter field: name"))
        elif not NAME_RE.match(name):
            errors.append(SkillError(rel_path, f"invalid name (must match {NAME_RE.pattern}): {name!r}"))

        if not desc:
            errors.append(SkillError(rel_path, "missing frontmatter field: description"))
        elif len(desc) > 1024:
            errors.append(SkillError(rel_path, f"description too long ({len(desc)} > 1024)"))

        if not allowed_tools_raw:
            errors.append(SkillError(rel_path, "missing frontmatter field: allowed-tools"))

        is_deprecated = desc.startswith("DEPRECATED")
        skill_index.append((name, desc, rel_path, is_deprecated))

        errors.extend(_validate_links(skill_dir, text, path=rel_path))

        allowed_tools = set(_split_tools(allowed_tools_raw))
        referenced_mcp_tools = _find_mcp_tools_in_dir(skill_dir)
        missing = sorted(t for t in referenced_mcp_tools if t not in allowed_tools)
        if missing:
            errors.append(
                SkillError(
                    rel_path,
                    "missing allowed-tools entries for referenced MCP tools: " + ", ".join(missing),
                )
            )

    # Enforce high-signal trigger tokens only appear in the intended Skill description.
    descriptions = {name: (desc, rel_path, is_deprecated) for name, desc, rel_path, is_deprecated in skill_index if name}
    for token, expected_skill in EXCLUSIVE_DESCRIPTION_TOKENS.items():
        expected = descriptions.get(expected_skill)
        if not expected:
            errors.append(SkillError("webf-plugin/scripts/check-skills.py", f"exclusive token mapping references missing skill: {expected_skill}"))
            continue

        token_lower = token.lower()
        found: list[str] = []
        for name, (desc, _path, _deprecated) in descriptions.items():
            if token_lower in desc.lower():
                found.append(name)

        if expected_skill not in found:
            errors.append(SkillError(descriptions[expected_skill][1], f"expected description to include token {token!r} for disambiguation"))
            continue

        extra = sorted(n for n in found if n != expected_skill)
        if extra:
            for n in extra:
                errors.append(SkillError(descriptions[n][1], f"description should not include disambiguation token {token!r} (reserved for {expected_skill})"))

    if errors:
        print("Skill validation failed:", file=sys.stderr)
        for e in errors:
            print(f"- {e.path}: {e.message}", file=sys.stderr)
        return 1

    print(f"Skill validation passed: {len(skill_files)} skill(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
