---
description: (Maintainers) Refresh the bundled OpenWebF docs snapshot used by the MCP server.
argument-hint: [--from-dir <dir>]
allowed-tools: Bash
---

# Update OpenWebF Docs Snapshot (Maintainers)

This regenerates `webf-plugin/mcp/data/openwebf-docs.json`.

## Steps

1. If the user provided `$ARGUMENTS` like `--from-dir <dir>`, use offline mode (no network).
   - Recommended for this repo: `--from-dir .docfetch`
1. Otherwise, explain that online refresh requires network access to fetch `https://openwebf.com/en/docs`.
1. Run the update script from the repo root (choose one):
   - Offline: `python3 webf-plugin/mcp/scripts/update-docs.py --from-dir .docfetch`
   - Online: `python3 webf-plugin/mcp/scripts/update-docs.py`
1. Re-run MCP self-test:
   - `cd webf-plugin/mcp && npm run self-test`
