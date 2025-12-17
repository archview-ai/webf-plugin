---
description: Deploy WebF app assets to CDN with cache strategy, versioning, and rollback.
argument-hint: [path]
allowed-tools: Read, Grep, Glob, Bash, Edit, Write, mcp__openwebf__docs_search, mcp__openwebf__docs_get_section
---

# WebF App Asset Deployment (CDN)

Help the user deploy built WebF app assets to a CDN safely.

## Steps

1. If the user passed `$ARGUMENTS`, treat it as the directory to inspect; otherwise use the current working directory.
1. Call `mcp__openwebf__docs_search` for “Deploying Updates” and “Deployment”.
1. Provide a deployment plan:
   - Build output (`npm run build`)
   - Upload to CDN (Vercel/Netlify/S3/GitHub Pages/etc)
   - Cache headers + cache busting
   - Versioning and rollback
1. If the user’s host app loads remote bundles, explain how to roll out and revert without breaking store policies.
