export const styles=`
:host{display:block;color:#253e35;font-family:inherit;direction:rtl}
*,*:before,*:after{box-sizing:border-box}
section{max-width:670px;margin:auto;text-align:center;isolation:isolate;
 background-color:#f6eed9;background-image:linear-gradient(180deg,rgba(248,242,216,.80),rgba(247,243,223,.94) 22%,rgba(247,243,223,.94) 80%,rgba(241,238,210,.82)),var(--stage-paper,none);
 background-size:cover;background-position:50% 88%;border-radius:12px;color:#263f34}
.hd,.metrics,.groups,.ops,.status,.win,.legend,.stage-buttons{padding-inline:5px}
.garden-rotor{transform-box:fill-box;transform-origin:center;transition:transform .22s cubic-bezier(.22,.82,.3,1.12)}
section[data-motion-reduced=true] .garden-rotor{transition:none}
section[data-motion-reduced=true] .garden-ripple{animation:none}
.garden-ripple{transform-box:fill-box;transform-origin:center;animation:garden-ripple .4s ease-out both}
@keyframes garden-ripple{from{opacity:.85;transform:scale(.55)}to{opacity:0;transform:scale(2)}}
button,summary{font:inherit;color:inherit;cursor:pointer}
button{min-height:44px;min-width:44px;background:#faf6e8;border:1px solid #7d8d74;border-radius:9px;padding:4px 8px;line-height:1.25}
button:focus-visible,summary:focus-visible{outline:3px solid #216454;outline-offset:2px}
button:disabled{opacity:.56;cursor:default}
.hd,.stage-buttons,.metrics,.groups,.ops{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:4px}
.hd h3{font-size:clamp(.96rem,4vw,1.28rem);margin:0}
.hd{justify-content:space-between;padding-inline:2px}
.metrics{font-size:.86rem;font-weight:650;justify-content:space-between;margin:2px}
.stage-buttons{margin:3px 0}.stage-buttons[hidden],p[hidden],div[hidden]{display:none}
.stage-buttons [aria-current=true],.groups [aria-pressed=true]{border-color:#34735e;background:#dce7d4}
.visual{display:block;margin:2px auto;width:min(100%,520px);aspect-ratio:5/6;direction:ltr;overflow:hidden;border-radius:8px;background:#e8e8ce}
.visual svg{width:100%;height:100%;display:block}
.groups{margin:4px 0}.groups button{flex:0 1 auto;padding:4px}
.ops button{flex:1}.ops button:first-child{font-weight:bold;background:#275a48;color:#fffbed;border-color:#244e40}
.status{font-size:.87rem;line-height:1.3;min-height:1.4em;margin:4px 0}
.legend{font-size:.85rem;text-align:start;max-width:40em;margin:auto}
.legend summary{min-height:44px;padding:10px 0;font-weight:650}
.legend p,.legend ul{margin:.3em 0}.legend ul{padding-inline-start:1.5em}
.win{font-weight:bold;color:#18593f}.vis-text{font:600 36px system-ui,sans-serif;paint-order:stroke;stroke:#fffbec;stroke-width:6px;fill:#1d3b35;stroke-linejoin:round}
@media(min-width:550px) and (orientation:landscape){
 section{max-width:850px;display:grid;grid-template-columns:minmax(250px,1fr) minmax(0,1.2fr);grid-template-areas:'hd board' 'menu board' 'metrics board' 'groups board' 'ops board' 'status board' 'win board' 'legend board';column-gap:8px;align-content:start;align-items:center}
 .visual{grid-area:board;width:min(100%,max(215px,70svh));margin-block:0}
 .hd{grid-area:hd}.stage-buttons{grid-area:menu}.metrics{grid-area:metrics}.groups{grid-area:groups}.ops{grid-area:ops}.status{grid-area:status}.win{grid-area:win}.legend{grid-area:legend;width:100%}
}
@media(prefers-contrast:more){section{background-image:none}button{border-width:2px}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
`;
