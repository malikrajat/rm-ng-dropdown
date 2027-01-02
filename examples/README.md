# rm-ng-dropdown examples

Copy-paste recipes for the features you are most likely to ship. Every example is a self-contained Angular 22 standalone component: open the one that matches your screen, copy it into your app, and adapt the data source.

New to the library? Finish [Installation](../docs/installation.md) first, then start with recipe 01 or 06. Need an explanation instead of a snippet? Use the [Documentation Index](../docs/README.md).

## Start with your goal

| Your goal                                     | Start with                                                          |
| --------------------------------------------- | ------------------------------------------------------------------- |
| Let users upload one or more files            | [01 — Basic Drop Zone](./01-basic-drop-zone.md)                     |
| Enforce file types and size limits            | [02 — Multiple Files and Limits](./02-multiple-files-and-limits.md) |
| Show selected files and let users remove them | [04 — File Preview List](./04-file-preview-list.md)                 |
| Build a country, team or user picker          | [06 — Basic Dropdown](./06-basic-dropdown.md)                       |
| Build a tag or skill input                    | [07 — Multi-Select with Chips](./07-multi-select-chips.md)          |
| Add a select to a reactive form               | [09 — Reactive Forms](./09-reactive-forms.md)                       |
| Search an API as the user types               | [13 — Async Data Source](./13-async-data-source.md)                 |
| Render 10,000 options without lag             | [14 — Virtual Scroll](./14-virtual-scroll.md)                       |
| Build a production upload flow                | [18 — Full Upload Flow](./18-full-upload-flow.md)                   |

## File drop recipes

| #   | Recipe                                                         | What you will build                                                      |
| --- | -------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 01  | [Basic Drop Zone](./01-basic-drop-zone.md)                     | A drop zone with a signal-backed file model and a live summary           |
| 02  | [Multiple Files and Limits](./02-multiple-files-and-limits.md) | Multi-file selection, a per-file size limit and a readable total         |
| 03  | [File Type Validation](./03-file-type-validation.md)           | MIME types, wildcards and extensions, plus user-facing rejection reasons |
| 04  | [File Preview List](./04-file-preview-list.md)                 | A selected-file list with remove and clear actions                       |
| 05  | [Drop Event Lifecycle](./05-drop-event-lifecycle.md)           | The exact path from drop or browse to model update and notification      |

## Dropdown recipes

| #   | Recipe                                                               | What you will build                                   |
| --- | -------------------------------------------------------------------- | ----------------------------------------------------- |
| 06  | [Basic Dropdown](./06-basic-dropdown.md)                             | A searchable single select with placeholder and clear |
| 07  | [Multi-Select with Chips](./07-multi-select-chips.md)                | Chip colours, per-chip removal and clear-all          |
| 08  | [Checkboxes and Radio Buttons](./08-checkboxes-and-radio-buttons.md) | Visual selection indicators in single and multi modes |
| 09  | [Reactive Forms](./09-reactive-forms.md)                             | `formControlName`, validators and submit handling     |
| 10  | [Icons and Custom Options](./10-icons-and-custom-options.md)         | Icon URLs, disabled rows and object-safe values       |

## Data source recipes

| #   | Recipe                                               | What you will build                                           |
| --- | ---------------------------------------------------- | ------------------------------------------------------------- |
| 11  | [Static Data Source](./11-static-data-source.md)     | The default local list with client-side search                |
| 12  | [Load More Pagination](./12-load-more-pagination.md) | A paged experience over a large local list                    |
| 13  | [Async Data Source](./13-async-data-source.md)       | API-backed search with debounce and stale-response protection |
| 14  | [Virtual Scroll](./14-virtual-scroll.md)             | A 10,000-row list rendered with CDK virtual scrolling         |

## Application recipes

| #   | Recipe                                                               | What you will build                                                  |
| --- | -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 15  | [Signals and State Management](./15-signals-and-state-management.md) | Derived totals, summaries and clean resets                           |
| 16  | [Error Handling and Recovery](./16-error-handling-and-recovery.md)   | Timeouts, retries and user-facing failure states                     |
| 17  | [Styling and Theming](./17-styling-and-theming.md)                   | Config colour hooks plus namespaced CSS overrides                    |
| 18  | [Full Upload Flow](./18-full-upload-flow.md)                         | Validate, preview, upload with concurrency limits and report results |

## How to run an example

Install the package and its peers:

```bash
npm install @codewithrajat/rm-ng-dropdown @angular/cdk
```

Then drop a recipe into a component file, add the component to a route or a parent template, and serve your app. Standalone is the default in Angular 22, so examples do not set `standalone: true`.

To see the library's own demo instead:

```bash
npm install
npm start
```

## Conventions

- Components are standalone and list their own imports.
- State lives in `signal()`, and derived values use `computed()`.
- File-size limits are written as `5 * 1024 * 1024` (or a named `MB` constant). When a limit is used in a template, expose it as a component property or a config object.
- Examples that reach for an API use a clearly named placeholder such as `UploadApi`, so you can swap in your own service.
- Rejection handling is shown explicitly. Silent rejection is the most common source of "nothing happened" bug reports.
