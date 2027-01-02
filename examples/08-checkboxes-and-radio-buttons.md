# 08 — Checkboxes and Radio Buttons

Render explicit selection controls inside the list. In single-select mode, `showCheckboxes` renders a radio button; in multi-select mode, checkboxes are always shown.

## Component

```typescript
import { Component, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-fruit-picker',
  imports: [DropdownComponent],
  template: `
    <section>
      <h3>Single select (radio)</h3>
      <rm-dropdown
        [options]="fruits"
        [config]="{ placeholder: 'Pick one fruit', searchable: true, showCheckboxes: true }"
        [(value)]="favourite"
      />
      <p>Favourite: {{ favourite() ?? 'none' }}</p>
    </section>

    <section>
      <h3>Multi select (checkboxes)</h3>
      <rm-dropdown
        [options]="fruits"
        [config]="{ placeholder: 'Pick fruits', multiSelect: true, searchable: true, showClearButton: true }"
        [(value)]="basket"
      />
      <p>In basket: {{ basket().length }}</p>
    </section>
  `,
  styles: `
    section + section { margin-top: 28px; }
    h3 { margin: 0 0 8px; font-size: 1rem; }
    p { margin-top: 10px; color: #374151; }
  `,
})
export class FruitPickerComponent {
  readonly fruits: DropdownOption[] = [
    { value: 'apple', label: 'Apple' },
    { value: 'banana', label: 'Banana' },
    { value: 'cherry', label: 'Cherry' },
    { value: 'durian', label: 'Durian', disabled: true },
    { value: 'elderberry', label: 'Elderberry' },
  ];

  readonly favourite = signal<string | null>(null);
  readonly basket = signal<string[]>([]);
}
```

## How it works

The single-select control keeps a scalar; the multi-select control keeps an array. Mixing them up is the most common mistake with this component — a `signal<string[]>` bound to a `multiSelect: false` dropdown will never display a selection correctly.

`showCheckboxes` in single-select mode renders a **radio** (`--checked` inner dot), and in multi-select mode the same markup renders a **checkbox**. The component decides which based on `multiSelect`, not on a separate flag.

In multi-select mode the checkbox appears whether or not `showCheckboxes` is set, because the flag for that mode is effectively always on.

## Disabled options

`{ value: 'durian', disabled: true }` renders the row dimmed, marks it `aria-disabled`, and makes clicks a no-op. Disabled options still appear in search results, which is usually what you want for discoverability.

Next: [Reactive Forms](./09-reactive-forms.md)
