# @teplostanski/biome-config

[![npmx version](https://npmx.dev/api/registry/badge/version/@teplostanski/biome-config?style=shieldsio&label=npmx&labelColor=0a0a0a)](https://npmx.dev/package/@teplostanski/biome-config)
[![Monthly downloads](https://npmx.dev/api/registry/badge/downloads/@teplostanski/biome-config?style=shieldsio&labelColor=0a0a0a)](https://npmx.dev/package/@teplostanski/biome-config)
[![License](https://npmx.dev/api/registry/badge/license/@teplostanski/biome-config?style=shieldsio&labelColor=0a0a0a)](./LICENSE)
[![Required Biome version](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2Fteplostanski%2Fbiome-config%2Fmain%2Fpackage.json&query=%24.peerDependencies%5B%22%40biomejs%2Fbiome%22%5D&label=Biome&logo=biome&style=flat&labelColor=0a0a0a&color=60a5fa)](./package.json)
![coverage](badges/coverage.svg)

Shared Biome formatting and lint rules for TypeScript, JavaScript, JSON, Markdown, and YAML.
<!-- biome-requirement:start -->
Requires Biome `^2.6.6`.
<!-- biome-requirement:end -->

## Installation

Install the shared configuration in your project:

```sh
npm add -D @teplostanski/biome-config @biomejs/biome
```

## Usage

Create a new configuration in your project directory:

```sh
npx @teplostanski/biome-config init
```

Creates `biome.json` with the shared configuration and Git ignore integration.

To add the preset to an existing configuration:

```sh
npx @teplostanski/biome-config add
```

Asks before adding the preset and preserves other settings and comments. If the preset is already included, nothing changes.

If `init` finds an existing configuration, it offers to add the preset instead. If `add` finds no configuration, it offers to create one and asks for the format.

| Flag         | Command       | Description                                   |
| ------------ | ------------- | --------------------------------------------- |
| `--jsonc`    | `init`        | Create `biome.jsonc` instead of `biome.json`. |
| `--no-color` | `init`, `add` | Disable colors.                               |

For configurations using `"extends": "//"`, add the preset to the root configuration instead.

Alternatively, add the preset manually to your `biome.json` or `biome.jsonc`:

```json
{
  "extends": ["@teplostanski/biome-config/configs/base"]
}
```

## Rules

- Two-space indentation and a line width of 100.
- Single quotes, optional semicolons, and omitted arrow parentheses where possible in JavaScript and TypeScript.
- Recommended lint rules.
- Arrow functions instead of non-generator function expressions that do not use `this` (`useArrowFunction`).
- Function expressions assigned to variables instead of declarations (`useConsistentFunctionStyle`, experimental nursery rule). Both rules report errors. Methods, default exports, and TypeScript overloads retain the applicable rule exceptions.
- Markdown and YAML formatting, including Markdown frontmatter parsing.

Keep project-specific file exclusions, VCS settings, and overrides in the consuming project's config.
Local settings can override shared settings.

## License

[MIT](./LICENSE) License © 2026-present [Teplostanski Igor](https://github.com/teplostanski)
