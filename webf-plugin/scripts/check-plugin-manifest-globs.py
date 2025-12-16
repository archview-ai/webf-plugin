#!/usr/bin/env python3

import glob
import json
import os
import sys


def _plugin_root() -> str:
    return os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def _strip_dot_slash(p: str) -> str:
    return p[2:] if p.startswith("./") else p


def main() -> int:
    plugin_root = _plugin_root()
    manifest_path = os.path.join(plugin_root, ".claude-plugin", "plugin.json")

    with open(manifest_path, "r", encoding="utf-8") as f:
        manifest = json.load(f)

    errors: list[str] = []
    results: list[tuple[str, str, int]] = []

    for key in ("commands", "agents", "skills"):
        pattern = manifest.get(key)
        if not isinstance(pattern, str) or not pattern.strip():
            errors.append(f"{key}: missing or not a string")
            continue

        rel = _strip_dot_slash(pattern)
        matches = glob.glob(os.path.join(plugin_root, rel))
        results.append((key, pattern, len(matches)))
        if not matches:
            errors.append(f"{key}: glob matched 0 files: {pattern}")

    for key in ("hooks", "mcpServers"):
        value = manifest.get(key)
        if not isinstance(value, str) or not value.strip():
            errors.append(f"{key}: missing or not a string")
            continue

        rel = _strip_dot_slash(value)
        full_path = os.path.join(plugin_root, rel)
        if not os.path.exists(full_path):
            errors.append(f"{key}: path not found: {value}")

    if errors:
        print("Plugin manifest glob/path check failed:")
        for err in errors:
            print(f"- {err}")
        return 1

    print("Plugin manifest glob/path check passed:")
    for key, pattern, count in results:
        print(f"- {key}: {pattern} -> {count} file(s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

