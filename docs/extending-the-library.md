# Extending the library

The components are standalone and signal-based, so most customisation is a small wrapper rather than a fork. These patterns cover the requests that come up most often: labelled fields, client-side preflight checks, custom data sources and grouped options.

## Wrap, don't fork

A wrapper gives you a stable place to add app-specific behaviour while the library keeps managing the interaction:

```typescript
import { Component, computed, input, model, output } from '@angular/core';
import {
  DropdownComponent,
  type DropdownConfig,
  type DropdownOption,
} from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-team-picker',
  imports: [DropdownComponent],
  template: `
    <span class="field-label">{{ label() }}</span>
    <rm-dropdown
      [options]="options()"
      [config]="mergedConfig()"
      [(value)]="value"
      (selectionChange)="selectionChange.emit($event)"
    />
  `,
})
export class TeamPickerComponent {
  readonly label = input('Team');
  readonly options = input<DropdownOption[]>([]);
  readonly config = input<DropdownConfig>({});

  readonly value = model<string | null>(null);
  readonly selectionChange = output<any>();

  readonly mergedConfig = computed<DropdownConfig>(() => ({
    placeholder: 'Select a team',
    searchable: true,
    showClearButton: true,
    ...this.config(),
  }));
}
```

The `model()` on `value` keeps `[(value)]` working through the wrapper. The `computed()` keeps the merged config stable instead of rebuilding it on every change-detection pass.

## Add client-side preflight validation

`FileValidationService` is injectable and signal-backed, so you can apply the same rules to files that arrive outside `<rm-drop-zone>` — a custom uploader, a paste handler or a drag path in another component:

```typescript
import { Injectable, inject } from '@angular/core';
import { FileValidationService } from '@codewithrajat/rm-ng-dropdown';

interface RejectedFile {
  file: File;
  reason: string;
}

@Injectable({ providedIn: 'root' })
export class PreflightValidationService {
  private readonly validator = inject(FileValidationService);

  constructor() {
    this.validator.setOptions({ accept: 'image/*,.pdf', maxSize: 5 * 1024 * 1024 });
  }

  check(files: File[]): { valid: File[]; rejected: RejectedFile[] } {
    const valid: File[] = [];
    const rejected: RejectedFile[] = [];

    for (const file of files) {
      const result = this.validator.validateFile(file);

      if (result.isValid) {
        valid.push(file);
      } else {
        rejected.push({ file, reason: result.reason ?? 'Invalid file' });
      }
    }

    return { valid, rejected };
  }
}
```

Use it before handing files to your uploader:

```typescript
const { valid, rejected } = this.preflight.check(filesFromPaste);
this.files.set(valid);
this.pasteErrors.set(rejected);
```

The service keeps its own options. If you also use `<rm-drop-zone>`, keep both configurations in sync.

Do not re-validate `FileDropEvent.files` with the same rules: those files already passed the drop zone. If you need custom messaging for drop-zone rejections, read `event.rejectedFiles` and `event.rejectionReasons` instead.

## Build a custom data source

`dataSourceMode: 'async'` covers HTTP pagination. When your data comes from a signal, a store or a WebSocket, adapt it to the `LoadOptionsFunction` shape:

```typescript
import type { LoadOptionsFunction } from '@codewithrajat/rm-ng-dropdown';

readonly loadFromStore: LoadOptionsFunction<number> = async (page, term) => {
  const filtered = this.store.search(term);
  const pageSize = 25;
  const start = page * pageSize;
  const slice = filtered.slice(start, start + pageSize);

  return {
    options: slice.map((item) => ({ value: item.id, label: item.name })),
    hasMore: start + pageSize < filtered.length,
    totalCount: filtered.length,
  };
};
```

The contract is intentionally minimal: a page index in, an `OptionsResponse` out. Anything that can honour it works, including IndexedDB, a cached HTTP layer or a local search index.

## Add grouped rendering

`DropdownOption.group` is available as metadata but is not rendered as group headers. Two ways to ship grouping today:

**1. Sort and decorate.** Add disabled header options before each group:

```typescript
const grouped: DropdownOption[] = [];

for (const [group, items] of Object.entries(byGroup)) {
  grouped.push({ value: `__header__${group}`, label: group, disabled: true });
  grouped.push(...items);
}
```

**2. Wrap the template.** Copy the dropdown's option row into your own component if you need a true grouped layout, and keep the public surface (`options`, `config`, `value`, `selectionChange`) identical. This is a fork-sized change; prefer the decoration approach unless the visual design requires real group headers.

## Change the close-on-select behaviour

Multi-select supports consecutive picks without a wrapper:

```typescript
readonly config: DropdownConfig = {
  multiSelect: true,
  closeOnSelect: false,
};
```

Single-select always closes after a pick. If you need a different interaction, wrap the component and call the public `openDropdown()` and `closeDropdown()` methods from your own event handler.

## Add your own directives

`FileSizeDirective` is a good template for a small presentation directive: take an `input()`, read it inside an `effect()`, and write to the host element.

```typescript
import { Directive, ElementRef, effect, inject, input } from '@angular/core';

@Directive({ selector: '[appFileCount]' })
export class FileCountDirective {
  readonly appFileCount = input<File[]>([]);

  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    effect(() => {
      this.element.nativeElement.textContent = `${this.appFileCount().length} file(s)`;
    });
  }
}
```

## When to fork

Consider a fork only when you need to change the template structure itself: real group headers, a custom option layout, or a different chip design. Everything else — extra validation, custom data sources, labels, closing behaviour and theming — can be layered on top.

If you do fork, keep the component's public inputs and outputs identical so existing bindings keep compiling. See [Architecture](./architecture.md) for the internal data flow and [Contributing](./contributing.md) if you want to upstream the change.
