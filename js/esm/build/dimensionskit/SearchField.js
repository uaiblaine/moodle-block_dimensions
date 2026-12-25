import{useEffect as F,useRef as T}from"react";import{Icon as m}from"./Icon";import{IconButton as w}from"./IconButton";import{SuggestionList as B}from"./SuggestionList";import{useSuggestions as D}from"./useSuggestions";import{Fragment as M,jsx as t,jsxs as p}from"react/jsx-runtime";/**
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
 */const A=({assets:n,id:s,search:e,open:a,narrow:d=!1,onOpen:f,onEscape:b,onClose:g,onLeave:k,onReturn:v,button:h,input:l})=>{const c=T(a),{offer:y,listed:u,active:r,typed:E,show:i,hide:C,choose:S,keys:x}=D(e,a,g);if(F(()=>{a&&!c.current&&l.current?.focus(),c.current=a},[a,l]),!a)return t(w,{assets:n,icon:"search",label:e.placeholder,onClick:f,ref:h});const L=e.suggestions?{role:"combobox ","aria-autocomplete":"list","aria-expanded":u,"aria-controls":s,"aria-activedescendant":r>=0?`${s}-${r}`:void 0}:{},R=p("span",{className:"block-dimensions-kit-search-field",onFocus:v,onBlur:o=>{o.currentTarget.contains(o.relatedTarget)||(C(),k(o.relatedTarget))},children:[e.busy&&e.value.trim().length>=e.min?t("span",{className:"block-dimensions-kit-spin","aria-hidden":"true"}):t(m,{assets:n,name:"search"}),t("input",{ref:l,type:"search",className:"block-dimensions-kit-search-input","aria-label":e.placeholder,placeholder:d&&e.short?e.short:e.placeholder,autoComplete:"off",...L,value:e.value,onClick:i,onChange:o=>{i(),e.onChange(o.target.value)},onKeyDown:o=>{x(o),o.key==="Escape"&&(o.preventDefault(),b())}}),e.value!==""?t("button",{type:"button",className:"block-dimensions-kit-eraser","aria-label":n.strings.cleartext,"data-block-dimensions-kit-tip":n.strings.cleartext,onMouseDown:o=>o.preventDefault(),onClick:()=>{e.onChange(""),i(),l.current?.focus()},children:t(m,{assets:n,name:"eraser"})}):null]});return p(M,{children:[R,u?t(B,{assets:n,id:s,label:e.placeholder,offer:y,itemsLabel:e.suggestions?.itemsLabel,typed:E,active:r,onChoose:S}):null]})};export{A as SearchField};
