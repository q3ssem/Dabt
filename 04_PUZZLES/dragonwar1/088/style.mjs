export const styles=`
:host{display:block;max-width:46rem;margin-inline:auto;color:#223b37;font:inherit;direction:rtl}
*,*:before,*:after{box-sizing:border-box}section{margin-block:.75rem}h3,h4,p{margin:.35rem 0}
.atlas-mast{display:flex;align-items:center;gap:.5rem}.atlas-mast img{width:42px;height:42px;object-fit:contain}
.atlas-scene{position:relative;margin:auto;width:100%;max-width:42rem;aspect-ratio:1;direction:ltr}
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
/* Navigational chrome stays compact; the undistorted stage painting owns the playing surface. */
:host{--atlas-ink:#173d35;--atlas-gold:#8d6e32;display:block;max-width:43rem}
[data-atlas-active]{position:relative;display:flow-root;isolation:isolate;margin:.3rem auto .8rem;padding:0 min(.5rem,1.5vw) .65rem;color:var(--atlas-ink)}
.atlas-mast{min-height:52px;border-block-end:1px solid #a9864b99;padding:.35rem .65rem;isolation:isolate;position:relative;overflow:hidden;background:#f6edda}
.atlas-mast:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(to left,#fbf5e8 14%,#fbf5e8dc 49%,#f5eedc36 100%),var(--atlas-coast,none);background-position:center,center 12%;background-size:cover}
.atlas-mast h3{margin:0;line-height:1.35;color:#184c42}.atlas-lead{font-size:.88rem;line-height:1.5}
.atlas-stage-fold{display:inline-block;max-width:100%;margin-block:.1rem .3rem}.atlas-stage-fold summary{display:list-item;list-style-position:inside;font:inherit;font-weight:650;width:max-content;max-width:100%;min-height:44px;align-content:center;cursor:pointer;padding:.25rem .5rem;border-radius:.4rem;color:#17574a}.atlas-stage-fold summary:focus-visible{outline:3px solid #156b49}.atlas-stage-fold[open]{display:block}
.atlas-scene{width:calc(100% + 2 * min(.5rem,1.5vw));margin-inline:calc(0px - min(.5rem,1.5vw));max-width:none;background:#ece2c7;overflow:hidden;border-radius:.6rem;box-shadow:0 1px 4px #31281833;margin-block-end:.5rem;isolation:isolate}
@media (min-width:340px) and (max-width:480px){.atlas-scene{width:calc(100% + 2 * min(.5rem,1.5vw) + 16px);margin-inline:calc(-8px - min(.5rem,1.5vw))}}
@media (orientation:landscape) and (max-height:560px){.atlas-scene{width:min(100%,min(30rem,112svh));margin-inline:auto}.atlas-mast{min-height:44px}.atlas-mast img{width:36px;height:36px}}
.atlas-bar{margin-block:.3rem .6rem}.atlas-panel{display:flow-root}.atlas-panel[hidden],.atlas-won[hidden]{display:none}
.atlas-mark{position:absolute;pointer-events:none;inset:3%;z-index:2;border:2px solid #276a56;border-radius:50%;animation:atlas-mark-pulse .42s cubic-bezier(.22,.68,.21,1) both}.atlas-mark-miss{border-style:dashed;border-color:#944827}.atlas-mark-treasure{border:3px double #705415;background:#ffe29244;animation-duration:.58s}
@keyframes atlas-mark-pulse{0%{opacity:0;transform:scale(.58)}22%{opacity:1}78%{opacity:.88;transform:scale(.98)}100%{opacity:0;transform:scale(1)}}
@media(prefers-reduced-motion:reduce){.atlas-mark{display:none;animation:none}}
@media(prefers-reduced-transparency:reduce),(forced-colors:active){.atlas-mast:before{display:none}}
@media (prefers-reduced-motion: reduce){*{scroll-behavior:auto!important}}
`;
