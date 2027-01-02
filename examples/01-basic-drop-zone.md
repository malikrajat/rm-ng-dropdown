# 01 — Basic Drop Zone

The smallest useful file drop component: one drop zone, one signal-backed model, and a readout of what was selected.

## Component

```typescript
import { Component, computed, signal } from '@angular/core';
import { RmNgDropdown, type FileDropEvent } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-basic-drop',
  imports: [RmNgDropdown],
  template: `
    <rm-drop-zone [(files)]="files" (fileDropped)="onFileDropped($event)">
      <div class="dz-content">
        <p class="dz-title">Drag files here</p>
        <p class="dz-hint">or click to browse</p>
      </div>
    </rm-drop-zone>

    <p class="status">{{ summary() }}</p>
  `,
  styles: `
    .dz-content { text-align: center; }
    .dz-title { margin: 0; font-weight: 600; }
    .dz-hint { margin: 4px 0 0; color: #6b7280; font-size: 0.875rem; }
    .status { margin-top: 12px; color: #374151; }
  `,
})
export class BasicDropComponent {
  readonly files = signal<File[]>([]);

  readonly summary = computed(() => {
    const count = this.files().length;
    if (count === 0) return 'No files selected yet.';
    return `${count} file(s): ${this.files()
      .map((f) => f.name)
      .join(', ')}`;
  });

  onFileDropped(event: FileDropEvent): void {
    console.log('Accepted:', event.files);
  }
}
```

## How it works

`[(files)]` is a `model()` on `RmNgDropdown`, so it is a genuine two-way binding. The component can also write to `files` itself — for example to clear the selection — and the drop zone reflects the change immediately.

`fileDropped` is used only for notification here. The model is the source of truth, so the handler does not mutate `files`.

`summary` is a `computed()` over the signal, which is what keeps the component zone-less: no manual change detection, no subscriptions.

## Make it yours

- Without `[(files)]` the component still validates and emits, but there is nowhere for the selection to live.
- With no `config`, every file type is accepted, there is no size limit, and `multiple` is `false`.
- Content placed between the tags is projected with `<ng-content>`, so you control the appearance of the drop area.

Next: [Multiple Files and Limits](./02-multiple-files-and-limits.md)
