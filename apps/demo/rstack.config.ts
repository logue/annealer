import { pluginSass } from '@rsbuild/plugin-sass';
import { pluginTypeCheck } from '@rsbuild/plugin-type-check';
import { define } from 'rstack';

/**
 * Rsbuild (Demo application) config
 * @see {@link https://rsbuild.rs/config | Rsbuild Config}
 */
define.app({
  plugins: [pluginSass(), pluginTypeCheck()],
  source: {
    entry: {
      index: './src/index.ts'
    },
    tsconfigPath: './tsconfig.rsbuild.json'
  },
  html: {
    template: './src/index.html'
  },
  output: {
    assetPrefix: './',
    // Sample sources the demo loads with fetch. Plain text on purpose:
    // some are intentionally broken, and formatters must leave them alone.
    copy: [{ from: './src/samples', to: 'samples' }],
    distPath: {
      root: '../docs/src/public/demo/'
    },
    cleanDistPath: true,
    filenameHash: true
  },
  tools: {
    rspack: {
      module: {
        // Profiles imported as text (`annealer.yaml?raw`) for the plugins example.
        rules: [{ test: /\.ya?ml$/u, resourceQuery: /raw/u, type: 'asset/source' }]
      }
    }
  }
});
