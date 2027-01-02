# Peer dependencies and compatibility

`rm-ng-dropdown` keeps its dependency surface small on purpose: your application owns the Angular packages, and the library ships only the component code.

## What is required

| Package          | Range     | Why it is required                                                         |
| ---------------- | --------- | -------------------------------------------------------------------------- |
| `@angular/core`  | `^22.2.0` | Signals, `input`/`model`/`output`, standalone components and control flow. |
| `@angular/forms` | `^22.2.0` | `ControlValueAccessor` support for `ngModel` and reactive forms.           |
| `@angular/cdk`   | `^22.2.0` | `ScrollingModule` and the virtual-scroll viewport.                         |
| `tslib`          | `^2.8.1`  | Runtime helper emitted by Angular's compiler; declared as a dependency.    |

`@angular/common` is not imported by the published components. The demo application uses it for `JsonPipe`; that is an application dependency, not a library peer.

## Compatibility matrix

| rm-ng-dropdown | Angular             | TypeScript | CDK      | Status                                                   |
| -------------- | ------------------- | ---------- | -------- | -------------------------------------------------------- |
| `1.0.x`        | `22.x` (`>=22.2.0`) | `~6.0`     | `22.x`   | Current line. Recommended for all new applications.      |
| `0.0.1`        | `20.3.x`            | `~5.9`     | `20.3.x` | Legacy unscoped release for Angular 20. No new features. |

Angular's partial compilation is forward-compatible, not backward-compatible: a library built with Angular 22 cannot be consumed by Angular 21 or older. Angular 21 has no published build of this library.

## Version alignment rules

- Keep every Angular package on the same major. Mixing `@angular/core@21` with `@angular/cdk@22` produces template type errors because CDK directive inputs changed between majors.
- TypeScript must satisfy Angular 22's range: `>=6.0 <6.1`.
- If your application enables `strictTemplates`, keep Angular versions aligned or the library's generated declarations may not type-check.
- Node.js must be `^22.22.3` or `^24.15.0`, matching Angular 22's supported ranges.

## Runtime support

- **Module format:** ESM only (`"type": "module"`). Use a bundler or the Angular CLI.
- **Zone.js:** not required. The library works in zone-less and zone.js applications.
- **SSR:** the components render server-side. File, drag and browser APIs only run in the browser; guard application code that touches `File`, `DataTransfer` or `window` until after hydration.
- **Browsers:** Chrome, Edge, Firefox, Firefox ESR, Safari on macOS/iOS and Chrome for Android. See [Browser Support](./browser-support.md).

## Upgrading

1. Update Angular, the CLI, CDK and forms together:

   ```bash
   ng update @angular/core@22 @angular/cli@22 @angular/cdk@22
   ```

2. Keep Node on `^22.22.3` or `^24.15.0` and TypeScript on `~6.0`.
3. Reinstall the library at the matching major:

   ```bash
   npm install @codewithrajat/rm-ng-dropdown@1 @angular/cdk@22
   ```

4. Run your production build and smoke-test the upload and select screens.
5. Read the [Changelog](./changelog.md) for behaviour changes before upgrading a major version.

See also: [Installation](./installation.md) and [Browser Support](./browser-support.md).
