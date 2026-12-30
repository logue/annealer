# annealer — Plan

This file records the design and its rationale. Items marked **Done** are
implemented (details in PROGRESS.md); **Partly done** and **Planned** items say
what is left. Everything still open is listed under "Open items".

## Background

### 1. Attribute order is a readability and code-review problem, not a cosmetic one

When multiple contributors (or the same author at different times) edit the same
component, attributes get added, removed, and rewritten. Without a consistent
ordering rule, these edits produce diffs that pull in unrelated lines just because
the attribute list happened to be reshuffled. A stable, rule-based order keeps
diffs limited to what actually changed, which directly reduces the cognitive load
of code review.

### 2. HTML is a markup language whose attributes carry different semantic weight

HTML attributes are not an unordered bag of strings. Some define what an element
_is_ (component name, `is`); some control its state or behavior (`v-if`,
`v-model`, `disabled`); some supplement its meaning for a reader (`title`, `alt`);
some carry meaning to external systems (`aria-*`). Sorting attributes purely
alphabetically, or leaving them in whatever order they were typed, discards this
semantic structure. Attribute order should make an element's semantic structure
legible in the source, not just in the rendered output.

This is not a novel idea — the official Vue.js Style Guide already encodes it as
a 10-tier priority list (Definition → List Rendering → Conditionals → Render
Modifiers → Global Awareness → Unique Attributes → Two-Way Binding → Other
Attributes → Events → Content). `annealer` generalizes this same
priority-by-meaning approach beyond Vue templates, to plain HTML and to
stylesheets.

### 3. Attribute grouping should follow three semantic roles

- **State-bearing attributes** (`width`/`height`, `disabled`, `v-if`, …) — define
  an element's state or behavior.
- **Meaning-supplementing attributes** (`title`, `alt`) — help a reader understand
  the element's content.
- **Meaning-propagating attributes** (`aria-*`) — communicate meaning to external
  systems (assistive technology) through an accessibility API.

Notably, the third category mirrors a distinction the WAI-ARIA specification
itself makes official: `aria-*` attributes are formally split into _properties_
(don't change during use) and _states_ (do change during use). The proposed
grouping isn't an arbitrary preference — it surfaces a semantic structure the
underlying specs already define.

### 4. Stylesheets deserve the same treatment

CSS properties likewise fall into different roles — layout, appearance, and
state-dependent presentation. The same priority-by-meaning principle that applies
to HTML attributes should apply to stylesheet property order.

### 5. No existing tool in the Rust toolchain does this

Biome, rslint, oxlint, oxfmt, and markup_fmt were all evaluated. None of them
reorders Vue/HTML attributes by semantic meaning:

- Biome's `useSortedAttributes` (HTML variant) uses a fixed, undocumented
  category split, doesn't correctly place non-directive attributes like `id`
  against the Vue Style Guide's own stated order, and shares its underlying
  infrastructure with a known regression (duplicate/dropped attributes).
- rslint has no plans to support Vue at all (maintainer decision).
- oxlint's native Vue rules are semantic/correctness rules only; no
  attribute-order rule exists.
- oxfmt cannot reach template markup by design — the current community
  integration path (`oxlint-vue`) blanks out everything outside `<script>` to
  preserve byte offsets before handing the file to oxfmt.
- markup_fmt formats Vue/Svelte/Astro templates but has no attribute-reorder
  option in its configuration surface.

`malva` (also by the markup_fmt author) has a configurable `declarationOrder`,
and annealer originally delegated CSS property order to it. It no longer does:
sorting every declaration, including within what are really groups
(`border` and `border-color`), can change the result. annealer now groups
stylesheet declarations itself with a **stylesheet order** (see
"Stylesheet order" below) and keeps source order within each group.
**The gap `annealer` fills is semantic grouping — of attributes, and of
stylesheet declarations by property.**

### 6. Superset of `vue/attributes-order` (eslint-plugin-vue)

`annealer`'s default Vue profile starts from the same priority list
`eslint-plugin-vue`'s `vue/attributes-order` rule uses (`DEFINITION` →
`LIST_RENDERING` → `CONDITIONALS` → `RENDER_MODIFIERS` → `GLOBAL` →
`UNIQUE`/`SLOT` → `TWO_WAY_BINDING` → `OTHER_DIRECTIVES` → `OTHER_ATTR` →
`EVENTS` → `CONTENT`). Projects migrating away from ESLint keep the same
default ordering behavior out of the box.

On top of that baseline, `annealer` adds what `vue/attributes-order` doesn't
cover:

- **Same-name clustering** of static and bound forms of the same attribute
  (`class` next to `:class`) — `vue/attributes-order` doesn't do this; a
  competing proposal (eslint-plugin-vue#1728) even argues for separating
  static and dynamic attributes into different groups instead.
- **`aria-*` sub-ordering** (role → name → description → property → state,
  following the WAI-ARIA properties/states split) — `vue/attributes-order`
  treats all `aria-*` as an undifferentiated part of `OTHER_ATTR`.
- **Plain HTML support**, for projects with no Vue templates at all —
  `vue/attributes-order` only operates on Vue SFCs.
- **Stylesheet property grouping** (its own stylesheet order) — entirely outside
  `vue/attributes-order`'s scope.

`annealer` is not a replacement for `vue/attributes-order`; it inherits its
design and extends its reach to plain HTML, CSS, and finer-grained semantic
categories. For teams dropping ESLint in favor of rslint/oxlint, it's the
direct successor that keeps this specific piece of functionality alive.

## Goal

Given HTML-like markup as input, produce formatted markup with attributes
reordered by semantic meaning, according to a swappable, YAML-defined profile.
Given a stylesheet (CSS/SCSS/Sass/Less), group its declarations by property
according to a swappable, YAML-defined stylesheet order.

## Scope

- **Done.** Tag-attribute reordering for HTML and Vue 3 SFC `<template>` blocks, via a
  lexer-level approach (no DOM/XML tree construction — see Architecture).
- **Done.** Attribute normalization the pipeline no longer has elsewhere: `v-bind:` →
  `:`, `v-on:` → `@`, camelCase → kebab-case attribute names.
- **Done.** Multiline-tag layout rules equivalent to `vue/html-closing-bracket-newline`
  and `vue/multiline-html-element-content-newline` (closing bracket alone on
  its own line, content on its own line, when a tag's attributes force it to
  wrap), following the corresponding `eslint-plugin-vue` rules rather than
  providing general-purpose indentation.
- **Done.** CSS/SCSS/Sass/Less declaration grouping by property (stylesheet order),
  inside `<style>` blocks, static `style` attributes (opt-in) and standalone
  stylesheets.
- **Done.** Value ordering (opt-in): reordering the tokens inside a static
  `class` attribute, and the declarations inside a static `style` attribute, by
  a profile-defined order. See "Value ordering".
- **Done.** Disable directives (`annealer-disable`, `annealer-enable`,
  `annealer-disable-next-line`) in markup and stylesheet comments. See
  "Disable directives".
- Svelte support is out of scope for the initial release (low priority; the
  HTML-first, profile-based architecture should make it a follow-on addition
  rather than a redesign).

## Non-goals

- Whitespace-insignificant reflow of text nodes (left to the surrounding
  formatter, e.g. `rs fmt`/Prettier, for line width and indentation). General
  indentation is not annealer's responsibility; Vue's specific layout rules
  are the exception because they follow `eslint-plugin-vue`.
- Vue 2 compatibility (`.sync`, `.native`, and other deprecated syntax are not
  targeted).
- General-purpose HTML/CSS validation.
- Handling deprecated or obsolete markup (`<xmp>`, `<center>`, `<font>`,
  `<marquee>`, presentational attributes such as `bgcolor`, …). annealer never
  warns about, removes, or replaces it. Such markup is parsed only as far as
  formatting the surrounding document correctly requires (e.g. `<xmp>` content
  is raw text, so tags inside it are left untouched). Detecting it is the job of
  a linter or validator.
- XML-based formats such as XAML, SVG, MathML, and RDF are currently preserved
  as written, with one exception. In HTML and Vue templates this covers
  `<svg>`, `<math>`, namespace-prefixed elements (`<rdf:RDF>`) and elements
  whose `xmlns` is not XHTML, from start tag to end tag. The only rule applied
  there is that namespace declarations come first (`xmlns`, then `xmlns:*`). A
  future direction is to format them individually as XML rather than apply HTML
  rules. This could cover standalone documents and, for XML embedded in HTML,
  run after HTML formatting by extracting and formatting the XML regions
  separately. The implementation must account for whitespace-sensitive content
  and mixed vocabularies such as HTML inside SVG `foreignObject`. Indentation
  should be read from the calling project's `.editorconfig` and applied through
  an explicit option, without reflowing unrelated surrounding content.
- Twig and Blade are not currently supported, and support is a future
  possibility with no committed schedule. Their template syntax needs to be
  recognized so control-flow blocks and markup are not mistaken for plain
  HTML. If support is added, indentation should follow the calling project's
  `.editorconfig` and be applied through an explicit option, rather than being
  imposed by annealer's own defaults.

## Architecture (done)

```
annealer (lib)  — pure function: format(input: &str, config: &Config)
                    -> Result<String, FormatError>
                  No file I/O. WASM-compatible by construction.
                  Parses CSS/SCSS/Sass/Less with `raffia`.

anyl (bin)      — file I/O, CLI argument parsing, calls the library.
```

Both live in a single crate, `crates/annealer`. It is split only when a real
need for separation appears (avoiding premature abstraction, per prior
experience with template over-engineering).

### Tokenizer

Tag-attribute parsing does not build a DOM or XML tree. It locates the
start-tag range (`<tagname` … `>` or `/>`) and tokenizes the attribute list as
name/value pairs, tracking only quote style. This works identically for plain
HTML and for Vue's non-XML-compliant attribute syntax (`@click`, `#default`,
`v-bind:[dynamic]`), and avoids the whitespace-collapsing and
tag/attribute-name lowercasing that DOM- or XML-based parsing would introduce.

### Category classification

Category assignment is based on the _normalized_ attribute name — binding
prefix (`:`) and modifiers (e.g. `.camel`) stripped before classification.
Same-name clustering (static + bound forms of one attribute) falls out of this
rule automatically rather than requiring special-case logic: the first
occurrence position of a normalized name anchors its cluster. For `class`, the
static form goes before the bound form; other names keep their source order,
since reordering them could change behavior.

`v-bind="object"` spread syntax is treated as a cluster boundary: attributes
are never reordered across a spread, since doing so can change evaluated
order/behavior. The exception is groups marked `spreadSafe` (compile-time
directives that never merge with the spread object).

### Configuration

Profiles (HTML, Vue, …) are plain YAML, not code branches inside
the library. Each profile carries a `schemaVersion` field, since the
config format is as much a public API surface as the Rust function signature
is.

### Stylesheet order

Stylesheet declaration order is a **profile of its own** (a stylesheet order),
not part of the attribute profiles, in the same way as class orders:

- Built-ins live in `crates/annealer/stylesheet-orders/` (`default`), with
  their own schema (`schema/stylesheet-order.schema.json`).
- Attribute profiles only refer to one (`stylesheet.order: default`). It applies
  to `<style>` blocks, `style` attributes and standalone stylesheets (`.css`,
  `.scss`, `.sass`, `.less`) formatted with that profile.
- Without a `stylesheet` section, `<style>` blocks and `style` attributes are
  left alone, while standalone stylesheets use the built-in `default` order.
- `--stylesheet-order` (CLI) and `stylesheetOrder` (JS) override it everywhere.
- **Groups like attributes, but no sort within a group by default.**
  Declarations move group by group (`border`, `font`, …) and keep their source
  order inside a group, since reordering there (`border` vs `border-color`) can
  change the result. Groups have no per-group `sort`; `declarationOrder`
  (malva's `smacss`/`concentric`/`alphabetical`) opts in to sorting within
  every group. For attributes (HTML, Vue) sorting within groups is on; for
  stylesheets it is off by default.
- **SCSS, Sass and Less.** Only declarations with a literal property name move,
  within runs of consecutive declarations. Variables (`$x`, `@x`), `@include`,
  `@extend`, mixin calls, nested rules, nested properties and interpolated
  names stay in place and end the run around them.

### Profile composition (partly done)

How profiles build on each other (`extends`) is **not settled**. The current
`extends` implementation is provisional and may change or be replaced. Loading
profiles from packages is done; see "Package profile references".

Direction being considered:

- The Rust core ships a set of **presets** (built-in profiles, currently
  hard-coded).
- An external **rule YAML** is loaded on top of them and **overrides the
  presets it names**, in order.
- Rule YAML comes in two kinds: one written by whoever **defines** rules (a
  library or framework), and one the **project** that uses them writes.

Decided so far: only the split between the defining side and the using side.
Still open: the file format of each side, how presets are named and selected,
merge semantics, and how files are resolved (Rust CLI, Node.js CLI, and the
WebAssembly API, which has no file system of its own).

## Category tables (done)

The built-in profiles are the source of truth:
`crates/annealer/profiles/html.yaml` and `vue.yaml`. The Vue profile is a
superset of `vue/attributes-order`: it keeps that rule's tiers and applies
same-name clustering and the HTML sub-ordering inside the other-attributes tier.

## Disable directives (done)

Some code must keep its exact form (third-party snippets, deliberate legacy
order). Comments switch annealer off:

```html
<!-- annealer-disable -->
<!-- annealer-enable -->
<!-- annealer-disable-next-line: [reason] -->
```

```css
/* annealer-disable */
/* annealer-enable */
/* annealer-disable-next-line: [reason] */
```

- Only block comments. `//` is not supported because CSS has no line comments.
- `annealer-disable` covers everything after it, up to `annealer-enable` or the
  end of the document. At the top of a document it leaves the file unchanged.
- `annealer-disable-next-line` covers the constructs that start on the next
  line: a start tag (the whole tag, even if it spans several lines, and a
  `<style>` element's content), or a CSS statement (a declaration or a whole
  rule).
- The reason after `:` is optional and ignored by annealer.
- Covered code is kept verbatim and in place. In a stylesheet, covered
  declarations also stay where they are when their neighbors are sorted.
- Markup comments apply to markup (and whole `<style>` elements); CSS comments
  apply inside the stylesheet they appear in.
- A comment that starts with `annealer-` but is not a known directive (e.g. a
  typo such as `annealer-disabel`) is an error, not silently ignored.

## Value ordering (done)

Attribute order is one axis; the order of values inside an attribute is
another. The demand is not specific to Tailwind: any class-based CSS framework
(Bootstrap, Tailwind, a project's own utility set) benefits from a fixed,
rule-based class order, for the same diff-stability reason as attributes.

### Principles

- **Static values only.** Bound attributes (`:class`, `:style`, `v-bind:*`) hold
  expressions, not values; annealer never looks inside them. This differs from
  `eslint-plugin-tailwindcss` (`classnames-order`) and
  `prettier-plugin-tailwindcss`, which also sort string literals inside
  `:class` expressions and `clsx()`-style calls.
- **Library-agnostic mechanism, library-specific profiles.** The class order is
  plain profile data, like attribute groups, not a code branch. This is the
  first concrete case of library-specific rule profiles.
- **Class order is owned by the library, not by annealer.** A framework's
  canonical class order is a design decision of that framework. annealer
  provides the mechanism and the profile format; for Bootstrap, the stance is to
  propose the mechanism upstream (Bootstrap 6 is in development) with a draft
  profile, so that Bootstrap itself defines and maintains the order. Tailwind's
  order is already defined by Tailwind (its engine); annealer ships a YAML
  approximation of it (`tailwind`). An experimental, unofficial `bootstrap`
  order for Bootstrap 6 is built in as the draft; the proposal is **planned**.
- **The profile format is a public contract.** Since third parties are meant to
  author and ship profiles, `schemaVersion`, the JSON Schema, and documentation
  of the format must be stable before the proposal. Profiles distributed outside
  annealer are loaded with `plugin` (done; see "Package profile references").
- **Approximate, self-contained order.** The official Tailwind order is derived
  from the project's own Tailwind build (v4 `@theme`/custom utilities, v3
  `tailwind.config.js`), which only Tailwind itself can compute. annealer
  defines the order in YAML instead: close to the official order for standard
  utilities, but custom utilities are not known. No JS runtime is required.
- **Never change meaning.** Reordering classes doesn't change CSS semantics.
  Duplicate classes are kept (removing them is a lint concern), and unknown
  classes are never dropped.

### Library profile discovery (planned)

The policy is decided; the implementation is not done yet.

- **Detected by `annealer.yaml` in the package.** A package provides a library
  profile when its package root contains an `annealer.yaml`. The presence of
  that file is the only signal. annealer does not use package-name conventions
  or guess from the package contents.
- **Transitive dependencies are out of scope by default.** Only the project's
  direct dependencies are scanned. A transitive dependency is included only when
  a library author opts in to it explicitly (e.g. a UI kit built on Bootstrap
  declares in its own `annealer.yaml` that it carries Bootstrap's profile). A
  package somewhere deep in the tree doesn't mean the project's markup uses its
  classes.
- **Detection and application are separate.** Detection only finds candidates
  and reports them. A profile is applied only when the user names it explicitly
  in their config. Installing or updating a dependency must never change
  annealer's output by itself.

### Package profile references (done)

The `plugin` key. It builds on "Library profile discovery" above: discovery finds
candidates, and a reference is the explicit step that applies one.

```yaml
# annealer.yaml of the project
schemaVersion: 1
name: my-app
extends: vue
plugin:
  - vue-codemirror6
  - vue-vrm@1 # wins over vue-codemirror6; only while its rules are 1.x
```

- **Source.** A package ships a profile as `node_modules/<package>/annealer.yaml`.
- **Selection.** The project names the package in its own profile. The named
  package's `annealer.yaml` is then loaded and overrides what came before it.
- **Version pin.** A reference may end in `@<version>` (`<package>@<version>`).
  The version is the `version` declared in the package's `annealer.yaml`,
  which is separate from the npm package version, so a profile change can be
  held back even when the package itself is updated. Without a pin the
  installed profile is used. A pin matches by leading components (`@1`
  matches `1`, `1.2`, `1.2.3`). If the installed profile's version does not
  match, annealer warns and does not apply that profile.
- **Order.** References are applied in order and the last one loaded wins.

Still open: naming packages in the bundler plugin options as well, and how this
relates to the rule YAML split in "Profile composition".

### How it works

- **`class`**: classes are ranked by the CSS properties they set, with Tailwind's
  comparison. The class order is its own swappable profile
  (`class-order.schema.json`), so it combines with any attribute profile without
  `extends`. Unknown classes go to `start` (default) or `end`; whitespace is kept
  in place. See `apps/docs/src/*/guide/features/class-order.md`.
- **`style`** (`stylesheet.styleAttribute`, off by default): declarations are
  moved as written. Values that don't parse as plain declarations (e.g.
  server-side template syntax) are left untouched.

## Open items

- Profile composition: the final design of `extends` and of the two kinds of rule
  YAML. See "Profile composition".
- Naming packages in the bundler plugin options. See "Package profile references".
- Library profile discovery.
- Per-tag and per-component overrides for library-specific rules.
- Proposing the class order mechanism to the Bootstrap project.
- Infix breakpoints (`col-md-6`, `d-lg-none`) as an axis of their own in class
  orders; for now they can only be ranked through patterns.
- Svelte profile.
- Formatting embedded and standalone XML, and Twig/Blade support (see
  "Non-goals"; no committed schedule).
