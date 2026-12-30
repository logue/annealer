---
description: annealer が CSS・SCSS・Sass・Less の宣言をスタイルシート順序のプロパティグループで並べる仕組み、フォーマッターに任せる部分、ベンダープレフィックスの配置、オプトインの style 属性対応。
---

# スタイルシート

スタイルシートの宣言は、属性と同じく **プロパティのグループ** で並べます。`border`（`border`、`border-*`、`outline` など）や `font`（`font`、`font-*`、`line-height` など）といったグループを出力順に並べたものです。

**既定では、グループでまとめるだけでソートはしません。** 属性のグループとの違いは、既定で **グループ内では宣言をソートしない** ことです。宣言は書かれた順序のままです。グループ内で順序を入れ替えると意味が変わることがあるためです（`border-color` の後の `border: 0` は色をリセットしますが、逆にすると変わります）。そのため個々のグループに `sort` はありません。それでもグループ内をソートしたい場合は、スタイルシート順序で `declarationOrder`（malva の `smacss`、`concentric`、`alphabetical`）を指定します。

```css
/* 変更前 */
a {
  font-weight: bold;
  color: red;
  border-color: blue;
  font-size: 1px;
  border: 0;
}
/* 変更後（組み込みの `default` 順序） */
a {
  border-color: blue;
  border: 0;
  font-weight: bold;
  font-size: 1px;
  color: red;
}
```

**変わるのは順序だけです。** 宣言は書かれたとおりのまま移動します。空白・インデント・引用符・色の大文字小文字・数値・コメント・空行には手を加えません。整形は Prettier や Oxfmt などのフォーマッターの役割です。

## スタイルシート順序 {#stylesheet-orders}

グループは **スタイルシート順序** という独立した YAML ファイルに定義します。属性のプロファイルとは別のファイルです（[クラス順](../features/class-order.md) と同じ扱い）。1 つのスタイルシート順序を、スタイルシートが現れるすべての場所で使います。

- 単体の `.css`、`.scss`、`.sass`（インデント構文）、`.less` ファイルでは、属性プロファイルの `stylesheet.order` に指定された順序を使います。組み込みプロファイルの指定は `default` で、プロファイルに `stylesheet` セクションがない場合も `default` を使います。
- HTML と Vue の `<style>` ブロック（`lang="scss"`、`"less"`、`"sass"` を含む）と、オプトインの `style` 属性では、属性プロファイルの `stylesheet.order` に指定された順序を使います。

組み込みのスタイルシート順序は `default`（`crates/annealer/stylesheet-orders/default.yaml`）の 1 つです。別の順序は `--stylesheet-order`（CLI）または `stylesheetOrder`（JavaScript）で指定します。これはプロファイルの `stylesheet.order` より優先されます。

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

| キー               | 型                                                    | 既定値                           | 説明                                                                                                     |
| ------------------ | ----------------------------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `schemaVersion`    | `1`                                                   | –                                | 形式のバージョン。必須                                                                                   |
| `name`             | 文字列                                                | –                                | 名前。必須                                                                                               |
| `description`      | 文字列                                                | –                                | 説明                                                                                                     |
| `vendorPrefix`     | `alongside` \| `start`                                | `alongside`                      | ベンダープレフィックス付き宣言の配置。[後述](#vendor-prefixes-vendorprefix-start)                        |
| `runBoundary`      | `non-declaration` \| `non-declaration-and-empty-line` | `non-declaration-and-empty-line` | まとめて並べる宣言の区間を何で区切るか。既定では空行でも区切る。`non-declaration` は空行をまたいで並べる |
| `declarationOrder` | `smacss` \| `concentric` \| `alphabetical`            | –（無効）                        | グループ内を malva の順序でソートする。既定では無効で、グループ内は書かれた順序のまま                    |
| `groups`           | グループの配列                                        | –                                | 出力順のプロパティグループ（`name`、`match`、`fallback`）。fallback はちょうど 1 つ。必須                |

パターンは **小文字にしてベンダープレフィックスを除いたプロパティ名** と照合します。完全一致か `prefix*` を使い、完全一致はどの接頭辞よりも優先され、接頭辞同士では長いほうが優先されます。どれにも当たらないプロパティは fallback グループに入ります。

JSON Schema は `crates/annealer/schema/stylesheet-order.schema.json` にあります。

## 動くもの・動かないもの

動くのは、プロパティ名がそのまま書かれた宣言だけです。それも、連続した宣言の **区間** の中でしか動きません。次のものはその位置に残り、前後の区間を区切ります（どの構文でも同じです）。

- コメントと空行（`runBoundary: non-declaration` のときは空行を除く）
- ネストしたルールとアットルール（`&:hover { … }`、`@media`）
- SCSS / Sass の変数（`$x: 1px`）と Less の変数（`@x: 1px`）
- `@include`、`@extend`、Sass の `+mixin`、Less の mixin 呼び出し（`.mixin();`）
- Sass のネストしたプロパティ（`font: { family: x; }`）
- 補間で組み立てた名前（`#{$side}-top`、`@{side}-top`）
- [無効化ディレクティブ](../features/disable-directives.md) の対象になった宣言

そのため、コメントとそれが見出しになっている宣言のまとまりは崩れず、位置に意味のある文をまたいで宣言が動くこともありません。

```scss
.a {
  color: red;
  $x: 1px; // 区間の区切り: `color` は上に残る
  font-size: $x;
  display: block; // ← `font-size` の前に移動
  @include m; // 区間の区切り
  margin: 0;
  position: relative; // ← `margin` の前に移動
}
```

## ベンダープレフィックス: `vendorPrefix: start` {#vendor-prefixes-vendorprefix-start}

ベンダープレフィックス付きの宣言（`-webkit-…`、`-moz-…`）は標準プロパティとは別物として扱います。方言であり、標準化されなかったものも多いからです。`start` にすると、同じ区間のほかの宣言より **前** に、プロパティによるグループ分けをせず単純なアルファベット順で置きます。`alongside` では、プレフィックスなしのプロパティと同じグループに、書かれた順序のまま入ります。

`end` ではなく `start` にした理由: プレフィックス付きのプロパティは標準プロパティの別名であることが多く、後に書いた宣言が勝ちます。プレフィックス付きを最後に置くと、方言が標準の値を上書きしてしまうおそれがあります（例: 値を 2 つ取る `-webkit-border-radius`）。`start` なら Autoprefixer の出力と同じく、標準プロパティが最後になります。

## 静的な `style` 属性（オプトイン） {#static-style-attributes-opt-in}

属性プロファイルで `stylesheet.styleAttribute: true` にすると、静的な `style` 属性内の宣言も並べ替えます。どちらの組み込みプロファイルでも無効です。

- 宣言は書かれたとおりのまま移動します。空白や末尾の `;` の有無は変わりません。
- バインドされた `:style` には一切手を加えません。
- 引用符がない値、テンプレート構文・`{}`・`<`・`&` を含む値、通常の宣言として解析できない値は、書かれたとおりに残します。
