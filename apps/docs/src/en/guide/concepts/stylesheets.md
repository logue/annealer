---
description: How annealer orders CSS, SCSS, Sass and Less declarations by property group, where vendor prefixes go, and how to include style attributes.
---

# Stylesheets

Stylesheet declarations are ordered by **property groups**, the same way attributes are: groups such as `border` (`border`, `border-*`, `outline`, …) or `font` (`font`, `font-*`, `line-height`, …) are listed in output order.

**Grouped, not sorted (by default).** The difference from attribute groups is that, by default, declarations are **not sorted within a group**: they keep their source order. Reordering inside a group can change the result (`border: 0` after `border-color` resets the color; swapping them doesn't), so groups have no `sort` key. To sort within groups anyway, set `declarationOrder` (malva's `smacss`, `concentric` or `alphabetical`) in the stylesheet order.

```css
/* before */
a {
  font-weight: bold;
  color: red;
  border-color: blue;
  font-size: 1px;
  border: 0;
}
/* after (built-in `default` order) */
a {
  border-color: blue;
  border: 0;
  font-weight: bold;
  font-size: 1px;
  color: red;
}
```

**Only the order changes.** Declarations are moved exactly as written. Whitespace, indentation, quotes, color case, numbers, comments and blank lines are left alone: formatting is the job of a formatter such as Prettier or Oxfmt.

## Stylesheet orders

The groups live in a **stylesheet order**, a YAML file of its own, separate from the attribute profiles (like [class orders](../features/class-order.md)). One stylesheet order serves every place stylesheets appear:

- Standalone `.css`, `.scss`, `.sass` (indented syntax) and `.less` files use the order the attribute profile names in `stylesheet.order`. The built-in profiles name `default`, which also applies when a profile has no `stylesheet` section.
- `<style>` blocks in HTML and Vue (including `lang="scss"`, `"less"` and `"sass"`) and opt-in `style` attributes use the order the attribute profile names in `stylesheet.order`.

annealer ships one built-in stylesheet order, `default` (`crates/annealer/stylesheet-orders/default.yaml`). Pick another one with `--stylesheet-order` (CLI) or `stylesheetOrder` (JavaScript); it overrides the profile's `stylesheet.order`.

```yaml
# yaml-language-server: $schema=../schema/stylesheet-order.schema.json
schemaVersion: 1
name: default
vendorPrefix: start
groups:
  - name: custom-properties
    match: [--*]
  - name: positioning
    match: [position, inset, inset-*, top, right, bottom, left, z-index, float, clear]
  # display, flex-grid, sizing, margin, padding, overflow, border,
  # background, font, text, other (fallback), effects, motion
```

| Key                | Type                                                  | Default                          | Description                                                                                                                               |
| ------------------ | ----------------------------------------------------- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `schemaVersion`    | `1`                                                   | –                                | Format version. Required.                                                                                                                 |
| `name`             | string                                                | –                                | Name. Required.                                                                                                                           |
| `description`      | string                                                | –                                | Human-readable description.                                                                                                               |
| `vendorPrefix`     | `alongside` \| `start`                                | `alongside`                      | Where vendor-prefixed declarations go. See [below](#vendor-prefixes-vendorprefix-start).                                                  |
| `runBoundary`      | `non-declaration` \| `non-declaration-and-empty-line` | `non-declaration-and-empty-line` | What ends a run of declarations ordered as a unit. By default a blank line does; `non-declaration` orders across blank lines, which stay. |
| `declarationOrder` | `smacss` \| `concentric` \| `alphabetical`            | – (off)                          | Sort within each group, in one of malva's orders. Off by default: declarations keep their source order within a group.                    |
| `groups`           | group[]                                               | –                                | Property groups in output order: `name`, `match`, `fallback`. Exactly one fallback group. Required.                                       |

Patterns are matched against the **lowercased property name without its vendor prefix**: an exact name or a `prefix*`. An exact name beats any prefix, and a longer prefix beats a shorter one. Unmatched properties go to the fallback group.

The JSON Schema is at `crates/annealer/schema/stylesheet-order.schema.json`.

## What moves, and what doesn't

Only declarations with a literal property name move, within a **run** of consecutive declarations. These stay where they are and end the run around them, in every syntax:

- comments, and blank lines (unless `runBoundary: non-declaration`);
- nested rules and at-rules (`&:hover { … }`, `@media`);
- SCSS/Sass variables (`$x: 1px`) and Less variables (`@x: 1px`);
- `@include`, `@extend`, Sass `+mixin`, Less mixin calls (`.mixin();`);
- Sass nested properties (`font: { family: x; }`);
- names built with interpolation (`#{$side}-top`, `@{side}-top`);
- declarations covered by a [disable directive](../features/disable-directives.md).

So comments and the groups they label stay intact, and nothing moves across a statement whose meaning depends on its position.

```scss
.a {
  color: red;
  $x: 1px; // ends the run: `color` stays above
  font-size: $x;
  display: block; // ← moves before `font-size`
  @include m; // ends the run
  margin: 0;
  position: relative; // ← moves before `margin`
}
```

## Vendor prefixes: `vendorPrefix: start` {#vendor-prefixes-vendorprefix-start}

Vendor-prefixed declarations (`-webkit-…`, `-moz-…`) are treated as separate from standard properties. They are dialects, and many were never standardized. With `start`, they go **before** the other declarations of the same run, in plain alphabetical order, with no grouping by property. With `alongside`, they join the group of the unprefixed property, in source order.

Why `start` and not `end`: a prefixed property is often an alias of the standard one, and the later declaration wins. Putting prefixes last could let a dialect override the standard value (for example, `-webkit-border-radius` with two values). `start` keeps the standard property last, as Autoprefixer's output does.

## Static `style` attributes (opt-in) {#static-style-attributes-opt-in}

`stylesheet.styleAttribute: true` in an attribute profile also orders the declarations inside static `style` attributes. It is off in both built-in profiles.

- Declarations are moved as written; spacing and a missing trailing `;` don't change.
- Bound `:style` is never touched.
- Values are left as written when they are unquoted, contain template syntax, `{}`, `<` or `&`, or don't parse as plain declarations.
