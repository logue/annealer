"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["f"],{I2(e,i,s){s.N(i);var r=s.r("H"),d=s.r("Rx"),n=s.r("ES");function l(e){let i={a:"a",code:"code",h1:"h1",h2:"h2",h3:"h3",li:"li",p:"p",strong:"strong",ul:"ul",...d.R(),...e.components};return(0,r.jsxs)(r.Fragment,{children:[(0,r.jsxs)(i.h1,{id:"值排序",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#值排序",children:"#"}),"值排序"]}),`
`,(0,r.jsx)(n.P,{type:"info",title:"状态",children:(0,r.jsxs)(i.p,{children:[`
两者均已实现：静态 `,(0,r.jsx)(i.code,{children:"style"})," 属性（可选，参见",(0,r.jsx)(i.a,{href:"/zh/guide/concepts/stylesheets.html#static-style-attributes-opt-in",children:"样式表"}),"）和使用可替换类顺序的 ",(0,r.jsx)(i.code,{children:"class"})," 值（参见",(0,r.jsx)(i.a,{href:"/zh/guide/features/class-order.html",children:"类顺序"}),"），并内置 ",(0,r.jsx)(i.code,{children:"tailwind"})," 顺序。另外还内置了 Bootstrap 6（alpha）的草案 ",(0,r.jsx)(i.code,{children:"bootstrap"})," 顺序；它是实验性的，并非 Bootstrap 官方顺序。本页记录其背后的原则。"]})}),`
`,(0,r.jsx)(i.p,{children:"属性顺序是一个维度，属性内部值的顺序是另一个维度。这一需求并非 Tailwind 所特有：任何基于类的 CSS 框架（Bootstrap、Tailwind、项目自己的工具类集合）都能从固定的类顺序中受益，理由与属性相同——保持 diff 稳定。"}),`
`,(0,r.jsxs)(i.h2,{id:"principles",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#principles",children:"#"}),"原则"]}),`
`,(0,r.jsxs)(i.h3,{id:"static-values-only",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#static-values-only",children:"#"}),"仅限静态值"]}),`
`,(0,r.jsxs)(i.p,{children:["绑定的属性（",(0,r.jsx)(i.code,{children:":class"}),"、",(0,r.jsx)(i.code,{children:":style"}),"、",(0,r.jsx)(i.code,{children:"v-bind:*"}),"）包含的是表达式，而不是值。annealer 从不查看其内部。"]}),`
`,(0,r.jsxs)(i.p,{children:["这与 ",(0,r.jsx)(i.code,{children:"eslint-plugin-tailwindcss"}),"（",(0,r.jsx)(i.code,{children:"classnames-order"}),"）和 ",(0,r.jsx)(i.code,{children:"prettier-plugin-tailwindcss"})," 不同，后两者还会对 ",(0,r.jsx)(i.code,{children:":class"})," 表达式和 ",(0,r.jsx)(i.code,{children:"clsx()"})," 风格调用中的字符串字面量排序。"]}),`
`,(0,r.jsxs)(i.h3,{id:"a-library-agnostic-mechanism-with-library-specific-profiles",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#a-library-agnostic-mechanism-with-library-specific-profiles",children:"#"}),"与库无关的机制，搭配库专用的配置文件"]}),`
`,(0,r.jsxs)(i.p,{children:["类顺序与属性分组一样，是普通的配置文件数据，而不是代码分支。这是",(0,r.jsx)(i.a,{href:"/zh/guide/design/library-profiles.html",children:"库配置文件"}),"的第一个具体案例。"]}),`
`,(0,r.jsxs)(i.h3,{id:"the-library-owns-its-class-order",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#the-library-owns-its-class-order",children:"#"}),"类顺序归库所有"]}),`
`,(0,r.jsx)(i.p,{children:"一个框架的标准类顺序是该框架的设计决策，而不是 annealer 的。annealer 提供机制和配置文件格式。"}),`
`,(0,r.jsxs)(i.ul,{children:[`
`,(0,r.jsxs)(i.li,{children:[(0,r.jsx)(i.strong,{children:"Bootstrap"}),"：annealer 携带草案配置文件向上游提出这一机制（Bootstrap 6 正在开发中），由 Bootstrap 自己定义和维护顺序。"]}),`
`,(0,r.jsxs)(i.li,{children:[(0,r.jsx)(i.strong,{children:"Tailwind"}),"：顺序已由 Tailwind 的引擎定义。annealer 将其作为内置 YAML（",(0,r.jsx)(i.code,{children:"tailwind"}),"）提供，由 Tailwind 生成并与之核对。它遵循 ",(0,r.jsx)(i.code,{children:"eslint-plugin-tailwindcss"})," ",(0,r.jsx)(i.code,{children:"classnames-order"})," 的规范，只是保留重复项（见下文）。"]}),`
`]}),`
`,(0,r.jsxs)(i.h3,{id:"the-profile-format-is-a-public-contract",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#the-profile-format-is-a-public-contract",children:"#"}),"配置文件格式是公共契约"]}),`
`,(0,r.jsxs)(i.p,{children:["预期会有第三方编写和分发配置文件。在提出提案之前，",(0,r.jsx)(i.code,{children:"schemaVersion"}),"、JSON Schema 和格式文档必须稳定。包中附带的配置文件通过 ",(0,r.jsx)(i.a,{href:"/zh/api/profile.html#plugin",children:(0,r.jsx)(i.code,{children:"plugin"})})," 按名称加载。"]}),`
`,(0,r.jsxs)(i.h3,{id:"an-approximate-self-contained-order",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#an-approximate-self-contained-order",children:"#"}),"近似且自包含的顺序"]}),`
`,(0,r.jsxs)(i.p,{children:["Tailwind 的官方顺序来源于每个项目自己的 Tailwind 构建（v4 的 ",(0,r.jsx)(i.code,{children:"@theme"})," 和自定义工具类、v3 的 ",(0,r.jsx)(i.code,{children:"tailwind.config.js"}),"），只有 Tailwind 自身才能计算出来。annealer 则用 YAML 定义顺序："]}),`
`,(0,r.jsxs)(i.ul,{children:[`
`,(0,r.jsx)(i.li,{children:"对标准工具类而言接近官方顺序，"}),`
`,(0,r.jsx)(i.li,{children:"自定义工具类是未知的，"}),`
`,(0,r.jsx)(i.li,{children:"不需要 JavaScript 运行时。"}),`
`]}),`
`,(0,r.jsxs)(i.h3,{id:"never-change-meaning",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#never-change-meaning",children:"#"}),"绝不改变含义"]}),`
`,(0,r.jsx)(i.p,{children:"对类重新排序不会改变 CSS 的语义。重复的类会被保留（删除它们是 lint 的职责），未知的类也从不会被丢弃。"}),`
`,(0,r.jsxs)(i.h2,{id:"design",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#design",children:"#"}),"设计"]}),`
`,(0,r.jsxs)(i.ul,{children:[`
`,(0,r.jsxs)(i.li,{children:[(0,r.jsx)(i.strong,{children:"类按其设置的 CSS 属性排名"}),"，采用 Tailwind 的比较方式：未知类、变体、属性顺序中第一个不同的属性、属性数量，最后是名称。属性与库无关，因此 Bootstrap 配置文件可以使用相同的格式（",(0,r.jsx)(i.code,{children:"d-flex"})," 设置 ",(0,r.jsx)(i.code,{children:"display"}),"，",(0,r.jsx)(i.code,{children:"mt-3"})," 设置 ",(0,r.jsx)(i.code,{children:"margin-top"}),"）。"]}),`
`,(0,r.jsxs)(i.li,{children:[(0,r.jsx)(i.strong,{children:"变体"}),"（Tailwind 的 ",(0,r.jsx)(i.code,{children:"md:"}),"、",(0,r.jsx)(i.code,{children:"hover:"}),"）是一个独立的维度：一个分隔符和一份按等级排列的变体模式列表。"]}),`
`,(0,r.jsxs)(i.li,{children:[(0,r.jsx)(i.strong,{children:"模式"}),"比属性模式更丰富：",(0,r.jsx)(i.code,{children:"*"})," 可出现在任意位置，并支持 ",(0,r.jsx)(i.code,{children:"{name}"})," 取值集合，最具体的匹配胜出。",(0,r.jsx)(i.code,{children:"text-center"}),"、",(0,r.jsx)(i.code,{children:"text-lg"})," 和 ",(0,r.jsx)(i.code,{children:"text-red-500"})," 会解析到不同的规则。"]}),`
`,(0,r.jsxs)(i.li,{children:[(0,r.jsx)(i.strong,{children:"类顺序是独立的配置文件"}),"，不属于属性配置文件，因此可以与任何属性配置文件组合：",(0,r.jsx)(i.code,{children:"--class-order"}),"、",(0,r.jsx)(i.code,{children:"classOrder"})," 选项，或配置文件中的 ",(0,r.jsx)(i.code,{children:"classOrder"}),"。"]}),`
`]}),`
`,(0,r.jsxs)(i.h2,{id:"resolved-questions",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#resolved-questions",children:"#"}),"已解决的问题"]}),`
`,(0,r.jsxs)(i.ul,{children:[`
`,(0,r.jsxs)(i.li,{children:["未知类放在哪里：",(0,r.jsx)(i.code,{children:"unknown: start"}),"（Tailwind 的顺序）或 ",(0,r.jsx)(i.code,{children:"end"}),"。"]}),`
`,(0,r.jsxs)(i.li,{children:[(0,r.jsx)(i.code,{children:"class"})," 值内部的空白会被保留：类在现有的分隔符之间移动，与 ",(0,r.jsx)(i.code,{children:"eslint-plugin-tailwindcss"})," 的做法相同。"]}),`
`]}),`
`,(0,r.jsxs)(i.h2,{id:"open-questions",children:[(0,r.jsx)(i.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#open-questions",children:"#"}),"待解决的问题"]}),`
`,(0,r.jsxs)(i.ul,{children:[`
`,(0,r.jsxs)(i.li,{children:["中缀断点（Bootstrap 的 ",(0,r.jsx)(i.code,{children:"col-md-6"}),"、",(0,r.jsx)(i.code,{children:"d-lg-none"}),"）尚未成为独立的维度。配置文件只能通过模式对其排名。"]}),`
`,(0,r.jsxs)(i.li,{children:["属性配置文件组合方式的最终设计（例如 ",(0,r.jsx)(i.code,{children:"extends: vue"}),"，目前为暂定）。这同样服务于库专用的属性规则。"]}),`
`]})]})}function c(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:i}={...d.R(),...e.components};return i?(0,r.jsx)(i,{...e,children:(0,r.jsx)(l,{...e})}):l(e)}c.__RSPRESS_PAGE_META={},c.__RSPRESS_PAGE_META["zh%2Fguide%2Fdesign%2Fvalue-ordering.md"]={toc:[{id:"principles",text:"原则",depth:2},{id:"static-values-only",text:"仅限静态值",depth:3},{id:"a-library-agnostic-mechanism-with-library-specific-profiles",text:"与库无关的机制，搭配库专用的配置文件",depth:3},{id:"the-library-owns-its-class-order",text:"类顺序归库所有",depth:3},{id:"the-profile-format-is-a-public-contract",text:"配置文件格式是公共契约",depth:3},{id:"an-approximate-self-contained-order",text:"近似且自包含的顺序",depth:3},{id:"never-change-meaning",text:"绝不改变含义",depth:3},{id:"design",text:"设计",depth:2},{id:"resolved-questions",text:"已解决的问题",depth:2},{id:"open-questions",text:"待解决的问题",depth:2}],title:"值排序",headingTitle:"值排序",frontmatter:{description:"使用库专用的类顺序配置文件对静态 class 属性中的标记进行排序的原则，以及仍待解决的问题。"}},s.d(i,{},{default:c})}}]);