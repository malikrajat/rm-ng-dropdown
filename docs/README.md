# rm-ng-dropdown documentation

Everything you need to build file uploads, dropzones and searchable selection - selects, autocomplete, typeahead, comboboxes and multi-selects - into an Angular 22 application with `@codewithrajat/rm-ng-dropdown`.

If you are new to the library, start with [Installation](./installation.md), then pick a recipe from the [Examples Index](../examples/README.md). The guides below explain how each feature behaves once you need more control.

Using an AI coding assistant? Give it [llms.txt](../llms.txt) for a compact, machine-readable API summary.

## Start here

| Guide                                       | What you will get                                                      |
| ------------------------------------------- | ---------------------------------------------------------------------- |
| [Installation](./installation.md)           | Add the package and render your first drop zone or dropdown            |
| [Examples Index](../examples/README.md)     | Copy-paste components for uploads, selects, forms, async data and more |
| [Peer Dependencies](./peer-dependencies.md) | Confirm Angular, CDK, TypeScript and Node.js compatibility             |
| [Browser Support](./browser-support.md)     | Understand browser, mobile, touch, SSR and zone-less support           |

## Build a feature

| Guide                                                     | Use it when you need to…                                                     |
| --------------------------------------------------------- | ---------------------------------------------------------------------------- |
| [Advanced Configuration](./advanced-configuration.md)     | Look up every drop zone, dropdown, option and loader setting                 |
| [Styling and Theming](./styling-and-theming.md)           | Match the components to your brand, design tokens or dark mode               |
| [Accessibility](./accessibility.md)                       | Finish labels, live announcements and keyboard flows for your product        |
| [Performance Optimization](./performance-optimization.md) | Keep large option lists and file batches fast                                |
| [Extending the Library](./extending-the-library.md)       | Wrap a component, add server validation or adapt a custom data source        |
| [Best Practices](./best-practices.md)                     | Follow production patterns for forms, uploads, de-duplication and large data |

## Fix a problem

| Guide                                   | Answers                                                |
| --------------------------------------- | ------------------------------------------------------ |
| [Troubleshooting](./troubleshooting.md) | Why is nothing happening, and how do I fix it?         |
| [FAQ](./faq.md)                         | Short answers to the questions that come up most often |
| [Changelog](./changelog.md)             | What changed between versions and what is planned next |

## How the library works

| Guide                             | For whom                                                                          |
| --------------------------------- | --------------------------------------------------------------------------------- |
| [Architecture](./architecture.md) | Advanced users who want to understand signals, effects, CVA and virtual scrolling |

## For maintainers

These pages are about developing and releasing the package, not about using it in an application.

| Guide                                       | Purpose                                                         |
| ------------------------------------------- | --------------------------------------------------------------- |
| [Contributing](./contributing.md)           | Local development, tests, coverage, formatting and PR checklist |
| [Project Structure](./project-structure.md) | Repository layout and public API surface                        |
| [CI policy](../GITHUB-ACTIONS.md)           | GitHub Actions triggers and branch rules                        |
| [Changelog](./changelog.md)                 | Release history and versioning policy                           |

## Documentation map

```
docs/
├── README.md                  ← you are here
├── installation.md
├── peer-dependencies.md
├── browser-support.md
├── advanced-configuration.md
├── styling-and-theming.md
├── accessibility.md
├── performance-optimization.md
├── best-practices.md
├── extending-the-library.md
├── troubleshooting.md
├── faq.md
├── architecture.md
├── changelog.md
├── project-structure.md
└── contributing.md
```

The companion [examples/](../examples/README.md) folder holds self-contained, copy-paste components for every feature described here.

## Conventions used in these docs

- All snippets are TypeScript for Angular 22 components. Standalone is the default, so snippets do not set `standalone: true`.
- `@codewithrajat/rm-ng-dropdown` is imported from the package entry point. Inside this repository the same symbols resolve through `public-api.ts`.
- "Config" always refers to the object passed to the `[config]` input, never to Angular CLI configuration.
- Notes called **Good to know** describe behaviour that may surprise you if you assume a different default.
