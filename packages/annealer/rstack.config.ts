import { pluginTypeCheck } from '@rsbuild/plugin-type-check';
import { RsdoctorRspackPlugin } from '@rsdoctor/core';
import { define } from 'rstack';

import { readFileSync } from 'node:fs';

/**
 * The UMD name is used for the global variable name when the library
 * is included via a <script> tag.
 * DO NOT use kebab-case or snake_case for the UMD name.
 * Use camelCase or PascalCase instead.
 *
 * For example, if your library is called "my-library", you might use
 * "MyLibrary" as the UMD name.
 * Then, name might be used in the following way:
 *
 * @example
 * <script src="https://cdn.jsdelivr.net/npm/your-library@1.0.0/dist/index.umd.js"></script>
 * <script>
 *   const myLibrary = window.umdName;
 * </script>
 */
const umdName = 'annealer'; // CHANGE THIS to your library's global variable name.

/** Parse package.json content */
const packageJson = JSON.parse(readFileSync('./package.json', 'utf-8')) as {
  name: string;
  description: string;
  author: {
    name: string;
    email: string;
  };
  license: string;
  version: string;
  homepage: string;
};

const buildDate = new Date().toISOString();
const bannerText = `/**
* ${packageJson.name}
*
* @description ${packageJson.description}
* @author ${packageJson.author.name} <${packageJson.author.email}>
* @license ${packageJson.license}
* @version ${packageJson.version}
* @see {@link ${packageJson.homepage}}
*/
`;

const createBuildDefines = () => ({
  'import.meta.env.APP_VERSION': JSON.stringify(packageJson.version),
  'import.meta.env.BUILD_DATE': JSON.stringify(buildDate)
});

/**
 * Rslib Config
 * @see {@link https://rslib.rs/config/ | Rslib Config}
 */
define.lib({
  plugins: [pluginTypeCheck()],
  bundle: true,
  syntax: 'esnext',
  source: {
    define: createBuildDefines(),
    tsconfigPath: './tsconfig.rslib.json'
  },
  output: {
    target: 'node',
    autoExternal: true
  },
  lib: [
    {
      format: 'esm',
      banner: { dts: bannerText, js: bannerText },
      dts: {
        // isolated: true,  // SWC fast_dts
        bundle: false,
        autoExtension: true,
        tsgo: true // Enable TypeScript 7 native compiler
      },
      source: {
        entry: {
          index: './src/index.ts'
        }
      },
      output: {
        filename: {
          js: '[name].es.js'
        },
        sourceMap: true
      }
    },
    {
      // `anyl` command. No banner, so the shebang stays on the first line.
      format: 'esm',
      dts: false,
      source: {
        entry: {
          cli: './src/cli.ts'
        },
        tsconfigPath: './tsconfig.cli.json'
      },
      output: {
        cleanDistPath: false,
        // Import the library through the package's own entry so the
        // WebAssembly binary is not bundled twice.
        externals: { '@/index': 'annealer' },
        filename: {
          js: '[name].js'
        }
      }
    },
    {
      // Compatibility-only browser build. npm consumers should prefer the ESM entry
      // above, which is the default package export and the primary distribution target.
      format: 'umd',
      banner: { js: bannerText },
      output: {
        cleanDistPath: false,
        filename: {
          js: '[name].umd.js'
        },
        minify: true,
        sourceMap: false
      },
      syntax: 'es2020',
      umdName
    }
  ],
  tools: {
    rspack: {
      plugins: [
        // Only register the plugin when RSDOCTOR is true, as the plugin will increase the build time.
        process.env.RSDOCTOR &&
          new RsdoctorRspackPlugin({
            // plugin options
            // @see {@link https://rsdoctor.rs/guide/start/features | Rsdoctor Docs}
            output: {
              // Do not output report in dist dir.
              reportDir: '.rstack/'
            }
          })
      ].filter(Boolean)
    }
  }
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
