# 07 — Multi-Select with Chips

Collect several values, show them as removable chips, and restyle them through configuration rather than CSS.

## Component

```typescript
import { Component, computed, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-skill-picker',
  imports: [DropdownComponent],
  template: `
    <label>Skills</label>

    <rm-dropdown
      [options]="skills"
      [config]="{
        placeholder: 'Select skills',
        multiSelect: true,
        closeOnSelect: false,
        searchable: true,
        showClearButton: true,
        chipColor: '#dbeafe',
        chipTextColor: '#1e3a8a',
        buttonColor: '#2563eb'
      }"
      [(value)]="selected"
    />

    <p>{{ selected().length }} of {{ skills.length }} selected</p>
  `,
  styles: `
    label { display: block; margin-bottom: 6px; font-weight: 500; }
    p { margin-top: 12px; color: #374151; }
  `,
})
export class SkillPickerComponent {
  readonly skills: DropdownOption[] = [
    { value: 'ts', label: 'TypeScript' },
    { value: 'js', label: 'JavaScript' },
    { value: 'ng', label: 'Angular' },
    { value: 'rx', label: 'RxJS' },
    { value: 'css', label: 'CSS' },
    { value: 'sass', label: 'Sass' },
  ];

  readonly selected = signal<string[]>([]);
}
```

## How it works

With `multiSelect: true` the model is an **array of values**, not an array of options. Initialize it as `signal<string[]>([])` so the control shows the placeholder instead of a partial selection.

Selecting an already-selected option removes it, so clicking a row toggles. Each chip has a `×` affordance wired to `removeOption`, and the "Clear all" link appears next to the chips when `showClearButton` is true.

`closeOnSelect: false` keeps the panel open after each pick, which is the right interaction for building a set of skills or tags. The panel still closes on `Escape`, `Tab` or an outside click.

The three colour hooks are applied as inline styles, so they win over stylesheet rules. Set them in config rather than fighting them with `!important`.

## Make it yours

- Set `showCheckboxes: true` to show an explicit checkbox beside each row; multi-select shows checkboxes regardless of the flag.
- Remove `searchable` for a short, fixed list where filtering adds noise.
- Use `maxHeight` to keep the panel compact on small screens.

Next: [Checkboxes and Radio Buttons](./08-checkboxes-and-radio-buttons.md)
