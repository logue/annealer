"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["ny"],{vZ(e,s,r){r.N(s);var i=r.r("H"),n=r.r("X"),l=r.r("dn");function d(e){let s={a:"a",code:"code",em:"em",h1:"h1",h2:"h2",h3:"h3",li:"li",p:"p",pre:"pre",span:"span",strong:"strong",table:"table",tbody:"tbody",td:"td",th:"th",thead:"thead",tr:"tr",ul:"ul",...n.R(),...e.components};return i.jsxs(i.Fragment,{children:[i.jsxs(s.h1,{id:"はじめに",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#はじめに",children:"#"}),"はじめに"]}),`
`,i.jsx(s.p,{children:"annealer は、HTML と Vue テンプレートの属性を意味に基づいて並べ替えるフォーマッターです。スタイルシート（CSS・SCSS・Sass・Less）の宣言も並べ替えます。並び順はハードコードではなく、差し替え可能な YAML プロファイルで定義します。"}),`
`,i.jsx(s.pre,{className:"shiki css-variables",style:{backgroundColor:"var(--shiki-background)",color:"var(--shiki-foreground)"},tabIndex:"0",lang:"html",children:i.jsxs(s.code,{children:[i.jsx(s.span,{className:"line",children:i.jsx(s.span,{style:{color:"var(--shiki-token-comment)"},children:"\x3c!-- 入力 --\x3e"})}),`
`,i.jsxs(s.span,{className:"line",children:[i.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:"<"}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),i.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" title"}),i.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"Home"'}),i.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" href"}),i.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"/"'}),i.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" id"}),i.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"home"'}),i.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">Home</"}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),i.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">"})]}),`
`,i.jsx(s.span,{className:"line"}),`
`,i.jsx(s.span,{className:"line",children:i.jsx(s.span,{style:{color:"var(--shiki-token-comment)"},children:"\x3c!-- 出力（html プロファイル） --\x3e"})}),`
`,i.jsxs(s.span,{className:"line",children:[i.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:"<"}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),i.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" id"}),i.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"home"'}),i.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" title"}),i.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"Home"'}),i.jsx(s.span,{style:{color:"var(--shiki-token-function)"},children:" href"}),i.jsx(s.span,{style:{color:"var(--shiki-token-keyword)"},children:"="}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:'"/"'}),i.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">Home</"}),i.jsx(s.span,{style:{color:"var(--shiki-token-string-expression)"},children:"a"}),i.jsx(s.span,{style:{color:"var(--shiki-foreground)"},children:">"})]})]})}),`
`,i.jsx(l.P,{type:"warning",title:"開発中",children:i.jsx(s.p,{children:`
annealer は開発中です。プロファイル形式は、安定版として宣言するまでは変更される可能性があります。`})}),`
`,i.jsxs(s.h2,{id:"属性順が重要な理由",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#属性順が重要な理由",children:"#"}),"属性順が重要な理由"]}),`
`,i.jsxs(s.h3,{id:"並び順は見た目の問題ではなくコードレビューの問題",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#並び順は見た目の問題ではなくコードレビューの問題",children:"#"}),"並び順は見た目の問題ではなく、コードレビューの問題"]}),`
`,i.jsx(s.p,{children:"複数の開発者が同じコンポーネントを時間をかけて編集すると、属性は追加・削除・書き換えされます。決まった規則がないと属性の並びが入れ替わり、実際には変わっていない行まで差分に含まれます。規則に基づく安定した並び順にすれば、差分は本当に変わった箇所だけになり、レビューの負担が減ります。"}),`
`,i.jsxs(s.h3,{id:"属性ごとに意味の重みが違う",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#属性ごとに意味の重みが違う",children:"#"}),"属性ごとに意味の重みが違う"]}),`
`,i.jsx(s.p,{children:"HTML の属性は、順序のない文字列の集まりではありません。"}),`
`,i.jsxs(s.ul,{children:[`
`,i.jsxs(s.li,{children:["要素が",i.jsx(s.strong,{children:"何であるか"}),"を定義するもの（",i.jsx(s.code,{children:"is"}),"、コンポーネント名）"]}),`
`,i.jsxs(s.li,{children:[i.jsx(s.strong,{children:"状態や振る舞い"}),"を制御するもの（",i.jsx(s.code,{children:"v-if"}),"、",i.jsx(s.code,{children:"v-model"}),"、",i.jsx(s.code,{children:"disabled"}),"、",i.jsx(s.code,{children:"width"}),"/",i.jsx(s.code,{children:"height"}),"）"]}),`
`,i.jsxs(s.li,{children:["人間の読み手に向けて",i.jsx(s.strong,{children:"意味を補足する"}),"もの（",i.jsx(s.code,{children:"title"}),"、",i.jsx(s.code,{children:"alt"}),"）"]}),`
`,i.jsxs(s.li,{children:["支援技術などの外部システムに",i.jsx(s.strong,{children:"意味を伝える"}),"もの（",i.jsx(s.code,{children:"aria-*"}),"）"]}),`
`]}),`
`,i.jsx(s.p,{children:"アルファベット順や入力順のままでは、この構造が見えなくなります。annealer は要素の意味構造がソース上で読み取れるように属性を並べます。"}),`
`,i.jsxs(s.p,{children:["このグループ分けは恣意的な好みではありません。WAI-ARIA 仕様自体が ",i.jsx(s.code,{children:"aria-*"})," 属性を ",i.jsx(s.em,{children:"プロパティ"}),"（使用中に変化しない）と ",i.jsx(s.em,{children:"ステート"}),"（使用中に変化する）に分けており、annealer はこの区別を利用しています。"]}),`
`,i.jsxs(s.h3,{id:"スタイルシートも同じように扱う",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#スタイルシートも同じように扱う",children:"#"}),"スタイルシートも同じように扱う"]}),`
`,i.jsx(s.p,{children:"CSS のプロパティにも、レイアウト・外観・状態に応じた表示といった役割があります。「意味の順に並べる」という原則は宣言の順序にも当てはまります。"}),`
`,i.jsxs(s.h2,{id:"vueattributes-order-との関係",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#vueattributes-order-との関係",children:"#"}),i.jsx(s.code,{children:"vue/attributes-order"})," との関係"]}),`
`,i.jsxs(s.p,{children:["Vue.js スタイルガイドはすでに属性の優先順位を定めており、eslint-plugin-vue がそれを ",i.jsx(s.code,{children:"vue/attributes-order"})," として実装しています。annealer の Vue プロファイルは同じ既定順から始まるため、ESLint から移行するプロジェクトでも同じ結果が得られます。"]}),`
`,i.jsx(s.p,{children:"その上で annealer は次の点を追加します。"}),`
`,i.jsxs(s.ul,{children:[`
`,i.jsxs(s.li,{children:[i.jsx(s.strong,{children:"同名クラスタリング"}),": 同じ属性の静的形式とバインド形式をまとめます（",i.jsx(s.code,{children:"class"})," の隣に ",i.jsx(s.code,{children:":class"}),"）。"]}),`
`,i.jsxs(s.li,{children:[i.jsx(s.strong,{children:"ARIA の細分化"}),": WAI-ARIA のプロパティ／ステートの区別に従い、role → 名前 → 説明 → プロパティ → ステートの順に並べます。"]}),`
`,i.jsxs(s.li,{children:[i.jsx(s.strong,{children:"素の HTML への対応"}),": Vue テンプレートを使わないプロジェクトにも使えます。"]}),`
`,i.jsxs(s.li,{children:[i.jsx(s.strong,{children:"スタイルシートの宣言順"}),": ",i.jsx(s.a,{href:"/ja/guide/concepts/stylesheets.html#stylesheet-orders",children:"スタイルシート順序"}),"に従ってプロパティごとにまとめます。"]}),`
`]}),`
`,i.jsxs(s.p,{children:["annealer は ",i.jsx(s.code,{children:"vue/attributes-order"})," と競合するものではなく、その設計を引き継いで拡張したものです。ESLint を rslint や oxlint に置き換えるチームにとっては、この機能を引き続き使うための後継になります。"]}),`
`,i.jsxs(s.h2,{id:"新しいツールが必要な理由",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#新しいツールが必要な理由",children:"#"}),"新しいツールが必要な理由"]}),`
`,i.jsx(s.p,{children:"Biome、rslint、oxlint、oxfmt、markup_fmt を検討しましたが、Vue/HTML の属性を意味に基づいて並べ替えるものはありませんでした。"}),`
`,i.jsxs(s.table,{children:[i.jsx(s.thead,{children:i.jsxs(s.tr,{children:[i.jsx(s.th,{children:"ツール"}),i.jsx(s.th,{children:"状況"})]})}),i.jsxs(s.tbody,{children:[i.jsxs(s.tr,{children:[i.jsxs(s.td,{children:["Biome（",i.jsx(s.code,{children:"useSortedAttributes"}),"、HTML）"]}),i.jsxs(s.td,{children:["分類が固定で文書化されていない。",i.jsx(s.code,{children:"id"})," などディレクティブ以外の属性を Vue スタイルガイドどおりに配置しない。既知の不具合（属性の重複・欠落）と基盤を共有している。"]})]}),i.jsxs(s.tr,{children:[i.jsx(s.td,{children:"rslint"}),i.jsx(s.td,{children:"Vue に対応する予定がない（メンテナーの判断）。"})]}),i.jsxs(s.tr,{children:[i.jsx(s.td,{children:"oxlint"}),i.jsx(s.td,{children:"Vue のルールは正しさの検査のみで、属性順のルールはない。"})]}),i.jsxs(s.tr,{children:[i.jsx(s.td,{children:"oxfmt"}),i.jsx(s.td,{children:"設計上、テンプレートのマークアップを扱えない。"})]}),i.jsxs(s.tr,{children:[i.jsx(s.td,{children:"markup_fmt"}),i.jsx(s.td,{children:"Vue/Svelte/Astro のテンプレートを整形できるが、属性を並べ替えるオプションはない。"})]})]})]}),`
`,i.jsx(s.p,{children:i.jsx(s.strong,{children:"annealer が新たに提供するのは、意味に基づく属性のグループ化と、スタイルシートの宣言のプロパティごとのグループ化です。並べ替えで意味が変わりうるところでは、書かれた順序を保ちます。"})}),`
`,i.jsxs(s.h2,{id:"対象範囲",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#対象範囲",children:"#"}),"対象範囲"]}),`
`,i.jsxs(s.ul,{children:[`
`,i.jsxs(s.li,{children:["HTML と Vue 3 SFC の ",i.jsx(s.code,{children:"<template>"})," ブロックにおける属性の並べ替え"]}),`
`,i.jsxs(s.li,{children:["属性名の正規化: ",i.jsx(s.code,{children:"v-bind:"})," → ",i.jsx(s.code,{children:":"}),"、",i.jsx(s.code,{children:"v-on:"})," → ",i.jsx(s.code,{children:"@"}),"、コンポーネントの props の camelCase → kebab-case"]}),`
`,i.jsxs(s.li,{children:["複数行タグのレイアウト規則（",i.jsx(s.code,{children:"vue/html-closing-bracket-newline"}),"、",i.jsx(s.code,{children:"vue/max-attributes-per-line"}),"（複数行）、",i.jsx(s.code,{children:"vue/html-self-closing"}),"、",i.jsx(s.code,{children:"vue/multiline-html-element-content-newline"})," 相当）"]}),`
`,i.jsxs(s.li,{children:[i.jsx(s.code,{children:"<style>"})," ブロックと単体ファイルにおける CSS/SCSS/Sass/Less の宣言順（プロパティのグループごと。変わるのは順序だけで、整形はフォーマッターに任せる）"]}),`
`,i.jsxs(s.li,{children:["静的な ",i.jsx(s.code,{children:"style"})," 属性内の宣言順（オプトイン）"]}),`
`,i.jsxs(s.li,{children:["マークアップとスタイルシートのコメントによる",i.jsx(s.a,{href:"/ja/guide/features/disable-directives.html",children:"無効化ディレクティブ"})]}),`
`,i.jsxs(s.li,{children:["静的な ",i.jsx(s.code,{children:"class"})," 属性内の",i.jsx(s.a,{href:"/ja/guide/features/class-order.html",children:"クラス順"}),"（オプトイン）"]}),`
`,i.jsxs(s.li,{children:["予定: プロジェクトの依存関係からの",i.jsx(s.a,{href:"/ja/guide/design/library-profiles.html",children:"ライブラリプロファイル"}),"の検出"]}),`
`,i.jsx(s.li,{children:"Svelte は最初のリリースには含めません。プロファイルベースの設計なので、後から作り直しなしで追加できる見込みです。"}),`
`]}),`
`,i.jsxs(s.h2,{id:"対象外",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#対象外",children:"#"}),"対象外"]}),`
`,i.jsxs(s.ul,{children:[`
`,i.jsxs(s.li,{children:["テキストやインデントの再整形。行幅とインデントは周辺のフォーマッター（",i.jsx(s.code,{children:"rs fmt"}),"、Prettier など）に任せます。"]}),`
`,i.jsxs(s.li,{children:["Vue 2 の構文（",i.jsx(s.code,{children:".sync"}),"、",i.jsx(s.code,{children:".native"})," など）"]}),`
`,i.jsx(s.li,{children:"HTML/CSS の汎用的な検証"}),`
`,i.jsxs(s.li,{children:["非推奨・廃止されたマークアップ（",i.jsx(s.code,{children:"<xmp>"}),"、",i.jsx(s.code,{children:"<center>"}),"、",i.jsx(s.code,{children:"<font>"}),"、",i.jsx(s.code,{children:"<marquee>"}),"、",i.jsx(s.code,{children:"bgcolor"})," など）への対処。annealer は警告・削除・置換を一切しません。周囲の文書を正しく整形するのに必要な範囲でだけ解析します（たとえば ",i.jsx(s.code,{children:"<xmp>"})," の中身は生テキストなので、中のタグには手を加えません）。検出はリンターやバリデーターの役割です。"]}),`
`]}),`
`,i.jsxs(s.h2,{id:"次のステップ",children:[i.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#次のステップ",children:"#"}),"次のステップ"]}),`
`,i.jsxs(s.ul,{children:[`
`,i.jsxs(s.li,{children:[i.jsx(s.a,{href:"/ja/guide/start/getting-started.html",children:"使い方"}),": CLI または JavaScript から annealer を実行します。"]}),`
`,i.jsxs(s.li,{children:[i.jsx(s.a,{href:"/ja/guide/concepts/attribute-order.html",children:"属性順"}),": 属性の分類と並べ替えの仕組みです。"]}),`
`]})]})}function c(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:s}={...n.R(),...e.components};return s?(n.R(),i.jsx(s,{...e,children:i.jsx(d,{...e})})):d(e)}c.__RSPRESS_PAGE_META={},c.__RSPRESS_PAGE_META["ja%2Fguide%2Fstart%2Fintroduction.md"]={toc:[{id:"属性順が重要な理由",text:"属性順が重要な理由",depth:2},{id:"並び順は見た目の問題ではなくコードレビューの問題",text:"並び順は見た目の問題ではなく、コードレビューの問題",depth:3},{id:"属性ごとに意味の重みが違う",text:"属性ごとに意味の重みが違う",depth:3},{id:"スタイルシートも同じように扱う",text:"スタイルシートも同じように扱う",depth:3},{id:"vueattributes-order-との関係",text:"`vue/attributes-order` との関係",depth:2},{id:"新しいツールが必要な理由",text:"新しいツールが必要な理由",depth:2},{id:"対象範囲",text:"対象範囲",depth:2},{id:"対象外",text:"対象外",depth:2},{id:"次のステップ",text:"次のステップ",depth:2}],title:"はじめに",headingTitle:"はじめに",frontmatter:{description:"annealer とは何か、属性順がなぜ重要か、vue/attributes-order との関係、対象範囲と対象外について。"}},r.d(s,{},{default:c})}}]);