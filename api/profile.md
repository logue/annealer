> For AI agents: the complete documentation index is available at /annealer/llms.txt, the full documentation bundle is available at /annealer/llms-full.txt.

# Profile reference

A profile is a YAML file that defines attribute order, layout rules and stylesheet options. The built-in profiles are in [`crates/annealer/profiles/`](https://github.com/logue/annealer/tree/main/crates/annealer/profiles).

```yaml
# yaml-language-server: $schema=https://github.com/logue/annealer/raw/refs/heads/main/crates/annealer/schema/profile.schema.json
schemaVersion: 1
name: my-profile
description: My attribute order.

normalize:
  directiveShorthand: true

layout:
  closingBracketNewline: true
  oneAttributePerLine: true
  selfClosing:
    void: always
  contentNewline: {}

groups:
  - name: global
    match: [id]
  - name: class
    match: [class]
  - name: other
    fallback: true
  - name: events
    match: [on*]

stylesheet:
  order: default
```

:::tip Editor support
The JSON Schema (draft-07) is at `crates/annealer/schema/profile.schema.json`. With the modeline above and the [YAML extension](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml), VS Code validates and completes profiles.
:::

Unknown keys are errors everywhere in a profile, so typos never go unnoticed.

## Top level

| Key             | Type                | Required | Description                                                                            |
| --------------- | ------------------- | -------- | -------------------------------------------------------------------------------------- |
| `schemaVersion` | `1`                 | yes      | Profile format version.                                                                |
| `name`          | string              | yes      | Profile name.                                                                          |
| `description`   | string              |          | Human-readable summary.                                                                |
| `version`       | integer \| string   |          | Version of this profile's rules, for `plugin` pins. See [Version pins](#version-pins). |
| `extends`       | string \| string\[] |          | Profiles to build on. See [`extends`](#extends).                                       |
| `plugin`        | string \| string\[] |          | Packages whose profile to build on. See [`plugin`](#plugin).                           |
| `normalize`     | object              |          | Attribute name rewrites.                                                               |
| `layout`        | object              |          | Start-tag layout rules.                                                                |
| `groups`        | array               | yes¹     | Attribute groups in output order.                                                      |
| `stylesheet`    | object              |          | Stylesheet formatting. Omit it to leave stylesheets untouched.                         |
| `classOrder`    | string \| object    |          | Class order for static `class` attributes. Omit it to keep classes in their order.     |

¹ Not required with `extends` or `plugin`; the merged profile must have them.

## `extends`

:::warning Under consideration
The design of `extends` is not settled. The plan is for annealer to ship presets and for an external rule YAML to override the presets it names; rule YAML will come in two kinds, one for whoever defines rules and one for the project that uses them. The behavior below is provisional and may change.
:::

Builds a profile on other profiles: a built-in profile name (`html`, `vue`), a path relative to the extending file (CLI only), or a list of them.

```yaml
schemaVersion: 1
name: my-html
extends: [html, ./bootstrap-data.yaml]
```

```yaml
# bootstrap-data.yaml: a partial profile used as a mixin
schemaVersion: 1
name: bootstrap-data
groups:
  - name: bootstrap
    match: [data-bs-toggle, data-bs-target, data-bs-*]
    sort: listed
    before: data
```

The profiles are merged in order, so **the later one wins**: each entry of `extends` overrides the ones before it, and the profile itself overrides them all.

- **Mappings** (`normalize`, `layout`, `stylesheet`, …) merge key by key.
- **Other values** (scalars, lists, `classOrder`) are replaced.
- **`groups` merge by `name`.** A group named like an inherited group updates it key by key; its `match` list is replaced, not appended to, and it keeps its position. A new group is appended at the end.
- **`before` / `after`** name a group to place the group next to, new or inherited. They can name a group from any profile merged before, so a mixin can place its group among the groups of the profile listed before it.

The chain is flattened first: a base that has `extends` of its own brings its bases in front of it. Validation runs once, on the merged result, so a base may be partial (no `groups`, no fallback group). A profile that extends itself, directly or not, is an error.

The JavaScript API has no file system: there, `extends` can only name built-in profiles.

## `plugin`

Builds a profile on the profiles that packages ship: a package name, or a list of them. A package provides its profile as `annealer.yaml` in its package root.

```yaml
schemaVersion: 1
name: my-app
extends: vue
plugin:
  - vue-codemirror6
  - vue-vrm
```

The packages are merged after `extends`, in the order listed, so **the last one listed wins**, and the profile itself overrides them all. They merge the same way as [`extends`](#extends).

- **Lookup.** `node_modules/<package>/annealer.yaml`, in the directory of the profile file or the nearest parent directory that has it. A package named by another package's profile is looked up from that package first. The [bundler plugin](/annealer/api/bundler.md) starts from the project root.
- **Each profile is merged once.** A base that several layers share, such as `extends: vue` in the project and in each package, is merged where it first appears and skipped after that, so it doesn't undo what came in between.
- **A package without `annealer.yaml` is an error.**
- **The JavaScript API** has no file system: give `format()` a [`resolvePlugin`](/annealer/api/javascript.md) function that returns the YAML text.

### Version pins

An entry can pin the version of the package's rules: `<package>@<version>`. The version is the `version` the package's `annealer.yaml` declares, not the npm package version, so a project can keep a rule change out even when it updates the package.

```yaml
# annealer.yaml of the project
plugin:
  - vue-codemirror6@1
```

```yaml
# node_modules/vue-codemirror6/annealer.yaml
schemaVersion: 1
name: vue-codemirror6
version: 1
```

- **Without a pin**, the installed rules are used, whatever their version.
- **A pin matches by leading components.** `@1` matches `1`, `1.2` and `1.2.3`; `@1.2` matches `1.2` and `1.2.3`.
- **Rules of another version are not applied.** annealer warns and goes on without that package; a profile without `version` matches no pin. The CLI prints the warning to stderr, the JavaScript API passes it to `onWarning`.
- **`version` is not inherited.** It describes the file it is in.

## `normalize`

Rewrites applied before classification.

| Key                       | Type    | Default | Description                                                                                        |
| ------------------------- | ------- | ------- | -------------------------------------------------------------------------------------------------- |
| `directiveShorthand`      | boolean | `false` | `v-bind:foo` → `:foo`, `v-on:click` → `@click`.                                                    |
| `hyphenateComponentProps` | boolean | `false` | camelCase attribute names on component tags → kebab-case. Native SVG/MathML elements are excluded. |

## `layout`

See [Layout](/annealer/guide/features/layout.md) for details.

| Key                              | Type                              | Default                            | Description                                                                                                              |
| -------------------------------- | --------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `closingBracketNewline`          | boolean                           | `false`                            | Put the closing bracket of a multiline start tag on its own line.                                                        |
| `oneAttributePerLine`            | boolean                           | `false`                            | One attribute per line in a multiline start tag.                                                                         |
| `selfClosing.void`               | `always` \| `never` \| `preserve` | `preserve`                         | Void elements: `<br />` or `<br>`.                                                                                       |
| `selfClosing.normal`             | `always` \| `never` \| `preserve` | `preserve`                         | Empty non-void elements (`<div />`). Vue templates only.                                                                 |
| `selfClosing.component`          | `always` \| `never` \| `preserve` | `preserve`                         | Empty components (`<MyComp />`). Vue templates only.                                                                     |
| `contentNewline`                 | object                            | off                                | Put the content of a multiline element on lines of its own. `{}` turns it on with the defaults.                          |
| `contentNewline.ignore`          | string\[]                         | `pre`, `textarea`, inline elements | Elements left alone, with everything inside them. Element names match case-insensitively; component names match exactly. |
| `contentNewline.allowEmptyLines` | boolean                           | `false`                            | Keep blank lines before and after the content.                                                                           |

## `groups`

Groups are listed in output order. Exactly one group must be the fallback, and group names must be unique.

| Key          | Type                                   | Default  | Description                                                                                            |
| ------------ | -------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------ |
| `name`       | string                                 | –        | Unique group name. Required.                                                                           |
| `match`      | string\[]                              | –        | Patterns: an exact name or a prefix ending in `*`. Required unless `fallback: true`.                   |
| `sort`       | `source` \| `alphabetical` \| `listed` | `source` | Order within the group: as written, by key, or by the order of `match`.                                |
| `fallback`   | boolean                                | `false`  | Receives every attribute that matches no pattern.                                                      |
| `spreadSafe` | boolean                                | `false`  | Attributes in this group may move across a `v-bind="object"` spread. Only for compile-time directives. |
| `before`     | string                                 | –        | Place the group right before this group. See [`extends`](#extends).                                    |
| `after`      | string                                 | –        | Place the group right after this group. See [`extends`](#extends).                                     |

Patterns are matched against **normalized, lowercased keys**: `foo` for `foo`/`:foo`/`v-bind:foo`, `v-on:click` for `@click`, `v-slot:name` for `#name`, with modifiers stripped. An exact name beats any prefix, and a longer prefix beats a shorter one. See [Attribute order](/annealer/guide/concepts/attribute-order.md).

## `stylesheet`

See [Stylesheets](/annealer/guide/concepts/stylesheets.md) for details.

| Key              | Type             | Default   | Description                                                                                                                                                                                                  |
| ---------------- | ---------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `order`          | string \| object | `default` | Stylesheet order for `<style>` blocks and `style` attributes: a built-in name (`default`) or an inline stylesheet order. See [Stylesheet orders](/annealer/guide/concepts/stylesheets.md#stylesheet-orders). |
| `styleAttribute` | boolean          | `false`   | Also order declarations in static `style` attributes.                                                                                                                                                        |

Without a `stylesheet` section, `<style>` blocks and `style` attributes are left untouched. If `--stylesheet-order` (CLI) or `stylesheetOrder` (JavaScript) is given, `<style>` blocks are still reordered. Standalone stylesheet files don't use this section: they use a stylesheet order directly.

## `classOrder`

The order of the classes in static `class` attributes (see [Class order](/annealer/guide/features/class-order.md)): a built-in class order name (`tailwind`, `bootstrap`), or a [class order profile](#class-order-profiles) written inline. The CLI's `--class-order` and the JavaScript `classOrder` option override it.

```yaml
classOrder: tailwind
```

## Class order profiles

A class order profile is a YAML file of its own, passed with `--class-order` or `classOrder`, or written inline under a profile's `classOrder`. The JSON Schema is `crates/annealer/schema/class-order.schema.json`; the built-in one is [`crates/annealer/class-orders/tailwind.yaml`](https://github.com/logue/annealer/tree/main/crates/annealer/class-orders).

| Key                   | Type                | Default | Description                                                                                                                    |
| --------------------- | ------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `schemaVersion`       | `1`                 | –       | Required. Format version.                                                                                                      |
| `name`                | string              | –       | Required. Class order name.                                                                                                    |
| `description`         | string              | –       | Human-readable summary.                                                                                                        |
| `unknown`             | `start` \| `end`    | `start` | Where classes no rule matches go, in source order.                                                                             |
| `removeDuplicates`    | boolean             | `false` | Drop repeated classes, keeping the first.                                                                                      |
| `important`           | string              | –       | Marker stripped from the start or end of a utility before matching (`!`).                                                      |
| `arbitraryProperties` | boolean             | `false` | Classes of the form `[property:value]` set `property`.                                                                         |
| `variants`            | object              | –       | `separator` (e.g. `:`) and `order`: variant patterns by rank, lowest first. A list entry gives its patterns the same rank.     |
| `propertyOrder`       | string\[]           | –       | Required. CSS properties in output order.                                                                                      |
| `values`              | map of pattern list | –       | Value sets for `{name}` in patterns. `number` is built in.                                                                     |
| `rules`               | array               | –       | Required. `match` (patterns), `properties` (from `propertyOrder`) and optional `count` (number of declarations, if different). |

A class with a variant that no pattern matches is unknown. Rules may only name properties listed in `propertyOrder`; anything else is an error.
