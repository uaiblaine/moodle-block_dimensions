import{Counter as f}from"./Counter";import{Icon as t}from"./Icon";import{jsx as e,jsxs as y}from"react/jsx-runtime";/**
 * A control with an icon and no visible word: its accessible name, and the tooltip that repeats it.
 *
 * Generated copy of local_dimensionskit: change it there and run mdl kit sync, never here.
 *
 * @module     block_dimensions/dimensionskit/IconButton
 * @copyright  2026 Anderson Blaine
 * @license    http://www.gnu.org/copyleft/gpl.html GNU GPL v3 or later
 */const v=({assets:o,icon:a,label:n,tip:r,chevron:s=!1,badge:l,pressed:i,popup:p,expanded:c,controls:m,onClick:d,onKeyDown:u,ref:b})=>y("button",{type:"button",className:"block-dimensions-kit-iconbtn","aria-label":n,"data-block-dimensions-kit-tip":r??n,"aria-pressed":i,"aria-haspopup":p,"aria-expanded":c,"aria-controls":m,ref:b,onClick:d,onKeyDown:u,children:[e(t,{assets:o,name:a}),s?e(t,{assets:o,name:"chevron",className:"block-dimensions-kit-chevron"}):null,e(f,{value:l,loud:!0})]});export{v as IconButton};
