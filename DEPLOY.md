# Deployment Guide — Prisma Omni Watermark Remover

**For the developer deploying this.** Read this first.

---

## TL;DR

This is a **100% static, client-side site**. There is **no backend, no database, no API,
no environment variables, and no build step**. Every byte of video processing happens in
the user's browser (WebCodecs). To deploy: **upload this folder to any static host, over HTTPS.**

- No server to run. No secrets to configure.
- No `npm install` / `npm run build` required (`package.json` only provides a local dev server).
- Just serve the files as-is from the project root.

---

## Architecture (what you're deploying)

| Layer | What it is |
|---|---|
| `index.html` | The whole UI (hero → upload/output tool → 3 cards → footer). |
| `styles.css` | Design system (Brainfish neo-brutalist). Self-hosted Satoshi via `@font-face`. |
| `app.js` | UI wiring: file pick / drag-drop → dimension check → progress → preview → download. |
| `engine.js` | The processing pipeline. Exposes `window.PrismaWM`. Pure browser APIs. |
| `vendor/` | `mp4box.all.min.js` (demux) + `mp4-muxer.min.js` (mux). **Lazy-loaded** by the engine on first run. |
| `fonts/` | `satoshi-500.woff2`, `satoshi-700.woff2` — self-hosted (no third-party font calls). |
| `watermarks/` | Watermark templates the engine uses to locate/lift the mark (48px = 720p, 84px = 1080p). |
| `favicon.svg` | Prism mark. |

**Pipeline (all in-browser):** demux MP4 (MP4Box) → decode frames (WebCodecs `VideoDecoder`)
→ remove the corner watermark per frame via adaptive **inverse-alpha un-compositing** (estimates
opacity, lifts the mark, edge-cleans the seam — *not* a blur) → encode H.264 (`VideoEncoder`)
→ mux back to MP4 (mp4-muxer), original audio passed through → `Blob` for preview + download.

All asset paths are **relative**, so it works deployed at a domain root *or* a sub-path
(e.g. GitHub Pages project sites).

---

## Requirements (important)

1. **HTTPS is mandatory in production.** WebCodecs only runs in a *secure context*
   (`https://` or `http://localhost`). Every host below gives you HTTPS automatically.
2. **Browser support:** Chromium-based browsers — **Chrome, Edge, Opera, Brave** (WebCodecs +
   H.264 encode). Safari/Firefox have partial/no support; on those the app shows a clear
   error ("This browser does not support WebCodecs…") instead of failing silently.
3. **No special cross-origin headers needed.** This does **not** use `SharedArrayBuffer`/ffmpeg.wasm,
   so you do **not** need `COOP`/`COEP` / cross-origin isolation. Don't add them.

---

## Deploy recipes (pick one)

### Vercel
- Dashboard: New Project → import → **Framework Preset: "Other"**, **Build command: empty**,
  **Output directory: `.`** → Deploy.
- CLI: `npm i -g vercel` then `vercel --prod` in this folder.
- `vercel.json` (included) sets cache headers; no other config needed.

### Netlify
- Drag-and-drop this folder onto the Netlify dashboard, **or**
- CLI: `npm i -g netlify-cli` then `netlify deploy --prod --dir .`
- `netlify.toml` + `_headers` (included) handle publish dir and caching.

### Cloudflare Pages
- Connect the repo (build command: *none*, output dir: `/`), **or**
- `npx wrangler pages deploy .`
- `_headers` (included) is read automatically.

### GitHub Pages
- Push to a repo, Settings → Pages → deploy from branch (root).
- Works at the project sub-path because all paths are relative. `.nojekyll` (included)
  stops Jekyll from stripping `_headers`/asset files.

### Self-host (Docker + nginx)
```bash
docker build -t prisma-omni .
docker run -p 8080:80 prisma-omni      # http://localhost:8080
```
`Dockerfile` + `nginx.conf` (included) serve the static files with the right cache headers.
Put it behind a TLS-terminating proxy (Caddy/Traefik/Cloudflare) so it's served over HTTPS.

### Any other host (Apache, S3+CloudFront, plain nginx)
Copy the folder into the web root. Serve over HTTPS. Ensure `.woff2` is served as
`font/woff2` and `.svg` as `image/svg+xml` (all the hosts above do this automatically).

---

## Caching policy (already configured)

- `index.html` → `no-cache` (always revalidate, so deploys go live immediately).
- `vendor/`, `fonts/`, `watermarks/` → `immutable, 1 year` (stable content).
- `*.js`, `*.css` → `1 hour` (they aren't fingerprinted; short cache avoids stale code).

If you later add a CDN/build with content hashing, switch js/css to `immutable` too.

---

## Post-deploy checklist

- [ ] In `index.html`, set the real domain: uncomment the `canonical` / `og:url` / `og:image`
      block and fill in your domain. Add an `og-image.png` (1200×630) for social previews.
- [ ] Update `robots.txt` with your `Sitemap:` line (and add a sitemap) if you want SEO.
- [ ] Smoke test on the live HTTPS URL **in Chrome**: upload a real 1280×720 (or
      720×1280 / 1920×1080 / 1080×1920) MP4 → "Remove watermark" → preview → **Download MP4**.
- [ ] Confirm the output plays and the corner watermark is gone, audio intact.
- [ ] Confirm an unsupported size shows the friendly "not supported" message.

---

## Notes / gotchas

- **Supported input sizes are exact:** 1280×720, 720×1280, 1920×1080, 1080×1920. Other sizes
  are rejected in the UI (the watermark sits at a different scale/position elsewhere).
- **Large/long videos** are processed frame-by-frame in the tab — it can take a while and uses
  memory. That's inherent to in-browser processing; there's no server to offload to.
- This removes the **visible** mark only; it does not touch invisible provenance (e.g. SynthID)
  or metadata. The footer states this.
- **Legal:** independent tool, not affiliated with Google/Gemini or any provider. Keep the
  footer disclaimer.
- The watermark template PNGs in `watermarks/` retain their original internal filenames; they
  are not user-visible. Rename only if you also update the two paths in `engine.js`.

---

## Local development

```bash
npm run dev            # -> http://localhost:8012  (uses npx serve)
# or:
python3 -m http.server 8012
```
Must be served from the folder **root** (relative asset paths). `file://` will not work.
