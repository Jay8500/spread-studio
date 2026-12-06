import { Component, OnDestroy, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { ClipInbox, canRecordScreen, clock, downloadBlob, pickVideoFormat, sizeLabel, stamp } from '../core/media';
import { Icon } from '../shared/icon';
import { SiteFooter, SiteHeader } from '../shared/site-chrome';

@Component({
  selector: 'ss-record',
  imports: [SiteHeader, SiteFooter, Icon, RouterLink],
  template: `
    <ss-header />
    <main class="mx-auto max-w-3xl px-4 pt-6">
      <h1 class="text-2xl font-extrabold sm:text-3xl">Record your screen</h1>
      <p class="mt-1 text-sm text-muted">Show how your app, website or work looks — then download it, or turn it into a Short with a title and captions.</p>

      @if (!supported) {
        <div class="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <b>Screen recording works on a laptop or desktop</b> in Chrome, Edge or Firefox. Phones don't allow websites to record the screen —
          use your phone's own screen recorder, then <a routerLink="/short" class="font-semibold underline">make a Short from that video</a>.
        </div>
      } @else {
        @switch (state()) {
          @case ('ready') {
            <div class="panel mt-6">
              <h2 class="font-bold">Before you start</h2>
              <label class="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" class="size-4 accent-teal-600" [checked]="withMic()" (change)="withMic.set(!withMic())" /> <svg lucideIcon="mic" [size]="16" class="text-brand" /> Record my voice (microphone)</label>
              <label class="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" class="size-4 accent-teal-600" [checked]="withAudio()" (change)="withAudio.set(!withAudio())" /> <svg lucideIcon="volume" [size]="16" class="text-brand" /> Record sound from the tab or screen</label>
              <ol class="mt-4 list-decimal space-y-1 pl-5 text-sm text-muted">
                <li>Click <b>Start recording</b>.</li>
                <li>Your browser asks what to share — pick a <b>tab</b>, a <b>window</b> or your <b>whole screen</b>.</li>
                <li>Do your demo. Come back here and click <b>Stop</b> (or use the browser's "Stop sharing" bar).</li>
              </ol>
              <button type="button" class="btn btn-primary mt-5" (click)="start()"><svg lucideIcon="circle" [size]="16" class="fill-current text-rose-300" /> Start recording</button>
              @if (error()) { <p class="mt-3 text-sm font-medium text-rose-600" role="alert">{{ error() }}</p> }
            </div>
          }
          @case ('recording') {
            <div class="panel mt-6 text-center">
              <p class="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-sm font-bold text-rose-700"><span class="size-2.5 animate-pulse rounded-full bg-rose-600"></span> Recording</p>
              <p class="tnum mt-3 text-5xl font-extrabold">{{ clockOf(elapsed()) }}</p>
              <button type="button" class="btn btn-dark mt-5" (click)="stop()"><svg lucideIcon="stop" [size]="15" /> Stop</button>
            </div>
          }
          @case ('done') {
            @if (result(); as r) {
              <div class="panel mt-6">
                <p class="flex items-center gap-2 font-bold text-good"><svg lucideIcon="circle-check" [size]="18" /> Recording ready · {{ clockOf(r.seconds) }}</p>
                <video class="mt-3 w-full rounded-xl bg-slate-900" [src]="r.url" controls playsinline></video>
                <div class="mt-4 flex flex-wrap gap-2">
                  <button type="button" class="btn btn-primary" (click)="save()"><svg lucideIcon="download" [size]="16" /> Download ({{ r.ext.toUpperCase() }}, {{ r.size }})</button>
                  <button type="button" class="btn btn-ghost" (click)="toShort()"><svg lucideIcon="film" [size]="16" /> Make a Short with this</button>
                  <button type="button" class="btn btn-ghost" (click)="again()"><svg lucideIcon="reset" [size]="16" /> Record again</button>
                </div>
                <p class="hint mt-3">"Make a Short" lets you trim it, change the shape (tall, square, wide), and add a title, captions, your logo and music.</p>
              </div>
            }
          }
        }
      }
      <p class="mt-4 flex items-start gap-2 text-xs text-muted"><svg lucideIcon="lock" [size]="14" class="mt-0.5 shrink-0 text-brand" /> The recording stays on this device. Spread Studio never uploads it.</p>
    </main>
    <ss-footer page="record" />
  `,
})
export class Record implements OnDestroy {
  protected readonly supported = canRecordScreen();
  protected readonly state = signal<'ready' | 'recording' | 'done'>('ready');
  protected readonly withMic = signal(false);
  protected readonly withAudio = signal(true);
  protected readonly elapsed = signal(0);
  protected readonly error = signal('');
  protected readonly result = signal<{ url: string; file: File; ext: string; size: string; seconds: number } | null>(null);

  private readonly router = inject(Router);
  private readonly inbox = inject(ClipInbox);
  private rec: MediaRecorder | null = null;
  private streams: MediaStream[] = [];
  private ac: AudioContext | null = null;
  private timer: ReturnType<typeof setInterval> | undefined;

  ngOnDestroy(): void {
    if (this.rec?.state === 'recording') this.rec.stop();
    this.cleanup();
    const r = this.result();
    if (r && this.inbox.pending() !== r.file) URL.revokeObjectURL(r.url);
  }

  protected clockOf(s: number): string {
    return clock(s, 0);
  }

  protected async start(): Promise<void> {
    this.error.set('');
    let screen: MediaStream;
    try {
      screen = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: this.withAudio() });
    } catch {
      this.error.set('Recording did not start — you can try again and pick what to share.');
      return;
    }
    this.streams = [screen];
    const tracks: MediaStreamTrack[] = [...screen.getVideoTracks()];

    // Mix screen sound + microphone into one audio track.
    const audioIn: MediaStream[] = [];
    if (screen.getAudioTracks().length) audioIn.push(new MediaStream(screen.getAudioTracks()));
    if (this.withMic()) {
      try {
        const mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
        this.streams.push(mic);
        audioIn.push(mic);
      } catch {
        this.error.set('Microphone not allowed — recording without your voice.');
      }
    }
    if (audioIn.length) {
      this.ac = new AudioContext();
      const dest = this.ac.createMediaStreamDestination();
      for (const s of audioIn) this.ac.createMediaStreamSource(s).connect(dest);
      tracks.push(...dest.stream.getAudioTracks());
    }

    const fmt = pickVideoFormat();
    const parts: Blob[] = [];
    this.rec = new MediaRecorder(new MediaStream(tracks), { mimeType: fmt.mime || undefined, videoBitsPerSecond: 5_000_000 });
    this.rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
    this.rec.onstop = () => {
      const seconds = this.elapsed();
      this.cleanup();
      const type = fmt.mime.split(';')[0] || 'video/webm';
      const file = new File(parts, `screen-recording-${stamp()}.${fmt.ext}`, { type });
      this.result.set({ url: URL.createObjectURL(file), file, ext: fmt.ext, size: sizeLabel(file.size), seconds });
      this.state.set('done');
    };
    // The browser's own "Stop sharing" button ends the video track.
    screen.getVideoTracks()[0]?.addEventListener('ended', () => this.stop());

    const t0 = Date.now();
    this.elapsed.set(0);
    this.timer = setInterval(() => this.elapsed.set((Date.now() - t0) / 1000), 250);
    this.rec.start(1000);
    this.state.set('recording');
  }

  protected stop(): void {
    if (this.rec?.state === 'recording') this.rec.stop();
  }

  protected save(): void {
    const r = this.result();
    if (r) downloadBlob(r.file, r.file.name);
  }

  protected toShort(): void {
    const r = this.result();
    if (!r) return;
    this.inbox.pending.set(r.file);
    void this.router.navigateByUrl('/short');
  }

  protected again(): void {
    const r = this.result();
    if (r) URL.revokeObjectURL(r.url);
    this.result.set(null);
    this.state.set('ready');
  }

  private cleanup(): void {
    clearInterval(this.timer);
    for (const s of this.streams) for (const t of s.getTracks()) t.stop();
    this.streams = [];
    void this.ac?.close().catch(() => undefined);
    this.ac = null;
  }
}
