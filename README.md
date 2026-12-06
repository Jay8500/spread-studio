# Spread Studio

**studio.spreadapps.in** — free, browser-only tools to show your work:

- **Make a Short** — videos + photos → vertical Short / Reel (9:16, 1:1, 16:9) with title, captions, logo and music.
- **Record screen** — tab / window / whole screen, with mic and tab sound. Send it straight to "Make a Short".
- **Pretty screenshot** — paste a screenshot, add a background, window frame, arrows, boxes, text and blur. Download PNG or copy.

Nothing is uploaded. Everything runs in the browser (canvas + MediaRecorder + getDisplayMedia). Works offline once loaded (PWA).

## Run

```bash
npm install
npm start          # http://localhost:4200
npm run build      # dist/studio/browser
```

## Deploy

Netlify builds `main` automatically (see `netlify.toml`). Headers allow `display-capture` and `microphone` for this site only.
The "Write to us" box posts to `https://tools.spreadapps.in/api/feedback` (CORS allow-list lives in the tools repo).

## Stack

Angular 22 (standalone, zoneless, signals), Tailwind 4, @angular/service-worker. No backend, no analytics, no external APIs.

A [Spread Apps](https://spreadapps.in) product.
