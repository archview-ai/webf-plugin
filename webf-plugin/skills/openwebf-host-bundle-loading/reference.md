# WebFBundle Playbook (Flutter Host)

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Step 0: Decide the loading mode

Pick explicitly based on your needs:

- **Remote URL (CDN):** fastest iteration and rollout control, but requires careful caching/versioning and store compliance.
- **Assets bundle:** safest and deterministic, but updates require app releases.
- **Localhost dev:** best for development; requires device network access.
- **Inline content:** good for minimal demos/tests, not typical for production apps.

## Step 1: Confirm baseline host wiring

- `webf` dependency present
- Controller lifecycle strategy chosen (prefer controller manager when multiple pages/controllers exist)
- Clear ownership of:
  - bundle URL / asset path
  - cache mode
  - navigation / routing integration

## Step 2: Implement the chosen WebFBundle

- Remote: use a stable base URL + versioned paths (or query-based cache busting).
- Assets: ensure assets are included in `pubspec.yaml` and the path matches.
- Localhost: use LAN IP (not `localhost`) when testing on mobile devices.

## Verification checklist

- First render succeeds
- Reload behavior is understood (dev vs prod)
- Caching behavior is intentional (stale content does not surprise you)

## Common failures

- Remote loads HTML but subresources fail (headers/CORS/mixed content)
- Mobile devices can’t reach dev server (network/IP/`--host`)
- Stale remote content due to caching strategy
