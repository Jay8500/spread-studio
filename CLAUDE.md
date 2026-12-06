# Spread Studio — notes for Claude

- Browser-only. Never add a backend, upload, analytics or third-party API. Privacy ("nothing leaves your device") is the product promise.
- Simple English in all visible text. Brand is "Spread Apps" / "Spread Studio" (two words) in visible text.
- Pages: `src/app/pages/{home,short,record,screenshot}.ts`. Video engine: `src/app/core/short-engine.ts` (canvas draw loop → `captureStream` → MediaRecorder, MP4 if supported else WebM). Shared helpers: `core/media.ts`.
- Export runs in real time (the browser plays the clips once). Keep MAX_SECONDS (180) unless the engine changes.
- Free videos carry a small "Made with Spread Studio" mark the user can switch off. Pro is "Coming soon" — do not add prices or payment links until the user sets up Razorpay/Cashfree + Lemon Squeezy/Paddle.
- New CSP origins must be added in `netlify.toml`. Feedback goes to tools.spreadapps.in (add origin to its `SITES` list).
- Edit files with Write/Edit or node scripts on Windows (CRLF safe). Build check: `npx ng build`.
