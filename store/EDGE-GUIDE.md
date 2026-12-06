# Publish Spread Studio on Microsoft Edge Add-ons — FREE, no card

Upload file: `d:\freelance\spread-studio\spread-studio-extension-0.1.0.zip` (the same zip as Chrome).
Images: this `store/` folder.

## 1. Register (free, ~5 min)

1. Open **https://partner.microsoft.com/dashboard/microsoftedge/overview**
2. Sign in with a Microsoft account (Outlook/Hotmail — or create one free with your Gmail).
3. Choose **Account type: Individual**. Fill your name and address (Microsoft keeps it; it is not shown on the store).
4. **Publisher display name:** `Spread Apps` · contact email: one you can read (Microsoft may show it to users for support).
5. Accept the agreement → **Finish**. No payment is asked.

## 2. Create the extension

**Create new extension** → upload `spread-studio-extension-0.1.0.zip` → wait for the green tick → **Continue**.

## 3. Availability

- **Visibility:** Public
- **Markets:** All markets

## 4. Properties

- **Category:** Productivity
- **Privacy policy:** Yes → `https://studio.spreadapps.in/privacy`
- **Website:** `https://studio.spreadapps.in/`
- **Support contact details:** `https://studio.spreadapps.in/#faq` (the page has the "Write to us" box)
- **Mature content:** No

## 5. Store listings → English → Edit

- **Display name:** comes from the zip ("Spread Studio — Pretty screenshots & Shorts")
- **Description** (copy everything in the box):

```
Take a screenshot of any web page and make it look great — in one click.

• Click the Spread Studio icon (or press Alt + Shift + S)
• Your page opens in the editor: add a nice background and window frame
• Point with arrows, draw boxes, add text
• Hide emails, phone numbers and passwords with blur
• Download a PNG or copy it straight into WhatsApp, Teams, Slack, email or your docs

Also from the same button:
• Record your screen (a tab, a window or the whole screen) with your voice
• Make YouTube Shorts and Instagram Reels from your videos and photos — title, captions, logo, music

Private by design: everything happens inside your browser. Nothing is uploaded. No account, no tracking, no ads.

Free. Made in India by Spread Apps — https://studio.spreadapps.in
```

- **Extension store logo (300×300):** `edge-logo-300.png`
- **Small promotional tile (440×280):** `promo-tile-440x280.png`
- **Screenshots (1280×800):** `screenshot-1-editor.png`, `screenshot-2-short.png`, `screenshot-3-home.png`
- **Short description** (if asked): `One click: screenshot this page and make it pretty — background, arrows, boxes, text, blur.`
- **Search terms** (up to 7): `screenshot`, `annotate`, `blur`, `screen recorder`, `shorts maker`, `reels`, `mockup`

## 6. Submit

**Publish** → in **Notes for certification** paste:

```
How to test: open any normal website (e.g. https://example.com), click the Spread Studio toolbar icon,
then "Screenshot this page". A new tab opens https://studio.spreadapps.in/screenshot with the screenshot
loaded in the editor. Shortcut: Alt+Shift+S. No login or account needed.
Permissions: activeTab (capture only on user click/shortcut), storage (hand the screenshot to the editor,
deleted right after), content script only on studio.spreadapps.in. No data collection, no remote code.
```

Click **Publish**. Microsoft reviews it in up to ~7 working days and emails you.

## 7. When it is live

Send Claude the store link (looks like `https://microsoftedge.microsoft.com/addons/detail/spread-studio/abc...`).
It goes into `src/app/core/links.ts` (`EDGE_EXTENSION_URL`) → the website shows **Get it for Edge**.

## Try it first in your own Edge (1 min)

`edge://extensions` → switch on **Developer mode** (left) → **Load unpacked** → choose `d:\freelance\spread-studio\extension`.
Click the 🧩 icon → eye icon to show it in the toolbar → open any site → **Screenshot this page**.
