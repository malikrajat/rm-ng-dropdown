# 10 — Icons and Custom Options

Attach images to options, disable individual rows, and use object values safely.

## Component

```typescript
import { Component, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-tech-picker',
  imports: [DropdownComponent],
  template: `
    <rm-dropdown
      [options]="tech"
      [config]="{ placeholder: 'Select a technology', searchable: true, maxHeight: 260 }"
      [(value)]="selected"
    />

    <p>Selected: {{ selected() ?? 'none' }}</p>
  `,
  styles: `
    p { margin-top: 12px; color: #374151; }
    /* The icon box is 16x16, so keep artwork square */
  `,
})
export class TechPickerComponent {
  readonly tech: DropdownOption[] = [
    { value: 'angular', label: 'Angular', icon: '/assets/icons/angular.svg' },
    { value: 'typescript', label: 'TypeScript', icon: '/assets/icons/typescript.svg' },
    { value: 'rxjs', label: 'RxJS', icon: '/assets/icons/rxjs.svg' },
    { value: 'never', label: 'Legacy (unavailable)', disabled: true },
  ];

  readonly selected = signal<string | null>(null);
}
```

## Icons

An option's `icon` is rendered as `<img [src]="option.icon">` inside a 16 px box, before the label. Two things follow:

- Use square SVG or PNG artwork sized for a 16 px box. Larger raster images are scaled down by `max-width`/`max-height` and will look soft.
- The image is rendered with an empty `alt` and `aria-hidden="true"`, so it is decorative. Do not rely on the icon to convey meaning; put that meaning in the label.

## Disabled options

`disabled: true` dims the row, sets `aria-disabled`, and makes `selectOption` return early. The row still appears in search results, which keeps the reason for its absence discoverable.

## Object values

`DropdownOption.value` is typed `any`. Primitive values are compared with `===`; objects and arrays fall back to a `JSON.stringify` comparison. That makes object values work but order-sensitive — two objects with the same keys in a different order are treated as different.

```typescript
// Safe: stable primitive identifier
readonly users: DropdownOption[] = this.userList.map(u => ({
  value: u.id,
  label: u.name,
  icon: u.avatarUrl,
}));
```

If you must use an object, construct it once and reuse the same reference so identity holds:

```typescript
const selectedRef = { id: 7, name: 'Ada' };
options = [{ value: selectedRef, label: 'Ada' }];
value = signal<unknown>(selectedRef); // === match, no stringify needed
```

## Searching by label only

Client-side search matches `option.label`. Icons and values are ignored, so a user cannot find "Angular" by typing `ng`. If that matters, either put the synonym in the label or move to a server-side search with `dataSourceMode: 'async'`.

Next: [Static Data Source](./11-static-data-source.md)
