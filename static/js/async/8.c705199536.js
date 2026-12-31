"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([[8],{C1(t,s,e){e.N(s);var l=e.r("k2A"),i=e.r("Qv"),n=e.r("Nv"),o=e.r("tE"),a=e.r("DE7"),c=e.r("cn");let d=class extends o.W{constructor(...t){super(...t),this.isInset=!1,this.kind="on-page",this.label=""}render(){let{isInset:t,kind:s,label:e,size:l}=this,i=(0,c.H)({"cds--contained-list":!0,[`cds--contained-list--${s}`]:!0,"cds--contained-list--inset-rulers":t,[`cds--layout--size-${l}`]:!!l}),n=null!==this.querySelector('[slot="label"]');return(0,o.q)`
      <div class="${i}">
        ${e||n?(0,o.q)`
              <div class="${"cds"}--contained-list__header">
                <div class="${"cds"}--contained-list__label">
                  ${n?(0,o.q)`<slot name="label"></slot>`:e}
                </div>
                <div class="${"cds"}--contained-list__action">
                  <slot name="action"></slot>
                </div>
              </div>
            `:""}
        <ul role="list">
          <slot></slot>
        </ul>
      </div>
    `}static{this.styles=l.A}};n.A([a.M({type:Boolean,reflect:!0,attribute:"is-inset"})],d.prototype,"isInset",void 0),n.A([a.M({reflect:!0})],d.prototype,"kind",void 0),n.A([a.M({reflect:!0})],d.prototype,"label",void 0),n.A([a.M({reflect:!0})],d.prototype,"size",void 0);var r=d=n.A([i.Q("cds-contained-list")],d);e.d(s,{},{default:r})}}]);