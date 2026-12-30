import type { Language } from '@/types/Language';

/** Options for `format`. */
export type FormatOptions = {
  /** Input language. */
  language?: Language;
  /**
   * A built-in profile name (`html`, `vue`) or the YAML text of a profile.
   * Defaults to the built-in profile for `language`.
   */
  profile?: string;
  /**
   * Order of the classes in static `class` attributes: a built-in class order
   * name (`tailwind`, `bootstrap`) or the YAML text of a class order. Overrides the
   * profile's `classOrder`; by default classes keep their order.
   */
  classOrder?: string;
  /**
   * Order of stylesheet declarations (CSS, SCSS, Sass, Less, `<style>`,
   * `style`): a built-in stylesheet order name (`default`) or the YAML text of
   * a stylesheet order. Overrides the profile's `stylesheet.order`;
   * without either, standalone stylesheets use `default`.
   */
  stylesheetOrder?: string;
  /**
   * Loads the profiles a profile's `plugin` entries name: returns the YAML
   * text of package `name`'s profile (`node_modules/<name>/annealer.yaml`),
   * or `undefined` when it has none. `from` is the package whose profile
   * names `name`, or `undefined` for `profile` itself. Without it, a profile
   * with `plugin` entries is an error.
   */
  resolvePlugin?: (name: string, from?: string) => string | undefined;
  /**
   * Receives problems that don't stop formatting, such as a `plugin` entry
   * skipped because the rule version it pins (`<package>@<version>`) doesn't
   * match the package's profile. Defaults to `console.warn`.
   */
  onWarning?: (message: string) => void;
};

/** Default `format` options. */
export const FormatOptions = {
  language: 'html'
} as const satisfies FormatOptions;
