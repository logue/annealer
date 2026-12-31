"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["q5"],{rH(e,r,a){a.N(r);var n=a.r("H"),d=a.r("X"),l=a.r("dn");function s(e){let r={a:"a",code:"code",h1:"h1",h2:"h2",h3:"h3",li:"li",p:"p",ul:"ul",...d.R(),...e.components};return n.jsxs(n.Fragment,{children:[n.jsxs(r.h1,{id:"ライブラリプロファイル",children:[n.jsx(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#ライブラリプロファイル",children:"#"}),"ライブラリプロファイル"]}),`
`,n.jsx(l.P,{type:"info",title:"状況",children:n.jsxs(r.p,{children:[`
パッケージのプロファイルを名前で適用する機能は `,n.jsx(r.a,{href:"/ja/api/profile.html#plugin",children:n.jsx(r.code,{children:"plugin"})})," として実装済みです。検出は計画段階です。以下の方針は決定済みですが、実装はまだです。"]})}),`
`,n.jsx(r.p,{children:"annealer は、ライブラリ（UI キットや CSS フレームワーク）固有のルール設定に対応する予定です。これはコードの分岐を増やすのではなく、既存のプロファイルの仕組みを再利用します。"}),`
`,n.jsxs(r.ul,{children:[`
`,n.jsx(r.li,{children:"属性グループ"}),`
`,n.jsxs(r.li,{children:["要素の種類ごとの ",n.jsx(r.code,{children:"layout.selfClosing"})]}),`
`,n.jsx(r.li,{children:"正規化オプション"}),`
`,n.jsxs(r.li,{children:["クラスの値の順序（",n.jsx(r.a,{href:"/ja/guide/design/value-ordering.html",children:"値の並べ替え"}),"を参照）"]}),`
`]}),`
`,n.jsxs(r.p,{children:["ライブラリプロファイルがこれらを拡張・上書きできるよう、仕組みは汎用的でデータ駆動のまま保ちます。プロファイルの合成（",n.jsx(r.a,{href:"/ja/api/profile.html#extends",children:n.jsx(r.code,{children:"extends"})}),"）は暫定的に実装済みです。タグ・コンポーネント単位の上書きも必要になる見込みです。"]}),`
`,n.jsxs(r.h2,{id:"検出方針",children:[n.jsx(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#検出方針",children:"#"}),"検出方針"]}),`
`,n.jsxs(r.h3,{id:"パッケージ内の-annealeryaml-で検出する",children:[n.jsx(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#パッケージ内の-annealeryaml-で検出する",children:"#"}),"パッケージ内の ",n.jsx(r.code,{children:"annealer.yaml"})," で検出する"]}),`
`,n.jsxs(r.p,{children:["パッケージのルートに ",n.jsx(r.code,{children:"annealer.yaml"})," があれば、そのパッケージはライブラリプロファイルを提供しているとみなします。判定材料はこのファイルの有無だけです。パッケージ名の規約は使わず、パッケージの中身から推測もしません。"]}),`
`,n.jsxs(r.h3,{id:"既定では直接の依存関係のみ",children:[n.jsx(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#既定では直接の依存関係のみ",children:"#"}),"既定では直接の依存関係のみ"]}),`
`,n.jsxs(r.p,{children:["走査するのはプロジェクトの直接の依存関係だけです。推移的な依存関係は、ライブラリ作者が明示的にオプトインした場合にだけ含めます。たとえば Bootstrap ベースの UI キットは、自身の ",n.jsx(r.code,{children:"annealer.yaml"})," で Bootstrap のプロファイルを引き継ぐことを宣言できます。"]}),`
`,n.jsx(r.p,{children:"依存関係ツリーの奥深くにパッケージがあるからといって、プロジェクトのマークアップがそのクラスを使っているとは限らないためです。"}),`
`,n.jsxs(r.h3,{id:"検出と適用を分ける",children:[n.jsx(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#検出と適用を分ける",children:"#"}),"検出と適用を分ける"]}),`
`,n.jsx(r.p,{children:"検出は候補を見つけて報告するだけです。プロファイルが適用されるのは、ユーザーが設定で明示的に指定したときだけです。"}),`
`,n.jsx(r.p,{children:"依存関係をインストール・更新しただけで annealer の出力が変わることは、決してあってはなりません。"}),`
`,n.jsxs(r.h2,{id:"bootstrap",children:[n.jsx(r.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#bootstrap",children:"#"}),"Bootstrap"]}),`
`,n.jsx(r.p,{children:"Bootstrap については、下書きのプロファイルを添えて仕組みを Bootstrap プロジェクトに提案し（v6 は開発中）、クラス順を Bootstrap 自身が持つようにする計画です。そのためには、まずプロファイル形式を安定させ、文書化する必要があります。"})]})}function i(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:r}={...d.R(),...e.components};return r?(d.R(),n.jsx(r,{...e,children:n.jsx(s,{...e})})):s(e)}i.__RSPRESS_PAGE_META={},i.__RSPRESS_PAGE_META["ja%2Fguide%2Fdesign%2Flibrary-profiles.md"]={toc:[{id:"検出方針",text:"検出方針",depth:2},{id:"パッケージ内の-annealeryaml-で検出する",text:"パッケージ内の `annealer.yaml` で検出する",depth:3},{id:"既定では直接の依存関係のみ",text:"既定では直接の依存関係のみ",depth:3},{id:"検出と適用を分ける",text:"検出と適用を分ける",depth:3},{id:"bootstrap",text:"Bootstrap",depth:2}],title:"ライブラリプロファイル",headingTitle:"ライブラリプロファイル",frontmatter:{description:"パッケージ名を plugin に指定して適用するライブラリ固有プロファイルと、プロジェクトの依存関係からそれを検出する方針（合意済み）。"}},a.d(r,{},{default:i})}}]);