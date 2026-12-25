"use strict";(self.rspackChunk_annealer_docs=self.rspackChunk_annealer_docs||[]).push([["ur"],{od(t,e,s){s.r("EE")},Y6(t,e,s){s.N(e),s.d(e,{default:()=>b});var o=s.r("Xu"),l=s.r("sI"),a=s.r("Nyf"),r=s.r("Qv"),n=s.r("Oz");s.r("od");var c=s.r("Nv"),i=s.r("t"),d=s.r("D"),u=s.r("PZ"),h={elem:"svg",attrs:{xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 32 32",fill:"currentColor",width:20,height:20},content:[{elem:"path",attrs:{d:"M17.4141 16 24 9.4141 22.5859 8 16 14.5859 9.4143 8 8 9.4141 14.5859 16 8 22.5859 9.4143 24 16 17.4141 22.5859 24 24 22.5859 17.4141 16z"}}],name:"close",size:20};let p=class extends o.A(i.W){constructor(...t){super(...t),this.closeButtonLabel="Close"}updated(){this.parentElement?.setAttribute("close-button","")}render(){let{closeButtonLabel:t}=this,e=n.w("enable-v12-release",this);return(0,i.q)`
      <cds-icon-button
        part="button"
        align="left"
        enter-delay-ms=""
        aria-label="${u.J(t)}"
        kind="ghost"
        size="${e?"md":"lg"}"
        leave-delay-ms="">
        ${l.A(h,{slot:"icon",part:"close-icon",class:"cds--modal-close__icon"})}
        <span slot="tooltip-content">${t}</span>
      </cds-icon-button>
    `}static{this.shadowRootOptions={...i.W.shadowRootOptions,delegatesFocus:!0}}static{this.styles=a.A}};c.A([d.M({attribute:"close-button-label"})],p.prototype,"closeButtonLabel",void 0);var b=p=c.A([r.Q("cds-modal-close-button")],p)}}]);