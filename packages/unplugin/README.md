# @annealer/unplugin

Annealer for Vite, Rsbuild, Rspack, webpack, Rollup and Rolldown (via [unplugin](https://github.com/unjs/unplugin)).

> **Before 1.0.** Until annealer reaches 1.0, any release can change the output for the same input, the profile format and the options. Pin the exact version (`pnpm add -D -E @annealer/unplugin`) and review the diff when you upgrade.

## Usage

```ts
// vite.config.ts
import annealer from '@annealer/unplugin/vite';

export default defineConfig({
  plugins: [annealer({ fix: true })]
});
```

```ts
// rsbuild.config.ts
import annealer from '@annealer/unplugin/rsbuild';

export default defineConfig({
  plugins: [annealer({ fix: true })]
});
```

Other bundlers: `@annealer/unplugin/rspack`, `/webpack`, `/rollup` and `/rolldown`.

See [documentation](https://logue.dev/annealer/).
