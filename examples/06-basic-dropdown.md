# 06 — Basic Dropdown

Single-select with search, a placeholder and a clear button — the configuration most applications start with.

## Component

```typescript
import { Component, computed, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-country-select',
  imports: [DropdownComponent],
  template: `
    <label id="country-label">Country</label>

    <rm-dropdown
      [options]="countries"
      [config]="{ placeholder: 'Select a country', searchable: true, showClearButton: true }"
      [(value)]="country"
    />

    <p>Selected: {{ selectedLabel() || 'none' }}</p>
  `,
  styles: `
    label { display: block; margin-bottom: 6px; font-weight: 500; }
    p { margin-top: 12px; color: #374151; }
  `,
})
export class CountrySelectComponent {
  readonly countries: DropdownOption[] = [
    { value: 'in', label: 'India' },
    { value: 'de', label: 'Germany' },
    { value: 'br', label: 'Brazil' },
    { value: 'ca', label: 'Canada' },
    { value: 'jp', label: 'Japan' },
  ];

  readonly country = signal<string | null>(null);

  readonly selectedLabel = computed(
    () => this.countries.find((c) => c.value === this.country())?.label ?? '',
  );
}
```

## How it works

`[(value)]` is a `model()` on the dropdown, so the component owns the selection and the parent can read it reactively. With `multiSelect` off, `value` holds a single value or `null`.

`selectedLabel` looks the label up from `value` rather than storing the label alongside the value. Storing both invites them to drift out of sync; deriving one from the other keeps a single source of truth.

The dropdown renders the placeholder from `config.placeholder` and falls back to `'Select...'` when it is omitted.

## Common variations

```html
[config]="{
  placeholder: 'Select a country',
  searchable: true,
  showClearButton: true,
  maxHeight: 240
}"
```

`clearOnClickOutside` empties the selection when the user clicks away while the panel is open. Single-select always closes after a pick. For multi-select, set `closeOnSelect: false` to keep the panel open between picks.

Next: [Multi-Select with Chips](./07-multi-select-chips.md)
