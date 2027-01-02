# 03 — File Type Validation

Restrict what users can drop using MIME types, wildcard MIME types and file extensions, then report precisely what was rejected.

## Component

```typescript
import { Component, signal } from '@angular/core';
import { RmNgDropdown, type FileDropEvent } from '@codewithrajat/rm-ng-dropdown';

interface Rejection {
  name: string;
  reason: string;
}

@Component({
  selector: 'app-typed-drop',
  imports: [RmNgDropdown],
  template: `
    <rm-drop-zone
      [config]="{
        accept: 'image/*,application/pdf,.docx,.xlsx',
        maxSize: 10 * 1024 * 1024,
        multiple: true
      }"
      [(files)]="files"
      (fileDropped)="onFileDropped($event)"
    >
      <p>Images, PDF, Word or Excel — up to 10 MB each</p>
    </rm-drop-zone>

    @if (files().length) {
      <p class="ok">{{ files().length }} accepted</p>
    }

    @if (rejections().length) {
      <ul class="rejections">
        @for (item of rejections(); track item.name) {
          <li><strong>{{ item.name }}</strong> — {{ item.reason }}</li>
        }
      </ul>
    }
  `,
  styles: `
    .ok { color: #16a34a; margin-top: 12px; }
    .rejections { margin-top: 8px; padding-left: 18px; color: #ef4444; }
  `,
})
export class TypedDropComponent {
  readonly files = signal<File[]>([]);
  readonly rejections = signal<Rejection[]>([]);

  onFileDropped(event: FileDropEvent): void {
    this.rejections.set(
      [...event.rejectionReasons.entries()].map(([name, reason]) => ({ name, reason })),
    );
  }
}
```

## How `accept` is interpreted

| Entry             | Matches                                                 |
| ----------------- | ------------------------------------------------------- |
| `image/*`         | Any file whose MIME type starts with `image/`.          |
| `application/pdf` | A file whose MIME type is exactly `application/pdf`.    |
| `.docx`           | A file whose name ends with `.docx` (case-insensitive). |

An entry is treated as a wildcard when it ends with `/*`, as a MIME type when it contains a `/`, and as an extension otherwise. A file is accepted if **any** entry matches.

## How it works

Extensions are included alongside MIME types on purpose. Some browsers report an empty or generic `file.type` for less common formats, and a file whose `type` is unknown can never satisfy `image/*`. The extension entries give those files a second chance.

`rejectionReasons` is a `Map`, so it is converted to an array before rendering — iterating a `Map` directly in a template is awkward, and the array gives the `@for` a stable shape.

## Make it yours

- A common mistake is writing `'pdf'` without the dot. The matcher uses `endsWith`, so `'pdf'` would match `readmepdf` but not `contract.pdf`.
- Extension matching is on the whole name, not just the final segment, but `.pdf` cannot appear anywhere except at the end for valid names.
- Client-side validation is a convenience. Repeat the check on the server.

Next: [File Preview List](./04-file-preview-list.md)
