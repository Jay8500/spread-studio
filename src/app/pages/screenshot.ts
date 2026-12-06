import { Component, ElementRef, OnDestroy, computed, effect, signal, viewChild } from '@angular/core';
import { downloadBlob, stamp } from '../core/media';
import { Icon } from '../shared/icon';
import { SiteFooter, SiteHeader } from '../shared/site-chrome';

type Tool = 'arrow' | 'box' | 'text' | 'blur';
type Frame = 'none' | 'browser' | 'dark';
interface Mark { tool: Tool; x1: number; y1: number; x2: number; y2: number; text?: string; color: string }

const BACKGROUNDS = [
  { id: 'teal', label: 'Teal', css: 'linear-gradient(135deg,#2dd4bf,#0d9488)', stops: ['#2dd4bf', '#0d9488'] },
  { id: 'sunset', label: 'Sunset', css: 'linear-gradient(135deg,#fb7185,#f59e0b)', stops: ['#fb7185', '#f59e0b'] },
  { id: 'ocean', label: 'Ocean', css: 'linear-gradient(135deg,#60a5fa,#7c3aed)', stops: ['#60a5fa', '#7c3aed'] },
  { id: 'mint', label: 'Mint', css: 'linear-gradient(135deg,#d9f99d,#34d399)', stops: ['#d9f99d', '#34d399'] },
  { id: 'night', label: 'Night', css: 'linear-gradient(135deg,#334155,#0b1120)', stops: ['#334155', '#0b1120'] },
  { id: 'paper', label: 'Light', css: 'linear-gradient(135deg,#f8fafc,#e2e8f0)', stops: ['#f8fafc', '#e2e8f0'] },
  { id: 'none', label: 'None', css: 'repeating-conic-gradient(#e2e8f0 0 25%,#fff 0 50%) 0 0/12px 12px', stops: [] },
];
const COLORS = ['#ef4444', '#f59e0b', '#0d9488', '#2563eb', '#0b1120', '#ffffff'];

@Component({
  selector: 'ss-screenshot',
  imports: [SiteHeader, SiteFooter, Icon],
  host: { '(window:paste)': 'onPaste($event)', '(window:keydown)': 'onKey($event)' },
  template: `
    <ss-header />
    <main class="mx-auto max-w-6xl px-4 pt-6">
      <h1 class="text-2xl font-extrabold sm:text-3xl">Pretty screenshot</h1>
      <p class="mt-1 text-sm text-muted">Put your screenshot on a nice background, point at things with arrows, hide private details — then download or copy.</p>

      @if (!img()) {
        <label class="drop mt-6 min-h-64" [class.over]="over()" (dragover)="$event.preventDefault(); over.set(true)" (dragleave)="over.set(false)" (drop)="onDrop($event)">
          <svg lucideIcon="image-plus" [size]="40" class="text-brand" />
          <span class="text-lg font-bold">Paste a screenshot (Ctrl + V)</span>
          <span class="text-sm text-muted">or drop an image here, or tap to choose one</span>
          <span class="hint">Tip: press <b>Win + Shift + S</b> (Windows) or <b>Cmd + Shift + 4</b> (Mac) to take one, then come back and paste.</span>
          <input type="file" accept="image/*" class="sr-only" (change)="onPick($event)" />
        </label>
      } @else {
        <div class="mt-5 grid gap-5 lg:grid-cols-[1fr_300px]">
          <div class="min-w-0">
            <div class="mb-3 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Drawing tools">
              @for (t of tools; track t.id) {
                <button type="button" class="chip" [attr.aria-pressed]="tool() === t.id" (click)="tool.set(t.id)"><svg [lucideIcon]="t.icon" [size]="15" /> {{ t.label }}</button>
              }
              <span class="mx-1 h-6 w-px bg-line"></span>
              @for (c of colors; track c) {
                <button type="button" class="size-7 rounded-full border-2" [style.background]="c" [class.border-ink]="color() === c" [class.border-line]="color() !== c" [attr.aria-label]="'Colour ' + c" (click)="color.set(c)"></button>
              }
              <span class="mx-1 h-6 w-px bg-line"></span>
              <button type="button" class="chip" [disabled]="!marks().length" (click)="undo()"><svg lucideIcon="undo" [size]="15" /> Undo</button>
            </div>
            <div class="overflow-hidden rounded-xl border border-line" style="background: repeating-conic-gradient(#f1f5f9 0 25%,#fff 0 50%) 0 0/16px 16px">
              <canvas #cv class="mx-auto block h-auto max-h-[75vh] w-auto max-w-full cursor-crosshair touch-none"
                (pointerdown)="down($event)" (click)="tap($event)" (pointermove)="move($event)" (pointerup)="up()" (pointercancel)="up()"></canvas>
            </div>
            <p class="hint mt-2">
              @switch (tool()) {
                @case ('arrow') { Drag from where the arrow starts to what it points at. }
                @case ('box') { Drag to draw a box around something. }
                @case ('text') { Tap where you want the text, then type it. }
                @case ('blur') { Drag over passwords, emails or phone numbers to hide them. }
              }
            </p>
          </div>

          <aside class="space-y-4">
            <div class="panel">
              <span class="label">Background</span>
              <div class="grid grid-cols-7 gap-1.5">
                @for (b of backgrounds; track b.id) {
                  <button type="button" class="aspect-square rounded-lg border-2" [style.background]="b.css" [class.border-ink]="bg() === b.id" [class.border-transparent]="bg() !== b.id" [attr.aria-label]="b.label" [title]="b.label" (click)="bg.set(b.id)"></button>
                }
              </div>
              <label class="label mt-4" for="pad">Space around: {{ pad() }}%</label>
              <input id="pad" type="range" min="0" max="20" [value]="pad()" (input)="pad.set(+$any($event.target).value)" />
              <label class="label mt-3" for="rad">Round corners: {{ radius() }}</label>
              <input id="rad" type="range" min="0" max="40" [value]="radius()" (input)="radius.set(+$any($event.target).value)" />
              <label class="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" class="size-4 accent-teal-600" [checked]="shadow()" (change)="shadow.set(!shadow())" /> Soft shadow</label>
              <span class="label mt-4">Window frame</span>
              <div class="flex flex-wrap gap-1.5">
                @for (f of frames; track f.id) {
                  <button type="button" class="chip" [attr.aria-pressed]="frame() === f.id" (click)="frame.set(f.id)">{{ f.label }}</button>
                }
              </div>
            </div>
            <div class="panel space-y-2">
              <button type="button" class="btn btn-primary w-full" (click)="save()"><svg lucideIcon="download" [size]="16" /> Download PNG</button>
              <button type="button" class="btn btn-ghost w-full" (click)="copy()"><svg [lucideIcon]="copied() ? 'check' : 'copy'" [size]="16" /> {{ copied() ? 'Copied!' : 'Copy image' }}</button>
              <button type="button" class="btn btn-ghost w-full" (click)="clear()"><svg lucideIcon="trash" [size]="16" /> New screenshot</button>
              <p class="hint pt-1">Size: {{ sizeText() }}</p>
            </div>
          </aside>
        </div>
      }

      @if (textAt(); as t) {
        <div class="fixed inset-0 z-40 grid place-items-center bg-ink/40 p-4" (click)="textAt.set(null)">
          <form class="panel w-full max-w-sm" (click)="$event.stopPropagation()" (submit)="$event.preventDefault(); addText(txt.value)">
            <label class="label" for="txt">Your text</label>
            <input #txt id="txt" class="input" maxlength="80" placeholder="e.g. Click here" autofocus />
            <div class="mt-3 flex justify-end gap-2">
              <button type="button" class="btn btn-ghost btn-sm" (click)="textAt.set(null)">Cancel</button>
              <button type="submit" class="btn btn-primary btn-sm">Add</button>
            </div>
          </form>
        </div>
      }
      <p class="mt-4 flex items-start gap-2 text-xs text-muted"><svg lucideIcon="lock" [size]="14" class="mt-0.5 shrink-0 text-brand" /> Your image never leaves this device.</p>
    </main>
    <ss-footer page="screenshot" />
  `,
})
export class Screenshot implements OnDestroy {
  protected readonly tools: { id: Tool; label: string; icon: string }[] = [
    { id: 'arrow', label: 'Arrow', icon: 'arrow-up-right' },
    { id: 'box', label: 'Box', icon: 'box' },
    { id: 'text', label: 'Text', icon: 'type' },
    { id: 'blur', label: 'Hide', icon: 'eye-off' },
  ];
  protected readonly backgrounds = BACKGROUNDS;
  protected readonly colors = COLORS;
  protected readonly frames: { id: Frame; label: string }[] = [
    { id: 'none', label: 'None' }, { id: 'browser', label: 'Light window' }, { id: 'dark', label: 'Dark window' },
  ];

  protected readonly img = signal<HTMLImageElement | null>(null);
  protected readonly over = signal(false);
  protected readonly tool = signal<Tool>('arrow');
  protected readonly color = signal(COLORS[0]);
  protected readonly bg = signal('teal');
  protected readonly pad = signal(8);
  protected readonly radius = signal(12);
  protected readonly shadow = signal(true);
  protected readonly frame = signal<Frame>('browser');
  protected readonly marks = signal<Mark[]>([]);
  protected readonly draft = signal<Mark | null>(null);
  protected readonly textAt = signal<{ x: number; y: number } | null>(null);
  protected readonly copied = signal(false);

  private readonly cv = viewChild<ElementRef<HTMLCanvasElement>>('cv');
  private url = '';

  /** Layout in output pixels. Marks are stored in image pixels, so changing padding never moves them. */
  private readonly layout = computed(() => {
    const im = this.img();
    if (!im) return null;
    const w = im.naturalWidth, h = im.naturalHeight;
    const p = Math.round((Math.max(w, h) * this.pad()) / 100);
    const bar = this.frame() === 'none' ? 0 : Math.max(28, Math.round(w * 0.035));
    const r = Math.round((this.radius() * Math.max(w, 600)) / 1000);
    return { w, h, p, bar, r, W: w + p * 2, H: h + bar + p * 2, ix: p, iy: p + bar };
  });
  protected readonly sizeText = computed(() => { const l = this.layout(); return l ? `${l.W} × ${l.H} px` : ''; });

  constructor() {
    effect(() => {
      this.layout(); this.bg(); this.shadow(); this.marks(); this.draft();
      const c = this.cv()?.nativeElement;
      if (c) this.render(c);
    });
    // Spread Studio Chrome extension: it screenshots a page and hands the image over inside this browser.
    window.addEventListener('message', this.fromExtension);
    window.postMessage({ type: 'spread-studio:ready' }, location.origin);
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.fromExtension);
    if (this.url) URL.revokeObjectURL(this.url);
  }

  private readonly fromExtension = (e: MessageEvent): void => {
    if (e.source !== window || e.origin !== location.origin || e.data?.type !== 'spread-studio:image') return;
    const m = /^data:(image\/(?:png|jpeg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(e.data.dataUrl ?? ''));
    if (!m) return;
    const bytes = Uint8Array.from(atob(m[2]!), (ch) => ch.charCodeAt(0));
    this.load(new File([bytes], 'screenshot.png', { type: m[1] }));
    window.postMessage({ type: 'spread-studio:got' }, location.origin);
  };

  // ---------- loading ----------
  protected onPaste(e: ClipboardEvent): void {
    if (this.textAt()) return;
    const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/'));
    if (f) { e.preventDefault(); this.load(f); }
  }
  protected onDrop(e: DragEvent): void {
    e.preventDefault();
    this.over.set(false);
    const f = [...(e.dataTransfer?.files ?? [])].find((x) => x.type.startsWith('image/'));
    if (f) this.load(f);
  }
  protected onPick(e: Event): void {
    const input = e.target as HTMLInputElement;
    const f = input.files?.[0];
    if (f) this.load(f);
    input.value = '';
  }
  private load(f: File): void {
    if (this.url) URL.revokeObjectURL(this.url);
    this.url = URL.createObjectURL(f);
    const im = new Image();
    im.onload = () => { this.marks.set([]); this.img.set(im); };
    im.src = this.url;
  }
  protected clear(): void {
    this.img.set(null);
    this.marks.set([]);
  }

  // ---------- drawing input ----------
  private toImage(e: MouseEvent): { x: number; y: number } {
    const c = this.cv()!.nativeElement, l = this.layout()!;
    const rect = c.getBoundingClientRect();
    const sx = ((e.clientX - rect.left) / rect.width) * c.width;
    const sy = ((e.clientY - rect.top) / rect.height) * c.height;
    return { x: Math.min(l.w, Math.max(0, sx - l.ix)), y: Math.min(l.h, Math.max(0, sy - l.iy)) };
  }
  protected down(e: PointerEvent): void {
    if (!this.layout()) return;
    const p = this.toImage(e);
    if (this.tool() === 'text') return;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    this.draft.set({ tool: this.tool(), x1: p.x, y1: p.y, x2: p.x, y2: p.y, color: this.color() });
  }
  /** Text opens on click (not pointerdown), so the same click does not land on the dialog backdrop and close it. */
  protected tap(e: MouseEvent): void {
    if (this.tool() === 'text' && this.layout()) this.textAt.set(this.toImage(e));
  }
  protected move(e: PointerEvent): void {
    const d = this.draft();
    if (!d) return;
    const p = this.toImage(e);
    this.draft.set({ ...d, x2: p.x, y2: p.y });
  }
  protected up(): void {
    const d = this.draft();
    this.draft.set(null);
    if (d && Math.hypot(d.x2 - d.x1, d.y2 - d.y1) > 6) this.marks.update((m) => [...m, d]);
  }
  protected addText(text: string): void {
    const at = this.textAt();
    this.textAt.set(null);
    if (at && text.trim()) this.marks.update((m) => [...m, { tool: 'text', x1: at.x, y1: at.y, x2: at.x, y2: at.y, text: text.trim(), color: this.color() }]);
  }
  protected undo(): void {
    this.marks.update((m) => m.slice(0, -1));
  }
  protected onKey(e: KeyboardEvent): void {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !this.textAt()) { e.preventDefault(); this.undo(); }
  }

  // ---------- render ----------
  private render(c: HTMLCanvasElement): void {
    const l = this.layout(), im = this.img();
    if (!l || !im) return;
    c.width = l.W;
    c.height = l.H;
    const g = c.getContext('2d')!;
    g.clearRect(0, 0, l.W, l.H);

    const b = BACKGROUNDS.find((x) => x.id === this.bg())!;
    if (b.stops.length) {
      const grad = g.createLinearGradient(0, 0, l.W, l.H);
      grad.addColorStop(0, b.stops[0]);
      grad.addColorStop(1, b.stops[1]);
      g.fillStyle = grad;
      g.fillRect(0, 0, l.W, l.H);
    }

    const bx = l.p, by = l.p, bw = l.w, bh = l.h + l.bar;
    if (this.shadow() && l.p > 0) {
      g.save();
      g.shadowColor = 'rgba(15,23,42,0.35)';
      g.shadowBlur = Math.max(20, l.p * 0.6);
      g.shadowOffsetY = Math.max(8, l.p * 0.15);
      g.fillStyle = '#fff';
      g.beginPath(); g.roundRect(bx, by, bw, bh, l.r); g.fill();
      g.restore();
    }

    g.save();
    g.beginPath(); g.roundRect(bx, by, bw, bh, l.r); g.clip();
    if (l.bar) {
      const dark = this.frame() === 'dark';
      g.fillStyle = dark ? '#1e293b' : '#f1f5f9';
      g.fillRect(bx, by, bw, l.bar);
      const d = l.bar * 0.32;
      ['#f87171', '#fbbf24', '#34d399'].forEach((col, i) => {
        g.fillStyle = col;
        g.beginPath(); g.arc(bx + l.bar * 0.6 + i * d * 2.6, by + l.bar / 2, d / 1.6 * 1.0, 0, Math.PI * 2); g.fill();
      });
    }
    g.drawImage(im, l.ix, l.iy);

    const all = [...this.marks(), ...(this.draft() ? [this.draft()!] : [])];
    // Hide boxes first (they pixelate the picture itself), then arrows/boxes/text on top.
    for (const m of all.filter((x) => x.tool === 'blur')) this.pixelate(g, im, l, m);
    g.restore();
    const unit = Math.max(3, Math.round(Math.max(l.w, l.h) / 300));
    for (const m of all) {
      if (m.tool === 'arrow') this.arrow(g, l.ix + m.x1, l.iy + m.y1, l.ix + m.x2, l.iy + m.y2, m.color, unit);
      else if (m.tool === 'box') {
        g.strokeStyle = m.color; g.lineWidth = unit;
        g.beginPath(); g.roundRect(l.ix + Math.min(m.x1, m.x2), l.iy + Math.min(m.y1, m.y2), Math.abs(m.x2 - m.x1), Math.abs(m.y2 - m.y1), unit * 2); g.stroke();
      } else if (m.tool === 'text' && m.text) this.label(g, l.ix + m.x1, l.iy + m.y1, m.text, m.color, unit);
    }
  }

  private pixelate(g: CanvasRenderingContext2D, im: HTMLImageElement, l: { ix: number; iy: number }, m: Mark): void {
    const x = Math.round(Math.min(m.x1, m.x2)), y = Math.round(Math.min(m.y1, m.y2));
    const w = Math.max(1, Math.round(Math.abs(m.x2 - m.x1))), h = Math.max(1, Math.round(Math.abs(m.y2 - m.y1)));
    const block = Math.max(6, Math.round(Math.max(w, h) / 14));
    const t = document.createElement('canvas');
    t.width = Math.max(1, Math.ceil(w / block));
    t.height = Math.max(1, Math.ceil(h / block));
    t.getContext('2d')!.drawImage(im, x, y, w, h, 0, 0, t.width, t.height);
    g.save();
    g.imageSmoothingEnabled = false;
    g.drawImage(t, 0, 0, t.width, t.height, l.ix + x, l.iy + y, w, h);
    g.restore();
  }

  private arrow(g: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, color: string, unit: number): void {
    const a = Math.atan2(y2 - y1, x2 - x1), head = unit * 5;
    g.save();
    g.strokeStyle = color; g.fillStyle = color; g.lineWidth = unit * 1.3; g.lineCap = 'round';
    g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = unit * 2;
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2 - Math.cos(a) * head * 0.8, y2 - Math.sin(a) * head * 0.8); g.stroke();
    g.beginPath();
    g.moveTo(x2, y2);
    g.lineTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
    g.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
    g.closePath(); g.fill();
    g.restore();
  }

  private label(g: CanvasRenderingContext2D, x: number, y: number, text: string, color: string, unit: number): void {
    const size = unit * 6;
    g.save();
    g.font = `700 ${size}px Inter, system-ui, sans-serif`;
    g.textBaseline = 'middle';
    const w = g.measureText(text).width, padX = size * 0.5, h = size * 1.6;
    const light = color === '#ffffff' || color === '#f59e0b';
    g.fillStyle = color;
    g.shadowColor = 'rgba(0,0,0,0.25)'; g.shadowBlur = unit * 2;
    g.beginPath(); g.roundRect(x, y - h / 2, w + padX * 2, h, h / 2); g.fill();
    g.shadowBlur = 0;
    g.fillStyle = light ? '#0b1120' : '#fff';
    g.fillText(text, x + padX, y + 1);
    g.restore();
  }

  // ---------- output ----------
  private blob(): Promise<Blob | null> {
    const c = this.cv()?.nativeElement;
    return new Promise((res) => (c ? c.toBlob(res, 'image/png') : res(null)));
  }
  protected async save(): Promise<void> {
    const b = await this.blob();
    if (b) downloadBlob(b, `screenshot-${stamp()}.png`);
  }
  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': this.blob().then((b) => b!) })]);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1800);
    } catch {
      await this.save();
    }
  }
}
