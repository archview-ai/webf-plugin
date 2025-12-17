# XSS & Sanitization Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## What to look for

- Rendering untrusted HTML strings directly
- Building HTML with string concatenation
- Inserting user-controlled values into the DOM without escaping

## Recommended mitigations

- Sanitize HTML content before rendering
- Validate and constrain inputs (schema validation where possible)
- Avoid “HTML as strings” patterns when feasible; prefer structured rendering

## Review checklist

- Where is HTML coming from?
- Can the user influence it?
- Is there sanitization/escaping at the boundary?
- Are URL parameters validated?
