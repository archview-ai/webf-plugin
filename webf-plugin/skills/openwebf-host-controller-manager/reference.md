# WebFControllerManager Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## When to use a controller manager

Use a manager when controller lifecycle and reuse matter:

- multiple routes/subviews
- expensive initialization you want to amortize
- pre-render/preload for faster UX

## Common patterns

- Central initialization near app startup
- Named controllers mapped to route intents
- Pre-render controllers for critical routes

## Verification checklist

- Controllers are disposed intentionally (no leaks)
- Navigation uses the correct controller for each screen
- Reload behavior is consistent across dev/prod

## Common pitfalls

- Creating controllers inside build methods unintentionally
- Reusing controllers across incompatible routes without resetting state
