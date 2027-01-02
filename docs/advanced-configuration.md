# Advanced configuration

This page is the complete reference for the options accepted by the drop zone, dropdown and file preview. Most applications only need `accept`, `maxSize`, `multiple`, `placeholder`, `searchable` and `multiSelect`; everything else is here for the cases that need it.

If you prefer to start from a working component, use the [Examples Index](../examples/README.md) and come back here when you need to change a default.

## Drop zone: `DropConfig`

```html
<rm-drop-zone [config]="dropConfig" [(files)]="files" />
```

| Option      | Type      | Default  | What it does                                                            |
| ----------- | --------- | -------- | ----------------------------------------------------------------------- |
| `accept`    | `string`  | none     | Comma-separated MIME types, wildcard MIME types and extensions.         |
| `maxSize`   | `number`  | none     | Maximum size per file, in **bytes**. `0` or omitted disables the limit. |
| `multiple`  | `boolean` | `false`  | `false` replaces the selection; `true` appends accepted files.          |
| `cssClass`  | `string`  | `''`     | Extra class applied to the internal `.rm-drop-zone` element.            |
| `ariaLabel` | `string`  | built-in | Accessible label announced for the keyboard-focusable drop zone.        |

### How `accept` is matched

The value is split on commas, trimmed and lower-cased. Each entry is tested in one of three ways:

| Entry form                        | Match rule                           | Example                            |
| --------------------------------- | ------------------------------------ | ---------------------------------- |
| Wildcard MIME (`image/*`)         | `file.type` starts with the category | `image/png` matches.               |
| Specific MIME (`application/pdf`) | `file.type` equals the entry         | Exact MIME match only.             |
| Extension (`.pdf`, `.jpg`)        | `file.name` ends with the entry      | Case-insensitive via lower-casing. |

A file is accepted if **any** entry matches. An empty or blank `accept` accepts every file. Mixing forms is supported:

```typescript
readonly dropConfig = { accept: 'image/*,.pdf,.docx,application/zip' };
```

**Good to know:** extension matching uses `endsWith`, so include the leading dot. Without it, `'pdf'` also matches a file literally named `mypdf`.

### Size limits

`maxSize` is compared with `File.size`, which the browser reports in bytes. Use a named constant so the intent stays readable:

```typescript
const MB = 1024 * 1024;

readonly dropConfig = { maxSize: 5 * MB };
```

Rejection messages use the same formatter as the preview list, so a 5 MB limit is reported as `File size exceeds 5 MB`.

### Multiple-file semantics

| `multiple` | User drops 3 valid files    | Result                                                        |
| ---------- | --------------------------- | ------------------------------------------------------------- |
| `false`    | `[a, b, c]`                 | `files` becomes `[a]` — only the first accepted file is kept. |
| `true`     | `[a, b, c]` on top of `[x]` | `files` becomes `[x, a, b, c]`.                               |

Appending never de-duplicates, so repeated drops of the same file add it again. If your product should avoid that, merge on a stable key such as `name + size + lastModified`. The [Best Practices](./best-practices.md) page has a ready-made helper.

### Keyboard and pointer behaviour

- Clicking anywhere in the zone opens the native file picker.
- `Enter` and `Space` open the picker when the zone has focus.
- Drag depth is tracked, so moving over child elements does not flicker the dragging state.
- The hidden native input is reset after each selection, so selecting the same file twice still emits a change.

### `FileDropEvent`

`(fileDropped)` emits one payload per incoming batch:

| Field              | Type                  | Notes                                                                                                         |
| ------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------- |
| `files`            | `File[]`              | All files that passed validation in this batch. With `multiple: false`, only the first is added to the model. |
| `hasRejected`      | `boolean`             | `true` if at least one file failed validation.                                                                |
| `rejectedFiles`    | `File[]`              | The files that failed, in drop order.                                                                         |
| `rejectionReasons` | `Map<string, string>` | Reason keyed by file name. A later duplicate name overwrites an earlier one.                                  |

The component's `files` model is the source of truth for the current selection. Treat `fileDropped` as a notification about the latest batch, not as a second place to store the selection.

## Dropdown: `DropdownConfig`

```html
<rm-dropdown [options]="options" [config]="dropdownConfig" [(value)]="value" />
```

### Selection

| Option                | Type      | Default                    | What it does                                                               |
| --------------------- | --------- | -------------------------- | -------------------------------------------------------------------------- |
| `multiSelect`         | `boolean` | `false`                    | Stores an array of values and renders chips.                               |
| `closeOnSelect`       | `boolean` | `true`                     | Multi-select only: set `false` to keep the panel open after each pick.     |
| `clearOnClickOutside` | `boolean` | `false`                    | Clears the selection when the user clicks outside while the panel is open. |
| `disabled`            | `boolean` | `false`                    | Blocks opening and selection; also honoured by `setDisabledState`.         |
| `required`            | `boolean` | `false`                    | Shows the error message once the control has been touched and is empty.    |
| `errorMessage`        | `string`  | `'This field is required'` | Text used by the required state.                                           |

**Good to know:** single-select always closes after a pick. Multi-select closes by default; set `closeOnSelect: false` for consecutive picks.

**Good to know:** `required` drives the visual error only. It does not attach an Angular validator to the bound `FormControl`, so `form.valid` is unaffected. Add `Validators.required` yourself; Angular's required validator already treats an empty array as empty.

### Display and search

| Option            | Type      | Default       | What it does                                                                                                    |
| ----------------- | --------- | ------------- | --------------------------------------------------------------------------------------------------------------- |
| `placeholder`     | `string`  | `'Select...'` | Shown while nothing is selected.                                                                                |
| `searchable`      | `boolean` | `false`       | Renders the search input and enables client or server filtering.                                                |
| `showClearButton` | `boolean` | `false`       | Shows the `×` indicator, and the "Clear all" link in multi-select.                                              |
| `showCheckboxes`  | `boolean` | `false`       | Shows checkboxes in multi-select and radios in single-select. Multi-select always shows checkboxes in its rows. |
| `maxHeight`       | `number`  | `300`         | Panel `max-height`, and the explicit height of the virtual-scroll viewport.                                     |
| `cssClass`        | `string`  | `''`          | Extra class on the root `.rm-dropdown` element.                                                                 |

Client-side search is a case-insensitive `includes` match over `option.label` only. If users need to search a description, SKU or other field, put that text in `label` or move to `async` search.

### Colour hooks

| Option          | Default   | Applies to                                      |
| --------------- | --------- | ----------------------------------------------- |
| `chipColor`     | `#e5e7eb` | Multi-select chip background.                   |
| `chipTextColor` | `#111827` | Multi-select chip text.                         |
| `buttonColor`   | `#6b7280` | Clear indicators and chip remove buttons.       |
| `errorColor`    | `#ef4444` | Error text and the error border on the control. |

### Data source and large lists

| Option                    | Type                                             | Default    | What it does                                                                                           |
| ------------------------- | ------------------------------------------------ | ---------- | ------------------------------------------------------------------------------------------------------ |
| `dataSourceMode`          | `'static' \| 'load-more' \| 'async'`             | `'static'` | Selects how rows are produced.                                                                         |
| `loadOptions`             | `(page, searchTerm) => Promise<OptionsResponse>` | none       | Required for `async` mode. Pages are 0-based.                                                          |
| `showLoadMoreButton`      | `boolean`                                        | `false`    | Renders the "Load more" button while `hasMore` is true.                                                |
| `loadMorePageSize`        | `number`                                         | `10`       | Rows added per page in `load-more` mode.                                                               |
| `useVirtualScroll`        | `boolean`                                        | `false`    | Swaps the list for a CDK virtual scroll viewport; works with all modes.                                |
| `virtualScrollItemSize`   | `number`                                         | `36`       | Fixed row height in pixels; must match your CSS.                                                       |
| `virtualScrollBufferSize` | `number`                                         | `4`        | Buffer multiplier for `minBufferPx` (`buffer × itemSize`) and `maxBufferPx` (`2 × buffer × itemSize`). |

**Choosing a mode**

- `static` — local array, filtered in the browser. Best under a few hundred rows, or up to ~10,000 with virtual scrolling.
- `load-more` — local array, revealed page by page with a "Load more" button. Good for thousands of rows when you want a paged experience.
- `async` — fetch each page from your API with `loadOptions`. Best for server-owned data and large datasets.

Virtual scrolling is independent of the data source and can be combined with `load-more` or `async`; the viewport renders the pages accumulated in `displayedOptions()`.

## Dropdown: `DropdownOption`

```typescript
interface DropdownOption<T = any> {
  value: T;
  label: string;
  disabled?: boolean;
  icon?: string;
  group?: string;
}
```

| Field      | What it does                                                                                                      |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| `value`    | Compared by strict equality first, then by `JSON.stringify` for objects and arrays. Prefer primitive identifiers. |
| `label`    | The only field used for client-side search. Search is a case-insensitive `includes` match.                        |
| `disabled` | Renders the row as disabled and makes clicks a no-op.                                                             |
| `icon`     | Rendered as an `<img [src]>` before the label. `alt` is intentionally empty and marked `aria-hidden`.             |
| `group`    | Reserved metadata. Group headers are not rendered in the current template.                                        |

If you need grouping today, sort options by group and inject disabled header options, or follow the wrapper pattern in [Extending the Library](./extending-the-library.md).

### Working with object values

`value` may be any type. Comparison is `a === b` first, then a deep `JSON.stringify` comparison when both sides are objects. A `JSON.stringify` comparison is order-sensitive for object keys, so prefer stable key ordering or pass primitive identifiers:

```typescript
// Preferred: stable primitive values
options = users.map((u) => ({ value: u.id, label: u.name }));

// Works, but relies on key order being identical
options = users.map((u) => ({ value: { id: u.id, name: u.name }, label: u.name }));
```

## Async option loading contract

```typescript
type LoadOptionsFunction<T = any> = (
  page: number,
  searchTerm: string,
) => Promise<OptionsResponse<T>>;
```

```typescript
interface OptionsResponse<T = any> {
  options: DropdownOption<T>[];
  hasMore: boolean;
  totalCount?: number;
}
```

- `page` starts at `0` for the initial load and increments by one per "Load more" click.
- `searchTerm` is the raw value of the search box; it is not trimmed.
- Return `hasMore: false` to hide the load-more button.
- `totalCount` is optional and exposed as the read-only `totalCount()` signal on the component.
- Throwing or rejecting sets the error state and renders `Failed to load options. Please try again.` inside the menu.

See [13 — Async Data Source](../examples/13-async-data-source.md) for a complete implementation with debounce and cancellation guidance.

## Copy-paste configurations

**Country picker**

```typescript
readonly config = {
  placeholder: 'Select a country',
  searchable: true,
  showClearButton: true,
};
```

**Tag input**

```typescript
readonly config = {
  placeholder: 'Add skills',
  multiSelect: true,
  closeOnSelect: false,
  showCheckboxes: true,
  searchable: true,
  showClearButton: true,
};
```

**Required form field**

```typescript
readonly config = {
  placeholder: 'Select a team',
  searchable: true,
  required: true,
  errorMessage: 'Choose a team to continue',
};

readonly form = this.formBuilder.group({
  team: [null as string | null, Validators.required],
});
```

**API search**

```typescript
readonly config = {
  placeholder: 'Search customers',
  searchable: true,
  dataSourceMode: 'async' as const,
  loadOptions: this.loadOptions,
  showLoadMoreButton: true,
};
```

## Related reading

- [Architecture](./architecture.md) — why the options behave this way.
- [Performance Optimization](./performance-optimization.md) — which options to set for large data.
- [Troubleshooting](./troubleshooting.md) — when an option appears to do nothing.
