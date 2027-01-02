# 17 — Styling and Theming

Two layers of customisation: configuration hooks for the parts the library styles inline, and namespaced CSS for everything else.

## Layer 1 — configuration hooks

```typescript
import { Component, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-branded-dropdown',
  imports: [DropdownComponent],
  template: `
    <rm-dropdown
      [options]="tags"
      [config]="{
        placeholder: 'Choose tags',
        multiSelect: true,
        searchable: true,
        showClearButton: true,
        chipColor: '#dbeafe',
        chipTextColor: '#1e3a8a',
        buttonColor: '#2563eb',
        errorColor: '#dc2626',
        maxHeight: 260,
        cssClass: 'branded-dropdown'
      }"
      [(value)]="selected"
    />
  `,
  styles: `
    :host ::ng-deep .branded-dropdown .rm-dropdown__control {
      border-radius: 10px;
      min-height: 44px;
    }

    :host ::ng-deep .branded-dropdown .rm-dropdown__menu {
      border-radius: 10px;
      box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
    }
  `,
})
export class BrandedDropdownComponent {
  readonly tags: DropdownOption[] = [
    { value: 'urgent', label: 'Urgent' },
    { value: 'billing', label: 'Billing' },
    { value: 'bug', label: 'Bug' },
    { value: 'feature', label: 'Feature' },
  ];

  readonly selected = signal<string[]>([]);
}
```

The colour hooks are applied as inline `[style.color]`/`[style.background-color]` bindings, so a stylesheet rule cannot beat them without `!important`. Change the config instead.

## Layer 2 — CSS overrides

Component styles are encapsulated, so an override must reach into the component. Three ways, in order of preference:

1. **Global stylesheet** (`styles.scss`). Add your class as a descendant of an app-specific wrapper.
2. **`::ng-deep` from the host component**. Convenient, deprecated in concept, but widely used.
3. **`ViewEncapsulation.None`** on the host component. Effective, but leaks every rule in that stylesheet.

```scss
/* styles.scss — the recommended place for cross-cutting theme rules */
.checkout {
  .rm-dropdown__control {
    border-color: #c7d2fe;
    border-radius: 10px;
  }

  .rm-dropdown__menu {
    border-radius: 10px;
    box-shadow: 0 12px 32px rgba(15, 23, 42, 0.16);
  }

  .rm-drop-zone {
    border-color: #c7d2fe;
    background: linear-gradient(180deg, #eef2ff, #ffffff);
  }

  .rm-drop-zone--dragging {
    border-color: #4f46e5;
    background: #e0e7ff;
  }
}
```

Wrapping in an app class keeps your rules from affecting every dropdown in the application.

## Dark mode

The library ships no dark theme, but the surface is small enough to theme:

```scss
@media (prefers-color-scheme: dark) {
  .checkout {
    .rm-dropdown__control,
    .rm-dropdown__menu {
      background: #1f2937;
      color: #f9fafb;
      border-color: #374151;
    }

    .rm-dropdown__option--focused,
    .rm-dropdown__option--selected {
      background: #374151;
    }

    .rm-dropdown__placeholder {
      color: #9ca3af;
    }
  }
}
```

When you change the surface, pass matching `chipColor`, `chipTextColor` and `buttonColor` values through `config` so the inline styles do not fight the theme.

## Reduced motion and focus

```scss
@media (prefers-reduced-motion: reduce) {
  .rm-dropdown *,
  .rm-drop-zone {
    transition: none !important;
  }
}

.rm-dropdown__control:focus-visible,
.rm-drop-zone:focus-visible {
  outline: 2px solid #2563eb;
  outline-offset: 2px;
}
```

## Class names you can rely on

The full list lives in [Styling and Theming](../docs/styling-and-theming.md). The ones you will reach for most:

| Selector                  | Element                                                        |
| ------------------------- | -------------------------------------------------------------- |
| `.rm-drop-zone`           | The drop area.                                                 |
| `.rm-drop-zone--dragging` | Drop area while a drag is over it.                             |
| `.rm-dropdown__control`   | The clickable dropdown control.                                |
| `.rm-dropdown__menu`      | The open panel.                                                |
| `.rm-dropdown__option`    | A row, with `--selected`, `--focused`, `--disabled` modifiers. |
| `.rm-dropdown__chip`      | A multi-select chip.                                           |
| `.rm-file-preview__item`  | A row in the preview list.                                     |

## Good to know

- `maxHeight` is applied to the panel; with `useVirtualScroll: true` the viewport inherits it.
- Panel width is measured from the control when the panel opens, so animating the control's width leaves the panel stale.
- Adding padding to `.rm-dropdown__option` breaks virtual scroll positioning unless you also raise `virtualScrollItemSize`.

Next: [Full Upload Flow](./18-full-upload-flow.md)
