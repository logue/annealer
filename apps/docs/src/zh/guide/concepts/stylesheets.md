---
description: annealer 如何用样式表顺序按属性分组排列 CSS、SCSS、Sass 和 Less 的声明，哪些交给格式化工具，厂商前缀声明的位置，以及可选的 style 属性支持。
---

# 样式表

样式表声明与属性一样按 **属性分组** 排列：按输出顺序列出 `border`（`border`、`border-*`、`outline` 等）、`font`（`font`、`font-*`、`line-height` 等）等分组。

**默认只分组，不排序。** 与属性分组的区别是，默认 **组内声明不排序**，保持源代码中的顺序。组内重排可能改变结果（`border-color` 之后的 `border: 0` 会重置颜色，交换后则不会），因此各分组没有 `sort`。如果仍需组内排序，可在样式表顺序中设置 `declarationOrder`（malva 的 `smacss`、`concentric` 或 `alphabetical`）。

```css
/* 之前 */
a {
  font-weight: bold;
  color: red;
  border-color: blue;
  font-size: 1px;
  border: 0;
}
/* 之后（内置 `default` 顺序） */
a {
  border-color: blue;
  border: 0;
  font-weight: bold;
  font-size: 1px;
  color: red;
}
```

**只改变顺序。** 声明会按原样移动。空白、缩进、引号、颜色大小写、数字、注释和空行都保持不变：格式化工作交给 Prettier 或 Oxfmt 等格式化工具。

## 样式表顺序 {#stylesheet-orders}

分组定义在 **样式表顺序** 中，这是一个独立的 YAML 文件，与属性配置文件分开（与 [类顺序](../features/class-order.md) 相同）。一个样式表顺序用于所有出现样式表的地方：

- 独立的 `.css`、`.scss`、`.sass`（缩进语法）和 `.less` 文件使用属性配置文件 `stylesheet.order` 指定的顺序。内置配置文件指定的是 `default`；配置文件没有 `stylesheet` 部分时也使用 `default`。
- HTML 和 Vue 中的 `<style>` 块（包括 `lang="scss"`、`"less"`、`"sass"`）以及可选的 `style` 属性，使用属性配置文件 `stylesheet.order` 指定的顺序。

annealer 内置一个样式表顺序 `default`（`crates/annealer/stylesheet-orders/default.yaml`）。可通过 `--stylesheet-order`（CLI）或 `stylesheetOrder`（JavaScript）选择其他顺序，它优先于配置文件的 `stylesheet.order`。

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

| 键                 | 类型                                                  | 默认值                           | 说明                                                                                     |
| ------------------ | ----------------------------------------------------- | -------------------------------- | ---------------------------------------------------------------------------------------- |
| `schemaVersion`    | `1`                                                   | –                                | 格式版本。必填。                                                                         |
| `name`             | string                                                | –                                | 名称。必填。                                                                             |
| `description`      | string                                                | –                                | 说明。                                                                                   |
| `vendorPrefix`     | `alongside` \| `start`                                | `alongside`                      | 厂商前缀声明的位置。见[下文](#vendor-prefixes-vendorprefix-start)。                      |
| `runBoundary`      | `non-declaration` \| `non-declaration-and-empty-line` | `non-declaration-and-empty-line` | 什么会结束一段一起排列的声明。默认空行也会；`non-declaration` 跨空行排列，空行保持原位。 |
| `declarationOrder` | `smacss` \| `concentric` \| `alphabetical`            | –（关闭）                        | 按 malva 的顺序对组内排序。默认关闭：组内声明保持源代码顺序。                            |
| `groups`           | 分组数组                                              | –                                | 按输出顺序排列的属性分组（`name`、`match`、`fallback`）。恰好一个 fallback。必填。       |

模式与 **转为小写并去掉厂商前缀的属性名** 匹配：精确名称或 `prefix*`。精确名称优先于任何前缀，较长的前缀优先于较短的前缀。未匹配的属性归入 fallback 分组。

JSON Schema 位于 `crates/annealer/schema/stylesheet-order.schema.json`。

## 哪些会移动，哪些不会

只有属性名为字面量的声明才会移动，而且只在连续声明组成的 **段** 内移动。以下内容在所有语法中都保持原位，并结束其前后的段：

- 注释和空行（`runBoundary: non-declaration` 时空行除外）；
- 嵌套规则和 at 规则（`&:hover { … }`、`@media`）；
- SCSS/Sass 变量（`$x: 1px`）和 Less 变量（`@x: 1px`）；
- `@include`、`@extend`、Sass `+mixin`、Less mixin 调用（`.mixin();`）；
- Sass 嵌套属性（`font: { family: x; }`）；
- 用插值构造的名称（`#{$side}-top`、`@{side}-top`）；
- 被[禁用指令](../features/disable-directives.md)覆盖的声明。

因此注释及其标注的声明组保持完整，声明也不会跨越位置有意义的语句移动。

```scss
.a {
  color: red;
  $x: 1px; // 结束段：`color` 留在上方
  font-size: $x;
  display: block; // ← 移到 `font-size` 之前
  @include m; // 结束段
  margin: 0;
  position: relative; // ← 移到 `margin` 之前
}
```

## 厂商前缀：`vendorPrefix: start` {#vendor-prefixes-vendorprefix-start}

厂商前缀声明（`-webkit-…`、`-moz-…`）被视为与标准属性不同。它们是方言，许多从未标准化。使用 `start` 时，它们放在同一段中其他声明 **之前**，按简单的字母顺序排列，不按属性分组。使用 `alongside` 时，它们按源代码顺序归入无前缀属性的分组。

为什么是 `start` 而不是 `end`：带前缀的属性通常是标准属性的别名，后声明的生效。把前缀放在最后可能让方言覆盖标准值（例如带两个值的 `-webkit-border-radius`）。`start` 让标准属性保持在最后，与 Autoprefixer 的输出一致。

## 静态 `style` 属性（可选） {#static-style-attributes-opt-in}

属性配置文件中的 `stylesheet.styleAttribute: true` 还会对静态 `style` 属性中的声明排序。两个内置配置文件中都为关闭。

- 声明按原样移动；空格和缺少的末尾 `;` 都保持不变。
- 绑定的 `:style` 从不处理。
- 当值未加引号、包含模板语法、`{}`、`<` 或 `&`，或无法解析为普通声明时，保持原样。
