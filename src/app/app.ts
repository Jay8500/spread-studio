import { ViewportScroller } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SwUpdate } from '@angular/service-worker';
import { filter } from 'rxjs';

@Component({
  selector: 'ss-root',
  imports: [RouterOutlet],
  template: `
    <router-outlet />
    @if (updateReady()) {
      <div class="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl bg-ink px-4 py-3 text-sm text-white shadow-2xl" role="status">
        <span>A new version of Spread Studio is ready.</span>
        <button type="button" class="btn btn-primary btn-sm" (click)="reload()">Update now</button>
      </div>
    }
  `,
})
export class App {
  protected readonly updateReady = signal(false);
  private readonly sw = inject(SwUpdate);

  constructor() {
    inject(ViewportScroller).setOffset([0, 80]);
    if (this.sw.isEnabled) {
      this.sw.versionUpdates.pipe(filter((e) => e.type === 'VERSION_READY')).subscribe(() => this.updateReady.set(true));
      this.sw.unrecoverable.subscribe(() => location.reload());
      const check = () => void this.sw.checkForUpdate().catch(() => undefined);
      window.addEventListener('focus', check);
      setInterval(check, 15 * 60_000);
    }
  }

  protected reload(): void {
    location.reload();
  }
}
