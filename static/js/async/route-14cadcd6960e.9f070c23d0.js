"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["t"],{Jd(e,s,n){n.N(s);var r=n.r("H"),d=n.r("X");function l(e){let s={a:"a",code:"code",h1:"h1",h2:"h2",li:"li",ol:"ol",pre:"pre",span:"span",strong:"strong",ul:"ul",...d.R(),...e.components};return r.jsxs(r.Fragment,{children:[r.jsxs(s.h1,{id:"設計判断",children:[r.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#設計判断",children:"#"}),"設計判断"]}),`
`,r.jsxs(s.h2,{id:"アーキテクチャ",children:[r.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#アーキテクチャ",children:"#"}),"アーキテクチャ"]}),`
`,r.jsx(s.pre,{className:"shiki css-variables",style:{backgroundColor:"var(--shiki-background)",color:"var(--shiki-foreground)"},tabIndex:"0",lang:"text",children:r.jsxs(s.code,{children:[r.jsx(s.span,{className:"line",children:r.jsx(s.span,{children:"annealer（コア）  純粋関数: format(input: &str, config: &Config)"})}),`
`,r.jsx(s.span,{className:"line",children:r.jsx(s.span,{children:"                    -> Result<String, FormatError>"})}),`
`,r.jsx(s.span,{className:"line",children:r.jsx(s.span,{children:"                  ファイル I/O なし。wasm32-unknown-unknown 向けにビルド可能。"})}),`
`,r.jsx(s.span,{className:"line",children:r.jsx(s.span,{children:"                  CSS/SCSS/Sass/Less は raffia で解析。"})}),`
`,r.jsx(s.span,{className:"line",children:r.jsx(s.span,{})}),`
`,r.jsx(s.span,{className:"line",children:r.jsx(s.span,{children:"anyl（CLI）       ファイル I/O と引数解析を担当し、コアを呼び出す。"})}),`
`,r.jsx(s.span,{className:"line",children:r.jsx(s.span,{})}),`
`,r.jsx(s.span,{className:"line",children:r.jsx(s.span,{children:"annealer（npm）   コアの WebAssembly ビルドと TypeScript ラッパー。"})})]})}),`
`,r.jsxs(s.ul,{children:[`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"クレートは 1 つ。"})," 現時点ではコアと CLI を 1 つのクレート（",r.jsx(s.code,{children:"crates/annealer"}),"）に置きます。早すぎる抽象化を避けるため、実際に必要になった時点でワークスペースに分割します。CLI が使う ",r.jsx(s.code,{children:"clap"})," は既定の ",r.jsx(s.code,{children:"cli"})," フィーチャーの裏にあるため、",r.jsx(s.code,{children:"--no-default-features"})," でライブラリを WebAssembly 向けにビルドできます。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"プロファイルはコードではなく YAML。"})," HTML、Vue、今後のプロファイルはすべてデータです。プロファイル形式は Rust の関数シグネチャと同じく公開 API なので、各プロファイルに ",r.jsx(s.code,{children:"schemaVersion"})," を持たせます。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"厳格な検証。"})," 未知のキーはプロファイルの解析時にエラーになり、タイプミスにすぐ気付けます。エディター支援のために JSON Schema（draft-07）を用意しています。draft-07 で表現できない 2 つの規則（フォールバックグループがちょうど 1 つ、グループ名が一意）はローダーでのみ検査します。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"スタイルシート順序は独立したプロファイル。"})," 属性のプロファイルとは別にすることで、単体のスタイルシートと HTML・Vue の ",r.jsx(s.code,{children:"<style>"})," ブロックが 1 つの定義を共有します。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"変わるのは順序だけ。"})," annealer は宣言を書かれたとおりのまま、グループ単位で移動します。グループ内の並べ替えは意味を変えうるため、既定では行いません。空白や引用符などの整形は Prettier や Oxfmt などのフォーマッターに任せます。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"npm パッケージは WebAssembly バイナリを埋め込みます。"})," 別の ",r.jsx(s.code,{children:".wasm"})," ファイルを同梱せず、base64 で埋め込みます。圧縮前のサイズが約 33% 増える代わりに、",r.jsx(s.code,{children:"format()"})," が同期関数になり、バンドラーやローダーの設定も不要になります。"]}),`
`]}),`
`,r.jsxs(s.h2,{id:"実装中の判断",children:[r.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#実装中の判断",children:"#"}),"実装中の判断"]}),`
`,r.jsxs(s.ol,{children:[`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"HTML プロファイルの順序。"})," 当初の表には、どれにも一致しない属性や ",r.jsx(s.code,{children:"alt"}),"/",r.jsx(s.code,{children:"title"})," の置き場所がありませんでした。合意した順序は id → class → 補足（",r.jsx(s.code,{children:"alt"}),"、",r.jsx(s.code,{children:"title"}),"、",r.jsx(s.code,{children:"placeholder"}),"）→ 意味（",r.jsx(s.code,{children:"type"}),"、",r.jsx(s.code,{children:"href"}),"、",r.jsx(s.code,{children:"src"}),"、",r.jsx(s.code,{children:"srcset"}),"）→ キーと値（",r.jsx(s.code,{children:"name"}),"、",r.jsx(s.code,{children:"value"}),"、",r.jsx(s.code,{children:"content"}),"）→ 寸法（",r.jsx(s.code,{children:"width"}),"、",r.jsx(s.code,{children:"height"}),"）→ その他（状態: ",r.jsx(s.code,{children:"disabled"}),"、",r.jsx(s.code,{children:"checked"})," など）→ ARIA → data → イベント です。Vue プロファイルも「その他の属性」の階層内で同じ順序を使います。"]}),`
`,r.jsxs(s.li,{children:[r.jsxs(s.strong,{children:["静的形式をバインド形式より前に置くのは ",r.jsx(s.code,{children:"class"})," だけ。"]})," その他の名前ではクラスタ内で書かれた順を保ちます。Vue は ",r.jsx(s.code,{children:"style"})," を後の宣言が勝つ形でマージし、その他の重複では 1 つの値しか残さないためです。"]}),`
`,r.jsxs(s.li,{children:[r.jsxs(s.strong,{children:[r.jsx(s.code,{children:"spreadSafe"})," グループ。"]})," コンパイル時ディレクティブは ",r.jsx(s.code,{children:"v-bind"})," のスプレッドオブジェクトとマージされないため、スプレッドをまたいで移動してよいものとします。それ以外は自分のセグメント内に留まります。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"複数行のタグでは 1 行に 1 属性。"})," そうしないと、並べ替えで 1 行に 2 つの属性が並ぶことがあります。",r.jsx(s.code,{children:"vue/max-attributes-per-line"})," の複数行時の既定と同じで、",r.jsx(s.code,{children:"layout.oneAttributePerLine"})," で無効にできます。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"Vue の階層 8 を分割。"})," ",r.jsx(s.code,{children:"vue/attributes-order"})," と同じく、その他のディレクティブ → その他の属性 の順にします（",r.jsx(s.code,{children:"OTHER_DIRECTIVES"})," → ",r.jsx(s.code,{children:"OTHER_ATTR"}),"）。"]}),`
`,r.jsxs(s.li,{children:[r.jsxs(s.strong,{children:[r.jsx(s.code,{children:"void: always"})," は ",r.jsx(s.code,{children:"vue/html-self-closing"})," の既定（",r.jsx(s.code,{children:"html.void: never"}),"）と異なります。"]})," その ESLint ルールを残すプロジェクトでは、どちらかに合わせる必要があります。"]}),`
`,r.jsxs(s.li,{children:[r.jsxs(s.strong,{children:[r.jsx(s.code,{children:"contentNewline"})," は HTML プロファイルでも有効。"]})," ブロックレベルのコンテンツの先頭と末尾の空白は表示されず、表示されうる要素は ",r.jsx(s.code,{children:"ignore"})," リストで除外しています。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"ベンダープレフィックス付きの宣言は先頭に置く"}),"（",r.jsx(s.code,{children:"vendorPrefix: start"}),"）。標準プロパティが最後に宣言され、優先されるようにするためです。",r.jsx(s.a,{href:"/ja/guide/concepts/stylesheets.html#vendor-prefixes-vendorprefix-start",children:"スタイルシート"}),"を参照してください。"]}),`
`]}),`
`,r.jsxs(s.h2,{id:"解決済みの論点",children:[r.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#解決済みの論点",children:"#"}),"解決済みの論点"]}),`
`,r.jsxs(s.ul,{children:[`
`,r.jsxs(s.li,{children:[r.jsxs(s.strong,{children:[r.jsx(s.code,{children:"v-model"})," と通常の ",r.jsx(s.code,{children:"value"})]}),": クラスタにしません。キー ",r.jsx(s.code,{children:"v-model"})," は ",r.jsx(s.code,{children:"value"})," と異なります。"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.strong,{children:"プロファイルの厳格さ"}),": 未知のキーは解析時にエラーになります。"]}),`
`]}),`
`,r.jsxs(s.h2,{id:"残っている項目",children:[r.jsx(s.a,{className:"rp-header-anchor","aria-hidden":"true",tabIndex:"-1",href:"#残っている項目",children:"#"}),"残っている項目"]}),`
`,r.jsxs(s.ul,{children:[`
`,r.jsx(s.li,{children:"Svelte プロファイル"}),`
`,r.jsxs(s.li,{children:[r.jsx(s.a,{href:"/ja/guide/design/value-ordering.html",children:"値の並べ替え"}),"の未解決の論点と、Bootstrap へのクラス順の提案"]}),`
`,r.jsxs(s.li,{children:[r.jsx(s.a,{href:"/ja/guide/design/library-profiles.html",children:"ライブラリプロファイル"}),"の検出、プロファイルの合成（",r.jsx(s.code,{children:"extends"}),"）の最終的な仕様、タグ・コンポーネント単位の上書き"]}),`
`,r.jsx(s.li,{children:"手書きのフィクスチャに加えて、実際のプロジェクトから取ったフィクスチャ"}),`
`]})]})}function i(){let e=arguments.length>0&&void 0!==arguments[0]?arguments[0]:{},{wrapper:s}={...d.R(),...e.components};return s?(d.R(),r.jsx(s,{...e,children:r.jsx(l,{...e})})):l(e)}i.__RSPRESS_PAGE_META={},i.__RSPRESS_PAGE_META["ja%2Fguide%2Fdesign%2Fdecisions.md"]={toc:[{id:"アーキテクチャ",text:"アーキテクチャ",depth:2},{id:"実装中の判断",text:"実装中の判断",depth:2},{id:"解決済みの論点",text:"解決済みの論点",depth:2},{id:"残っている項目",text:"残っている項目",depth:2}],title:"設計判断",headingTitle:"設計判断",frontmatter:{description:"annealer のアーキテクチャと、実装中に行った設計判断およびその理由。"}},n.d(s,{},{default:i})}}]);