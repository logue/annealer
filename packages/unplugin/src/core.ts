import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

import { createFilter } from '@rollup/pluginutils';
import { format, init, Language, languageFromPath, type FormatOptions } from 'annealer';

import type { Options } from '@/types/Options';
import type { UnpluginFactory } from 'unplugin';

import { pluginResolver } from '@/plugins';

/**
 * Prefix of the lines this plugin prints itself. Messages sent through
 * `this.warn` get the bundler's own plugin prefix instead. The emoji is
 * followed by a space and the name, since its width varies between
 * terminals and some logs can't show it.
 */
const LOG_PREFIX = '♨️ [annealer]';

/** Ids of the files Annealer supports, by extension. */
const SUPPORTED = new RegExp(String.raw`\.(?:${Object.keys(Language).join('|')})$`, 'u');

/**
 * Ids that must never be processed: a query (`App.vue?vue&type=style&index=0`,
 * `?raw`, …) carries only part of the file or a different view of it, and
 * writing that back would destroy the file. Virtual modules start with `\0`.
 */
const NEVER = [/\?/u, /^\0/u];

const printWarning = (message: string): void => {
  console.warn(`${LOG_PREFIX} ${message}`);
};

const toArray = <T>(value: T | readonly T[] | null | undefined): T[] => {
  if (value === undefined || value === null) {
    return [];
  }
  return Array.isArray(value) ? [...value] : [value as T];
};

export const unpluginFactory: UnpluginFactory<Options | undefined, false> = (options = {}) => {
  const {
    fix = false,
    include,
    exclude = /node_modules/u,
    formatOptions = {},
    overrides = []
  } = options;
  // By default, supported extensions plus those an override gives a language.
  const idInclude = include ?? [
    SUPPORTED,
    ...overrides.flatMap(entry =>
      entry.formatOptions.language === undefined ? [] : toArray(entry.files)
    )
  ];
  const idExclude = [...NEVER, ...toArray(exclude)];
  const scoped = overrides.map(entry => ({
    matches: createFilter(entry.files, entry.exclude),
    formatOptions: entry.formatOptions
  }));
  let ready: Promise<void> | undefined;
  let serving = false;
  /** Project root: where `plugin` packages of a profile are looked up. */
  let root = process.cwd();
  let resolvePlugin: ReturnType<typeof pluginResolver> | undefined;
  /** Profile warnings already printed: the profile is loaded for every file. */
  const warned: Set<string> = new Set();
  const onWarning = (message: string): void => {
    if (!warned.has(message)) {
      warned.add(message);
      printWarning(message);
    }
  };
  /** Files checked since the last summary; a file loaded twice counts once. */
  const results: Map<string, 'processed' | 'skipped'> = new Map();

  /** Prints how many files were checked, then starts over for the next (watch) build. */
  const printSummary = (): void => {
    if (results.size === 0) {
      return;
    }
    const skipped = [...results.values()].filter(result => result === 'skipped').length;
    console.info(
      `${LOG_PREFIX} Total: ${String(results.size)}, processed: ${String(results.size - skipped)}, skipped: ${String(skipped)}`
    );
    results.clear();
  };

  /** `formatOptions` with every matching override merged over it, last wins. */
  const resolve = (file: string): FormatOptions => {
    let resolved: FormatOptions = formatOptions;
    for (const entry of scoped) {
      if (entry.matches(file)) {
        resolved = { ...resolved, ...entry.formatOptions };
      }
    }
    return resolved;
  };

  /** Formats `code` read from `file`; reports or writes it back when it changes. */
  const check = async (
    code: string,
    file: string,
    warn: (message: string) => void
  ): Promise<void> => {
    const resolved = resolve(file);
    const language = resolved.language ?? languageFromPath(file);
    if (language === undefined) {
      return;
    }
    ready ??= init();
    await ready;

    let sorted: string;
    try {
      resolvePlugin ??= pluginResolver(root);
      sorted = format(code, { resolvePlugin, onWarning, ...resolved, language });
    } catch (error) {
      results.set(file, 'skipped');
      // Broken input is the job of other tools to report; don't fail the build.
      warn(`skipped ${file}: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    results.set(file, 'processed');
    if (sorted === code) {
      return;
    }
    if (fix) {
      await writeFile(file, sorted, 'utf8');
    } else {
      warn(`${file} is not ordered. Run anyl --write or enable the \`fix\` option.`);
    }
  };

  return {
    name: 'unplugin-annealer',
    // Receive the raw source before Vue or CSS plugins (loaders) transform it.
    enforce: 'pre',

    transform: {
      filter: {
        id: { include: idInclude, exclude: idExclude }
      },
      async handler(code, id) {
        await check(code, id, message => {
          this.warn(message);
        });
      }
    },

    buildEnd() {
      printSummary();
    },

    vite: {
      configResolved(config) {
        serving = config.command === 'serve';
        root = config.root;
      },
      // The dev server serves HTML entries without `transform` (a build sends
      // them through it), so check them here only while serving.
      transformIndexHtml: {
        order: 'pre',
        async handler(html, { filename }) {
          if (!serving) {
            return;
          }
          await check(html, filename, printWarning);
        }
      }
    },

    rsbuild: {
      // The HTML template is not a module either. Only a single template
      // path (a string) is checked; per-entry template functions are not.
      setup(api) {
        root = api.context.rootPath;
        api.onBeforeCreateCompiler(async () => {
          const { template } = api.getNormalizedConfig().html;
          if (typeof template !== 'string') {
            return;
          }
          const file = path.resolve(api.context.rootPath, template);
          if (!createFilter(idInclude, idExclude)(file)) {
            return;
          }
          await check(await readFile(file, 'utf8'), file, printWarning);
        });
      }
    }
  };
};
