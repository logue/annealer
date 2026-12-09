> For AI agents: the complete documentation index is available at /annealer/zh/llms.txt, the full documentation bundle is available at /annealer/zh/llms-full.txt.

# 打包工具插件

`@annealer/unplugin` 在打包工具中运行 annealer。Vite 或 Rsbuild 加载 HTML、Vue 或样式表文件时，插件会检查其顺序，需要重新排序时发出警告。启用 `fix` 后，插件会把排序后的内容写回文件，而不是发出警告。

插件不会修改传给后续构建流程的代码：它只读取源文件，只有启用 `fix` 时才会改写它们。

:::warning 开发中
目前支持的打包工具是 Vite 和 Rsbuild。由于基于 [unplugin](https://github.com/unjs/unplugin)，包中也有 Rspack、webpack、Rollup 和 Rolldown 的入口，但尚未测试。
:::

## 安装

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

## 处理范围

- 扩展名受 annealer 支持的文件（`.html`、`.htm`、`.vue`、`.css`、`.scss`、`.sass`、`.less`），`node_modules` 中的文件除外。语言由扩展名决定。
- 不作为模块加载的 HTML：Vite 开发服务器上的 `index.html`（Vite 构建时它会作为模块加载），以及 Rsbuild 的 `html.template` 指定为单个路径时的文件。按入口用函数指定的模板不会检查。
- 带查询参数的请求（如 `App.vue?vue&type=style&index=0`）会被跳过。它们只包含文件的一部分，写回会破坏文件。整个 `.vue` 文件（包括 `<style>` 块）只检查一次。
- annealer 无法解析的输入会以警告报告并保持原样，不会导致构建失败。
- 构建结束时会显示数量，例如 `Total: 5, processed: 4, skipped: 1`。processed 包括无需更改的文件；skipped 是无法解析的文件。Vite 开发服务器在关闭时显示。

## 选项

```ts
annealer({
  fix: false,
  include: undefined,
  exclude: /node_modules/,
  formatOptions: {},
  overrides: []
});
```

| 选项              | 默认值              | 说明                                                                                                       |
| --------------- | ---------------- | -------------------------------------------------------------------------------------------------------- |
| `fix`           | `false`          | 把排序后的内容写回文件。为 `false` 时，只以警告报告需要修改的文件。                                                                   |
| `include`       | 支持的扩展名           | 要处理的文件（字符串 glob 或正则表达式）。                                                                                 |
| `exclude`       | `/node_modules/` | 要跳过的文件。                                                                                                  |
| `formatOptions` | `{}`             | 应用于所有文件的选项：`profile`、`classOrder` 和 `stylesheetOrder`，与 [`format()`](/annealer/zh/api/javascript.md) 相同。 |
| `overrides`     | `[]`             | 只应用于部分文件的选项。参见[覆盖配置](#overrides)。                                                                        |

`formatOptions` 接受 [`format()` 选项](/annealer/zh/api/javascript.md)中除 `language` 以外的选项，`language` 由每个文件的扩展名决定。Vue 和 HTML 文件包含 `<style>` 块和 `style` 属性，因此 `stylesheetOrder` 不仅适用于独立的样式表，也适用于它们。

配置文件在 [`plugin`](/annealer/zh/api/profile.md#plugin) 中列出的包，从项目根目录开始查找 `node_modules/<package>/annealer.yaml` 并读取。如需以其他方式加载，请在 `formatOptions` 中提供 `resolvePlugin`。

```ts
import { readFileSync } from 'node:fs';

annealer({
  formatOptions: { profile: readFileSync('annealer.yaml', 'utf8') }
});
```

### 覆盖配置 \{#overrides}

当不同目录或文件类型需要不同设置时，使用 `overrides`。每个条目包含：

- `files`：适用的文件。
- `exclude`（可选）：从 `files` 中排除的文件。
- `formatOptions`：这些文件使用的选项，覆盖在基础 `formatOptions` 之上。

所有 `files` 匹配的条目按顺序叠加，因此**最后一个匹配的条目生效**。

```ts
annealer({
  formatOptions: { classOrder: 'tailwind' },
  overrides: [
    // legacy 目录使用 Bootstrap 类顺序，keep 目录除外。
    { files: /src\/legacy\//, exclude: /keep\//, formatOptions: { classOrder: 'bootstrap' } },
    // 把 .tpl 模板当作 HTML 处理。
    { files: /\.tpl$/, formatOptions: { language: 'html' } }
  ]
});
```

`language` 只能在覆盖配置中设置，由 `files` 限定范围。被覆盖配置指定了语言的文件，即使扩展名不受支持也会被处理。

## 警告

警告通过打包工具输出（Vite 中为 `[plugin unplugin-annealer] …`）。不经过模块处理流程的 HTML 的警告以 `♨️ [annealer] …` 输出。

## 与格式化工具一起使用

启用 `fix` 后，插件会在编辑器或格式化工具保存文件之后、打包工具运行期间写入 annealer 的结果。因此保存时自动格式化和插件可能轮流改写同一个文件，格式化工具的结果也可能需要再处理一次。如果这造成困扰，请在打包工具中关闭 `fix`，并在格式化工具之前运行的脚本中使用 [`anyl --write`](/annealer/zh/api/cli.md)。参见[与格式化工具和 Linter 一起使用](/annealer/zh/guide/start/getting-started.md#with-formatters-and-linters)。
