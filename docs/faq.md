# FAQ

Short answers to the questions that come up most often.

## What exactly is included in rm-ng-dropdown?

Three standalone components, two directives and one service:

- `<rm-drop-zone>` — drag-and-drop and click-to-browse file selection with validation.
- `<rm-file-preview>` — the selected-file list with remove and clear actions.
- `<rm-dropdown>` — searchable single and multi-select with chips, async data and virtual scrolling.
- `[rmFileSize]` — human-readable byte formatting.
- `[clickOutside]` — outside-click emitter.
- `FileValidationService` — reusable file validation for custom flows.

They are independent. Import only what you use.

## Which Angular versions are supported?

Angular **22.x** (peer range `^22.2.0`, so 22.2 or newer within Angular 22), TypeScript **6.0** and `@angular/cdk` **22.x**. Angular 20 applications can use the legacy unscoped `rm-ng-dropdown@0.0.1` release. Angular 21 has no published build. See [Peer Dependencies](./peer-dependencies.md).

## Do I need Zone.js?

No. The library uses signals, `effect()` and `OnPush` components. It works in a zone-less Angular 22 application and in an application that still uses zone.js.

## Do I need `@angular/cdk`?

Yes. It is a hard peer dependency because the dropdown imports CDK scrolling at the component level, even when `useVirtualScroll` is `false`.

## Can I use the drop zone and the dropdown independently?

Yes. They share no services or state. The package is ESM with `sideEffects: false`, so unused components are tree-shaken.

## Does the drop zone upload files?

No. It gets files into your app, validates their type and size, and exposes them through the `files` model and `fileDropped` event. Sending them to your API is your application's job. The [full upload flow example](../examples/18-full-upload-flow.md) shows a concurrency-limited implementation.

## Does the drop zone read file contents?

No. It only inspects metadata: `name`, `type` and `size`. Reading, previewing, compressing or uploading file contents belongs to your application.

## Why does only the first file survive a drop?

`multiple` defaults to `false`. In single-file mode the model is replaced with the first accepted file. Set `multiple: true` to append accepted files:

```html
<rm-drop-zone [config]="{ multiple: true }" [(files)]="files" />
```

## Why do my dropped files disappear?

They failed validation. Attach `(fileDropped)` and inspect `rejectedFiles` and `rejectionReasons`:

```typescript
onFileDropped(event: FileDropEvent): void {
  if (event.hasRejected) {
    console.warn([...event.rejectionReasons.entries()]);
  }
}
```

The library reports two reasons: an unaccepted file type and a file over `maxSize`. A common cause is writing `accept: 'pdf'` instead of `accept: '.pdf'`.

## Is there a maximum number of files?

No. The library has no file-count limit; it only enforces an optional per-file size limit. Enforce a count in your own code and upload in batches if needed.

## Can I upload automatically when files are dropped?

Yes. React to `(fileDropped)` and send `event.files` to your API. If you prefer an explicit submit action, keep the selection in `files` and upload on submit. Both patterns are covered in [example 18](../examples/18-full-upload-flow.md).

## Does the dropdown support `ngModel` and reactive forms?

Both. It implements `ControlValueAccessor`, so `[(ngModel)]` and `formControlName` work. Import `FormsModule` or `ReactiveFormsModule` in the host component, just as you would for a native input.

## Does `config.required` make my `FormControl` invalid?

No. It renders the error state after the control has been touched. Add `Validators.required` yourself so `form.valid` reflects the requirement:

```typescript
team: [null as string | null, Validators.required];
```

For multi-select, use `[] as string[]`; `Validators.required` already treats an empty array as empty.

## Does the dropdown close after every pick in multi-select mode?

By default, yes. Set `closeOnSelect: false` to keep the panel open for consecutive picks. Single-select always closes after a selection.

## How do I do grouping in the dropdown?

`DropdownOption.group` is reserved metadata and is not rendered as group headers. Today you can sort by group and inject disabled header options, or wrap the component with your own template. See [Extending the Library](./extending-the-library.md) for both patterns.

## How many options can the dropdown handle?

- Under a few hundred rows: the default list is fine.
- Up to roughly 10,000 client-owned rows: use `useVirtualScroll: true`.
- More than that, or server-owned data: use `dataSourceMode: 'async'` and search on the server.
- Thousands of client rows with a paged UX: use `dataSourceMode: 'load-more'`.

## Can virtual scroll and "Load more" work together?

Yes. With `useVirtualScroll: true` and `dataSourceMode: 'load-more'`, the first page renders in the viewport and each "Load more" click appends another page. In `async` mode the viewport renders the options returned by `loadOptions`.

## How do I search by something other than the label?

Client-side search only looks at `option.label`. Either put the searchable text in `label`, or use `async` mode and search server-side by any field your API supports.

## How do I theme the components?

Use the config colour hooks (`chipColor`, `chipTextColor`, `buttonColor`, `errorColor`) for the inline-styled surfaces, and namespaced CSS overrides for everything else. The drop zone also exposes CSS custom properties. See [Styling and Theming](./styling-and-theming.md).

## Are the components accessible?

The dropdown has combobox/listbox roles, `aria-expanded`, `aria-selected`, `aria-activedescendant`, keyboard navigation and focus-visible styles. The drop zone is a keyboard-focusable button with an accessible label and opens the picker with `Enter` or `Space`. You should still add a visible `<label>` and a live region for upload announcements in your app. See [Accessibility](./accessibility.md).

## Can I use this with server-side rendering?

Yes. The components render markup on the server and only touch file or drag APIs in the browser. Guard any application code that accesses `File`, `DataTransfer` or `window` until after hydration.

## Where are the runnable examples?

The [Examples Index](../examples/README.md) lists every scenario, from a basic drop zone to an end-to-end upload flow. The repository demo also renders the features visually; run `npm install && npm start`.

## How do I report a bug or request a feature?

Open an issue at [github.com/malikrajat/rm-ng-dropdown-main/issues](https://github.com/malikrajat/rm-ng-dropdown-main/issues). Include the library version, Angular version, a minimal reproduction, and the expected versus actual behaviour. For contribution workflow, see [Contributing](./contributing.md).
