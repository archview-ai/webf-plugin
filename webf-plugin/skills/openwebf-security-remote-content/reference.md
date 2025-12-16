# Remote Content Security Playbook

## Key risks

- Loading untrusted remote bundles
- Weak URL validation (open redirect style issues)
- Missing HTTPS and transport protections
- Clickjacking / UI redress where applicable

## Recommended mitigations

- Allowlist acceptable domains and schemes
- Require HTTPS
- Version/pin remote content and support rollback
- Separate “dev URLs” from production URLs

## Review checklist

- Where is the bundle URL defined?
- Is URL validation performed before loading?
- Is there a rollback path if a bad bundle ships?
- Are logs/analytics capturing bundle version and failures?

