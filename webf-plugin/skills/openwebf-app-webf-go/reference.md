# WebF Go Playbook (App Dev)

Companion notes for this Skill. Start with [SKILL.md](SKILL.md) for the workflow; see [doc-queries.md](doc-queries.md) and [examples.md](examples.md) for quick entry points.

## Fast path (Vite → WebF Go)

1. Create and run a Vite app:
   - `npm create vite@latest my-webf-app`
   - `cd my-webf-app && npm install`
   - `npm run dev`
2. In WebF Go, enter the dev server URL (e.g. `http://localhost:5173`) and load it.
3. Confirm:
   - UI renders
   - Console output appears
   - Hot reload works

## Device can’t reach `localhost` (LAN checklist)

Use this when a phone/tablet cannot load the dev server:

- Ensure device and dev machine are on the same network.
- Use the machine’s LAN IP (e.g. `http://192.168.x.x:5173`) instead of `localhost`.
- For Vite, bind to all interfaces:
  - `npm run dev -- --host`
- Check firewall rules for the dev server port.

## DevTools (WebF Go)

- Use the debug button in WebF Go to open/obtain the `devtools://...` URL.
- Use desktop Chrome to connect.

## Logs

Use logs when WebF Go shows a blank screen or DevTools is unavailable.

- macOS (desktop app): run the app binary to see console output in the terminal.
- Android: use `adb logcat` and filter for `WEBF_NATIVE_LOG`.
- iOS: use Console.app on macOS and filter for `WEBF_NATIVE_LOG`.

## Cache / stale content

If content looks outdated:

- Clear cache in WebF Go settings.
- In dev, prefer cache-busting or ensure the correct dev server URL is loaded.

## HTTPS testing (Vite)

Some features may require HTTPS in dev.

- Prefer the minimal approach recommended by the docs (e.g. Vite basic SSL plugin).
- Keep it dev-only (do not ship self-signed cert assumptions to production).

## Known limitations (important)

- WebF Go is a development tool.
- It cannot test custom native plugins/bridge modules; use a custom host app for that.
- Desktop version cannot load `file://` URLs.

## Troubleshooting (symptom → checks)

### App won’t load

- Dev server running?
- URL correct (port/path)?
- Same network (mobile)?
- Firewall blocking port?

### DevTools won’t connect

- Using desktop Chrome?
- Copied the full `devtools://` URL?
- Restart WebF Go and retry?

### Hot reload not working

- HMR enabled and not erroring in console?
- Try manual reload (re-enter URL) to confirm it’s not a stale connection.

### Performance feels wrong

- Validate on a production build when measuring.
- Add lightweight `performance.mark/measure` around suspected hot paths.
