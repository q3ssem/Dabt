// MINDLAB VI — G5 polish, applied to every puzzle engine from the shell (Work register, 177 recommendations,
// common layer). It never touches engine logic, rules, timers or saves: it only names the engine's own controls
// (data-g5-ctrl) so the approved control art (W05 undo/restart/check; W12 hint lantern per the W13 binding map, GAMEPLAY) and the shared press / selection / drag feedback can reach them.
const ART=name=>new URL('./art/g5/'+name+'.webp',import.meta.url).href;
const KIND=[[/^(تلميح|التلميح|hint)$/i,'hint'],[/^(تراجع|تراجع خطوة|undo)$/i,'undo'],[/^(إعادة|إعادة البدء|من جديد|ابدأ من جديد|إعادة المحاولة|reset|restart|again)$/i,'restart'],[/^(تحقّق|تحقق|تحقق من الحل|check)$/i,'check']];
const IDS={hint:'hint',undo:'undo',reset:'restart',restart:'restart',again:'restart',check:'check'};
export const POLISH_CSS=`
[data-g5-ctrl]{display:inline-flex;align-items:center;justify-content:center;gap:6px}
[data-g5-ctrl]::before{content:'';inline-size:22px;block-size:22px;flex:none;background:center/118% no-repeat;-webkit-mask:radial-gradient(circle,#000 62%,transparent 64%);mask:radial-gradient(circle,#000 62%,transparent 64%)}
[data-g5-ctrl=hint]::before{background-image:url(${ART('W12_UI_HINT_LANTERN_EMBLEM')});background-size:contain;-webkit-mask:none;mask:none}
[data-g5-ctrl=undo]::before{background-image:url(${ART('W05_CTRL_UNDO')})}
[data-g5-ctrl=restart]::before{background-image:url(${ART('W05_CTRL_RESTART')})}
[data-g5-ctrl=check]::before{background-image:url(${ART('W05_CTRL_CHECK')})}
:is(button,[role=button]):not(:disabled){transition:scale 120ms cubic-bezier(.22,1,.36,1),box-shadow 120ms;-webkit-tap-highlight-color:transparent}
:is(button,[role=button]):not(:disabled):active{scale:.96}
:is(button,[role=button],[tabindex]):focus-visible{outline:3px solid #C59B38;outline-offset:2px}
:is([aria-pressed=true],[aria-selected=true]):not([role=tab]){box-shadow:0 0 0 3px #C59B38}
:is([draggable=true],[data-drag],[data-draggable]){cursor:grab}
:is([draggable=true],[data-drag],[data-draggable]):active{cursor:grabbing}
/* Keep absolute board controls centered while they are pressed. */
@media (prefers-reduced-motion:reduce){:is(button,[role=button]){transition:none!important}:is(button,[role=button]):active{scale:none!important}}
:host-context(html[data-motion=reduce]) :is(button,[role=button]){transition:none!important}
:host-context(html[data-motion=reduce]) :is(button,[role=button]):active{scale:none!important}
`;
function tag(root){
 for(const b of root.querySelectorAll('button,[role=button]')){
  if(b.dataset.g5Ctrl)continue;
  // Only plain text controls: a button that draws its own picture or pseudo-element (a lock face, a tile) is
  // part of the board and keeps the engine's look untouched.
  if(b.querySelector('img,svg,canvas,div,span span')||b.children.length>1)continue;
  const pseudo=getComputedStyle(b,'::before').content;if(pseudo&&pseudo!=='none'&&pseudo!=='normal')continue;
  const id=(b.id||b.dataset.action||b.dataset.test||'').toLowerCase();
  let kind=IDS[id]??null;
  if(!kind){const label=(b.getAttribute('aria-label')||b.textContent||'').trim().replace(/\s+/g,' ');for(const [re,k] of KIND)if(re.test(label)){kind=k;break}}
  if(kind)b.dataset.g5Ctrl=kind;
 }
}
// Watches every shadow root of the mounted runtime: engines rebuild their toolbars between stages.
export function polishControls(mount){
 const observers=[];
 const visit=n=>n.querySelectorAll('*').forEach(e=>{const r=e.shadowRoot;if(!r||r.__g5)return;r.__g5=1;tag(r);const o=new MutationObserver(()=>tag(r));o.observe(r,{childList:true,subtree:true});observers.push([o,r]);visit(r)});
 try{visit(mount)}catch{}
 return ()=>{for(const [o,r] of observers){o.disconnect();delete r.__g5}};
}
