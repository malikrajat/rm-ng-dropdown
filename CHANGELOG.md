# Changelog

All notable changes to this library are recorded here. The project follows [Semantic Versioning](https://semver.org/): `MAJOR` for breaking changes, `MINOR` for backwards-compatible features and `PATCH` for backwards-compatible fixes.

## Versioning policy

- From `1.0.0` onward, breaking changes land in a major release. Patch releases are limited to backwards-compatible fixes.
- A change to the public surface documented in [Project Structure](./project-structure.md) is treated as breaking, even if it only removes a re-export.
- Behavioural changes that make a previously silent path visible are called out explicitly, because they can change existing UI.

## [1.0.0]

The Angular 22 release. This is a major upgrade and requires Angular 22, TypeScript 6.0 and a supported Node.js version. See [Peer Dependencies](./peer-dependencies.md) for the compatibility matrix.

### Highlights

- Angular 22, standalone by default, zoneless and signal-first.
- Searchable dropdown with single/multi-select, chips, checkboxes, async data, load-more and virtual scrolling.
- File drop zone with type/size validation, click-to-browse, keyboard support and rejection details.
- File preview list with per-file removal and clear-all.
- Reactive and template-driven form support through `ControlValueAccessor`.

### Added

- Angular 22 build: `@angular/*` 22.2, `@angular/cdk` 22.2, `@angular/build` 22.2, `ng-packagr` 22.2, TypeScript 6.0 and Biome 2.6.
- Zoneless demo application with `provideZonelessChangeDetection()` and `provideBrowserGlobalErrorListeners()`.
- A File Drop demo tab that exercises the drop zone, preview, rejection reporting and shared size formatting.
- Shared `formatBytes()` and `isFileTypeAccepted()` utilities, exported for consumers and reused by the drop zone, preview directive and validation service.
- `DropConfig.ariaLabel`, a keyboard-focusable drop zone (`role="button"`, `tabindex="0"`, Enter/Space) and built-in `:focus-visible` styles.
- Drag-depth tracking so moving over child elements does not flicker the dragging state.
- `closeOnSelect` for multi-select. Set it to `false` to keep the panel open between picks; single-select always closes.
- Virtual scrolling for `static`, `load-more` and `async` data sources through `visibleOptions()`, with an explicit viewport height from `maxHeight`.
- Two-way `[(files)]` support for `<rm-file-preview>` (input + `filesChange` output).

### Changed

- Every component uses `ChangeDetectionStrategy.OnPush`.
- `standalone: true` was removed from component metadata; standalone is the default in Angular 22.
- Templates use `@if`/`@for` instead of `*ngIf`/`*ngFor` and `NgIf`/`NgFor` imports.
- Constructors use `inject()` where possible, and directives use `output()` instead of `EventEmitter`/`@Output`.
- Chip removal and clear controls are native `<button>` elements, so they work with the keyboard.
- The search input uses a plain `value`/`input` binding instead of `ngModel`.
- TypeScript configuration uses `module: preserve`, stricter unused checks and `strictStandalone`.
- The library package declares `@angular/forms` as a peer dependency and no longer lists `@angular/common`, which the published components do not import.
- Documentation and examples were rewritten for Angular 22, including the removal of `standalone: true` and the new zoneless setup.

### Removed

- Demo components (`EnhancedDropdownDemoComponent`, `CheckboxDropdownDemoComponent`, `VirtualScrollDemoComponent`) are no longer exported from `public-api.ts`. They remain in the repository demo but are not part of the published package.
- `@angular/animations`, `@angular/platform-browser-dynamic`, `@angular/router`, `@angular-devkit/build-angular` and `zone.js` were removed from the project dependencies.

### Fixed

- Async options now render when virtual scrolling is enabled; the viewport previously read `filteredOptions()` and ignored the fetched `displayedOptions()`.
- Virtual scrolling with `load-more` now appends and renders pages instead of ignoring pagination.
- The virtual-scroll viewport now has a measurable height, so rows render on first open.
- `FileSizeDirective` input naming, the `required` touched signal, `setDisabledState` UI state and the duplicate async request on open are all fixed.
- Strict TypeScript 6 errors in the drop zone and dropdown were resolved without weakening the compiler settings.

### Behaviour notes

- `DropdownOption.group` is declared but not rendered as group headers.
- `config.required` renders an error state but does not attach an Angular validator; add `Validators.required` to the bound `FormControl` for form validity.

## [0.0.1]

The first development version of the package, built for Angular 20.

### Added

- `RmNgDropdown` (`<rm-drop-zone>`) with drag-and-drop, click-to-browse, accept-list validation, per-file size limits and a `FileDropEvent` payload describing rejections.
- `DropdownComponent` (`<rm-dropdown>`) as a standalone `ControlValueAccessor` with single and multi select, search, chips, clear affordances, keyboard navigation and ARIA wiring.
- Three data-source modes: `static`, `load-more` and `async` via `loadOptions`.
- Virtual scrolling through `@angular/cdk/scrolling`.
- Optional checkboxes and radio buttons with `showCheckboxes`.
- `FilePreviewComponent` (`<rm-file-preview>`) with per-file remove and clear-all.
- `FileSizeDirective` (`[rmFileSize]`) and `ClickOutsideDirective` (`[clickOutside]`).
- `FileValidationService` for standalone validation with signal-held options.
- Angular 20 standalone, signal-based, zone-less implementation with strict TypeScript settings.
- ng-packagr configuration for a production library build with partial compilation.

### Notes

- Angular 20.3+ is required.
- `@angular/cdk` is a peer dependency and is mandatory.

## How to read an entry

**Added** covers new components, inputs, outputs or exported types. **Changed** covers behaviour changes to existing features. **Fixed** covers corrections to documented behaviour. **Removed** lists anything deleted from the public surface.

When you make a change, add it to the `Unreleased` section with the same headings. When a version is published, move that section under the new version number and date it.

See also: [Contributing](./contributing.md).
