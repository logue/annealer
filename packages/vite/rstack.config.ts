import { pluginTypeCheck } from '@rsbuild/plugin-type-check';
import { define } from 'rstack';

/**
 * Rslib Config
 * @see {@link https://rslib.rs/config/ | Rslib Config}
 */
define.lib({
  plugins: [pluginTypeCheck()],
  syntax: 'esnext',
  source: {
    tsconfigPath: './tsconfig.rslib.json'
  },
  output: {
    target: 'node',
    // `annealer` and `vite` stay external (dependency / peer dependency).
    autoExternal: true
  },
  lib: [
    {
      format: 'esm',
      dts: {
        bundle: false,
        autoExtension: true,
        tsgo: true
      },
      source: {
        entry: {
          index: './src/index.ts'
        }
      }
    }
  ]
});

/**
 * Rstest Config
 * @see {@link https://rstest.rs/config/ | Rstest Config}
 */
define.test({
  source: {
    tsconfigPath: './tsconfig.rstest.json'
  }
});
