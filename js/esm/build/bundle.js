import{useEffect as Ue,useId as Ge,useRef as qe,useState as ze}from"react";import{useMemo as je}from"react";import{jsx as _e}from"react/jsx-runtime";var C=({assets:t,name:e,className:n=""})=>{let o=Object.hasOwn(t.icons,e)?t.icons[e]:null,s=je(()=>({__html:o??""}),[o]);return o===null?null:_e("span",{className:`block-dimensions-kit-icon ${n}`.trim(),"aria-hidden":"true",dangerouslySetInnerHTML:s})};import{Fragment as de,jsx as S,jsxs as W}from"react/jsx-runtime";var Je=t=>{let e=Array.from(t.currentTarget.querySelectorAll('[role^="menuitem"]')),n=e.indexOf(document.activeElement),o={ArrowDown:(n+1)%e.length,ArrowUp:(Math.max(n,0)-1+e.length)%e.length,Home:0,End:e.length-1};t.key===" "&&e[n]instanceof HTMLAnchorElement?(t.preventDefault(),e[n].click()):t.key in o&&e.length>0&&(t.preventDefault(),e[o[t.key]].focus())},Qe=({assets:t,item:e,kind:n,stop:o,onFocus:s,onSelect:i})=>{let l=W(de,{children:[n==="menuitemcheckbox"?S("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:S(C,{assets:t,name:"tick"})}):S(C,{assets:t,name:e.icon??""}),S("span",{className:"block-dimensions-kit-menu-label",children:e.label}),e.hint?W(de,{children:[" ",S("span",{className:"block-dimensions-kit-menu-hint"+(e.marked?" block-dimensions-kit-menu-hint--new":""),children:e.hint})]}):null,n==="menuitemradio"?S(C,{assets:t,name:"tick",className:"block-dimensions-kit-tick"}):null]}),r={className:"block-dimensions-kit-menu-item"+(e.destructive?" block-dimensions-kit-menu-item--danger":""),role:n,tabIndex:o?0:-1,onFocus:s,onClick:i};return e.href===void 0?S("button",{type:"button","aria-checked":n==="menuitem"?void 0:!!e.checked,"aria-disabled":e.disabled?!0:void 0,...r,children:l}):S("a",{href:e.href,...r,className:`${r.className} dropdown-item`,children:l})},me=({assets:t,id:e,label:n,open:o,sections:s,onSelect:i})=>{let l=Ge(),r=qe(null),[c,u]=ze(null),d=s.flatMap(m=>m.items),a=d.filter(m=>!m.disabled),b=(d.find(m=>m.key===c)??a.find(m=>m.checked)??a[0]??d[0])?.key;return Ue(()=>{o?r.current?.querySelector('[tabindex="0"]')?.focus():u(null)},[o]),S("div",{className:"block-dimensions-kit-menu",id:e,role:"menu","aria-label":n,hidden:!o,ref:r,onKeyDown:Je,children:s.map((m,g)=>{let p=`${l}-${g}`;return W("div",{className:"block-dimensions-kit-menu-section",role:m.label?"group":"presentation","aria-labelledby":m.label?p:void 0,children:[g>0?S("div",{className:"block-dimensions-kit-menu-sep",role:"separator"}):null,m.label?S("div",{className:"block-dimensions-kit-menu-head",id:p,role:"presentation",children:m.label}):null,m.items.map(k=>S(Qe,{assets:t,item:k,kind:m.kind,stop:k.key===b,onFocus:()=>u(k.key),onSelect:()=>{k.disabled||i(k)}},k.key))]},p)})})},A=({sections:t,onClose:e,...n})=>S(me,{...n,sections:t.filter(o=>o.items.length>0).map(({label:o,choices:s,items:i})=>({label:o,kind:s?"menuitemradio":"menuitem",items:i})),onSelect:o=>{o.onSelect?.(),e()}}),j=({groups:t,actions:e=[],...n})=>S(me,{...n,sections:[...t.map(({label:o,items:s})=>({label:o,kind:"menuitemcheckbox",items:s})),{kind:"menuitem",items:e}].filter(o=>o.items.length>0),onSelect:o=>o.onSelect?.()});import{useRef as tt}from"react";import{useCallback as Xe,useEffect as pe,useRef as Ye}from"react";var Ze=(t,e,n)=>{let o=window.getComputedStyle(t.currentTarget).direction==="rtl";switch(t.key){case"Home":return 0;case"End":return n-1;case"ArrowDown":case(o?"ArrowLeft":"ArrowRight"):return(e+1)%n;case"ArrowUp":case(o?"ArrowRight":"ArrowLeft"):return(Math.max(e,0)-1+n)%n;default:return-1}},I=(t,e)=>{let n=Array.from(t.currentTarget.querySelectorAll('[role="radio"]')),o=n.length===0?-1:Ze(t,n.indexOf(document.activeElement),n.length);o<0||(t.preventDefault(),e(o),n[o].focus())},H=()=>{let t=Ye(null);return pe(()=>{let e=document.activeElement;if(t.current&&(e===null||e===document.body)){let n=t.current();t.current=null,n?.focus()}}),pe(()=>{let e=()=>{t.current=null};return document.addEventListener("pointerdown",e,!0),document.addEventListener("keydown",e,!0),()=>{document.removeEventListener("pointerdown",e,!0),document.removeEventListener("keydown",e,!0)}},[]),Xe(e=>{t.current=e},[])};var L=(t,e)=>(t??"").split("{$a}").join(e),D=(t,e)=>(t??"").replace(/\{\$a->(\w+)\}/g,(n,o)=>Object.hasOwn(e,o)?e[o]:n),et=(t,e,n,o=y(n))=>L(n===1&&t[`${e}_one`]?t[`${e}_one`]:t[e],o);function y(t){try{return new Intl.NumberFormat(document.documentElement.lang||void 0).format(t)}catch{return String(t)}}var x=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase().trim();import{jsx as _,jsxs as fe}from"react/jsx-runtime";var U=({assets:t,chips:e,onClearAll:n,aside:o,fallback:s})=>{let i=tt(null),l=H(),r=c=>{let u=i.current?.querySelectorAll(".block-dimensions-kit-chip")??[];return u[Math.min(c,u.length-1)]??s?.()??null};return fe("div",{className:"block-dimensions-kit-chips","data-region":"block-dimensions-kit-chips",hidden:e.length===0&&!o,ref:i,children:[e.map((c,u)=>fe("button",{type:"button",className:"block-dimensions-kit-chip","aria-label":L(t.strings.removefilter,c.text),onClick:()=>{l(()=>r(u)),c.onRemove()},children:[_("span",{className:"block-dimensions-kit-chip-text",children:c.text}),_(C,{assets:t,name:"remove"})]},c.key)),e.length>1?_("button",{type:"button",className:"block-dimensions-kit-clearall",onClick:()=>{l(()=>r(0)),n()},children:t.strings.clearall}):null,o]})};import{jsx as ge}from"react/jsx-runtime";var R=({value:t,loud:e=!1})=>t===void 0?null:e?ge("span",{className:"block-dimensions-kit-badge","aria-hidden":"true",hidden:t===0,children:y(t)}):ge("small",{className:"block-dimensions-kit-counter",children:y(t)});import{useCallback as Ft,useLayoutEffect as At,useRef as Ve,useState as It}from"react";import{createPortal as Ht}from"react-dom";var G=(t,e)=>t.map((n,o)=>({key:`link-${o}`,label:n.label,icon:n.icon??e,href:n.href})),q=({strings:t},e)=>{let n={auto:t.viewauto,table:t.table,cards:t.cards,list:t.list};return[...e.automatic?[{value:"auto",hint:t.viewautohint}]:[],...e.choices].map(s=>({...s,label:s.label??n[s.value]??s.value,icon:s.icon??s.value}))},be=(t,e)=>{let n=[],o=[];return q(t,e).forEach(s=>(s.separated?o:n).push({key:`view-${s.value}`,label:s.label,icon:s.icon,hint:s.hint,checked:s.value===e.value,onSelect:()=>e.onChange(s.value)})),[{choices:!0,items:n},{choices:!0,items:o},{items:G(e.links??[],"table")}]},ke=({strings:t},e)=>{let n=new Set(e.shown),o=s=>e.onChange(e.catalogue.filter(i=>i.fixed||(i.key===s?!n.has(s):n.has(i.key))).map(i=>i.key));return[{label:t.columnsets,items:(e.sets??[]).map(s=>({key:`set-${s.name}`,label:s.label,checked:s.active,onSelect:()=>{s.active||e.onSet?.(s.name)}}))},{items:e.catalogue.map(s=>({key:`column-${s.key}`,label:s.label,hint:s.hint??(s.fixed&&t.alwaysshown||s.isnew&&t.new||void 0),marked:s.isnew&&!s.hint&&!s.fixed,checked:s.fixed||n.has(s.key),disabled:s.fixed,onSelect:()=>o(s.key)}))}]},ve=({strings:t},e)=>[{key:"default",label:t.defaultcolumns,icon:"columns",disabled:e.isDefault,onSelect:e.onDefault},...e.onResetWidths?[{key:"widths",label:t.resetwidths,icon:"reset",disabled:!e.hasWidths,onSelect:e.onResetWidths}]:[]];import{jsx as z,jsxs as nt}from"react/jsx-runtime";var P=({assets:t,icon:e,label:n,tip:o,chevron:s=!1,badge:i,pressed:l,popup:r,expanded:c,controls:u,onClick:d,onKeyDown:a,ref:b})=>nt("button",{type:"button",className:"block-dimensions-kit-iconbtn","aria-label":n,"data-block-dimensions-kit-tip":o??n,"aria-pressed":l,"aria-haspopup":r,"aria-expanded":c,"aria-controls":u,ref:b,onClick:d,onKeyDown:a,children:[z(C,{assets:t,name:e}),s?z(C,{assets:t,name:"chevron",className:"block-dimensions-kit-chevron"}):null,z(R,{value:i,loud:!0})]});import{jsx as O,jsxs as he}from"react/jsx-runtime";var ye=({id:t,assets:e,favourites:n,columns:o,view:s,downloads:i,inforce:l,filters:r,layer:c,setLayer:u,closeLayer:d})=>{let{strings:a}=e;if(!n&&l===null&&!o&&!s&&i.length===0)return null;let b=(p,k,E)=>{let v=E!==void 0;return he("span",{className:"block-dimensions-kit-anchor",children:[O(P,{assets:e,...k,chevron:v,popup:v?"menu":"dialog",expanded:c===p,controls:`${t}-${p}`,onClick:()=>u(c===p?null:p),onKeyDown:f=>{v&&(f.key==="ArrowDown"||f.key==="ArrowUp")&&(f.preventDefault(),u(p))},ref:p==="filters"?r:void 0}),E]})},m=(p,k)=>({assets:e,id:`${t}-${p}`,label:k,open:c===p}),g=s?q(e,s):[];return he("div",{className:"block-dimensions-kit-capsule",children:[n?O(P,{assets:e,icon:n.pressed?"staron":"star",label:n.count===void 0?a.favourites:L(a.favouritescount,y(n.count)),tip:a.favourites,pressed:n.pressed,onClick:n.onToggle}):null,l===null?null:b("filters",{icon:"filter",label:l>0?L(a.filtersinforce,y(l)):a.filters,badge:l}),o?b("columns",{icon:"columns",label:a.columns},O(j,{...m("columns",a.columns),groups:ke(e,o),actions:ve(e,o)})):null,s?b("view",{icon:(g.find(p=>p.value===s.value)??g[0])?.icon??"list",label:a.view},O(A,{...m("view",a.view),sections:be(e,s),onClose:d})):null,i.length>0?b("download",{icon:"download",label:a.download},O(A,{...m("download",a.download),sections:[{items:G(i,"download")}],onClose:d})):null]})};import{useEffect as ot,useId as st,useRef as we,useState as Ee}from"react";import{Fragment as ct,jsx as h,jsxs as M}from"react/jsx-runtime";var rt=8,J=50,Q=(t,e,n)=>{let o={...t,[e]:n};return n.length===0&&delete o[e],o},Ce=(t,e,n)=>e.includes(n)?e.filter(o=>o!==n):t.kind==="single"?[n]:[...e,n],it=({assets:t,facet:e,shown:n,chosen:o,headid:s,onChoose:i})=>{let{strings:l}=t,[r,c]=Ee(""),[u,d]=Ee(""),a=we(null),b=H(),m=(e.groupings??[]).length>1?e.groupings??[]:[],g=m.find(f=>f.id===u)?.options??null,p=x(r),k=n.filter(f=>o.includes(f.value)),E=n.filter(f=>!o.includes(f.value)&&x(f.label).includes(p)&&(g===null||g.includes(f.value))),v=L(e.find?.label??l.searchoptions,y(e.total??e.options.length));return M(ct,{children:[M("div",{className:"block-dimensions-kit-fpanel-find",children:[h("input",{ref:a,type:"search",className:"form-control form-control-sm",placeholder:v,"aria-label":v,autoComplete:"off",value:r,onChange:f=>c(f.target.value)}),m.length>0?M("select",{className:"form-select form-select-sm","aria-label":l.grouping,value:u,onChange:f=>d(f.target.value),children:[h("option",{value:"",children:l.allgroupings}),m.map(f=>h("option",{value:f.id,children:f.name},f.id))]}):null]}),M("div",{className:"block-dimensions-kit-fpanel-list",role:"group","aria-labelledby":s,children:[[...k,...E.slice(0,J)].map(f=>M("button",{type:"button",className:"block-dimensions-kit-fpanel-row","aria-pressed":o.includes(f.value),onClick:()=>{b(()=>a.current),i(Ce(e,o,f.value))},children:[h("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:h(C,{assets:t,name:"tick"})}),h("span",{className:"block-dimensions-kit-fpanel-label",children:f.label})," ",h(R,{value:f.count})]},f.value)),E.length>J?h("p",{className:"block-dimensions-kit-note",children:L(m.length>0?l.moregrouping:l.more,y(E.length-J))}):null,k.length+E.length===0?h("p",{className:"block-dimensions-kit-note",children:e.find?.nomatch??l.nomatch}):null]})]})},lt=({assets:t,facet:e,shown:n,chosen:o,headid:s,onChoose:i})=>{let l=e.kind==="single",r=l?[{value:"",label:t.strings.any},...n]:n,c=o[0]??"",u=n.some(a=>a.value===c)?c:"",d=a=>{i(l?a===""?[]:[a]:Ce(e,o,a))};return h("div",{className:"block-dimensions-kit-fpanel-opts",role:l?"radiogroup":"group","aria-labelledby":s,onKeyDown:l?a=>I(a,b=>d(r[b].value)):void 0,children:r.map(a=>M("button",{type:"button",className:"block-dimensions-kit-fpanel-opt",onClick:()=>d(a.value),...l?{role:"radio","aria-checked":a.value===c,tabIndex:a.value===u?0:-1}:{"aria-pressed":o.includes(a.value)},children:[h("span",{className:"block-dimensions-kit-fpanel-label",children:a.label})," ",h(R,{value:a.count})]},a.value))})},at=({assets:t,facet:e,chosen:n,onChoose:o})=>{let s=st(),i=e.options.filter(r=>r.count!==0||n.includes(r.value)),l=e.options.length>rt?it:lt;return M("div",{className:"block-dimensions-kit-fpanel-group",children:[h("div",{className:"block-dimensions-kit-fpanel-head",id:s,children:e.label}),h(l,{assets:t,facet:e,shown:i,chosen:n,headid:s,onChoose:o}),e.note?h("p",{className:"block-dimensions-kit-note",children:e.note}):null]})},X=({assets:t,id:e,open:n,sheet:o=!1,facets:s,values:i,total:l,note:r,onChange:c,onClear:u,onShow:d})=>{let{strings:a}=t,b=we(null),m=s.some(g=>g.options.some(p=>p.count!==void 0));return ot(()=>{n&&b.current?.focus()},[n,o]),M("div",{className:"block-dimensions-kit-fpanel"+(o?" block-dimensions-kit-fpanel--sheet":""),id:e,role:"dialog","aria-label":a.filters,tabIndex:-1,hidden:!n,ref:b,children:[M("div",{className:"block-dimensions-kit-fpanel-body",children:[s.map(g=>h(at,{assets:t,facet:g,chosen:i[g.key]??[],onChoose:p=>c(Q(i,g.key,p))},g.key)),r?h("div",{className:"block-dimensions-kit-note",children:r}):null]}),M("div",{className:"block-dimensions-kit-fpanel-foot",children:[h("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:u,children:a.clearfilters}),h("button",{type:"button",className:"btn btn-sm btn-primary",onClick:d,children:l!==null&&m?L(a.showcount,y(l)):a.show})]})]})};import{useEffect as vt,useRef as ht}from"react";import{useEffect as ft,useRef as gt}from"react";var ut=5,dt=8,mt=5,Se=(t,e)=>{let n=t.indexOf(e);if(n<0)return-1;for(;n>=0;){if(n===0||!/[\p{L}\p{N}]/u.test(t.charAt(n-1)))return 0;n=t.indexOf(e,n+1)}return 1},pt=({label:t,group:e=""},n)=>{let o=[Se(x(t),n),Se(x(e),n)];return[o[0]===0,o[1]===0,o[0]===1,o[1]===1].indexOf(!0)},Le=(t,e,n)=>t.map(o=>({suggestion:o,rank:pt(o,e)})).filter(({rank:o})=>o>=0).sort((o,s)=>o.rank-s.rank||(s.suggestion.count??-1)-(o.suggestion.count??-1)).slice(0,n).map(({suggestion:o})=>o),xe=({filters:t,items:e=[]},n,o)=>{let s=x(n),i=t.filter(({count:l})=>l!==0);return s.length<Math.max(o,1)?{filters:i.sort((l,r)=>(r.count??-1)-(l.count??-1)).slice(0,ut),items:[]}:{filters:Le(i,s,dt),items:Le(e,s,mt)}},Ne=(t,e)=>{let n=x(e),o=Array.from(t).flatMap((c,u)=>(x(c)||(c.trim()===""?" ":"")).split("").map(d=>({folded:d,place:u}))),s=n===""?-1:o.map(({folded:c})=>c).join("").indexOf(n);if(s<0)return[t,"",""];let i=Array.from(t),l=o[s].place,r=o[s+n.length-1].place+1;return[i.slice(0,l).join(""),i.slice(l,r).join(""),i.slice(r).join("")]};import{Fragment as Me,jsx as B,jsxs as F}from"react/jsx-runtime";var bt=({id:t,suggestion:e,typed:n,active:o,onChoose:s})=>{let{label:i,group:l,count:r}=e,[c,u,d]=Ne(i,n),a=gt(null);return ft(()=>{o&&a.current?.scrollIntoView?.({block:"nearest"})},[o]),F("div",{className:"block-dimensions-kit-suggest-option",id:t,role:"option","aria-selected":o,ref:a,onClick:s,children:[F("span",{className:"block-dimensions-kit-suggest-label",title:i,children:[c,u===""?null:B("mark",{className:"block-dimensions-kit-suggest-mark",children:u}),d]}),l?F(Me,{children:[" ",B("span",{className:"block-dimensions-kit-suggest-group",children:l})]}):null,r===void 0?null:F(Me,{children:[" ",B("span",{className:"block-dimensions-kit-suggest-count",children:y(r)})]})]})},Re=({assets:t,id:e,label:n,offer:o,itemsLabel:s,typed:i,active:l,onChoose:r})=>{let c=[{name:"filters",head:i===""?t.strings.startfilter:t.strings.filters,from:0,list:o.filters},{name:"items",head:s,from:o.filters.length,list:o.items}].filter(({list:u})=>u.length>0);return B("div",{className:"block-dimensions-kit-suggest",id:e,role:"listbox","aria-label":n,onMouseDown:u=>u.preventDefault(),children:c.map(({name:u,head:d,from:a,list:b})=>F("div",{role:"group","aria-labelledby":`${e}-${u}`,children:[B("div",{className:"block-dimensions-kit-menu-head",id:`${e}-${u}`,role:"presentation",children:d}),b.map((m,g)=>B(bt,{id:`${e}-${a+g}`,suggestion:m,typed:i,active:a+g===l,onChoose:()=>r(a+g)},m.key))]},u))})};import{useEffect as Te,useState as Pe}from"react";var kt={filters:[],items:[]},Be=({value:t,min:e,suggestions:n,onChange:o},s,i)=>{let[l,r]=Pe(!0),[c,u]=Pe(-1),d=n&&s?xe(n,t,e):kt,a=d.filters.length+d.items.length,b=l&&a>0,m=b&&c<a?c:-1;Te(()=>{r(!0),u(-1)},[s]),Te(()=>u(-1),[t]);let g=p=>{let k=d.filters[p],E=d.items[p-d.filters.length];u(-1),k?(t!==""&&o(""),n?.onFilter(k.key)):E&&(i(),n?.onItem?.(E.key))};return{offer:d,listed:b,active:m,typed:x(t).length<Math.max(e,1)?"":t,show:()=>r(!0),hide:()=>{r(!1),u(-1)},choose:g,keys:p=>{a!==0&&(p.key==="ArrowDown"?(p.preventDefault(),r(!0),u(b?(m+1)%a:0)):p.key==="ArrowUp"&&b?(p.preventDefault(),u(Math.max(m-1,-1))):(p.key==="Enter"||p.key===" ")&&m>=0&&(p.preventDefault(),g(m)))}}};import{Fragment as yt,jsx as T,jsxs as Oe}from"react/jsx-runtime";var Y=({assets:t,id:e,search:n,open:o,narrow:s=!1,onOpen:i,onEscape:l,onClose:r,onLeave:c,button:u,input:d})=>{let a=ht(o),{offer:b,listed:m,active:g,typed:p,show:k,hide:E,choose:v,keys:f}=Be(n,o,r);if(vt(()=>{o&&!a.current&&d.current?.focus(),a.current=o},[o,d]),!o)return T(P,{assets:t,icon:"search",label:n.placeholder,onClick:i,ref:u});let $=n.suggestions?{role:"combobox ","aria-autocomplete":"list","aria-expanded":m,"aria-controls":e,"aria-activedescendant":g>=0?`${e}-${g}`:void 0}:{},V=Oe("span",{className:"block-dimensions-kit-search-field",onBlur:w=>{w.currentTarget.contains(w.relatedTarget)||(E(),c(w.relatedTarget))},children:[n.busy&&n.value.trim().length>=n.min?T("span",{className:"block-dimensions-kit-spin","aria-hidden":"true"}):T(C,{assets:t,name:"search"}),T("input",{ref:d,type:"search",className:"block-dimensions-kit-search-input","aria-label":n.placeholder,placeholder:s&&n.short?n.short:n.placeholder,autoComplete:"off",...$,value:n.value,onClick:k,onChange:w=>{k(),n.onChange(w.target.value)},onKeyDown:w=>{f(w),w.key==="Escape"&&(w.preventDefault(),l())}}),n.value!==""?T("button",{type:"button",className:"block-dimensions-kit-eraser","aria-label":t.strings.cleartext,"data-block-dimensions-kit-tip":t.strings.cleartext,onMouseDown:w=>w.preventDefault(),onClick:()=>{n.onChange(""),k(),d.current?.focus()},children:T(C,{assets:t,name:"eraser"})}):null]});return Oe(yt,{children:[V,m?T(Re,{assets:t,id:e,label:n.placeholder,offer:b,itemsLabel:n.suggestions?.itemsLabel,typed:p,active:g,onChoose:v}):null]})};import{useCallback as Et,useEffect as wt,useLayoutEffect as Ct,useRef as St,useState as Lt}from"react";import{jsx as Z,jsxs as Fe}from"react/jsx-runtime";var xt=t=>{let e=t?.querySelector('[aria-checked="true"]');if(!t||!e||e.offsetWidth===0)return null;let n=window.getComputedStyle(t).direction==="rtl"?e.offsetLeft+e.offsetWidth-t.clientWidth:e.offsetLeft;return{width:e.offsetWidth,height:e.offsetHeight,transform:`translate(${n}px, ${e.offsetTop}px)`}},ee=({label:t,value:e,cells:n,onChange:o})=>{let s=St(null),[i,l]=Lt(null),r=n.filter(d=>d.count!==0||d.value===e),c=r.some(d=>d.value===e)?e:r[0]?.value,u=Et(()=>{let d=xt(s.current);l(a=>JSON.stringify(a)===JSON.stringify(d)?a:d)},[]);return Ct(u),wt(()=>{if(!s.current||typeof ResizeObserver>"u")return;let d=new ResizeObserver(u);return d.observe(s.current),()=>d.disconnect()},[u]),Fe("div",{className:"block-dimensions-kit-root block-dimensions-kit-seg"+(i?" block-dimensions-kit-seg--thumb":""),role:"radiogroup","aria-label":t,ref:s,onKeyDown:d=>I(d,a=>o(r[a].value)),children:[i?Z("span",{className:"block-dimensions-kit-seg-thumb","aria-hidden":"true",style:i}):null,r.map(d=>Fe("button",{type:"button",className:"block-dimensions-kit-seg-cell",role:"radio","aria-checked":d.value===e,tabIndex:d.value===c?0:-1,onClick:()=>o(d.value),children:[Z("span",{children:d.label})," ",Z(R,{value:d.count})]},d.value))]})};import{useCallback as Ae,useEffect as Nt,useState as Mt}from"react";var Ie=(t,e)=>{let[n,o]=Mt(null),s=n===null?null:`${t}-${n}`,i=Ae(()=>s===null?null:e.current?.querySelector(`[aria-controls="${CSS.escape(s)}"]`)??null,[s,e]),l=Ae(()=>{i()?.focus(),o(null)},[i]);return Nt(()=>{if(s===null)return;let r=u=>{let d=u.target;!document.getElementById(s)?.contains(d)&&!i()?.contains(d)&&o(null)},c=u=>{u.key==="Escape"&&!u.defaultPrevented&&(u.preventDefault(),l())};return document.addEventListener("pointerdown",r,!0),document.addEventListener("focusin",r,!0),document.addEventListener("keydown",c),()=>{document.removeEventListener("pointerdown",r,!0),document.removeEventListener("focusin",r,!0),document.removeEventListener("keydown",c)}},[s,i,l]),{layer:n,setLayer:o,closeLayer:l}};import{useCallback as Ke,useEffect as oe,useRef as se,useState as Pt}from"react";import{useCallback as De,useEffect as Rt,useRef as te}from"react";var He=t=>{let e=window.M?.util;e?.js_pending(t);let n=!0;return()=>{n&&(n=!1,e?.js_complete(t))}};var Tt=400,ne=t=>{let e=te(!1),n=te(null),o=te(null),s=De(()=>{n.current=null,o.current?.(),o.current=null},[]),i=De(l=>{if(!e.current){l();return}n.current=l,o.current??=He(t)},[t]);return Rt(()=>{let l=0,r=()=>{window.clearTimeout(l),e.current=!1,n.current?.(),s()},c=()=>{window.clearTimeout(l),e.current=!0},u=()=>{window.clearTimeout(l),l=window.setTimeout(r,Tt)},d=a=>{a.key==="Tab"&&r()};return document.addEventListener("pointerdown",c,!0),document.addEventListener("pointerup",u,!0),document.addEventListener("click",r,!0),document.addEventListener("contextmenu",r,!0),document.addEventListener("pointercancel",r,!0),document.addEventListener("keydown",d,!0),()=>{document.removeEventListener("pointerdown",c,!0),document.removeEventListener("pointerup",u,!0),document.removeEventListener("click",r,!0),document.removeEventListener("contextmenu",r,!0),document.removeEventListener("pointercancel",r,!0),document.removeEventListener("keydown",d,!0),window.clearTimeout(l),e.current=!1,s()}},[s]),{afterPress:i,forget:s}};var Bt=t=>{let e=t?.getBoundingClientRect();return e!==void 0&&e.width>0&&e.bottom>0&&e.top<window.innerHeight},Ot=()=>{let t=document.activeElement;return t instanceof HTMLElement&&(t.isContentEditable||t.matches("input, textarea, select"))},$e=(t,e,n)=>{let o=se(null),s=se(null),i=se(!1),[l,r]=Pt(!1),{afterPress:c,forget:u}=ne("block-dimensions-kit-fold"),d=e!==void 0,a=d&&l,b=Ke(()=>c(()=>r(!1)),[c]),m=Ke(()=>{u(),n(),r(!0),s.current?.focus()},[u,n]),g=()=>{u(),i.current=!0,r(!1)},p=()=>{u(),r(!1)};return oe(()=>{i.current&&(i.current=!1,o.current?.focus())},[l]),oe(()=>{if(!d)return;let v=f=>{f.key!=="/"||f.ctrlKey||f.metaKey||f.altKey||f.defaultPrevented||Ot()||!Bt(t.current)||(f.preventDefault(),m())};return document.addEventListener("keydown",v),()=>document.removeEventListener("keydown",v)},[d,m,t]),oe(()=>{if(!a)return;let v=f=>{t.current?.contains(f.target)||b()};return document.addEventListener("pointerdown",v,!0),()=>document.removeEventListener("pointerdown",v,!0)},[a,b,t]),{searching:a,openSearch:m,closeSearch:g,dropSearch:p,leaveSearch:v=>{(e===""||v!==null&&!t.current?.contains(v))&&b()},escape:v=>{v.key==="Escape"&&!v.defaultPrevented&&a&&(v.preventDefault(),g())},button:o,input:s}};import{Fragment as _t,jsx as N,jsxs as K}from"react/jsx-runtime";var Dt=576,Kt=(t,e)=>{let[n,o]=It(!1);return At(()=>{let s=t.current;if(e!==void 0||!s)return;let i=()=>{let r=s.getBoundingClientRect().width;r>0&&o(r<Dt)};if(i(),typeof ResizeObserver>"u")return;let l=new ResizeObserver(i);return l.observe(s),()=>l.disconnect()},[t,e]),e??n},$t=({assets:t,count:e,words:n,narrow:o})=>{let{total:s,text:i,spoken:l}=e,r=s===1&&n.thingsOne?n.thingsOne:n.things,c=i??(s===null?"":D(t.strings.count,{count:y(s),things:r})),u=o&&i===void 0&&s!==null?y(s):c,d=l??c;return N("span",{className:"block-dimensions-kit-bar-count","data-region":"block-dimensions-kit-total","aria-live":"polite",children:u===d?u:K(_t,{children:[N("span",{"aria-hidden":"true",children:u}),N("span",{className:"visually-hidden",children:d})]})})},Vt=({assets:t,facets:e=[],values:n,onFacets:o,extraChips:s=[]})=>[...e.flatMap(i=>(n[i.key]??[]).map(l=>({key:JSON.stringify([i.key,l]),text:D(t.strings.facetchip,{facet:i.label,value:i.options.find(r=>r.value===l)?.label??l}),onRemove:()=>o(Q(n,i.key,n[i.key].filter(r=>r!==l)))}))),...s.map(i=>({...i,key:`extra-${i.key}`}))],Wt=({assets:t,favourites:e})=>e?.pressed?[{key:"favourites",text:t.strings.favourites,onRemove:e.onToggle}]:[],jt=({assets:t,search:e})=>{let n=e?.value.trim()??"";return e&&n!==""&&n.length>=e.min?[{key:"search",text:L(t.strings.searchchip,n),onRemove:()=>e.onChange("")}]:[]},re=t=>{let{id:e,assets:n,count:o,onFacets:s,scope:i,favourites:l,facets:r=[],search:c}=t,u=Ve(null),d=Ve(null),a=Kt(u,t.narrow),b=Ie(e,u),{layer:m,setLayer:g,closeLayer:p}=b,{searching:k,openSearch:E,closeSearch:v,dropSearch:f,leaveSearch:$,escape:V,button:w,input:ie}=$e(u,c?.value,Ft(()=>g(null),[g])),le=Vt(t),We=[...Wt(t),...le,...k?[]:jt(t)],ae=r.length>0||!!t.panelNote,ce=a&&m==="filters",ue=ae?N(X,{assets:n,id:`${e}-filters`,open:m==="filters",sheet:ce,facets:r,values:t.values,total:o.total,note:t.panelNote,onChange:s,onClear:()=>t.onClearFilters?t.onClearFilters():s({}),onShow:p}):null;return K("div",{className:"block-dimensions-kit-bar"+(a?" block-dimensions-kit-bar--narrow":"")+(k?" block-dimensions-kit-bar--searching":""),id:e,"data-region":"block-dimensions-kit-bar",role:"group","aria-label":t.label,ref:u,onKeyDown:m===null?V:void 0,children:[i?N(ee,{...i}):null,N("span",{className:"block-dimensions-kit-bar-spacer"}),K("div",{className:"block-dimensions-kit-bar-controls",children:[K("div",{className:"block-dimensions-kit-bar-cluster",children:[N($t,{assets:n,count:o,words:t.words,narrow:a}),N(ye,{id:e,assets:n,favourites:l,columns:t.columns,view:t.view,downloads:t.downloads??[],inforce:ae?le.length:null,filters:d,...b})]}),c?N("div",{className:"block-dimensions-kit-capsule block-dimensions-kit-search",children:N(Y,{assets:n,id:`${e}-suggestions`,search:c,open:k,narrow:a,onOpen:E,onEscape:v,onClose:f,onLeave:$,button:w,input:ie})}):null,ce?Ht(ue,u.current?.closest(".modal, dialog")??document.body):ue]}),N(U,{assets:n,chips:We,onClearAll:t.onClearAll,aside:t.aside,fallback:()=>w.current??ie.current??d.current})]})};import{createRoot as Ut}from"react-dom/client";import{jsx as Jt}from"react/jsx-runtime";var Gt="data-block-dimensions-kit-props",qt=({scope:t,favourites:e,columns:n,view:o,search:s,extraChips:i,...l},r)=>({...l,onFacets:r.onFacets,onClearAll:r.onClearAll,onClearFilters:r.onClearFilters,scope:t?{...t,onChange:c=>r.onScope?.(c)}:void 0,favourites:e?{...e,onToggle:()=>r.onFavourites?.()}:void 0,columns:n?{...n,onChange:c=>r.onColumns?.(c),onSet:r.onColumnSet,onDefault:()=>r.onDefaultColumns?.(),onResetWidths:r.onResetWidths}:void 0,view:o?{...o,onChange:c=>r.onView?.(c)}:void 0,search:s?{...s,onChange:c=>r.onSearch?.(c),suggestions:s.suggestions?{...s.suggestions,onFilter:c=>r.onSuggestedFilter?.(c),onItem:c=>r.onSuggestedItem?.(c)}:void 0}:void 0,extraChips:i?.map(c=>({...c,onRemove:()=>r.onRemoveChip?.(c.key)}))}),zt=(t,e)=>{let n=JSON.parse(t.getAttribute(Gt)??""),o=Ut(t),s=()=>o.render(Jt(re,{...qt(n,e)}));return s(),{update:i=>{n={...n,...i},s()},unmount:()=>o.unmount()}};export{U as Chips,j as ChoiceMenu,R as Counter,re as FilterBar,X as FilterPanel,P as IconButton,A as Menu,Y as SearchField,ee as Segmented,L as fill,et as fillCount,D as fillObject,zt as mount,y as num,ne as usePress};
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
 * What the bar's three menus hold, from the props a surface gives: Columns, View and Download.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/barMenus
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
 * The bar's capsule of icon buttons: the favourites star, Filters, then Columns, View and Download, each menu under its own button.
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
 * is left out unless it is chosen.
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
 * The filter bar: the scope, the count, a capsule of icon buttons, the search in place, and the chips in force.
 *
 * One layer is open at a time. A layer closes on Escape, which gives the focus back to its button, and on a press or
 * a focus anywhere but in it and on its button. Several bars may share a page, drawn by this module or by another
 * copy of it, so they agree through the document alone: `/` belongs to the first bar on screen that takes it.
 *
 * At the narrow step (a container under 576 px) the scope goes to a line of its own, the menus hang from the
 * controls' end, the panel is a sheet and the open search takes the line.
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
