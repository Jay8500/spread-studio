import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CHROME_EXTENSION_URL, EDGE_EXTENSION_URL, SOURCE_URL } from '../core/links';
import { Icon } from '../shared/icon';
import { SiteFooter, SiteHeader } from '../shared/site-chrome';

@Component({
  selector: 'ss-home',
  imports: [SiteHeader, SiteFooter, Icon, RouterLink],
  template: `
    <ss-header />
    <main>
      <!-- Hero -->
      <section class="mx-auto max-w-6xl px-4 pt-12 pb-8 text-center sm:pt-16">
        <p class="eyebrow">Free · works in your browser · nothing uploaded</p>
        <h1 class="mx-auto mt-3 max-w-3xl text-4xl font-extrabold sm:text-5xl">Show your work <span class="text-brand">beautifully</span>.</h1>
        <p class="mx-auto mt-4 max-w-2xl text-lg text-muted">
          Make YouTube Shorts and Reels, record your screen, and turn plain screenshots into pretty pictures —
          for your app, your shop, your products or your channel. No signup. Nothing to install.
        </p>
        <div class="mt-7 flex flex-wrap justify-center gap-3">
          <a routerLink="/short" class="btn btn-primary"><svg lucideIcon="film" [size]="17" /> Make a Short</a>
          <a routerLink="/record" class="btn btn-ghost"><svg lucideIcon="monitor" [size]="17" /> Record screen</a>
          <a routerLink="/screenshot" class="btn btn-ghost"><svg lucideIcon="image" [size]="17" /> Pretty screenshot</a>
        </div>
      </section>

      <!-- Three tools -->
      <section class="mx-auto grid max-w-6xl gap-4 px-4 sm:grid-cols-3" aria-label="Tools">
        @for (t of tools; track t.path) {
          <a [routerLink]="t.path" class="card group p-5 transition hover:-translate-y-0.5 hover:border-brand-3 hover:shadow-lg">
            <span class="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand"><svg [lucideIcon]="t.icon" [size]="22" /></span>
            <h2 class="mt-4 text-lg font-extrabold">{{ t.title }}</h2>
            <p class="mt-1 text-sm text-muted">{{ t.text }}</p>
            <ul class="mt-3 space-y-1 text-sm">
              @for (f of t.points; track f) { <li class="flex gap-2"><svg lucideIcon="check" [size]="16" class="mt-0.5 shrink-0 text-brand" /> {{ f }}</li> }
            </ul>
            <span class="mt-4 inline-flex items-center gap-1 text-sm font-bold text-brand">Open <svg lucideIcon="arrow-right" [size]="15" class="transition group-hover:translate-x-0.5" /></span>
          </a>
        }
      </section>

      <!-- Demo video -->
      <section id="demo" class="mx-auto max-w-4xl px-4 pt-16">
        <p class="eyebrow text-center">Watch first</p>
        <h2 class="mt-2 text-center text-2xl font-extrabold sm:text-3xl">See it in about a minute</h2>
        <div class="mt-6 overflow-hidden rounded-2xl border border-line bg-slate-900 shadow-xl">
          <video class="block aspect-video w-full" src="demo/studio-demo.webm" poster="demo/studio-demo.jpg" controls muted playsinline preload="none"></video>
        </div>
        <p class="hint mt-2 text-center">No sound — captions explain each step.</p>
      </section>

      <!-- Ways to get it -->
      <section id="get" class="mx-auto max-w-6xl px-4 pt-16">
        <p class="eyebrow text-center">Get Spread Studio</p>
        <h2 class="mt-2 text-center text-2xl font-extrabold sm:text-3xl">Three ways to use it — all free</h2>
        <div class="mt-8 grid gap-4 lg:grid-cols-3">
          <div class="card p-5">
            <p class="text-2xl" aria-hidden="true">🌐</p>
            <h3 class="mt-2 text-lg font-extrabold">1 · Just open the website</h3>
            <p class="mt-1 text-sm text-muted">Nothing to download. Works on laptop and phone.</p>
            <ol class="mt-3 list-decimal space-y-1 pl-5 text-sm">
              <li>Go to <b>studio.spreadapps.in</b></li>
              <li>Pick a tool and start</li>
            </ol>
            <span class="mt-4 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-good">Ready now</span>
          </div>
          <div class="card p-5">
            <p class="text-2xl" aria-hidden="true">📲</p>
            <h3 class="mt-2 text-lg font-extrabold">2 · Install it like an app</h3>
            <p class="mt-1 text-sm text-muted">Get an icon on your desktop or home screen. Opens fast and works <b>without internet</b>.</p>
            <ul class="mt-3 space-y-1.5 text-sm">
              <li><b>Chrome / Edge (laptop):</b> click the <b>install icon</b> at the right end of the address bar → <b>Install</b>.</li>
              <li><b>Android:</b> Chrome menu <b>⋮</b> → <b>Add to Home screen</b> → <b>Install</b>.</li>
              <li><b>iPhone / iPad:</b> Safari <b>Share</b> button → <b>Add to Home Screen</b>.</li>
            </ul>
            <span class="mt-4 inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-good">Ready now</span>
          </div>
          <div class="card border-brand-3 p-5">
            <p class="text-2xl" aria-hidden="true">🧩</p>
            <h3 class="mt-2 text-lg font-extrabold">3 · Browser extension</h3>
            <p class="mt-1 text-sm text-muted">One click screenshots any web page and opens it in the editor. Shortcut: <b>Alt + Shift + S</b>.</p>
            <ol class="mt-3 list-decimal space-y-1 pl-5 text-sm">
              <li>Open the store page below and click <b>Get</b> (Edge) or <b>Add to Chrome</b></li>
              <li>Click the 🧩 puzzle icon → <b>pin</b> (Chrome) or the eye icon to show it (Edge)</li>
              <li>On any page, click the icon → <b>Screenshot this page</b></li>
            </ol>
            <div class="mt-4 flex flex-wrap gap-2">
              @if (edgeUrl) {
                <a [href]="edgeUrl" target="_blank" rel="noopener" class="btn btn-primary btn-sm">Get it for Edge — free <svg lucideIcon="arrow-up-right" [size]="14" /></a>
              } @else {
                <span class="inline-flex rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">Edge: coming soon</span>
              }
              @if (chromeUrl) {
                <a [href]="chromeUrl" target="_blank" rel="noopener" class="btn btn-ghost btn-sm">Add to Chrome — free <svg lucideIcon="arrow-up-right" [size]="14" /></a>
              } @else {
                <span class="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-muted">Chrome: coming soon</span>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- How to use -->
      <section id="how" class="mx-auto max-w-4xl px-4 pt-16">
        <p class="eyebrow">How to use</p>
        <h2 class="mt-2 text-2xl font-extrabold sm:text-3xl">Three simple steps for each tool</h2>

        <div class="mt-8 space-y-10">
          @for (g of guides; track g.title) {
            <div>
              <h3 class="flex items-center gap-2 text-xl font-extrabold"><svg [lucideIcon]="g.icon" [size]="20" class="text-brand" /> {{ g.title }}</h3>
              <ol class="mt-4 space-y-3">
                @for (s of g.steps; track s; let i = $index) {
                  <li class="flex gap-3"><span class="grid size-7 shrink-0 place-items-center rounded-full bg-brand text-sm font-bold text-white">{{ i + 1 }}</span><span class="pt-0.5" [innerHTML]="s"></span></li>
                }
              </ol>
              <a [routerLink]="g.path" class="btn btn-ghost btn-sm mt-4">Try it now <svg lucideIcon="arrow-right" [size]="14" /></a>
            </div>
          }
        </div>
      </section>

      <!-- Who is it for -->
      <section class="mx-auto max-w-6xl px-4 pt-16">
        <h2 class="text-center text-2xl font-extrabold sm:text-3xl">Made for anyone with something to show</h2>
        <div class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          @for (w of who; track w.t) {
            <div class="card p-4"><p class="text-2xl" aria-hidden="true">{{ w.e }}</p><p class="mt-2 font-bold">{{ w.t }}</p><p class="mt-1 text-sm text-muted">{{ w.d }}</p></div>
          }
        </div>
      </section>

      <!-- Privacy -->
      <section class="mx-auto max-w-4xl px-4 pt-16">
        <div class="rounded-2xl bg-ink p-6 text-white sm:p-8">
          <p class="flex items-center gap-2 text-lg font-extrabold"><svg lucideIcon="lock" [size]="20" class="text-brand-3" /> Your files never leave your device</p>
          <p class="mt-2 text-slate-300">
            Everything happens inside your browser — your videos, photos and screenshots are not uploaded to any server.
            Once the page has loaded, it even works with the internet switched off.
            That makes it safe for office work, client projects and private screens.
          </p>
        </div>
      </section>

      <!-- Offices -->
      <section id="office" class="mx-auto max-w-4xl px-4 pt-16">
        <p class="eyebrow">For offices and teams</p>
        <h2 class="mt-2 text-2xl font-extrabold sm:text-3xl">Use it inside your company — with or without internet</h2>
        <p class="mt-2 text-muted">Make demo videos and marked-up screenshots of your own internal software. Nothing is sent outside your computers.</p>
        <div class="mt-6 grid gap-4 sm:grid-cols-3">
          <div class="card p-5">
            <p class="font-extrabold">🌐 Office with internet</p>
            <p class="mt-2 text-sm text-muted">Just open studio.spreadapps.in. Your screens, videos and screenshots stay on each computer — nothing is uploaded.</p>
          </div>
          <div class="card p-5">
            <p class="font-extrabold">📶 Internet only sometimes</p>
            <p class="mt-2 text-sm text-muted">Open the site once while online and <b>install it like an app</b> (see above). After that it works with the internet off.</p>
          </div>
          <div class="card p-5">
            <p class="font-extrabold">🔒 No internet at all</p>
            <p class="mt-2 text-sm text-muted">Your IT team can host their own copy on an internal server. It is just a folder of web files — no database, no server code.</p>
          </div>
        </div>
        <details class="card mt-4 p-5">
          <summary class="cursor-pointer font-bold">For IT teams: host your own copy (offline network)</summary>
          <ol class="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-muted">
            <li>On a computer with internet, download the code from <a [href]="sourceUrl" target="_blank" rel="noopener" class="font-semibold text-brand underline">GitHub</a> and run <code class="rounded bg-slate-100 px-1">npm install</code> then <code class="rounded bg-slate-100 px-1">npm run build</code>.</li>
            <li>Copy the folder <code class="rounded bg-slate-100 px-1">dist/studio/browser</code> to your internal web server (IIS, nginx, Apache — any).</li>
            <li>Send every unknown address to <code class="rounded bg-slate-100 px-1">index.html</code> (single-page app).</li>
            <li>Serve it over <b>HTTPS</b> (or open it on <code class="rounded bg-slate-100 px-1">localhost</code>) — browsers allow screen recording only on secure pages.</li>
          </ol>
          <p class="hint mt-3">The "Write to us" box needs internet; everything else works fully offline.</p>
        </details>
      </section>

      <!-- Free / Pro -->
      <section id="pricing" class="mx-auto max-w-4xl px-4 pt-16">
        <h2 class="text-center text-2xl font-extrabold sm:text-3xl">Free to use</h2>
        <div class="mt-6 grid gap-4 sm:grid-cols-2">
          <div class="card p-5">
            <p class="font-extrabold">Free</p>
            <p class="mt-1 text-3xl font-extrabold">₹0</p>
            <ul class="mt-3 space-y-1.5 text-sm">
              @for (f of free; track f) { <li class="flex gap-2"><svg lucideIcon="check" [size]="16" class="mt-0.5 shrink-0 text-brand" /> {{ f }}</li> }
            </ul>
          </div>
          <div class="card border-brand-3 bg-brand-50/50 p-5">
            <p class="flex items-center gap-2 font-extrabold">Pro <span class="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">Coming soon</span></p>
            <p class="mt-1 text-3xl font-extrabold text-muted">—</p>
            <ul class="mt-3 space-y-1.5 text-sm">
              @for (f of pro; track f) { <li class="flex gap-2"><svg lucideIcon="sparkles" [size]="16" class="mt-0.5 shrink-0 text-brand" /> {{ f }}</li> }
            </ul>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section id="faq" class="mx-auto max-w-3xl px-4 pt-16">
        <h2 class="text-2xl font-extrabold sm:text-3xl">Questions</h2>
        <div class="mt-5 divide-y divide-line rounded-2xl border border-line">
          @for (q of faq; track q.q) {
            <details class="group p-4">
              <summary class="flex cursor-pointer list-none items-center justify-between gap-3 font-bold">{{ q.q }} <svg lucideIcon="chevron-down" [size]="18" class="shrink-0 transition group-open:rotate-180" /></summary>
              <p class="mt-2 text-sm text-muted">{{ q.a }}</p>
            </details>
          }
        </div>
      </section>
    </main>
    <ss-footer page="home" />
  `,
})
export class Home {
  protected readonly edgeUrl = EDGE_EXTENSION_URL;
  protected readonly chromeUrl = CHROME_EXTENSION_URL;
  protected readonly sourceUrl = SOURCE_URL;

  protected readonly tools = [
    { path: '/short', icon: 'film', title: 'Make a Short', text: 'Turn videos and photos into a vertical Short or Reel.', points: ['Tall 9:16, square or wide', 'Title, captions, your logo', 'Background music'] },
    { path: '/record', icon: 'monitor', title: 'Record screen', text: 'Record a tab, a window or the whole screen.', points: ['Your voice + screen sound', 'Download right away', 'Send it to "Make a Short"'] },
    { path: '/screenshot', icon: 'image', title: 'Pretty screenshot', text: 'Paste a screenshot and make it look great.', points: ['Nice backgrounds + frame', 'Arrows, boxes, text', 'Hide private details'] },
  ];

  protected readonly guides = [
    {
      title: 'Make a Short', icon: 'film', path: '/short', steps: [
        '<b>Add your videos or photos.</b> Drop them in, or tap to choose. You can add many and change the order.',
        '<b>Pick a shape and add words.</b> Tall (9:16) for Shorts/Reels, square for posts, wide for YouTube. Add a title, captions and your logo.',
        '<b>Press "Make my video"</b> and wait while it plays through once. Then download it and upload to YouTube, Instagram or WhatsApp.',
      ],
    },
    {
      title: 'Record screen', icon: 'monitor', path: '/record', steps: [
        '<b>Click "Start recording"</b> (on a laptop or desktop). Tick "microphone" if you want to talk.',
        '<b>Choose what to share</b> — one tab, one window or the whole screen — and do your demo.',
        '<b>Click "Stop".</b> Download the video, or press <b>"Make a Short with this"</b> to add a title and captions.',
      ],
    },
    {
      title: 'Pretty screenshot', icon: 'image', path: '/screenshot', steps: [
        '<b>Take a screenshot</b> (Windows: <b>Win + Shift + S</b>, Mac: <b>Cmd + Shift + 4</b>) and <b>paste it</b> with Ctrl + V.',
        '<b>Pick a background and frame.</b> Add arrows, boxes or text. Use <b>Hide</b> to blur passwords or phone numbers.',
        '<b>Download PNG</b> or <b>Copy image</b> and paste it straight into WhatsApp, Slack, email or your docs.',
      ],
    },
  ];

  protected readonly who = [
    { e: '🛍️', t: 'Shop owners', d: 'Show products in a quick Reel with price and offer captions.' },
    { e: '📱', t: 'App & website makers', d: 'Record a demo and share it with clients or on LinkedIn.' },
    { e: '🎬', t: 'YouTubers & creators', d: 'Turn clips and photos into Shorts with captions.' },
    { e: '🧑‍🏫', t: 'Teachers & teams', d: 'Explain steps with marked-up screenshots.' },
  ];

  protected readonly free = [
    'All three tools, no signup',
    'Up to 3-minute videos, HD or Full HD',
    'Small "Made with Spread Studio" mark on videos (you can switch it off)',
    'Works offline once loaded',
  ];
  protected readonly pro = [
    'Longer videos and more styles',
    'Ready-made templates for shops and apps',
    'Browser extension extras (Edge and Chrome)',
    'Price for India and other countries in local money',
  ];

  protected readonly faq = [
    { q: 'Is it really free?', a: 'Yes. All three tools are free with no signup. A Pro plan with extra styles is coming later — the free tools will stay free.' },
    { q: 'Do you upload my videos or pictures?', a: 'No. Everything is made inside your own browser. Nothing is sent to us or anyone else.' },
    { q: 'Does it work on my phone?', a: 'Make a Short and Pretty screenshot work on phones. Screen recording needs a laptop or desktop, because phones do not let websites record the screen — use your phone\'s own screen recorder, then make a Short from that video.' },
    { q: 'Do I need to download anything?', a: 'No. Open the website and use it. If you want an icon, install it like an app from your browser. A browser extension for one-click screenshots is coming to the Edge and Chrome stores.' },
    { q: 'Does it work without internet?', a: 'Yes, after the first visit. Open studio.spreadapps.in once while online (or install it like an app), and it keeps working with the internet off. Offices with no internet at all can host their own copy — see "For offices and teams".' },
    { q: 'Which browser should I use?', a: 'Chrome or Edge work best. Firefox and Safari work for most things.' },
    { q: 'What file do I get?', a: 'Videos come out as MP4 where your browser supports it (newer Chrome, Edge and Safari), otherwise WebM. YouTube, Instagram, WhatsApp and LinkedIn accept both. Screenshots are PNG.' },
    { q: 'Why does "Make my video" take as long as the video?', a: 'Your browser plays the video through once while recording it — that is how it stays on your device with no upload. A 30-second Short takes about 30 seconds.' },
    { q: 'Can I use the videos for business?', a: 'Yes. What you make is yours. Just make sure you have the rights to the music and clips you add.' },
  ];
}
