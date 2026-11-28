---
description: annealer は HTML・Vue の属性とスタイルシートの宣言を、差し替え可能な YAML プロファイルに従って意味に基づき並べ替えます。
pageType: home

hero:
  name: annealer
  text: 属性を意味の順に
  tagline: HTML・Vue の属性とスタイルシートの宣言を、差し替え可能な YAML プロファイルに従って意味に基づき並べ替えます。
  image:
    src: /logo.svg
    alt: annealer のロゴ
  actions:
    - theme: brand
      text: はじめに
      link: /guide/start/introduction
    - theme: alt
      text: GitHub
      link: https://github.com/logue/annealer
features:
  - title: 意味に基づく属性順
    details: 属性をアルファベット順や入力順ではなく、役割（定義・状態・意味の補足・ARIA・データ・イベント）でグループ化します。
    icon: 🧭
    link: /guide/concepts/attribute-order
  - title: vue/attributes-order の上位互換
    details: Vue プロファイルは eslint-plugin-vue の既定順を引き継ぎ、同名クラスタリング、ARIA の細分化、素の HTML、スタイルシートに対応します。
    icon: 🧩
    link: /guide/concepts/attribute-order
  - title: スタイルシートの宣言順
    details: CSS・SCSS・Sass・Less の宣言を、独立したスタイルシート順序に従ってプロパティのグループ（border、font など）ごとにまとめます。グループ内は書かれた順序のままです。変わるのは順序だけです。
    icon: 🎨
    link: /guide/concepts/stylesheets
  - title: 差し替え可能な YAML プロファイル
    details: 並び順やレイアウト規則はコードではなくデータです。JSON Schema で検証され、未知のキーはエラーになります。
    icon: 📄
    link: /api/profile
  - title: Rust コア・CLI・WebAssembly
    details: ファイル I/O を持たない純粋な Rust 関数、anyl CLI、同期的な format() を備えた npm パッケージを提供します。
    icon: 🦀
    link: /api/
  - title: 無効化ディレクティブ
    details: annealer-disable / annealer-enable / annealer-disable-next-line コメントで、指定したコードを書いたとおりに保ちます。
    icon: 🛑
    link: /guide/features/disable-directives
---
