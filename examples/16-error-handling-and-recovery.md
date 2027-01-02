# 16 — Error Handling and Recovery

Everything that can fail in a file-upload flow, and where to intercept it. This is the failure-handling companion to the [drop event lifecycle](./05-drop-event-lifecycle.md).

## The failure surfaces

| Surface                | What fails                         | Where to handle it                                          |
| ---------------------- | ---------------------------------- | ----------------------------------------------------------- |
| Client-side validation | Type or size not accepted          | `(fileDropped)` — `hasRejected`, `rejectionReasons`.        |
| Network upload         | Timeout, 4xx, 5xx                  | Your upload service.                                        |
| Async option loading   | API error or missing `loadOptions` | `loadOptions` promise, or the component's built-in message. |
| Partial success        | Some files upload, others do not   | Your batching logic.                                        |
| Cancellation           | The user leaves or aborts          | `AbortController` in your upload service.                   |

## Component

```typescript
import { Component, signal } from '@angular/core';
import { RmNgDropdown, type FileDropEvent } from '@codewithrajat/rm-ng-dropdown';

type UploadState = 'idle' | 'uploading' | 'partial' | 'done' | 'failed';

interface Failure {
  name: string;
  reason: string;
}

@Component({
  selector: 'app-resilient-upload',
  imports: [RmNgDropdown],
  template: `
    <rm-drop-zone
      [config]="{ multiple: true, maxSize: 10 * 1024 * 1024, accept: 'image/*,.pdf' }"
      [(files)]="files"
      (fileDropped)="onFileDropped($event)"
    >
      <p>Drop images or PDFs up to 10 MB</p>
    </rm-drop-zone>

    @if (rejected().length) {
      <ul class="list rejected">
        @for (item of rejected(); track item.name) {
          <li>{{ item.name }} — {{ item.reason }}</li>
        }
      </ul>
    }

    @if (failed().length) {
      <div class="panel">
        <p>{{ failed().length }} file(s) failed to upload.</p>
        <ul class="list">
          @for (item of failed(); track item.name) {
            <li>{{ item.name }} — {{ item.reason }}</li>
          }
        </ul>
        <button type="button" (click)="retryFailed()">Retry failed uploads</button>
      </div>
    }

    <button type="button" [disabled]="state() === 'uploading'" (click)="upload()">
      {{ state() === 'uploading' ? 'Uploading…' : 'Upload ' + files().length + ' file(s)' }}
    </button>

    @if (state() === 'done') {
      <p class="ok">All files uploaded.</p>
    }
  `,
  styles: `
    .list { padding-left: 18px; }
    .rejected { color: #ef4444; margin-top: 12px; }
    .panel { margin-top: 16px; padding: 12px; border: 1px solid #fca5a5; border-radius: 8px; }
    .ok { color: #16a34a; margin-top: 12px; }
    button { margin-top: 12px; }
  `,
})
export class ResilientUploadComponent {
  readonly files = signal<File[]>([]);
  readonly rejected = signal<Failure[]>([]);
  readonly failed = signal<Failure[]>([]);
  readonly state = signal<UploadState>('idle');

  onFileDropped(event: FileDropEvent): void {
    this.rejected.set(
      [...event.rejectionReasons.entries()].map(([name, reason]) => ({ name, reason })),
    );
  }

  async upload(): Promise<void> {
    this.state.set('uploading');
    this.failed.set([]);

    const batch = this.files();
    const results = await Promise.allSettled(batch.map((file) => this.send(file)));

    const failures: Failure[] = [];
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        failures.push({ name: batch[index]!.name, reason: String(result.reason) });
      }
    });

    this.failed.set(failures);
    this.state.set(failures.length === 0 ? 'done' : 'partial');
  }

  retryFailed(): void {
    const failedNames = new Set(this.failed().map((item) => item.name));
    this.files.set(this.files().filter((file) => failedNames.has(file.name)));
    void this.upload();
  }

  private async send(file: File): Promise<void> {
    const body = new FormData();
    body.append('file', file);

    const response = await fetch('/api/upload', { method: 'POST', body });
    if (!response.ok) {
      throw new Error(`${response.status} ${response.statusText}`);
    }
  }
}
```

## How it works

`Promise.allSettled` is the key call. `Promise.all` rejects on the first failure and discards the results of the uploads that did succeed, which makes "retry the failures" impossible without re-uploading everything. `allSettled` gives you a per-file outcome.

Rejections and upload failures are kept in separate signals because they are different problems with different remedies. A rejected file never reached the network; a failed upload is worth retrying.

`state` drives the button, so the user cannot start a second upload while one is in flight.

## Adding a timeout and cancellation

`fetch` has no built-in timeout. Combine `AbortController` with a timer, and keep the controller so the user can cancel:

```typescript
// Class field that tracks in-flight requests.
private readonly controllers = new Set<AbortController>();

private async send(file: File): Promise<void> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30_000);
  this.controllers.add(controller);

  try {
    const body = new FormData();
    body.append('file', file);
    const response = await fetch('/api/upload', {
      method: 'POST',
      body,
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`${response.status}`);
  } finally {
    clearTimeout(timeoutId);
    this.controllers.delete(controller);
  }
}

cancelAll(): void {
  this.controllers.forEach((controller) => controller.abort());
  this.controllers.clear();
}
```

## Handling async option-loading failures

`DropdownComponent` catches rejections from `loadOptions` and renders its own message. To take control of the message and the retry, catch inside `loadOptions` and resolve a response:

```typescript
readonly loadOptions = async (page: number, term: string): Promise<OptionsResponse> => {
  try {
    return await this.api.list({ page, term });
  } catch {
    this.errorMessage.set('Could not reach the directory service.');
    return { options: [], hasMore: false };
  }
};
```

Because a resolved empty page hides the error inside the menu, pair it with a visible message in your own template.

## Production checklist

- Report client-side rejections immediately; they are the user's fastest feedback.
- Upload with `allSettled` so partial success is representable.
- Give each request a timeout.
- Offer retry for transient failures and never retry 4xx blindly.
- Keep the model until the upload succeeds, so nothing is lost on failure.

Next: [Styling and Theming](./17-styling-and-theming.md)
