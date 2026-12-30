"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([[55],{Kc(e,d,r){r.N(d);var s=r.r("H"),i=r.r("Rx"),n=r.r("ES");function l(e){let d={a:"a",code:"code",h1:"h1",h2:"h2",h3:"h3",li:"li",p:"p",strong:"strong",ul:"ul",...i.R(),...e.components};return(0,s.jsxs)(s.Fragment,{children:[(0,s.jsxs)(d.h1,{id:"値の並べ替え",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#値の並べ替え",children:"#"}),"値の並べ替え"]}),`
`,(0,s.jsx)(n.P,{type:"info",title:"状況",children:(0,s.jsxs)(d.p,{children:[`
どちらも実装済みです。静的な `,(0,s.jsx)(d.code,{children:"style"})," 属性（オプトイン。",(0,s.jsx)(d.a,{href:"/ja/guide/concepts/stylesheets.html#static-style-attributes-opt-in",children:"スタイルシート"}),"を参照）と、差し替え可能なクラス順による ",(0,s.jsx)(d.code,{children:"class"})," の値（",(0,s.jsx)(d.a,{href:"/ja/guide/features/class-order.html",children:"クラス順"}),"を参照）で、組み込みの ",(0,s.jsx)(d.code,{children:"tailwind"})," 順があります。Bootstrap 6（アルファ版）向けの下書き ",(0,s.jsx)(d.code,{children:"bootstrap"})," 順も組み込まれています。これは実験的なもので、Bootstrap 公式の並び順ではありません。このページには、その背景にある原則をまとめます。"]})}),`
`,(0,s.jsx)(d.p,{children:"属性の並び順が 1 つの軸だとすれば、属性内の値の並び順はもう 1 つの軸です。これは Tailwind に限った需要ではありません。クラスベースの CSS フレームワーク（Bootstrap、Tailwind、プロジェクト独自のユーティリティ群）なら、属性と同じく差分を安定させるという理由で、決まったクラス順の恩恵を受けます。"}),`
`,(0,s.jsxs)(d.h2,{id:"原則",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#原則",children:"#"}),"原則"]}),`
`,(0,s.jsxs)(d.h3,{id:"静的な値のみ",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#静的な値のみ",children:"#"}),"静的な値のみ"]}),`
`,(0,s.jsxs)(d.p,{children:["バインドされた属性（",(0,s.jsx)(d.code,{children:":class"}),"、",(0,s.jsx)(d.code,{children:":style"}),"、",(0,s.jsx)(d.code,{children:"v-bind:*"}),"）が持つのは値ではなく式です。annealer はその中身を一切見ません。"]}),`
`,(0,s.jsxs)(d.p,{children:["これは、",(0,s.jsx)(d.code,{children:":class"})," の式や ",(0,s.jsx)(d.code,{children:"clsx()"})," のような呼び出しの中の文字列リテラルまでソートする ",(0,s.jsx)(d.code,{children:"eslint-plugin-tailwindcss"}),"（",(0,s.jsx)(d.code,{children:"classnames-order"}),"）や ",(0,s.jsx)(d.code,{children:"prettier-plugin-tailwindcss"})," とは異なる点です。"]}),`
`,(0,s.jsxs)(d.h3,{id:"仕組みはライブラリ非依存プロファイルはライブラリ固有",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#仕組みはライブラリ非依存プロファイルはライブラリ固有",children:"#"}),"仕組みはライブラリ非依存、プロファイルはライブラリ固有"]}),`
`,(0,s.jsxs)(d.p,{children:["クラス順は、属性グループと同じくプロファイルのデータであり、コードの分岐ではありません。これが",(0,s.jsx)(d.a,{href:"/ja/guide/design/library-profiles.html",children:"ライブラリプロファイル"}),"の最初の具体例になります。"]}),`
`,(0,s.jsxs)(d.h3,{id:"クラス順を決めるのはライブラリ",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#クラス順を決めるのはライブラリ",children:"#"}),"クラス順を決めるのはライブラリ"]}),`
`,(0,s.jsx)(d.p,{children:"フレームワークの正式なクラス順は、annealer ではなくそのフレームワークが決める設計事項です。annealer は仕組みとプロファイル形式を提供します。"}),`
`,(0,s.jsxs)(d.ul,{children:[`
`,(0,s.jsxs)(d.li,{children:[(0,s.jsx)(d.strong,{children:"Bootstrap"}),": 下書きのプロファイルを添えて、仕組みを上流に提案します（Bootstrap 6 は開発中）。並び順は Bootstrap 自身が定義し、保守します。"]}),`
`,(0,s.jsxs)(d.li,{children:[(0,s.jsx)(d.strong,{children:"Tailwind"}),": 並び順はすでに Tailwind のエンジンが定義しています。annealer はそれを組み込みの YAML（",(0,s.jsx)(d.code,{children:"tailwind"}),"）として提供します。Tailwind から生成し、Tailwind の結果と照合しています。",(0,s.jsx)(d.code,{children:"eslint-plugin-tailwindcss"})," の ",(0,s.jsx)(d.code,{children:"classnames-order"})," の仕様に従いますが、重複は残します（下記参照）。"]}),`
`]}),`
`,(0,s.jsxs)(d.h3,{id:"プロファイル形式は公開された契約",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#プロファイル形式は公開された契約",children:"#"}),"プロファイル形式は公開された契約"]}),`
`,(0,s.jsxs)(d.p,{children:["サードパーティがプロファイルを書いて配布することを想定しているため、提案の前に ",(0,s.jsx)(d.code,{children:"schemaVersion"}),"、JSON Schema、形式のドキュメントを安定させる必要があります。パッケージに含まれるプロファイルは、",(0,s.jsx)(d.a,{href:"/ja/api/profile.html#plugin",children:(0,s.jsx)(d.code,{children:"plugin"})})," に名前を指定して読み込みます。"]}),`
`,(0,s.jsxs)(d.h3,{id:"近似的で自己完結した順序",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#近似的で自己完結した順序",children:"#"}),"近似的で自己完結した順序"]}),`
`,(0,s.jsxs)(d.p,{children:["Tailwind の正式な順序は、各プロジェクトの Tailwind ビルド（v4 の ",(0,s.jsx)(d.code,{children:"@theme"})," やカスタムユーティリティ、v3 の ",(0,s.jsx)(d.code,{children:"tailwind.config.js"}),"）から導かれるもので、Tailwind 自身にしか計算できません。そこで annealer は順序を YAML で定義します。"]}),`
`,(0,s.jsxs)(d.ul,{children:[`
`,(0,s.jsx)(d.li,{children:"標準のユーティリティについては正式な順序に近い"}),`
`,(0,s.jsx)(d.li,{children:"カスタムユーティリティは認識しない"}),`
`,(0,s.jsx)(d.li,{children:"JavaScript ランタイムは不要"}),`
`]}),`
`,(0,s.jsxs)(d.h3,{id:"意味を変えない",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#意味を変えない",children:"#"}),"意味を変えない"]}),`
`,(0,s.jsx)(d.p,{children:"クラスの並べ替えは CSS の意味を変えません。重複したクラスは残し（削除はリンターの役割です）、未知のクラスも決して取り除きません。"}),`
`,(0,s.jsxs)(d.h2,{id:"設計",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#設計",children:"#"}),"設計"]}),`
`,(0,s.jsxs)(d.ul,{children:[`
`,(0,s.jsxs)(d.li,{children:[(0,s.jsx)(d.strong,{children:"クラスは、設定する CSS プロパティで順位付けします。"})," 比較は Tailwind と同じで、未知のクラス、バリアント、プロパティ順で最初に異なるプロパティ、プロパティの数、名前の順です。プロパティはライブラリに依存しないので、Bootstrap のプロファイルも同じ形式で書けます（",(0,s.jsx)(d.code,{children:"d-flex"})," は ",(0,s.jsx)(d.code,{children:"display"}),"、",(0,s.jsx)(d.code,{children:"mt-3"})," は ",(0,s.jsx)(d.code,{children:"margin-top"})," を設定する）。"]}),`
`,(0,s.jsxs)(d.li,{children:[(0,s.jsx)(d.strong,{children:"バリアント"}),"（Tailwind の ",(0,s.jsx)(d.code,{children:"md:"}),"、",(0,s.jsx)(d.code,{children:"hover:"}),"）は別の軸です。区切り文字と、順位付きのバリアントパターンのリストで表します。"]}),`
`,(0,s.jsxs)(d.li,{children:[(0,s.jsx)(d.strong,{children:"パターン"}),"は属性のパターンより表現力があります。任意の位置の ",(0,s.jsx)(d.code,{children:"*"})," と値セット ",(0,s.jsx)(d.code,{children:"{name}"})," を使え、最も具体的な一致が優先されます。",(0,s.jsx)(d.code,{children:"text-center"}),"、",(0,s.jsx)(d.code,{children:"text-lg"}),"、",(0,s.jsx)(d.code,{children:"text-red-500"})," はそれぞれ別のルールに解決されます。"]}),`
`,(0,s.jsxs)(d.li,{children:[(0,s.jsx)(d.strong,{children:"クラス順は独立したプロファイルです。"})," 属性プロファイルの一部ではないので、どの属性プロファイルとも組み合わせられます（",(0,s.jsx)(d.code,{children:"--class-order"}),"、",(0,s.jsx)(d.code,{children:"classOrder"})," オプション、プロファイルの ",(0,s.jsx)(d.code,{children:"classOrder"}),"）。"]}),`
`]}),`
`,(0,s.jsxs)(d.h2,{id:"解決済みの論点",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#解決済みの論点",children:"#"}),"解決済みの論点"]}),`
`,(0,s.jsxs)(d.ul,{children:[`
`,(0,s.jsxs)(d.li,{children:["未知のクラスの置き場所: ",(0,s.jsx)(d.code,{children:"unknown: start"}),"（Tailwind の順）または ",(0,s.jsx)(d.code,{children:"end"}),"。"]}),`
`,(0,s.jsxs)(d.li,{children:[(0,s.jsx)(d.code,{children:"class"})," の値の中の空白は保持します。",(0,s.jsx)(d.code,{children:"eslint-plugin-tailwindcss"})," と同じく、クラスが既存の区切りの間を移動します。"]}),`
`]}),`
`,(0,s.jsxs)(d.h2,{id:"未解決の論点",children:[(0,s.jsx)(d.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#未解決の論点",children:"#"}),"未解決の論点"]}),`
`,(0,s.jsxs)(d.ul,{children:[`
`,(0,s.jsxs)(d.li,{children:["中置のブレークポイント（Bootstrap の ",(0,s.jsx)(d.code,{children:"col-md-6"}),"、",(0,s.jsx)(d.code,{children:"d-lg-none"}),"）はまだ独立した軸ではありません。プロファイルではパターンでしか順位付けできません。"]}),`
`,(0,s.jsxs)(d.li,{children:["属性プロファイルの組み合わせ方の最終的な仕様（たとえば ",(0,s.jsx)(d.code,{children:"extends: vue"}),"。現在は暫定）。これはライブラリ固有の属性ルールにも使えます。"]}),`
`]})]})}function c(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:d}={...i.R(),...e.components};return d?(0,s.jsx)(d,{...e,children:(0,s.jsx)(l,{...e})}):l(e)}c.__RSPRESS_PAGE_META={},c.__RSPRESS_PAGE_META["ja%2Fguide%2Fdesign%2Fvalue-ordering.md"]={toc:[{id:"原則",text:"原則",depth:2},{id:"静的な値のみ",text:"静的な値のみ",depth:3},{id:"仕組みはライブラリ非依存プロファイルはライブラリ固有",text:"仕組みはライブラリ非依存、プロファイルはライブラリ固有",depth:3},{id:"クラス順を決めるのはライブラリ",text:"クラス順を決めるのはライブラリ",depth:3},{id:"プロファイル形式は公開された契約",text:"プロファイル形式は公開された契約",depth:3},{id:"近似的で自己完結した順序",text:"近似的で自己完結した順序",depth:3},{id:"意味を変えない",text:"意味を変えない",depth:3},{id:"設計",text:"設計",depth:2},{id:"解決済みの論点",text:"解決済みの論点",depth:2},{id:"未解決の論点",text:"未解決の論点",depth:2}],title:"値の並べ替え",headingTitle:"値の並べ替え",frontmatter:{description:"静的な class 属性内のトークンを、ライブラリ固有のクラス順プロファイルで並べ替える仕組みの原則と、残っている論点。"}},r.d(d,{},{default:c})}}]);