> For AI agents: the complete documentation index is available at /annealer/llms.txt, the full documentation bundle is available at /annealer/llms-full.txt.

# Bundler plugin

`@annealer/unplugin` runs annealer inside your bundler. As Vite or Rsbuild loads an HTML, Vue or stylesheet file, the plugin checks its order and warns when the file would change. With `fix`, it writes the reordered source back to the file instead.

The plugin never changes the code passed on to the rest of the build: it only reads your source files and, with `fix`, rewrites them.

:::warning Work in progress
Vite and Rsbuild are the supported bundlers. The package also has entries for Rspack, webpack, Rollup and Rolldown, built on [unplugin](https://github.com/unjs/unplugin), but they are not tested yet.
:::

## Install


```sh [npm]
npm install -D annealer @annealer/unplugin
```

```sh [yarn]
yarn add -D annealer @annealer/unplugin
```

```sh [pnpm]
pnpm add -D annealer @annealer/unplugin
```

```sh [bun]
bun add -D annealer @annealer/unplugin
```

```sh [deno]
deno add -D npm:annealer npm:@annealer/unplugin
```

```sh [vlt]
vlt install -D annealer @annealer/unplugin
```


## Setup

**Vite**

```ts title="vite.config.ts"
import { defineConfig } from 'vite';

import annealer from '@annealer/unplugin/vite';

export default defineConfig({
  plugins: [annealer({ fix: true })]
});
```

**Rstack**

```ts title="rstack.config.ts"
import { define } from 'rstack';

import annealer from '@annealer/unplugin/rsbuild';

// Applications (Rsbuild)
define.app({
  plugins: [annealer({ fix: true })]
});

// Libraries (Rslib)
define.lib({
  // The default target, node, ignores stylesheets.
  output: { target: 'web' },
  plugins: [annealer({ fix: true })]
});
```

If you use Rsbuild or Rslib without Rstack CLI, add the same `@annealer/unplugin/rsbuild` plugin to `plugins` in `rsbuild.config.ts` or `rslib.config.ts`.

## What is processed

- Files whose extension annealer supports (`.html`, `.htm`, `.vue`, `.css`, `.scss`, `.sass`, `.less`), except those in `node_modules`. The language comes from the extension.
- HTML entries that aren't modules: `index.html` on the Vite dev server (a Vite build loads it as a module anyway), and the Rsbuild `html.template` file when it is a single path. Per-entry template functions are not checked.
- Requests with a query, such as `App.vue?vue&type=style&index=0`, are skipped. They carry only part of a file, and writing them back would destroy it. The whole `.vue` file, `<style>` blocks included, is checked once.
- Input annealer can't parse is reported as a warning and left alone. It doesn't fail the build.
- When a build ends, the counts are printed, e.g. `Total: 5, processed: 4, skipped: 1`. Processed files include those already in order; skipped files are those annealer can't parse. The Vite dev server prints them when it closes.

## Options

```ts
annealer({
  fix: false,
  include: undefined,
  exclude: /node_modules/,
  formatOptions: {},
  overrides: []
});
```

| Option | Default | Description |
| - | - | - |
| `fix` | `false` | Write the reordered source back to the file. When `false`, files that would change are only reported as warnings. |
| `include` | Supported extensions | Files to process (string globs or regular expressions). |
| `exclude` | `/node_modules/` | Files to skip. |
| `formatOptions` | `{}` | Options for every file: `profile`, `classOrder` and `stylesheetOrder`, as in [`format()`](/annealer/api/javascript.md). |
| `overrides` | `[]` | Format options for some files only. See [Overrides](#overrides). |

`formatOptions` takes the [`format()` options](/annealer/api/javascript.md) except `language`, which comes from each file's extension. Vue and HTML files contain `<style>` blocks and `style` attributes, so `stylesheetOrder` applies to them too, not only to standalone stylesheets.

The packages a profile names in [`plugin`](/annealer/api/profile.md#plugin) are read from `node_modules/<package>/annealer.yaml`, looked up from the project root. Give `resolvePlugin` in `formatOptions` to load them another way.

```ts
import { readFileSync } from 'node:fs';

annealer({
  formatOptions: { profile: readFileSync('annealer.yaml', 'utf8') }
});
```

### Overrides

Use `overrides` when directories or file types need different settings. Each entry has:

- `files`: the files it applies to.
- `exclude` (optional): files to leave out of `files`.
- `formatOptions`: the options for those files, merged over the base `formatOptions`.

Every entry whose `files` match is applied in order, so **the last matching entry wins**.

```ts
annealer({
  formatOptions: { classOrder: 'tailwind' },
  overrides: [
    // Bootstrap classes in the legacy pages, except the ones kept as is.
    { files: /src\/legacy\//, exclude: /keep\//, formatOptions: { classOrder: 'bootstrap' } },
    // Treat .tpl templates as HTML.
    { files: /\.tpl$/, formatOptions: { language: 'html' } }
  ]
});
```

`language` can be set only in an override, where `files` limits it. Files an override gives a language are processed even when their extension isn't supported.

## Warnings

Warnings go through the bundler (`[plugin unplugin-annealer] …` in Vite). HTML entries checked outside the module pipeline print `♨️ [annealer] …` instead.

## With formatters

With `fix`, the plugin writes annealer's result while the bundler runs, after your editor or formatter has saved the file. Format-on-save and the plugin can then take turns rewriting the same file, and the formatter's output may need another pass. If that gets in the way, leave `fix` off in the bundler and use [`anyl --write`](/annealer/api/cli.md) in a script that runs before the formatter. See [Using with formatters and linters](/annealer/guide/start/getting-started.md#using-with-formatters-and-linters).
