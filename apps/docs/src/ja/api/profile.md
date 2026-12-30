---
description: annealer のプロファイル YAML 形式のリファレンス。すべてのキーの型と既定値。
---

# プロファイルリファレンス

プロファイルは、属性順、レイアウト規則、スタイルシートのオプションを定める YAML ファイルです。組み込みプロファイルは [`crates/annealer/profiles/`](https://github.com/logue/annealer/tree/main/crates/annealer/profiles) にあります。

```yaml
# yaml-language-server: $schema=https://github.com/logue/annealer/raw/refs/heads/main/crates/annealer/schema/profile.schema.json
schemaVersion: 1
name: my-profile
description: 独自の属性順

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

:::tip エディター支援
JSON Schema（draft-07）は `crates/annealer/schema/profile.schema.json` にあります。上のモードラインと [YAML 拡張機能](https://marketplace.visualstudio.com/items?itemName=redhat.vscode-yaml)を使えば、VS Code でプロファイルの検証と補完ができます。
:::

プロファイルのどこでも未知のキーはエラーになるため、タイプミスが見過ごされることはありません。

## トップレベル

| キー            | 型                     | 必須 | 説明                                                                                                     |
| --------------- | ---------------------- | ---- | -------------------------------------------------------------------------------------------------------- |
| `schemaVersion` | `1`                    | ○    | プロファイル形式のバージョン                                                                             |
| `name`          | 文字列                 | ○    | プロファイル名                                                                                           |
| `description`   | 文字列                 |      | 人間向けの概要                                                                                           |
| `version`       | 整数 \| 文字列         |      | このプロファイルのルールのバージョン。`plugin` の固定に使います。[バージョンの固定](#version-pins)を参照 |
| `extends`       | 文字列 \| 文字列[]     |      | 土台にするプロファイル。[`extends`](#extends) を参照                                                     |
| `plugin`        | 文字列 \| 文字列[]     |      | 土台にするプロファイルを提供するパッケージ。[`plugin`](#plugin) を参照                                   |
| `normalize`     | オブジェクト           |      | 属性名の書き換え                                                                                         |
| `layout`        | オブジェクト           |      | 開始タグのレイアウト規則                                                                                 |
| `groups`        | 配列                   | ○¹   | 出力順に並べた属性グループ                                                                               |
| `stylesheet`    | オブジェクト           |      | スタイルシートの宣言順。[`stylesheet`](#stylesheet) を参照                                               |
| `classOrder`    | 文字列 \| オブジェクト |      | 静的な `class` 属性のクラス順。省略するとクラスは元の順のままです。                                      |

¹ `extends` か `plugin` があるときは省略できます。マージ後のプロファイルには必要です。

## `extends` {#extends}

:::warning 検討中
`extends` の仕様は確定していません。annealer がプリセットを用意し、外部のルール YAML がそこに記載されたプリセットを上書きしていく構成を検討しています。ルール YAML には、ルールを定義する側のものと、プロジェクトで使う側のものの 2 種類があります。以下の挙動は暫定のもので、変更される可能性があります。
:::

ほかのプロファイルを土台にします。組み込みプロファイルの名前（`html`、`vue`）、継承する側のファイルからの相対パス（CLI のみ）、またはそれらのリストを指定します。

```yaml
schemaVersion: 1
name: my-html
extends: [html, ./bootstrap-data.yaml]
```

```yaml
# bootstrap-data.yaml: ミックスインとして使う部分的なプロファイル
schemaVersion: 1
name: bootstrap-data
groups:
  - name: bootstrap
    match: [data-bs-toggle, data-bs-target, data-bs-*]
    sort: listed
    before: data
```

プロファイルは順にマージされるので、**後に書いたものが優先**されます。`extends` の各項目はそれより前の項目を上書きし、プロファイル自身はそのすべてを上書きします。

- **マッピング**（`normalize`、`layout`、`stylesheet` など）はキーごとにマージします。
- **それ以外の値**（スカラー、リスト、`classOrder`）は置き換えます。
- **`groups` は `name` でマージします。** 継承したグループと同じ名前のグループは、そのグループをキーごとに更新します。`match` は追加ではなく置き換えで、位置はそのままです。新しいグループは末尾に追加します。
- **`before` / `after`** には、新しいグループや継承したグループを隣に置く先のグループ名を指定します。それより前にマージされたどのプロファイルのグループでも指定できるので、ミックスインは前に書かれたプロファイルのグループの間に自分のグループを置けます。

継承の連鎖は先に平坦化されます。自身も `extends` を持つ土台は、その土台を自分の前に展開します。検証はマージ結果に対して 1 回だけ行うので、土台は部分的（`groups` やフォールバックのグループがない）でも構いません。直接・間接を問わず自分自身を継承するとエラーになります。

JavaScript API にはファイルシステムがないため、`extends` には組み込みプロファイルしか指定できません。

## `plugin` {#plugin}

パッケージが提供するプロファイルを土台にします。パッケージ名、またはそのリストを指定します。パッケージは、パッケージのルートに置いた `annealer.yaml` でプロファイルを提供します。

```yaml
schemaVersion: 1
name: my-app
extends: vue
plugin:
  - vue-codemirror6
  - vue-vrm
```

パッケージは `extends` の後に、記載した順にマージされるので、**最後に書いたものが優先**されます。プロファイル自身はそのすべてを上書きします。マージの仕方は [`extends`](#extends) と同じです。

- **探索。** `node_modules/<package>/annealer.yaml` を、プロファイルファイルのディレクトリ、またはそれを持つ最も近い親ディレクトリから探します。別のパッケージのプロファイルが指定したパッケージは、まずそのパッケージから探します。[バンドラープラグイン](./bundler.mdx)はプロジェクトのルートから探します。
- **各プロファイルは 1 回だけマージされます。** プロジェクトと各パッケージの `extends: vue` のように複数のレイヤーが共有する土台は、最初に現れた位置でマージされ、以降は読み飛ばされます。そのため、間に適用された内容を元に戻しません。
- **`annealer.yaml` のないパッケージはエラーになります。**
- **JavaScript API** にはファイルシステムがないため、YAML テキストを返す [`resolvePlugin`](./javascript.md) 関数を `format()` に渡します。

### バージョンの固定 {#version-pins}

各項目には、パッケージのルールのバージョンを `<package>@<version>` の形で固定できます。このバージョンは npm パッケージのバージョンではなく、パッケージの `annealer.yaml` が宣言する `version` です。そのため、パッケージを更新してもルールの変更は取り込まずにおけます。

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

- **固定しない場合**は、バージョンにかかわらずインストール済みのルールを使います。
- **固定は先頭からの一致で判定します。** `@1` は `1`、`1.2`、`1.2.3` に一致し、`@1.2` は `1.2` と `1.2.3` に一致します。
- **バージョンが異なるルールは適用しません。** annealer は警告を出し、そのパッケージを除いて処理を続けます。`version` のないプロファイルはどの固定にも一致しません。CLI は警告を標準エラー出力に表示し、JavaScript API は `onWarning` に渡します。
- **`version` は継承されません。** 記載されたファイル自身のバージョンを表します。

## `normalize`

分類の前に適用する書き換えです。

| キー                      | 型     | 既定    | 説明                                                                                            |
| ------------------------- | ------ | ------- | ----------------------------------------------------------------------------------------------- |
| `directiveShorthand`      | 真偽値 | `false` | `v-bind:foo` → `:foo`、`v-on:click` → `@click`                                                  |
| `hyphenateComponentProps` | 真偽値 | `false` | コンポーネントタグ上の camelCase の属性名 → kebab-case。SVG/MathML のネイティブ要素は除きます。 |

## `layout`

詳しくは[レイアウト](../guide/features/layout.md)を参照してください。

| キー                             | 型                                | 既定                              | 説明                                                                                     |
| -------------------------------- | --------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------- |
| `closingBracketNewline`          | 真偽値                            | `false`                           | 複数行の開始タグの閉じ括弧を独立した行に置く                                             |
| `oneAttributePerLine`            | 真偽値                            | `false`                           | 複数行の開始タグで 1 行に 1 属性                                                         |
| `selfClosing.void`               | `always` \| `never` \| `preserve` | `preserve`                        | 空要素: `<br />` または `<br>`                                                           |
| `selfClosing.normal`             | `always` \| `never` \| `preserve` | `preserve`                        | 空の非空要素（`<div />`）。Vue テンプレートのみ                                          |
| `selfClosing.component`          | `always` \| `never` \| `preserve` | `preserve`                        | 空のコンポーネント（`<MyComp />`）。Vue テンプレートのみ                                 |
| `contentNewline`                 | オブジェクト                      | 無効                              | 複数行の要素のコンテンツを独立した行に置く。`{}` で既定値のまま有効                      |
| `contentNewline.ignore`          | 文字列の配列                      | `pre`、`textarea`、インライン要素 | 中身も含めて手を加えない要素。要素名は大文字小文字を区別せず、コンポーネント名は完全一致 |
| `contentNewline.allowEmptyLines` | 真偽値                            | `false`                           | コンテンツの前後の空行を残す                                                             |

## `groups`

グループは出力順に並べます。フォールバックのグループはちょうど 1 つで、グループ名は一意でなければなりません。

| キー         | 型                                     | 既定     | 説明                                                                                                    |
| ------------ | -------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------- |
| `name`       | 文字列                                 | –        | 一意なグループ名。必須                                                                                  |
| `match`      | 文字列の配列                           | –        | パターン: 完全一致の名前、または `*` で終わるプレフィックス。`fallback: true` 以外では必須              |
| `sort`       | `source` \| `alphabetical` \| `listed` | `source` | グループ内の順序: 書かれた順、キー順、`match` の順                                                      |
| `fallback`   | 真偽値                                 | `false`  | どのパターンにも一致しない属性を受け取る                                                                |
| `spreadSafe` | 真偽値                                 | `false`  | このグループの属性は `v-bind="object"` のスプレッドをまたいで移動できる。コンパイル時ディレクティブ専用 |
| `before`     | 文字列                                 | –        | このグループの直前に置く。[`extends`](#extends) を参照                                                  |
| `after`      | 文字列                                 | –        | このグループの直後に置く。[`extends`](#extends) を参照                                                  |

パターンは**正規化して小文字にしたキー**と照合します。`foo`/`:foo`/`v-bind:foo` は `foo`、`@click` は `v-on:click`、`#name` は `v-slot:name` になり、修飾子は除去されます。完全一致はどのプレフィックスよりも優先され、長いプレフィックスは短いものより優先されます。[属性順](../guide/concepts/attribute-order.md)を参照してください。

## `stylesheet`

詳しくは[スタイルシート](../guide/concepts/stylesheets.md)を参照してください。

| キー             | 型                     | 既定      | 説明                                                                                                                                                                                                                            |
| ---------------- | ---------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `order`          | 文字列 \| オブジェクト | `default` | `<style>` ブロック、`style` 属性、単体のスタイルシートに使うスタイルシート順序。組み込みの名前（`default`）またはインラインのスタイルシート順序。[スタイルシート順序](../guide/concepts/stylesheets.md#stylesheet-orders)を参照 |
| `styleAttribute` | 真偽値                 | `false`   | 静的な `style` 属性内の宣言も並べ替える                                                                                                                                                                                         |

`stylesheet` セクションがなければ、`<style>` ブロックと `style` 属性には手を加えません。ただし `--stylesheet-order`（CLI）または `stylesheetOrder`（JavaScript）を指定した場合、`<style>` ブロックは並べ替えます。単体のスタイルシートファイルは常に並べ替えます。`order` の順序を使い、`stylesheet` セクションがなければ組み込みの `default` を使います。

## `classOrder`

静的な `class` 属性内のクラスの並び順です（[クラス順](../guide/features/class-order.md)を参照）。組み込みのクラス順の名前（`tailwind`、`bootstrap`）か、インラインで書いた[クラス順プロファイル](#class-order-profiles)を指定します。CLI の `--class-order` と JavaScript の `classOrder` オプションはこれより優先されます。

```yaml
classOrder: tailwind
```

## クラス順プロファイル {#class-order-profiles}

クラス順プロファイルは独立した YAML ファイルで、`--class-order` や `classOrder` で渡すか、プロファイルの `classOrder` の下にインラインで書きます。JSON Schema は `crates/annealer/schema/class-order.schema.json`、組み込みのものは [`crates/annealer/class-orders/`](https://github.com/logue/annealer/tree/main/crates/annealer/class-orders) にあります。

| キー                  | 型                       | 既定    | 説明                                                                                                    |
| --------------------- | ------------------------ | ------- | ------------------------------------------------------------------------------------------------------- |
| `schemaVersion`       | `1`                      | –       | 必須。形式のバージョン                                                                                  |
| `name`                | 文字列                   | –       | 必須。クラス順の名前                                                                                    |
| `description`         | 文字列                   | –       | 人間向けの概要                                                                                          |
| `unknown`             | `start` \| `end`         | `start` | どのルールにも一致しないクラスの置き場所（元の順を保つ）                                                |
| `removeDuplicates`    | 真偽値                   | `false` | 重複したクラスを、最初のものを残して削除する                                                            |
| `important`           | 文字列                   | –       | 照合の前にユーティリティの先頭か末尾から取り除く印（`!`）                                               |
| `arbitraryProperties` | 真偽値                   | `false` | `[property:value]` 形式のクラスを、`property` を設定するクラスとして扱う                                |
| `variants`            | オブジェクト             | –       | `separator`（例: `:`）と `order`（バリアントのパターンを順位の低い順に）。リストの項目は同じ順位になる  |
| `propertyOrder`       | 文字列の配列             | –       | 必須。CSS プロパティの出力順                                                                            |
| `values`              | パターンのリストのマップ | –       | パターン内の `{name}` 用の値セット。`number` は組み込み                                                 |
| `rules`               | 配列                     | –       | 必須。`match`（パターン）、`properties`（`propertyOrder` のもの）、任意の `count`（異なる場合の宣言数） |

どのパターンにも一致しないバリアントを持つクラスは未知のクラスです。ルールに書けるのは `propertyOrder` にあるプロパティだけで、それ以外はエラーになります。
