# Dev Server / HMR / Device Reachability Playbook

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## First questions to ask

- What platform is loading the URL (WebF Go desktop, iOS, Android)?
- What dev server and port (Vite default `5173`, etc.)?
- What URL is being loaded (is it `localhost`, LAN IP, or hostname)?
- What symptom:
  - Can’t connect / timeout
  - Page loads but assets fail
  - Page loads but HMR doesn’t update

## Reachability checklist

- Use LAN IP (e.g. `http://192.168.x.x:5173`) for mobile devices.
- Bind to all interfaces (Vite example):
  - `npm run dev -- --host`
- Check firewall allows inbound connections on the dev server port.
- Confirm phone/tablet and dev machine are on the same network and not isolated.

## Asset loading failures

- If HTML loads but JS/CSS fails, inspect network errors:
  - mixed content (HTTPS ↔ HTTP)
  - incorrect `base` path
  - blocked requests due to CORS or firewall

## HMR failures

- HMR commonly relies on websockets; if the device can load HTTP but not websocket, HMR breaks.
- Verify the HMR client is pointing to the correct host and port when accessed from a device.
- Prefer a minimal config change; avoid introducing proxy complexity unless necessary.

## When to hand off

- If the URL loads in a mobile browser on the same device but fails only in WebF Go, use the WebF Go Dev Loop Skill for platform-specific tips.
