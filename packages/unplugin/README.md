# @annealer/unplugin

Annealer for Vite, Rsbuild, Rspack, webpack, Rollup and Rolldown (via [unplugin](https://github.com/unjs/unplugin)).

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
