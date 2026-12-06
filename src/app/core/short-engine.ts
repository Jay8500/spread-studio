import { pickVideoFormat } from './media';

/**
 * Makes a Short entirely in the browser: clips/photos are drawn onto a canvas (with blurred background, title,
 * captions, logo) and the canvas + sound are recorded with MediaRecorder. Nothing is uploaded anywhere.
 * Rendering is real time: a 30 s Short takes about 30 s to make, and the tab must stay open and visible.
 */

export type Shape = '9:16' | '1:1' | '16:9';
export type Fit = 'blur' | 'fill' | 'bars';
export type Quality = 'hd' | 'fullhd';
export type CapPos = 'top' | 'middle' | 'bottom';
export type Corner = 'tl' | 'tr' | 'bl' | 'br';

export interface Clip {
  id: number;
  kind: 'video' | 'image';
  name: string;
  url: string;
  /** Full length of the file in seconds (photos: how long to show it). */
  duration: number;
  /** Part to use, in seconds from the start of the file. Photos: start = 0, end = seconds shown. */
  start: number;
  end: number;
  img?: HTMLImageElement;
}

export interface Caption {
  id: number;
  text: string;
  from: number;
  to: number;
}

export interface ShortSpec {
  clips: Clip[];
  shape: Shape;
  fit: Fit;
  quality: Quality;
  title: string;
  titleSeconds: number;
  captions: Caption[];
  capPos: CapPos;
  capBig: boolean;
  logo: HTMLImageElement | null;
  logoCorner: Corner;
  keepSound: boolean;
  music: { url: string; volume: number } | null;
  watermark: boolean;
}

export function outputSize(shape: Shape, quality: Quality): [number, number] {
  const long = quality === 'fullhd' ? 1920 : 1280;
  const short = quality === 'fullhd' ? 1080 : 720;
  if (shape === '9:16') return [short, long];
  if (shape === '16:9') return [long, short];
  return [short, short];
}

export function clipLength(c: Clip): number {
  return Math.max(0, c.end - c.start);
}

export function totalLength(clips: Clip[]): number {
  return clips.reduce((s, c) => s + clipLength(c), 0);
}

type Src = HTMLVideoElement | HTMLImageElement;

function srcSize(s: Src): [number, number] {
  return s instanceof HTMLVideoElement ? [s.videoWidth, s.videoHeight] : [s.naturalWidth, s.naturalHeight];
}

export class ShortPlayer {
  private stopped = false;
  private readonly bg = document.createElement('canvas');

  constructor(private readonly canvas: HTMLCanvasElement) {}

  stop(): void {
    this.stopped = true;
  }

  /** Draws one still frame (first clip, title and first caption) so people see the layout while editing. */
  async still(spec: ShortSpec, frameOf?: Src): Promise<void> {
    const [W, H] = outputSize(spec.shape, spec.quality);
    this.canvas.width = W;
    this.canvas.height = H;
    const g = this.canvas.getContext('2d')!;
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, W, H);
    if (frameOf) this.drawMedia(g, frameOf, spec.fit, W, H, 1);
    if (spec.title.trim()) this.drawTitle(g, spec.title, W, H, 1);
    const cap = spec.captions.find((c) => c.text.trim());
    if (cap) this.drawCaption(g, cap.text, spec, W, H);
    this.drawLogo(g, spec, W, H);
    if (spec.watermark) this.drawWatermark(g, W, H);
  }

  /**
   * Plays the Short on the canvas. mode 'preview' plays sound on the speakers; 'export' records it and returns the file.
   */
  async run(spec: ShortSpec, mode: 'preview' | 'export', onTime: (t: number, total: number) => void): Promise<{ blob: Blob; ext: string } | null> {
    this.stopped = false;
    const [W, H] = outputSize(spec.shape, spec.quality);
    this.canvas.width = W;
    this.canvas.height = H;
    const g = this.canvas.getContext('2d')!;
    const total = totalLength(spec.clips);

    const ac = new AudioContext();
    const dest = ac.createMediaStreamDestination();
    const out: AudioNode = mode === 'export' ? dest : ac.destination;

    let music: HTMLAudioElement | null = null;
    if (spec.music) {
      music = new Audio(spec.music.url);
      music.loop = true;
      const gain = ac.createGain();
      gain.gain.value = spec.music.volume;
      ac.createMediaElementSource(music).connect(gain).connect(out);
    }

    let rec: MediaRecorder | null = null;
    const parts: Blob[] = [];
    const fmt = pickVideoFormat();
    if (mode === 'export') {
      const stream = this.canvas.captureStream(30);
      // Only add sound when there is some: an empty audio track can make the MP4 report the wrong length.
      const hasSound = !!spec.music || (spec.keepSound && spec.clips.some((c) => c.kind === 'video'));
      if (hasSound) {
        await ac.resume().catch(() => undefined);
        for (const t of dest.stream.getAudioTracks()) stream.addTrack(t);
      }
      rec = new MediaRecorder(stream, { mimeType: fmt.mime || undefined, videoBitsPerSecond: W * H >= 1920 * 1080 ? 8_000_000 : 5_000_000, audioBitsPerSecond: 128_000 });
      rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    }

    // First frame before recording starts, so the video never opens on a blank frame.
    g.fillStyle = '#0f172a';
    g.fillRect(0, 0, W, H);
    rec?.start(1000);
    if (music) void music.play().catch(() => undefined);

    let offset = 0;
    try {
      for (const clip of spec.clips) {
        if (this.stopped) break;
        const len = clipLength(clip);
        if (len <= 0) continue;
        if (clip.kind === 'image' && clip.img) {
          await this.playImage(g, clip.img, len, offset, spec, W, H, total, onTime);
        } else {
          await this.playVideo(g, clip, offset, spec, W, H, ac, out, total, onTime);
        }
        offset += len;
      }
    } finally {
      music?.pause();
    }

    let result: { blob: Blob; ext: string } | null = null;
    if (rec) {
      const done = new Promise<void>((r) => (rec!.onstop = () => r()));
      rec.stop();
      await done;
      if (!this.stopped && parts.length) result = { blob: new Blob(parts, { type: fmt.mime.split(';')[0] || 'video/webm' }), ext: fmt.ext };
    }
    await ac.close().catch(() => undefined);
    return result;
  }

  private playImage(g: CanvasRenderingContext2D, img: HTMLImageElement, len: number, offset: number, spec: ShortSpec, W: number, H: number, total: number, onTime: (t: number, total: number) => void): Promise<void> {
    return new Promise((resolve) => {
      const t0 = performance.now();
      const tick = () => {
        const el = (performance.now() - t0) / 1000;
        if (this.stopped || el >= len) return resolve();
        // Slow zoom so photos feel alive (Ken Burns).
        this.frame(g, img, spec, W, H, offset + el, 1 + 0.06 * (el / len));
        onTime(offset + el, total);
        requestAnimationFrame(tick);
      };
      tick();
    });
  }

  private async playVideo(g: CanvasRenderingContext2D, clip: Clip, offset: number, spec: ShortSpec, W: number, H: number, ac: AudioContext, out: AudioNode, total: number, onTime: (t: number, total: number) => void): Promise<void> {
    const v = document.createElement('video');
    v.playsInline = true;
    v.preload = 'auto';
    v.src = clip.url;
    await new Promise<void>((r) => { v.onloadeddata = () => r(); v.onerror = () => r(); });
    let node: MediaElementAudioSourceNode | null = null;
    if (spec.keepSound) {
      node = ac.createMediaElementSource(v);
      node.connect(out);
    } else {
      v.muted = true;
    }
    v.currentTime = clip.start;
    await new Promise<void>((r) => { v.onseeked = () => r(); setTimeout(r, 3000); });
    try {
      await v.play();
    } catch {
      v.muted = true;
      await v.play().catch(() => undefined);
    }
    await new Promise<void>((resolve) => {
      const tick = () => {
        const local = v.currentTime - clip.start;
        if (this.stopped || v.ended || v.currentTime >= clip.end - 0.02) return resolve();
        this.frame(g, v, spec, W, H, offset + local, 1);
        onTime(offset + local, total);
        requestAnimationFrame(tick);
      };
      tick();
    });
    v.pause();
    node?.disconnect();
    v.removeAttribute('src');
    v.load();
  }

  private frame(g: CanvasRenderingContext2D, src: Src, spec: ShortSpec, W: number, H: number, t: number, zoom: number): void {
    this.drawMedia(g, src, spec.fit, W, H, zoom);
    if (spec.title.trim() && t < spec.titleSeconds) {
      const fade = Math.min(1, (spec.titleSeconds - t) / 0.4, t / 0.25 + 0.2);
      this.drawTitle(g, spec.title, W, H, Math.max(0, fade));
    }
    for (const c of spec.captions) {
      if (c.text.trim() && t >= c.from && t < c.to) this.drawCaption(g, c.text, spec, W, H);
    }
    this.drawLogo(g, spec, W, H);
    if (spec.watermark) this.drawWatermark(g, W, H);
  }

  private drawMedia(g: CanvasRenderingContext2D, src: Src, fit: Fit, W: number, H: number, zoom: number): void {
    const [sw, sh] = srcSize(src);
    if (!sw || !sh) return;
    const cover = Math.max(W / sw, H / sh) * zoom;
    const contain = Math.min(W / sw, H / sh) * zoom;
    if (fit === 'fill') {
      this.drawScaled(g, src, sw, sh, cover, W, H);
      return;
    }
    if (fit === 'blur') {
      // Cheap blur: draw tiny, then stretch back up with smoothing.
      const bw = 36, bh = Math.max(8, Math.round((36 * H) / W));
      this.bg.width = bw;
      this.bg.height = bh;
      const b = this.bg.getContext('2d')!;
      const s = Math.max(bw / sw, bh / sh);
      b.drawImage(src, (bw - sw * s) / 2, (bh - sh * s) / 2, sw * s, sh * s);
      g.imageSmoothingEnabled = true;
      g.imageSmoothingQuality = 'high';
      g.drawImage(this.bg, 0, 0, W, H);
      g.fillStyle = 'rgba(15,23,42,0.35)';
      g.fillRect(0, 0, W, H);
    } else {
      g.fillStyle = '#000';
      g.fillRect(0, 0, W, H);
    }
    this.drawScaled(g, src, sw, sh, contain, W, H);
  }

  private drawScaled(g: CanvasRenderingContext2D, src: Src, sw: number, sh: number, s: number, W: number, H: number): void {
    const w = sw * s, h = sh * s;
    g.drawImage(src, (W - w) / 2, (H - h) / 2, w, h);
  }

  private drawTitle(g: CanvasRenderingContext2D, text: string, W: number, H: number, alpha: number): void {
    g.save();
    g.globalAlpha = alpha;
    const size = Math.round(Math.min(W, H) * 0.075);
    g.font = `800 ${size}px system-ui, "Segoe UI", Roboto, sans-serif`;
    const lines = wrap(g, text.trim(), W * 0.84);
    const lh = size * 1.2;
    const boxH = lines.length * lh + size * 0.9;
    const y = H * (W < H ? 0.11 : 0.08);
    g.fillStyle = 'rgba(13,148,136,0.92)';
    roundRect(g, W * 0.05, y, W * 0.9, boxH, size * 0.45);
    g.fill();
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, W / 2, y + size * 0.45 + lh * (i + 0.5)));
    g.restore();
  }

  private drawCaption(g: CanvasRenderingContext2D, text: string, spec: ShortSpec, W: number, H: number): void {
    g.save();
    const size = Math.round(Math.min(W, H) * (spec.capBig ? 0.062 : 0.046));
    g.font = `700 ${size}px system-ui, "Segoe UI", Roboto, sans-serif`;
    const lines = wrap(g, text.trim(), W * 0.8);
    const lh = size * 1.25;
    const pad = size * 0.5;
    const boxW = Math.min(W * 0.9, Math.max(...lines.map((l) => g.measureText(l).width)) + pad * 2);
    const boxH = lines.length * lh + pad * 1.2;
    const cy = spec.capPos === 'top' ? H * 0.26 : spec.capPos === 'middle' ? H * 0.5 : H * (W < H ? 0.76 : 0.8);
    const y = cy - boxH / 2;
    g.fillStyle = 'rgba(15,23,42,0.82)';
    roundRect(g, (W - boxW) / 2, y, boxW, boxH, size * 0.4);
    g.fill();
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    lines.forEach((l, i) => g.fillText(l, W / 2, y + pad * 0.6 + lh * (i + 0.5)));
    g.restore();
  }

  private drawLogo(g: CanvasRenderingContext2D, spec: ShortSpec, W: number, H: number): void {
    const img = spec.logo;
    if (!img || !img.naturalWidth) return;
    const w = Math.min(W, H) * 0.17;
    const h = (w * img.naturalHeight) / img.naturalWidth;
    const m = Math.min(W, H) * 0.045;
    const x = spec.logoCorner.endsWith('l') ? m : W - w - m;
    const y = spec.logoCorner.startsWith('t') ? m : H - h - m * (spec.watermark ? 1.9 : 1);
    g.save();
    g.globalAlpha = 0.95;
    g.drawImage(img, x, y, w, h);
    g.restore();
  }

  private drawWatermark(g: CanvasRenderingContext2D, W: number, H: number): void {
    g.save();
    const size = Math.round(Math.min(W, H) * 0.024);
    g.font = `600 ${size}px system-ui, "Segoe UI", Roboto, sans-serif`;
    g.textAlign = 'right';
    g.textBaseline = 'bottom';
    g.fillStyle = 'rgba(255,255,255,0.78)';
    g.shadowColor = 'rgba(0,0,0,0.6)';
    g.shadowBlur = size * 0.4;
    g.fillText('Made with Spread Studio', W - size, H - size * 0.8);
    g.restore();
  }
}

function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (g.measureText(test).width > max && line) {
        out.push(line);
        line = word;
      } else line = test;
    }
    if (line) out.push(line);
  }
  return out.slice(0, 4);
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}
