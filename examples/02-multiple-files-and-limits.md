# 02 — Multiple Files and Limits

Turn on multi-file selection, cap the size of each file, and show a running total.

## Component

```typescript
import { Component, computed, signal } from '@angular/core';
import { RmNgDropdown, type FileDropEvent } from '@codewithrajat/rm-ng-dropdown';

const MB = 1024 * 1024;

@Component({
  selector: 'app-multi-drop',
  imports: [RmNgDropdown],
  template: `
    <rm-drop-zone
      [config]="dropConfig"
      [(files)]="files"
      (fileDropped)="onFileDropped($event)"
    >
      <p>Drop up to any number of files, 5 MB each</p>
    </rm-drop-zone>

    @if (files().length) {
      <ul>
        @for (file of files(); track file.name + file.size) {
          <li>{{ file.name }} — {{ toMb(file.size) }} MB</li>
        }
      </ul>
      <p>{{ files().length }} file(s), {{ totalMb() }} MB total</p>
    }

    @if (lastRejection(); as message) {
      <p class="error">{{ message }}</p>
    }
  `,
  styles: `
    ul { margin-top: 12px; padding-left: 18px; }
    .error { color: #ef4444; margin-top: 8px; }
  `,
})
export class MultiDropComponent {
  readonly files = signal<File[]>([]);
  readonly lastRejection = signal<string | null>(null);
  readonly dropConfig = { multiple: true, maxSize: 5 * MB };

  readonly totalMb = computed(() =>
    (this.files().reduce((sum, file) => sum + file.size, 0) / MB).toFixed(1),
  );

  toMb(bytes: number): string {
    return (bytes / MB).toFixed(1);
  }

  onFileDropped(event: FileDropEvent): void {
    this.lastRejection.set(
      event.hasRejected
        ? [...event.rejectionReasons.entries()]
            .map(([name, reason]) => `${name}: ${reason}`)
            .join(', ')
        : null,
    );
  }
}
```

## How it works

`multiple: true` makes the drop zone **append** accepted files to the current selection. With `multiple: false` the component takes the first accepted file and discards the rest.

`file.size` is in bytes, so dividing by `MB` gives the value users expect. `dropConfig` is a class field, so the object reference stays stable and the same 5 MB value drives both validation and the copy in the template.

`track file.name + file.size` keeps the list stable. Note that this key collapses two different files with the same name and size, which mirrors what the model itself now contains — the drop zone does not de-duplicate.

## Make it yours

- Rejection reasons are reported per file name. If two rejected files share a name, the second overwrites the first in `rejectionReasons`.
- To de-duplicate repeated drops, merge on `name + size + lastModified`. See [Best Practices](../docs/best-practices.md).
- `maxSize` is per file, not a total budget. Enforce a total separately if you need one.

Next: [File Type Validation](./03-file-type-validation.md)
