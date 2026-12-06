# Publish the Spread Studio Chrome extension — step by step

Upload file: `d:\freelance\spread-studio\spread-studio-extension-0.1.0.zip` (rebuild it after any change — see the end).
Images for the listing: this `store/` folder.

## 1. Pay once and open the dashboard (5 min)

1. Open **https://chrome.google.com/webstore/devconsole** and sign in with your Google account.
2. Accept the developer agreement and pay the **one-time $5** registration fee (about ₹450, any debit/credit card that allows international payments).
3. Fill **Account** → publisher name: `Spread Apps`, and verify your contact email (Chrome asks for this; it can stay private).

## 2. Upload

1. Click **New item** → choose `spread-studio-extension-0.1.0.zip`.

## 3. Store listing tab (copy-paste)

- **Title:** Spread Studio — Pretty screenshots & Shorts (comes from the zip)
- **Summary:** One click: screenshot this page and make it pretty — background, arrows, boxes, text, blur. Plus screen recording and Shorts.
- **Category:** Tools (or "Workflow & Planning")
- **Language:** English
- **Description:**

```
Take a screenshot of any web page and make it look great — in one click.

• Click the Spread Studio icon (or press Alt + Shift + S)
• Your page opens in the editor: add a nice background and window frame
• Point with arrows, draw boxes, add text
• Hide emails, phone numbers and passwords with blur
• Download a PNG or copy it straight into WhatsApp, Slack, email or your docs

Also from the same button:
• Record your screen (a tab, a window or the whole screen) with your voice
• Make YouTube Shorts and Instagram Reels from your videos and photos — title, captions, logo, music

Private by design: everything happens inside your browser. Nothing is uploaded. No account, no tracking, no ads.

Free. Made in India by Spread Apps — https://studio.spreadapps.in
```

- **Icon:** use `extension/icons/icon-128.png`
- **Screenshots (1280×800):** `screenshot-1-editor.png`, `screenshot-2-short.png`, `screenshot-3-home.png`
- **Small promo tile (440×280):** `promo-tile-440x280.png`
- **Website:** https://studio.spreadapps.in/

## 4. Privacy tab (copy-paste)

- **Single purpose:** Take a screenshot of the current tab when the user asks, and open it in the Spread Studio editor to add a background, arrows, text and blur.
- **activeTab justification:** Used only to screenshot the tab the user is on, when they click the extension button or press its shortcut.
- **storage justification:** Holds the screenshot for a moment so the Spread Studio editor page can open it; it is deleted right after (or after 10 minutes).
- **Host permission (studio.spreadapps.in) justification:** A small script runs only on studio.spreadapps.in to hand the screenshot to the editor page inside the same browser. It does not run on any other site.
- **Remote code:** No, I am not using remote code.
- **Data usage:** tick **nothing** (the extension collects no user data). Tick the three certification boxes (not sold, not used for unrelated purposes, not used for credit).
- **Privacy policy URL:** https://studio.spreadapps.in/privacy

## 5. Distribution tab

- **Visibility:** Public
- **Regions:** All regions
- **Price:** Free

## 6. Submit

Click **Submit for review**. Google usually reviews in 1–3 days (sometimes up to a week). You get an email when it is live.

## 7. After it is live — tell Claude the store link

Send the link (looks like `https://chromewebstore.google.com/detail/spread-studio/abcdef...`).
It goes into `src/app/core/links.ts` → the website's "Get Spread Studio" card changes from "Coming soon" to an **Add to Chrome** button.

## Updating the extension later

1. Change files in `extension/`, raise `"version"` in `extension/manifest.json` (e.g. 0.1.1).
2. Rebuild the zip (from `d:\freelance\spread-studio\extension`):
   `C:\Windows\System32\tar.exe -a -c -f ..\spread-studio-extension-<version>.zip manifest.json background.js content.js popup.html popup.js shared.js icons`
3. Dashboard → your item → **Package** → **Upload new package** → Submit.

## Try it on your own Chrome before publishing (optional, 1 min)

1. Open `chrome://extensions` → switch on **Developer mode** (top right).
2. **Load unpacked** → choose the folder `d:\freelance\spread-studio\extension`.
3. Pin it from the 🧩 puzzle icon, open any website, click it → **Screenshot this page**.
