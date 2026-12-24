import{createRoot as d}from"react-dom/client";import{FilterBar as g}from"./FilterBar";import{jsx as p}from"react/jsx-runtime";/**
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
 */const l="data-block-dimensions-kit-props",m=({scope:i,favourites:r,columns:t,view:s,search:n,extraChips:a,...u},e)=>({...u,onFacets:e.onFacets,onClearAll:e.onClearAll,onClearFilters:e.onClearFilters,scope:i?{...i,onChange:o=>e.onScope?.(o)}:void 0,favourites:r?{...r,onToggle:()=>e.onFavourites?.()}:void 0,columns:t?{...t,onChange:o=>e.onColumns?.(o),onSet:e.onColumnSet,onDefault:()=>e.onDefaultColumns?.(),onResetWidths:e.onResetWidths}:void 0,view:s?{...s,onChange:o=>e.onView?.(o)}:void 0,search:n?{...n,onChange:o=>e.onSearch?.(o),suggestions:n.suggestions?{...n.suggestions,onFilter:o=>e.onSuggestedFilter?.(o),onItem:o=>e.onSuggestedItem?.(o)}:void 0}:void 0,extraChips:a?.map(o=>({...o,onRemove:()=>e.onRemoveChip?.(o.key)}))}),h=(i,r)=>{let t=JSON.parse(i.getAttribute(l)??"");const s=d(i),n=()=>s.render(p(g,{...m(t,r)}));return n(),{update:a=>{t={...t,...a},n()},unmount:()=>s.unmount()}};export{h as mount};
