# 15 - Signals and State Management

The library exposes `model()` inputs, so your state can stay in signals end to end. This example builds a small support-ticket form with derived totals, a file-count limit and a clean reset.

## Component

```typescript
import { Component, computed, signal } from '@angular/core';
import {
  DropdownComponent,
  FilePreviewComponent,
  RmNgDropdown,
  type DropdownOption,
} from '@codewithrajat/rm-ng-dropdown';

const MB = 1024 * 1024;
const MAX_FILES = 5;

@Component({
  selector: 'app-ticket-form',
  imports: [DropdownComponent, RmNgDropdown, FilePreviewComponent],
  template: `
    <rm-dropdown
      [options]="priorities"
      [config]="{ placeholder: 'Priority', searchable: false }"
      [(value)]="priority"
    />

    <rm-drop-zone
      [config]="dropConfig"
      [(files)]="attachments"
      (fileDropped)="onFileDropped()"
    >
      <p>Attach up to {{ maxFiles }} files (5 MB each)</p>
    </rm-drop-zone>

    <rm-file-preview [files]="attachments()" (filesChange)="onFilesChange($event)" />

    @if (limitHit()) {
      <p class="warn">Only {{ maxFiles }} attachments are kept. Remove one to continue.</p>
    }

    <p class="summary">
      Priority: {{ priority() ?? 'none' }} ·
      {{ attachments().length }} file(s) ·
      {{ totalMb() }} MB
    </p>

    <button type="button" [disabled]="!canSubmit()" (click)="submit()">Create ticket</button>
    <button type="button" (click)="reset()">Reset</button>
  `,
  styles: `
    .warn { color: #b45309; margin-top: 12px; }
    .summary { margin-top: 12px; color: #374151; }
    button { margin-top: 12px; }
    button + button { margin-left: 8px; }
  `,
})
export class TicketFormComponent {
  readonly priorities: DropdownOption[] = [
    { value: 'low', label: 'Low' },
    { value: 'normal', label: 'Normal' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' },
  ];

  readonly maxFiles = MAX_FILES;
  readonly dropConfig = { multiple: true, maxSize: 5 * MB };

  readonly priority = signal<string | null>(null);
  readonly attachments = signal<File[]>([]);
  readonly limitHit = signal(false);

  readonly totalMb = computed(() =>
    (this.attachments().reduce((sum, file) => sum + file.size, 0) / MB).toFixed(1),
  );

  readonly canSubmit = computed(() => this.priority() !== null && this.attachments().length > 0);

  onFileDropped(): void {
    if (this.attachments().length > MAX_FILES) {
      this.attachments.set(this.attachments().slice(0, MAX_FILES));
      this.limitHit.set(true);
    } else {
      this.limitHit.set(false);
    }
  }

  onFilesChange(files: File[]): void {
    this.attachments.set(files);

    if (files.length <= MAX_FILES) {
      this.limitHit.set(false);
    }
  }

  submit(): void {
    const payload = {
      priority: this.priority(),
      files: this.attachments().map((file) => file.name),
    };

    console.log('Submitting', payload);
  }

  reset(): void {
    this.priority.set(null);
    this.attachments.set([]);
    this.limitHit.set(false);
  }
}
```

## How it works

Every piece of state is a signal, and everything the template needs to _decide_ something is a `computed()`. That is the whole trick to a zone-less component: the template reads signals and never has to be told to re-check.

`[(files)]` and `[(value)]` are `model()` inputs, so the child components write into the parent's signals directly. There is no `EventEmitter` plumbing to maintain.

`canSubmit` encodes the business rule in one place. The template reads it for the button state, and `submit()` can read it again for safety.

## Enforcing a maximum file count

The drop zone has no file-count limit, only an optional per-file size limit. The demo enforces the count in `(fileDropped)`:

- `fileDropped` fires after the model update, so `attachments()` already contains the full batch.
- Trimming the signal is safe; the preview updates from the same model.
- `limitHit` explains why files disappeared instead of silently cutting the list.

If you would rather reject an entire batch that exceeds the limit, compare the incoming count before appending and show a message. Either way, keep the rule in one method so the preview and the submit action agree.

## Why this stays reactive

- `totalMb()` and `canSubmit()` are `computed()`, so they update when the priority or attachments change.
- `attachments` is written by the drop zone, the preview's remove/clear actions, and `reset()` — one model, three entry points.
- No manual change detection is needed in a zone-less application because every read is a signal read.

Next: [Error Handling and Recovery](./16-error-handling-and-recovery.md)
