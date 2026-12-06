import { Component, input } from '@angular/core';

/** Spread Studio mark: a screen with a play button, plus the Spread Apps heart node (same family as Pulse / Pay Guard). */
@Component({
  selector: 'ss-mark',
  host: { class: 'inline-block shrink-0' },
  template: `
    <svg viewBox="0 0 64 64" [attr.width]="size()" [attr.height]="size()" aria-hidden="true">
      <rect width="64" height="64" rx="16" [attr.fill]="light() ? '#fff' : '#0D9488'" />
      <rect x="11" y="16" width="38" height="28" rx="7" [attr.fill]="light() ? '#0D9488' : '#fff'" />
      <path d="M26 23.5 L37 30 L26 36.5 Z" [attr.fill]="light() ? '#fff' : '#0D9488'" />
      <rect x="17" y="47" width="18" height="4" rx="2" fill="#5EEAD4" />
      <circle cx="49" cy="46" r="9" fill="#CCFBF1" />
      <path transform="translate(3 28)" d="M46 22.4c-4-2.9-4.4-6.6-2.1-7.3 1-.3 1.7.3 2.1 1 .4-.7 1.1-1.3 2.1-1 2.3.7 1.9 4.4-2.1 7.3z" fill="#F43F5E" />
    </svg>
  `,
})
export class StudioMark {
  readonly size = input(32);
  readonly light = input(false);
}

@Component({
  selector: 'ss-logo',
  imports: [StudioMark],
  host: { class: 'inline-flex items-center gap-2' },
  template: `
    <ss-mark [size]="size()" [light]="light()" />
    <span class="leading-none">
      <span class="block font-[family-name:var(--font-display)] font-extrabold tracking-tight" [style.font-size.px]="size() * 0.6" [class.text-white]="light()">
        spread<span [class]="light() ? 'text-brand-100' : 'text-brand'">studio</span>
      </span>
      <span class="mt-0.5 block text-[10px] font-semibold tracking-wide" [class]="light() ? 'text-brand-100' : 'text-muted'">by Spread Apps™</span>
    </span>
  `,
})
export class StudioLogo {
  readonly size = input(32);
  readonly light = input(false);
}
