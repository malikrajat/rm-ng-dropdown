# 12 — Load More Pagination

Keep a large list on the client but render it in pages, with a "Load more" button that appends the next slice.

## Component

```typescript
import { Component, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-paged-dropdown',
  imports: [DropdownComponent],
  template: `
    <rm-dropdown
      [options]="items"
      [config]="{
        placeholder: 'Select an item',
        searchable: true,
        showClearButton: true,
        dataSourceMode: 'load-more',
        showLoadMoreButton: true,
        loadMorePageSize: 25,
        maxHeight: 320
      }"
      [(value)]="selected"
    />

    <p>{{ items.length }} items · first page of 25 shown</p>
  `,
  styles: `
    p { margin-top: 12px; color: #374151; }
  `,
})
export class PagedDropdownComponent {
  readonly items: DropdownOption[] = Array.from({ length: 1000 }, (_, index) => ({
    value: index + 1,
    label: `Item ${index + 1}`,
    disabled: (index + 1) % 100 === 0,
  }));

  readonly selected = signal<number | null>(null);
}
```

## How it works

`dataSourceMode: 'load-more'` is what makes the button meaningful. In the default `static` mode the panel already renders every option, so the button is misleading. Set the mode explicitly whenever you want a paged experience.

The first page is created by `initializePagination()`, which slices `filteredOptions()` to `loadMorePageSize` rows. Each "Load more" click appends the next slice and hides the button once the end of the list is reached.

Search re-runs `initializePagination()`, so the page count resets whenever the search term changes. That is the behaviour users expect: a new query starts at the top.

## Make it yours

| Option               | Effect                                                             |
| -------------------- | ------------------------------------------------------------------ |
| `showLoadMoreButton` | Renders the button while more rows remain.                         |
| `loadMorePageSize`   | Rows per page. Defaults to `10`; `25`–`50` is a comfortable range. |
| `maxHeight`          | Panel height. The list scrolls inside it.                          |

## Combine with virtual scroll when rows get tall

Virtual scrolling can be combined with `load-more`: the viewport renders `visibleOptions()`, which is
the page accumulated in `displayedOptions()`. Add `useVirtualScroll: true` and `virtualScrollItemSize`
when one page is already large enough to hurt rendering; each "Load more" click appends another page to
the virtual list.

For a server-owned dataset, use [async mode](./13-async-data-source.md) instead of shipping 1,000 rows
to the browser.

Next: [Async Data Source](./13-async-data-source.md)
