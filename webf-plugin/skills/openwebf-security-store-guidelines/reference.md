# Store Guidelines Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## What to clarify

- Are you shipping remote-updatable bundles?
- Can your remote updates change “app behavior” vs “content”?
- Do you have version pinning and rollback?

## Recommended approach

- Treat remote bundles as a controlled release artifact:
  - versioned URLs
  - staged rollout
  - fast rollback
  - audit/logging of deployed versions

## Deliverables

- A written policy for what can change remotely
- A release process with verification and rollback steps
