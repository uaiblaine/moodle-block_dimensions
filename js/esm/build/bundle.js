import{useEffect as qe,useId as ze,useRef as Je,useState as Qe}from"react";import{useMemo as _e}from"react";import{jsx as Ue}from"react/jsx-runtime";var S=({assets:t,name:e,className:n=""})=>{let o=Object.hasOwn(t.icons,e)?t.icons[e]:null,s=_e(()=>({__html:o??""}),[o]);return o===null?null:Ue("span",{className:`block-dimensions-kit-icon ${n}`.trim(),"aria-hidden":"true",dangerouslySetInnerHTML:s})};import{Fragment as me,jsx as E,jsxs as W}from"react/jsx-runtime";var Xe=t=>{let e=Array.from(t.currentTarget.querySelectorAll('[role^="menuitem"]')),n=e.indexOf(document.activeElement),o={ArrowDown:(n+1)%e.length,ArrowUp:(Math.max(n,0)-1+e.length)%e.length,Home:0,End:e.length-1};t.key===" "&&e[n]instanceof HTMLAnchorElement?(t.preventDefault(),e[n].click()):t.key in o&&e.length>0&&(t.preventDefault(),e[o[t.key]].focus())},Ye=({assets:t,item:e,kind:n,stop:o,reason:s,onFocus:i,onSelect:u})=>{let a=W(me,{children:[n==="menuitemcheckbox"?E("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:E(S,{assets:t,name:"tick"})}):E(S,{assets:t,name:e.icon??""}),E("span",{className:"block-dimensions-kit-menu-label",children:e.label}),e.hint?W(me,{children:[" ",E("span",{className:"block-dimensions-kit-menu-hint"+(e.marked?" block-dimensions-kit-menu-hint--new":""),children:e.hint})]}):null,n==="menuitemradio"?E(S,{assets:t,name:"tick",className:"block-dimensions-kit-tick"}):null]}),r={className:"block-dimensions-kit-menu-item"+(e.destructive?" block-dimensions-kit-menu-item--danger":""),role:n,tabIndex:o?0:-1,onFocus:i,onClick:u};return e.href===void 0?E("button",{type:"button","aria-checked":n==="menuitem"?void 0:!!e.checked,"aria-disabled":e.disabled?!0:void 0,"aria-describedby":s,...r,children:a}):E("a",{href:e.href,...r,className:`${r.className} dropdown-item`,children:a})},pe=({assets:t,id:e,label:n,open:o,sections:s,onSelect:i})=>{let u=ze(),a=Je(null),[r,l]=Qe(null),c=s.flatMap(m=>m.items),d=c.filter(m=>!m.disabled),g=(c.find(m=>m.key===r)??d.find(m=>m.checked)??d[0]??c[0])?.key;return qe(()=>{o?a.current?.querySelector('[tabindex="0"]')?.focus():l(null)},[o]),E("div",{className:"block-dimensions-kit-menu",id:e,role:"menu","aria-label":n,hidden:!o,ref:a,onKeyDown:Xe,children:s.map((m,b)=>{let f=`${u}-${b}`,v=`${f}-note`;return W("div",{className:"block-dimensions-kit-menu-section",role:m.label?"group":"presentation","aria-labelledby":m.label?f:void 0,children:[b>0?E("div",{className:"block-dimensions-kit-menu-sep",role:"separator"}):null,m.label?E("div",{className:"block-dimensions-kit-menu-head",id:f,role:"presentation",children:m.label}):null,m.items.map(k=>E(Ye,{assets:t,item:k,kind:m.kind,stop:k.key===g,reason:m.note&&k.disabled&&!k.checked?v:void 0,onFocus:()=>l(k.key),onSelect:()=>{k.disabled||i(k)}},k.key)),m.note?E("div",{className:"block-dimensions-kit-menu-note",id:v,role:"presentation",children:m.note}):null]},f)})})},I=({sections:t,onClose:e,...n})=>E(pe,{...n,sections:t.filter(o=>o.items.length>0).map(({label:o,choices:s,items:i})=>({label:o,kind:s?"menuitemradio":"menuitem",items:i})),onSelect:o=>{o.onSelect?.(),e()}}),j=({groups:t,actions:e=[],...n})=>E(pe,{...n,sections:[...t.map(o=>({...o,kind:"menuitemcheckbox"})),{kind:"menuitem",items:e}].filter(o=>o.items.length>0),onSelect:o=>o.onSelect?.()});import{useRef as ot}from"react";import{useCallback as Ze,useEffect as fe,useRef as et}from"react";var tt=(t,e,n)=>{let o=window.getComputedStyle(t.currentTarget).direction==="rtl";switch(t.key){case"Home":return 0;case"End":return n-1;case"ArrowDown":case(o?"ArrowLeft":"ArrowRight"):return(e+1)%n;case"ArrowUp":case(o?"ArrowRight":"ArrowLeft"):return(Math.max(e,0)-1+n)%n;default:return-1}},K=(t,e)=>{let n=Array.from(t.currentTarget.querySelectorAll('[role="radio"]')),o=n.length===0?-1:tt(t,n.indexOf(document.activeElement),n.length);o<0||(t.preventDefault(),e(o),n[o].focus())},$=()=>{let t=et(null);return fe(()=>{let e=document.activeElement;if(t.current&&(e===null||e===document.body)){let n=t.current();t.current=null,n?.focus()}}),fe(()=>{let e=()=>{t.current=null};return document.addEventListener("pointerdown",e,!0),document.addEventListener("keydown",e,!0),()=>{document.removeEventListener("pointerdown",e,!0),document.removeEventListener("keydown",e,!0)}},[]),Ze(e=>{t.current=e},[])};var L=(t,e)=>(t??"").split("{$a}").join(e),G=(t,e)=>(t??"").replace(/\{\$a->(\w+)\}/g,(n,o)=>Object.hasOwn(e,o)?e[o]:n),nt=(t,e,n,o=w(n))=>L(n===1&&t[`${e}_one`]?t[`${e}_one`]:t[e],o);function w(t){try{return new Intl.NumberFormat(document.documentElement.lang||void 0).format(t)}catch{return String(t)}}var x=t=>t.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase().trim();import{jsx as _,jsxs as ge}from"react/jsx-runtime";var U=({assets:t,chips:e,onClearAll:n,aside:o,fallback:s})=>{let i=ot(null),u=$(),a=r=>{let l=i.current?.querySelectorAll(".block-dimensions-kit-chip")??[];return l[Math.min(r,l.length-1)]??s?.()??null};return ge("div",{className:"block-dimensions-kit-chips","data-region":"block-dimensions-kit-chips",hidden:e.length===0&&!o,ref:i,children:[e.map((r,l)=>ge("button",{type:"button",className:"block-dimensions-kit-chip","aria-label":L(t.strings.removefilter,r.text),onClick:()=>{u(()=>a(l)),r.onRemove()},children:[_("span",{className:"block-dimensions-kit-chip-text",children:r.text}),_(S,{assets:t,name:"remove"})]},r.key)),e.length>1?_("button",{type:"button",className:"block-dimensions-kit-clearall",onClick:()=>{u(()=>a(0)),n()},children:t.strings.clearall}):null,o]})};import{jsx as be}from"react/jsx-runtime";var R=({value:t,loud:e=!1})=>t===void 0?null:e?be("span",{className:"block-dimensions-kit-badge","aria-hidden":"true",hidden:t===0,children:w(t)}):be("small",{className:"block-dimensions-kit-counter",children:w(t)});import{useCallback as Ht,useLayoutEffect as It,useRef as We,useState as Dt}from"react";import{createPortal as Kt}from"react-dom";var q=(t,e)=>t.map((n,o)=>({key:`link-${o}`,label:n.label,icon:n.icon??e,href:n.href})),he=({strings:t},e)=>{let n=(o,s)=>({label:o,choices:!0,items:(s?.choices??[]).map(i=>({key:`${o}-${i.value}`,label:i.label,icon:i.icon,checked:i.value===s?.value,onSelect:()=>s?.onChange(i.value)}))});return[n(t.groupby,e.group),n(t.sortby,e.sort)]},z=({strings:t},e)=>{let n={auto:t.viewauto,table:t.table,cards:t.cards,list:t.list};return[...e.automatic?[{value:"auto",hint:t.viewautohint}]:[],...e.choices].map(s=>({...s,label:s.label??n[s.value]??s.value,icon:s.icon??s.value}))},ke=(t,e)=>{let n=[],o=[];return z(t,e).forEach(s=>(s.separated?o:n).push({key:`view-${s.value}`,label:s.label,icon:s.icon,hint:s.hint,checked:s.value===e.value,onSelect:()=>e.onChange(s.value)})),[{choices:!0,items:n},{choices:!0,items:o},{items:q(e.links??[],"table")}]},ve=({strings:t},e)=>{let{limit:n}=e,o=new Set(e.shown),s=e.catalogue.filter(r=>!r.fixed&&o.has(r.key)).length,i=n!==void 0&&s>=n.most,u=s<=(n?.least??0),a=r=>e.onChange(e.catalogue.filter(l=>l.fixed||(l.key===r?!o.has(r):o.has(l.key))).map(l=>l.key));return[{label:t.columnsets,items:(e.sets??[]).map(r=>({key:`set-${r.name}`,label:r.label,checked:r.active,onSelect:()=>{r.active||e.onSet?.(r.name)}}))},{note:i?n.note:void 0,items:e.catalogue.map(r=>({key:`column-${r.key}`,label:r.label,hint:r.hint??(r.fixed&&t.alwaysshown||r.isnew&&t.new||void 0),marked:r.isnew&&!r.hint&&!r.fixed,checked:r.fixed||o.has(r.key),disabled:r.fixed||(o.has(r.key)?u:i),onSelect:()=>a(r.key)}))}]},ye=({strings:t},e)=>[{key:"default",label:t.defaultcolumns,icon:"columns",disabled:e.isDefault,onSelect:e.onDefault},...e.onResetWidths?[{key:"widths",label:t.resetwidths,icon:"reset",disabled:!e.hasWidths,onSelect:e.onResetWidths}]:[]];import{jsx as J,jsxs as st}from"react/jsx-runtime";var F=({assets:t,icon:e,label:n,tip:o,chevron:s=!1,badge:i,pressed:u,popup:a,expanded:r,controls:l,held:c=!1,onClick:d,onKeyDown:g,ref:m})=>st("button",{type:"button",className:"block-dimensions-kit-iconbtn","aria-label":n,"data-block-dimensions-kit-tip":o??n,"aria-pressed":u,"aria-haspopup":a,"aria-expanded":r,"aria-controls":l,"aria-disabled":c||void 0,ref:m,onClick:c?void 0:d,onKeyDown:c?void 0:g,children:[J(S,{assets:t,name:e}),s?J(S,{assets:t,name:"chevron",className:"block-dimensions-kit-chevron"}):null,J(R,{value:i,loud:!0})]});import{jsx as A,jsxs as we}from"react/jsx-runtime";var Ee=({id:t,assets:e,favourites:n,organise:o,columns:s,view:i,downloads:u,downloadsHeld:a,inforce:r,filters:l,layer:c,setLayer:d,closeLayer:g})=>{let{strings:m}=e,b=u.length>0||a;if(r===null&&!b&&![n,o,s,i].some(Boolean))return null;let f=(h,p,P)=>{let O=P!==void 0;return we("span",{className:"block-dimensions-kit-anchor",children:[A(F,{assets:e,...p,chevron:O,popup:O?"menu":"dialog",expanded:c===h&&!p.held,controls:`${t}-${h}`,onClick:()=>d(c===h?null:h),onKeyDown:T=>{O&&(T.key==="ArrowDown"||T.key==="ArrowUp")&&(T.preventDefault(),d(h))},ref:h==="filters"?l:void 0}),P]})},v=(h,p)=>({assets:e,id:`${t}-${h}`,label:p,open:c===h}),k=i?z(e,i):[];return we("div",{className:"block-dimensions-kit-capsule",children:[n?A(F,{assets:e,icon:n.pressed?"staron":"star",label:n.count===void 0?m.favourites:L(m.favouritescount,w(n.count)),tip:m.favourites,pressed:n.pressed,onClick:n.onToggle}):null,r===null?null:f("filters",{icon:"filter",label:r>0?L(m.filtersinforce,w(r)):m.filters,badge:r}),o?f("organise",{icon:"organise",label:m.organise},A(I,{...v("organise",m.organise),sections:he(e,o),onClose:g})):null,s?f("columns",{icon:"columns",label:m.columns},A(j,{...v("columns",m.columns),groups:ve(e,s),actions:ye(e,s)})):null,i?f("view",{icon:(k.find(h=>h.value===i.value)??k[0])?.icon??"list",label:m.view},A(I,{...v("view",m.view),sections:ke(e,i),onClose:g})):null,b?f("download",{icon:"download",label:m.download,held:a},A(I,{...v("download",m.download),open:c==="download"&&!a,sections:[{items:q(u,"download")}],onClose:g})):null]})};import{useEffect as rt,useId as it,useRef as Se,useState as Ce}from"react";import{Fragment as dt,jsx as y,jsxs as M}from"react/jsx-runtime";var lt=8,Q=50,X=(t,e,n)=>{let o={...t,[e]:n};return n.length===0&&delete o[e],o},Le=(t,e,n)=>e.includes(n)?e.filter(o=>o!==n):t.kind==="single"?[n]:[...e,n],at=({assets:t,facet:e,shown:n,chosen:o,headid:s,onChoose:i})=>{let{strings:u}=t,[a,r]=Ce(""),[l,c]=Ce(""),d=Se(null),g=$(),m=(e.groupings??[]).length>1?e.groupings??[]:[],b=m.find(p=>p.id===l)?.options??null,f=x(a),v=n.filter(p=>o.includes(p.value)),k=n.filter(p=>!o.includes(p.value)&&x(p.label).includes(f)&&(b===null||b.includes(p.value))),h=L(e.find?.label??u.searchoptions,w(e.total??e.options.length));return M(dt,{children:[M("div",{className:"block-dimensions-kit-fpanel-find",children:[y("input",{ref:d,type:"search",className:"form-control form-control-sm",placeholder:h,"aria-label":h,autoComplete:"off",value:a,onChange:p=>r(p.target.value)}),m.length>0?M("select",{className:"form-select form-select-sm","aria-label":u.grouping,value:l,onChange:p=>c(p.target.value),children:[y("option",{value:"",children:u.allgroupings}),m.map(p=>y("option",{value:p.id,children:p.name},p.id))]}):null]}),M("div",{className:"block-dimensions-kit-fpanel-list",role:"group","aria-labelledby":s,children:[[...v,...k.slice(0,Q)].map(p=>M("button",{type:"button",className:"block-dimensions-kit-fpanel-row","aria-pressed":o.includes(p.value),onClick:()=>{g(()=>d.current),i(Le(e,o,p.value))},children:[y("span",{className:"block-dimensions-kit-box","aria-hidden":"true",children:y(S,{assets:t,name:"tick"})}),y("span",{className:"block-dimensions-kit-fpanel-label",children:p.label})," ",y(R,{value:p.count})]},p.value)),k.length>Q?y("p",{className:"block-dimensions-kit-note",children:L(m.length>0?u.moregrouping:u.more,w(k.length-Q))}):null,v.length+k.length===0?y("p",{className:"block-dimensions-kit-note",children:e.find?.nomatch??u.nomatch}):null]})]})},ut=({assets:t,facet:e,shown:n,chosen:o,headid:s,onChoose:i})=>{let u=e.kind==="single",a=u?[{value:"",label:t.strings.any},...n]:n,r=o[0]??"",l=n.some(d=>d.value===r)?r:"",c=d=>{i(u?d===""?[]:[d]:Le(e,o,d))};return y("div",{className:"block-dimensions-kit-fpanel-opts",role:u?"radiogroup":"group","aria-labelledby":s,onKeyDown:u?d=>K(d,g=>c(a[g].value)):void 0,children:a.map(d=>M("button",{type:"button",className:"block-dimensions-kit-fpanel-opt",onClick:()=>c(d.value),...u?{role:"radio","aria-checked":d.value===r,tabIndex:d.value===l?0:-1}:{"aria-pressed":o.includes(d.value)},children:[y("span",{className:"block-dimensions-kit-fpanel-label",children:d.label})," ",y(R,{value:d.count})]},d.value))})},ct=({assets:t,facet:e,chosen:n,onChoose:o})=>{let s=it(),i=e.options.filter(a=>a.count!==0||n.includes(a.value)),u=e.options.length>lt?at:ut;return M("div",{className:"block-dimensions-kit-fpanel-group",children:[y("div",{className:"block-dimensions-kit-fpanel-head",id:s,children:e.label}),y(u,{assets:t,facet:e,shown:i,chosen:n,headid:s,onChoose:o}),e.note?y("p",{className:"block-dimensions-kit-note",children:e.note}):null]})},Y=({assets:t,id:e,open:n,sheet:o=!1,facets:s,values:i,total:u,note:a,onChange:r,onClear:l,onShow:c})=>{let{strings:d}=t,g=Se(null),m=s.some(b=>b.options.some(f=>f.count!==void 0));return rt(()=>{n&&g.current?.focus()},[n,o]),M("div",{className:"block-dimensions-kit-fpanel"+(o?" block-dimensions-kit-fpanel--sheet":""),id:e,role:"dialog","aria-label":d.filters,tabIndex:-1,hidden:!n,ref:g,children:[M("div",{className:"block-dimensions-kit-fpanel-body",children:[s.map(b=>y(ct,{assets:t,facet:b,chosen:i[b.key]??[],onChoose:f=>r(X(i,b.key,f))},b.key)),a?y("div",{className:"block-dimensions-kit-note",children:a}):null]}),M("div",{className:"block-dimensions-kit-fpanel-foot",children:[y("button",{type:"button",className:"btn btn-sm btn-outline-secondary",onClick:l,children:d.clearfilters}),y("button",{type:"button",className:"btn btn-sm btn-primary",onClick:c,children:u!==null&&m?L(d.showcount,w(u)):d.show})]})]})};import{useEffect as yt,useRef as wt}from"react";import{useEffect as bt,useRef as ht}from"react";var mt=5,pt=8,ft=5,xe=(t,e)=>{let n=t.indexOf(e);if(n<0)return-1;for(;n>=0;){if(n===0||!/[\p{L}\p{N}]/u.test(t.charAt(n-1)))return 0;n=t.indexOf(e,n+1)}return 1},gt=({label:t,group:e=""},n)=>{let o=[xe(x(t),n),xe(x(e),n)];return[o[0]===0,o[1]===0,o[0]===1,o[1]===1].indexOf(!0)},Ne=(t,e,n)=>t.map(o=>({suggestion:o,rank:gt(o,e)})).filter(({rank:o})=>o>=0).sort((o,s)=>o.rank-s.rank||(s.suggestion.count??-1)-(o.suggestion.count??-1)).slice(0,n).map(({suggestion:o})=>o),Me=({filters:t,items:e=[]},n,o)=>{let s=x(n),i=t.filter(({count:u})=>u!==0);return s.length<Math.max(o,1)?{filters:i.sort((u,a)=>(a.count??-1)-(u.count??-1)).slice(0,mt),items:[]}:{filters:Ne(i,s,pt),items:Ne(e,s,ft)}},Re=(t,e)=>{let n=x(e),o=Array.from(t).flatMap((r,l)=>(x(r)||(r.trim()===""?" ":"")).split("").map(c=>({folded:c,place:l}))),s=n===""?-1:o.map(({folded:r})=>r).join("").indexOf(n);if(s<0)return[t,"",""];let i=Array.from(t),u=o[s].place,a=o[s+n.length-1].place+1;return[i.slice(0,u).join(""),i.slice(u,a).join(""),i.slice(a).join("")]};import{Fragment as Oe,jsx as H,jsxs as D}from"react/jsx-runtime";var kt=({id:t,suggestion:e,typed:n,active:o,onChoose:s})=>{let{label:i,group:u,count:a}=e,[r,l,c]=Re(i,n),d=ht(null);return bt(()=>{o&&d.current?.scrollIntoView?.({block:"nearest"})},[o]),D("div",{className:"block-dimensions-kit-suggest-option",id:t,role:"option","aria-selected":o,ref:d,onClick:s,children:[D("span",{className:"block-dimensions-kit-suggest-label",title:i,children:[r,l===""?null:H("mark",{className:"block-dimensions-kit-suggest-mark",children:l}),c]}),u?D(Oe,{children:[" ",H("span",{className:"block-dimensions-kit-suggest-group",children:u})]}):null,a===void 0?null:D(Oe,{children:[" ",H("span",{className:"block-dimensions-kit-suggest-count",children:w(a)})]})]})},Te=({assets:t,id:e,label:n,offer:o,itemsLabel:s,typed:i,active:u,onChoose:a})=>{let r=[{name:"filters",head:i===""?t.strings.startfilter:t.strings.filters,from:0,list:o.filters},{name:"items",head:s,from:o.filters.length,list:o.items}].filter(({list:l})=>l.length>0);return H("div",{className:"block-dimensions-kit-suggest",id:e,role:"listbox","aria-label":n,onMouseDown:l=>l.preventDefault(),children:r.map(({name:l,head:c,from:d,list:g})=>D("div",{role:"group","aria-labelledby":`${e}-${l}`,children:[H("div",{className:"block-dimensions-kit-menu-head",id:`${e}-${l}`,role:"presentation",children:c}),g.map((m,b)=>H(kt,{id:`${e}-${d+b}`,suggestion:m,typed:i,active:d+b===u,onChoose:()=>a(d+b)},m.key))]},l))})};import{useEffect as Be,useState as Pe}from"react";var vt={filters:[],items:[]},Fe=({value:t,min:e,suggestions:n,onChange:o},s,i)=>{let[u,a]=Pe(!0),[r,l]=Pe(-1),c=n&&s?Me(n,t,e):vt,d=c.filters.length+c.items.length,g=u&&d>0,m=g&&r<d?r:-1;Be(()=>{a(!0),l(-1)},[s]),Be(()=>l(-1),[t]);let b=f=>{let v=c.filters[f],k=c.items[f-c.filters.length];l(-1),v?(t!==""&&o(""),n?.onFilter(v.key)):k&&(i(),n?.onItem?.(k.key))};return{offer:c,listed:g,active:m,typed:x(t).length<Math.max(e,1)?"":t,show:()=>a(!0),hide:()=>{a(!1),l(-1)},choose:b,keys:f=>{d!==0&&(f.key==="ArrowDown"?(f.preventDefault(),a(!0),l(g?(m+1)%d:0)):f.key==="ArrowUp"&&g?(f.preventDefault(),l(Math.max(m-1,-1))):(f.key==="Enter"||f.key===" ")&&m>=0&&(f.preventDefault(),b(m)))}}};import{Fragment as Et,jsx as B,jsxs as Ae}from"react/jsx-runtime";var Z=({assets:t,id:e,search:n,open:o,narrow:s=!1,onOpen:i,onEscape:u,onClose:a,onLeave:r,onReturn:l,button:c,input:d})=>{let g=wt(o),{offer:m,listed:b,active:f,typed:v,show:k,hide:h,choose:p,keys:P}=Fe(n,o,a);if(yt(()=>{o&&!g.current&&d.current?.focus(),g.current=o},[o,d]),!o)return B(F,{assets:t,icon:"search",label:n.placeholder,onClick:i,ref:c});let O=n.suggestions?{role:"combobox ","aria-autocomplete":"list","aria-expanded":b,"aria-controls":e,"aria-activedescendant":f>=0?`${e}-${f}`:void 0}:{},T=Ae("span",{className:"block-dimensions-kit-search-field",onFocus:l,onBlur:C=>{C.currentTarget.contains(C.relatedTarget)||(h(),r(C.relatedTarget))},children:[n.busy&&n.value.trim().length>=n.min?B("span",{className:"block-dimensions-kit-spin","aria-hidden":"true"}):B(S,{assets:t,name:"search"}),B("input",{ref:d,type:"search",className:"block-dimensions-kit-search-input","aria-label":n.placeholder,placeholder:s&&n.short?n.short:n.placeholder,autoComplete:"off",...O,value:n.value,onClick:k,onChange:C=>{k(),n.onChange(C.target.value)},onKeyDown:C=>{P(C),C.key==="Escape"&&(C.preventDefault(),u())}}),n.value!==""?B("button",{type:"button",className:"block-dimensions-kit-eraser","aria-label":t.strings.cleartext,"data-block-dimensions-kit-tip":t.strings.cleartext,onMouseDown:C=>C.preventDefault(),onClick:()=>{n.onChange(""),k(),d.current?.focus()},children:B(S,{assets:t,name:"eraser"})}):null]});return Ae(Et,{children:[T,b?B(Te,{assets:t,id:e,label:n.placeholder,offer:m,itemsLabel:n.suggestions?.itemsLabel,typed:v,active:f,onChoose:p}):null]})};import{useCallback as Ct,useEffect as St,useLayoutEffect as Lt,useRef as xt,useState as Nt}from"react";import{jsx as ee,jsxs as He}from"react/jsx-runtime";var Mt=t=>{let e=t?.querySelector('[aria-checked="true"]');if(!t||!e||e.offsetWidth===0)return null;let n=window.getComputedStyle(t).direction==="rtl"?e.offsetLeft+e.offsetWidth-t.clientWidth:e.offsetLeft;return{width:e.offsetWidth,height:e.offsetHeight,transform:`translate(${n}px, ${e.offsetTop}px)`}},te=({label:t,value:e,cells:n,onChange:o})=>{let s=xt(null),[i,u]=Nt(null),a=n.filter(c=>c.count!==0||c.value===e),r=a.some(c=>c.value===e)?e:a[0]?.value,l=Ct(()=>{let c=Mt(s.current);u(d=>JSON.stringify(d)===JSON.stringify(c)?d:c)},[]);return Lt(l),St(()=>{if(!s.current||typeof ResizeObserver>"u")return;let c=new ResizeObserver(l);return c.observe(s.current),()=>c.disconnect()},[l]),He("div",{className:"block-dimensions-kit-root block-dimensions-kit-seg"+(i?" block-dimensions-kit-seg--thumb":""),role:"radiogroup","aria-label":t,ref:s,onKeyDown:c=>K(c,d=>o(a[d].value)),children:[i?ee("span",{className:"block-dimensions-kit-seg-thumb","aria-hidden":"true",style:i}):null,a.map(c=>He("button",{type:"button",className:"block-dimensions-kit-seg-cell",role:"radio","aria-checked":c.value===e,tabIndex:c.value===r?0:-1,onClick:()=>o(c.value),children:[ee("span",{children:c.label})," ",ee(R,{value:c.count})]},c.value))]})};import{useCallback as Ie,useEffect as Rt,useState as Ot}from"react";var De=(t,e)=>{let[n,o]=Ot(null),s=n===null?null:`${t}-${n}`,i=Ie(()=>s===null?null:e.current?.querySelector(`[aria-controls="${CSS.escape(s)}"]`)??null,[s,e]),u=Ie(()=>{i()?.focus(),o(null)},[i]);return Rt(()=>{if(s===null)return;let a=l=>{let c=l.target;!document.getElementById(s)?.contains(c)&&!i()?.contains(c)&&o(null)},r=l=>{l.key==="Escape"&&!l.defaultPrevented&&(l.preventDefault(),u())};return document.addEventListener("pointerdown",a,!0),document.addEventListener("focusin",a,!0),document.addEventListener("keydown",r),()=>{document.removeEventListener("pointerdown",a,!0),document.removeEventListener("focusin",a,!0),document.removeEventListener("keydown",r)}},[s,i,u]),{layer:n,setLayer:o,closeLayer:u}};import{useCallback as Ge,useEffect as se,useRef as re,useState as Pt}from"react";import{useCallback as $e,useEffect as Tt,useRef as ne}from"react";var Ke=t=>{let e=window.M?.util;e?.js_pending(t);let n=!0;return()=>{n&&(n=!1,e?.js_complete(t))}};var Bt=400,oe=t=>{let e=ne(!1),n=ne(null),o=ne(null),s=$e(()=>{n.current=null,o.current?.(),o.current=null},[]),i=$e(u=>{if(!e.current){u();return}n.current=u,o.current??=Ke(t)},[t]);return Tt(()=>{let u=0,a=()=>{window.clearTimeout(u),e.current=!1,n.current?.(),s()},r=()=>{window.clearTimeout(u),e.current=!0},l=()=>{window.clearTimeout(u),u=window.setTimeout(a,Bt)},c=d=>{d.key==="Tab"&&a()};return document.addEventListener("pointerdown",r,!0),document.addEventListener("pointerup",l,!0),document.addEventListener("click",a,!0),document.addEventListener("contextmenu",a,!0),document.addEventListener("pointercancel",a,!0),document.addEventListener("keydown",c,!0),()=>{document.removeEventListener("pointerdown",r,!0),document.removeEventListener("pointerup",l,!0),document.removeEventListener("click",a,!0),document.removeEventListener("contextmenu",a,!0),document.removeEventListener("pointercancel",a,!0),document.removeEventListener("keydown",c,!0),window.clearTimeout(u),e.current=!1,s()}},[s]),{afterPress:i,forget:s}};var Ft=t=>{let e=t?.getBoundingClientRect();return e!==void 0&&e.width>0&&e.bottom>0&&e.top<window.innerHeight},At=()=>{let t=document.activeElement;return t instanceof HTMLElement&&(t.isContentEditable||t.matches("input, textarea, select"))},Ve=(t,e,n)=>{let o=re(null),s=re(null),i=re(!1),[u,a]=Pt(!1),{afterPress:r,forget:l}=oe("block-dimensions-kit-fold"),c=e!==void 0,d=c&&u,g=Ge(()=>r(()=>a(!1)),[r]),m=Ge(()=>{l(),n(),a(!0),s.current?.focus()},[l,n]),b=()=>{l(),i.current=!0,a(!1)},f=()=>{l(),a(!1)};return se(()=>{i.current&&(i.current=!1,o.current?.focus())},[u]),se(()=>{if(!c)return;let h=p=>{p.key!=="/"||p.ctrlKey||p.metaKey||p.altKey||p.defaultPrevented||At()||!Ft(t.current)||(p.preventDefault(),m())};return document.addEventListener("keydown",h),()=>document.removeEventListener("keydown",h)},[c,m,t]),se(()=>{if(!d)return;let h=p=>{t.current?.contains(p.target)||g()};return document.addEventListener("pointerdown",h,!0),()=>document.removeEventListener("pointerdown",h,!0)},[d,g,t]),{searching:d,openSearch:m,closeSearch:b,dropSearch:f,leaveSearch:h=>{(e===""||h!==null&&!t.current?.contains(h))&&g()},keepSearch:l,escape:h=>{h.key==="Escape"&&!h.defaultPrevented&&d&&(h.preventDefault(),b())},button:o,input:s}};import{Fragment as Ut,jsx as N,jsxs as V}from"react/jsx-runtime";var $t=576,Gt=(t,e)=>{let[n,o]=Dt(!1);return It(()=>{let s=t.current;if(e!==void 0||!s)return;let i=()=>{let a=s.getBoundingClientRect().width;a>0&&o(a<$t)};if(i(),typeof ResizeObserver>"u")return;let u=new ResizeObserver(i);return u.observe(s),()=>u.disconnect()},[t,e]),e??n},Vt=({assets:t,count:e,words:n,narrow:o})=>{let{total:s,text:i,spoken:u}=e,a=s===1&&n.thingsOne?n.thingsOne:n.things,r=i??(s===null?"":G(t.strings.count,{count:w(s),things:a})),l=o&&i===void 0&&s!==null?w(s):r,c=u??r;return N("span",{className:"block-dimensions-kit-bar-count","data-region":"block-dimensions-kit-total","aria-live":"polite",children:l===c?l:V(Ut,{children:[N("span",{"aria-hidden":"true",children:l}),N("span",{className:"visually-hidden",children:c})]})})},Wt=({assets:t,facets:e=[],values:n,onFacets:o,extraChips:s=[]})=>[...e.flatMap(i=>(n[i.key]??[]).map(u=>({key:JSON.stringify([i.key,u]),text:G(t.strings.facetchip,{facet:i.label,value:i.options.find(a=>a.value===u)?.label??u}),onRemove:()=>o(X(n,i.key,n[i.key].filter(a=>a!==u)))}))),...s.map(i=>({...i,key:`extra-${i.key}`}))],jt=({assets:t,favourites:e})=>e?.pressed?[{key:"favourites",text:t.strings.favourites,onRemove:e.onToggle}]:[],_t=({assets:t,search:e})=>{let n=e?.value.trim()??"";return e&&n!==""&&n.length>=e.min?[{key:"search",text:L(t.strings.searchchip,n),onRemove:()=>e.onChange("")}]:[]},ie=t=>{let{id:e,assets:n,count:o,onFacets:s,scope:i,favourites:u,facets:a=[],search:r}=t,l=We(null),c=We(null),d=Gt(l,t.narrow),g=De(e,l),{layer:m,setLayer:b,closeLayer:f}=g,{searching:v,openSearch:k,closeSearch:h,dropSearch:p,leaveSearch:P,keepSearch:O,escape:T,button:C,input:le}=Ve(l,r?.value,Ht(()=>b(null),[b])),ae=Wt(t),je=[...jt(t),...ae,...v?[]:_t(t)],ue=a.length>0||!!t.panelNote,ce=d&&m==="filters",de=ue?N(Y,{assets:n,id:`${e}-filters`,open:m==="filters",sheet:ce,facets:a,values:t.values,total:o.total,note:t.panelNote,onChange:s,onClear:()=>t.onClearFilters?t.onClearFilters():s({}),onShow:f}):null;return V("div",{className:"block-dimensions-kit-bar"+(d?" block-dimensions-kit-bar--narrow":"")+(v?" block-dimensions-kit-bar--searching":""),id:e,"data-region":"block-dimensions-kit-bar",role:"group","aria-label":t.label,ref:l,onKeyDown:m===null?T:void 0,children:[i?N(te,{...i}):null,N("span",{className:"block-dimensions-kit-bar-spacer"}),V("div",{className:"block-dimensions-kit-bar-controls",children:[V("div",{className:"block-dimensions-kit-bar-cluster",children:[N(Vt,{assets:n,count:o,words:t.words,narrow:d}),N(Ee,{id:e,assets:n,favourites:u,organise:t.organise,columns:t.columns,view:t.view,downloads:t.downloads??[],downloadsHeld:t.downloadsHeld??!1,inforce:ue?ae.length:null,filters:c,...g})]}),r?N("div",{className:"block-dimensions-kit-capsule block-dimensions-kit-search",children:N(Z,{assets:n,id:`${e}-suggestions`,search:r,open:v,narrow:d,onOpen:k,onEscape:h,onClose:p,onLeave:P,onReturn:O,button:C,input:le})}):null,ce?Kt(de,l.current?.closest(".modal, dialog")??document.body):de]}),N(U,{assets:n,chips:je,onClearAll:t.onClearAll,aside:t.aside,fallback:()=>C.current??le.current??c.current})]})};import{createRoot as qt}from"react-dom/client";import{jsx as Xt}from"react/jsx-runtime";var zt="data-block-dimensions-kit-props",Jt=({scope:t,favourites:e,organise:n,columns:o,view:s,search:i,extraChips:u,...a},r)=>({...a,onFacets:r.onFacets,onClearAll:r.onClearAll,onClearFilters:r.onClearFilters,scope:t?{...t,onChange:l=>r.onScope?.(l)}:void 0,favourites:e?{...e,onToggle:()=>r.onFavourites?.()}:void 0,organise:n?{group:n.group&&{...n.group,onChange:l=>r.onGroup?.(l)},sort:n.sort&&{...n.sort,onChange:l=>r.onSort?.(l)}}:void 0,columns:o?{...o,onChange:l=>r.onColumns?.(l),onSet:r.onColumnSet,onDefault:()=>r.onDefaultColumns?.(),onResetWidths:r.onResetWidths}:void 0,view:s?{...s,onChange:l=>r.onView?.(l)}:void 0,search:i?{...i,onChange:l=>r.onSearch?.(l),suggestions:i.suggestions?{...i.suggestions,onFilter:l=>r.onSuggestedFilter?.(l),onItem:l=>r.onSuggestedItem?.(l)}:void 0}:void 0,extraChips:u?.map(l=>({...l,onRemove:()=>r.onRemoveChip?.(l.key)}))}),Qt=(t,e)=>{let n=JSON.parse(t.getAttribute(zt)??""),o=qt(t),s=()=>o.render(Xt(ie,{...Jt(n,e)}));return s(),{update:i=>{n={...n,...i},s()},unmount:()=>o.unmount()}};export{U as Chips,j as ChoiceMenu,R as Counter,ie as FilterBar,Y as FilterPanel,F as IconButton,I as Menu,Z as SearchField,te as Segmented,L as fill,nt as fillCount,G as fillObject,Qt as mount,w as num,oe as usePress};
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
