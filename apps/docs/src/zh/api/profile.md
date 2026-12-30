---
description: annealer 配置文件 YAML 格式参考，列出每个键及其类型和默认值。
---

# 配置文件参考

配置文件是一个 YAML 文件，定义属性顺序、布局规则和样式表选项。内置配置文件位于 [`crates/annealer/profiles/`](https://github.com/logue/annealer/tree/main/crates/annealer/profiles)。

```yaml
# yaml-language-server: $schema=https://github.com/logue/annealer/raw/refs/heads/main/crates/annealer/schema/profile.schema.json
schemaVersion: 1
name: my-profile
description: 我的属性顺序。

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

:::tip 编辑器支持
JSON Schema（draft-07）位于 `crates/annealer/schema/profile.schema.json`。配合上面的 modeline 和 [YAML 扩展](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml)，VS Code 可以校验并补全配置文件。
:::

配置文件中任何位置的未知键都会报错，因此拼写错误不会被忽略。

## 顶层 {#top-level}

| 键              | 类型               | 必需 | 说明                                                                        |
| --------------- | ------------------ | ---- | --------------------------------------------------------------------------- |
| `schemaVersion` | `1`                | 是   | 配置文件格式版本。                                                          |
| `name`          | string             | 是   | 配置文件名称。                                                              |
| `description`   | string             |      | 供人阅读的简介。                                                            |
| `version`       | integer \| string  |      | 该配置文件规则的版本，用于 `plugin` 的固定。参见[版本固定](#version-pins)。 |
| `extends`       | string \| string[] |      | 作为基础的配置文件。参见 [`extends`](#extends)。                            |
| `plugin`        | string \| string[] |      | 提供基础配置文件的包。参见 [`plugin`](#plugin)。                            |
| `normalize`     | object             |      | 属性名改写。                                                                |
| `layout`        | object             |      | 起始标签的布局规则。                                                        |
| `groups`        | array              | 是¹  | 按输出顺序排列的属性分组。                                                  |
| `stylesheet`    | object             |      | 样式表声明顺序。参见 [`stylesheet`](#stylesheet)。                          |
| `classOrder`    | string \| object   |      | 静态 `class` 属性的类顺序。省略时类保持原有顺序。                           |

¹ 使用 `extends` 或 `plugin` 时可省略；合并后的配置文件必须具备。

## `extends` {#extends}

:::warning 考虑中
`extends` 的规范尚未确定。目前考虑的方案是：由 annealer 提供预设，外部的规则 YAML 覆盖其中列出的预设。规则 YAML 分为两类：定义规则的一方使用的，以及项目使用方使用的。以下行为是暂定的，可能会更改。
:::

以其他配置文件为基础：内置配置文件名（`html`、`vue`）、相对于继承方文件的路径（仅 CLI），或它们的列表。

```yaml
schemaVersion: 1
name: my-html
extends: [html, ./bootstrap-data.yaml]
```

```yaml
# bootstrap-data.yaml：作为 mixin 使用的部分配置文件
schemaVersion: 1
name: bootstrap-data
groups:
  - name: bootstrap
    match: [data-bs-toggle, data-bs-target, data-bs-*]
    sort: listed
    before: data
```

配置文件按顺序合并，因此**后写的优先**：`extends` 的每一项覆盖其之前的项，配置文件自身覆盖所有项。

- **映射**（`normalize`、`layout`、`stylesheet` 等）按键合并。
- **其他值**（标量、列表、`classOrder`）被替换。
- **`groups` 按 `name` 合并。** 与继承分组同名的分组按键更新该分组；其 `match` 列表被替换而非追加，位置保持不变。新分组追加到末尾。
- **`before` / `after`** 指定要把分组（新分组或继承的分组）放在其旁边的分组名。可以指定此前合并的任何配置文件中的分组，因此 mixin 可以把自己的分组放到前面配置文件的分组之间。

继承链会先被展平：自身带有 `extends` 的基础配置文件会把它的基础展开在自己之前。校验只在合并结果上进行一次，因此基础配置文件可以是部分的（没有 `groups`、没有 fallback 分组）。直接或间接继承自身会报错。

JavaScript API 没有文件系统，因此 `extends` 只能指定内置配置文件。

## `plugin` {#plugin}

以包提供的配置文件为基础：指定一个包名，或包名列表。包通过其包根目录下的 `annealer.yaml` 提供配置文件。

```yaml
schemaVersion: 1
name: my-app
extends: vue
plugin:
  - vue-codemirror6
  - vue-vrm
```

这些包在 `extends` 之后按列出的顺序合并，因此**最后列出的优先**，配置文件自身覆盖所有项。合并方式与 [`extends`](#extends) 相同。

- **查找。** 从配置文件所在目录，或最近的包含它的父目录中查找 `node_modules/<package>/annealer.yaml`。由另一个包的配置文件指定的包，会先从那个包开始查找。[打包工具插件](./bundler.mdx)从项目根目录开始查找。
- **每个配置文件只合并一次。** 多个层共享的基础（例如项目和每个包中的 `extends: vue`）在首次出现的位置合并，之后跳过，因此不会撤销其间应用的内容。
- **没有 `annealer.yaml` 的包会报错。**
- **JavaScript API** 没有文件系统：向 `format()` 传入返回 YAML 文本的 [`resolvePlugin`](./javascript.md) 函数。

### 版本固定 {#version-pins}

每一项都可以用 `<package>@<version>` 固定包的规则版本。该版本是包的 `annealer.yaml` 声明的 `version`，而不是 npm 包的版本，因此即使更新了包，项目也可以暂不引入规则的变更。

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

- **不固定时**，无论版本如何，都使用已安装的规则。
- **按前导部分匹配。** `@1` 匹配 `1`、`1.2` 和 `1.2.3`；`@1.2` 匹配 `1.2` 和 `1.2.3`。
- **不应用其他版本的规则。** annealer 会发出警告，并在不使用该包的情况下继续处理；没有 `version` 的配置文件不匹配任何固定。CLI 将警告输出到标准错误，JavaScript API 将其传给 `onWarning`。
- **`version` 不会被继承。** 它描述的是其所在的文件本身。

## `normalize`

在分类之前应用的改写。

| 键                        | 类型    | 默认    | 说明                                                                   |
| ------------------------- | ------- | ------- | ---------------------------------------------------------------------- |
| `directiveShorthand`      | boolean | `false` | `v-bind:foo` → `:foo`，`v-on:click` → `@click`。                       |
| `hyphenateComponentProps` | boolean | `false` | 组件标签上的 camelCase 属性名 → kebab-case。原生 SVG/MathML 元素除外。 |

## `layout`

详情参见[布局](../guide/features/layout.md)。

| 键                               | 类型                              | 默认                        | 说明                                                                         |
| -------------------------------- | --------------------------------- | --------------------------- | ---------------------------------------------------------------------------- |
| `closingBracketNewline`          | boolean                           | `false`                     | 将多行起始标签的结束括号放在单独一行。                                       |
| `oneAttributePerLine`            | boolean                           | `false`                     | 多行起始标签中每行一个属性。                                                 |
| `selfClosing.void`               | `always` \| `never` \| `preserve` | `preserve`                  | 空元素：`<br />` 或 `<br>`。                                                 |
| `selfClosing.normal`             | `always` \| `never` \| `preserve` | `preserve`                  | 内容为空的非空元素（`<div />`）。仅限 Vue 模板。                             |
| `selfClosing.component`          | `always` \| `never` \| `preserve` | `preserve`                  | 内容为空的组件（`<MyComp />`）。仅限 Vue 模板。                              |
| `contentNewline`                 | object                            | 关闭                        | 让多行元素的内容独占一行。`{}` 表示以默认值开启。                            |
| `contentNewline.ignore`          | string[]                          | `pre`、`textarea`、行内元素 | 不处理的元素（连同其内部全部内容）。元素名不区分大小写匹配；组件名精确匹配。 |
| `contentNewline.allowEmptyLines` | boolean                           | `false`                     | 保留内容前后的空行。                                                         |

## `groups`

分组按输出顺序列出。必须恰好有一个分组是 fallback，且分组名必须唯一。

| 键           | 类型                                   | 默认     | 说明                                                                   |
| ------------ | -------------------------------------- | -------- | ---------------------------------------------------------------------- |
| `name`       | string                                 | –        | 唯一的分组名。必需。                                                   |
| `match`      | string[]                               | –        | 模式：精确名称，或以 `*` 结尾的前缀。除非 `fallback: true`，否则必需。 |
| `sort`       | `source` \| `alphabetical` \| `listed` | `source` | 分组内的顺序：按书写顺序、按键名，或按 `match` 中的顺序。              |
| `fallback`   | boolean                                | `false`  | 接收所有未匹配任何模式的属性。                                         |
| `spreadSafe` | boolean                                | `false`  | 此分组中的属性可以跨越 `v-bind="object"` 展开移动。仅用于编译期指令。  |
| `before`     | string                                 | –        | 将分组放在该分组之前。参见 [`extends`](#extends)。                     |
| `after`      | string                                 | –        | 将分组放在该分组之后。参见 [`extends`](#extends)。                     |

模式会与**规范化并转为小写后的键**匹配：`foo` 对应 `foo`/`:foo`/`v-bind:foo`，`@click` 对应 `v-on:click`，`#name` 对应 `v-slot:name`，修饰符会被去除。精确名称优先于任何前缀，较长的前缀优先于较短的前缀。参见[属性顺序](../guide/concepts/attribute-order.md)。

## `stylesheet`

详情参见[样式表](../guide/concepts/stylesheets.md)。

| 键               | 类型             | 默认      | 说明                                                                                                                                                                  |
| ---------------- | ---------------- | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `order`          | string \| object | `default` | `<style>` 块、`style` 属性和独立样式表使用的样式表顺序：内置名称（`default`）或内联样式表顺序。参见[样式表顺序](../guide/concepts/stylesheets.md#stylesheet-orders)。 |
| `styleAttribute` | boolean          | `false`   | 同时对静态 `style` 属性中的声明排序。                                                                                                                                 |

没有 `stylesheet` 部分时，`<style>` 块和 `style` 属性保持不变。但如果指定了 `--stylesheet-order`（CLI）或 `stylesheetOrder`（JavaScript），仍会对 `<style>` 块重新排序。独立样式表文件始终会重新排序：使用 `order` 指定的顺序；没有 `stylesheet` 部分时使用内置的 `default`。

## `classOrder` {#classorder}

静态 `class` 属性中类的顺序（参见[类顺序](../guide/features/class-order.md)）：内置类顺序名（`tailwind`、`bootstrap`），或内联书写的[类顺序配置文件](#class-order-profiles)。CLI 的 `--class-order` 和 JavaScript 的 `classOrder` 选项可覆盖它。

```yaml
classOrder: tailwind
```

## 类顺序配置文件 {#class-order-profiles}

类顺序配置文件是一个独立的 YAML 文件，通过 `--class-order` 或 `classOrder` 传入，也可以内联写在配置文件的 `classOrder` 下。其 JSON Schema 为 `crates/annealer/schema/class-order.schema.json`；内置的类顺序位于 [`crates/annealer/class-orders/`](https://github.com/logue/annealer/tree/main/crates/annealer/class-orders)。

| 键                    | 类型                | 默认    | 说明                                                                                                  |
| --------------------- | ------------------- | ------- | ----------------------------------------------------------------------------------------------------- |
| `schemaVersion`       | `1`                 | –       | 必需。格式版本。                                                                                      |
| `name`                | string              | –       | 必需。类顺序名称。                                                                                    |
| `description`         | string              | –       | 供人阅读的简介。                                                                                      |
| `unknown`             | `start` \| `end`    | `start` | 未匹配任何规则的类放在哪里（保持源顺序）。                                                            |
| `removeDuplicates`    | boolean             | `false` | 删除重复的类，保留第一个。                                                                            |
| `important`           | string              | –       | 匹配前从工具类开头或结尾去除的标记（`!`）。                                                           |
| `arbitraryProperties` | boolean             | `false` | `[property:value]` 形式的类设置 `property`。                                                          |
| `variants`            | object              | –       | `separator`（如 `:`）和 `order`：按等级排列的变体模式，等级低的在前。一个列表项中的模式具有相同等级。 |
| `propertyOrder`       | string[]            | –       | 必需。按输出顺序排列的 CSS 属性。                                                                     |
| `values`              | map of pattern list | –       | 模式中 `{name}` 的取值集合。`number` 为内置。                                                         |
| `rules`               | array               | –       | 必需。`match`（模式）、`properties`（取自 `propertyOrder`）以及可选的 `count`（声明数量，若不同）。   |

带有未匹配任何模式的变体的类视为未知类。规则只能引用 `propertyOrder` 中列出的属性，否则会报错。
