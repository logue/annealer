"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["x"],{Hd(e,r,a){a.N(r);var d=a.r("H"),n=a.r("Rx"),i=a.r("ES");function l(e){let r={a:"a",code:"code",h1:"h1",h2:"h2",h3:"h3",li:"li",p:"p",ul:"ul",...n.R(),...e.components};return(0,d.jsxs)(d.Fragment,{children:[(0,d.jsxs)(r.h1,{id:"库配置文件",children:[(0,d.jsx)(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#库配置文件",children:"#"}),"库配置文件"]}),`
`,(0,d.jsx)(i.P,{type:"info",title:"状态",children:(0,d.jsxs)(r.p,{children:[`
按包名应用包的配置文件已作为 `,(0,d.jsx)(r.a,{href:"/zh/api/profile.html#plugin",children:(0,d.jsx)(r.code,{children:"plugin"})})," 实现。发现功能仍在计划中：下述策略已确定，但尚未实现。"]})}),`
`,(0,d.jsx)(r.p,{children:"annealer 将支持特定于某个库（UI 组件库、CSS 框架）的规则设置。这些设置复用现有的配置文件机制，而不是增加代码分支："}),`
`,(0,d.jsxs)(r.ul,{children:[`
`,(0,d.jsx)(r.li,{children:"属性分组，"}),`
`,(0,d.jsxs)(r.li,{children:["按元素种类的 ",(0,d.jsx)(r.code,{children:"layout.selfClosing"}),"，"]}),`
`,(0,d.jsx)(r.li,{children:"规范化选项，"}),`
`,(0,d.jsxs)(r.li,{children:["类值顺序（参见",(0,d.jsx)(r.a,{href:"/zh/guide/design/value-ordering.html",children:"值排序"}),"）。"]}),`
`]}),`
`,(0,d.jsxs)(r.p,{children:["这些机制保持通用且由数据驱动，因此库配置文件可以扩展或覆盖它们。配置文件组合（",(0,d.jsx)(r.a,{href:"/zh/api/profile.html#extends",children:(0,d.jsx)(r.code,{children:"extends"})}),"）已暂定实现；很可能还需要按标签或按组件的覆盖。"]}),`
`,(0,d.jsxs)(r.h2,{id:"discovery-policy",children:[(0,d.jsx)(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#discovery-policy",children:"#"}),"发现策略"]}),`
`,(0,d.jsxs)(r.h3,{id:"detected-by-annealer-yaml-in-the-package",children:[(0,d.jsx)(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#detected-by-annealer-yaml-in-the-package",children:"#"}),"通过包内的 ",(0,d.jsx)(r.code,{children:"annealer.yaml"})," 检测"]}),`
`,(0,d.jsxs)(r.p,{children:["当包的根目录中含有 ",(0,d.jsx)(r.code,{children:"annealer.yaml"})," 时，该包即提供库配置文件。该文件的存在是唯一的信号。annealer 不使用包名约定，也不根据包的内容进行猜测。"]}),`
`,(0,d.jsxs)(r.h3,{id:"direct-dependencies-only-by-default",children:[(0,d.jsx)(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#direct-dependencies-only-by-default",children:"#"}),"默认仅限直接依赖"]}),`
`,(0,d.jsxs)(r.p,{children:["只扫描项目的直接依赖。只有当库作者显式选择加入时，才会包含间接依赖。例如，基于 Bootstrap 构建的 UI 组件库可以在自己的 ",(0,d.jsx)(r.code,{children:"annealer.yaml"})," 中声明其携带 Bootstrap 的配置文件。"]}),`
`,(0,d.jsx)(r.p,{children:"依赖树深处存在某个包，并不意味着项目的标记使用了它的类。"}),`
`,(0,d.jsxs)(r.h3,{id:"detection-and-application-are-separate",children:[(0,d.jsx)(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#detection-and-application-are-separate",children:"#"}),"检测与应用相互独立"]}),`
`,(0,d.jsx)(r.p,{children:"检测只负责找出候选项并报告。只有当用户在其配置中显式指定时，配置文件才会被应用。"}),`
`,(0,d.jsx)(r.p,{children:"安装或更新依赖本身绝不能改变 annealer 的输出。"}),`
`,(0,d.jsxs)(r.h2,{id:"bootstrap",children:[(0,d.jsx)(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#bootstrap",children:"#"}),"Bootstrap"]}),`
`,(0,d.jsx)(r.p,{children:"对于 Bootstrap，计划是携带一份草案配置文件，向 Bootstrap 项目（v6 正在开发中）提出这一机制，由 Bootstrap 自己掌管其类顺序。这首先需要一个稳定且有文档的配置文件格式。"})]})}function t(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:r}={...n.R(),...e.components};return r?(0,d.jsx)(r,{...e,children:(0,d.jsx)(l,{...e})}):l(e)}t.__RSPRESS_PAGE_META={},t.__RSPRESS_PAGE_META["zh%2Fguide%2Fdesign%2Flibrary-profiles.md"]={toc:[{id:"discovery-policy",text:"发现策略",depth:2},{id:"detected-by-annealer-yaml-in-the-package",text:"通过包内的 `annealer.yaml` 检测",depth:3},{id:"direct-dependencies-only-by-default",text:"默认仅限直接依赖",depth:3},{id:"detection-and-application-are-separate",text:"检测与应用相互独立",depth:3},{id:"bootstrap",text:"Bootstrap",depth:2}],title:"库配置文件",headingTitle:"库配置文件",frontmatter:{description:"通过 plugin 按包名应用的库专用配置文件，以及在项目依赖中发现它们的既定策略。"}},a.d(r,{},{default:t})}}]);