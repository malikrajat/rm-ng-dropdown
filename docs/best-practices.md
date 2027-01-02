# Best practices

Patterns that keep upload and selection UIs predictable, accessible and fast in production. Each recommendation exists because it maps directly to how the components behave.

## Keep state in signals

The library is signal-driven and zone-less friendly. Bind `[(files)]` and `[(value)]` to signals so updates stay reactive and derived state stays cheap:

```typescript
readonly files = signal<File[]>([]);

readonly totalBytes = computed(() =>
  this.files().reduce((sum, file) => sum + file.size, 0),
);
```

Plain properties still work, but signals keep the rest of your component consistent with Angular 22's change-detection model.

## Let `files` be the source of truth

`files` is the current selection. `fileDropped` is a notification about the latest batch. If you mutate `files` inside the `fileDropped` handler as well, you can double-count files. Pick one owner:

```typescript
readonly files = signal<File[]>([]);

onFileDropped(event: FileDropEvent): void {
  if (event.hasRejected) {
    this.toast.warn([...event.rejectionReasons.values()].join(', '));
  }
}
```

If you upload on submit, read `files()` and ignore `fileDropped` except for feedback. If you upload immediately, use `event.files` and still let the model own the UI state.

## Always tell users when a file is rejected

The drop zone keeps only valid files. Without a `hasRejected` branch, users see nothing happen and assume the control is broken.

```typescript
if (event.hasRejected) {
  const reasons = [...event.rejectionReasons.entries()]
    .map(([name, reason]) => `${name}: ${reason}`)
    .join('\n');

  this.notify(reasons);
}
```

For a more accessible experience, announce accepted and rejected counts in a polite live region. The [Accessibility guide](./accessibility.md) has the pattern.

## De-duplicate when `multiple` is true

Appending without de-duplication is intentional: repeated drops behave predictably and you decide what counts as "the same file". Most upload UIs should not send the same file twice. Merge on a stable key:

```typescript
private mergeUnique(current: File[], incoming: File[]): File[] {
  const seen = new Set(current.map((f) => `${f.name}:${f.size}:${f.lastModified}`));

  return [
    ...current,
    ...incoming.filter((f) => !seen.has(`${f.name}:${f.size}:${f.lastModified}`)),
  ];
}
```

## Enforce limits on the server too

`accept` and `maxSize` are client-side conveniences. They can be bypassed, so the upload endpoint must repeat both checks and should validate file contents. Treat the component as UX, not security.

## Pick the right list strategy

| Dataset size                           | Recommended configuration                                                         |
| -------------------------------------- | --------------------------------------------------------------------------------- |
| Under ~200 rows                        | Plain list with `searchable: true`                                                |
| 200 – 10,000 rows, all on the client   | `useVirtualScroll: true`                                                          |
| Tens of thousands, owned by the server | `dataSourceMode: 'async'` with server-side search, optionally plus virtual scroll |
| Thousands on the client, paged UX      | `dataSourceMode: 'load-more'` with `showLoadMoreButton: true`                     |

Virtual scrolling can be combined with `load-more` or `async`; the viewport renders the pages accumulated in `displayedOptions()`.

## Match the virtual-scroll row height to your CSS

`virtualScrollItemSize` must match the rendered row height. If your CSS increases padding, update the config too, or rows will overlap or leave gaps:

```typescript
readonly config = { useVirtualScroll: true, virtualScrollItemSize: 48 };
```

## Pair `required` with a real validator

`config.required` paints the error state. Bind the control to a reactive form and add validators yourself:

```typescript
readonly form = this.formBuilder.group({
  country: [null as string | null, Validators.required],
  languages: [[] as string[], Validators.required],
});
```

## Choose the closing behaviour deliberately

Single-select always closes after a pick. Multi-select closes by default, which is predictable but slow for long checklists. Set `closeOnSelect: false` to keep the panel open for consecutive picks:

```typescript
readonly config: DropdownConfig = {
  multiSelect: true,
  closeOnSelect: false,
  showCheckboxes: true,
};
```

## Debounce server-side search

In `async` mode every keystroke can start a request. Debounce inside `loadOptions` so the network only sees the user's pause. The component does not cancel in-flight requests, so if responses can arrive out of order, make the loader latest-wins in your API layer. The [async example](../examples/13-async-data-source.md) shows the contract and the ordering guidance.

## Treat `selectionChange` as a value-change signal

`selectionChange` fires for every model change, including values written by a `FormControl`. If you need "user interacted" semantics, compare against the previous value or react to `opened`/`closed` instead of treating every emission as a click.

## Namespace your overrides

The library's classes are already `rm-` prefixed. Add your own selector or a `cssClass` value rather than using `!important` on library classes, so upgrades stay painless:

```scss
.checkout-form .rm-dropdown__control {
  border-radius: 10px;
}
```

## Verify the behaviours you configure

A short QA pass catches the issues users report most often:

- Drop an accepted file and a rejected file. Confirm the accepted one appears and the rejection is announced.
- Drop the same file twice with `multiple: true`. Confirm your de-duplication rule does what you expect.
- Open the dropdown with the keyboard, arrow to an option, select it with `Enter`, and close with `Escape`.
- Submit the form empty with `required` and a real validator. Confirm both the visual error and `form.valid` behave correctly.
- Search a large list and confirm the panel stays responsive; adjust the data-source strategy if it does not.

See also: [Performance Optimization](./performance-optimization.md) and [Accessibility](./accessibility.md).
