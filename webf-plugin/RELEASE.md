# Release checklist

This repo ships a Claude Code marketplace (`.claude-plugin/marketplace.json`) containing the `openwebf` plugin (`webf-plugin/`).

## 1) Validate + test (required)

- Validate manifests:
  - `claude plugin validate .`
  - `claude plugin validate webf-plugin`
- MCP build + tests:
  - `cd webf-plugin/mcp && npm ci`
  - `npm run build`
  - `npm run self-test`
  - `npm run mcp:smoke-test`

## 2) (Optional) Update docs snapshot

- Offline (preferred for this repo):
  - `python3 webf-plugin/mcp/scripts/update-docs.py --from-dir .docfetch`
- Online (requires network):
  - `python3 webf-plugin/mcp/scripts/update-docs.py`

Then re-run:
- `cd webf-plugin/mcp && npm run self-test && npm run mcp:smoke-test`

## 3) Bump versions (required)

- `webf-plugin/.claude-plugin/plugin.json` (`version`)
- `webf-plugin/mcp/src/server.ts` (MCP server version)

Then rebuild:
- `cd webf-plugin/mcp && npm run build`

## 4) Publish

- Ensure the marketplace repo is accessible (GitHub recommended).
- Users can install via:
  - `/plugin marketplace add <owner>/<repo>`
  - `/plugin install openwebf@openwebf`
