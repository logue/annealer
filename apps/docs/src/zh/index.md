---
description: annealer 依据可替换的 YAML 配置文件，按语义对 HTML、Vue 属性和样式表声明进行排序。
pageType: home

hero:
  name: annealer
  text: 按语义排列属性
  tagline: 依据可替换的 YAML 配置文件，按语义对 HTML/Vue 属性和样式表声明进行排序。
  image:
    src: /logo.svg
    alt: annealer 标志
  actions:
    - theme: brand
      text: 简介
      link: /guide/start/introduction
    - theme: alt
      text: GitHub
      link: https://github.com/logue/annealer
features:
  - title: 基于语义的属性顺序
    details: 按角色（定义、状态、补充含义、ARIA、数据、事件）对属性分组，而不是按字母顺序或书写顺序。
    icon: 🧭
    link: /guide/concepts/attribute-order
  - title: vue/attributes-order 的超集
    details: Vue 配置文件沿用 eslint-plugin-vue 的默认顺序，并增加同名聚合、ARIA 子排序、纯 HTML 和样式表支持。
    icon: 🧩
    link: /guide/concepts/attribute-order
  - title: 样式表声明顺序
    details: CSS、SCSS、Sass 和 Less 声明按独立的样式表顺序以属性分组（border、font 等），组内保持源代码顺序。只改变顺序。
    icon: 🎨
    link: /guide/concepts/stylesheets
  - title: 可替换的 YAML 配置文件
    details: 顺序和布局规则是数据而非代码。配置文件由 JSON Schema 校验，未知键会被拒绝。
    icon: 📄
    link: /api/profile
  - title: Rust 核心、CLI 与 WebAssembly
    details: 不做文件 I/O 的纯 Rust 函数、anyl CLI，以及提供同步 format() API 的 npm 包。
    icon: 🦀
    link: /api/
  - title: 禁用指令
    details: 通过 annealer-disable、annealer-enable 和 annealer-disable-next-line 注释，让指定代码保持原样。
    icon: 🛑
    link: /guide/features/disable-directives
---
