import{useEffect as cn,useId as un,useRef as dn,useState as mn}from"react";import{useMemo as ln}from"react";import{jsx as an}from"react/jsx-runtime";var S=({assets:n,name:e,className:t=""})=>{let o=Object.hasOwn(n.icons,e)?n.icons[e]:null,s=ln(()=>({__html:o??""}),[o]);return o===null?null:an("span",{className:`block-dimensions-kit-icon ${t}`.trim(),"aria-hidden":"true",dangerouslySetInnerHTML:s})};import{Fragment as he,jsx as C,jsxs as q}from"react/jsx-runtime";var pn=n=>{let e=Array.from(n.currentTarget.querySelectorAll('[role^="menuitem"]')),t=e.indexOf(document.activeElement),o={ArrowDown:(t+1)%e.length,ArrowUp:(Math.max(t,0)-1+e.length)%e.length,Home:0,End:e.length-1};n.key===" "&&e[t]instanceof HTMLAnchorElement?(n.preventDefault(),e[t].click()):n.key in o&&e.length>0&&(n.preventDefault(),e[o[n.key]].focus())},fn=({assets:n,item:e,kind:t,stop:o,reason:s,onFocus:i,onSelect:u})=>{let l=q(he,{children:[t==="menuitemcheckbox"?C("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:C(S,{assets:n,name:"tick"})}):C(S,{assets:n,name:e.icon??""}),C("span",{className:"block-dimensions-kit-menu-label",children:e.label}),e.hint?q(he,{children:[" ",C("span",{className:"block-dimensions-kit-menu-hint"+(e.marked?" block-dimensions-kit-menu-hint--new":""),children:e.hint})]}):null,t==="menuitemradio"?C(S,{assets:n,name:"tick",className:"block-dimensions-kit-tick"}):null]}),r={className:"block-dimensions-kit-menu-item"+(e.destructive?" block-dimensions-kit-menu-item--danger":""),role:t,tabIndex:o?0:-1,onFocus:i,onClick:u};return e.href===void 0?C("button",{type:"button","aria-checked":t==="menuitem"?void 0:!!e.checked,"aria-disabled":e.disabled?!0:void 0,"aria-describedby":s,...r,children:l}):C("a",{href:e.href,...r,className:`${r.className} dropdown-item`,children:l})},ye=({assets:n,id:e,label:t,open:o,sections:s,onSelect:i})=>{let u=un(),l=dn(null),[r,a]=mn(null),p=s.flatMap(d=>d.items),c=p.filter(d=>!d.disabled),m=(p.find(d=>d.key===r)??c.find(d=>d.checked)??c[0]??p[0])?.key;return cn(()=>{o?l.current?.querySelector('[tabindex="0"]')?.focus():a(null)},[o]),C("div",{className:"block-dimensions-kit-menu",id:e,role:"menu","aria-label":t,hidden:!o,ref:l,onKeyDown:pn,children:s.map((d,f)=>{let v=`${u}-${f}`,h=`${v}-note`;return q("div",{className:"block-dimensions-kit-menu-section",role:d.label?"group":"presentation","aria-labelledby":d.label?v:void 0,children:[f>0?C("div",{className:"block-dimensions-kit-menu-sep",role:"separator"}):null,d.label?C("div",{className:"block-dimensions-kit-menu-head",id:v,role:"presentation",children:d.label}):null,d.items.map(b=>C(fn,{assets:n,item:b,kind:d.kind,stop:b.key===m,reason:d.note&&b.disabled&&!b.checked?h:void 0,onFocus:()=>a(b.key),onSelect:()=>{b.disabled||i(b)}},b.key)),d.note?C("div",{className:"block-dimensions-kit-menu-note",id:h,role:"presentation",children:d.note}):null]},v)})})},K=({sections:n,onClose:e,...t})=>C(ye,{...t,sections:n.filter(o=>o.items.length>0).map(({label:o,choices:s,note:i,items:u})=>({label:o,kind:s?"menuitemradio":"menuitem",note:i,items:u})),onSelect:o=>{o.onSelect?.(),e()}}),z=({groups:n,actions:e=[],...t})=>C(ye,{...t,sections:[...n.map(o=>({...o,kind:"menuitemcheckbox"})),{kind:"menuitem",items:e}].filter(o=>o.items.length>0),onSelect:o=>o.onSelect?.()});import{useRef as hn}from"react";import{useCallback as gn,useEffect as we,useRef as vn}from"react";var bn=(n,e,t)=>{let o=window.getComputedStyle(n.currentTarget).direction==="rtl";switch(n.key){case"Home":return 0;case"End":return t-1;case"ArrowDown":case(o?"ArrowLeft":"ArrowRight"):return(e+1)%t;case"ArrowUp":case(o?"ArrowRight":"ArrowLeft"):return(Math.max(e,0)-1+t)%t;default:return-1}},V=(n,e)=>{let t=Array.from(n.currentTarget.querySelectorAll('[role="radio"]')),o=t.length===0?-1:bn(n,t.indexOf(document.activeElement),t.length);o<0||(n.preventDefault(),e(o),t[o].focus())},$=()=>{let n=vn(null);return we(()=>{let e=document.activeElement;if(n.current&&(e===null||e===document.body)){let t=n.current();n.current=null,t?.focus()}}),we(()=>{let e=()=>{n.current=null};return document.addEventListener("pointerdown",e,!0),document.addEventListener("keydown",e,!0),()=>{document.removeEventListener("pointerdown",e,!0),document.removeEventListener("keydown",e,!0)}},[]),gn(e=>{n.current=e},[])};var P=(n,e)=>(n??"").split("{$a}").join(e),W=(n,e)=>(n??"").replace(/\{\$a->(\w+)\}/g,(t,o)=>Object.hasOwn(e,o)?e[o]:t),kn=(n,e,t,o=E(t))=>P(t===1&&n[`${e}_one`]?n[`${e}_one`]:n[e],o);function E(n){try{return new Intl.NumberFormat(document.documentElement.lang||void 0).format(n)}catch{return String(n)}}var x=n=>n.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase().trim();import{jsx as J,jsxs as Ee}from"react/jsx-runtime";var Q=({assets:n,chips:e,onClearAll:t,aside:o,fallback:s})=>{let i=hn(null),u=$(),l=r=>{let a=i.current?.querySelectorAll(".block-dimensions-kit-chip")??[];return a[Math.min(r,a.length-1)]??s?.()??null};return Ee("div",{className:"block-dimensions-kit-chips","data-region":"block-dimensions-kit-chips",hidden:e.length===0&&!o,ref:i,children:[e.map((r,a)=>Ee("button",{type:"button",className:"block-dimensions-kit-chip","aria-label":P(n.strings.removefilter,r.text),onClick:()=>{u(()=>l(a)),r.onRemove()},children:[J("span",{className:"block-dimensions-kit-chip-text",children:r.text}),J(S,{assets:n,name:"remove"})]},r.key)),e.length>1?J("button",{type:"button",className:"block-dimensions-kit-clearall",onClick:()=>{u(()=>l(0)),t()},children:n.strings.clearall}):null,o]})};import{jsx as Ce}from"react/jsx-runtime";var T=({value:n,loud:e=!1})=>n===void 0?null:e?Ce("span",{className:"block-dimensions-kit-badge","aria-hidden":"true",hidden:n===0,children:E(n)}):Ce("small",{className:"block-dimensions-kit-counter",children:E(n)});import{useCallback as Yn,useEffect as Ze,useLayoutEffect as Ye,useRef as _,useState as en}from"react";import{createPortal as Zn}from"react-dom";var X=(n,e)=>n.map((t,o)=>({key:`link-${o}`,label:t.label,icon:t.icon??e,href:t.href})),Se=({strings:n},e)=>{let t=(o,s)=>({label:o,choices:!0,note:s?.choices.find(i=>i.unavailable)?.unavailable,items:(s?.choices??[]).map(i=>({key:`${o}-${i.value}`,label:i.label,icon:i.icon,checked:i.value===s?.value,disabled:!!i.unavailable,onSelect:()=>s?.onChange(i.value)}))});return[t(n.groupby,e.group),t(n.sortby,e.sort)]},Y=({strings:n},e)=>{let t={auto:n.viewauto,table:n.table,cards:n.cards,list:n.list};return[...e.automatic?[{value:"auto",hint:n.viewautohint}]:[],...e.choices].map(s=>({...s,label:s.label??t[s.value]??s.value,icon:s.icon??s.value}))},Le=(n,e)=>{let t=[],o=[];return Y(n,e).forEach(s=>(s.separated?o:t).push({key:`view-${s.value}`,label:s.label,icon:s.icon,hint:s.hint,checked:s.value===e.value,onSelect:()=>e.onChange(s.value)})),[{choices:!0,items:t},{choices:!0,items:o},{items:X(e.links??[],"table")}]},Pe=({strings:n},e)=>{let{limit:t}=e,o=new Set(e.shown),s=e.catalogue.filter(r=>!r.fixed&&o.has(r.key)).length,i=t!==void 0&&s>=t.most,u=s<=(t?.least??0),l=r=>e.onChange(e.catalogue.filter(a=>a.fixed||(a.key===r?!o.has(r):o.has(a.key))).map(a=>a.key));return[{label:n.columnsets,items:(e.sets??[]).map(r=>({key:`set-${r.name}`,label:r.label,checked:r.active,onSelect:()=>{r.active||e.onSet?.(r.name)}}))},{note:i?t.note:void 0,items:e.catalogue.map(r=>({key:`column-${r.key}`,label:r.label,hint:r.hint??(r.fixed&&n.alwaysshown||r.isnew&&n.new||void 0),marked:r.isnew&&!r.hint&&!r.fixed,checked:r.fixed||o.has(r.key),disabled:r.fixed||(o.has(r.key)?u:i),onSelect:()=>l(r.key)}))}]},xe=({strings:n},e)=>[{key:"default",label:n.defaultcolumns,icon:"columns",disabled:e.isDefault,onSelect:e.onDefault},...e.onResetWidths?[{key:"widths",label:n.resetwidths,icon:"reset",disabled:!e.hasWidths,onSelect:e.onResetWidths}]:[]];var R=(n,e)=>{if(!n)return{};let t=()=>n(e),o=()=>n(null);return{onPointerEnter:s=>{(s.pointerType==="mouse"||s.pointerType==="pen")&&t()},onPointerLeave:o,onFocus:t,onBlur:o}};import{jsx as Z,jsxs as yn}from"react/jsx-runtime";var A=({assets:n,icon:e,label:t,tip:o,chevron:s=!1,badge:i,pressed:u,popup:l,expanded:r,controls:a,held:p=!1,preview:c,onClick:m,onKeyDown:d,ref:f})=>yn("button",{type:"button",className:"block-dimensions-kit-iconbtn","aria-label":t,"data-block-dimensions-kit-tip":o??t,"aria-pressed":u,"aria-haspopup":l,"aria-expanded":r,"aria-controls":a,"aria-disabled":p||void 0,ref:f,onClick:p?void 0:m,onKeyDown:p?void 0:d,...c?R(c.onPreview,c.criterion):{},children:[Z(S,{assets:n,name:e}),s?Z(S,{assets:n,name:"chevron",className:"block-dimensions-kit-chevron"}):null,Z(T,{value:i,loud:!0})]});import{jsx as I,jsxs as Ne}from"react/jsx-runtime";var Oe=({id:n,assets:e,favourites:t,organise:o,columns:s,view:i,downloads:u,downloadsHeld:l,inforce:r,filters:a,onPreview:p,layer:c,setLayer:m,closeLayer:d})=>{let{strings:f}=e,v=u.length>0||l;if(r===null&&!v&&![t,o,s,i].some(Boolean))return null;let h=(y,g,B)=>{let M=B!==void 0;return Ne("span",{className:"block-dimensions-kit-anchor",children:[I(A,{assets:e,...g,chevron:M,popup:M?"menu":"dialog",expanded:c===y&&!g.held,controls:`${n}-${y}`,onClick:()=>m(c===y?null:y),onKeyDown:F=>{M&&(F.key==="ArrowDown"||F.key==="ArrowUp")&&(F.preventDefault(),m(y))},ref:y==="filters"?a:void 0}),B]})},b=(y,g)=>({assets:e,id:`${n}-${y}`,label:g,open:c===y}),k=i?Y(e,i):[];return Ne("div",{className:"block-dimensions-kit-capsule",children:[t?I(A,{assets:e,icon:t.pressed?"staron":"star",label:t.count===void 0?f.favourites:P(f.favouritescount,E(t.count)),tip:f.favourites,pressed:t.pressed,preview:{criterion:{kind:"favourites"},onPreview:p},onClick:t.onToggle}):null,r===null?null:h("filters",{icon:"filter",label:r>0?P(f.filtersinforce,E(r)):f.filters,badge:r}),o?h("organise",{icon:"organise",label:f.organise},I(K,{...b("organise",f.organise),sections:Se(e,o),onClose:d})):null,s?h("columns",{icon:"columns",label:f.columns},I(z,{...b("columns",f.columns),groups:Pe(e,s),actions:xe(e,s)})):null,i?h("view",{icon:(k.find(y=>y.value===i.value)??k[0])?.icon??"list",label:f.view},I(K,{...b("view",f.view),sections:Le(e,i),onClose:d})):null,v?h("download",{icon:"download",label:f.download,held:l},I(K,{...b("download",f.download),open:c==="download"&&!l,sections:[{items:X(u,"download")}],onClose:d})):null]})};import{useEffect as wn,useId as En,useRef as Re,useState as Me}from"react";import{Fragment as xn,jsx as w,jsxs as O}from"react/jsx-runtime";var Cn=8,ee=50,ne=(n,e,t)=>{let o={...n,[e]:t};return t.length===0&&delete o[e],o},Te=(n,e,t)=>e.includes(t)?e.filter(o=>o!==t):n.kind==="single"?[t]:[...e,t],Sn=({assets:n,facet:e,shown:t,chosen:o,headid:s,onChoose:i,onPreview:u})=>{let{strings:l}=n,[r,a]=Me(""),[p,c]=Me(""),m=Re(null),d=$(),f=(e.groupings??[]).length>1?e.groupings??[]:[],v=f.find(g=>g.id===p)?.options??null,h=x(r),b=t.filter(g=>o.includes(g.value)),k=t.filter(g=>!o.includes(g.value)&&x(g.label).includes(h)&&(v===null||v.includes(g.value))),y=P(e.find?.label??l.searchoptions,E(e.total??e.options.length));return O(xn,{children:[O("div",{className:"block-dimensions-kit-fpanel-find",children:[w("input",{ref:m,type:"search",className:"form-control form-control-sm",placeholder:y,"aria-label":y,autoComplete:"off",value:r,onChange:g=>a(g.target.value)}),f.length>0?O("select",{className:"form-select form-select-sm","aria-label":l.grouping,value:p,onChange:g=>c(g.target.value),children:[w("option",{value:"",children:l.allgroupings}),f.map(g=>w("option",{value:g.id,children:g.name},g.id))]}):null]}),O("div",{className:"block-dimensions-kit-fpanel-list",role:"group","aria-labelledby":s,children:[[...b,...k.slice(0,ee)].map(g=>O("button",{type:"button",className:"block-dimensions-kit-fpanel-row","aria-pressed":o.includes(g.value),onClick:()=>{d(()=>m.current),i(Te(e,o,g.value))},...R(u,{kind:"facet",facet:e.key,value:g.value}),children:[w("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:w(S,{assets:n,name:"tick"})}),w("span",{className:"block-dimensions-kit-fpanel-label",children:g.label})," ",w(T,{value:g.count})]},g.value)),k.length>ee?w("p",{className:"block-dimensions-kit-note",children:P(f.length>0?l.moregrouping:l.more,E(k.length-ee))}):null,b.length+k.length===0?w("p",{className:"block-dimensions-kit-note",children:e.find?.nomatch??l.nomatch}):null]})]})},Ln=({assets:n,facet:e,shown:t,chosen:o,headid:s,onChoose:i,onPreview:u})=>{let l=e.kind==="single",r=l?[{value:"",label:n.strings.any},...t]:t,a=o[0]??"",p=t.some(m=>m.value===a)?a:"",c=m=>{i(l?m===""?[]:[m]:Te(e,o,m))};return w("div",{className:"block-dimensions-kit-fpanel-opts",role:l?"radiogroup":"group","aria-labelledby":s,onKeyDown:l?m=>V(m,d=>c(r[d].value)):void 0,children:r.map(m=>O("button",{type:"button",className:"block-dimensions-kit-fpanel-opt",onClick:()=>c(m.value),...m.value===""?{}:R(u,{kind:"facet",facet:e.key,value:m.value}),...l?{role:"radio","aria-checked":m.value===a,tabIndex:m.value===p?0:-1}:{"aria-pressed":o.includes(m.value)},children:[w("span",{className:"block-dimensions-kit-fpanel-label",children:m.label})," ",w(T,{value:m.count})]},m.value))})},Pn=({assets:n,facet:e,chosen:t,onChoose:o,onPreview:s})=>{let i=En(),u=e.options.filter(r=>r.count!==0||t.includes(r.value)),l=e.options.length>Cn?Sn:Ln;return u.length===0?null:O("div",{className:"block-dimensions-kit-fpanel-group",children:[w("div",{className:"block-dimensions-kit-fpanel-head",id:i,children:e.label}),w(l,{assets:n,facet:e,shown:u,chosen:t,headid:i,onChoose:o,onPreview:s}),e.note?w("p",{className:"block-dimensions-kit-note",children:e.note}):null]})},te=({assets:n,id:e,open:t,sheet:o=!1,restored:s=!1,facets:i,values:u,total:l,note:r,onChange:a,onClear:p,onShow:c,onPreview:m})=>{let{strings:d}=n,f=Re(null),v=$(),h=i.some(b=>b.options.some(k=>k.count!==void 0));return wn(()=>{t&&!s&&f.current?.focus()},[t,o]),O("div",{className:"block-dimensions-kit-fpanel"+(o?" block-dimensions-kit-fpanel--sheet":""),id:e,role:"dialog","aria-label":d.filters,tabIndex:-1,hidden:!t,ref:f,children:[O("div",{className:"block-dimensions-kit-fpanel-body",children:[i.map(b=>w(Pn,{assets:n,facet:b,chosen:u[b.key]??[],onChoose:k=>{v(()=>f.current),a(ne(u,b.key,k))},onPreview:m},b.key)),r?w("div",{className:"block-dimensions-kit-note",children:r}):null]}),O("div",{className:"block-dimensions-kit-fpanel-foot",children:[w("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:p,children:d.clearfilters}),w("button",{type:"button",className:"btn btn-sm btn-primary",onClick:c,children:l!==null&&h?P(d.showcount,E(l)):d.show})]})]})};import{useEffect as Hn,useRef as An}from"react";import{useEffect as j,useRef as De}from"react";var Nn=5,On=8,Mn=5,Be=(n,e)=>{let t=n.indexOf(e);if(t<0)return-1;for(;t>=0;){if(t===0||!/[\p{L}\p{N}]/u.test(n.charAt(t-1)))return 0;t=n.indexOf(e,t+1)}return 1},Rn=({label:n,group:e=""},t)=>{let o=[Be(x(n),t),Be(x(e),t)];return[o[0]===0,o[1]===0,o[0]===1,o[1]===1].indexOf(!0)},Fe=(n,e,t)=>n.map(o=>({suggestion:o,rank:Rn(o,e)})).filter(({rank:o})=>o>=0).sort((o,s)=>o.rank-s.rank||(s.suggestion.count??-1)-(o.suggestion.count??-1)).slice(0,t).map(({suggestion:o})=>o),He=({filters:n,items:e=[]},t,o)=>{let s=x(t),i=n.filter(({count:u})=>u!==0);return s.length<Math.max(o,1)?{filters:i.sort((u,l)=>(l.count??-1)-(u.count??-1)).slice(0,Nn),items:[]}:{filters:Fe(i,s,On),items:Fe(e,s,Mn)}},Ae=(n,e)=>{let t=x(e),o=Array.from(n).flatMap((r,a)=>(x(r)||(r.trim()===""?" ":"")).split("").map(p=>({folded:p,place:a}))),s=t===""?-1:o.map(({folded:r})=>r).join("").indexOf(t);if(s<0)return[n,"",""];let i=Array.from(n),u=o[s].place,l=o[s+t.length-1].place+1;return[i.slice(0,u).join(""),i.slice(u,l).join(""),i.slice(l).join("")]};import{Fragment as Ie,jsx as D,jsxs as G}from"react/jsx-runtime";var Tn=({id:n,suggestion:e,typed:t,active:o,onChoose:s,criterion:i,onPreview:u})=>{let{label:l,group:r,count:a}=e,[p,c,m]=Ae(l,t),d=De(null);return j(()=>{o&&d.current?.scrollIntoView?.({block:"nearest"})},[o]),G("div",{className:"block-dimensions-kit-suggest-option",id:n,role:"option","aria-selected":o,ref:d,onClick:s,...R(u,i),children:[G("span",{className:"block-dimensions-kit-suggest-label",title:l,children:[p,c===""?null:D("mark",{className:"block-dimensions-kit-suggest-mark",children:c}),m]}),r?G(Ie,{children:[" ",D("span",{className:"block-dimensions-kit-suggest-group",children:r})]}):null,a===void 0?null:G(Ie,{children:[" ",D("span",{className:"block-dimensions-kit-suggest-count",children:E(a)})]})]})},Bn=(n,e)=>{let t=De(e);j(()=>{t.current=e}),j(()=>t.current?.(n),[JSON.stringify(n)]),j(()=>()=>t.current?.(null),[])},Ke=({assets:n,id:e,label:t,offer:o,itemsLabel:s,typed:i,active:u,onChoose:l,onPreview:r})=>{let a=[{name:"filters",kind:"filter",head:i===""?n.strings.startfilter:n.strings.filters,from:0,list:o.filters},{name:"items",kind:"item",head:s,from:o.filters.length,list:o.items}].filter(({list:c})=>c.length>0),p=a.flatMap(({kind:c,list:m})=>m.map(({key:d})=>({kind:c,key:d})));return Bn(p[u]??null,r),D("div",{className:"block-dimensions-kit-suggest",id:e,role:"listbox","aria-label":t,onMouseDown:c=>c.preventDefault(),children:a.map(({name:c,head:m,from:d,list:f})=>G("div",{role:"group","aria-labelledby":`${e}-${c}`,children:[D("div",{className:"block-dimensions-kit-menu-head",id:`${e}-${c}`,role:"presentation",children:m}),f.map((v,h)=>D(Tn,{id:`${e}-${d+h}`,suggestion:v,typed:i,active:d+h===u,onChoose:()=>l(d+h),criterion:p[d+h],onPreview:r},v.key))]},c))})};import{useEffect as $e,useState as Ge}from"react";var Fn={filters:[],items:[]},Ve=({value:n,min:e,suggestions:t,onChange:o},s,i)=>{let[u,l]=Ge(!0),[r,a]=Ge(-1),p=t&&s?He(t,n,e):Fn,c=p.filters.length+p.items.length,m=u&&c>0,d=m&&r<c?r:-1;$e(()=>{l(!0),a(-1)},[s]),$e(()=>a(-1),[n]);let f=v=>{let h=p.filters[v],b=p.items[v-p.filters.length];a(-1),h?(n!==""&&o(""),t?.onFilter(h.key)):b&&(i(),t?.onItem?.(b.key))};return{offer:p,listed:m,active:d,typed:x(n).length<Math.max(e,1)?"":n,show:()=>l(!0),hide:()=>{l(!1),a(-1)},choose:f,keys:v=>{c!==0&&(v.key==="ArrowDown"?(v.preventDefault(),l(!0),a(m?(d+1)%c:0)):v.key==="ArrowUp"&&m?(v.preventDefault(),a(Math.max(d-1,-1))):(v.key==="Enter"||v.key===" ")&&d>=0&&(v.preventDefault(),f(d)))}}};import{Fragment as In,jsx as H,jsxs as We}from"react/jsx-runtime";var oe=({assets:n,id:e,search:t,open:o,narrow:s=!1,onOpen:i,onEscape:u,onClose:l,onLeave:r,onReturn:a,onPreview:p,button:c,input:m})=>{let d=An(o),{offer:f,listed:v,active:h,typed:b,show:k,hide:y,choose:g,keys:B}=Ve(t,o,l);if(Hn(()=>{o&&!d.current&&m.current?.focus(),d.current=o},[o,m]),!o)return H(A,{assets:n,icon:"search",label:t.placeholder,onClick:i,ref:c});let M=t.suggestions?{role:"combobox ","aria-autocomplete":"list","aria-expanded":v,"aria-controls":e,"aria-activedescendant":h>=0?`${e}-${h}`:void 0}:{},F=We("span",{className:"block-dimensions-kit-search-field",onFocus:a,onBlur:L=>{L.currentTarget.contains(L.relatedTarget)||(y(),r(L.relatedTarget))},children:[t.busy&&t.value.trim().length>=t.min?H("span",{className:"block-dimensions-kit-spin","aria-hidden":"true"}):H(S,{assets:n,name:"search"}),H("input",{ref:m,type:"search",className:"block-dimensions-kit-search-input","aria-label":t.placeholder,placeholder:s&&t.short?t.short:t.placeholder,autoComplete:"off",...M,value:t.value,onClick:k,onChange:L=>{k(),t.onChange(L.target.value)},onKeyDown:L=>{B(L),L.key==="Escape"&&(L.preventDefault(),u())}}),t.value!==""?H("button",{type:"button",className:"block-dimensions-kit-eraser","aria-label":n.strings.cleartext,"data-block-dimensions-kit-tip":n.strings.cleartext,onMouseDown:L=>L.preventDefault(),onClick:()=>{t.onChange(""),k(),m.current?.focus()},children:H(S,{assets:n,name:"eraser"})}):null]});return We(In,{children:[F,v?H(Ke,{assets:n,id:e,label:t.placeholder,offer:f,itemsLabel:t.suggestions?.itemsLabel,typed:b,active:h,onChoose:g,onPreview:p}):null]})};import{useCallback as Dn,useEffect as Kn,useLayoutEffect as $n,useRef as Gn,useState as Vn}from"react";import{jsx as re,jsxs as je}from"react/jsx-runtime";var Wn=n=>{let e=n?.querySelector('[aria-checked="true"]');if(!n||!e||e.offsetWidth===0)return null;let t=window.getComputedStyle(n).direction==="rtl"?e.offsetLeft+e.offsetWidth-n.clientWidth:e.offsetLeft;return{width:e.offsetWidth,height:e.offsetHeight,transform:`translate(${t}px, ${e.offsetTop}px)`}},se=({label:n,value:e,cells:t,onChange:o,onPreview:s})=>{let i=Gn(null),[u,l]=Vn(null),r=t.filter(c=>c.count!==0||c.value===e),a=r.some(c=>c.value===e)?e:r[0]?.value,p=Dn(()=>{let c=Wn(i.current);l(m=>JSON.stringify(m)===JSON.stringify(c)?m:c)},[]);return $n(p),Kn(()=>{if(!i.current||typeof ResizeObserver>"u")return;let c=new ResizeObserver(p);return c.observe(i.current),()=>c.disconnect()},[p]),je("div",{className:"block-dimensions-kit-root block-dimensions-kit-seg"+(u?" block-dimensions-kit-seg--thumb":""),role:"radiogroup","aria-label":n,ref:i,onKeyDown:c=>V(c,m=>o(r[m].value)),children:[u?re("span",{className:"block-dimensions-kit-seg-thumb","aria-hidden":"true",style:u}):null,r.map(c=>je("button",{type:"button",className:"block-dimensions-kit-seg-cell",role:"radio","aria-checked":c.value===e,tabIndex:c.value===a?0:-1,onClick:()=>o(c.value),...R(s,{kind:"scope",value:c.value}),children:[re("span",{children:c.label})," ",re(T,{value:c.count})]},c.value))]})};import{useCallback as ie,useEffect as jn,useState as _e}from"react";var Ue=(n,e,t=null)=>{let[o,s]=_e(t),[i,u]=_e(t!==null),l=o===null?null:`${n}-${o}`,r=ie(c=>{u(!1),s(c)},[]),a=ie(()=>l===null?null:e.current?.querySelector(`[aria-controls="${CSS.escape(l)}"]`)??null,[l,e]),p=ie(()=>{a()?.focus(),r(null)},[a,r]);return jn(()=>{if(l===null)return;let c=d=>{let f=d.target;if(i&&d.type==="focusin"){u(!document.getElementById(l)?.contains(f));return}!document.getElementById(l)?.contains(f)&&!a()?.contains(f)&&r(null)},m=d=>{d.key==="Escape"&&!d.defaultPrevented&&(d.preventDefault(),p())};return document.addEventListener("pointerdown",c,!0),document.addEventListener("focusin",c,!0),document.addEventListener("keydown",m),()=>{document.removeEventListener("pointerdown",c,!0),document.removeEventListener("focusin",c,!0),document.removeEventListener("keydown",m)}},[l,i,a,r,p]),{layer:o,setLayer:r,closeLayer:p,restored:i}};import{useCallback as Je,useEffect as ce,useRef as ue,useState as qn}from"react";import{useCallback as ze,useEffect as _n,useRef as le}from"react";var qe=n=>{let e=window.M?.util;e?.js_pending(n);let t=!0;return()=>{t&&(t=!1,e?.js_complete(n))}};var Un=400,ae=n=>{let e=le(!1),t=le(null),o=le(null),s=ze(()=>{t.current=null,o.current?.(),o.current=null},[]),i=ze(u=>{if(!e.current){u();return}t.current=u,o.current??=qe(n)},[n]);return _n(()=>{let u=0,l=()=>{window.clearTimeout(u),e.current=!1,t.current?.(),s()},r=()=>{window.clearTimeout(u),e.current=!0},a=()=>{window.clearTimeout(u),u=window.setTimeout(l,Un)},p=c=>{c.key==="Tab"&&l()};return document.addEventListener("pointerdown",r,!0),document.addEventListener("pointerup",a,!0),document.addEventListener("click",l,!0),document.addEventListener("contextmenu",l,!0),document.addEventListener("pointercancel",l,!0),document.addEventListener("keydown",p,!0),()=>{document.removeEventListener("pointerdown",r,!0),document.removeEventListener("pointerup",a,!0),document.removeEventListener("click",l,!0),document.removeEventListener("contextmenu",l,!0),document.removeEventListener("pointercancel",l,!0),document.removeEventListener("keydown",p,!0),window.clearTimeout(u),e.current=!1,s()}},[s]),{afterPress:i,forget:s}};var zn=n=>{let e=n?.getBoundingClientRect();return e!==void 0&&e.width>0&&e.bottom>0&&e.top<window.innerHeight},Jn=()=>{let n=document.activeElement;return n instanceof HTMLElement&&(n.isContentEditable||n.matches("input, textarea, select"))},Qe=(n,e,t)=>{let o=ue(null),s=ue(null),i=ue(!1),[u,l]=qn(!1),{afterPress:r,forget:a}=ae("block-dimensions-kit-fold"),p=e!==void 0,c=p&&u,m=Je(()=>r(()=>l(!1)),[r]),d=Je(()=>{a(),t(),l(!0),s.current?.focus()},[a,t]),f=()=>{a(),i.current=!0,l(!1)},v=()=>{a(),l(!1)};return ce(()=>{i.current&&(i.current=!1,o.current?.focus())},[u]),ce(()=>{if(!p)return;let k=y=>{y.key!=="/"||y.ctrlKey||y.metaKey||y.altKey||y.defaultPrevented||Jn()||!zn(n.current)||(y.preventDefault(),d())};return document.addEventListener("keydown",k),()=>document.removeEventListener("keydown",k)},[p,d,n]),ce(()=>{if(!c)return;let k=y=>{n.current?.contains(y.target)||m()};return document.addEventListener("pointerdown",k,!0),()=>document.removeEventListener("pointerdown",k,!0)},[c,m,n]),{searching:c,openSearch:d,closeSearch:f,dropSearch:v,leaveSearch:k=>{(e===""||k!==null&&!n.current?.contains(k))&&m()},keepSearch:a,escape:k=>{k.key==="Escape"&&!k.defaultPrevented&&c&&(k.preventDefault(),f())},button:o,input:s}};import{useEffect as Qn,useState as Xn}from"react";var Xe=()=>{let[n,e]=Xn(!1);return Qn(()=>{let t=o=>{(o.key==="Escape"||o.key==="Tab")&&e(o.key==="Escape")};return document.addEventListener("keydown",t,!0),()=>document.removeEventListener("keydown",t,!0)},[]),{off:n,pointed:({target:t,relatedTarget:o})=>{let s=t instanceof Element?t.closest("[data-block-dimensions-kit-tip]"):null;s&&!(o instanceof Node&&s.contains(o))&&e(!1)}}};import{Fragment as at,jsx as N,jsxs as U}from"react/jsx-runtime";var de=576,et=16,nt=n=>{let e=Array.from(n.children).filter(t=>t.matches(".block-dimensions-kit-seg, .block-dimensions-kit-bar-controls"));return e.length<2?0:e.reduce((t,o)=>t+o.getBoundingClientRect().width,et)},tt=(n,e)=>{let[t,o]=en(!1),s=_(de);return Ye(()=>{let i=n.current;if(e===void 0&&i&&!t&&!i.matches(".block-dimensions-kit-bar--searching")){s.current=Math.max(s.current,nt(i));let{width:u}=i.getBoundingClientRect();o(u>0&&u<s.current)}}),Ye(()=>{let i=n.current;if(e!==void 0||!i)return;let u=()=>{let r=i.getBoundingClientRect().width;r>0&&o(r<s.current)};if(u(),typeof ResizeObserver>"u")return;let l=new ResizeObserver(u);return l.observe(i),()=>l.disconnect()},[n,e]),e??t},ot=()=>{let[n,e]=en(()=>window.innerWidth<de);return Ze(()=>{let t=()=>e(window.innerWidth<de);return window.addEventListener("resize",t),()=>window.removeEventListener("resize",t)},[]),n},rt=({assets:n,count:e,words:t,narrow:o})=>{let{total:s,text:i,spoken:u,silent:l}=e,r=s===1&&t.thingsOne?t.thingsOne:t.things,a=i??(s===null?"":W(n.strings.count,{count:E(s),things:r})),p=o&&i===void 0&&s!==null?E(s):a,c=u??a;return N("span",{className:"block-dimensions-kit-bar-count","data-region":"block-dimensions-kit-total","aria-live":l?void 0:"polite",children:p===c?p:U(at,{children:[N("span",{"aria-hidden":"true",children:p}),N("span",{className:"visually-hidden",children:c})]})})},st=({assets:n,facets:e=[],values:t,onFacets:o,extraChips:s=[]})=>[...e.flatMap(i=>(t[i.key]??[]).map(u=>({key:JSON.stringify([i.key,u]),text:W(n.strings.facetchip,{facet:i.label,value:i.options.find(l=>l.value===u)?.label??u}),onRemove:()=>o(ne(t,i.key,t[i.key].filter(l=>l!==u)))}))),...s.map(i=>({...i,key:`extra-${i.key}`}))],it=({assets:n,favourites:e})=>e?.pressed?[{key:"favourites",text:n.strings.favourites,onRemove:e.onToggle}]:[],lt=({assets:n,search:e})=>{let t=e?.value.trim()??"";return e&&t!==""&&t.length>=e.min?[{key:"search",text:P(n.strings.searchchip,t),onRemove:()=>e.onChange("")}]:[]},me=n=>{let{id:e,assets:t,count:o,onFacets:s,onPanel:i,onPreview:u,scope:l,favourites:r,facets:a=[],search:p}=n,c=_(null),m=_(null),d=tt(c,n.narrow),f=ot(),v=a.length>0||!!n.panelNote,{layer:h,setLayer:b,closeLayer:k,restored:y}=Ue(e,c,n.panelOpen&&v?"filters":null),g=h==="filters",B=Xe(),{searching:M,openSearch:F,closeSearch:L,dropSearch:nn,leaveSearch:tn,keepSearch:on,escape:rn,button:pe,input:fe}=Qe(c,p?.value,Yn(()=>b(null),[b])),ge=_(g);Ze(()=>{ge.current!==g&&(ge.current=g,i?.(g))},[g,i]);let ve=st(n),sn=[...it(n),...ve,...M?[]:lt(n)],be=d&&f&&g,ke=v?N(te,{assets:t,id:`${e}-filters`,open:g,sheet:be,restored:y,facets:a,values:n.values,total:o.total,note:n.panelNote,onChange:s,onClear:()=>n.onClearFilters?n.onClearFilters():s({}),onShow:k,onPreview:u}):null;return U("div",{className:"block-dimensions-kit-bar"+(d?" block-dimensions-kit-bar--narrow":"")+(M?" block-dimensions-kit-bar--searching":"")+(B.off?" block-dimensions-kit-bar--quiet":""),id:e,"data-region":"block-dimensions-kit-bar",role:"group","aria-label":n.label,ref:c,onKeyDown:h===null?rn:void 0,onPointerOver:B.pointed,children:[l?N(se,{...l,onPreview:u}):null,N("span",{className:"block-dimensions-kit-bar-spacer"}),U("div",{className:"block-dimensions-kit-bar-controls",children:[U("div",{className:"block-dimensions-kit-bar-cluster",children:[N(rt,{assets:t,count:o,words:n.words,narrow:d}),N(Oe,{id:e,assets:t,favourites:r,organise:n.organise,columns:n.columns,view:n.view,downloads:n.downloads??[],downloadsHeld:n.downloadsHeld??!1,inforce:v?ve.length:null,filters:m,onPreview:u,layer:h,setLayer:b,closeLayer:k})]}),p?N("div",{className:"block-dimensions-kit-capsule block-dimensions-kit-search",children:N(oe,{assets:t,id:`${e}-suggestions`,search:p,open:M,narrow:d,onOpen:F,onEscape:L,onClose:nn,onLeave:tn,onReturn:on,onPreview:u,button:pe,input:fe})}):null,be?Zn(ke,c.current?.closest(".modal, dialog")??document.body):ke]}),N(Q,{assets:t,chips:sn,onClearAll:n.onClearAll,aside:n.aside,fallback:()=>pe.current??fe.current??m.current})]})};import{createRoot as ct}from"react-dom/client";import{jsx as pt}from"react/jsx-runtime";var ut="data-block-dimensions-kit-props",dt=({scope:n,favourites:e,organise:t,columns:o,view:s,search:i,extraChips:u,...l},r)=>({...l,onFacets:r.onFacets,onClearAll:r.onClearAll,onClearFilters:r.onClearFilters,onPreview:r.onPreview,onPanel:r.onPanel,scope:n?{...n,onChange:a=>r.onScope?.(a)}:void 0,favourites:e?{...e,onToggle:()=>r.onFavourites?.()}:void 0,organise:t?{group:t.group&&{...t.group,onChange:a=>r.onGroup?.(a)},sort:t.sort&&{...t.sort,onChange:a=>r.onSort?.(a)}}:void 0,columns:o?{...o,onChange:a=>r.onColumns?.(a),onSet:r.onColumnSet,onDefault:()=>r.onDefaultColumns?.(),onResetWidths:r.onResetWidths}:void 0,view:s?{...s,onChange:a=>r.onView?.(a)}:void 0,search:i?{...i,onChange:a=>r.onSearch?.(a),suggestions:i.suggestions?{...i.suggestions,onFilter:a=>r.onSuggestedFilter?.(a),onItem:a=>r.onSuggestedItem?.(a)}:void 0}:void 0,extraChips:u?.map(a=>({...a,onRemove:()=>r.onRemoveChip?.(a.key)}))}),mt=(n,e)=>{let t=JSON.parse(n.getAttribute(ut)??""),o=ct(n),s=()=>o.render(pt(me,{...dt(t,e)}));return s(),{update:i=>{t={...t,...i},s()},unmount:()=>o.unmount()}};export{Q as Chips,z as ChoiceMenu,T as Counter,me as FilterBar,te as FilterPanel,A as IconButton,K as Menu,oe as SearchField,se as Segmented,P as fill,kn as fillCount,W as fillObject,mt as mount,E as num,ae as usePress};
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
 * The menus a button of the bar opens: actions and groups of choices, or independent on/off choices.
 *
 * One item holds the tab stop, the chosen one until the arrows move it; an opened menu takes the focus on it. The
 * arrows go through every item of every section and wrap; an item with nothing to do is reached and does nothing.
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
 * is left out unless it is chosen, and so is a facet with no option to draw.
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
 * The one open layer of a bar: which it is, and what closes it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/useLayer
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
