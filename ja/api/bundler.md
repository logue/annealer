> For AI agents: the complete documentation index is available at /annealer/ja/llms.txt, the full documentation bundle is available at /annealer/ja/llms-full.txt.

***

title: バンドラープラグイン
description: @annealer/unplugin で、Vite や Rsbuild がソースを読み込むときに属性と宣言の順序を検査・修正する。
------------------------------------------------------------------------------

# バンドラープラグイン

`@annealer/unplugin` は、バンドラーの中で annealer を実行します。Vite や Rsbuild が HTML、Vue、スタイルシートのファイルを読み込むと、プラグインがその順序を検査し、並べ替えが必要なら警告を出します。`fix` を有効にすると、警告の代わりに並べ替えた内容をファイルに書き戻します。

ビルドの後続に渡すコードは変更しません。ソースファイルを読むだけで、書き換えるのは `fix` を有効にしたときだけです。

:::warning 開発中
対応しているバンドラーは Vite と Rsbuild です。[unplugin](https://github.com/unjs/unplugin) を使っているため Rspack、webpack、Rollup、Rolldown 用のエントリもありますが、まだテストしていません。
:::

## インストール

```bash
pnpm add -D @annealer/unplugin
```

## Vite

```ts title="vite.config.ts"
import annealer from '@annealer/unplugin/vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [annealer({ fix: true })]
});
```

## Rsbuild

```ts title="rsbuild.config.ts"
import annealer from '@annealer/unplugin/rsbuild';
import { defineConfig } from '@rsbuild/core';

export default defineConfig({
  plugins: [annealer({ fix: true })]
});
```

## 処理の対象

- annealer が対応する拡張子（`.html`、`.htm`、`.vue`、`.css`、`.scss`、`.sass`、`.less`）のファイル。`node_modules` 内は除きます。言語は拡張子から判定します。
- モジュールとして読み込まれない HTML。Vite の dev サーバーでの `index.html`（Vite のビルドではモジュールとして読み込まれます）と、Rsbuild の `html.template` に 1 つのパスを指定した場合のファイルです。エントリごとの関数で指定したテンプレートは検査しません。
- `App.vue?vue&type=style&index=0` のようなクエリ付きのリクエストは処理しません。ファイルの一部しか含まないため、書き戻すとファイルが壊れます。`.vue` ファイルは `<style>` ブロックも含めて、ファイル全体を 1 回検査します。
- annealer が解析できない入力は警告を出してそのままにします。ビルドは止めません。
- ビルドの終了時に `Total: 5, processed: 4, skipped: 1` のような件数を表示します。processed には変更が不要だったファイルも含みます。skipped は解析できなかったファイルです。Vite の dev サーバーでは終了時に表示します。

## オプション

```ts
annealer({
  fix: false,
  include: undefined,
  exclude: /node_modules/,
  formatOptions: {},
  overrides: []
});
```

| オプション           | 既定値              | 説明                                                                                                            |
| --------------- | ---------------- | ------------------------------------------------------------------------------------------------------------- |
| `fix`           | `false`          | 並べ替えた内容をファイルに書き戻します。`false` のときは、変更が必要なファイルを警告で知らせるだけです。                                                      |
| `include`       | 対応する拡張子          | 処理するファイル（文字列のグロブまたは正規表現）。                                                                                     |
| `exclude`       | `/node_modules/` | 処理しないファイル。                                                                                                    |
| `formatOptions` | `{}`             | 全ファイルに適用するオプション。[`format()`](/annealer/ja/api/javascript.md) と同じ `profile`、`classOrder`、`stylesheetOrder` です。 |
| `overrides`     | `[]`             | 一部のファイルだけに適用するオプション。[オーバーライド](#overrides)を参照してください。                                                           |

`formatOptions` には [`format()` のオプション](/annealer/ja/api/javascript.md)のうち `language` 以外を指定します。`language` はファイルごとに拡張子から決まります。Vue と HTML のファイルには `<style>` ブロックや `style` 属性があるので、`stylesheetOrder` は単体のスタイルシートだけでなくこれらにも適用されます。

プロファイルの [`plugin`](/annealer/ja/api/profile.md#plugin) に記載されたパッケージは、プロジェクトのルートから探した `node_modules/<package>/annealer.yaml` から読み込みます。別の方法で読み込むには、`formatOptions` に `resolvePlugin` を指定します。

```ts
import { readFileSync } from 'node:fs';

annealer({
  formatOptions: { profile: readFileSync('annealer.yaml', 'utf8') }
});
```

### オーバーライド \{#overrides}

ディレクトリやファイルの種類によって設定を変えたいときは `overrides` を使います。各エントリには次を指定します。

- `files`: 適用するファイル。
- `exclude`（省略可）: `files` から除くファイル。
- `formatOptions`: そのファイルに使うオプション。基本の `formatOptions` に上書きで重ねます。

`files` に一致したエントリを順に重ねていくので、**最後に一致したエントリが有効**です。

```ts
annealer({
  formatOptions: { classOrder: 'tailwind' },
  overrides: [
    // legacy 配下は Bootstrap のクラス順。ただし keep 配下はそのまま。
    { files: /src\/legacy\//, exclude: /keep\//, formatOptions: { classOrder: 'bootstrap' } },
    // .tpl テンプレートを HTML として扱う。
    { files: /\.tpl$/, formatOptions: { language: 'html' } }
  ]
});
```

`language` は、`files` で範囲を絞れるオーバーライドの中でだけ指定できます。オーバーライドで言語を指定したファイルは、対応していない拡張子でも処理されます。

## 警告

警告はバンドラー経由で表示されます（Vite では `[plugin unplugin-annealer] …`）。モジュールの処理を通らない HTML の警告は `♨️ [annealer] …` で表示されます。

## フォーマッターとの併用

`fix` を有効にすると、エディターやフォーマッターがファイルを保存したあと、バンドラーの実行中にプラグインが annealer の結果を書き込みます。そのため、保存時の自動整形とプラグインが同じファイルを交互に書き換えたり、フォーマッターをもう一度かける必要が出たりすることがあります。困る場合は、バンドラーでは `fix` を無効にし、フォーマッターより前に実行するスクリプトで [`anyl --write`](/annealer/ja/api/cli.md) を使ってください。[フォーマッター・リンターとの併用](/annealer/ja/guide/start/getting-started.md#with-formatters-and-linters)を参照してください。
