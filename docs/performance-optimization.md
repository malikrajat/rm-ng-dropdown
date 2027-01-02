# Performance optimization

The components are small; most performance wins come from choosing the right strategy for your data and keeping expensive work out of the interaction path. These are the levers in order of impact.

## 1. Choose the right rendering strategy

The single biggest factor is how the dropdown renders rows.

| Rows                  | Strategy                                              | Why                                                                  |
| --------------------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| Under ~200            | Default list                                          | DOM cost is negligible and search feels instant.                     |
| 200 – 10,000          | `useVirtualScroll: true`                              | Only visible rows are in the DOM.                                    |
| More than ~10,000     | `dataSourceMode: 'async'` (+ optional virtual scroll) | Keep the dataset on the server; do not ship 50k rows to the browser. |
| Client data, paged UX | `dataSourceMode: 'load-more'` (+ virtual scroll)      | Users see a short first page and opt in to more.                     |

```typescript
readonly config = {
  searchable: true,
  useVirtualScroll: true,
  virtualScrollItemSize: 36,
  virtualScrollBufferSize: 4,
};
```

## 2. Match the virtual-scroll item size to your CSS

CDK virtual scroll positions rows using a fixed `virtualScrollItemSize`. A mismatch causes overlap, gaps and extra layout work. Measure one rendered row and set the value to match:

```typescript
const ROW_HEIGHT = 36;

readonly config = { useVirtualScroll: true, virtualScrollItemSize: ROW_HEIGHT };
```

`virtualScrollBufferSize` controls over-rendering. The default of `4` sets `minBufferPx` to `4 × itemSize` and `maxBufferPx` to `8 × itemSize`; raising it smooths fast scrolling at the cost of more DOM nodes.

## 3. Keep `options` stable

`filteredOptions` is a `computed` over `options`. Angular recomputes it whenever the `options` reference changes. Rebuilding the array on every change-detection pass throws away the benefit:

```typescript
// Avoid: a new array every time the getter is read
get countries() {
  return this.source.map(toOption);
}

// Prefer: build once, reuse the reference
readonly countries: DropdownOption[] = this.source.map(toOption);
```

If your data genuinely changes, replace the array deliberately, for example from a signal, so the recompute happens once per real change.

## 4. Use primitive option values

Value comparison is `a === b`, falling back to `JSON.stringify` for objects. Primitive values are faster and more predictable:

```typescript
readonly options = this.users.map((user) => ({ value: user.id, label: user.name }));
```

## 5. Debounce async search

In `async` mode each keystroke can start a request. Debounce before you hit the network:

```typescript
private readonly delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

readonly loadOptions: LoadOptionsFunction = async (page, term) => {
  await this.delay(250);
  return this.api.search({ page, term });
};
```

The component asks your loader for a fresh page-0 result on each search change, but it does not cancel a request that is already in flight. For strict ordering, keep a request sequence in your loader and only apply the newest response in your API layer, or debounce long enough that out-of-order responses are unlikely. Index the field you search on in the database.

## 6. Avoid unbounded client-side search

In `static` and `load-more` modes, search filters the entire `options` array on every keystroke. That is fine for hundreds of rows and expensive for tens of thousands. Above roughly 10,000 rows, move filtering to the server with `async` search.

## 7. Keep file work off the interaction path

The library never reads file contents; it only inspects `File` metadata (`name`, `type`, `size`). If your own code computes checksums, generates previews with `FileReader`, or compresses images, do it after the drop is accepted and show progress:

```typescript
for (const file of this.files()) {
  const url = URL.createObjectURL(file);
  // Use the URL for a preview, then revoke it when the file is removed.
}
```

Always call `URL.revokeObjectURL` for previews you create, or long sessions will leak memory.

## 8. Cap concurrent uploads

When you send the selected files, limit in-flight requests. Unlimited parallelism saturates the connection pool and makes every upload look slow:

```typescript
async function uploadAll(files: File[], limit = 3): Promise<void> {
  const queue = [...files];
  const workers = Array.from({ length: limit }, async () => {
    for (let file = queue.shift(); file; file = queue.shift()) {
      await upload(file);
    }
  });

  await Promise.all(workers);
}
```

## 9. Import only what you render

The package is ESM with `sideEffects: false`. Import only what you use so the bundler can drop the rest:

```typescript
import { DropdownComponent } from '@codewithrajat/rm-ng-dropdown';
import { FilePreviewComponent, RmNgDropdown } from '@codewithrajat/rm-ng-dropdown';
```

## 10. Measure in your app

Use the browser Performance panel on the real screen that feels slow. Typical measurements worth taking:

- Time to open the dropdown for your largest dataset.
- Frame time while scrolling a virtual list.
- Main-thread time when a large batch of files is dropped.
- Time between typing a search character and seeing results in `async` mode.

Profile before changing the data-source strategy; the bottleneck is often the API or your own file work, not the component.

See also: [Best Practices](./best-practices.md) and [Advanced Configuration](./advanced-configuration.md).
