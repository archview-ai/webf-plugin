---
description: App Store + Play Store guidelines for WebF-based apps (compliance checklist).
argument-hint: [path]
allowed-tools: mcp__openwebf__docs_search, mcp__openwebf__docs_get_section
---

# Store Guidelines (iOS + Android)

Help ensure a WebF-based Flutter app complies with store policies.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__docs_search` for “Store Guidelines”.
1. Summarize:
   - What is allowed to update remotely vs what must be in the binary
   - Common rejection causes
1. Provide a “ship checklist” tailored to the user’s update strategy (remote bundles, feature flags, etc.).
