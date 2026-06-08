# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What This Is

A read-only document viewer panel (PDF, DOCX, TXT) for Adobe Premiere Pro, built as a UXP plugin using the Bolt UXP architecture.

## Build Commands

```bash
npm run build          # Build webview-ui first, then UXP context → outputs to dist/
npm run build:webview  # Build only the webview-ui → outputs to public/webview-ui/
npm run dev            # Dev mode with watch (hot reload via UDT)
npm run ccx            # Package as .ccx for Adobe Marketplace
```

Both `npm install` (root) and `cd webview-ui && npm install` are needed after cloning.

To load in Premiere Pro: open Adobe UXP Developer Tool (UDT), Add Plugin → select `dist/manifest.json`, click Load.

## Two-Context Architecture

This is the most important thing to understand. The plugin runs in **two separate JavaScript contexts** that communicate via a custom string-based RPC bridge:

### UXP Context (`src/`)
- Runs in Adobe's UXP runtime (NOT a browser, NOT Node.js)
- Has access to `uxp.storage.localFileSystem` for file picker and reading
- Modules like `"uxp"` and `"premierepro"` are external requires provided by the host
- Entry: `src/index-svelte.ts` → `src/main.svelte` (hosts a `<webview>` element)
- Exposes `api` object to webview via `src/rpc/rpc-host.ts`
- Built as IIFE format (no ES modules in UXP)

### Webview Context (`webview-ui/`)
- Runs in a real browser engine (Edge on Windows, Safari on macOS)
- Has full DOM/Canvas API — this is where PDF.js and mammoth.js run
- Built to a **single HTML file** via `vite-plugin-singlefile` → `public/webview-ui/index.html`
- Entry: `webview-ui/src/index-webview-svelte.ts` → `webview-ui/src/main-webview.svelte`
- Calls UXP-side functions via API proxy from `webview-ui/src/rpc/rpc-webview.ts`
- Has its own `package.json` with separate dependencies

### Communication Bridge (Custom RPC)

Premiere Pro's UXP webview has severe limitations that prevent standard RPC libraries (like Comlink) from working:
- `contentWindow` on `<webview>` is **permanently NULL**
- `window.uxpHost` only has `postMessage` (no `addEventListener`/`removeEventListener`)
- **Only string messages work** — objects arrive as empty string `""`
- No structured clone, no MessagePort, no transferables

The custom bridge (`src/rpc/protocol.ts`, `src/rpc/rpc-host.ts`, `webview-ui/src/rpc/rpc-webview.ts`) works around this:

| Direction | Send | Receive |
|-----------|------|---------|
| Host → Webview | `elem.postMessage(JSON.stringify(msg))` | `window.addEventListener("message")` |
| Webview → Host | `uxpHost.postMessage(JSON.stringify(msg))` | `window.addEventListener("message")` |

- All messages are JSON strings with `__rpc` field for routing
- Request/response matching uses unique IDs
- Binary data (PDF/DOCX) is base64-encoded in `file-service.ts`, decoded back in the webview
- The host can also call webview methods (fire-and-forget) for things like `updateColorScheme`

### Communication Flow
- Webview calls `api.openFile()` → RPC bridge sends JSON request to host → `src/api/file-service.ts` opens OS file picker → returns base64-encoded file data → webview decodes and renders
- The `api` object is assembled in `src/api/api.ts` and registered with `RPCHost` in `src/main.svelte`
- The webview creates a Proxy-based API client in `webview-ui/src/rpc/rpc-webview.ts`

## Key Constraints

- **`uxp.config.ts`**: Premiere Pro requires `manifestVersion: 5` (not 6). The `minVersion` must be full semver (`"25.6.0"` not `"25.6"`). Must have `enableMessageBridge: "localAndRemote"` for webview messaging.
- **`vite.config.ts`**: Must have `base: "./"` so built HTML uses relative asset paths. UXP cannot resolve absolute paths like `/assets/...`.
- **`package.json`**: Uses `"type": "module"` — any CommonJS scripts must use `.cjs` extension.
- **Svelte**: Uses Svelte 5 with backward-compatible Svelte 4 syntax (`export let` props, `$:` reactives, `on:click` events).
- **UXP postMessage**: Only strings work. Never send objects directly — always `JSON.stringify` first.
- **Binary data**: Must be base64-encoded to cross the bridge. ArrayBuffer/Uint8Array cannot survive JSON serialization.
- **PDF.js worker**: The web worker URL in `webview-ui/src/services/pdf-renderer.ts` may need adjustment depending on whether the UXP webview can load worker scripts from local paths. Fallback: inline bundling or disabling the worker.

## Document Rendering

| Format | Library | Runs In | Key File |
|--------|---------|---------|----------|
| PDF | `pdfjs-dist` | Webview (Canvas) | `webview-ui/src/services/pdf-renderer.ts` |
| DOCX | `mammoth` | Webview (HTML) | `webview-ui/src/services/docx-renderer.ts` |
| TXT | None | Webview (`<pre>`) | `webview-ui/src/components/TxtViewer.svelte` |

State is managed in `webview-ui/src/stores/document-store.ts` (Svelte writable store).


