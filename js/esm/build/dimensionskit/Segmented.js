import{useCallback as p,useEffect as b,useLayoutEffect as h,useRef as k,useState as v}from"react";import{Counter as y}from"./Counter";import{radioKeys as S}from"./focus";import{jsx as u,jsxs as f}from"react/jsx-runtime";/**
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
 */const g=o=>{const t=o?.querySelector('[aria-checked="true"]');if(!o||!t||t.offsetWidth===0)return null;const i=window.getComputedStyle(o).direction==="rtl"?t.offsetLeft+t.offsetWidth-o.clientWidth:t.offsetLeft;return{width:t.offsetWidth,height:t.offsetHeight,transform:`translate(${i}px, ${t.offsetTop}px)`}},L=({label:o,value:t,cells:i,onChange:c})=>{const n=k(null),[a,d]=v(null),s=i.filter(e=>e.count!==0||e.value===t),m=s.some(e=>e.value===t)?t:s[0]?.value,l=p(()=>{const e=g(n.current);d(r=>JSON.stringify(r)===JSON.stringify(e)?r:e)},[]);return h(l),b(()=>{if(!n.current||typeof ResizeObserver>"u")return;const e=new ResizeObserver(l);return e.observe(n.current),()=>e.disconnect()},[l]),f("div",{className:"block-dimensions-kit-root block-dimensions-kit-seg"+(a?" block-dimensions-kit-seg--thumb":""),role:"radiogroup","aria-label":o,ref:n,onKeyDown:e=>S(e,r=>c(s[r].value)),children:[a?u("span",{className:"block-dimensions-kit-seg-thumb","aria-hidden":"true",style:a}):null,s.map(e=>f("button",{type:"button",className:"block-dimensions-kit-seg-cell",role:"radio","aria-checked":e.value===t,tabIndex:e.value===m?0:-1,onClick:()=>c(e.value),children:[u("span",{children:e.label})," ",u(y,{value:e.count})]},e.value))]})};export{L as Segmented};
