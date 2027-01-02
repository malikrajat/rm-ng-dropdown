# Troubleshooting

Find the symptom you are seeing, then apply the fix. If your case is not covered, check the [FAQ](./faq.md) or open an issue with a minimal reproduction.

## The drop zone does nothing

1. Is `RmNgDropdown` in the host component's `imports` array? Standalone components are invisible without it.
2. Does the selector match exactly — `rm-drop-zone`, not `rm-ng-dropdown` or `rmDropZone`?
3. Does the console show a template error? With `strictTemplates`, a typo in a binding usually fails the build rather than failing silently at runtime.
4. Is `files` actually bound? Without `[(files)]` the component can validate and emit, but there is nowhere to store the selection.

## Files are dropped but `files` stays empty

The model is updated before `fileDropped` emits. If it stays empty, the files failed validation:

```typescript
onFileDropped(event: FileDropEvent): void {
  console.log(event.files, event.rejectedFiles, [...event.rejectionReasons.entries()]);
}
```

The library reports two rejection reasons: `File type not accepted` and `File size exceeds <limit>`. A common cause is writing `accept: 'pdf'` instead of `accept: '.pdf'`; without the dot, the matcher looks for names ending in `pdf`, not the extension.

## Only the first file is kept

`multiple` defaults to `false`, so a new selection replaces the previous one with the first accepted file. Set `multiple: true`:

```html
<rm-drop-zone [config]="{ multiple: true }" [(files)]="files" />
```

## The same file appears twice

Appending is not de-duplicated by design. Merge on a stable key such as `name + size + lastModified`. See [Best Practices](./best-practices.md) for a helper.

## The dropdown does not open

1. Is `DropdownComponent` imported by the host component?
2. Is `config.disabled` true, or is the bound form control disabled?
3. Does `options` contain anything? An empty array renders "No options available", which can look like a broken panel.
4. Does the keyboard open it? Focus the control and press `Enter` or `ArrowDown`. If that works, the issue is likely pointer-related CSS rather than the component.

## The panel is narrower or wider than the control

The panel width is measured from the control when it opens. If the control is inside a flex or grid container that is still settling, or inside an animated element, the measurement can be wrong. Open the panel after layout is stable, or give the wrapper an explicit width.

## `searchable` filters nothing

Client-side search matches `option.label` only, case-insensitively, using `includes`. If your labels do not contain the search text, nothing matches. To search another field, put that text in `label` or use `async` search on the server.

## Async mode shows "Failed to load options. Please try again."

The promise returned by `loadOptions` rejected, or the component threw while handling it. If `loadOptions` is missing entirely, the menu shows `No loadOptions function provided`.

Common causes:

- `loadOptions` lost its `this` binding. Pass a bound method or an arrow-function property.
- The API returned a shape other than `{ options, hasMore, totalCount? }`.
- The API expects 1-based pages, but the component asks for page `0`.
- The request was aborted or timed out. Handle that case and return a valid response, or let the component show its error state.

## "Load more" does nothing, or duplicates rows

`dataSourceMode` must be `'load-more'` for client-side pagination:

```typescript
readonly config = {
  dataSourceMode: 'load-more' as const,
  showLoadMoreButton: true,
  loadMorePageSize: 20,
};
```

In `async` mode the button is driven by `hasMore` from the last response. Returning `hasMore: true` forever keeps it visible. Virtual scrolling can be combined with `load-more`; the viewport renders the pages accumulated in `displayedOptions()`.

## Virtual scroll shows overlapping rows

`virtualScrollItemSize` must equal the rendered row height. If your CSS adds padding or a border that changes the height, the absolute positioning drifts. Set the item size to the measured height:

```typescript
readonly config = { useVirtualScroll: true, virtualScrollItemSize: 48 };
```

If the viewport is empty, confirm that `maxHeight` is set (it provides the viewport height) and that the selected data-source mode produced rows.

## `required` shows no error

`config.required` only paints the error state, and only after the control has been touched. Touching happens when the panel is opened or an option is selected. If `form.valid` must reflect the requirement, add a real validator:

```typescript
this.form = this.formBuilder.group({
  country: [null as string | null, Validators.required],
});
```

## `selectionChange` fires more than expected

It emits on every change to `value`, including values written by a `FormControl`. If you only want user-driven changes, compare with the previous value or react to `opened`/`closed` instead.

## `ngModel` or `formControlName` is ignored

The dropdown implements `ControlValueAccessor`, so it needs `FormsModule` (for `ngModel`) or `ReactiveFormsModule` (for `formControlName`) imported by the host component. Importing `DropdownComponent` alone is not enough for form bindings.

## Error: cannot find `cdk-virtual-scroll-viewport`

`@angular/cdk` is a required peer dependency. Install it and keep it aligned with your Angular version:

```bash
npm install @angular/cdk@^22.2.0
```

## Build error about the module or its declarations

- Confirm the package version matches your Angular major (`1.x` for Angular 22, `0.0.1` for Angular 20).
- Reinstall dependencies after upgrading Angular: `npm install`.
- Check that `@angular/cdk` is installed and aligned with the other Angular packages.

## Still stuck?

Reduce the problem to the smallest reproduction, then open an issue at [github.com/malikrajat/rm-ng-dropdown-main/issues](https://github.com/malikrajat/rm-ng-dropdown-main/issues). Include the library version, Angular version, the template or component involved, and the exact error or behaviour.
