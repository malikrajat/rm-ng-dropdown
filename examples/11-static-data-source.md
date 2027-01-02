# 11 — Static Data Source

The default mode. All options are already in memory, search filters them client-side, and no pagination is involved.

## Component

```typescript
import { Component, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-static-dropdown',
  imports: [DropdownComponent],
  template: `
    <rm-dropdown
      [options]="cities"
      [config]="{
        placeholder: 'Select a city',
        searchable: true,
        showClearButton: true,
        maxHeight: 280,
        dataSourceMode: 'static'
      }"
      [(value)]="city"
    />

    <p>{{ cities.length }} cities available · selected: {{ city() ?? 'none' }}</p>
  `,
  styles: `
    p { margin-top: 12px; color: #374151; }
  `,
})
export class StaticDropdownComponent {
  readonly cities: DropdownOption[] = [
    { value: 'mumbai', label: 'Mumbai' },
    { value: 'delhi', label: 'Delhi' },
    { value: 'bengaluru', label: 'Bengaluru' },
    { value: 'hyderabad', label: 'Hyderabad' },
    { value: 'chennai', label: 'Chennai' },
    { value: 'kolkata', label: 'Kolkata' },
    { value: 'pune', label: 'Pune' },
    { value: 'ahmedabad', label: 'Ahmedabad' },
  ];

  readonly city = signal<string | null>(null);
}
```

## How it works

`dataSourceMode: 'static'` is the default, so the line is shown only to make the choice explicit. In this mode the menu renders `filteredOptions()`, which is `options` narrowed by the search term (a case-insensitive `includes` on `label`).

The options array is a `readonly` class field, not a getter. `filteredOptions` is a `computed`, so it recomputes whenever the `options` reference changes — rebuild the array on every change-detection pass and you lose that optimisation.

## When static is the right choice

- The list is small (up to a few hundred rows) and fully loaded with the page.
- The values are unlikely to change while the user is looking at the form.
- You want search to feel instantaneous with no network round trips.

## When to move on

| Symptom                                                         | Move to                                                                               |
| --------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| The list is over a few hundred rows and rendering feels heavy.  | [Virtual scroll](./14-virtual-scroll.md)                                              |
| The menu takes a visible moment to open.                        | [Virtual scroll](./14-virtual-scroll.md) or [load more](./12-load-more-pagination.md) |
| The dataset is too large or too dynamic to ship to the browser. | [Async data source](./13-async-data-source.md)                                        |

Next: [Load More Pagination](./12-load-more-pagination.md)
