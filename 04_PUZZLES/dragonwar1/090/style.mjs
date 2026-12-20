export const styles=`
:host{display:block;color:#253e35;font-family:inherit;direction:rtl}
*,*:before,*:after{box-sizing:border-box}
section{max-width:670px;margin:auto;text-align:center}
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
.visual{display:block;margin:0 auto;width:100%;max-height:clamp(190px,40dvh,420px);aspect-ratio:5/6;direction:ltr;overflow:visible}
.visual svg{width:100%;height:100%;display:block}
.groups{margin:4px 0}.groups button{flex:0 1 auto;padding:4px}
.ops button{flex:1}.ops button:first-child{font-weight:bold;background:#e0ecdc}
.status{font-size:.87rem;line-height:1.3;min-height:1.4em;margin:4px 0}
.legend{font-size:.85rem;text-align:start;max-width:40em;margin:auto}
.legend summary{min-height:32px;padding:6px 0;font-weight:650}
.legend p,.legend ul{margin:.3em 0}.legend ul{padding-inline-start:1.5em}
.win{font-weight:bold;color:#18593f}.vis-text{font:600 36px system-ui,sans-serif;paint-order:stroke;stroke:#fffbec;stroke-width:6px;fill:#1d3b35;stroke-linejoin:round}
@media(max-height:650px) and (orientation:landscape){.visual{max-height:55dvh}.hd,.ops,.groups,.metrics{max-width:600px;margin-inline:auto}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important;animation:none!important;transition:none!important}}
`;
