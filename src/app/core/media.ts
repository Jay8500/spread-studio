import { Injectable, signal } from '@angular/core';

/** Best video format this browser can record. MP4 where supported (newer Chrome/Edge/Safari), else WebM. */
export function pickVideoFormat(): { mime: string; ext: 'mp4' | 'webm' } {
  const tries = [
    'video/mp4;codecs=avc1.42E01F,mp4a.40.2',
    'video/mp4;codecs=avc1,mp4a',
    'video/mp4',
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  if (typeof MediaRecorder !== 'undefined') {
    for (const m of tries) if (MediaRecorder.isTypeSupported(m)) return { mime: m, ext: m.startsWith('video/mp4') ? 'mp4' : 'webm' };
  }
  return { mime: '', ext: 'webm' };
}

export function canRecordCanvas(): boolean {
  return typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement !== 'undefined' && 'captureStream' in HTMLCanvasElement.prototype;
}

export function canRecordScreen(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices && 'getDisplayMedia' in navigator.mediaDevices;
}

/** Save a file to the user's device. */
export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** 75.4 → "1:15.4" */
export function clock(sec: number, decimals = 1): string {
  if (!isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(decimals).padStart(decimals ? 3 + decimals : 2, '0')}`;
}

export function sizeLabel(bytes: number): string {
  return bytes > 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}`;
}

/** Duration of a video file (WebM from MediaRecorder reports Infinity until you seek to the end). */
export function videoDuration(url: string): Promise<number> {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    const done = (d: number) => { v.removeAttribute('src'); v.load(); resolve(isFinite(d) && d > 0 ? d : 0); };
    v.onloadedmetadata = () => {
      if (isFinite(v.duration)) return done(v.duration);
      v.ondurationchange = () => { if (isFinite(v.duration)) done(v.duration); };
      v.currentTime = 1e9;
    };
    v.onerror = () => done(0);
    setTimeout(() => done(v.duration), 8000);
    v.src = url;
  });
}

/** Hands a screen recording from the Record page to the Short maker (in memory only). */
@Injectable({ providedIn: 'root' })
export class ClipInbox {
  readonly pending = signal<File | null>(null);
}
