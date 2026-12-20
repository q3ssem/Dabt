export const styles=`
:host{display:block;max-width:46rem;margin-inline:auto;color:#223b37;font:inherit;direction:rtl}
*,*:before,*:after{box-sizing:border-box}section{margin-block:.75rem}h3,h4,p{margin:.35rem 0}
.atlas-mast{display:flex;align-items:center;gap:.5rem}.atlas-mast img{width:42px;height:42px;object-fit:contain}
.atlas-scene{position:relative;margin:auto;width:100%;max-width:min(430px,56dvh);aspect-ratio:1;direction:ltr}
.atlas-scene>.ground{position:absolute;width:100%;height:100%;object-fit:contain;border-radius:.5rem}
.atlas-grid{position:absolute;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));grid-template-rows:repeat(6,minmax(0,1fr));direction:ltr}
.atlas-grid button{position:relative;display:grid;place-items:center;min-width:0;min-height:0;width:100%;height:100%;padding:0;border:1px solid #fff5;background:transparent;cursor:pointer;border-radius:0}
.atlas-grid button[aria-pressed=true]{outline:3px solid #10452b;outline-offset:-3px;background:#fff4}
.atlas-grid button.wrong{outline:3px solid #9f3219;outline-offset:-3px}
.atlas-grid button img{position:absolute;pointer-events:none;object-fit:contain}.atlas-grid button:focus-visible{z-index:1;outline:3px solid #ffe09b;outline-offset:-3px}
.atlas-action,.atlas-choice{font:inherit;min-height:44px;padding:.3rem .65rem;border:1px solid #467068;border-radius:.5rem;background:#fffdf6;color:#173b35;cursor:pointer}
.atlas-action:disabled{opacity:.65;cursor:default}.atlas-action:focus-visible,.atlas-choice:focus-visible{outline:3px solid #156b49;outline-offset:2px}
.atlas-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.35rem .55rem}.atlas-panel{padding:.6rem;border:1px solid #698c79;border-radius:.55rem;background:#fffdf6}
.atlas-evidence{width:62px;height:62px;object-fit:contain;float:inline-start;margin-inline-end:.45rem}.atlas-status{min-height:1.6em;color:#2a483e}
.atlas-choose{display:flex;gap:.45rem;flex-wrap:wrap;align-items:center}.atlas-choose label{white-space:nowrap}
.atlas-stage-menu{display:flex;flex-wrap:wrap;gap:.35rem;margin-block:.6rem}.atlas-stage-tile{min-width:44px}.atlas-stage-tile[aria-current=true]{background:#164f47;color:white}.atlas-journal li{margin-block:.4rem}.atlas-won{color:#14543e}
@media (prefers-reduced-motion: reduce){*{scroll-behavior:auto!important}}
`;
