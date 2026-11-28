import { writeFile } from 'node:fs/promises';

import { format, init, languageFromPath, type FormatOptions } from 'annealer';
import { createFilter, type FilterPattern, type Plugin } from 'vite';

/**
 * Prefix of the lines this plugin prints itself. Messages sent through
 * `this.warn` get Vite's own `[plugin vite-plugin-annealer]` prefix instead.
 * The emoji is followed by a space and the name, since its width varies
 * between terminals and some logs can't show it.
 */
const LOG_PREFIX = '♨️ [annealer]';

/** Format options for the files an `overrides` entry matches. */
export interface AnnealerOverride {
  /** Files this entry applies to. */
  files: FilterPattern;
  /** Files to leave out of `files`. */
  exclude?: FilterPattern;
  /** Merged over the base `formatOptions` (and earlier matching entries). */
  formatOptions: FormatOptions;
}

/** Options of the Annealer Vite plugin. */
export interface AnnealerPluginOptions {
  /**
   * Write the reordered source back to the file. When `false`, files that
   * would change are only reported as warnings.
   * @default false
   */
  fix?: boolean;
  /**
   * Files to process. Only files whose language Annealer supports
   * (HTML, Vue, CSS, SCSS, Sass, Less) are processed in any case.
   */
  include?: FilterPattern;
  /**
   * Files to skip.
   * @default /node_modules/
   */
  exclude?: FilterPattern;
  /**
   * Options passed to `format` for every file. The language comes from the
   * file extension; to treat other extensions as a supported language, set
   * `language` in an `overrides` entry scoped by `files`.
   *
   * Vue and HTML files include `<style>` blocks and `style` attributes, so
   * `stylesheetOrder` applies to them as well as to standalone stylesheets.
   */
  formatOptions?: Omit<FormatOptions, 'language'>;
  /**
   * Per-directory or per-extension format options. Every entry whose
   * `files` match is merged over `formatOptions` in order, so the last
   * matching entry wins.
   *
   * @example
   * overrides: [
   *   { files: /\.vue$/, formatOptions: { classOrder: 'tailwind' } },
   *   { files: /src\/legacy\//, formatOptions: { profile: 'html' } }
   * ]
   */
  overrides?: AnnealerOverride[];
  // TODO: external profiles shipped by packages (`node_modules/<package>/annealer.yaml`),
  // selected by name with an optional `@<version>` pin. Waits for the core
  // to support it; see "Package profile references" in PLAN.md.
}

/**
 * Checks (or, with `fix`, rewrites) the attribute and declaration order of
 * project source files as Vite loads them. The code passed on to the rest of
 * the pipeline is never changed.
 */
export function annealerPlugin(options: AnnealerPluginOptions = {}): Plugin {
  const {
    fix = false,
    include,
    exclude = /node_modules/,
    formatOptions = {},
    overrides = []
  } = options;
  const filter = createFilter(include, exclude);
  const scoped = overrides.map(entry => ({
    matches: createFilter(entry.files, entry.exclude),
    formatOptions: entry.formatOptions
  }));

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
  let ready: Promise<void> | undefined;
  let serving = false;

  /** Formats `code` read from `file`; reports or writes it back when it changes. */
  const check = async (
    code: string,
    file: string,
    warn: (message: string) => void
  ): Promise<void> => {
    if (!filter(file)) {
      return;
    }
    const resolved = resolve(file);
    const language = resolved.language ?? languageFromPath(file);
    if (language === undefined) {
      return;
    }
    ready ??= init();
    await ready;

    let sorted: string;
    try {
      sorted = format(code, { ...resolved, language });
    } catch (error) {
      // Broken input is the job of other tools to report; don't fail the build.
      warn(`skipped ${file}: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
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
    name: 'vite-plugin-annealer',
    // Receive the raw source before Vue or CSS plugins transform it.
    enforce: 'pre',

    configResolved(config) {
      serving = config.command === 'serve';
    },

    async transform(code, id) {
      // Ids with a query (`App.vue?vue&type=style&index=0`, `?raw`, …) carry
      // only part of the file or a different view of it; writing that back to
      // the file would destroy it. Virtual modules start with `\0`.
      if (id.includes('?') || id.startsWith('\0')) {
        return;
      }
      await check(code, id, message => {
        this.warn(message);
      });
    },

    // The dev server serves HTML entries without `transform` (a build sends
    // them through it), so check them here only while serving.
    transformIndexHtml: {
      order: 'pre',
      async handler(html, { filename }) {
        if (!serving) {
          return;
        }
        await check(html, filename, message => {
          console.warn(`${LOG_PREFIX} ${message}`);
        });
      }
    }
  };
}

export default annealerPlugin;
