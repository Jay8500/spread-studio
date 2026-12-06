import { Component } from '@angular/core';
import { SiteFooter, SiteHeader } from '../shared/site-chrome';

@Component({
  selector: 'ss-privacy',
  imports: [SiteHeader, SiteFooter],
  template: `
    <ss-header />
    <main class="mx-auto max-w-3xl px-4 pt-8 text-[15px] leading-relaxed">
      <h1 class="text-3xl font-extrabold">Privacy</h1>
      <p class="mt-1 text-sm text-muted">Spread Studio website and browser extension (Edge and Chrome) · Updated 6 December 2026</p>

      <h2 class="mt-8 text-xl font-extrabold">The short version</h2>
      <p class="mt-2">Your videos, photos, screen recordings and screenshots <b>never leave your device</b>. Spread Studio has no server that receives them, no accounts, no tracking and no ads.</p>

      <h2 class="mt-8 text-xl font-extrabold">The website</h2>
      <ul class="mt-2 list-disc space-y-1.5 pl-5">
        <li>Everything is made inside your browser. Files you add are read on your device and the result is saved on your device.</li>
        <li>No cookies, no analytics, no advertising trackers.</li>
        <li>The website is stored by your browser so it can work offline. You can remove it from your browser settings any time.</li>
        <li><b>"Write to us" box:</b> only if you send a message, the text (and your email, if you choose to give it) is emailed to the Spread Apps team so we can read and reply. It is not used for anything else and is not sold or shared.</li>
      </ul>

      <h2 class="mt-8 text-xl font-extrabold">The browser extension (Edge and Chrome)</h2>
      <ul class="mt-2 list-disc space-y-1.5 pl-5">
        <li>It takes a screenshot of the tab <b>only when you click its button or press its shortcut</b>.</li>
        <li>The screenshot is kept briefly in the extension's storage in your browser, handed to the Spread Studio editor page in the same browser, and then deleted (old ones are deleted after 10 minutes).</li>
        <li>It does not read, collect or send your browsing history, page content, passwords or any personal data.</li>
        <li>Permissions: <b>activeTab</b> (screenshot the tab you are on, when you ask), <b>storage</b> (hold the screenshot for a moment), and access to <b>studio.spreadapps.in</b> only (to open the screenshot in the editor).</li>
      </ul>

      <h2 class="mt-8 text-xl font-extrabold">Questions</h2>
      <p class="mt-2">Use the "Write to us" box below.</p>
    </main>
    <ss-footer page="privacy" />
  `,
})
export class Privacy {}
