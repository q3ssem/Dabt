export const styles=`
:host{display:block;direction:rtl;min-inline-size:0;color:#183d3b;font:inherit;color-scheme:light}
*{box-sizing:border-box}
[hidden]{display:none!important}
.game{max-width:38rem;margin:auto;padding:3px 5px 9px;display:grid;gap:6px}
.mast,.row,.actions,.pager,.tray,.destination{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.mast{justify-content:space-between}
h3,h4,p{margin:0}
h3{font-weight:700;font-size:clamp(16px,4.1vw,22px);line-height:1.3;font-family:inherit}
button,summary{font:inherit;color:inherit}
button{background:#fbf9ee;border:1px solid #819c8a;border-radius:9px;min-height:44px;min-width:44px;padding:4px 9px;cursor:pointer;line-height:1.18;touch-action:manipulation}
button:hover,button:focus-visible,summary:focus-visible{outline:2px solid #256f66;outline-offset:1px}
button[aria-pressed=true],button[aria-current=true]{background:#e0eee0;border-color:#27644c;box-shadow:inset 0 0 0 1px #27644c}
button:disabled{opacity:.48;cursor:default}
.scene{direction:ltr;position:relative;width:min(100%,clamp(150px,32dvh,330px));margin-inline:auto;aspect-ratio:1;overflow:hidden;isolation:isolate;border-radius:10px}
.scene .ground,.scene .layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.scene .ground{object-fit:contain}
.prop{position:absolute;object-fit:contain;pointer-events:none;transform:translate(-50%,-50%)}
.boat{position:absolute;transform:translate(-50%,-50%);pointer-events:none}
.boat .hull,.boat .guide{position:absolute;object-fit:contain;pointer-events:none}
.boat .hull{inset:0;width:100%;height:100%}
.boat .guide{width:27%;height:66%;left:4%;top:-2%}
.row{justify-content:space-between;font-size:.94em}
.tray{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.tray button{position:relative;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:2px;padding:3px 2px;font-size:.9em;font-weight:600}
.tray button[aria-pressed=true]::before{content:'✓';position:absolute;inset-block-start:0;inset-inline-end:2px;font-size:.78em;color:#1a5d3d}
.tray button[data-conflict=true]{outline:2px dashed #9a4f28}
.tray img{width:24px;height:23px;object-fit:contain}
.destination,.actions{justify-content:center}
.primary{background:#235c4f;border-color:#235c4f;color:white;font-weight:700;padding-inline:1em}
.pager{padding:8px;border:1px solid #aec0a9;border-radius:12px;background:#fffdf4}
.status{font-size:.94em;line-height:1.3;color:#624021;overflow-wrap:anywhere}
.summary{flex:1}.quiet{font-size:.88em}
.rules{padding:4px 7px;background:#f3f5e9;border-radius:7px}.rules ul{margin:3px 0;padding-inline-start:22px}
[data-won=true] .status{color:#185441;font-weight:700}
@media (max-height:710px){.game{gap:3px}.scene{width:min(100%,clamp(148px,24dvh,210px))}.tray button{font-size:.84em}.game .row{font-size:.87em}}
@media (min-width:600px) and (orientation:landscape){.game{grid-template-columns:minmax(130px,32%) 1fr;align-items:start}.mast,.pager,.rules,.status{grid-column:1/-1}.scene{grid-column:1;grid-row:3/span 4;width:100%}.row,.tray,.destination,.actions{grid-column:2}}

/* Open the scene out to the play surface instead of sizing it from 24–32dvh.
   Reduced heights keep the information dock compact, not the painted river. */
.game{position:relative;isolation:isolate;max-inline-size:40rem;padding:6px;gap:5px;border-radius:15px;background:#e7e5cb;overflow:clip}
.identity-art{position:absolute;z-index:-2;inset:0;inline-size:100%;block-size:100%;object-fit:cover;object-position:50% 78%;filter:blur(12px);opacity:.76;pointer-events:none}
.game::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background:linear-gradient(180deg,rgba(251,249,236,.9),rgba(251,249,236,.24) 25%,rgba(247,245,226,.18) 52%,rgba(250,248,233,.94) 71%,#faf7e9)}
.mast,.row{padding:3px 5px;background:rgba(255,253,240,.92);border-radius:8px;gap:4px}
.scene{inline-size:100%;width:100%;max-inline-size:36rem;aspect-ratio:1;border-radius:8px;box-shadow:0 1px 4px #173b342b}
.scene .ground{object-fit:contain}
.boat{transform-origin:50% 65%}
.boat[data-voyage]{will-change:transform}
/* Each square transparent WebP contains a wide, low vessel. Fit its painted
   width to the authored deck; fitting its transparent canvas to the slot height
   shrinks the hull under an otherwise full-size passenger group. */
.boat .hull{inset:auto;left:0;top:50%;width:100%;height:auto;transform:translateY(-50%)}
.boat[data-facing=west] .hull{transform:translateY(-50%) scaleX(-1)}
.boat[data-facing=west] .guide{left:auto;right:4%}
.boat .wake,.boat .ripple{animation:caravan-wash .56s ease-out both}
@keyframes caravan-wash{0%{opacity:0}30%{opacity:.9}100%{opacity:.15}}
.tray{grid-template-columns:repeat(auto-fit,minmax(min(100%,48px),1fr));gap:4px}
.tray button{align-content:center;min-height:44px;line-height:1.2;background:#fffbee}
.tray button[aria-pressed=true]{background:#e3eedc}
.tray button span{white-space:normal;overflow-wrap:break-word}
.destination,.actions{gap:5px}
.status{padding-inline:4px;background:rgba(255,253,240,.9);border-radius:5px}
@media(max-height:710px){.game{gap:3px;padding:3px}.mast,.row{padding:2px 3px}.tray{gap:3px}}
@media(min-width:600px) and (orientation:landscape){
 .game{grid-template-columns:minmax(0,48%) minmax(0,1fr)}
 .scene{grid-column:1;grid-row:3/span 4;inline-size:min(100%,calc(100dvh - 54px));align-self:start}
 .row,.tray,.destination,.actions{grid-column:2}
}


.tray button{display:grid;grid-template-columns:auto auto;grid-template-rows:auto auto;align-content:center;align-items:center;justify-content:center;column-gap:2px;row-gap:0;font-size:clamp(13px,3.6vw,16px);font-weight:600}
.tray .cargo-name{grid-column:1/-1;line-height:1.15;min-width:0}
.tray .cargo-weight{font-weight:700;font-size:.8em;color:#445b41}
.tray .cargo-icon{height:20px;width:22px;max-width:100%}
.helm{display:flex;align-items:center;justify-content:center;gap:5px 10px;flex-wrap:wrap}
.helm .destination,.helm .actions{gap:4px}
@media(max-height:710px){.helm{column-gap:5px}.helm button{padding-inline:6px}.tray button{padding-block:2px}}
@media(min-width:600px) and (orientation:landscape){.helm{grid-column:2}}
@media(prefers-reduced-motion:reduce){*,*::after{transition:none!important;animation:none!important}}
`;
