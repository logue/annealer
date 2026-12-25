<p align="center">
  <img src="https://raw.githubusercontent.com/logue/annealer/main/apps/docs/src/public/logo.svg" alt="Annealer logo" width="192" height="192" />
</p>

# ♨️ Annealer

[![npm version](https://img.shields.io/npm/v/annealer.svg)](https://www.npmjs.com/package/annealer)
[![NPM Downloads](https://img.shields.io/npm/dm/annealer.svg?style=flat)](https://www.npmjs.com/package/annealer)
[![Crates.io Version](https://img.shields.io/crates/v/annealer?style=flat)](https://crates.io/crates/annealer)
[![Crates.io Downloads](https://img.shields.io/crates/dv/annealer?style=flat)](https://crates.io/crates/annealer)
[![jsdelivr CDN](https://data.jsdelivr.com/v1/package/npm/annealer/badge)](https://www.jsdelivr.com/package/npm/annealer)
[![Open in unpkg](https://img.shields.io/badge/Open%20in-unpkg-blue)](https://uiwjs.github.io/npm-unpkg/#/pkg/annealer/file/README.md)
[![Open in Gitpod](https://shields.io/badge/Open%20in-Gitpod-green?logo=Gitpod)](https://gitpod.io/#https://github.com/logue/annealer)
[![X Follow](https://img.shields.io/twitter/follow/logue256?style=plastic)](https://twitter.com/logue256)
[![GitHub Sponsors](https://img.shields.io/github/sponsors/logue?label=Sponsor&logo=github&color=ea4aaa)](https://github.com/sponsors/logue)

Reorders HTML and Vue attributes, class names and stylesheet declarations
**by meaning**, using swappable YAML profiles. Only the order changes;
formatting is left to your formatter.

> **Before 1.0.** Until annealer reaches 1.0, any release can change the output for
> the same input, the profile format (especially `extends` and `plugin`) and
> the APIs. Pin the exact version (`pnpm add -E`, `version = "=x.y.z"` in
> Cargo.toml) and review the diff when you upgrade.

```html
<!-- Input -->
<a title="Home" href="/" id="home">Home</a>

<!-- Output (html profile) -->
<a id="home" title="Home" href="/">Home</a>
```

Try it in the [Playground](https://logue.dev/annealer/playground), or read the
[documentation](https://logue.dev/annealer/).

## Why

Attribute order is a code-review problem, not a cosmetic one. Without a rule,
edits reshuffle attribute lists and diffs fill up with lines that did not really
change. annealer orders attributes by the role they play: identity first, then
what an element is and does, supplementary meaning, ARIA, data, and events.

None of the tools I evaluated (Biome, rslint, oxlint, oxfmt, markup_fmt)
reorders Vue/HTML attributes by meaning, so annealer fills that gap. See
[Introduction](https://logue.dev/annealer/guide/start/introduction) for the
reasoning and how it relates to `vue/attributes-order`.

## Features

- **Semantic attribute order** for HTML and Vue 3 templates.
- **A superset of `vue/attributes-order`**: same tiers, plus same-name
  clustering (`class` next to `:class`) and ARIA sub-ordering.
- **Stylesheets** (CSS, SCSS, Sass, Less), grouped by property with a
  stylesheet order of their own, in standalone files and in `<style>` blocks.
- **Class order** (opt-in) for static `class` attributes: Tailwind, following
  Tailwind's own order, and Bootstrap 6 (experimental; annealer's own
  proposal derived from Bootstrap's CSS, not an official order).
- **YAML profiles**, validated by a JSON Schema; unknown keys are rejected.
- **Profiles shipped by packages**: a project names packages in `plugin` and
  annealer layers their `annealer.yaml` on top, optionally pinned to a rule
  version.
- **Disable directives** (`annealer-disable`, `annealer-enable`,
  `annealer-disable-next-line`) keep selected code exactly as written.
- **One Rust core** behind a CLI (`anyl`), a Rust crate, an npm package with a
  synchronous WebAssembly API, and a bundler plugin.

## Packages

| Package                                                                  | What it is                                                     |
| ------------------------------------------------------------------------ | -------------------------------------------------------------- |
| [`annealer`](https://www.npmjs.com/package/annealer) (npm)               | JavaScript API on WebAssembly, and the `anyl` CLI for Node.js. |
| [`@annealer/unplugin`](https://www.npmjs.com/package/@annealer/unplugin) | Plugin for Vite, Rsbuild, Rspack, webpack, Rollup, Rolldown.   |
| [`annealer`](https://crates.io/crates/annealer) (crate)                  | Rust library, and the native `anyl` CLI.                       |

All of them share one core. The npm package and the crate `annealer` are released with
the same version; `@annealer/unplugin` is a thin wrapper with its own version.
The two `anyl` commands take the same arguments.

## Install

```sh
# JavaScript API and the Node.js CLI
pnpm add -D -E annealer

# Bundler plugin
pnpm add -D -E @annealer/unplugin

# Native CLI (needs a Rust toolchain: https://rustup.rs/)
cargo install annealer --locked

# Rust library, without the CLI's dependencies
cargo add annealer --no-default-features
```

## Usage

### CLI

```sh
anyl src/App.vue                 # print the result
anyl --write "src/**/*.vue"      # format in place
anyl --check index.html          # exit 1 if a file would change
anyl --profile annealer.yaml --write "src/**/*.vue"
```

Run it from npm with `pnpm exec anyl`. See
[CLI](https://logue.dev/annealer/api/cli) for every option.

### JavaScript

```js
import { format } from 'annealer';

format('<a title="Home" href="/" id="home">Home</a>');
// => '<a id="home" title="Home" href="/">Home</a>'

format(source, { language: 'vue' });
```

`format()` is synchronous, and the WebAssembly binary is embedded, so there is
no loader to set up. See
[JavaScript API](https://logue.dev/annealer/api/javascript).

### Bundler plugin

```ts
// vite.config.ts (Rsbuild: '@annealer/unplugin/rsbuild')
import annealer from '@annealer/unplugin/vite';

export default defineConfig({
  plugins: [annealer({ fix: true })]
});
```

Without `fix`, the plugin only warns about files that would change. See
[Bundler plugin](https://logue.dev/annealer/api/bundler).

### Rust

```rust
use annealer::{Config, Language, format};

let config = Config::for_language(Language::Html);
let output = format(r#"<a title="Home" href="/" id="home">Home</a>"#, &config).unwrap();
assert_eq!(output, r#"<a id="home" title="Home" href="/">Home</a>"#);
```

See the [crate documentation](https://docs.rs/annealer).

## Profiles

Each language has a built-in profile (`html`, `vue`). A project profile builds
on one and adds the rules of the components it uses:

```yaml
# annealer.yaml
schemaVersion: 1
name: my-app
extends: vue
plugin:
  - vue-codemirror6
  - vue-vrm@1 # only while its rules are at version 1.x
```

Each package in `plugin` ships its rules as `node_modules/<package>/annealer.yaml`.
They are applied after `extends`, in order, so the last one listed wins, and
the project profile overrides them all. `@<version>` pins the version of the
package's rules (not the npm version); rules of another version are skipped
with a warning. See
[Profile reference](https://logue.dev/annealer/api/profile).

## With other tools

Run annealer **before** your formatter (Prettier, oxfmt, Biome, `rs fmt`).
None of them reorders attributes, so they keep annealer's order. See
[Using with formatters and linters](https://logue.dev/annealer/guide/start/getting-started#using-with-formatters-and-linters).

annealer reads start tags with a lexer: it doesn't build a DOM, validate HTML or
reflow text. Pug and Stylus are not supported. See
[Non-goals](https://logue.dev/annealer/guide/start/introduction#non-goals).

## Feedback

annealer is still taking shape, and the profile format can change before 1.0.
Issues and discussion are welcome on
[GitHub](https://github.com/logue/annealer/issues).

## License

©2026 by Logue. Licensed under the
[MIT License](https://github.com/logue/annealer/blob/main/LICENSE).
