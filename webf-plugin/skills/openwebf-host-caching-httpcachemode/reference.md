# Caching Playbook (WebF)

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Define target behavior

- Dev: prefer predictable freshness (often disable caching or use aggressive cache-busting).
- Prod static assets: cache-first with versioned URLs.
- Dynamic content: network-first with fallback if needed.

## Recommended components

- Explicit `HttpCacheMode` selection
- Cache headers that match your CDN strategy
- Cache-busting/version strategy (path-based or query-based)
- Clear-cache mechanism for debugging (e.g. `WebF.clearAllCaches`)

## Diagnosing stale content

- Confirm which URL is being loaded (and whether it’s versioned).
- Inspect CDN and response headers.
- Verify whether WebF cache is being cleared between tests.
