# 18 — Full Upload Flow

An end-to-end example: validate on drop, preview the selection, upload with a concurrency limit, and report per-file results.

## Component

```typescript
import { Component, computed, signal } from '@angular/core';
import {
  FilePreviewComponent,
  RmNgDropdown,
  type FileDropEvent,
} from '@codewithrajat/rm-ng-dropdown';

const MB = 1024 * 1024;
const MAX_SIZE = 10 * MB;
const CONCURRENCY = 3;

type Status = 'queued' | 'uploading' | 'done' | 'error';

@Component({
  selector: 'app-full-upload',
  imports: [RmNgDropdown, FilePreviewComponent],
  template: `
    <rm-drop-zone
      [config]="{ multiple: true, accept: 'image/*,.pdf', maxSize: maxSize }"
      [(files)]="files"
      (fileDropped)="onFileDropped($event)"
    >
      <p>Drop images or PDFs, up to 10 MB each</p>
    </rm-drop-zone>

    <rm-file-preview [files]="files()" (filesChange)="files.set($event)" />

    @if (rejected().length) {
      <ul class="rejected">
        @for (item of rejected(); track item.name) {
          <li>{{ item.name }} — {{ item.reason }}</li>
        }
      </ul>
    }

    @if (files().length) {
      <p class="meta">{{ files().length }} file(s) · {{ totalMb() }} MB total</p>

      <div class="bar" role="progressbar" [attr.aria-valuenow]="percent()">
        <div class="bar__fill" [style.width.%]="percent()"></div>
      </div>

      <ul class="status">
        @for (file of files(); track key(file)) {
          <li>
            <span class="dot dot--{{ statusFor(file) }}"></span>
            {{ file.name }} — {{ statusFor(file) }}
          </li>
        }
      </ul>
    }

    <button type="button" [disabled]="!canUpload()" (click)="uploadAll()">
      {{ uploading() ? 'Uploading…' : 'Upload' }}
    </button>
  `,
  styles: `
    .rejected { color: #ef4444; padding-left: 18px; margin-top: 12px; }
    .meta { margin-top: 12px; color: #374151; }
    .bar { height: 8px; border-radius: 4px; background: #e5e7eb; overflow: hidden; margin-top: 8px; }
    .bar__fill { height: 100%; background: #2563eb; transition: width 0.2s; }
    .status { list-style: none; padding: 0; margin-top: 12px; }
    .status li { display: flex; align-items: center; gap: 8px; padding: 4px 0; font-size: 0.875rem; }
    .dot { width: 8px; height: 8px; border-radius: 50%; background: #9ca3af; }
    .dot--uploading { background: #2563eb; }
    .dot--done { background: #16a34a; }
    .dot--error { background: #ef4444; }
    button { margin-top: 12px; }
  `,
})
export class FullUploadComponent {
  readonly maxSize = MAX_SIZE;

  readonly files = signal<File[]>([]);
  readonly rejected = signal<{ name: string; reason: string }[]>([]);
  readonly statuses = signal<Record<string, Status>>({});
  readonly uploading = signal(false);

  readonly totalMb = computed(() =>
    (this.files().reduce((sum, file) => sum + file.size, 0) / MB).toFixed(1),
  );

  readonly percent = computed(() => {
    const files = this.files();
    if (!files.length) return 0;
    const finished = files.filter((file) => {
      const status = this.statuses()[this.key(file)];
      return status === 'done' || status === 'error';
    }).length;
    return Math.round((finished / files.length) * 100);
  });

  readonly canUpload = computed(() => !this.uploading() && this.files().length > 0);

  key(file: File): string {
    return `${file.name}:${file.size}`;
  }

  statusFor(file: File): Status {
    return this.statuses()[this.key(file)] ?? 'queued';
  }

  onFileDropped(event: FileDropEvent): void {
    this.rejected.set(
      [...event.rejectionReasons.entries()].map(([name, reason]) => ({ name, reason })),
    );
  }

  async uploadAll(): Promise<void> {
    if (!this.canUpload()) return;

    this.uploading.set(true);
    this.statuses.set({});

    const queue = [...this.files()];
    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => {
      for (let file = queue.shift(); file; file = queue.shift()) {
        this.setStatus(file, 'uploading');
        try {
          await this.send(file);
          this.setStatus(file, 'done');
        } catch (error) {
          console.error('Upload failed', file.name, error);
          this.setStatus(file, 'error');
        }
      }
    });

    await Promise.all(workers);
    this.uploading.set(false);
  }

  private setStatus(file: File, status: Status): void {
    this.statuses.update((current) => ({ ...current, [this.key(file)]: status }));
  }

  private async send(file: File): Promise<void> {
    const body = new FormData();
    body.append('file', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      throw new Error(`Upload failed with ${response.status}`);
    }
  }
}
```

## How it works

**Validation stays client-side and shallow.** The drop zone checks type and size. Deeper checks (dimensions, virus scanning, database uniqueness) belong on the server.

**Status is keyed by `name:size`, not by index.** The preview lets the user remove files, which shifts indices. A stable key keeps each row's status attached to the right file.

**Uploads run with a worker pool, not `Promise.all`.** Three concurrent requests keep the connection pool busy without saturating it. Starting every request at once makes each one slower and can trip server rate limits.

**`uploading` gates the button**, so a double click cannot start two batches.

**`percent` counts terminal states.** A failed upload counts as finished, because otherwise the bar would never reach 100% and the user would think the upload is stuck.

## Connect your API

- Replace `send()` with your own service or `HttpClient` call.
- Send `FormData` for multipart uploads, or metadata plus a presigned URL for direct-to-storage flows.
- Return per-file identifiers from the API and keep them in a parallel signal if you need to reference the uploaded files later.
- Revoke any `URL.createObjectURL` previews when a file is removed.

## Related reading

- [05 — Drop Event Lifecycle](./05-drop-event-lifecycle.md)
- [16 — Error Handling and Recovery](./16-error-handling-and-recovery.md)
- [Best Practices](../docs/best-practices.md)
