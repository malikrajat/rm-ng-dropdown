# 05 — Drop Event Lifecycle

The complete synchronous path a file takes from a drop (or a browse click) to the updated model and the `fileDropped` emission. This is the basic sync lifecycle, and it is worth understanding before you add async work of your own.

## The sequence

```
User drags a file
  -> dragover        -> preventDefault(), stopPropagation(), isDragging = true
  -> dragleave/drop  -> isDragging = false

drop (or change on the hidden file input)
  -> files collected into an array
  -> processFiles(files)
       for each file:
         accept check  -> reject "File type not accepted"
         maxSize check -> reject "File size exceeds <formatted limit>"
         otherwise     -> valid
       multiple true  -> files.update(current => [...current, ...valid])
       multiple false -> files.set([valid[0]])   // only if there is a valid file
  -> fileDropped.emit({ files: valid, hasRejected, rejectedFiles, rejectionReasons })
```

Everything above is synchronous. By the time your `(fileDropped)` handler runs, the model has already been updated.

## Instrumented example

```typescript
import { Component, signal } from '@angular/core';
import { RmNgDropdown, type FileDropEvent } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-drop-lifecycle',
  imports: [RmNgDropdown],
  template: `
    <rm-drop-zone
      [config]="{ accept: 'image/*', maxSize: 2 * 1024 * 1024, multiple: true }"
      [(files)]="files"
      (fileDropped)="onFileDropped($event)"
    >
      <p>Drop images up to 2 MB</p>
    </rm-drop-zone>

    <ol class="log">
      @for (line of log(); track $index) {
        <li>{{ line }}</li>
      }
    </ol>
  `,
  styles: `
    .log { margin-top: 12px; font-family: ui-monospace, monospace; font-size: 0.8125rem; }
  `,
})
export class DropLifecycleComponent {
  readonly files = signal<File[]>([]);
  readonly log = signal<string[]>([]);

  onFileDropped(event: FileDropEvent): void {
    this.log.update((lines) => [
      ...lines,
      `accepted=${event.files.map((f) => f.name).join('|') || 'none'}`,
      `model size after emit=${this.files().length}`,
      event.hasRejected
        ? `rejected=${[...event.rejectionReasons.entries()].map(([n, r]) => `${n}: ${r}`).join('; ')}`
        : 'rejected=none',
    ]);
  }
}
```

The line `model size after emit` is the point of the example: it proves the model is written before the event fires, so a handler can safely read `files()` and see the new selection.

## Multiple vs single

Drop `a.png`, then `b.png` with `multiple: false` and the log shows one file. Change to `multiple: true` and the second drop appends, giving two. This is the single most common source of confusion, and instrumenting the lifecycle makes it obvious.

## Where to hook async work

Because the model is already updated when you receive the event, async work (uploading, generating previews, computing checksums) should start in the handler and report progress separately. Do not delay the model update waiting for a network call — the drop zone will already have stored the files.

See [18 — Full Upload Flow](./18-full-upload-flow.md) for that pattern end to end.

Next: [Basic Dropdown](./06-basic-dropdown.md)
