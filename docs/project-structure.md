# Project structure

This page is for contributors and maintainers. If you are using the published package in an application, you can skip it.

The repository is an Angular 22 multi-project workspace containing one publishable library and one demo application that consumes it from source.

## Top level

```
rm-ng-dropdown-main/
├── .github/workflows/ci.yml     Continuous integration: format, lint, build, test
├── .gitattributes               LF normalisation for consistent formatting checks
├── angular.json                 Workspace + project configuration
├── biome.json                   Formatter and linter configuration
├── karma.conf.js                Karma plugins, reporters and CI launcher
├── package.json                 Root scripts and dev dependencies
├── scripts/check-coverage.mjs   Fails the build when coverage drops below 90%
├── tsconfig.json                Strict base compiler options + path mapping
├── README.md                    Project landing page
├── llms.txt                     Compact summary for AI coding assistants
├── docs/                        Consumer guides and maintainer documentation
├── examples/                    Task-oriented, copy-paste examples
└── projects/
    └── rm-ng-dropdown/              The library project (and demo app root)
```

## Library project

```
projects/rm-ng-dropdown/
├── ng-package.json              ng-packagr entry: src/public-api.ts -> dist/rm-ng-dropdown
├── package.json                 Publishable manifest (peers, exports, keywords)
├── README.md                    npm-facing product README
├── tsconfig.lib.json            Library build config
├── tsconfig.lib.prod.json       Production library config (partial compilation)
├── tsconfig.app.json            Demo application config
├── tsconfig.spec.json           Test config
└── src/
    ├── index.html               Demo app shell
    ├── app.config.ts            Zoneless ApplicationConfig for the demo
    ├── main.ts                  Bootstraps the demo application
    ├── styles.scss              Global demo styles
    ├── public-api.ts            The public export surface of the package
    └── lib/
        ├── rm-ng-dropdown.ts        rm-drop-zone component + DropConfig + FileDropEvent
        ├── rm-ng-dropdown.spec.ts   Unit tests for the drop zone
        ├── components/
        │   ├── dropdown.component.ts                    rm-dropdown (the core component)
        │   ├── dropdown.component.spec.ts               Unit tests for rm-dropdown
        │   ├── file-preview.component.ts                rm-file-preview
        │   ├── file-preview.component.spec.ts           Unit tests for rm-file-preview
        │   ├── demo-app.component.ts                    Demo shell (not exported)
        │   ├── drop-zone-demo.component.ts              File drop demo (not exported)
        │   ├── dropdown-demo.component.ts               Demo (not exported)
        │   ├── enhanced-dropdown-demo.component.ts      Demo (not exported)
        │   ├── checkbox-dropdown-demo.component.ts      Demo (not exported)
        │   ├── virtual-scroll-demo.component.ts         Demo (not exported)
        │   └── flexible-data-sources-demo.component.ts  Demo (not exported)
        ├── directives/
        │   ├── file-size.directive.ts           [rmFileSize] - human-readable byte sizes
        │   ├── file-size.directive.spec.ts      Unit tests for the directive
        │   ├── click-outside.directive.ts       [clickOutside] - outside-click emitter
        │   └── click-outside.directive.spec.ts  Unit tests for the directive
        ├── interfaces/
        │   └── dropdown.interfaces.ts   DropdownOption, DropdownConfig, OptionsResponse
        ├── services/
        │   ├── file-validation.service.ts       FileValidationService
        │   └── file-validation.service.spec.ts  Unit tests for the service
        └── utils/
            ├── file.utils.ts                    Shared formatBytes / isFileTypeAccepted
            └── file.utils.spec.ts               Unit tests for the helpers
```

## Public API surface

`src/public-api.ts` is the contract of the package. Anything not re-exported there is internal, even if it lives in `lib/`.

**Components and types**

- `RmNgDropdown` — the `<rm-drop-zone>` component.
- `DropConfig`, `FileDropEvent` — its configuration and event payload types.
- `DropdownComponent` — the `<rm-dropdown>` component.
- `FilePreviewComponent` — the `<rm-file-preview>` component.
- `DropdownOption<T>`, `DropdownConfig`, `OptionsResponse<T>`, `LoadOptionsFunction<T>`.
- `formatBytes`, `isFileTypeAccepted`, `FileLike` — shared file helpers.

Demo components are **not** exported from the published package.

**Directives**

- `FileSizeDirective` — selector `[rmFileSize]`.
- `ClickOutsideDirective` — selector `[clickOutside]`.

**Services**

- `FileValidationService` — standalone file validation with signal-held options.
- `FileValidationOptions`, `FileValidationResult` — its exported types.

## Naming conventions

- Components use the `rm-` element prefix (`rm-drop-zone`, `rm-dropdown`, `rm-file-preview`).
- CSS classes use the `rm-block__element--modifier` pattern, namespaced with `rm-` so they cannot collide with application styles. The file-preview icon modifiers `.image`, `.pdf` and `.doc` are the only exceptions; they are derived from the file's MIME type.
- Files use kebab-case with a role suffix (`.component.ts`, `.directive.ts`, `.service.ts`, `.interfaces.ts`).

## Build outputs

| Command                 | Output                    | Purpose                                  |
| ----------------------- | ------------------------- | ---------------------------------------- |
| `npm run build:lib`     | `dist/rm-ng-dropdown`     | Publishable library bundle.              |
| `npm run build`         | `dist/demo-app`           | Static demo application.                 |
| `npm start`             | Dev server                | Live demo app for manual testing.        |
| `npm test`              | Angular unit-test         | Unit tests in watch mode (Karma runner). |
| `npm run test:ci`       | Angular unit-test         | Single headless run with coverage.       |
| `npm run test:coverage` | `coverage/rm-ng-dropdown` | Headless run plus the 90% coverage gate. |
| `npm run check`         | —                         | Biome format + lint.                     |
| `npm run ci`            | —                         | Everything the CI workflow runs.         |

See also: [Architecture](./architecture.md) and [Contributing](./contributing.md).
