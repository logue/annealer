"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([[55],{l(e,d,r){r.N(d);var s=r.r("H"),i=r.r("X"),n=r.r("dn");function l(e){let d={a:"a",code:"code",h1:"h1",h2:"h2",h3:"h3",li:"li",p:"p",strong:"strong",ul:"ul",...i.R(),...e.components};return s.jsxs(s.Fragment,{children:[s.jsxs(d.h1,{id:"値の並べ替え",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#値の並べ替え",children:"#"}),"値の並べ替え"]}),`
`,s.jsx(n.P,{type:"info",title:"状況",children:s.jsxs(d.p,{children:[`
どちらも実装済みです。静的な `,s.jsx(d.code,{children:"style"})," 属性（オプトイン。",s.jsx(d.a,{href:"/ja/guide/concepts/stylesheets.html#static-style-attributes-opt-in",children:"スタイルシート"}),"を参照）と、差し替え可能なクラス順による ",s.jsx(d.code,{children:"class"})," の値（",s.jsx(d.a,{href:"/ja/guide/features/class-order.html",children:"クラス順"}),"を参照）で、組み込みの ",s.jsx(d.code,{children:"tailwind"})," 順があります。Bootstrap 6（アルファ版）向けの下書き ",s.jsx(d.code,{children:"bootstrap"})," 順も組み込まれています。これは実験的なもので、Bootstrap 公式の並び順ではありません。このページには、その背景にある原則をまとめます。"]})}),`
`,s.jsx(d.p,{children:"属性の並び順が 1 つの軸だとすれば、属性内の値の並び順はもう 1 つの軸です。これは Tailwind に限った需要ではありません。クラスベースの CSS フレームワーク（Bootstrap、Tailwind、プロジェクト独自のユーティリティ群）なら、属性と同じく差分を安定させるという理由で、決まったクラス順の恩恵を受けます。"}),`
`,s.jsxs(d.h2,{id:"原則",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#原則",children:"#"}),"原則"]}),`
`,s.jsxs(d.h3,{id:"静的な値のみ",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#静的な値のみ",children:"#"}),"静的な値のみ"]}),`
`,s.jsxs(d.p,{children:["バインドされた属性（",s.jsx(d.code,{children:":class"}),"、",s.jsx(d.code,{children:":style"}),"、",s.jsx(d.code,{children:"v-bind:*"}),"）が持つのは値ではなく式です。annealer はその中身を一切見ません。"]}),`
`,s.jsxs(d.p,{children:["これは、",s.jsx(d.code,{children:":class"})," の式や ",s.jsx(d.code,{children:"clsx()"})," のような呼び出しの中の文字列リテラルまでソートする ",s.jsx(d.code,{children:"eslint-plugin-tailwindcss"}),"（",s.jsx(d.code,{children:"classnames-order"}),"）や ",s.jsx(d.code,{children:"prettier-plugin-tailwindcss"})," とは異なる点です。"]}),`
`,s.jsxs(d.h3,{id:"仕組みはライブラリ非依存プロファイルはライブラリ固有",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#仕組みはライブラリ非依存プロファイルはライブラリ固有",children:"#"}),"仕組みはライブラリ非依存、プロファイルはライブラリ固有"]}),`
`,s.jsxs(d.p,{children:["クラス順は、属性グループと同じくプロファイルのデータであり、コードの分岐ではありません。これが",s.jsx(d.a,{href:"/ja/guide/design/library-profiles.html",children:"ライブラリプロファイル"}),"の最初の具体例になります。"]}),`
`,s.jsxs(d.h3,{id:"クラス順を決めるのはライブラリ",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#クラス順を決めるのはライブラリ",children:"#"}),"クラス順を決めるのはライブラリ"]}),`
`,s.jsx(d.p,{children:"フレームワークの正式なクラス順は、annealer ではなくそのフレームワークが決める設計事項です。annealer は仕組みとプロファイル形式を提供します。"}),`
`,s.jsxs(d.ul,{children:[`
`,s.jsxs(d.li,{children:[s.jsx(d.strong,{children:"Bootstrap"}),": 下書きのプロファイルを添えて、仕組みを上流に提案します（Bootstrap 6 は開発中）。並び順は Bootstrap 自身が定義し、保守します。"]}),`
`,s.jsxs(d.li,{children:[s.jsx(d.strong,{children:"Tailwind"}),": 並び順はすでに Tailwind のエンジンが定義しています。annealer はそれを組み込みの YAML（",s.jsx(d.code,{children:"tailwind"}),"）として提供します。Tailwind から生成し、Tailwind の結果と照合しています。",s.jsx(d.code,{children:"eslint-plugin-tailwindcss"})," の ",s.jsx(d.code,{children:"classnames-order"})," の仕様に従いますが、重複は残します（下記参照）。"]}),`
`]}),`
`,s.jsxs(d.h3,{id:"プロファイル形式は公開された契約",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#プロファイル形式は公開された契約",children:"#"}),"プロファイル形式は公開された契約"]}),`
`,s.jsxs(d.p,{children:["サードパーティがプロファイルを書いて配布することを想定しているため、提案の前に ",s.jsx(d.code,{children:"schemaVersion"}),"、JSON Schema、形式のドキュメントを安定させる必要があります。パッケージに含まれるプロファイルは、",s.jsx(d.a,{href:"/ja/api/profile.html#plugin",children:s.jsx(d.code,{children:"plugin"})})," に名前を指定して読み込みます。"]}),`
`,s.jsxs(d.h3,{id:"近似的で自己完結した順序",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#近似的で自己完結した順序",children:"#"}),"近似的で自己完結した順序"]}),`
`,s.jsxs(d.p,{children:["Tailwind の正式な順序は、各プロジェクトの Tailwind ビルド（v4 の ",s.jsx(d.code,{children:"@theme"})," やカスタムユーティリティ、v3 の ",s.jsx(d.code,{children:"tailwind.config.js"}),"）から導かれるもので、Tailwind 自身にしか計算できません。そこで annealer は順序を YAML で定義します。"]}),`
`,s.jsxs(d.ul,{children:[`
`,s.jsx(d.li,{children:"標準のユーティリティについては正式な順序に近い"}),`
`,s.jsx(d.li,{children:"カスタムユーティリティは認識しない"}),`
`,s.jsx(d.li,{children:"JavaScript ランタイムは不要"}),`
`]}),`
`,s.jsxs(d.h3,{id:"意味を変えない",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#意味を変えない",children:"#"}),"意味を変えない"]}),`
`,s.jsx(d.p,{children:"クラスの並べ替えは CSS の意味を変えません。重複したクラスは残し（削除はリンターの役割です）、未知のクラスも決して取り除きません。"}),`
`,s.jsxs(d.h2,{id:"設計",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#設計",children:"#"}),"設計"]}),`
`,s.jsxs(d.ul,{children:[`
`,s.jsxs(d.li,{children:[s.jsx(d.strong,{children:"クラスは、設定する CSS プロパティで順位付けします。"})," 比較は Tailwind と同じで、未知のクラス、バリアント、プロパティ順で最初に異なるプロパティ、プロパティの数、名前の順です。プロパティはライブラリに依存しないので、Bootstrap のプロファイルも同じ形式で書けます（",s.jsx(d.code,{children:"d-flex"})," は ",s.jsx(d.code,{children:"display"}),"、",s.jsx(d.code,{children:"mt-3"})," は ",s.jsx(d.code,{children:"margin-top"})," を設定する）。"]}),`
`,s.jsxs(d.li,{children:[s.jsx(d.strong,{children:"バリアント"}),"（Tailwind の ",s.jsx(d.code,{children:"md:"}),"、",s.jsx(d.code,{children:"hover:"}),"）は別の軸です。区切り文字と、順位付きのバリアントパターンのリストで表します。"]}),`
`,s.jsxs(d.li,{children:[s.jsx(d.strong,{children:"パターン"}),"は属性のパターンより表現力があります。任意の位置の ",s.jsx(d.code,{children:"*"})," と値セット ",s.jsx(d.code,{children:"{name}"})," を使え、最も具体的な一致が優先されます。",s.jsx(d.code,{children:"text-center"}),"、",s.jsx(d.code,{children:"text-lg"}),"、",s.jsx(d.code,{children:"text-red-500"})," はそれぞれ別のルールに解決されます。"]}),`
`,s.jsxs(d.li,{children:[s.jsx(d.strong,{children:"クラス順は独立したプロファイルです。"})," 属性プロファイルの一部ではないので、どの属性プロファイルとも組み合わせられます（",s.jsx(d.code,{children:"--class-order"}),"、",s.jsx(d.code,{children:"classOrder"})," オプション、プロファイルの ",s.jsx(d.code,{children:"classOrder"}),"）。"]}),`
`]}),`
`,s.jsxs(d.h2,{id:"解決済みの論点",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#解決済みの論点",children:"#"}),"解決済みの論点"]}),`
`,s.jsxs(d.ul,{children:[`
`,s.jsxs(d.li,{children:["未知のクラスの置き場所: ",s.jsx(d.code,{children:"unknown: start"}),"（Tailwind の順）または ",s.jsx(d.code,{children:"end"}),"。"]}),`
`,s.jsxs(d.li,{children:[s.jsx(d.code,{children:"class"})," の値の中の空白は保持します。",s.jsx(d.code,{children:"eslint-plugin-tailwindcss"})," と同じく、クラスが既存の区切りの間を移動します。"]}),`
`]}),`
`,s.jsxs(d.h2,{id:"未解決の論点",children:[s.jsx(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#未解決の論点",children:"#"}),"未解決の論点"]}),`
`,s.jsxs(d.ul,{children:[`
`,s.jsxs(d.li,{children:["中置のブレークポイント（Bootstrap の ",s.jsx(d.code,{children:"col-md-6"}),"、",s.jsx(d.code,{children:"d-lg-none"}),"）はまだ独立した軸ではありません。プロファイルではパターンでしか順位付けできません。"]}),`
`,s.jsxs(d.li,{children:["属性プロファイルの組み合わせ方の最終的な仕様（たとえば ",s.jsx(d.code,{children:"extends: vue"}),"。現在は暫定）。これはライブラリ固有の属性ルールにも使えます。"]}),`
`]})]})}function c(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:d}={...i.R(),...e.components};return d?(i.R(),s.jsx(d,{...e,children:s.jsx(l,{...e})})):l(e)}c.__RSPRESS_PAGE_META={},c.__RSPRESS_PAGE_META["ja%2Fguide%2Fdesign%2Fvalue-ordering.md"]={toc:[{id:"原則",text:"原則",depth:2},{id:"静的な値のみ",text:"静的な値のみ",depth:3},{id:"仕組みはライブラリ非依存プロファイルはライブラリ固有",text:"仕組みはライブラリ非依存、プロファイルはライブラリ固有",depth:3},{id:"クラス順を決めるのはライブラリ",text:"クラス順を決めるのはライブラリ",depth:3},{id:"プロファイル形式は公開された契約",text:"プロファイル形式は公開された契約",depth:3},{id:"近似的で自己完結した順序",text:"近似的で自己完結した順序",depth:3},{id:"意味を変えない",text:"意味を変えない",depth:3},{id:"設計",text:"設計",depth:2},{id:"解決済みの論点",text:"解決済みの論点",depth:2},{id:"未解決の論点",text:"未解決の論点",depth:2}],title:"値の並べ替え",headingTitle:"値の並べ替え",frontmatter:{description:"静的な class 属性内のトークンを、ライブラリ固有のクラス順プロファイルで並べ替える仕組みの原則と、残っている論点。"}},r.d(d,{},{default:c})}}]);