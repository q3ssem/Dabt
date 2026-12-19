const styles=Object.freeze({
 '018':`:host([data-compact-board]) main.page{display:grid!important;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto auto auto;align-items:center;gap:2px 5px!important;padding-block:2px!important}
:host([data-compact-board]) main.page>header,:host([data-compact-board]) main.page>.lead,:host([data-compact-board]) main.page>.board{grid-column:1/-1}
:host([data-compact-board]) .intro{padding:3px 8px!important}
:host([data-compact-board]) .intro .hero{height:62px!important}
:host([data-compact-board]) .intro .heading{display:flex;flex-wrap:wrap;align-items:center;gap:1px 5px}
:host([data-compact-board]) .intro .heading .eyebrow{flex-basis:100%;line-height:1.2}
:host([data-compact-board]) .intro h1{font-size:26px;line-height:1.15}
:host([data-compact-board]) main .trunk-location svg{width:93px;height:64px}
:host([data-compact-board]) #log{min-height:80px;height:80px}
:host([data-compact-board]) main .board{padding:4px 8px}
:host([data-compact-board]) .rowtitle,:host([data-compact-board]) main .rowtitle.sampler{margin:1px 0;min-height:23px}
:host([data-compact-board]) main .compare .sample{min-height:54px;height:54px}
:host([data-compact-board]) main footer{display:flex;flex-direction:column;gap:0;align-items:center;margin:0!important}
:host([data-compact-board]) main #status{padding:3px 6px;line-height:1.23;height:auto;min-height:25px}
`,
 '020':`:host([data-compact-board]) #app{grid-template-rows:auto auto auto auto!important;gap:2px!important;padding-block:1px!important}
:host([data-compact-board]) header{padding:0!important;min-height:0!important;align-items:center}
:host([data-compact-board]) header img{width:30px;height:30px;object-fit:contain}
:host([data-compact-board]) header div{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
:host([data-compact-board]) header h1{font-size:23px;line-height:1.15}
:host([data-compact-board]) main{overflow:visible!important;gap:1px!important}
:host([data-compact-board]) main .intro{line-height:1.23;margin:0!important}
:host([data-compact-board]) main .tabs{margin:0!important}
:host([data-compact-board]) main .tabs button{min-height:var(--runtime-touch,44px)!important;height:var(--runtime-touch,44px)!important}
:host([data-compact-board]) .shade-board{box-sizing:border-box;width:min(100%,383px);margin-inline:auto;padding:10px!important}
:host([data-compact-board]) .shade-board .grid{gap:0!important}
:host([data-compact-board]) .shade-board .tile{padding:0!important;border:0}
:host([data-compact-board]) main .small.panel{font-size:14px;line-height:1.15;margin:0!important;padding:2px 5px!important}
:host([data-compact-board]) main .small:not(.panel){font-size:13px;line-height:1.15;margin:0!important}
:host([data-compact-board]) #feedback{min-height:18px;line-height:1.25;padding-block:1px!important}
:host([data-compact-board]) footer button{min-height:var(--runtime-touch,44px)!important}
`,
 '025':`:host([data-compact-board]) #app{grid-template-rows:auto auto auto auto!important;gap:2px!important;padding-block:2px!important}
:host([data-compact-board]) header{padding:0!important}
:host([data-compact-board]) header img{width:40px;height:40px;object-fit:contain}
:host([data-compact-board]) header div{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
:host([data-compact-board]) main{overflow:visible!important}
:host([data-compact-board]) .score-sheets{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:4px!important}
:host([data-compact-board]) .melody{padding:4px 5px!important;gap:2px!important;height:66px!important;min-width:0!important}
:host([data-compact-board]) .pitch{width:100%;gap:2px!important}
:host([data-compact-board]) main .intro{line-height:1.3;margin:0!important}
:host([data-compact-board]) .valley-banner .sprite{max-height:30px}
:host([data-compact-board]) #feedback{min-height:24px;line-height:1.25;padding-block:1px}
:host([data-compact-board]) footer button{min-height:var(--runtime-touch,44px)!important}
`,
});
export function cacheCompactCSS(id){return styles[id]??''}
