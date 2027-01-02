# Accessibility

The components ship with a practical accessibility baseline: semantic roles, keyboard operation, visible focus and native buttons for actions. This page explains what is included and what to finish in your application.

## Dropdown: what is included

The control is exposed as a combobox and the panel as a listbox:

```html
<div class="rm-dropdown__control" role="combobox"
     aria-haspopup="listbox" aria-expanded="false">
  ...
</div>
<div class="rm-dropdown__menu" role="listbox" aria-multiselectable="false">
  <div class="rm-dropdown__option" role="option" aria-selected="false">...</div>
</div>
```

| Feature                                                                                 | Included |
| --------------------------------------------------------------------------------------- | -------- |
| `role="combobox"` with `aria-expanded`, `aria-haspopup`, `aria-controls`                | Yes      |
| `role="listbox"` with `aria-multiselectable`                                            | Yes      |
| `role="option"` with `aria-selected` and `aria-disabled`                                | Yes      |
| `aria-activedescendant` following arrow-key focus                                       | Yes      |
| Search input labelled `aria-label="Search options"`                                     | Yes      |
| Disabled state exposed via `aria-disabled`                                              | Yes      |
| Chip removal and clear-all rendered as native `<button>` elements                       | Yes      |
| `:focus-visible` styles on the control and drop zone; focus styling on the search field | Yes      |
| Full keyboard operation                                                                 | Yes      |

## Keyboard support

| Key         | Behaviour                                                                                 |
| ----------- | ----------------------------------------------------------------------------------------- |
| `ArrowDown` | Opens the panel when closed; otherwise moves the focused index down, wrapping to the top. |
| `ArrowUp`   | Opens the panel when closed; otherwise moves up, wrapping to the bottom.                  |
| `Enter`     | Opens when closed; selects the focused option when open.                                  |
| `Escape`    | Closes the panel.                                                                         |
| `Tab`       | Closes the panel.                                                                         |
| `Space`     | Opens the panel when `searchable` is `false`.                                             |

`Space` is ignored when `searchable` is true, so typing a space in the search box works. The drop zone opens the file picker with `Enter` or `Space`, and the chip remove/clear-all controls are native buttons, so they activate with the keyboard without extra work.

## Drop zone: what is included

```html
<div class="rm-drop-zone" role="button" tabindex="0" aria-label="Drop files here or click to browse">
  <input type="file" class="rm-drop-zone__input" />
  ...
</div>
```

Set `config.ariaLabel` to replace the built-in label with application-specific text.

## Finish the experience in your app

### Label the dropdown

The component does not render a native `<label>`. Place a visible label directly above the control and keep the text specific to the field:

```html
<label class="field-label">Country</label>
<rm-dropdown [options]="countries" [config]="{ placeholder: 'Select a country' }" />
```

If your audit requires a programmatic name on the internal combobox, wrap the dropdown in your own labelled component or contribute label support. Do not rely on `aria-labelledby` on the `<rm-dropdown>` host alone; the host is not the combobox element.

### Announce accepted and rejected files

Screen-reader users get no feedback when a file is rejected unless you announce it. Add a polite live region in your template:

```html
<rm-drop-zone [(files)]="files" [config]="config" (fileDropped)="onDropped($event)">
  <span>Drag and drop files, or press Enter to browse</span>
</rm-drop-zone>

<p class="sr-only" role="status" aria-live="polite">{{ announcement() }}</p>
```

```typescript
readonly announcement = signal('');

onDropped(event: FileDropEvent): void {
  if (event.hasRejected) {
    this.announcement.set(`${event.rejectedFiles.length} file(s) were rejected.`);
  } else {
    this.announcement.set(`${event.files.length} file(s) accepted.`);
  }
}
```

### Add a visible browse affordance

The drop zone is keyboard-reachable, but a visible button can make the action clearer. `openFileDialog()` is public:

```html
<rm-drop-zone #zone [(files)]="files" [config]="{ multiple: true }">
  <button type="button" (click)="zone.openFileDialog(); $event.stopPropagation()">
    Browse files
  </button>
</rm-drop-zone>
```

### Keep focus visible

The library ships a visible `:focus-visible` outline on the dropdown control and drop zone, and a focus style on the search field. Override them only if your brand requires a different indicator, and keep the contrast strong:

```scss
.rm-dropdown__control:focus-visible,
.rm-drop-zone:focus-visible {
  outline-color: #7c3aed;
  outline-offset: 3px;
}
```

### Respect reduced motion

Transitions are short, but users who request reduced motion should get none:

```scss
@media (prefers-reduced-motion: reduce) {
  .rm-dropdown *,
  .rm-drop-zone {
    transition: none !important;
  }
}
```

## QA checklist

- Tab to the dropdown, press `Enter`, arrow to an option, press `Enter` to select, then `Escape` to close.
- With `searchable: true`, confirm typing filters and that `Space` types a space instead of toggling the panel.
- With `multiSelect: true`, confirm selected options are announced as selected.
- With `required: true`, confirm the error text appears after the control has been touched.
- In the drop zone, confirm a keyboard-only user can open the file dialog and that accepted/rejected counts are announced.
- Zoom to 200% and confirm the panel and chips remain usable.

See also: [Styling and Theming](./styling-and-theming.md) and [Best Practices](./best-practices.md).
