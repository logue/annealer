import { pluginTypeCheck } from '@rsbuild/plugin-type-check';
import { define } from 'rstack';

/**
 * Rslib Config
 * @see {@link https://rslib.rs/config/ | Rslib Config}
 */
define.lib({
  plugins: [pluginTypeCheck()],
  syntax: 'esnext',
  // Bundleless: every entry (index, vite, rsbuild, …) shares core.ts instead
  // of carrying its own copy.
  bundle: false,
  source: {
    tsconfigPath: './tsconfig.rslib.json'
  },
  output: {
    target: 'node',
    // Dependencies and the bundlers (peer dependencies) stay external.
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
          index: ['./src/**/*.ts', '!./src/**/__tests__/**']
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
