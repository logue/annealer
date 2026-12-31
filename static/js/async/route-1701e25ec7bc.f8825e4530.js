"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["jcl"],{UH(e,s,r){r.N(s);var n=r.r("H"),i=r.r("X"),l=r.r("dn");function d(e){let s={a:"a",code:"code",em:"em",h1:"h1",h2:"h2",h3:"h3",li:"li",p:"p",pre:"pre",span:"span",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...i.R(),...e.components};return n.jsxs(n.Fragment,{children:[n.jsxs(s.h1,{id:"简介",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#简介",children:"#"}),"简介"]}),`
`,n.jsx(s.p,{children:"annealer 是一个按语义对 HTML 和 Vue 模板属性进行排序的格式化工具。它也会对样式表（CSS、SCSS、Sass、Less）中的声明进行排序。排序规则由可替换的 YAML 配置文件定义，而不是硬编码在程序中。"}),`
`,n.jsx(s.pre,{className:"shiki css-variables",style:{backgroundColor:"var(--shiki-background)",color:"var(--shiki-foreground)"},tabIndex:"0",lang:"html",children:n.jsxs(s.code,{children:[n.jsx(s.span,{className:"line",children:n.jsx(s.span,{style:{color:"var(--shiki-token-comment)"},children:"\x3c!-- 输入 --\x3e"})}),`
`,n.jsxs(s.span,{className:"line",children:[n.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:"<"}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),n.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" title"}),n.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"Home"'}),n.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" href"}),n.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"/"'}),n.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" id"}),n.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"home"'}),n.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">Home</"}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),n.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">"})]}),`
`,n.jsx(s.span,{className:"line"}),`
`,n.jsx(s.span,{className:"line",children:n.jsx(s.span,{style:{color:"var(--shiki-token-comment)"},children:"\x3c!-- 输出（html 配置文件） --\x3e"})}),`
`,n.jsxs(s.span,{className:"line",children:[n.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:"<"}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),n.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" id"}),n.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"home"'}),n.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" title"}),n.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"Home"'}),n.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" href"}),n.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"/"'}),n.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">Home</"}),n.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),n.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">"})]})]})}),`
`,n.jsx(l.P,{type:"warning",title:"开发中",children:n.jsx(s.p,{children:`
annealer 仍在积极开发中。配置文件格式在宣布稳定之前仍可能发生变化。`})}),`
`,n.jsxs(s.h2,{id:"why-attribute-order-matters",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#why-attribute-order-matters",children:"#"}),"为什么属性顺序很重要"]}),`
`,n.jsxs(s.h3,{id:"顺序是代码审查问题而非外观问题",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#顺序是代码审查问题而非外观问题",children:"#"}),"顺序是代码审查问题，而非外观问题"]}),`
`,n.jsx(s.p,{children:"当多个贡献者长期编辑同一个组件时，属性会被添加、删除和改写。如果没有固定规则，属性列表就会被打乱，diff 中也会混入实际上没有变化的行。稳定且基于规则的顺序可以让 diff 只包含真正的改动，从而降低审查成本。"}),`
`,n.jsxs(s.h3,{id:"属性承载着不同的语义分量",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#属性承载着不同的语义分量",children:"#"}),"属性承载着不同的语义分量"]}),`
`,n.jsx(s.p,{children:"HTML 属性并不是一组无序的字符串："}),`
`,n.jsxs(s.ul,{children:[`
`,n.jsxs(s.li,{children:["有些定义元素",n.jsx(s.strong,{children:"是什么"}),"（",n.jsx(s.code,{children:"is"}),"、组件名）。"]}),`
`,n.jsxs(s.li,{children:["有些控制其",n.jsx(s.strong,{children:"状态或行为"}),"（",n.jsx(s.code,{children:"v-if"}),"、",n.jsx(s.code,{children:"v-model"}),"、",n.jsx(s.code,{children:"disabled"}),"、",n.jsx(s.code,{children:"width"}),"/",n.jsx(s.code,{children:"height"}),"）。"]}),`
`,n.jsxs(s.li,{children:["有些为人类读者",n.jsx(s.strong,{children:"补充含义"}),"（",n.jsx(s.code,{children:"title"}),"、",n.jsx(s.code,{children:"alt"}),"）。"]}),`
`,n.jsxs(s.li,{children:["有些将含义",n.jsx(s.strong,{children:"传递"}),"给辅助技术等外部系统（",n.jsx(s.code,{children:"aria-*"}),"）。"]}),`
`]}),`
`,n.jsx(s.p,{children:"按字母顺序排序或保持书写顺序都会掩盖这种结构。annealer 对属性进行排序，使元素的语义结构在源代码中一目了然。"}),`
`,n.jsxs(s.p,{children:["这种分组并非随意的偏好。WAI-ARIA 规范本身就将 ",n.jsx(s.code,{children:"aria-*"})," 属性分为",n.jsx(s.em,{children:"属性（properties）"}),"（使用过程中不变）和",n.jsx(s.em,{children:"状态（states）"}),"（会变化）。annealer 采用了这一划分。"]}),`
`,n.jsxs(s.h3,{id:"样式表同样值得这样对待",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#样式表同样值得这样对待",children:"#"}),"样式表同样值得这样对待"]}),`
`,n.jsx(s.p,{children:'CSS 属性也有各自的角色：布局、外观、依赖状态的表现。"按语义排序"的原则同样适用于声明顺序。'}),`
`,n.jsxs(s.h2,{id:"relation-to-vue-attributes-order",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#relation-to-vue-attributes-order",children:"#"}),"与 ",n.jsx(s.code,{children:"vue/attributes-order"})," 的关系"]}),`
`,n.jsxs(s.p,{children:["Vue.js 风格指南已经为属性定义了优先级列表，eslint-plugin-vue 将其实现为 ",n.jsx(s.code,{children:"vue/attributes-order"}),"。annealer 的 Vue 配置文件以相同的默认顺序为起点，因此不再使用 ESLint 的项目也能得到相同的结果。"]}),`
`,n.jsx(s.p,{children:"在此基础上，annealer 增加了："}),`
`,n.jsxs(s.ul,{children:[`
`,n.jsxs(s.li,{children:[n.jsx(s.strong,{children:"同名聚合"}),"：同一属性的静态形式和绑定形式保持在一起（",n.jsx(s.code,{children:"class"})," 紧挨 ",n.jsx(s.code,{children:":class"}),"）。"]}),`
`,n.jsxs(s.li,{children:[n.jsx(s.strong,{children:"ARIA 子排序"}),"：role → name → description → property → state，遵循 WAI-ARIA 的属性/状态划分。"]}),`
`,n.jsxs(s.li,{children:[n.jsx(s.strong,{children:"纯 HTML 支持"}),"，适用于不使用 Vue 模板的项目。"]}),`
`,n.jsxs(s.li,{children:[n.jsx(s.strong,{children:"样式表声明顺序"}),"，按",n.jsx(s.a,{href:"/zh/guide/concepts/stylesheets.html#stylesheet-orders",children:"样式表顺序"}),"以属性分组。"]}),`
`]}),`
`,n.jsxs(s.p,{children:["annealer 并不是 ",n.jsx(s.code,{children:"vue/attributes-order"})," 的竞争对手。它继承并扩展了后者的设计。对于用 rslint 或 oxlint 取代 ESLint 的团队，它让这项功能得以延续。"]}),`
`,n.jsxs(s.h2,{id:"why-a-new-tool",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#why-a-new-tool",children:"#"}),"为什么要做一个新工具"]}),`
`,n.jsx(s.p,{children:"我们评估了 Biome、rslint、oxlint、oxfmt 和 markup_fmt。它们都不能按语义对 Vue/HTML 属性排序："}),`
`,n.jsxs(s.table,{children:[n.jsx(s.thead,{children:n.jsxs(s.tr,{children:[n.jsx(s.th,{children:"工具"}),n.jsx(s.th,{children:"现状"})]})}),n.jsxs(s.tbody,{children:[n.jsxs(s.tr,{children:[n.jsxs(s.td,{children:["Biome（",n.jsx(s.code,{children:"useSortedAttributes"}),"，HTML）"]}),n.jsxs(s.td,{children:["分类固定且未文档化；不会像 Vue 风格指南那样放置 ",n.jsx(s.code,{children:"id"})," 等非指令属性；与一个已知的回归问题（属性重复/丢失）共用基础设施。"]})]}),n.jsxs(s.tr,{children:[n.jsx(s.td,{children:"rslint"}),n.jsx(s.td,{children:"没有支持 Vue 的计划（维护者的决定）。"})]}),n.jsxs(s.tr,{children:[n.jsx(s.td,{children:"oxlint"}),n.jsx(s.td,{children:"Vue 规则仅关注正确性；没有属性顺序规则。"})]}),n.jsxs(s.tr,{children:[n.jsx(s.td,{children:"oxfmt"}),n.jsx(s.td,{children:"按设计无法处理模板标记。"})]}),n.jsxs(s.tr,{children:[n.jsx(s.td,{children:"markup_fmt"}),n.jsx(s.td,{children:"可以格式化 Vue/Svelte/Astro 模板，但没有对属性排序的选项。"})]})]})]}),`
`,n.jsx(s.p,{children:n.jsx(s.strong,{children:"annealer 新增的是基于语义的属性分组，以及按属性对样式表声明分组；在重排可能改变含义的地方保持源代码顺序。"})}),`
`,n.jsxs(s.h2,{id:"scope",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#scope",children:"#"}),"适用范围"]}),`
`,n.jsxs(s.ul,{children:[`
`,n.jsxs(s.li,{children:["对 HTML 以及 Vue 3 SFC ",n.jsx(s.code,{children:"<template>"})," 块中的属性排序。"]}),`
`,n.jsxs(s.li,{children:["属性规范化：",n.jsx(s.code,{children:"v-bind:"})," → ",n.jsx(s.code,{children:":"}),"，",n.jsx(s.code,{children:"v-on:"})," → ",n.jsx(s.code,{children:"@"}),"，组件 prop 的 camelCase → kebab-case。"]}),`
`,n.jsxs(s.li,{children:["多行标签的布局规则，相当于 ",n.jsx(s.code,{children:"vue/html-closing-bracket-newline"}),"、",n.jsx(s.code,{children:"vue/max-attributes-per-line"}),"（多行）、",n.jsx(s.code,{children:"vue/html-self-closing"})," 和 ",n.jsx(s.code,{children:"vue/multiline-html-element-content-newline"}),"。"]}),`
`,n.jsxs(s.li,{children:["按属性分组排列 ",n.jsx(s.code,{children:"<style>"})," 块和独立文件中的 CSS/SCSS/Sass/Less 声明。仅改变顺序；格式交由格式化工具处理。"]}),`
`,n.jsxs(s.li,{children:["可选择对静态 ",n.jsx(s.code,{children:"style"})," 属性中的声明排序。"]}),`
`,n.jsxs(s.li,{children:["标记和样式表注释中的",n.jsx(s.a,{href:"/zh/guide/features/disable-directives.html",children:"禁用指令"}),"。"]}),`
`,n.jsxs(s.li,{children:["可选择对静态 ",n.jsx(s.code,{children:"class"})," 属性中的类排序（",n.jsx(s.a,{href:"/zh/guide/features/class-order.html",children:"类顺序"}),"）。"]}),`
`,n.jsxs(s.li,{children:["计划中：在项目依赖中发现",n.jsx(s.a,{href:"/zh/guide/design/library-profiles.html",children:"库配置文件"}),"。"]}),`
`,n.jsx(s.li,{children:"Svelte 不在首个版本的范围内。基于配置文件的设计应当允许日后在不重新设计的情况下加入。"}),`
`]}),`
`,n.jsxs(s.h2,{id:"non-goals",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#non-goals",children:"#"}),"非目标"]}),`
`,n.jsxs(s.ul,{children:[`
`,n.jsxs(s.li,{children:["重排文本或缩进。行宽和缩进交给外部格式化工具（",n.jsx(s.code,{children:"rs fmt"}),"、Prettier 等）。"]}),`
`,n.jsxs(s.li,{children:["Vue 2 语法（",n.jsx(s.code,{children:".sync"}),"、",n.jsx(s.code,{children:".native"})," 等）。"]}),`
`,n.jsx(s.li,{children:"通用的 HTML/CSS 校验。"}),`
`,n.jsxs(s.li,{children:["处理已废弃或过时的标记（",n.jsx(s.code,{children:"<xmp>"}),"、",n.jsx(s.code,{children:"<center>"}),"、",n.jsx(s.code,{children:"<font>"}),"、",n.jsx(s.code,{children:"<marquee>"}),"、",n.jsx(s.code,{children:"bgcolor"})," 等）。annealer 从不对其发出警告、删除或替换。它只在周围文档需要的范围内解析这些标记（例如 ",n.jsx(s.code,{children:"<xmp>"})," 的内容是原始文本，因此其中的标签保持不变）。检测它们是 linter 或校验器的工作。"]}),`
`]}),`
`,n.jsxs(s.h2,{id:"next-steps",children:[n.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#next-steps",children:"#"}),"下一步"]}),`
`,n.jsxs(s.ul,{children:[`
`,n.jsxs(s.li,{children:[n.jsx(s.a,{href:"/zh/guide/start/getting-started.html",children:"快速开始"}),"：通过 CLI 或 JavaScript 运行 annealer。"]}),`
`,n.jsxs(s.li,{children:[n.jsx(s.a,{href:"/zh/guide/concepts/attribute-order.html",children:"属性顺序"}),"：了解属性如何被分类和排序。"]}),`
`]})]})}function t(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:s}={...i.R(),...e.components};return s?(i.R(),n.jsx(s,{...e,children:n.jsx(d,{...e})})):d(e)}t.__RSPRESS_PAGE_META={},t.__RSPRESS_PAGE_META["zh%2Fguide%2Fstart%2Fintroduction.md"]={toc:[{id:"why-attribute-order-matters",text:"为什么属性顺序很重要",depth:2},{id:"顺序是代码审查问题而非外观问题",text:"顺序是代码审查问题，而非外观问题",depth:3},{id:"属性承载着不同的语义分量",text:"属性承载着不同的语义分量",depth:3},{id:"样式表同样值得这样对待",text:"样式表同样值得这样对待",depth:3},{id:"relation-to-vue-attributes-order",text:"与 `vue/attributes-order` 的关系",depth:2},{id:"why-a-new-tool",text:"为什么要做一个新工具",depth:2},{id:"scope",text:"适用范围",depth:2},{id:"non-goals",text:"非目标",depth:2},{id:"next-steps",text:"下一步",depth:2}],title:"简介",headingTitle:"简介",frontmatter:{description:"annealer 是什么、为什么属性顺序很重要、它与 vue/attributes-order 的关系，以及其适用范围与非目标。"}},r.d(s,{},{default:t})}}]);