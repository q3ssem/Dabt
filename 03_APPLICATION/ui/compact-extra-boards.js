// Narrow portrait refinements for native boards 009/P68 and 006/P70 only.
const css=Object.freeze({
  '009': `@media (max-width:480px) and (max-height:750px){
main#app.compact-header>header{display:flex!important;flex-direction:row!important;justify-content:space-between;align-items:center!important;min-height:var(--runtime-touch,44px)!important;height:auto!important}
main#app.compact-header .play-content{gap:2px!important;padding-block:0!important;min-height:0!important;overflow:visible!important;flex:none!important}
main#app.compact-header .lead{min-height:0!important;gap:3px!important}
main#app.compact-header .clues{padding-block:1px!important;line-height:1.3!important}
main#app #board.board{width:calc(6 * var(--runtime-touch,44px) + 2px)!important;max-width:100%!important;grid-template-rows:repeat(6,minmax(0,1fr))!important;grid-template-columns:repeat(6,minmax(0,1fr))!important}
main#app #rule,main#app #count,main#app #status{min-height:0!important;margin-block:0!important;padding-block:2px!important}
#save:empty{display:none}
}`,
  '006': `@media (max-width:480px) and (max-height:750px){
main#puzzle .play-content{gap:2px!important;min-height:0!important;overflow:visible!important;flex:none!important;padding-block:0!important}
main#puzzle .clues{grid-template-columns:1fr 1fr!important;gap:0 5px!important;padding-block:1px!important;line-height:1.23!important}
main#puzzle .clues>p{margin-block:0!important}
main#puzzle .map{width:min(100%,282px)!important;height:auto!important;aspect-ratio:5/6!important;align-self:center}
main#puzzle .node{inline-size:max(51px,var(--runtime-touch,44px))!important;block-size:max(51px,var(--runtime-touch,44px))!important}
main#puzzle #status,main#puzzle .route{margin-block:0!important;padding-block:0!important;min-height:0!important}
main#puzzle>footer{height:auto!important;min-height:var(--runtime-touch,44px)!important}
}`,
});
export function compactExtraBoardCSS(id){return css[id]||'';}
