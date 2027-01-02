# 14 — Virtual Scroll

Keep the DOM small while offering thousands of options by rendering only the visible rows with the CDK virtual scroll viewport.

## Component

```typescript
import { Component, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

const ROW_HEIGHT = 36;

@Component({
  selector: 'app-virtual-dropdown',
  imports: [DropdownComponent],
  template: `
    <rm-dropdown
      [options]="items"
      [config]="{
        placeholder: 'Search 10,000 items',
        searchable: true,
        showClearButton: true,
        useVirtualScroll: true,
        virtualScrollItemSize: rowHeight,
        virtualScrollBufferSize: 4,
        maxHeight: 320
      }"
      [(value)]="selected"
    />

    <p>{{ items.length }} items · virtual scrolling on</p>
  `,
  styles: `
    p { margin-top: 12px; color: #374151; }
  `,
})
export class VirtualDropdownComponent {
  readonly rowHeight = ROW_HEIGHT;

  readonly items: DropdownOption[] = Array.from({ length: 10_000 }, (_, index) => ({
    value: index + 1,
    label: `Option ${index + 1}`,
  }));

  readonly selected = signal<number | null>(null);
}
```

## How it works

`useVirtualScroll: true` swaps the plain `@for` list for a `cdk-virtual-scroll-viewport` with
`*cdkVirtualFor`. Only the rows in view (plus the buffer) exist in the DOM, so opening the panel stays
fast even with 10,000 entries. The viewport receives its height from `maxHeight`.

`virtualScrollItemSize` is used to position rows absolutely, so it must match the rendered height. It is declared as a constant and passed to the template from the same value the row height is derived from.

`virtualScrollBufferSize: 4` sets `minBufferPx` to `4 × itemSize` and `maxBufferPx` to `8 × itemSize`. Raising it smooths fast scrolling at the cost of more DOM nodes; it is a buffer multiplier, not a fixed row count above and below the viewport.

## Sizing rules

| Value                             | Effect                                                |
| --------------------------------- | ----------------------------------------------------- |
| `virtualScrollItemSize` too small | Rows overlap and content is clipped.                  |
| `virtualScrollItemSize` too large | Gaps appear between rows.                             |
| `virtualScrollBufferSize` higher  | Smoother scrolling, more DOM nodes.                   |
| `maxHeight`                       | Sets the viewport height; the list scrolls inside it. |

If you add padding or a border to `.rm-dropdown__option`, update the item size to the new total height (padding plus line height plus border).

## Search behaviour

In `static` mode, client-side search filters `filteredOptions()` and the virtual list renders the
filtered result. Every keystroke scans all 10,000 rows on the main thread. That is usually fine for
short labels, but on slower devices or larger datasets move to server-side search with
`dataSourceMode: 'async'`. Virtual scrolling reduces DOM work; it does not make filtering free.

## Combine with load-more or async

The virtual viewport renders `visibleOptions()`: `filteredOptions()` for `static` data, or the pages
accumulated in `displayedOptions()` for `load-more` and `async`. You can therefore keep
`useVirtualScroll: true` while adding `dataSourceMode: 'load-more'` or `'async'`; the viewport stays
small and each page fetch extends the list.

See also: [Performance Optimization](../docs/performance-optimization.md).

Next: [Signals and State Management](./15-signals-and-state-management.md)
