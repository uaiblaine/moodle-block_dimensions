import{useEffect as v,useRef as y}from"react";import{num as h}from"./str";import{markParts as N}from"./suggest";import{Fragment as k,jsx as o,jsxs as r}from"react/jsx-runtime";/**
 * The list under the open search: filters to put in force, then items to go to.
 *
 * The focus stays in the field, whose aria-activedescendant names the active option: a press here never takes it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/SuggestionList
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const $=({id:l,suggestion:t,typed:g,active:s,onChoose:p})=>{const{label:n,group:a,count:m}=t,[u,e,c]=N(n,g),i=y(null);return v(()=>{s&&i.current?.scrollIntoView?.({block:"nearest"})},[s]),r("div",{className:"block-dimensions-kit-suggest-option",id:l,role:"option","aria-selected":s,ref:i,onClick:p,children:[r("span",{className:"block-dimensions-kit-suggest-label",title:n,children:[u,e===""?null:o("mark",{className:"block-dimensions-kit-suggest-mark",children:e}),c]}),a?r(k,{children:[" ",o("span",{className:"block-dimensions-kit-suggest-group",children:a})]}):null,m===void 0?null:r(k,{children:[" ",o("span",{className:"block-dimensions-kit-suggest-count",children:h(m)})]})]})},P=({assets:l,id:t,label:g,offer:s,itemsLabel:p,typed:n,active:a,onChoose:m})=>{const u=[{name:"filters",head:n===""?l.strings.startfilter:l.strings.filters,from:0,list:s.filters},{name:"items",head:p,from:s.filters.length,list:s.items}].filter(({list:e})=>e.length>0);return o("div",{className:"block-dimensions-kit-suggest",id:t,role:"listbox","aria-label":g,onMouseDown:e=>e.preventDefault(),children:u.map(({name:e,head:c,from:i,list:b})=>r("div",{role:"group","aria-labelledby":`${t}-${e}`,children:[o("div",{className:"block-dimensions-kit-menu-head",id:`${t}-${e}`,role:"presentation",children:c}),b.map((f,d)=>o($,{id:`${t}-${i+d}`,suggestion:f,typed:n,active:i+d===a,onChoose:()=>m(i+d)},f.key))]},e))})};export{P as SuggestionList};
