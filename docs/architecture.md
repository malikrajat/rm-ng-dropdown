# How rm-ng-dropdown works

`rm-ng-dropdown` is intentionally small and consistent internally: state lives in signals, cross-boundary values use `input()`, `model()` and `output()`, side effects use `effect()`, and templates use Angular's built-in `@if`/`@for` control flow. Every component is `OnPush` and zone-less friendly.

You do not need this page to use the library. Read it when you want to understand a behaviour, debug an edge case or contribute a change.

## High-level shape

```
public-api.ts
├── RmNgDropdown (rm-drop-zone)         File drop, validation, click-to-browse
├── DropdownComponent (rm-dropdown) Search, multi-select, async, virtual scroll
├── FilePreviewComponent            Selected-file list with remove/clear
├── FileSizeDirective               [rmFileSize] -> "2.5 MB"
├── ClickOutsideDirective           [clickOutside] -> output<void>
├── FileValidationService           Reusable, signal-backed validation
└── file.utils.ts                   Shared formatBytes / isFileTypeAccepted helpers
```

There are no NgModules. Every component declares only the imports it needs, which is what makes the package tree-shakeable. Demo components are not re-exported from `public-api.ts`.

## The drop zone data flow

`RmNgDropdown` owns four pieces of state:

| Member       | Kind                | Purpose                                                 |
| ------------ | ------------------- | ------------------------------------------------------- |
| `config`     | `input<DropConfig>` | Accept list, max size, multiple, CSS class, ARIA label. |
| `files`      | `model<File[]>`     | Two-way bound selection, readable and writable.         |
| `isDragging` | `signal(false)`     | Drives the `--dragging` modifier class.                 |
| `hasFiles`   | `computed`          | `files().length > 0`, drives the `--has-files` class.   |

Both the `drop` handler and the hidden `<input type="file">` funnel into the same private `processFiles(files: File[])` method:

```
drop event ─┐
            ├─> processFiles() ─> validate each file ─> valid[] / rejected[]
file input ─┘                        │
                                     ├─> files.set(...) or files.update(append)
                                     └─> fileDropped.emit(FileDropEvent)
```

Validation checks type before size, so a rejected file is reported with a single reason. The `FileDropEvent` payload always contains the accepted files in `files`, plus `hasRejected`, `rejectedFiles` and a `rejectionReasons` map keyed by file name. The shared helpers in `file.utils.ts` are also used by `FileValidationService` and `FileSizeDirective`, so a rule change applies everywhere.

Three behaviours follow from the implementation:

- With `multiple: false`, the model is **replaced** with the first accepted file.
- With `multiple: true`, accepted files are **appended** to the current selection. There is no de-duplication, so dropping the same file twice adds it twice.
- The drop zone is a keyboard-focusable `role="button"`; `Enter` and `Space` open the native picker.

## The dropdown data flow

`DropdownComponent` is the most complex part of the library. It implements `ControlValueAccessor`, which is why it works with `[(value)]`, `ngModel` and `formControlName`.

### State

All mutable state is held in private signals and exposed read-only through `asReadonly()` or `computed()`:

```
internalIsOpen             -> isOpen
internalSearchTerm         -> searchTerm, filteredOptions
internalFocusedOptionIndex -> focusedOptionIndex, activeDescendant
internalDisplayedOptions   -> displayedOptions, visibleOptions
internalCurrentPage        -> pagination cursor
internalIsLoadingMore      -> isLoadingMore
internalHasMoreOptions     -> hasMoreOptions
internalError, internalTotalCount, internalDropdownWidth
```

`filteredOptions` is computed from `options` and `searchTerm`, so the search box never mutates the source array — it narrows a derived signal. `visibleOptions` selects the array rendered by the virtual-scroll viewport: `filteredOptions()` in static mode and `displayedOptions()` in `load-more` and `async` modes.

### The three data-source modes

`config.dataSourceMode` selects how the menu list is filled. The default is `'static'`.

| Mode        | Source of rows                         | Pagination                                       | Search behaviour                                               |
| ----------- | -------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| `static`    | `filteredOptions()` (all of `options`) | None                                             | Client-side filter over `options`.                             |
| `load-more` | Paged slice of `filteredOptions()`     | `showLoadMoreButton` + `loadMorePageSize`        | Client-side filter, then re-paginate.                          |
| `async`     | `config.loadOptions(page, term)`       | Same button, driven by `OptionsResponse.hasMore` | Server-side; each search term triggers a fresh page-0 request. |

`loadOptions` receives a **0-based** page number and the current search term, and resolves an `OptionsResponse`:

```typescript
interface OptionsResponse<T = any> {
  options: DropdownOption<T>[];
  hasMore: boolean;
  totalCount?: number;
}
```

Rejected promises are caught inside the component: `internalError` is set and rendered in the menu, and the initial results are cleared.

### Effects

The constructor wires four effects:

1. Focus the search input when the panel opens and `searchable` is true.
2. Emit `selectionChange` whenever `value()` changes.
3. Rebuild `internalDisplayedOptions` when the config or filter changes, branching on `dataSourceMode`.
4. Measure the container so the panel can match the control width.

Effect 2 is worth understanding: `selectionChange` fires for **any** change to the model, including a value pushed in from a `FormControl` via `writeValue`. It is not a "user picked something" event.

### Keyboard and outside-click

`onKeyDown` implements a standard combobox keyboard model:

| Key                     | Closed                                     | Open                                |
| ----------------------- | ------------------------------------------ | ----------------------------------- |
| `ArrowDown` / `ArrowUp` | Opens the panel                            | Moves the focused index (wrapping). |
| `Enter`                 | Opens the panel                            | Selects the focused option.         |
| `Escape`                | —                                          | Closes the panel.                   |
| `Tab`                   | —                                          | Closes the panel.                   |
| `Space`                 | Opens the panel when `searchable` is false | —                                   |

Outside clicks are handled by `ClickOutsideDirective`. It uses a host listener for `document:click` and emits through an `output()` when the event target is not inside the host. The dropdown subscribes through the `clickOutside` output and optionally clears the selection when `config.clearOnClickOutside` is set.

### Virtual scroll

When `config.useVirtualScroll` is true, the menu swaps the plain `@for` list for a `cdk-virtual-scroll-viewport` with `*cdkVirtualFor`. Rows are fixed height (`virtualScrollItemSize`, default 36 px) and `trackByFn` tracks `option.value`. The viewport height comes from `maxHeight` (default 300 px), so it has a measurable size on first render.

The viewport renders `visibleOptions()`, so virtual scrolling works with all three data sources:

- **static** — filters the local options array.
- **load-more** — renders the pages accumulated in `displayedOptions()`.
- **async** — renders the options returned by `loadOptions`.

Each "Load more" click appends a page and the viewport re-renders the larger list.

## Reactive forms integration

`DropdownComponent` provides itself as `NG_VALUE_ACCESSOR` using `forwardRef`, so one instance works in three styles:

```html
<!-- two-way binding -->
<rm-dropdown [(value)]="selected" [options]="items" />

<!-- template-driven -->
<rm-dropdown [(ngModel)]="selected" [options]="items" />

<!-- reactive -->
<rm-dropdown formControlName="country" [options]="items" />
```

`writeValue`, `registerOnChange`, `registerOnTouched` and `setDisabledState` are all implemented. `writeValue` sets the internal signal, so programmatic form patches update the UI immediately. `closeOnSelect: false` keeps a multi-select panel open after each pick; single-select always closes.

## FileValidationService

`FileValidationService` exposes the drop zone's validation rules in a standalone, injectable form. It keeps its options in a signal (`setOptions`), exposes them read-only through `currentOptions`, and returns a `FileValidationResult` with `isValid` and an optional `reason`.

Use it when you want to validate files **before** the drop zone sees them — for example when files arrive through a custom uploader, a paste handler or a `fetch` response. When both are used, keep their options in sync; they do not share configuration automatically.

## Why it works zone-less

Every update in the library originates from a signal write. The only `setTimeout(..., 0)` calls wait a tick for a view query to resolve before measuring width or focusing an input. That makes the library safe in Angular 22's zone-less setup and in applications that still use zone.js.

See also: [Advanced Configuration](./advanced-configuration.md) and [Contributing](./contributing.md).
