# PROGRESS.md

## Phase 1: Rust MVP (`crates/annealer`)

- [x] Cargo workspace at repo root, single crate `crates/annealer` (lib + `anyl` bin)
  - The workspace wrapper only keeps Rust out of the TS `src/`; it is still one crate.
  - `clap` is behind the default `cli` feature; the library builds for
    `wasm32-unknown-unknown` with `--no-default-features`.
- [x] YAML profiles (`schemaVersion: 1`, `deny_unknown_fields`) with built-in `html` and `vue`
- [x] Lexer-level start-tag tokenizer (no DOM); raw-text elements, comments,
      `{{ }}` interpolations, SFC `<script>`/custom blocks/non-HTML `<template lang>` skipped
- [x] Classification by normalized key, most-specific pattern wins (exact > longest `prefix*`)
- [x] Same-name clustering, `v-bind="obj"` spread boundaries
- [x] Normalization: `v-bind:` → `:`, `v-on:` → `@`, camelCase → kebab-case on component props
- [x] Layout: closing bracket of multiline tags on its own line; one attribute per line in multiline tags
- [x] `<style>` / `.css` / `.scss` property order via `malva` (`declarationOrder: smacss`)
      — superseded by stylesheet orders (Phase: stylesheet order, below)
- [x] CLI `anyl`: stdout / `--write` / `--check`, `--profile <name|path>`, stdin with `--language`
- [x] Tests: 9 unit + 26 integration (every case checks idempotence) + doctest

## Phase 1.5: Profile schema

- [x] JSON Schema (draft-07) at `crates/annealer/schema/profile.schema.json`
  - Built-in profiles reference it with a `yaml-language-server` modeline;
    `redhat.vscode-yaml` added to the recommended VS Code extensions.
- [x] `stylesheet` split into annealer-owned keys (`declarationOrder`,
      `declarationOrderGroupBy`) and a `malva:` passthrough. Unknown malva
      keys are rejected, so typos no longer disappear silently.
- [x] Tests keep schema and loader in agreement (valid and invalid cases,
      malva key list). Two rules draft-07 can't express (exactly one fallback
      group, unique group names) are enforced only by the loader.
- [x] `layout.selfClosing` (`void` / `normal` / `component`: `always` | `never` | `preserve`)
  - Both profiles: `void: always` (`<br />`). Vue profile also sets `normal` and
    `component` to `always` (`<div />`, `<MyComp />`).
  - `normal`/`component` apply in Vue templates only (`<div />` is an unclosed
    start tag in plain HTML). Whitespace-only content counts as empty, except
    in `pre`/`textarea`. SFC top-level blocks are never touched.
- [x] `stylesheet.vendorPrefix: start` (both profiles): vendor-prefixed
      declarations are treated as separate from standard properties (dialects,
      often never standardized). They go before the other declarations of the
      same run, in plain alphabetical order, with no grouping by property.
  - Not `end`: prefixed properties are often aliases of the standard one and
    the later declaration wins. Putting them last could let a dialect override
    the standard value (e.g. `-webkit-border-radius` with two values). The
    `start` position keeps "standard last", like Autoprefixer's output.
  - malva has no such option (it sorts by the unprefixed name), so annealer
    re-parses malva's output with raffia and moves only those declarations.
    Runs match malva's own sort units. A run is left alone if a comment sits
    between its declarations. Applies only when `declarationOrder` is set.
- [x] Schema `$id`: `https://github.com/logue/annealer/raw/refs/heads/main/crates/annealer/schema/profile.schema.json`

## Disable directives

- [x] `annealer-disable` / `annealer-enable` / `annealer-disable-next-line: reason`
      in `<!-- -->` (markup) and `/* */` (stylesheets); see PLAN.md
- [x] Unknown `annealer-*` directives are errors
- [x] CSS: covered statements are kept verbatim and in place via internal
      markers passed to malva (`malva-ignore` can't take a reason and doesn't
      stop sorting)

## Phase 2

- [x] `vue/multiline-html-element-content-newline` equivalent: `layout.contentNewline`
  - An element is multiline when its end tag starts on a later line than its
    start tag (the ESLint rule's definition). Its content then starts and ends
    with exactly one line break (`allowEmptyLines: true` keeps blank lines).
    Empty elements are left alone.
  - `ignore` defaults to the rule's defaults: `pre`, `textarea` and inline
    elements. Everything inside an ignored element is left alone too.
  - Needs the end tag, so the scanner now keeps a stack of open elements.
    Unclosed HTML elements (`<li>` without `</li>`) are closed implicitly by
    an ancestor's end tag and are not touched.
  - Only line breaks are added; indentation is not re-flowed (non-goal). The
    new line takes the attribute indentation of a multiline start tag, else
    the first deeper content line, else the tag's indentation plus two spaces
    (a tab if the tag is indented with tabs).
  - Moving content to a new line changes the indentation of the line that a
    nested tag's closing bracket aligns to, so the document is formatted again
    until stable (at most 4 passes; normally 2).
  - With `closingBracketNewline`, a start tag whose attributes fit on one line
    keeps `>` on that line (`singleline: never` of
    `vue/html-closing-bracket-newline`), e.g. Prettier's `title="t"\n  >text`.
    Whitespace inside a tag is never significant.
- [x] Less and Sass (indented syntax) in `<style lang="less|sass">` and `.less`/`.sass` files
  - Disable directives work in both. Sass has no `;`, so the internal markers
    go on lines of their own there (malva only honors its ignore comment on
    its own line in Sass).
- [x] WASM + npm wrapper built with the existing Rslib setup, and a demo page with Rsbuild
  - `wasm` Cargo feature (`wasm-bindgen`), built by `packages/annealer/scripts/build-wasm.mjs`
    (`wasm-pack --target web`, `wasm-release` profile: LTO, `opt-level = "s"`)
    into `packages/annealer/src/wasm/` (generated, git-ignored). `pnpm run build`/`dev`/`test`
    run it first (about 2 s when nothing changed).
  - The binary (1.3 MB, 0.65 MB gzipped in the demo bundle) is embedded as
    base64, so `format()` is synchronous and works in Node.js, browsers and
    the UMD build with no asset loading to configure. `init()` instantiates it
    asynchronously ahead of time (optional).
  - JS API: `format(input, { language, profile })`, `init()`,
    `languageFromPath()`, `builtinProfile()`, plus `Language`,
    `FormatOptions`, `Meta`. `profile` is a built-in name or YAML text.
  - Demo: playground with language/profile selection and a custom YAML editor.
- [x] Fixture-based tests: `tests/fixtures/<name>.<ext>` → `<name>.expected.<ext>`
      with an idempotence check; `ANNEALER_UPDATE_FIXTURES=1` rewrites the
      expected files.
  - [ ] The current fixtures are hand-written in the style of typical projects
        (Vue SFC, HTML page, SCSS, Less, Sass). Add samples from real projects.
- [x] Opt-in value ordering for static `style` attributes via malva
      (`stylesheet.styleAttribute`, off in both built-in profiles)
  - Declarations stay on one line; CSS strings use the quote opposite to the
    attribute's; a missing trailing `;` stays missing.
  - Left as written: bound `:style`, unquoted values, values with template
    syntax, comments, `{}`/`<`/`&`, or that don't parse as plain declarations.
- [ ] Upgrade raffia to 0.13 when malva does (0.16 still uses raffia 0.12; see the
      comment in `crates/annealer/Cargo.toml`). Blocked on malva.
- [ ] Svelte profile (follow-on)
- [x] Value ordering for static `class` attributes (profile-defined order), see
      PLAN.md "Value ordering"
  - Class order profiles are their own YAML documents
    (`schema/class-order.schema.json`), so any attribute profile can use any
    class order. Selected with `--class-order`, the JS `classOrder` option, or
    `classOrder` in a profile (built-in name or inline); the first two win.
    Off unless selected.
  - Classes are ranked by the CSS properties they set, with Tailwind v4's
    comparison (unknown classes → variant mask → first differing property in
    `propertyOrder` → more declarations first → name with numeric runs).
    Library-agnostic: Bootstrap utilities also map to properties.
  - Patterns: `*` anywhere, `{name}` value sets (`{number}` built in), most
    specific wins. A `/modifier` is ignored when the class without it matches
    better (`text-lg/7` vs `w-1/2`). `important` and `arbitraryProperties`
    cover Tailwind's `!` and `[prop:value]`.
  - Whitespace stays in place (classes move between separators, as
    `eslint-plugin-tailwindcss` does). Values with template syntax and
    unquoted values are left alone. Bound `:class` is never read.
  - [x] Tailwind: built-in `tailwind` class order, following
        `eslint-plugin-tailwindcss` `classnames-order` (the user's decision,
        2026-10-14: Bootstrap has no rule yet, so use that spec for now).
    - Generated from Tailwind CSS 4.3.3 (default theme) by
      `scripts/generate-tailwind-order.mjs` (`pnpm run generate:tailwind`;
      `tailwindcss` is a dev dependency). Re-run it when Tailwind changes.
    - The same script writes `tests/class-order/tailwind.tsv`: 3,000 random
      class lists sorted by Tailwind's own `getClassOrder`. All match.
    - Not known: a project's own theme and utilities. Values that match no
      other rule fall back to the color rule (`bg-brand-500` sorts as a
      color); `@utility` classes are unknown.
    - Deviation: `removeDuplicates: false`. The plugin removes duplicates by
      default; PLAN.md says removing classes is a lint concern. Supported as
      an option.
    - [x] Duplicate removal as a standalone option (2026-10-27, for annealer
          used alone): `--remove-duplicate-classes` / `--keep-duplicate-classes`,
          `Config::remove_duplicate_classes`, JS `removeDuplicateClasses`.
          Overrides the class order's `removeDuplicates`; works without a
          class order (source order kept, only repeats dropped). Static
          `class` only.
  - [ ] Bootstrap: draft profile + proposal to the Bootstrap project (v6), so
        Bootstrap owns the order; needs a stable, documented profile format first.
        Infix breakpoints (`col-md-6`) are not their own axis yet.
- [ ] Library-specific rule profiles, built on the same mechanisms (groups,
      `layout.selfClosing`, normalize). Likely needs profile composition
      (`extends`) and per-tag/per-component overrides.

- [x] CSS strings prefer single quotes (user's decision, 2026-10-27: Prettier
      and oxc default to them, and a font name in a double-quoted `style`
      attribute needs them anyway). annealer defaults malva's `quotes` to
      `prefer-single` (malva: `always-double`); the built-in profiles also
      state it. Double quotes remain where single quotes would need escapes.

- [x] `selfClosing.normal`/`component` and `contentNewline` are opt-in
      (user's request, 2026-10-27: they rewrite markup beyond attribute and
      class order). `selfClosing.void` (`<br />`, `<hr />`, `<wbr />`) always
      applies (user's decision, same day).
  - Both rules take `enabled` (default `true`, so existing custom profiles
    keep working). The built-in profiles keep their values with
    `enabled: false`. `selfClosing.enabled` covers `normal`/`component`
    only, so the HTML profile has no `enabled` there.
  - Turned on with `--self-closing` / `--content-newline`, the JS options
    `selfClosing` / `contentNewline`, or `Config::with_self_closing` /
    `with_content_newline`; these override the profile. `--no-…` / `false`
    turn them off. `contentNewline` on a profile without the key uses its
    defaults; `selfClosing` without values is a no-op (all `preserve`).
  - Fixture tests run with both rules on, so the expected files are unchanged.
  - Demo: two checkboxes.

- [x] Docs: "Using with other tools" (Rslint/`rs fmt`, oxlint/oxfmt, Biome
      config examples) and "Limitations" pages, en/ja (2026-10-27). Checked
      with Prettier 3.9, oxfmt 0.74, oxlint 1.89, Biome 2.6.
  - [ ] Found while checking: malva keeps comma-separated values
        (`transition`, `font-family`) on one line where Prettier/oxfmt/Biome
        break them, and no malva option changes that. `anyl` → formatter is
        stable, but `anyl --check` alone fails on formatter output. Options:
        an order-only check mode, or leaving layout to the formatter.

- [x] Stylesheet line width override (2026-10-27): `--print-width <N>`,
      `Config::print_width`, JS `printWidth` set `stylesheet.malva.printWidth`
      for stylesheets and `<style>` blocks without copying the profile. Default
      stays 80 (Prettier/Biome); oxfmt users pass 100. Pipeline
      `anyl --print-width 100` -> oxfmt verified stable. The malva comma-list
      layout difference is separate and still open
      (seen in both directions: an 81-column `transition` stays on one line,
      while `font-family` goes one per line where Prettier fills lines).

## Decisions made during implementation (please confirm)

1. **HTML profile order (agreed).** The plan's table had no place for
   unmatched attributes or for `alt`/`title`. The order is
   id → class → supplementary (`alt`, `title`, `placeholder`) → semantic
   (`type`, `href`, `src`, `srcset`) → key-value (`name`, `value`, `content`)
   → dimensions (`width`, `height`) → other (state: `disabled`, `checked`, …)
   → ARIA → data → events.
   - Supplementary attributes describe the element, so they follow `id`/`class`
     (kept together as the common idiom).
   - ARIA stays near the end: it carries extra metadata that `alt`/`title`
     can't express, rather than the primary description.
   - The Vue profile uses the same order inside its other-attributes tier.
2. **Cluster order: static before bound applies to `class` only.** For other
   names, the source order is kept inside the cluster. Vue merges `style`
   with the later declaration winning, and for other duplicate names it keeps
   only one of them, so reordering those could change behavior.
3. **`spreadSafe` groups.** Compile-time directives (`is`, `v-for`, `v-if`/…,
   `v-pre`/`v-once`, custom directives) never merge with a `v-bind` spread
   object, so they are moved across spreads. Everything else stays inside
   its segment.
4. **One attribute per line in multiline tags.** If attributes kept their
   original line positions, reordering could put two attributes on one line.
   The rule matches the `vue/max-attributes-per-line` multiline default and can
   be switched off per profile (`layout.oneAttributePerLine`).
5. **Vue tier 8 is split** into `other-directives` (before) and the other
   attribute groups, matching `vue/attributes-order`'s default
   `OTHER_DIRECTIVES` → `OTHER_ATTR`.

6. **`void: always` differs from `vue/html-self-closing`'s default**
   (`html.void: never`). Projects that keep that ESLint rule need
   `html.void: always` there, or `void: never` in the annealer profile.

7. **`contentNewline` is defined in the HTML profile too** (off by default,
   like `selfClosing`). Block-level content whitespace at the start and end of an element
   is not rendered, and the ignore list covers the elements where it can be.
8. **The npm package embeds the WebAssembly binary** (base64) instead of
   shipping a separate `.wasm` file. Trade-off: about 33% more bytes before
   compression, in exchange for a synchronous API and no bundler/loader setup.

## Open questions resolved

- `v-model` vs a plain `value`: never clustered. The key `v-model` differs from `value`.
- Profile strictness: unknown keys are rejected at parse time (`deny_unknown_fields`).
- `malva` pinning: loose range `0.16`.

## Stylesheet order (2026-11-23)

- [x] Stylesheet declaration order split out of the attribute profiles into an
      independent **stylesheet order** profile: built-in `default`
      (`crates/annealer/stylesheet-orders/default.yaml`), its own JSON Schema,
      `StylesheetOrder` in the crate.
- [x] Declarations move group by group (property families: positioning,
      display, flex-grid, sizing, margin, padding, border, background, font,
      text, …) and are **not sorted within a group by default**.
      `declarationOrder` (malva's orders) opts in to sorting within groups.
- [x] `html`/`vue` refer to the stylesheet order with `stylesheet.order`.
      Standalone `.css`/`.scss`/`.sass`/`.less` use the order of the profile
      they are formatted with, or `default` when it has none.
- [x] `--stylesheet-order` (Rust CLI and Node CLI), `stylesheetOrder` (JS),
      `builtinStylesheetOrder()`.
- [x] SCSS/Sass/Less: variables, `@include`/`@extend`, mixin calls, nested
      properties and interpolated names stay in place (tests added).
- [x] `declarationOrder` moved into the stylesheet order (off by default);
      `declarationOrderGroupBy` replaced by `runBoundary`.
- [ ] Review the built-in `default` groups (membership and order).

## Package profile references: `plugin` (2026-12-09)

- [x] `plugin` key in profiles: a package name or a list of them. Each names
      `node_modules/<package>/annealer.yaml`, found next to the naming profile
      or in a parent directory. Layers: `extends` bases, then the plugins in
      order (last wins), then the profile itself; merged like `extends`.
- [x] Each profile is merged once: a base shared by several layers (`extends:
vue` in a project and in each plugin) is skipped after its first use, so
      it doesn't undo what came in between. This also changes diamond
      `extends` chains, which used to re-apply the shared base.
- [x] Rust CLI (`FileResolver` in `anyl.rs`), Node CLI and the bundler plugin
      (`pluginResolver`, kept in sync between `packages/annealer/src/cli/` and
      `packages/unplugin/src/`), JS `format` option `resolvePlugin(name, from)`.
- [x] Schema (`plugin`; a profile with `plugin` may be partial), tests
      (`crates/annealer/tests/plugin.rs` with `tests/plugin/`, unit and JS tests).
- [x] Playground: "Plugins example" profile and "Component plugins" sample
      (vue-codemirror6's own profile, a stand-in for vue-vrm's).
- [x] Documentation (en, ja, zh): profile, JavaScript, bundler and CLI references; Library profiles status.
- [x] `@<version>` pins on `plugin` entries, matched against the package
      profile's own `version` (not the npm version) by leading components.
      A mismatch skips the package with a warning (`Profile::warnings`,
      `onWarning` in JS, stderr in both CLIs, printed once by the bundler
      plugin). `version` is validated in every layer and never inherited.

## Embedded XML excluded from the HTML rules (2026-12-19)

- [x] `<svg>`, `<math>`, namespace-prefixed elements and elements with a
      non-XHTML `xmlns` are copied as written, content included, in HTML and
      Vue templates. They used to be formatted with the HTML rules.
- [x] Only XML rule for now: namespace declarations come first in each start
      tag, `xmlns` before `xmlns:*`.
- [ ] Further XML rules (see the Non-goals in PLAN.md).
