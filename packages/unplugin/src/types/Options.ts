import type { FormatOptions } from 'annealer';
import type { FilterPattern } from 'unplugin';

/** Format options for the files an `overrides` entry matches. */
export interface AnnealerOverride {
  /** Files this entry applies to. */
  files: FilterPattern;
  /** Files to leave out of `files`. */
  exclude?: FilterPattern;
  /** Merged over the base `formatOptions` (and earlier matching entries). */
  formatOptions: FormatOptions;
}

/** Options of the Annealer plugin. */
export interface Options {
  /**
   * Write the reordered source back to the file. When `false`, files that
   * would change are only reported as warnings.
   * @default false
   */
  fix?: boolean;
  /**
   * Files to process.
   * @default files with an extension Annealer supports (HTML, Vue, CSS, SCSS, Sass, Less)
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
   *
   * The `plugin` packages a `profile` names are read from
   * `node_modules/<package>/annealer.yaml`, looked up from the project root
   * upwards, unless `resolvePlugin` is given. Warnings, such as a `plugin`
   * entry skipped for its version pin, are printed once unless `onWarning`
   * is given.
   *
   * @example
   * formatOptions: { profile: readFileSync('annealer.yaml', 'utf8') }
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
}
