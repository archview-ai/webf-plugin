# Versioning & Rollback Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Versioning

- Use explicit versions (e.g. `v2025.12.16` or semantic versions).
- Prefer versioned URLs for immutable bundles.

## Cache busting

- Path-based busting is usually simplest (new version → new path).
- Ensure entrypoints are not cached too aggressively.

## Rollback

- Keep at least one previous known-good version available.
- Provide a server-side switch or host-side override to revert.

## Progressive rollout

- Use channels (stable/beta) or feature flags.
- Monitor errors and performance per version.
