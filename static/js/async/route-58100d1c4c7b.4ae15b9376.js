"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["ik"],{iX(e,s,n){n.N(s);var r=n.r("Hv"),d=n.r("X3");function i(e){let s={a:"a",code:"code",h1:"h1",h2:"h2",li:"li",ol:"ol",pre:"pre",span:"span",strong:"strong",ul:"ul",...d.R(),...e.components};return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)(s.h1,{id:"设计决策",children:[(0,r.jsx)(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#设计决策",children:"#"}),"设计决策"]}),`
`,(0,r.jsxs)(s.h2,{id:"architecture",children:[(0,r.jsx)(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#architecture",children:"#"}),"架构"]}),`
`,(0,r.jsx)(r.Fragment,{children:(0,r.jsx)(s.pre,{className:"shiki css-variables",style:{backgroundColor:"var(--shiki-background)",color:"var(--shiki-foreground)"},tabIndex:"0",lang:"text",children:(0,r.jsxs)(s.code,{children:[(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{children:"annealer (core)  纯函数：format(input: &str, config: &Config)"})}),`
`,(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{children:"                   -> Result<String, FormatError>"})}),`
`,(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{children:"                 不做文件 I/O。可构建为 wasm32-unknown-unknown。"})}),`
`,(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{children:"                 使用 raffia 解析 CSS/SCSS/Sass/Less。"})}),`
`,(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{})}),`
`,(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{children:"anyl (CLI)       负责文件 I/O 和参数解析；调用核心。"})}),`
`,(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{})}),`
`,(0,r.jsx)(s.span,{className:"line",children:(0,r.jsx)(s.span,{children:"annealer (npm)   核心的 WebAssembly 构建，外加 TypeScript 封装。"})})]})})}),`
`,(0,r.jsxs)(s.ul,{children:[`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"单个 crate。"})," 目前核心和 CLI 位于同一个 crate（",(0,r.jsx)(s.code,{children:"crates/annealer"}),"）中。只有在真正需要时才会拆分为 workspace，以避免过早抽象。CLI 依赖的 ",(0,r.jsx)(s.code,{children:"clap"})," 位于默认的 ",(0,r.jsx)(s.code,{children:"cli"})," feature 之后，因此使用 ",(0,r.jsx)(s.code,{children:"--no-default-features"})," 即可将库构建为 WebAssembly。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"配置文件是 YAML，而不是代码。"})," HTML、Vue 以及未来的配置文件都是数据。每个配置文件都有 ",(0,r.jsx)(s.code,{children:"schemaVersion"}),"，因为该格式与 Rust 函数签名一样，都是公共 API。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"严格校验。"})," 解析配置文件时会拒绝未知键，因此拼写错误会立即暴露。另提供 JSON Schema（draft-07）以支持编辑器。draft-07 无法表达的两条规则（恰好一个 fallback 分组、分组名唯一）仅由加载器检查。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"样式表顺序是独立的配置文件"}),"，与属性配置文件分开，使独立样式表与 HTML、Vue 中的 ",(0,r.jsx)(s.code,{children:"<style>"})," 块共享同一定义。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"只改变顺序。"})," annealer 按分组原样移动声明，组内不排序，因为那可能改变结果。空白、引号和其他格式交由 Prettier 或 Oxfmt 等格式化工具处理。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"npm 包内嵌 WebAssembly 二进制"}),"（base64），而不是单独提供 ",(0,r.jsx)(s.code,{children:".wasm"})," 文件。代价是压缩前体积增加约 33%；换来的是 ",(0,r.jsx)(s.code,{children:"format()"})," 为同步函数，并且无需配置打包工具或加载器。"]}),`
`]}),`
`,(0,r.jsxs)(s.h2,{id:"decisions-made-during-implementation",children:[(0,r.jsx)(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#decisions-made-during-implementation",children:"#"}),"实现过程中的决策"]}),`
`,(0,r.jsxs)(s.ol,{children:[`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"HTML 配置文件的顺序。"})," 最初的表格没有为未匹配的属性以及 ",(0,r.jsx)(s.code,{children:"alt"}),"/",(0,r.jsx)(s.code,{children:"title"})," 留出位置。最终商定的顺序为 id → class → 补充（",(0,r.jsx)(s.code,{children:"alt"}),"、",(0,r.jsx)(s.code,{children:"title"}),"、",(0,r.jsx)(s.code,{children:"placeholder"}),"）→ 语义（",(0,r.jsx)(s.code,{children:"type"}),"、",(0,r.jsx)(s.code,{children:"href"}),"、",(0,r.jsx)(s.code,{children:"src"}),"、",(0,r.jsx)(s.code,{children:"srcset"}),"）→ 键值（",(0,r.jsx)(s.code,{children:"name"}),"、",(0,r.jsx)(s.code,{children:"value"}),"、",(0,r.jsx)(s.code,{children:"content"}),"）→ 尺寸（",(0,r.jsx)(s.code,{children:"width"}),"、",(0,r.jsx)(s.code,{children:"height"}),"）→ 其他（状态：",(0,r.jsx)(s.code,{children:"disabled"}),"、",(0,r.jsx)(s.code,{children:"checked"})," 等）→ ARIA → data → 事件。Vue 配置文件在其其他属性层级内部使用相同的顺序。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsxs)(s.strong,{children:['"静态先于绑定"仅适用于 ',(0,r.jsx)(s.code,{children:"class"}),"。"]})," 对于其他名称，聚合簇保持源顺序，因为 Vue 合并 ",(0,r.jsx)(s.code,{children:"style"})," 时后出现的声明优先，而对于其他重复项只保留一个值。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsxs)(s.strong,{children:[(0,r.jsx)(s.code,{children:"spreadSafe"})," 分组。"]})," 编译期指令从不与 ",(0,r.jsx)(s.code,{children:"v-bind"})," 展开对象合并，因此可以跨越展开移动。其他所有属性都保持在各自的片段内。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"多行标签中每行一个属性。"})," 否则重新排序可能会让两个属性挤在同一行。这与 ",(0,r.jsx)(s.code,{children:"vue/max-attributes-per-line"})," 的多行默认值一致，可以通过 ",(0,r.jsx)(s.code,{children:"layout.oneAttributePerLine"})," 关闭。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"Vue 第 8 层被拆分"}),"为先其他指令、后其他属性，与 ",(0,r.jsx)(s.code,{children:"vue/attributes-order"}),"（",(0,r.jsx)(s.code,{children:"OTHER_DIRECTIVES"})," → ",(0,r.jsx)(s.code,{children:"OTHER_ATTR"}),"）一致。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsxs)(s.strong,{children:[(0,r.jsx)(s.code,{children:"void: always"})," 与 ",(0,r.jsx)(s.code,{children:"vue/html-self-closing"})," 的默认值"]}),"（",(0,r.jsx)(s.code,{children:"html.void: never"}),"）不同。保留该 ESLint 规则的项目需要让其中一方对齐。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsxs)(s.strong,{children:["HTML 配置文件中同样开启 ",(0,r.jsx)(s.code,{children:"contentNewline"}),"。"]})," 块级内容开头和结尾的空白不会被渲染，而 ",(0,r.jsx)(s.code,{children:"ignore"})," 列表涵盖了可能会显示空白的元素。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"带厂商前缀的声明排在最前"}),"（",(0,r.jsx)(s.code,{children:"vendorPrefix: start"}),"），这样标准属性最后声明并生效。参见",(0,r.jsx)(s.a,{href:"/zh/guide/concepts/stylesheets.html#vendor-prefixes-vendorprefix-start",children:"样式表"}),"。"]}),`
`]}),`
`,(0,r.jsxs)(s.h2,{id:"resolved-questions",children:[(0,r.jsx)(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#resolved-questions",children:"#"}),"已解决的问题"]}),`
`,(0,r.jsxs)(s.ul,{children:[`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsxs)(s.strong,{children:[(0,r.jsx)(s.code,{children:"v-model"})," 与普通的 ",(0,r.jsx)(s.code,{children:"value"})]}),"：从不聚合。键 ",(0,r.jsx)(s.code,{children:"v-model"})," 与 ",(0,r.jsx)(s.code,{children:"value"})," 不同。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.strong,{children:"配置文件的严格程度"}),"：在解析时拒绝未知键。"]}),`
`]}),`
`,(0,r.jsxs)(s.h2,{id:"open-items",children:[(0,r.jsx)(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#open-items",children:"#"}),"待办事项"]}),`
`,(0,r.jsxs)(s.ul,{children:[`
`,(0,r.jsx)(s.li,{children:"Svelte 配置文件。"}),`
`,(0,r.jsxs)(s.li,{children:["静态 ",(0,r.jsx)(s.code,{children:"class"})," 属性的",(0,r.jsx)(s.a,{href:"/zh/guide/design/value-ordering.html",children:"值排序"}),"（Tailwind 近似顺序、Bootstrap 提案）。"]}),`
`,(0,r.jsxs)(s.li,{children:[(0,r.jsx)(s.a,{href:"/zh/guide/design/library-profiles.html",children:"库配置文件"}),"、配置文件组合（",(0,r.jsx)(s.code,{children:"extends"}),"）以及按标签或按组件的覆盖。"]}),`
`,(0,r.jsx)(s.li,{children:"除手写测试用例外，增加取自真实项目的测试用例。"}),`
`]})]})}function l(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:s}={...d.R(),...e.components};return s?(0,r.jsx)(s,{...e,children:(0,r.jsx)(i,{...e})}):i(e)}l.__RSPRESS_PAGE_META={},l.__RSPRESS_PAGE_META["zh%2Fguide%2Fdesign%2Fdecisions.md"]={toc:[{id:"architecture",text:"架构",depth:2},{id:"decisions-made-during-implementation",text:"实现过程中的决策",depth:2},{id:"resolved-questions",text:"已解决的问题",depth:2},{id:"open-items",text:"待办事项",depth:2}],title:"设计决策",headingTitle:"设计决策",frontmatter:{description:"annealer 的架构，以及实现过程中做出的设计决策及其理由。"}},n.d(s,{},{default:l})}}]);