import { Component, ElementRef, OnDestroy, computed, effect, inject, signal, viewChild } from '@angular/core';
import { ClipInbox, canRecordCanvas, clock, downloadBlob, sizeLabel, stamp, videoDuration } from '../core/media';
import { Caption, Clip, CapPos, Corner, Fit, Quality, Shape, ShortPlayer, ShortSpec, clipLength, outputSize, totalLength } from '../core/short-engine';
import { Icon } from '../shared/icon';
import { SiteFooter, SiteHeader } from '../shared/site-chrome';

const SHAPES: { id: Shape; label: string; hint: string }[] = [
  { id: '9:16', label: 'Tall 9:16', hint: 'YouTube Shorts, Reels, WhatsApp Status' },
  { id: '1:1', label: 'Square 1:1', hint: 'Instagram post, LinkedIn, Facebook' },
  { id: '16:9', label: 'Wide 16:9', hint: 'YouTube video, website, slides' },
];
const FITS: { id: Fit; label: string }[] = [
  { id: 'blur', label: 'Blurred background' },
  { id: 'fill', label: 'Fill (crop edges)' },
  { id: 'bars', label: 'Black bars' },
];
const POSITIONS: { id: CapPos; label: string }[] = [
  { id: 'top', label: 'Top' },
  { id: 'middle', label: 'Middle' },
  { id: 'bottom', label: 'Bottom' },
];
const CORNERS: { id: Corner; label: string }[] = [
  { id: 'tl', label: 'Top left' },
  { id: 'tr', label: 'Top right' },
  { id: 'bl', label: 'Bottom left' },
  { id: 'br', label: 'Bottom right' },
];
const MAX_SECONDS = 180;

@Component({
  selector: 'ss-short',
  imports: [SiteHeader, SiteFooter, Icon],
  template: `
    <ss-header />
    <main class="mx-auto max-w-6xl px-4 pt-6">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-2xl font-extrabold sm:text-3xl">Make a Short</h1>
          <p class="mt-1 text-sm text-muted">Add your phone videos or photos, add a title and captions, then download. Nothing is uploaded — it all happens on this device.</p>
        </div>
        @if (clips().length) {
          <button type="button" class="btn btn-ghost btn-sm" (click)="startOver()"><svg lucideIcon="reset" [size]="15" /> Start over</button>
        }
      </div>

      @if (skipped()) {
        <p class="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">Could not open: <b>{{ skipped() }}</b>. Try an MP4 or WebM video, or a JPG/PNG photo.</p>
      }
      @if (!supported) {
        <p class="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">This browser cannot make videos. Please open Spread Studio in Chrome, Edge or Firefox (on a laptop or Android phone).</p>
      }

      @if (!clips().length) {
        <label class="drop mt-6 min-h-72" [class.over]="dragOver()" (dragover)="$event.preventDefault(); dragOver.set(true)" (dragleave)="dragOver.set(false)" (drop)="onDrop($event)">
          <input type="file" class="sr-only" accept="video/*,image/*" multiple (change)="onPick($event)" />
          <span class="grid size-16 place-items-center rounded-2xl bg-white text-brand shadow"><svg lucideIcon="upload" [size]="30" /></span>
          <b class="text-lg">Add videos or photos</b>
          <span class="hint">Tap to choose from your phone or computer, or drop files here. Up to 3 minutes in total.</span>
        </label>
      } @else {
        <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
          <!-- Preview -->
          <section class="lg:sticky lg:top-24 lg:self-start" aria-label="Preview">
            <div class="panel flex flex-col items-center bg-slate-50!">
              <canvas #canvas class="block h-auto max-h-[68vh] max-w-full rounded-xl bg-slate-900 shadow-lg" [style.aspect-ratio]="aspect()"></canvas>
              <div class="mt-3 flex w-full flex-wrap items-center justify-center gap-2">
                @if (mode() === 'idle') {
                  <button type="button" class="btn btn-ghost" (click)="preview()"><svg lucideIcon="play" [size]="16" /> Play preview</button>
                  <button type="button" class="btn btn-primary" [disabled]="!canMake()" (click)="make()"><svg lucideIcon="sparkles" [size]="16" /> Make my video</button>
                } @else {
                  <button type="button" class="btn btn-dark" (click)="stop()"><svg lucideIcon="stop" [size]="15" /> Stop</button>
                }
                <span class="tnum text-sm text-muted">{{ clockOf(now()) }} / {{ clockOf(total()) }}</span>
              </div>
              @if (mode() === 'export') {
                <div class="mt-3 w-full">
                  <div class="h-2 overflow-hidden rounded-full bg-slate-200"><div class="h-full bg-brand transition-[width]" [style.width.%]="progress()"></div></div>
                  <p class="mt-2 text-center text-xs text-muted">Making your video in real time… keep this tab open and on screen.</p>
                </div>
              }
              @if (total() > maxSeconds) {
                <p class="mt-3 text-center text-sm font-medium text-rose-600">Your Short is {{ clockOf(total()) }} long. Trim it to 3 minutes or less.</p>
              }
            </div>

            @if (result(); as r) {
              <div id="result" class="panel mt-4 scroll-mt-24" role="status">
                @if (outdated()) {
                  <p class="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="alert">
                    <b>You changed something after making this video</b> (clips, photo time, text or style). This video is the old one —
                    press <b>Make my video</b> again to include your changes.
                  </p>
                  <button type="button" class="btn btn-primary mt-3" [disabled]="!canMake() || mode() !== 'idle'" (click)="make()"><svg lucideIcon="sparkles" [size]="16" /> Make my video again</button>
                } @else {
                  <p class="flex items-center gap-2 font-bold text-good"><svg lucideIcon="circle-check" [size]="18" /> Your video is ready</p>
                }
                <video class="mt-3 max-h-[50vh] w-full rounded-xl bg-slate-900" [src]="r.url" controls playsinline></video>
                <div class="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" class="btn" [class.btn-primary]="!outdated()" [class.btn-ghost]="outdated()" (click)="save()"><svg lucideIcon="download" [size]="16" /> {{ outdated() ? 'Download old video' : 'Download' }} ({{ r.ext.toUpperCase() }}, {{ r.size }})</button>
                  <span class="hint">Upload it to YouTube Shorts, Instagram Reels or WhatsApp like any phone video.</span>
                </div>
              </div>
            }
          </section>

          <!-- Settings -->
          <section class="space-y-4" aria-label="Settings">
            <div class="panel">
              <div class="flex items-center justify-between">
                <h2 class="font-bold">1 · Your clips</h2>
                <label class="btn btn-ghost btn-sm cursor-pointer"><svg lucideIcon="plus" [size]="15" /> Add more<input type="file" class="sr-only" accept="video/*,image/*" multiple (change)="onPick($event)" /></label>
              </div>
              <ul class="mt-3 space-y-2">
                @for (c of clips(); track c.id; let i = $index; let last = $last) {
                  <li class="rounded-xl border border-line p-3">
                    <div class="flex items-center gap-2">
                      @if (c.kind === 'image') {
                        <img [src]="c.url" alt="" class="size-11 shrink-0 rounded-lg border border-line object-cover" />
                      } @else {
                        <video [src]="c.url + '#t=0.5'" muted playsinline preload="metadata" class="size-11 shrink-0 rounded-lg border border-line bg-slate-900 object-cover"></video>
                      }
                      <span class="min-w-0 flex-1 truncate text-sm font-semibold" [title]="c.name">{{ c.name }}</span>
                      <button type="button" class="rounded-lg p-1.5 text-muted hover:bg-slate-100 disabled:opacity-30" [disabled]="i === 0" (click)="move(i, -1)" aria-label="Move up"><svg lucideIcon="chevron-up" [size]="16" /></button>
                      <button type="button" class="rounded-lg p-1.5 text-muted hover:bg-slate-100 disabled:opacity-30" [disabled]="last" (click)="move(i, 1)" aria-label="Move down"><svg lucideIcon="chevron-down" [size]="16" /></button>
                      <button type="button" class="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" (click)="remove(c.id)" aria-label="Remove clip"><svg lucideIcon="trash" [size]="16" /></button>
                    </div>
                    @if (c.kind === 'video') {
                      <div class="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <label>Start (sec)<input class="input mt-1" type="number" min="0" [max]="c.duration" step="0.1" [value]="c.start" (change)="setStart(c.id, $event)" /></label>
                        <label>End (sec)<input class="input mt-1" type="number" min="0" [max]="c.duration" step="0.1" [value]="c.end" (change)="setEnd(c.id, $event)" /></label>
                      </div>
                      <p class="hint mt-1">Using {{ clockOf(lengthOf(c)) }} of {{ clockOf(c.duration) }}</p>
                    } @else {
                      <p class="mt-2 text-xs font-semibold">How long to show this photo — you choose</p>
                      <div class="mt-1.5 flex flex-wrap items-center gap-1.5">
                        @for (sec of photoSeconds; track sec) {
                          <button type="button" class="chip min-h-8! px-3!" [attr.aria-pressed]="c.end === sec" (click)="setPhotoSeconds(c.id, sec)">{{ sec }}s</button>
                        }
                        <label class="flex items-center gap-1.5 text-xs text-muted">or
                          <input class="input w-20! min-h-8!" type="number" min="1" max="20" step="0.5" [value]="c.end" (change)="setImageSeconds(c.id, $event)" aria-label="Seconds to show this photo" /> sec
                        </label>
                      </div>
                    }
                  </li>
                }
              </ul>
            </div>

            <div class="panel">
              <h2 class="font-bold">2 · Shape</h2>
              <div class="mt-3 flex flex-wrap gap-2">
                @for (s of shapes; track s.id) {
                  <button type="button" class="chip" [attr.aria-pressed]="shape() === s.id" (click)="shape.set(s.id)">{{ s.label }}</button>
                }
              </div>
              <p class="hint mt-2">{{ shapeHint() }}</p>
              <p class="label mt-4">When the clip is a different shape</p>
              <div class="flex flex-wrap gap-2">
                @for (f of fits; track f.id) {
                  <button type="button" class="chip" [attr.aria-pressed]="fit() === f.id" (click)="fit.set(f.id)">{{ f.label }}</button>
                }
              </div>
              <p class="label mt-4">Quality</p>
              <div class="flex flex-wrap gap-2">
                <button type="button" class="chip" [attr.aria-pressed]="quality() === 'hd'" (click)="quality.set('hd')">HD 720p (faster)</button>
                <button type="button" class="chip" [attr.aria-pressed]="quality() === 'fullhd'" (click)="quality.set('fullhd')">Full HD 1080p</button>
              </div>
            </div>

            <div class="panel">
              <h2 class="font-bold">3 · Title and captions</h2>
              <label class="label mt-3" for="title">Title <span class="font-normal text-muted">(shown for the first {{ titleSeconds }} seconds)</span></label>
              <input id="title" class="input" maxlength="80" placeholder="e.g. My new handmade candles 🕯️" [value]="title()" (input)="title.set(val($event))" />

              <p class="label mt-4">Captions</p>
              <ul class="space-y-2">
                @for (c of captions(); track c.id) {
                  <li class="rounded-xl border border-line p-2.5">
                    <div class="flex gap-2">
                      <input class="input" maxlength="120" placeholder="What should people read here?" [value]="c.text" (input)="setCaption(c.id, 'text', $event)" />
                      <button type="button" class="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" (click)="removeCaption(c.id)" aria-label="Remove caption"><svg lucideIcon="trash" [size]="16" /></button>
                    </div>
                    <div class="mt-2 grid grid-cols-2 gap-2 text-xs">
                      <label>From (sec)<input class="input mt-1" type="number" min="0" step="0.5" [value]="c.from" (change)="setCaption(c.id, 'from', $event)" /></label>
                      <label>To (sec)<input class="input mt-1" type="number" min="0" step="0.5" [value]="c.to" (change)="setCaption(c.id, 'to', $event)" /></label>
                    </div>
                  </li>
                }
              </ul>
              <button type="button" class="btn btn-ghost btn-sm mt-2" (click)="addCaption()"><svg lucideIcon="type" [size]="15" /> Add caption</button>
              <p class="label mt-4">Caption place and size</p>
              <div class="flex flex-wrap gap-2">
                @for (p of positions; track p.id) {
                  <button type="button" class="chip" [attr.aria-pressed]="capPos() === p.id" (click)="capPos.set(p.id)">{{ p.label }}</button>
                }
                <button type="button" class="chip" [attr.aria-pressed]="capBig()" (click)="capBig.set(!capBig())">Big text</button>
              </div>
            </div>

            <div class="panel">
              <h2 class="font-bold">4 · Logo <span class="font-normal text-muted">(optional)</span></h2>
              @if (logo()) {
                <div class="mt-3 flex items-center gap-3">
                  <img [src]="logoUrl()" alt="Your logo" class="size-14 rounded-lg border border-line object-contain" />
                  <button type="button" class="btn btn-ghost btn-sm" (click)="removeLogo()"><svg lucideIcon="trash" [size]="15" /> Remove</button>
                </div>
                <div class="mt-3 flex flex-wrap gap-2">
                  @for (c of corners; track c.id) {
                    <button type="button" class="chip" [attr.aria-pressed]="logoCorner() === c.id" (click)="logoCorner.set(c.id)">{{ c.label }}</button>
                  }
                </div>
              } @else {
                <label class="btn btn-ghost btn-sm mt-3 cursor-pointer"><svg lucideIcon="image-plus" [size]="15" /> Add your logo<input type="file" class="sr-only" accept="image/*" (change)="onLogo($event)" /></label>
                <p class="hint mt-1">A PNG with a clear background looks best.</p>
              }
            </div>

            <div class="panel">
              <h2 class="font-bold">5 · Sound</h2>
              <label class="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" class="size-4 accent-teal-600" [checked]="keepSound()" (change)="keepSound.set(!keepSound())" /> Keep the sound from my videos</label>
              <label class="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" class="size-4 accent-teal-600" [checked]="watermark()" (change)="watermark.set(!watermark())" /> Show a small "Made with Spread Studio" mark (thank you!)</label>
              @if (music(); as m) {
                <div class="mt-3 flex items-center gap-2 text-sm"><svg lucideIcon="music" [size]="16" class="text-brand" /><span class="min-w-0 flex-1 truncate">{{ m.name }}</span><button type="button" class="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50" (click)="removeMusic()" aria-label="Remove music"><svg lucideIcon="trash" [size]="16" /></button></div>
                <label class="mt-2 block text-xs">Music volume<input type="range" min="0" max="1" step="0.05" [value]="musicVolume()" (input)="musicVolume.set(+val($event))" /></label>
              } @else {
                <label class="btn btn-ghost btn-sm mt-3 cursor-pointer"><svg lucideIcon="music" [size]="15" /> Add background music<input type="file" class="sr-only" accept="audio/*" (change)="onMusic($event)" /></label>
                <p class="hint mt-1">Use music you own or free music (for example the YouTube Audio Library).</p>
              }
            </div>

            <p class="flex items-start gap-2 text-xs text-muted"><svg lucideIcon="lock" [size]="14" class="mt-0.5 shrink-0 text-brand" /> Your videos, photos and music stay on this device. Spread Studio has no server that sees them.</p>
          </section>
        </div>
      }
    </main>
    <ss-footer page="short" />
  `,
})
export class Short implements OnDestroy {
  protected readonly supported = canRecordCanvas();
  protected readonly shapes = SHAPES;
  protected readonly fits = FITS;
  protected readonly positions = POSITIONS;
  protected readonly corners = CORNERS;
  protected readonly maxSeconds = MAX_SECONDS;
  protected readonly titleSeconds = 3;

  protected readonly clips = signal<Clip[]>([]);
  protected readonly shape = signal<Shape>('9:16');
  protected readonly fit = signal<Fit>('blur');
  protected readonly quality = signal<Quality>('hd');
  protected readonly title = signal('');
  protected readonly captions = signal<Caption[]>([]);
  protected readonly capPos = signal<CapPos>('bottom');
  protected readonly capBig = signal(false);
  protected readonly logo = signal<HTMLImageElement | null>(null);
  protected readonly logoUrl = signal('');
  protected readonly logoCorner = signal<Corner>('tr');
  protected readonly keepSound = signal(true);
  protected readonly watermark = signal(true);
  protected readonly music = signal<{ name: string; url: string } | null>(null);
  protected readonly musicVolume = signal(0.5);

  protected readonly dragOver = signal(false);
  protected readonly skipped = signal('');
  protected readonly mode = signal<'idle' | 'preview' | 'export'>('idle');
  protected readonly now = signal(0);
  protected readonly result = signal<{ url: string; blob: Blob; ext: string; size: string } | null>(null);

  protected readonly total = computed(() => totalLength(this.clips()));
  protected readonly progress = computed(() => (this.total() ? Math.min(100, (this.now() / this.total()) * 100) : 0));
  protected readonly canMake = computed(() => this.supported && this.total() > 0 && this.total() <= MAX_SECONDS);
  protected readonly shapeHint = computed(() => SHAPES.find((s) => s.id === this.shape())!.hint);
  protected readonly aspect = computed(() => {
    const [w, h] = outputSize(this.shape(), this.quality());
    return `${w} / ${h}`;
  });

  private readonly canvas = viewChild<ElementRef<HTMLCanvasElement>>('canvas');
  private player: ShortPlayer | null = null;
  private stillVideo: HTMLVideoElement | null = null;
  private nextId = 1;

  constructor() {
    const inbox = inject(ClipInbox);
    const pending = inbox.pending();
    if (pending) {
      inbox.pending.set(null);
      void this.addFiles([pending]);
    }
    // Redraw the still preview whenever a setting changes.
    effect(() => {
      const spec = this.spec();
      const el = this.canvas()?.nativeElement;
      if (!el || this.mode() !== 'idle') return;
      void this.drawStill(el, spec);
    });
  }

  ngOnDestroy(): void {
    this.player?.stop();
    for (const c of this.clips()) URL.revokeObjectURL(c.url);
    const m = this.music();
    if (m) URL.revokeObjectURL(m.url);
    const r = this.result();
    if (r) URL.revokeObjectURL(r.url);
  }

  protected clockOf(s: number): string {
    return clock(s);
  }

  protected lengthOf(c: Clip): number {
    return clipLength(c);
  }

  protected val(e: Event): string {
    return (e.target as HTMLInputElement).value;
  }

  // ── files ──
  protected onPick(e: Event): void {
    const input = e.target as HTMLInputElement;
    void this.addFiles([...(input.files ?? [])]);
    input.value = '';
  }

  protected onDrop(e: DragEvent): void {
    e.preventDefault();
    this.dragOver.set(false);
    void this.addFiles([...(e.dataTransfer?.files ?? [])]);
  }

  private async addFiles(files: File[]): Promise<void> {
    const bad: string[] = [];
    for (const f of files) {
      const url = URL.createObjectURL(f);
      if (f.type.startsWith('image/')) {
        const img = await loadImage(url);
        if (!img) { URL.revokeObjectURL(url); bad.push(f.name); continue; }
        this.clips.update((cs) => [...cs, { id: this.nextId++, kind: 'image', name: f.name, url, duration: 3, start: 0, end: 3, img }]);
      } else if (f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v|mkv)$/i.test(f.name)) {
        const d = await videoDuration(url);
        if (!d) { URL.revokeObjectURL(url); bad.push(f.name); continue; }
        this.clips.update((cs) => [...cs, { id: this.nextId++, kind: 'video', name: f.name, url, duration: d, start: 0, end: Math.min(d, MAX_SECONDS) }]);
      } else {
        URL.revokeObjectURL(url);
        bad.push(f.name);
      }
    }
    this.skipped.set(bad.join(', '));
  }

  protected move(i: number, dir: number): void {
    this.clips.update((cs) => {
      const a = [...cs];
      const [c] = a.splice(i, 1);
      a.splice(i + dir, 0, c!);
      return a;
    });
  }

  protected remove(id: number): void {
    const c = this.clips().find((x) => x.id === id);
    if (c) URL.revokeObjectURL(c.url);
    this.clips.update((cs) => cs.filter((x) => x.id !== id));
  }

  protected startOver(): void {
    this.stop();
    for (const c of this.clips()) URL.revokeObjectURL(c.url);
    this.clips.set([]);
    this.captions.set([]);
    this.title.set('');
    this.result.set(null);
  }

  protected setStart(id: number, e: Event): void {
    const v = Number(this.val(e));
    this.clips.update((cs) => cs.map((c) => (c.id === id ? { ...c, start: clamp(v, 0, c.end - 0.1) } : c)));
  }

  protected setEnd(id: number, e: Event): void {
    const v = Number(this.val(e));
    this.clips.update((cs) => cs.map((c) => (c.id === id ? { ...c, end: clamp(v, c.start + 0.1, c.duration) } : c)));
  }

  protected readonly photoSeconds = [2, 3, 5, 8];

  protected setImageSeconds(id: number, e: Event): void {
    this.setPhotoSeconds(id, Number(this.val(e)) || 3);
  }

  protected setPhotoSeconds(id: number, sec: number): void {
    const v = clamp(sec, 1, 20);
    this.clips.update((cs) => cs.map((c) => (c.id === id ? { ...c, duration: v, end: v } : c)));
  }

  // ── captions ──
  protected addCaption(): void {
    const last = this.captions().at(-1);
    const from = last ? last.to : Math.min(this.titleSeconds, Math.max(0, this.total() - 3));
    this.captions.update((cs) => [...cs, { id: this.nextId++, text: '', from: round1(from), to: round1(from + 3) }]);
  }

  protected setCaption(id: number, key: 'text' | 'from' | 'to', e: Event): void {
    const raw = this.val(e);
    this.captions.update((cs) => cs.map((c) => {
      if (c.id !== id) return c;
      if (key === 'text') return { ...c, text: raw };
      const n = Math.max(0, Number(raw) || 0);
      return key === 'from' ? { ...c, from: n, to: Math.max(c.to, n + 0.5) } : { ...c, to: Math.max(n, c.from + 0.5) };
    }));
  }

  protected removeCaption(id: number): void {
    this.captions.update((cs) => cs.filter((c) => c.id !== id));
  }

  // ── logo & music ──
  protected async onLogo(e: Event): Promise<void> {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (!f) return;
    const url = URL.createObjectURL(f);
    const img = await loadImage(url);
    if (!img) return;
    this.logoUrl.set(url);
    this.logo.set(img);
  }

  protected removeLogo(): void {
    URL.revokeObjectURL(this.logoUrl());
    this.logo.set(null);
    this.logoUrl.set('');
  }

  protected onMusic(e: Event): void {
    const f = (e.target as HTMLInputElement).files?.[0];
    if (f) this.music.set({ name: f.name, url: URL.createObjectURL(f) });
  }

  protected removeMusic(): void {
    const m = this.music();
    if (m) URL.revokeObjectURL(m.url);
    this.music.set(null);
  }

  // ── play / make ──
  private spec(): ShortSpec {
    const m = this.music();
    return {
      clips: this.clips(),
      shape: this.shape(),
      fit: this.fit(),
      quality: this.quality(),
      title: this.title(),
      titleSeconds: this.titleSeconds,
      captions: this.captions(),
      capPos: this.capPos(),
      capBig: this.capBig(),
      logo: this.logo(),
      logoCorner: this.logoCorner(),
      keepSound: this.keepSound(),
      music: m ? { url: m.url, volume: this.musicVolume() } : null,
      watermark: this.watermark(),
    };
  }

  protected async preview(): Promise<void> {
    await this.play('preview');
  }

  /** Everything that changes the video. If it differs from what was made, the result is outdated. */
  private readonly specKey = computed(() => JSON.stringify([
    this.clips().map((c) => [c.id, c.start, c.end]), this.shape(), this.fit(), this.quality(), this.title(),
    this.captions().map((c) => [c.text, c.from, c.to]), this.capPos(), this.capBig(), this.logoUrl(), this.logoCorner(),
    this.keepSound(), this.music()?.url ?? '', this.musicVolume(), this.watermark(),
  ]));
  private readonly madeKey = signal('');
  protected readonly outdated = computed(() => !!this.result() && this.madeKey() !== this.specKey());

  protected async make(): Promise<void> {
    const old = this.result();
    if (old) URL.revokeObjectURL(old.url);
    this.result.set(null);
    const key = this.specKey();
    const out = await this.play('export');
    if (out) {
      this.madeKey.set(key);
      this.result.set({ ...out, url: URL.createObjectURL(out.blob), size: sizeLabel(out.blob.size) });
      setTimeout(() => document.getElementById('result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    }
  }

  private async play(mode: 'preview' | 'export'): Promise<{ blob: Blob; ext: string } | null> {
    const el = this.canvas()?.nativeElement;
    if (!el || this.mode() !== 'idle') return null;
    this.player = new ShortPlayer(el);
    this.mode.set(mode);
    this.now.set(0);
    try {
      return await this.player.run(this.spec(), mode, (t) => this.now.set(t));
    } finally {
      this.mode.set('idle');
      this.player = null;
    }
  }

  protected stop(): void {
    this.player?.stop();
  }

  protected save(): void {
    const r = this.result();
    if (r) downloadBlob(r.blob, `spread-studio-short-${stamp()}.${r.ext}`);
  }

  private async drawStill(el: HTMLCanvasElement, spec: ShortSpec): Promise<void> {
    const first = spec.clips[0];
    const p = new ShortPlayer(el);
    if (!first) return p.still(spec);
    if (first.kind === 'image') return p.still(spec, first.img);
    if (!this.stillVideo || this.stillVideo.dataset['src'] !== first.url || this.stillVideo.dataset['at'] !== String(first.start)) {
      const v = document.createElement('video');
      v.muted = true;
      v.playsInline = true;
      v.preload = 'auto';
      v.dataset['src'] = first.url;
      v.dataset['at'] = String(first.start);
      v.src = first.url;
      await new Promise<void>((r) => { v.onloadeddata = () => r(); v.onerror = () => r(); });
      v.currentTime = Math.max(first.start, 0.05);
      await new Promise<void>((r) => { v.onseeked = () => r(); setTimeout(r, 2000); });
      this.stillVideo = v;
    }
    await p.still(spec, this.stillVideo);
  }
}

function loadImage(url: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

function clamp(n: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, isFinite(n) ? n : lo));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}
