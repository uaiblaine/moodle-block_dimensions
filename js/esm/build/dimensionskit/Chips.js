import{useRef as u}from"react";import{useKeptFocus as k}from"./focus";import{Icon as b}from"./Icon";import{fill as d}from"./str";import{jsx as l,jsxs as a}from"react/jsx-runtime";/**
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
 */const v=({assets:n,chips:o,onClearAll:c,aside:s,fallback:p})=>{const i=u(null),r=k(),m=e=>{const t=i.current?.querySelectorAll(".block-dimensions-kit-chip")??[];return t[Math.min(e,t.length-1)]??p?.()??null};return a("div",{className:"block-dimensions-kit-chips","data-region":"block-dimensions-kit-chips",hidden:o.length===0&&!s,ref:i,children:[o.map((e,t)=>a("button",{type:"button",className:"block-dimensions-kit-chip","aria-label":d(n.strings.removefilter,e.text),onClick:()=>{r(()=>m(t)),e.onRemove()},children:[l("span",{className:"block-dimensions-kit-chip-text",children:e.text}),l(b,{assets:n,name:"remove"})]},e.key)),o.length>1?l("button",{type:"button",className:"block-dimensions-kit-clearall",onClick:()=>{r(()=>m(0)),c()},children:n.strings.clearall}):null,s]})};export{v as Chips};
