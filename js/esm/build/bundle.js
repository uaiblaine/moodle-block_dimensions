import{useEffect as hn,useId as kn,useRef as yn,useState as wn}from"react";import{useMemo as mn}from"react";import{jsx as pn}from"react/jsx-runtime";var L=({assets:n,name:e,className:t=""})=>{let o=Object.hasOwn(n.icons,e)?n.icons[e]:null,r=mn(()=>({__html:o??""}),[o]);return o===null?null:pn("span",{className:`block-dimensions-kit-icon ${t}`.trim(),"aria-hidden":"true",dangerouslySetInnerHTML:r})};import{useLayoutEffect as fn}from"react";var Le="--block-dimensions-kit-room",gn=.7,vn=8,bn=256,V=(n,e)=>{fn(()=>{let t=n.current;if(!e||!t)return;let o=()=>{let r=window.innerHeight-t.getBoundingClientRect().top-vn;t.style.setProperty(Le,`${Math.min(window.innerHeight*gn,Math.max(r,bn))}px`)};return o(),window.addEventListener("resize",o),window.addEventListener("scroll",o,!0),()=>{window.removeEventListener("resize",o),window.removeEventListener("scroll",o,!0),t.style.removeProperty(Le)}},[n,e])};import{Fragment as Se,jsx as C,jsxs as Q}from"react/jsx-runtime";var En=n=>{let e=Array.from(n.currentTarget.querySelectorAll('[role^="menuitem"]')),t=e.indexOf(document.activeElement),o={ArrowDown:(t+1)%e.length,ArrowUp:(Math.max(t,0)-1+e.length)%e.length,Home:0,End:e.length-1};n.key===" "&&e[t]instanceof HTMLAnchorElement?(n.preventDefault(),e[t].click()):n.key in o&&e.length>0&&(n.preventDefault(),e[o[n.key]].focus())},Cn=n=>{try{return["http:","https:"].includes(new URL(n,document.baseURI).protocol)}catch{return!1}},Ln=({assets:n,item:e,kind:t,stop:o,reason:r,onFocus:s,onSelect:c})=>{let l=Q(Se,{children:[t==="menuitemcheckbox"?C("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:C(L,{assets:n,name:"tick"})}):C(L,{assets:n,name:e.icon??""}),C("span",{className:"block-dimensions-kit-menu-label",children:e.label}),e.hint?Q(Se,{children:[" ",C("span",{className:"block-dimensions-kit-menu-hint"+(e.marked?" block-dimensions-kit-menu-hint--new":""),children:e.hint})]}):null,t==="menuitemradio"?C(L,{assets:n,name:"tick",className:"block-dimensions-kit-tick"}):null]}),a={className:"block-dimensions-kit-menu-item"+(e.destructive?" block-dimensions-kit-menu-item--danger":""),role:t,tabIndex:o?0:-1,"aria-disabled":e.disabled?!0:void 0,"aria-describedby":r,onFocus:s,onClick:c};return e.href===void 0?C("button",{type:"button","aria-checked":t==="menuitem"?void 0:!!e.checked,...a,children:l}):C("a",{href:e.disabled?void 0:e.href,...a,className:`${a.className} dropdown-item`,children:l})},Pe=({assets:n,id:e,label:t,open:o,sections:r,onSelect:s})=>{let c=kn(),l=yn(null),[a,i]=wn(null);V(l,o);let u=r.map(p=>({...p,items:p.items.map(v=>v.href===void 0||Cn(v.href)?v:{...v,disabled:!0})})),d=u.flatMap(p=>p.items),m=d.filter(p=>!p.disabled),f=(d.find(p=>p.key===a)??m.find(p=>p.checked)??m[0]??d[0])?.key;return hn(()=>{o?l.current?.querySelector('[tabindex="0"]')?.focus():i(null)},[o]),C("div",{className:"block-dimensions-kit-menu",id:e,role:"menu","aria-label":t,hidden:!o,ref:l,onKeyDown:En,children:u.map((p,v)=>{let h=`${c}-${v}`,y=`${h}-note`;return Q("div",{className:"block-dimensions-kit-menu-section",role:p.label?"group":"presentation","aria-labelledby":p.label?h:void 0,children:[v>0?C("div",{className:"block-dimensions-kit-menu-sep",role:"separator"}):null,p.label?C("div",{className:"block-dimensions-kit-menu-head",id:h,role:"presentation",children:p.label}):null,p.items.map(g=>C(Ln,{assets:n,item:g,kind:p.kind,stop:g.key===f,reason:p.note&&g.disabled&&!g.checked?y:void 0,onFocus:()=>i(g.key),onSelect:()=>{g.disabled||s(g)}},g.key)),p.note?C("div",{className:"block-dimensions-kit-menu-note",id:y,role:"presentation",children:p.note}):null]},h)})})},$=({sections:n,onClose:e,...t})=>C(Pe,{...t,sections:n.filter(o=>o.items.length>0).map(({label:o,choices:r,note:s,items:c})=>({label:o,kind:r?"menuitemradio":"menuitem",note:s,items:c})),onSelect:o=>{o.onSelect?.(),e()}}),X=({groups:n,actions:e=[],...t})=>C(Pe,{...t,sections:[...n.map(o=>({...o,kind:"menuitemcheckbox"})),{kind:"menuitem",items:e}].filter(o=>o.items.length>0),onSelect:o=>o.onSelect?.()});import{useRef as Nn}from"react";import{useCallback as Sn,useEffect as xe,useRef as Pn}from"react";var xn=(n,e,t)=>{let o=window.getComputedStyle(n.currentTarget).direction==="rtl";switch(n.key){case"Home":return 0;case"End":return t-1;case"ArrowDown":case(o?"ArrowLeft":"ArrowRight"):return(e+1)%t;case"ArrowUp":case(o?"ArrowRight":"ArrowLeft"):return(Math.max(e,0)-1+t)%t;default:return-1}},j=(n,e)=>{let t=Array.from(n.currentTarget.querySelectorAll('[role="radio"]')),o=t.length===0?-1:xn(n,t.indexOf(document.activeElement),t.length);o<0||(n.preventDefault(),e(o),t[o].focus())},K=()=>{let n=Pn(null);return xe(()=>{let e=document.activeElement;if(n.current&&(e===null||e===document.body)){let t=n.current();n.current=null,t?.focus()}}),xe(()=>{let e=()=>{n.current=null};return document.addEventListener("pointerdown",e,!0),document.addEventListener("keydown",e,!0),()=>{document.removeEventListener("pointerdown",e,!0),document.removeEventListener("keydown",e,!0)}},[]),Sn(e=>{n.current=e},[])};var P=(n,e)=>(n??"").split("{$a}").join(e),_=(n,e)=>(n??"").replace(/\{\$a->(\w+)\}/g,(t,o)=>Object.hasOwn(e,o)?e[o]:t),On=(n,e,t,o=E(t))=>P(t===1&&n[`${e}_one`]?n[`${e}_one`]:n[e],o);function E(n){try{return new Intl.NumberFormat(document.documentElement.lang||void 0).format(n)}catch{return String(n)}}var O=n=>n.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase().trim();import{jsx as Y,jsxs as Oe}from"react/jsx-runtime";var Z=({assets:n,chips:e,onClearAll:t,aside:o,fallback:r})=>{let s=Nn(null),c=K(),l=a=>{let i=s.current?.querySelectorAll(".block-dimensions-kit-chip")??[];return i[Math.min(a,i.length-1)]??r?.()??null};return Oe("div",{className:"block-dimensions-kit-chips","data-region":"block-dimensions-kit-chips",hidden:e.length===0&&!o,ref:s,children:[e.map((a,i)=>Oe("button",{type:"button",className:"block-dimensions-kit-chip","aria-label":P(n.strings.removefilter,a.text),onClick:()=>{c(()=>l(i)),a.onRemove()},children:[Y("span",{className:"block-dimensions-kit-chip-text",children:a.text}),Y(L,{assets:n,name:"remove"})]},a.key)),e.length>1?Y("button",{type:"button",className:"block-dimensions-kit-clearall",onClick:()=>{c(()=>l(0)),t()},children:n.strings.clearall}):null,o]})};import{jsx as Ne}from"react/jsx-runtime";var B=({value:n,loud:e=!1})=>n===void 0?null:e?Ne("span",{className:"block-dimensions-kit-badge","aria-hidden":"true",hidden:n===0,children:E(n)}):Ne("small",{className:"block-dimensions-kit-counter",children:E(n)});import{useCallback as dt,useEffect as rn,useLayoutEffect as fe,useRef as q,useState as ve}from"react";import{createPortal as mt}from"react-dom";var ee=(n,e)=>n.map((t,o)=>({key:`link-${o}`,label:t.label,icon:t.icon??e,href:t.href})),Me=({strings:n},e)=>{let t=(o,r)=>({label:o,choices:!0,note:r?.choices.find(s=>s.unavailable)?.unavailable,items:(r?.choices??[]).map(s=>({key:`${o}-${s.value}`,label:s.label,icon:s.icon,checked:s.value===r?.value,disabled:!!s.unavailable,onSelect:()=>r?.onChange(s.value)}))});return[t(n.groupby,e.group),t(n.sortby,e.sort)]},ne=({strings:n},e)=>{let t={auto:n.viewauto,table:n.table,cards:n.cards,list:n.list};return[...e.automatic?[{value:"auto",hint:n.viewautohint}]:[],...e.choices].map(r=>({...r,label:r.label??t[r.value]??r.value,icon:r.icon??r.value}))},Re=(n,e)=>{let t=[],o=[];return ne(n,e).forEach(r=>(r.separated?o:t).push({key:`view-${r.value}`,label:r.label,icon:r.icon,hint:r.hint,checked:r.value===e.value,onSelect:()=>e.onChange(r.value)})),[{choices:!0,items:t},{choices:!0,items:o},{items:ee(e.links??[],"table")}]},Te=({strings:n},e)=>{let{limit:t}=e,o=new Set(e.shown),r=e.catalogue.filter(i=>!i.fixed&&o.has(i.key)).length,s=t!==void 0&&r>=t.most,c=r<=(t?.least??0),l=i=>e.onChange(e.catalogue.filter(u=>u.fixed||(u.key===i?!o.has(i):o.has(u.key))).map(u=>u.key)),a=[...new Set(e.catalogue.map(i=>i.heading))];return[{label:n.columnsets,items:(e.sets??[]).map(i=>({key:`set-${i.name}`,label:i.label,checked:i.active,onSelect:()=>{i.active||e.onSet?.(i.name)}}))},...a.map(i=>({label:i,note:s?t.note:void 0,items:e.catalogue.filter(u=>u.heading===i).map(u=>({key:`column-${u.key}`,label:u.label,hint:u.hint??(u.fixed&&n.alwaysshown||u.isnew&&n.new||void 0),marked:u.isnew&&!u.hint&&!u.fixed,checked:u.fixed||o.has(u.key),disabled:u.fixed||(o.has(u.key)?c:s),onSelect:()=>l(u.key)}))}))]},Be=({strings:n},e)=>[{key:"default",label:n.defaultcolumns,icon:"columns",disabled:e.isDefault,onSelect:e.onDefault},...e.onResetWidths?[{key:"widths",label:n.resetwidths,icon:"reset",disabled:!e.hasWidths,onSelect:e.onResetWidths}]:[]];var T=(n,e)=>{if(!n)return{};let t=()=>n(e),o=()=>n(null);return{onPointerEnter:r=>{(r.pointerType==="mouse"||r.pointerType==="pen")&&t()},onPointerLeave:o,onFocus:t,onBlur:o}};import{jsx as te,jsxs as Mn}from"react/jsx-runtime";var A=({assets:n,icon:e,label:t,tip:o,chevron:r=!1,badge:s,pressed:c,popup:l,expanded:a,controls:i,held:u=!1,preview:d,onClick:m,onKeyDown:f,ref:p})=>Mn("button",{type:"button",className:"block-dimensions-kit-iconbtn","aria-label":t,"data-block-dimensions-kit-tip":o??t,"aria-pressed":c,"aria-haspopup":l,"aria-expanded":a,"aria-controls":i,"aria-disabled":u||void 0,ref:p,onClick:u?void 0:m,onKeyDown:u?void 0:f,...d?T(d.onPreview,d.criterion):{},children:[te(L,{assets:n,name:e}),r?te(L,{assets:n,name:"chevron",className:"block-dimensions-kit-chevron"}):null,te(B,{value:s,loud:!0})]});import{jsx as I,jsxs as Fe}from"react/jsx-runtime";var He=({id:n,assets:e,favourites:t,organise:o,columns:r,view:s,downloads:c,downloadsHeld:l,inforce:a,filters:i,onPreview:u,layer:d,setLayer:m,closeLayer:f})=>{let{strings:p}=e,v=c.length>0||l;if(a===null&&!v&&![t,o,r,s].some(Boolean))return null;let h=(k,b,x)=>{let R=x!==void 0;return Fe("span",{className:"block-dimensions-kit-anchor",children:[I(A,{assets:e,...b,chevron:R,popup:R?"menu":"dialog",expanded:d===k,controls:`${n}-${k}`,onClick:()=>m(d===k?null:k),onKeyDown:F=>{R&&(F.key==="ArrowDown"||F.key==="ArrowUp")&&(F.preventDefault(),m(k))},ref:k==="filters"?i:void 0}),x]})},y=(k,b)=>({assets:e,id:`${n}-${k}`,label:b,open:d===k}),g=s?ne(e,s):[];return Fe("div",{className:"block-dimensions-kit-capsule",children:[t?I(A,{assets:e,icon:t.pressed?"staron":"star",label:t.count===void 0?p.favourites:P(p.favouritescount,E(t.count)),tip:p.favourites,pressed:t.pressed,preview:{criterion:{kind:"favourites"},onPreview:u},onClick:t.onToggle}):null,a===null?null:h("filters",{icon:"filter",label:a>0?P(p.filtersinforce,E(a)):p.filters,badge:a}),o?h("organise",{icon:"organise",label:p.organise},I($,{...y("organise",p.organise),sections:Me(e,o),onClose:f})):null,r?h("columns",{icon:"columns",label:p.columns},I(X,{...y("columns",p.columns),groups:Te(e,r),actions:Be(e,r)})):null,s?h("view",{icon:(g.find(k=>k.value===s.value)??g[0])?.icon??"list",label:p.view},I($,{...y("view",p.view),sections:Re(e,s),onClose:f})):null,v?h("download",{icon:"download",label:p.download,held:l},I($,{...y("download",p.download),sections:[{items:ee(c,"download")}],onClose:f})):null]})};import{useEffect as Rn,useId as Tn,useRef as Ie,useState as Ae}from"react";import{Fragment as In,jsx as w,jsxs as M}from"react/jsx-runtime";var Bn=8,oe=50,re=(n,e,t)=>{let o={...n,[e]:t};return t.length===0&&delete o[e],o},De=(n,e)=>n.options.filter(t=>t.count!==0||e.includes(t.value)),$e=(n,e,t)=>e.includes(t)?e.filter(o=>o!==t):n.kind==="single"?[t]:[...e,t],Fn=({assets:n,facet:e,shown:t,chosen:o,headid:r,onChoose:s,onPreview:c})=>{let{strings:l}=n,[a,i]=Ae(""),[u,d]=Ae(""),m=Ie(null),f=K(),p=(e.groupings??[]).length>1?e.groupings??[]:[],v=p.find(b=>b.id===u)?.options??null,h=O(a),y=t.filter(b=>o.includes(b.value)),g=t.filter(b=>!o.includes(b.value)&&O(b.label).includes(h)&&(v===null||v.includes(b.value))),k=P(e.find?.label??l.searchoptions,E(e.total??e.options.length));return M(In,{children:[M("div",{className:"block-dimensions-kit-fpanel-find",children:[w("input",{ref:m,type:"search",className:"form-control form-control-sm",placeholder:k,"aria-label":k,autoComplete:"off",value:a,onChange:b=>i(b.target.value)}),p.length>0?M("select",{className:"form-select form-select-sm","aria-label":l.grouping,value:u,onChange:b=>d(b.target.value),children:[w("option",{value:"",children:l.allgroupings}),p.map(b=>w("option",{value:b.id,children:b.name},b.id))]}):null]}),M("div",{className:"block-dimensions-kit-fpanel-list",role:"group","aria-labelledby":r,children:[[...y,...g.slice(0,oe)].map(b=>M("button",{type:"button",className:"block-dimensions-kit-fpanel-row","aria-pressed":o.includes(b.value),onClick:()=>{f(()=>m.current),s($e(e,o,b.value))},...T(c,{kind:"facet",facet:e.key,value:b.value}),children:[w("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:w(L,{assets:n,name:"tick"})}),w("span",{className:"block-dimensions-kit-fpanel-label",children:b.label})," ",w(B,{value:b.count})]},b.value)),g.length>oe?w("p",{className:"block-dimensions-kit-note",children:P(p.length>0?l.moregrouping:l.more,E(g.length-oe))}):null,y.length+g.length===0?w("p",{className:"block-dimensions-kit-note",children:e.find?.nomatch??l.nomatch}):null]})]})},Hn=({assets:n,facet:e,shown:t,chosen:o,headid:r,onChoose:s,onPreview:c})=>{let l=e.kind==="single",a=l?[{value:"",label:n.strings.any},...t]:t,i=o[0]??"",u=t.some(m=>m.value===i)?i:"",d=m=>{s(l?m===""?[]:[m]:$e(e,o,m))};return w("div",{className:"block-dimensions-kit-fpanel-opts",role:l?"radiogroup":"group","aria-labelledby":r,onKeyDown:l?m=>j(m,f=>d(a[f].value)):void 0,children:a.map(m=>M("button",{type:"button",className:"block-dimensions-kit-fpanel-opt",onClick:()=>d(m.value),...m.value===""?{}:T(c,{kind:"facet",facet:e.key,value:m.value}),...l?{role:"radio","aria-checked":m.value===i,tabIndex:m.value===u?0:-1}:{"aria-pressed":o.includes(m.value)},children:[w("span",{className:"block-dimensions-kit-fpanel-label",children:m.label})," ",w(B,{value:m.count})]},m.value))})},An=({assets:n,facet:e,chosen:t,onChoose:o,onPreview:r})=>{let s=Tn(),c=De(e,t),l=e.options.length>Bn?Fn:Hn;return c.length===0?null:M("div",{className:"block-dimensions-kit-fpanel-group",children:[w("div",{className:"block-dimensions-kit-fpanel-head",id:s,children:e.label}),w(l,{assets:n,facet:e,shown:c,chosen:t,headid:s,onChoose:o,onPreview:r}),e.note?w("p",{className:"block-dimensions-kit-note",children:e.note}):null]})},se=({assets:n,id:e,open:t,sheet:o=!1,restored:r=!1,facets:s,values:c,total:l,note:a,onChange:i,onClear:u,onShow:d,onPreview:m})=>{let{strings:f}=n,p=Ie(null),v=K();V(p,t&&!o);let h=s.some(g=>g.options.some(k=>k.count!==void 0)),y=s.length>0&&s.every(g=>De(g,c[g.key]??[]).length===0);return Rn(()=>{t&&!r&&p.current?.focus()},[t,o]),M("div",{className:"block-dimensions-kit-fpanel"+(o?" block-dimensions-kit-fpanel--sheet":""),id:e,role:"dialog","aria-label":f.filters,tabIndex:-1,hidden:!t,ref:p,children:[M("div",{className:"block-dimensions-kit-fpanel-body",children:[s.map(g=>w(An,{assets:n,facet:g,chosen:c[g.key]??[],onChoose:k=>{v(()=>p.current),i(re(c,g.key,k))},onPreview:m},g.key)),y?w("p",{className:"block-dimensions-kit-note",children:f.nomatch}):null,a?w("div",{className:"block-dimensions-kit-note",children:a}):null]}),M("div",{className:"block-dimensions-kit-fpanel-foot",children:[w("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:u,children:f.clearfilters}),w("button",{type:"button",className:"btn btn-sm btn-primary",onClick:d,children:l!==null&&h?P(f.showcount,E(l)):f.show})]})]})};import{useEffect as _n,useRef as Un}from"react";import{useEffect as U,useRef as _e}from"react";var Dn=5,$n=8,Kn=5,Ke=(n,e)=>{let t=n.indexOf(e);if(t<0)return-1;for(;t>=0;){if(t===0||!/[\p{L}\p{N}]/u.test(n.charAt(t-1)))return 0;t=n.indexOf(e,t+1)}return 1},Gn=({label:n,group:e=""},t)=>{let o=[Ke(O(n),t),Ke(O(e),t)];return[o[0]===0,o[1]===0,o[0]===1,o[1]===1].indexOf(!0)},Ge=(n,e,t)=>n.map(o=>({suggestion:o,rank:Gn(o,e)})).filter(({rank:o})=>o>=0).sort((o,r)=>o.rank-r.rank||(r.suggestion.count??-1)-(o.suggestion.count??-1)).slice(0,t).map(({suggestion:o})=>o),We=({filters:n,items:e=[]},t,o)=>{let r=O(t),s=n.filter(({count:c})=>c!==0);return r.length<Math.max(o,1)?{filters:s.sort((c,l)=>(l.count??-1)-(c.count??-1)).slice(0,Dn),items:[]}:{filters:Ge(s,r,$n),items:Ge(e,r,Kn)}},Ve=(n,e)=>{let t=O(e),o=Array.from(n).flatMap((a,i)=>(O(a)||(a.trim()===""?" ":"")).split("").map(u=>({folded:u,place:i}))),r=t===""?-1:o.map(({folded:a})=>a).join("").indexOf(t);if(r<0)return[n,"",""];let s=Array.from(n),c=o[r].place,l=o[r+t.length-1].place+1;return[s.slice(0,c).join(""),s.slice(c,l).join(""),s.slice(l).join("")]};import{Fragment as je,jsx as D,jsxs as G}from"react/jsx-runtime";var Wn=({id:n,suggestion:e,typed:t,active:o,onChoose:r,criterion:s,onPreview:c})=>{let{label:l,group:a,count:i}=e,[u,d,m]=Ve(l,t),f=_e(null);return U(()=>{o&&f.current?.scrollIntoView?.({block:"nearest"})},[o]),G("div",{className:"block-dimensions-kit-suggest-option",id:n,role:"option","aria-selected":o,ref:f,onClick:r,...T(c,s),children:[G("span",{className:"block-dimensions-kit-suggest-label",title:l,children:[u,d===""?null:D("mark",{className:"block-dimensions-kit-suggest-mark",children:d}),m]}),a?G(je,{children:[" ",D("span",{className:"block-dimensions-kit-suggest-group",children:a})]}):null,i===void 0?null:G(je,{children:[" ",D("span",{className:"block-dimensions-kit-suggest-count",children:E(i)})]})]})},Vn=(n,e)=>{let t=_e(e);U(()=>{t.current=e}),U(()=>t.current?.(n),[JSON.stringify(n)]),U(()=>()=>t.current?.(null),[])},Ue=({assets:n,id:e,label:t,offer:o,itemsLabel:r,typed:s,active:c,onChoose:l,onPreview:a})=>{let i=[{name:"filters",kind:"filter",head:s===""?n.strings.startfilter:n.strings.filters,from:0,list:o.filters},{name:"items",kind:"item",head:r,from:o.filters.length,list:o.items}].filter(({list:d})=>d.length>0),u=i.flatMap(({kind:d,list:m})=>m.map(({key:f})=>({kind:d,key:f})));return Vn(u[c]??null,a),D("div",{className:"block-dimensions-kit-suggest",id:e,role:"listbox","aria-label":t,onMouseDown:d=>d.preventDefault(),children:i.map(({name:d,head:m,from:f,list:p})=>G("div",{role:m?"group":"presentation","aria-labelledby":m?`${e}-${d}`:void 0,children:[m?D("div",{className:"block-dimensions-kit-menu-head",id:`${e}-${d}`,role:"presentation",children:m}):null,p.map((v,h)=>D(Wn,{id:`${e}-${f+h}`,suggestion:v,typed:s,active:f+h===c,onChoose:()=>l(f+h),criterion:u[f+h],onPreview:a},v.key))]},d))})};import{useEffect as qe,useState as ze}from"react";var jn={filters:[],items:[]},Je=({value:n,min:e,suggestions:t,onChange:o},r,s)=>{let[c,l]=ze(!0),[a,i]=ze(-1),u=t&&r?We(t,n,e):jn,d=u.filters.length+u.items.length,m=c&&d>0,f=m&&a<d?a:-1;qe(()=>{l(!0),i(-1)},[r]),qe(()=>i(-1),[n]);let p=v=>{let h=u.filters[v],y=u.items[v-u.filters.length];i(-1),h?(n!==""&&o(""),t?.onFilter(h.key)):y&&(s(),t?.onItem?.(y.key))};return{offer:u,listed:m,active:f,typed:O(n).length<Math.max(e,1)?"":n,show:()=>l(!0),hide:()=>{l(!1),i(-1)},choose:p,keys:v=>{d!==0&&(v.key==="ArrowDown"?(v.preventDefault(),l(!0),i(m?(f+1)%d:0)):v.key==="ArrowUp"&&m?(v.preventDefault(),i(Math.max(f-1,-1))):(v.key==="Enter"||v.key===" ")&&f>=0&&(v.preventDefault(),p(f)))}}};import{Fragment as qn,jsx as H,jsxs as Qe}from"react/jsx-runtime";var ie=({assets:n,id:e,search:t,open:o,narrow:r=!1,onOpen:s,onEscape:c,onClose:l,onLeave:a,onReturn:i,onPreview:u,button:d,input:m})=>{let f=Un(o),{offer:p,listed:v,active:h,typed:y,show:g,hide:k,choose:b,keys:x}=Je(t,o,l);if(_n(()=>{o&&!f.current&&m.current?.focus(),f.current=o},[o,m]),!o)return H(A,{assets:n,icon:"search",label:t.placeholder,onClick:s,ref:d});let R=t.suggestions?{role:"combobox ","aria-autocomplete":"list","aria-expanded":v,"aria-controls":e,"aria-activedescendant":h>=0?`${e}-${h}`:void 0}:{},F=Qe("span",{className:"block-dimensions-kit-search-field",onFocus:i,onBlur:S=>{S.currentTarget.contains(S.relatedTarget)||(k(),a(S.relatedTarget))},children:[t.busy&&t.value.trim().length>=t.min?H("span",{className:"block-dimensions-kit-spin","aria-hidden":"true"}):H(L,{assets:n,name:"search"}),H("input",{ref:m,type:"search",className:"block-dimensions-kit-search-input","aria-label":t.placeholder,placeholder:r&&t.short?t.short:t.placeholder,autoComplete:"off",...R,value:t.value,onClick:g,onChange:S=>{g(),t.onChange(S.target.value)},onKeyDown:S=>{x(S),S.key==="Escape"&&(S.preventDefault(),c())}}),t.value!==""?H("button",{type:"button",className:"block-dimensions-kit-eraser","aria-label":n.strings.cleartext,"data-block-dimensions-kit-tip":n.strings.cleartext,onMouseDown:S=>S.preventDefault(),onClick:()=>{t.onChange(""),g(),m.current?.focus()},children:H(L,{assets:n,name:"eraser"})}):null]});return Qe(qn,{children:[F,v?H(Ue,{assets:n,id:e,label:t.placeholder,offer:p,itemsLabel:t.suggestions?.itemsLabel,typed:y,active:h,onChoose:b,onPreview:u}):null]})};import{useCallback as zn,useEffect as Jn,useLayoutEffect as Qn,useRef as Xn,useState as Yn}from"react";import{jsx as le,jsxs as Xe}from"react/jsx-runtime";var Zn=n=>{let e=n?.querySelector('[aria-checked="true"]');if(!n||!e||e.offsetWidth===0)return null;let t=window.getComputedStyle(n).direction==="rtl"?e.offsetLeft+e.offsetWidth-n.clientWidth:e.offsetLeft;return{width:e.offsetWidth,height:e.offsetHeight,transform:`translate(${t}px, ${e.offsetTop}px)`}},ae=({label:n,value:e,cells:t,onChange:o,onPreview:r})=>{let s=Xn(null),[c,l]=Yn(null),a=t.filter(d=>d.count!==0||d.value===e),i=a.some(d=>d.value===e)?e:a[0]?.value,u=zn(()=>{let d=Zn(s.current);l(m=>JSON.stringify(m)===JSON.stringify(d)?m:d)},[]);return Qn(u),Jn(()=>{if(!s.current||typeof ResizeObserver>"u")return;let d=new ResizeObserver(u);return d.observe(s.current),()=>d.disconnect()},[u]),Xe("div",{className:"block-dimensions-kit-root block-dimensions-kit-seg"+(c?" block-dimensions-kit-seg--thumb":""),role:"radiogroup","aria-label":n,ref:s,onKeyDown:d=>j(d,m=>o(a[m].value)),children:[c?le("span",{className:"block-dimensions-kit-seg-thumb","aria-hidden":"true",style:c}):null,a.map(d=>Xe("button",{type:"button",className:"block-dimensions-kit-seg-cell",role:"radio","aria-checked":d.value===e,tabIndex:d.value===i?0:-1,onClick:()=>o(d.value),...T(r,{kind:"scope",value:d.value}),children:[le("span",{children:d.label})," ",le(B,{value:d.count})]},d.value))]})};import{useCallback as ue,useEffect as ot,useLayoutEffect as rt,useState as de}from"react";import{useCallback as Ze,useEffect as et,useRef as ce}from"react";var Ye=n=>{let e=window.M?.util;e?.js_pending(n);let t=!0;return()=>{t&&(t=!1,e?.js_complete(n))}};var nt=400,tt=2e3,W=n=>{let e=ce(!1),t=ce(null),o=ce(null),r=Ze(()=>{t.current=null,o.current?.(),o.current=null},[]),s=Ze(c=>{if(!e.current){c();return}t.current=c,o.current??=Ye(n)},[n]);return et(()=>{let c=0,l=()=>{window.clearTimeout(c),e.current=!1;try{t.current?.()}finally{r()}},a=()=>{window.clearTimeout(c),e.current=!0,c=window.setTimeout(l,tt)},i=()=>{window.clearTimeout(c),c=window.setTimeout(l,nt)},u=d=>{d.key==="Tab"&&l()};return document.addEventListener("pointerdown",a,!0),document.addEventListener("pointerup",i,!0),document.addEventListener("click",l,!0),document.addEventListener("contextmenu",l,!0),document.addEventListener("pointercancel",l,!0),document.addEventListener("dragend",l,!0),window.addEventListener("blur",l),document.addEventListener("keydown",u,!0),()=>{document.removeEventListener("pointerdown",a,!0),document.removeEventListener("pointerup",i,!0),document.removeEventListener("click",l,!0),document.removeEventListener("contextmenu",l,!0),document.removeEventListener("pointercancel",l,!0),document.removeEventListener("dragend",l,!0),window.removeEventListener("blur",l),document.removeEventListener("keydown",u,!0),window.clearTimeout(c),e.current=!1,r()}},[r]),{afterPress:s,forget:r}};var en=(n,e,t,o=null)=>{let[r,s]=de(o),[c,l]=de(o!==null),[a,i]=de(null),u=r===null?null:`${n}-${r}`,{afterPress:d}=W("block-dimensions-kit-layer"),m=ue(v=>{l(!1),s(v)},[]);r!==null&&!t[r]&&(m(null),i(r)),rt(()=>{if(a!==null){let v=`${n}-${a}`;document.getElementById(v)?.contains(document.activeElement)&&e.current?.querySelector(`[aria-controls="${CSS.escape(v)}"]`)?.focus(),i(null)}},[n,e,a]);let f=ue(()=>u===null?null:e.current?.querySelector(`[aria-controls="${CSS.escape(u)}"]`)??null,[u,e]),p=ue(()=>{f()?.focus(),m(null)},[f,m]);return ot(()=>{if(u===null)return;let v=y=>{let g=y.target;if(c&&y.type==="focusin"){l(!document.getElementById(u)?.contains(g));return}let k=document.getElementById(u),b=f();k?.contains(g)||b?.contains(g)||(m(null),y.type==="pointerdown"&&d(()=>{let x=document.activeElement;(x===null||x===document.body||k?.contains(x))&&b?.focus({preventScroll:!0})}))},h=y=>{y.key==="Escape"&&!y.defaultPrevented&&(y.preventDefault(),p())};return document.addEventListener("pointerdown",v,!0),document.addEventListener("focusin",v,!0),document.addEventListener("keydown",h),()=>{document.removeEventListener("pointerdown",v,!0),document.removeEventListener("focusin",v,!0),document.removeEventListener("keydown",h)}},[u,c,f,m,p,d]),{layer:r,setLayer:m,closeLayer:p,restored:c}};import{useCallback as nn,useEffect as me,useRef as pe,useState as st}from"react";var it=n=>{let e=n?.getBoundingClientRect();return e!==void 0&&e.width>0&&e.bottom>0&&e.top<window.innerHeight},lt=()=>{let n=document.activeElement;return n instanceof HTMLElement&&(n.isContentEditable||n.matches("input, textarea, select"))},at=n=>{let e=document.activeElement?.closest('[role="dialog"], [role="alertdialog"], dialog, .modal');return!!(e&&n&&!e.contains(n)&&!n.contains(e))},tn=(n,e,t)=>{let o=pe(null),r=pe(null),s=pe(!1),[c,l]=st(!1),{afterPress:a,forget:i}=W("block-dimensions-kit-fold"),u=e!==void 0,d=u&&c,m=nn(()=>a(()=>l(!1)),[a]),f=nn(()=>{i(),t(),l(!0),r.current?.focus()},[i,t]),p=()=>{i(),s.current=!0,l(!1)},v=()=>{i(),l(!1)};return me(()=>{s.current&&(s.current=!1,o.current?.focus())},[c]),me(()=>{if(!u)return;let g=k=>{k.key!=="/"||k.ctrlKey||k.metaKey||k.altKey||k.defaultPrevented||lt()||at(n.current)||!it(n.current)||(k.preventDefault(),f())};return document.addEventListener("keydown",g),()=>document.removeEventListener("keydown",g)},[u,f,n]),me(()=>{if(!d)return;let g=k=>{n.current?.contains(k.target)||m()};return document.addEventListener("pointerdown",g,!0),()=>document.removeEventListener("pointerdown",g,!0)},[d,m,n]),{searching:d,openSearch:f,closeSearch:p,dropSearch:v,leaveSearch:g=>{(e===""||g!==null&&!n.current?.contains(g))&&m()},keepSearch:i,escape:g=>{g.key==="Escape"&&!g.defaultPrevented&&d&&(g.preventDefault(),p())},button:o,input:r}};import{useEffect as ct,useState as ut}from"react";var on=()=>{let[n,e]=ut(!1);return ct(()=>{let t=o=>{(o.key==="Escape"||o.key==="Tab")&&e(o.key==="Escape")};return document.addEventListener("keydown",t,!0),()=>document.removeEventListener("keydown",t,!0)},[]),{off:n,pointed:({target:t,relatedTarget:o})=>{let r=t instanceof Element?t.closest("[data-block-dimensions-kit-tip]"):null;r&&!(o instanceof Node&&r.contains(o))&&e(!1)}}};import{Fragment as Ct,jsx as N,jsxs as z}from"react/jsx-runtime";var ge=576,pt=16,ft=n=>{let e=Array.from(n.children).filter(t=>t.matches(".block-dimensions-kit-seg, .block-dimensions-kit-bar-controls"));return e.length<2?0:e.reduce((t,o)=>t+o.getBoundingClientRect().width,pt)},gt=(n,e)=>{let[t,o]=ve(!1),r=q(ge);return fe(()=>{let s=n.current;if(e===void 0&&s&&!t&&!s.matches(".block-dimensions-kit-bar--searching")){r.current=Math.max(r.current,ft(s));let{width:c}=s.getBoundingClientRect();o(c>0&&c<r.current)}}),fe(()=>{let s=n.current;if(e!==void 0||!s)return;let c=()=>{let a=s.getBoundingClientRect().width;a>0&&o(a<r.current)};if(c(),typeof ResizeObserver>"u")return;let l=new ResizeObserver(c);return l.observe(s),()=>l.disconnect()},[n,e]),e??t},vt=()=>{let[n,e]=ve(()=>window.innerWidth<ge);return rn(()=>{let t=()=>e(window.innerWidth<ge);return window.addEventListener("resize",t),()=>window.removeEventListener("resize",t)},[]),n},bt=(n,e)=>{let[t,o]=ve(null);return fe(()=>{o(e?n.current?.closest(".modal, dialog")??document.body:null)},[n,e]),t},ht=({assets:n,count:e,words:t,narrow:o})=>{let{total:r,text:s,spoken:c,silent:l}=e,a=r===1&&t.thingsOne?t.thingsOne:t.things,i=s??(r===null?"":_(n.strings.count,{count:E(r),things:a})),u=o&&s===void 0&&r!==null?E(r):i,d=c??i;return N("span",{className:"block-dimensions-kit-bar-count","data-region":"block-dimensions-kit-total","aria-live":l?void 0:"polite",children:u===d?u:z(Ct,{children:[N("span",{"aria-hidden":"true",children:u}),N("span",{className:"visually-hidden",children:d})]})})},kt=({assets:n,facets:e=[],values:t,onFacets:o,extraChips:r=[]})=>[...e.flatMap(s=>(t[s.key]??[]).map(c=>({key:JSON.stringify([s.key,c]),text:_(n.strings.facetchip,{facet:s.label,value:s.options.find(l=>l.value===c)?.label??c}),onRemove:()=>o(re(t,s.key,t[s.key].filter(l=>l!==c)))}))),...r.map(s=>({...s,key:`extra-${s.key}`}))],yt=({assets:n,favourites:e})=>e?.pressed?[{key:"favourites",text:n.strings.favourites,onRemove:e.onToggle}]:[],wt=({assets:n,search:e})=>{let t=e?.value.trim()??"";return e&&t!==""&&t.length>=e.min?[{key:"search",text:P(n.strings.searchchip,t),onRemove:()=>e.onChange("")}]:[]},Et=({organise:n,columns:e,view:t,downloads:o=[],downloadsHeld:r},s)=>({filters:s,organise:!!n,columns:!!e,view:!!t,download:o.length>0&&!r}),be=n=>{let{id:e,assets:t,count:o,onFacets:r,onPanel:s,onPreview:c,scope:l,favourites:a,facets:i=[],search:u}=n,d=q(null),m=q(null),f=gt(d,n.narrow),p=vt(),v=i.length>0||!!n.panelNote,{layer:h,setLayer:y,closeLayer:g,restored:k}=en(e,d,Et(n,v),n.panelOpen&&v?"filters":null),b=h==="filters",x=on(),{searching:R,openSearch:F,closeSearch:S,dropSearch:ln,leaveSearch:an,keepSearch:cn,escape:un,button:he,input:ke}=tn(d,u?.value,dt(()=>y(null),[y])),ye=q(b);rn(()=>{ye.current!==b&&(ye.current=b,s?.(b))},[b,s]);let we=kt(n),dn=[...yt(n),...we,...R?[]:wt(n)],J=f&&p&&b,Ee=bt(d,J),Ce=v?N(se,{assets:t,id:`${e}-filters`,open:b,sheet:J,restored:k,facets:i,values:n.values,total:o.total,note:n.panelNote,onChange:r,onClear:()=>n.onClearFilters?n.onClearFilters():r({}),onShow:g,onPreview:c}):null;return z("div",{className:"block-dimensions-kit-bar"+(f?" block-dimensions-kit-bar--narrow":"")+(R?" block-dimensions-kit-bar--searching":"")+(x.off?" block-dimensions-kit-bar--quiet":""),id:e,"data-region":"block-dimensions-kit-bar",role:"group","aria-label":n.label,ref:d,onKeyDown:h===null?un:void 0,onPointerOver:x.pointed,children:[l?N(ae,{...l,onPreview:c}):null,N("span",{className:"block-dimensions-kit-bar-spacer"}),z("div",{className:"block-dimensions-kit-bar-controls",children:[z("div",{className:"block-dimensions-kit-bar-cluster",children:[N(ht,{assets:t,count:o,words:n.words,narrow:f}),N(He,{id:e,assets:t,favourites:a,organise:n.organise,columns:n.columns,view:n.view,downloads:n.downloads??[],downloadsHeld:n.downloadsHeld??!1,inforce:v?we.length:null,filters:m,onPreview:c,layer:h,setLayer:y,closeLayer:g})]}),u?N("div",{className:"block-dimensions-kit-capsule block-dimensions-kit-search",children:N(ie,{assets:t,id:`${e}-suggestions`,search:u,open:R,narrow:f,onOpen:F,onEscape:S,onClose:ln,onLeave:an,onReturn:cn,onPreview:c,button:he,input:ke})}):null,J?Ee&&mt(Ce,Ee):Ce]}),N(Z,{assets:t,chips:dn,onClearAll:n.onClearAll,aside:n.aside,fallback:()=>he.current??ke.current??m.current})]})};import{createRoot as Lt}from"react-dom/client";import{jsx as Ot}from"react/jsx-runtime";var sn="data-block-dimensions-kit-props",St=({scope:n,favourites:e,organise:t,columns:o,view:r,search:s,extraChips:c,...l},a)=>({...l,onFacets:a.onFacets,onClearAll:a.onClearAll,onClearFilters:a.onClearFilters,onPreview:a.onPreview,onPanel:a.onPanel,scope:n?{...n,onChange:i=>a.onScope?.(i)}:void 0,favourites:e?{...e,onToggle:()=>a.onFavourites?.()}:void 0,organise:t?{group:t.group&&{...t.group,onChange:i=>a.onGroup?.(i)},sort:t.sort&&{...t.sort,onChange:i=>a.onSort?.(i)}}:void 0,columns:o?{...o,onChange:i=>a.onColumns?.(i),onSet:a.onColumnSet,onDefault:()=>a.onDefaultColumns?.(),onResetWidths:a.onResetWidths}:void 0,view:r?{...r,onChange:i=>a.onView?.(i)}:void 0,search:s?{...s,onChange:i=>a.onSearch?.(i),suggestions:s.suggestions?{...s.suggestions,onFilter:i=>a.onSuggestedFilter?.(i),onItem:i=>a.onSuggestedItem?.(i)}:void 0}:void 0,extraChips:c?.map(i=>({...i,onRemove:()=>a.onRemoveChip?.(i.key)}))}),Pt=n=>{let e=null,t;try{e=JSON.parse(n.getAttribute(sn)??"")}catch(o){t=o}if(e===null||typeof e!="object"||Array.isArray(e))throw new Error(`The filter bar cannot be drawn: ${sn} does not hold its data.`,{cause:t});return e},xt=(n,e)=>{let t=Pt(n),o=Lt(n),r=()=>o.render(Ot(be,{...St(t,e)}));return r(),{update:s=>{t={...t,...s},r()},unmount:()=>o.unmount()}};export{Z as Chips,X as ChoiceMenu,B as Counter,be as FilterBar,se as FilterPanel,A as IconButton,$ as Menu,ie as SearchField,ae as Segmented,P as fill,On as fillCount,_ as fillObject,xt as mount,E as num,W as usePress};
/**
 * An icon of the assets, always decorative: the control it is in has the name.
 *
 * The only place that writes HTML. It takes a key of the assets' icons and no markup, so nothing but what PHP's
 * renderer wrote there can reach it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/Icon
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The room an open layer has: from its own top edge down to the window's end.
 *
 * A bar low on the page leaves less than the layer's largest height under it, and the layer's foot fell under the
 * window's edge. Its height follows the room as the page scrolls and the window changes, down to a floor under which
 * the page scrolls instead.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/useRoom
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The menus a button of the bar opens: actions and groups of choices, or independent on/off choices.
 *
 * One item holds the tab stop, the chosen one until the arrows move it; an opened menu takes the focus on it. The
 * arrows go through every item of every section and wrap; an item with nothing to do is reached and does nothing. A
 * link to anything but a page of the web is such an item: the addresses come from the surface's data.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/Menu
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Where the keyboard goes: along a group of choices, and after the control it was on has gone.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/focus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * Words and numbers: filling the strings the props carry, and comparing what a reader types.
 *
 * The strings arrive translated with their placeholders ("{$a} more"), and only the client knows the value. A value
 * goes into its sentence here, before any markup: the finished sentence is a text node or an attribute.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/str
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The filters in force, each removed with one press, then "Clear all" from two up.
 *
 * The row stays in the page while it is empty, hidden: a chip that goes leaves the keyboard on the chip that takes
 * its place, or where the row's owner says when none is left.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/Chips
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A number that counts items: quiet beside what it counts, or loud on Filters.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/Counter
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the bar's four menus hold, from the props a surface gives: Organise, Columns, View and Download.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/barMenus
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What a control would keep, said while the reader points at it or the keyboard is on it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/preview
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A control with an icon and no visible word: its accessible name, and the tooltip that repeats it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/IconButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The bar's capsule of icon buttons: the favourites star, Filters, then Organise, Columns, View and Download, each menu
 * under its own button.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/Capsule
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The filter panel: a group per facet, and a foot that clears or closes. Each press applies at once.
 *
 * A facet of up to eight options draws them: a radio group led by "Any" for one value, pressed toggles for several.
 * A longer one is a searched list of at most fifty rows, the chosen ones on top. An option that would list nothing
 * is left out unless it is chosen, and so is a facet with no option to draw; where that leaves no facet, the panel says
 * that no option matches.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/FilterPanel
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What the open search offers for a text, and in what order.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/suggest
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The list under the open search: filters to put in force, then items to go to.
 *
 * The focus stays in the field, whose aria-activedescendant names the active option: a press here never takes it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/SuggestionList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The suggestions of an open search: what is offered, which option is active, and what the field's keys do.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/useSuggestions
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The search in place: a button that opens into a field, and the eraser that empties the field and keeps it open.
 *
 * Its owner decides when it folds, since that moves what is around it; Escape alone folds it at once from here, the
 * text staying in force, and gives the keyboard back to the button. Where the surface offers suggestions the field is
 * the combobox of the list under it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/SearchField
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A segmented control: one of two to four visible values, each with its count where the surface counts.
 *
 * A radio group with one tab stop. The chosen cell's ground is one thumb that slides to it; until the cells have a
 * size to measure, the chosen cell carries the ground itself.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/Segmented
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * A synchronous hold on Moodle's pending-JavaScript counter, the one Behat waits on.
 *
 * M.util.js_pending is what core/pending itself calls; it is on every page and takes effect at once.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/pending
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * What must wait for the pointer to come up: a change of layout a press causes.
 *
 * A browser sends the click to what the press and the release have in common. A layout that moves between the
 * two (a field folding as the press takes its focus) puts something else under the pointer, and the click is
 * lost. So such a change runs as the click arrives, its target settled and its handlers still to run; without a
 * press it runs at once, which is the keyboard's path.
 *
 * On a touch screen the focus moves, and the click is aimed, after the finger has left: the release alone does
 * not end a press, its click does.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/usePress
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The one open layer of a bar: which it is, and what closes it. A layer the bar no longer offers is closed, not hidden:
 * it takes no key while it is away and does not open by itself when it is offered again.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/useLayer
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The search in place: when it opens and when it folds.
 *
 * The search opens on its button and on `/`. It folds on Escape, and when the reader leaves it, which waits for the
 * click of a press. A text left in it stays in force.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/useSearch
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The bar's tooltips, put off by Escape until the reader comes to a button again.
 *
 * A tooltip shown by hover or focus must be dismissible without moving either (WCAG 1.4.13), and the Escape that closes
 * a menu gives the focus back to its button, which would raise that button's tooltip. The key is only listened to: it
 * still closes whatever is open.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/useTips
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The filter bar: the scope, the count, a capsule of icon buttons, the search in place, and the chips in force.
 *
 * One layer is open at a time. A layer closes on Escape, which gives the focus back to its button, and on a press or
 * a focus anywhere but in it and on its button. Several bars may share a page, drawn by this module or by another
 * copy of it, so they agree through the document alone: `/` belongs to the first bar on screen that takes it.
 *
 * At the narrow step (a container under 576 px, or one the line does not fit) the scope goes to a line of its own, the
 * menus hang from the controls' end and the open search takes the line. The panel is a sheet on a narrow screen alone:
 * in a side column of a wide one it hangs under the controls, as wide as the column.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/FilterBar
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The bar on a page that is not React: an island over an element the page's template drew.
 *
 * The element carries the bar's data, everything in the props but the functions, as JSON in
 * data-block-dimensions-kit-props. The page keeps what is in force: a callback changes it there, and the page hands the
 * bar the data that changed with update(). The bar never reads the page, and the page never reaches into the bar.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/mount
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The kit's one public module: the filter bar, its parts, and what a surface needs to feed them.
 *
 * The colours and sizes come from tokens the bar, a menu, the panel and the segmented control declare on themselves.
 * Any other part drawn outside a bar goes inside an element of the class block-dimensions-kit-root, or it is drawn bare.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/index
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
/**
 * The plugin's one door to the filter bar kit: nothing else imports the folder.
 *
 * @module     block_dimensions/kit
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */
//# sourceMappingURL=bundle.js.map
