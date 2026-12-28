import{useCallback as b,useEffect as v,useLayoutEffect as h,useRef as k,useState as y}from"react";import{Counter as S}from"./Counter";import{radioKeys as w}from"./focus";import{previews as g}from"./preview";import{jsx as l,jsxs as f}from"react/jsx-runtime";/**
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
 */const E=o=>{const t=o?.querySelector('[aria-checked="true"]');if(!o||!t||t.offsetWidth===0)return null;const i=window.getComputedStyle(o).direction==="rtl"?t.offsetLeft+t.offsetWidth-o.clientWidth:t.offsetLeft;return{width:t.offsetWidth,height:t.offsetHeight,transform:`translate(${i}px, ${t.offsetTop}px)`}},x=({label:o,value:t,cells:i,onChange:c,onPreview:m})=>{const n=k(null),[a,d]=y(null),r=i.filter(e=>e.count!==0||e.value===t),p=r.some(e=>e.value===t)?t:r[0]?.value,u=b(()=>{const e=E(n.current);d(s=>JSON.stringify(s)===JSON.stringify(e)?s:e)},[]);return h(u),v(()=>{if(!n.current||typeof ResizeObserver>"u")return;const e=new ResizeObserver(u);return e.observe(n.current),()=>e.disconnect()},[u]),f("div",{className:"block-dimensions-kit-root block-dimensions-kit-seg"+(a?" block-dimensions-kit-seg--thumb":""),role:"radiogroup","aria-label":o,ref:n,onKeyDown:e=>w(e,s=>c(r[s].value)),children:[a?l("span",{className:"block-dimensions-kit-seg-thumb","aria-hidden":"true",style:a}):null,r.map(e=>f("button",{type:"button",className:"block-dimensions-kit-seg-cell",role:"radio","aria-checked":e.value===t,tabIndex:e.value===p?0:-1,onClick:()=>c(e.value),...g(m,{kind:"scope",value:e.value}),children:[l("span",{children:e.label})," ",l(S,{value:e.count})]},e.value))]})};export{x as Segmented};
