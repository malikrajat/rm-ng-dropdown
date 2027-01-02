# 04 — File Preview List

Combine the drop zone with `<rm-file-preview>` to show selected files, remove a single entry, or clear everything.

## Component

```typescript
import { Component, signal } from '@angular/core';
import { FilePreviewComponent, RmNgDropdown } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-upload-with-preview',
  imports: [RmNgDropdown, FilePreviewComponent],
  template: `
    <rm-drop-zone [config]="{ multiple: true }" [(files)]="files">
      <p>Drop files here, or click to browse</p>
    </rm-drop-zone>

    <rm-file-preview [files]="files()" (filesChange)="files.set($event)" />

    @if (!files().length) {
      <p class="empty">Nothing selected yet.</p>
    }
  `,
  styles: `
    .empty { margin-top: 12px; color: #6b7280; font-size: 0.875rem; }
  `,
})
export class UploadWithPreviewComponent {
  readonly files = signal<File[]>([]);
}
```

## How it works

`<rm-file-preview>` takes `files` as a one-way input and emits `filesChange` with the new array. It never mutates its input, so the parent stays the owner of the state. Binding `(filesChange)="files.set($event)"` closes the loop.

The preview renders nothing at all when the list is empty (its root is guarded by
`@if (files().length > 0)`), which is why the example adds its own empty state rather than relying on
the component.

The card already shows a file count, per-file sizes (through `[rmFileSize]`) and a colour-coded extension badge. The badge colour is derived from the MIME type: `image/` gives the `image` modifier, `application/pdf` gives `pdf`, and anything containing `word` or `document` gives `doc`.

## Make it yours

- `removeFile(index)` and `clearFiles()` are public on the component if you need to trigger them from your own controls.
- The list is capped at 300 px of scroll height by the component's styles.
- If you want thumbnails instead of extension badges, create your own list and use `URL.createObjectURL`. Remember to revoke each URL when the file is removed.

Next: [Drop Event Lifecycle](./05-drop-event-lifecycle.md)
