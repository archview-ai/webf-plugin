# CDN Deployment Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Build

- Produce a production build (e.g. `npm run build`).
- Confirm output directory and entry files.

## Deploy

- Upload assets to CDN/hosting.
- Configure cache headers:
  - immutable assets (hashed) → long cache
  - entry HTML/manifest → short cache or no-cache

## Verify

- Load the deployed URL in WebF Go and in the host app (if applicable).
- Validate that the correct version is served (no stale cache).

## Monitor

- Error tracking and logs
- Analytics for bundle versions
