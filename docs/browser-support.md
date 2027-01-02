# Browser support

`rm-ng-dropdown` targets modern evergreen browsers and ships no polyfills. Support is defined by Angular 22's browser policy and the platform APIs the components use.

## Supported browsers

| Browser                  | Support                                |
| ------------------------ | -------------------------------------- |
| Chrome / Edge (Chromium) | Fully supported, primary target.       |
| Firefox                  | Fully supported.                       |
| Firefox ESR              | Fully supported.                       |
| Safari on macOS          | Fully supported.                       |
| Safari on iOS / iPadOS   | Supported; see the mobile notes below. |
| Chrome for Android       | Supported.                             |
| Internet Explorer 11     | Not supported.                         |

If your application's `browserslist` targets a narrower set, the library still compiles — but older engines will fail on the ES2022 syntax and on the platform APIs listed below.

## Platform APIs the components use

| API                                                                            | Used by                        | Notes                                                                               |
| ------------------------------------------------------------------------------ | ------------------------------ | ----------------------------------------------------------------------------------- |
| Drag-and-drop events (`dragenter`, `dragover`, `dragleave`, `drop`, `dragend`) | `rm-drop-zone`                 | The click-to-browse `<input type="file">` path works everywhere.                    |
| `File` and `FileList`                                                          | Drop zone, preview, validation | Standard in supported browsers.                                                     |
| `KeyboardEvent`, `Node.contains()`                                             | Drop zone and `[clickOutside]` | Required for keyboard and outside-click behaviour.                                  |
| CDK virtual scrolling                                                          | `useVirtualScroll: true`       | Uses the CDK's viewport and scrolling primitives. Keep it off for very old engines. |
| CSS `flex`, `gap`, logical properties, `color-mix()`                           | Component styles               | Layout degrades gracefully; colours fall back to the base background.               |

## Mobile and touch notes

- Native HTML5 drag-and-drop is unreliable on touch devices. On phones and tablets, users will almost always use the click-to-browse path that the drop zone also wires up. Do not design a mobile flow that depends on drag events.
- The dropdown's hit targets are sized for pointer input. If you ship a touch-first UI, increase option padding and `virtualScrollItemSize` so rows stay above the recommended 44 px touch target.
- `maxHeight` is honoured in pixels. On small viewports, prefer a smaller value such as `maxHeight: 220` so the panel does not overflow the screen.

## Zone-less and SSR

The library is zone-agnostic: it uses signals and effects rather than `zone.js` to trigger change detection. It can be rendered server-side. Keep in mind that:

- File selection and drag events only exist in the browser. Guard application code that touches `File`, `DataTransfer` or `window` so it runs after hydration.
- The drop zone renders markup only and does not touch the DOM until a user interacts, which makes it safe during SSR and prerendering.

## Verifying your target browsers

Test the real interactions in the browsers your users have, not just the build:

1. Open the dropdown with a keyboard and select an option.
2. Search a long list, including scrolling in virtual-scroll mode.
3. Drag a file onto the drop zone, then use the click-to-browse fallback.
4. Confirm the file preview and rejection messages are readable at your smallest supported viewport.

If you need automated cross-browser coverage, add Karma or Playwright launchers to your application's test setup. The library itself does not require a particular test runner.

See also: [Performance Optimization](./performance-optimization.md) and [Troubleshooting](./troubleshooting.md).
