import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Feedback } from './feedback';
import { Icon } from './icon';
import { StudioLogo } from './logo';
import { MoreFromApps } from './more-from-apps';

export const TOOLS = [
  { path: '/short', label: 'Make a Short', icon: 'film' },
  { path: '/record', label: 'Record screen', icon: 'monitor' },
  { path: '/screenshot', label: 'Pretty screenshot', icon: 'image' },
];

/** Top bar on every page. On phones the three tools become a scrollable row under the logo. */
@Component({
  selector: 'ss-header',
  imports: [RouterLink, RouterLinkActive, StudioLogo, Icon],
  template: `
    <header class="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <nav class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4" aria-label="Main">
        <a routerLink="/" aria-label="Spread Studio home"><ss-logo [size]="30" /></a>
        <div class="hidden items-center gap-1 md:flex">
          @for (t of tools; track t.path) {
            <a [routerLink]="t.path" routerLinkActive="bg-brand-50 text-brand" class="flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-muted hover:text-brand">
              <svg [lucideIcon]="t.icon" [size]="16" /> {{ t.label }}
            </a>
          }
        </div>
        <a routerLink="/" fragment="how" class="btn btn-ghost btn-sm">How to use</a>
      </nav>
      <div class="flex gap-2 overflow-x-auto px-4 pb-2 md:hidden">
        @for (t of tools; track t.path) {
          <a [routerLink]="t.path" routerLinkActive="bg-ink! text-white! border-ink!" class="chip shrink-0"><svg [lucideIcon]="t.icon" [size]="15" /> {{ t.label }}</a>
        }
      </div>
    </header>
  `,
})
export class SiteHeader {
  protected readonly tools = TOOLS;
}

/** Bottom of every page: "Write to us", other Spread Apps products, footer. */
@Component({
  selector: 'ss-footer',
  imports: [RouterLink, StudioLogo, Feedback, MoreFromApps],
  template: `
    <ss-feedback product="Spread Studio" [page]="page()" />
    <ss-more-apps current="studio" />
    <div class="h-10"></div>
    <footer class="border-t border-line">
      <div class="mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 py-8 text-center text-sm text-muted sm:flex-row sm:justify-between sm:text-left">
        <ss-logo [size]="26" />
        <p>A <a href="https://spreadapps.in/?ref=studio" class="font-semibold text-ink hover:text-brand">Spread Apps™</a> product · Made with <span class="text-rose-500">❤️</span> for India · © {{ year }}</p>
        <div class="flex flex-wrap justify-center gap-4">
          <a routerLink="/short" class="font-semibold hover:text-brand">Make a Short</a>
          <a routerLink="/record" class="font-semibold hover:text-brand">Record</a>
          <a routerLink="/screenshot" class="font-semibold hover:text-brand">Screenshot</a>
          <a routerLink="/" fragment="get" class="font-semibold hover:text-brand">Get the app</a>
          <a routerLink="/privacy" class="font-semibold hover:text-brand">Privacy</a>
        </div>
      </div>
    </footer>
  `,
})
export class SiteFooter {
  readonly page = input('home');
  protected readonly year = new Date().getFullYear();
}
