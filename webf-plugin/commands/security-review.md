---
description: Security checklist for OpenWebF/WebF apps (untrusted content, plugin vetting, API keys, storage).
argument-hint: [path]
allowed-tools: Read, Grep, Glob, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section
---

# Security Review (OpenWebF/WebF)

Perform a security-focused review of a WebF app + Flutter host setup.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__docs_search` for “Security” and summarize the highest-impact guidance.
1. Ask the user:
   - Do you load remote content? From where?
   - Do you use native plugins/bridge modules?
   - Any authentication / API keys in the WebF app?
1. Provide a checklist:
   - Never load untrusted content
   - Vet native plugins (source review + permissions)
   - Sanitize any HTML strings (avoid XSS)
   - Protect API keys (no client-side secrets)
   - Secure storage for sensitive data
