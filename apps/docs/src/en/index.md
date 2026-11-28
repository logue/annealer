---
description: annealer reorders HTML and Vue attributes, and stylesheet declarations, by semantic meaning using swappable YAML profiles.
pageType: home

hero:
  name: annealer
  text: Attribute order by meaning
  tagline: Reorders HTML/Vue attributes and stylesheet declarations by semantic meaning, using swappable YAML profiles.
  image:
    src: /logo.svg
    alt: annealer logo
  actions:
    - theme: brand
      text: Introduction
      link: /guide/start/introduction
    - theme: alt
      text: GitHub
      link: https://github.com/logue/annealer
features:
  - title: Semantic attribute order
    details: Attributes are grouped by role (definition, state, supplementary meaning, ARIA, data, events) instead of alphabetically or as typed.
    icon: 🧭
    link: /guide/concepts/attribute-order
  - title: Superset of vue/attributes-order
    details: The Vue profile keeps eslint-plugin-vue's default order and adds same-name clustering, ARIA sub-ordering, plain HTML and stylesheets.
    icon: 🧩
    link: /guide/concepts/attribute-order
  - title: Stylesheet declaration order
    details: Declarations in CSS, SCSS, Sass and Less are grouped by property (border, font, …) from a stylesheet order of their own, keeping source order within each group. Only the order changes.
    icon: 🎨
    link: /guide/concepts/stylesheets
  - title: Swappable YAML profiles
    details: Orders and layout rules are data, not code. Profiles are validated by a JSON Schema and reject unknown keys.
    icon: 📄
    link: /api/profile
  - title: Rust core, CLI and WebAssembly
    details: A pure Rust function with no file I/O, the anyl CLI, and an npm package with a synchronous format() API.
    icon: 🦀
    link: /api/
  - title: Disable directives
    details: annealer-disable, annealer-enable and annealer-disable-next-line comments keep selected code exactly as written.
    icon: 🛑
    link: /guide/features/disable-directives
---
