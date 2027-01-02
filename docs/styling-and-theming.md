# Styling and theming

The components ship with encapsulated, neutral styles so they look consistent out of the box. This page shows the fastest way to match them to your product, then lists every class you can target when you need more control.

## Start with configuration hooks

Several visual properties are configurable without writing CSS:

| What you want to change      | Hook            | Default   |
| ---------------------------- | --------------- | --------- |
| Multi-select chip background | `chipColor`     | `#e5e7eb` |
| Chip text colour             | `chipTextColor` | `#111827` |
| Clear/remove button colour   | `buttonColor`   | `#6b7280` |
| Error text and border        | `errorColor`    | `#ef4444` |
| Panel height                 | `maxHeight`     | `300`     |
| Root extra class             | `cssClass`      | —         |
| Drop zone border/background  | CSS variables   | see below |

```typescript
readonly config = {
  placeholder: 'Choose tags',
  multiSelect: true,
  chipColor: '#dbeafe',
  chipTextColor: '#1e3a8a',
  buttonColor: '#2563eb',
  errorColor: '#dc2626',
  maxHeight: 320,
};
```

## Map the components to design tokens

The quickest route to a branded look is a small token layer in your global stylesheet:

```scss
:root {
  --brand-primary: #4f46e5;
  --brand-primary-soft: #eef2ff;
  --brand-surface: #ffffff;
  --brand-border: #c7d2fe;
  --brand-text: #111827;
}

rm-drop-zone {
  --rm-drop-zone-border: var(--brand-border);
  --rm-drop-zone-background: var(--brand-primary-soft);
  --rm-drop-zone-active: var(--brand-primary);
}

.checkout .rm-dropdown__control {
  min-height: 44px;
  border-radius: 10px;
  border-color: var(--brand-border);
}

.checkout .rm-dropdown__menu {
  border-radius: 10px;
  box-shadow: 0 12px 32px rgb(15 23 42 / 16%);
}
```

## Class reference

Component styles are encapsulated. Angular scopes them with the component's generated attribute, so a global selector may need extra specificity to win. A wrapper class plus the documented selector is usually enough; if a rule still does not apply, increase the specificity or use `::ng-deep` from the consuming component. The global-stylesheet route is the easiest to audit for a product-wide theme.

### Drop zone

| Class                      | Applied when                   |
| -------------------------- | ------------------------------ |
| `.rm-drop-zone`            | Always.                        |
| `.rm-drop-zone--dragging`  | A drag is over the zone.       |
| `.rm-drop-zone--has-files` | At least one file is selected. |
| `.rm-drop-zone__input`     | The hidden native file input.  |
| Your `cssClass` value      | Always, alongside the above.   |

The drop zone exposes four custom properties:

```scss
rm-drop-zone {
  --rm-drop-zone-border: #c7d2fe;
  --rm-drop-zone-background: #eef2ff;
  --rm-drop-zone-active: #4f46e5;
  --rm-drop-zone-success: #15803d;
}
```

### Dropdown

| Class                                                                              | Applied when                          |
| ---------------------------------------------------------------------------------- | ------------------------------------- |
| `.rm-dropdown`                                                                     | Always.                               |
| `.rm-dropdown--open`                                                               | Panel is open.                        |
| `.rm-dropdown--disabled`                                                           | `config.disabled` is true.            |
| `.rm-dropdown--multi`                                                              | `config.multiSelect` is true.         |
| `.rm-dropdown--error`                                                              | Required state is erroring.           |
| `.rm-dropdown__control`                                                            | The clickable control.                |
| `.rm-dropdown__placeholder`                                                        | Placeholder text.                     |
| `.rm-dropdown__single-value`                                                       | Selected label in single mode.        |
| `.rm-dropdown__multi-value-count`                                                  | "N item(s) selected" summary.         |
| `.rm-dropdown__chips-container`, `.rm-dropdown__chip`, `.rm-dropdown__chip-remove` | Multi-select chips.                   |
| `.rm-dropdown__clear-all`, `.rm-dropdown__clear-indicator`                         | Clear affordances.                    |
| `.rm-dropdown__dropdown-indicator`                                                 | The chevron.                          |
| `.rm-dropdown__menu`                                                               | The panel.                            |
| `.rm-dropdown__search-container`, `.rm-dropdown__search-input`                     | Search row.                           |
| `.rm-dropdown__menu-list`                                                          | Scrollable list (non-virtual).        |
| `.rm-dropdown__option` plus `--selected`, `--focused`, `--disabled`                | Option rows.                          |
| `.rm-dropdown__checkbox-box`, `.rm-dropdown__radio-outer`                          | Selection controls.                   |
| `.rm-dropdown__no-options`, `.rm-dropdown__error`                                  | Empty and error states.               |
| `.rm-dropdown__load-more`, `.rm-dropdown__load-more-button`                        | Pagination row.                       |
| `.rm-dropdown__error-message`                                                      | Validation message under the control. |

### File preview

| Class                                                       | Applied to                                                   |
| ----------------------------------------------------------- | ------------------------------------------------------------ |
| `.rm-file-preview`                                          | Root card.                                                   |
| `.rm-file-preview__header`, `__clear-btn`                   | Header row and its button.                                   |
| `.rm-file-preview__list`, `__item`                          | The file list and each row.                                  |
| `.rm-file-preview__item-icon` plus `.image`, `.pdf`, `.doc` | Extension badge; the modifier is derived from the MIME type. |
| `.rm-file-preview__item-name`, `__item-size`                | Name and formatted size.                                     |
| `.rm-file-preview__remove-btn`                              | Per-file remove button.                                      |

## Dark mode

The library does not ship a dark theme, but its palette is small enough to theme with custom properties or a scoped override:

```scss
@media (prefers-color-scheme: dark) {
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

  rm-drop-zone {
    --rm-drop-zone-border: #374151;
    --rm-drop-zone-background: #111827;
  }
}
```

When you switch to a dark surface, pass matching `chipColor`, `chipTextColor` and `buttonColor` values through `config` so the inline styles do not fight your theme.

## Good to know

- Inline styles from `config` (chip, button and error colours) win over stylesheet rules because they are applied with `[style.color]`/`[style.background-color]`. Change the config rather than adding `!important`.
- The panel width is measured from the control at open time. If you animate the control's width, the panel keeps the width captured on open.
- `maxHeight` applies to the panel container and is used as the explicit height of the virtual-scroll viewport, so the list scrolls inside the panel rather than the page.
- Component styles use `box-sizing: border-box` internally; your typography will inherit from the page unless you override it.
- Prefer `cssClass` or a scoped parent selector over styling internal class names directly. The internal class list is documented, but a scoped selector is easier to audit.

See also: [Accessibility](./accessibility.md) and [Best Practices](./best-practices.md).
