# Installation

Get `@codewithrajat/rm-ng-dropdown` into an Angular 22 application and render your first upload or select component.

## What you need

- Angular **22** (peer range `^22.2.0`, so 22.2 or newer within the Angular 22 line), built with the Angular 22 toolchain and partial compilation.
- TypeScript **6.0** (`>=6.0 <6.1`), which Angular 22 uses.
- Node.js **`^22.22.3`** or **`^24.15.0`** for local development.
- `@angular/core`, `@angular/forms` and `@angular/cdk` as peer dependencies.
- A modern browser: Chrome, Edge, Firefox, Firefox ESR, Safari on macOS/iOS, or Chrome for Android.

Angular 20 applications can use the legacy unscoped `rm-ng-dropdown@0.0.1` release. Angular 21 has no published build. The full matrix is in [Peer Dependencies](./peer-dependencies.md).

## 1. Install the package

```bash
npm install @codewithrajat/rm-ng-dropdown @angular/cdk
```

The package ships as modern ESM with `sideEffects: false`, so your bundler can tree-shake components you do not render.

`@angular/cdk` is a hard peer dependency: the dropdown imports CDK virtual scrolling at the component level even when `useVirtualScroll` is `false`. `@angular/core` and `@angular/forms` are normally already present in an Angular application.

If you use another package manager:

```bash
pnpm add @codewithrajat/rm-ng-dropdown @angular/cdk
yarn add @codewithrajat/rm-ng-dropdown @angular/cdk
bun add @codewithrajat/rm-ng-dropdown @angular/cdk
```

## 2. Render your first drop zone

Standalone is the default in Angular 22, so add the component to the host component's `imports` array. There is no NgModule to register.

```typescript
import { Component, signal } from '@angular/core';
import { RmNgDropdown, type FileDropEvent } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-upload',
  imports: [RmNgDropdown],
  template: `
    <rm-drop-zone
      [config]="{ accept: 'image/*,.pdf', maxSize: 5 * 1024 * 1024, multiple: true }"
      [(files)]="files"
      (fileDropped)="onFileDropped($event)"
    >
      <p>Drag and drop files here, or click to browse</p>
      <small>Images and PDFs up to 5 MB</small>
    </rm-drop-zone>
  `,
})
export class UploadComponent {
  readonly files = signal<File[]>([]);

  onFileDropped(event: FileDropEvent): void {
    if (event.hasRejected) {
      console.warn('Rejected:', [...event.rejectionReasons.entries()]);
    }
  }
}
```

`[(files)]` is a signal-backed two-way binding. It also works with a plain array property, but a signal keeps the rest of the component reactive and zone-less.

> **Zoneless by default:** Angular 22 applications use `provideZonelessChangeDetection()`. The library needs no `zone.js` in either mode. If your existing app still uses zone.js, the components work unchanged.

## 3. Add the file preview

`<rm-file-preview>` turns the selected files into a readable list with size badges and remove/clear actions:

```typescript
import { Component, signal } from '@angular/core';
import { FilePreviewComponent, RmNgDropdown } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-upload-with-preview',
  imports: [RmNgDropdown, FilePreviewComponent],
  template: `
    <rm-drop-zone [(files)]="files" [config]="{ multiple: true }">
      <p>Drop files here</p>
    </rm-drop-zone>

    <rm-file-preview [(files)]="files" />
  `,
})
export class UploadWithPreviewComponent {
  readonly files = signal<File[]>([]);
}
```

That is a complete selection experience. To send the files to your API, read `files()` in a submit handler or react to `(fileDropped)`.

## 4. Add the dropdown

```typescript
import { Component, signal } from '@angular/core';
import { DropdownComponent, type DropdownOption } from '@codewithrajat/rm-ng-dropdown';

@Component({
  selector: 'app-country-picker',
  imports: [DropdownComponent],
  template: `
    <label>Country</label>

    <rm-dropdown
      [options]="countries"
      [config]="{ placeholder: 'Select a country', searchable: true, showClearButton: true }"
      [(value)]="country"
    />
  `,
})
export class CountryPickerComponent {
  readonly countries: DropdownOption<string>[] = [
    { value: 'in', label: 'India' },
    { value: 'de', label: 'Germany' },
    { value: 'br', label: 'Brazil' },
  ];

  readonly country = signal<string | null>(null);
}
```

The dropdown is a `ControlValueAccessor`, so you can swap `[(value)]` for `[(ngModel)]` or `formControlName` whenever the selection belongs to a form.

## 5. Choose your next step

| You want to…                           | Read                                                       |
| -------------------------------------- | ---------------------------------------------------------- |
| Copy a complete working component      | [Examples Index](../examples/README.md)                    |
| Understand every config option         | [Advanced Configuration](./advanced-configuration.md)      |
| Match the look to your brand           | [Styling and Theming](./styling-and-theming.md)            |
| Handle a required field in a form      | [Forms section in the README](../README.md#forms)          |
| Load options from an API or large list | [Performance Optimization](./performance-optimization.md)  |
| Fix a problem                          | [Troubleshooting](./troubleshooting.md) or [FAQ](./faq.md) |

## Installation checklist

- [ ] Angular 22.x (>=22.2.0), TypeScript 6.0 and a supported Node.js version.
- [ ] `@angular/cdk` installed alongside the library.
- [ ] `RmNgDropdown`, `FilePreviewComponent` or `DropdownComponent` listed in the host component's `imports`.
- [ ] `FormsModule` or `ReactiveFormsModule` imported only if you use `ngModel` or `formControlName`.
- [ ] File APIs used only in the browser (relevant for SSR or prerendering).
