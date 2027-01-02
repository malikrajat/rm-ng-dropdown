# 13 - Async Data Source

Load options from an API page by page, with search handled server-side and a debounce so typing does not flood the network.

## The API contract

```typescript
type LoadOptionsFunction = (page: number, searchTerm: string) => Promise<OptionsResponse>;

interface OptionsResponse {
  options: DropdownOption[];
  hasMore: boolean;
  totalCount?: number;
}
```

`page` is **0-based**. The component calls `loadOptions(0, term)` when the panel opens and when the search term changes, and `loadOptions(page + 1, term)` each time the user presses "Load more".

## Component

```typescript
import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  DropdownComponent,
  type DropdownOption,
  type OptionsResponse,
} from '@codewithrajat/rm-ng-dropdown';
import { firstValueFrom } from 'rxjs';

interface Customer {
  id: string;
  name: string;
  email: string;
}

function toOption(customer: Customer): DropdownOption {
  return { value: customer.id, label: `${customer.name} · ${customer.email}` };
}

const PAGE_SIZE = 20;

@Component({
  selector: 'app-async-dropdown',
  imports: [DropdownComponent],
  template: `
    <rm-dropdown
      [options]="[]"
      [config]="{
        placeholder: 'Search customers',
        searchable: true,
        showClearButton: true,
        dataSourceMode: 'async',
        showLoadMoreButton: true,
        maxHeight: 320,
        loadOptions: loadOptions
      }"
      [(value)]="customerId"
    />

    <p>Selected customer id: {{ customerId() ?? 'none' }}</p>
  `,
  styles: `
    p { margin-top: 12px; color: #374151; }
  `,
})
export class AsyncDropdownComponent {
  private readonly http = inject(HttpClient);

  readonly customerId = signal<string | null>(null);

  /**
   * Declared as an arrow function property so `this` survives being called
   * by the dropdown component.
   */
  readonly loadOptions = async (page: number, searchTerm: string): Promise<OptionsResponse> => {
    // Debounce: 250 ms absorbs fast typing without feeling laggy.
    await new Promise((resolve) => setTimeout(resolve, 250));

    const body = await firstValueFrom(
      this.http.get<{ items: Customer[]; total: number }>('/api/customers', {
        params: { page: String(page), size: String(PAGE_SIZE), q: searchTerm },
      }),
    );

    const start = page * PAGE_SIZE;

    return {
      options: body.items.map(toOption),
      hasMore: start + body.items.length < body.total,
      totalCount: body.total,
    };
  };
}
```

## How it works

**`loadOptions` is an arrow function property.** The component calls it from its own context. An arrow property is bound at construction, so `this.http` resolves correctly without extra binding.

**`[options]="[]"` is intentional.** In async mode the component uses `loadOptions` instead of the `options` input; binding an empty array makes that explicit.

**The debounce lives inside `loadOptions`.** The component calls the loader on every search change, so debouncing here gives you full control and works with any backend.

**The page is 0-based.** A common integration bug is an API that expects `page=1` for the first page. Adjust the parameter you send, not the `page` value the component passes in.

## Latest-wins guidance

The component asks your loader for a fresh page-0 result on each search change, but it does not cancel a request that is already in flight. Debouncing reduces overlap but cannot guarantee response order.

If your API or network can deliver responses out of order, make the loader latest-wins in your own service: abort the previous request, or compare request IDs and return the newest cached result. That keeps the menu from briefly showing results for an older query.

## Error handling

If `loadOptions` rejects, the component catches it, clears the displayed options on an initial load, and renders `Failed to load options. Please try again.` inside the menu. To show your own message, catch inside `loadOptions` and resolve a well-formed response instead:

```typescript
try {
  // ...fetch
} catch {
  this.toast.error('Could not load customers.');
  return { options: [], hasMore: false };
}
```

Because a resolved empty page hides the component's error, pair it with a visible message in your template. See [16 - Error Handling and Recovery](./16-error-handling-and-recovery.md) for retry patterns.

## Good to know

- Set `hasMore: false` when the last page is reached, or the "Load more" button stays visible.
- `totalCount` is optional. Supply it if you want to display "showing X of Y".
- If `dataSourceMode: 'async'` is set without `loadOptions`, the menu shows `No loadOptions function provided`.
- Virtual scrolling can be combined with async mode; the viewport renders the pages accumulated in `displayedOptions()`.

Next: [Virtual Scroll](./14-virtual-scroll.md)
