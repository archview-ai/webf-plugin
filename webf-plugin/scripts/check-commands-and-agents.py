#!/usr/bin/env python3

from __future__ import annotations

import glob
import json
import os
import re
import sys
from dataclasses import dataclass
from pathlib import Path


NAME_RE = re.compile(r"^[a-z0-9-]{1,64}$")
MCP_TOOL_RE = re.compile(r"\bmcp__openwebf__[A-Za-z0-9_]+\b")


@dataclass(frozen=True)
class CheckError:
    path: str
    message: str


def _plugin_root() -> Path:
    return Path(__file__).resolve().parent.parent


def _read_text(path: Path) -> str:
    return path.read_text(encoding="utf-8")


def _strip_dot_slash(p: str) -> str:
    return p[2:] if p.startswith("./") else p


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


def _split_csv(value: str) -> list[str]:
    parts = [p.strip() for p in value.split(",")]
    return [p for p in parts if p]


def _load_manifest(plugin_root: Path) -> dict[str, object]:
    manifest_path = plugin_root / ".claude-plugin" / "plugin.json"
    return json.loads(manifest_path.read_text(encoding="utf-8"))


def _glob_from_manifest(plugin_root: Path, pattern: str) -> list[Path]:
    rel = _strip_dot_slash(pattern)
    return [Path(p) for p in glob.glob(str(plugin_root / rel))]


def _load_skill_names(plugin_root: Path) -> set[str]:
    names: set[str] = set()
    for skill_path_str in glob.glob(str(plugin_root / "skills" / "*" / "SKILL.md")):
        p = Path(skill_path_str)
        rel = os.path.relpath(p, plugin_root)
        fm, err = _parse_frontmatter(_read_text(p), path=rel)
        if err:
            continue
        name = fm.get("name", "").strip()
        if name:
            names.add(name)
    return names


def _check_commands(plugin_root: Path, patterns: list[str]) -> list[CheckError]:
    errors: list[CheckError] = []
    files: list[Path] = []
    for pat in patterns:
        files.extend(_glob_from_manifest(plugin_root, pat))

    if not files:
        return [CheckError("webf-plugin/.claude-plugin/plugin.json", "commands: glob matched 0 files")]

    for path_obj in sorted(set(files)):
        rel_path = os.path.relpath(path_obj, plugin_root)
        text = _read_text(path_obj)
        fm, err = _parse_frontmatter(text, path=rel_path)
        if err:
            errors.append(CheckError(rel_path, err))
            continue

        desc = fm.get("description", "").strip()
        allowed_tools_raw = fm.get("allowed-tools", "").strip()

        if not desc:
            errors.append(CheckError(rel_path, "missing frontmatter field: description"))
        elif len(desc) > 1024:
            errors.append(CheckError(rel_path, f"description too long ({len(desc)} > 1024)"))

        if not allowed_tools_raw:
            errors.append(CheckError(rel_path, "missing frontmatter field: allowed-tools"))
            continue

        allowed_tools = set(_split_csv(allowed_tools_raw))
        referenced = set(MCP_TOOL_RE.findall(text))
        missing = sorted(t for t in referenced if t not in allowed_tools)
        if missing:
            errors.append(
                CheckError(
                    rel_path,
                    "missing allowed-tools entries for referenced MCP tools: " + ", ".join(missing),
                )
            )

    return errors


def _check_agents(plugin_root: Path, patterns: list[str], *, skill_names: set[str]) -> list[CheckError]:
    errors: list[CheckError] = []
    files: list[Path] = []
    for pat in patterns:
        files.extend(_glob_from_manifest(plugin_root, pat))

    if not files:
        return [CheckError("webf-plugin/.claude-plugin/plugin.json", "agents: glob matched 0 files")]

    for path_obj in sorted(set(files)):
        rel_path = os.path.relpath(path_obj, plugin_root)
        text = _read_text(path_obj)
        fm, err = _parse_frontmatter(text, path=rel_path)
        if err:
            errors.append(CheckError(rel_path, err))
            continue

        name = fm.get("name", "").strip()
        desc = fm.get("description", "").strip()
        tools_raw = fm.get("tools", "").strip()
        skills_raw = fm.get("skills", "").strip()

        if not name:
            errors.append(CheckError(rel_path, "missing frontmatter field: name"))
        elif not NAME_RE.match(name):
            errors.append(CheckError(rel_path, f"invalid name (must match {NAME_RE.pattern}): {name!r}"))

        if not desc:
            errors.append(CheckError(rel_path, "missing frontmatter field: description"))
        elif len(desc) > 1024:
            errors.append(CheckError(rel_path, f"description too long ({len(desc)} > 1024)"))

        if not tools_raw:
            errors.append(CheckError(rel_path, "missing frontmatter field: tools"))
            continue

        tools = set(_split_csv(tools_raw))
        referenced = set(MCP_TOOL_RE.findall(text))
        missing = sorted(t for t in referenced if t not in tools)
        if missing:
            errors.append(
                CheckError(
                    rel_path,
                    "missing tools entries for referenced MCP tools: " + ", ".join(missing),
                )
            )

        if skills_raw:
            for skill in _split_csv(skills_raw):
                if skill not in skill_names:
                    errors.append(CheckError(rel_path, f"unknown skill referenced in frontmatter: {skill}"))

    return errors


def main() -> int:
    plugin_root = _plugin_root()
    manifest = _load_manifest(plugin_root)

    commands_pattern = manifest.get("commands")
    agents_pattern = manifest.get("agents")

    errors: list[CheckError] = []

    if isinstance(commands_pattern, str) and commands_pattern.strip():
        errors.extend(_check_commands(plugin_root, [commands_pattern]))
    else:
        errors.append(CheckError("webf-plugin/.claude-plugin/plugin.json", "commands: missing or not a string"))

    skill_names = _load_skill_names(plugin_root)

    if isinstance(agents_pattern, str) and agents_pattern.strip():
        errors.extend(_check_agents(plugin_root, [agents_pattern], skill_names=skill_names))
    else:
        errors.append(CheckError("webf-plugin/.claude-plugin/plugin.json", "agents: missing or not a string"))

    if errors:
        print("Commands/agents validation failed:", file=sys.stderr)
        for e in errors:
            print(f"- {e.path}: {e.message}", file=sys.stderr)
        return 1

    print("Commands/agents validation passed:")
    print(f"- commands: {len(_glob_from_manifest(plugin_root, str(commands_pattern)))} file(s)")
    print(f"- agents: {len(_glob_from_manifest(plugin_root, str(agents_pattern)))} file(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

