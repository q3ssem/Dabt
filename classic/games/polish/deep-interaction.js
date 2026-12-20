/* Dragging delegates to the authored button handlers. Geometry, answers,
   attempt limits and saved game state stay owned by each existing engine. */
(() => {
 const id=new URLSearchParams(location.search).get('game'),stage=document.getElementById('stage');
 const configs={
  mmap:{source:'.mmtray .mmt',target:'.mmg .mmc:not(.anc)',host:'#mmw',help:'اسحب العنصر إلى مكانه، أو المس العنصر ثم الخانة.'},
  dx_pack:{source:'.dx-plank.free',target:'.dx-gap.active',host:'.dx-board',help:'اسحب اللوح إلى الفجوة المضيئة، أو المسه لوضعه.'},
  dx_balance:{source:'.dx-row .dx-tile:not(.selected)',target:'.dx-board>svg',host:'.dx-board',help:'اسحب الوزن إلى الميزان، أو المسه لإضافته وإزالته.'},
  deduce:{source:'#qo>.opt',target:'.deduction-question',host:'#qp',help:'اسحب من مقبض البطاقة إلى مساحة الاستنتاج، أو المس الإجابة.'}
 };
 const cfg=configs[id];if(!cfg)return;
 const grip='<svg viewBox="0 0 20 28" aria-hidden="true"><g fill="currentColor"><circle cx="6" cy="6" r="2"/><circle cx="14" cy="6" r="2"/><circle cx="6" cy="14" r="2"/><circle cx="14" cy="14" r="2"/><circle cx="6" cy="22" r="2"/><circle cx="14" cy="22" r="2"/></g></svg>';
 let drag=null,ghost=null,skipClickUntil=0,scheduled=false;
 function finish(){ghost?.remove();ghost=null;drag=null;stage.querySelectorAll('.deep-drop-ready').forEach(e=>e.classList.remove('deep-drop-ready'));}
 function bind(){
  scheduled=false;
  for(const source of stage.querySelectorAll(cfg.source)){
   if(source.dataset.deepDrag)continue;source.dataset.deepDrag='true';
   const handle=document.createElement('span');handle.className='deep-grip';handle.innerHTML=grip;handle.setAttribute('aria-hidden','true');handle.title='اسحب';source.append(handle);
   handle.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||source.disabled||DX.clock.paused())return;
    drag={pointer:e.pointerId,source,x:e.clientX,y:e.clientY,moved:false,raw:source.dataset.e};
    try{handle.setPointerCapture?.(e.pointerId);}catch{}e.stopPropagation();
   };
  }
  const host=stage.querySelector(cfg.host);
  if(host&&stage.querySelector(cfg.source)&&!host.querySelector('.deep-help')){const help=document.createElement('p');help.className='deep-help';help.textContent=cfg.help;host.append(help);}
 }
 const observer=new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(bind);}});observer.observe(stage,{childList:true,subtree:true});
 function move(e){
  if(!drag||e.pointerId!==drag.pointer)return;
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<9)return;
  e.preventDefault();
  if(!ghost){ghost=drag.source.cloneNode(true);ghost.removeAttribute('id');ghost.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));ghost.querySelector('.deep-grip')?.remove();ghost.className='deep-drag-ghost';ghost.setAttribute('aria-hidden','true');document.getElementById('play').append(ghost);stage.querySelectorAll(cfg.target).forEach(n=>n.classList.add('deep-drop-ready'));}
  drag.moved=true;ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
 }
 function up(e){
  if(!drag||e.pointerId!==drag.pointer)return;
  const d=drag,target=document.elementFromPoint(e.clientX,e.clientY)?.closest(cfg.target);
  const valid=d.moved&&target&&stage.contains(target)&&!DX.clock.paused();
  finish();if(!valid)return;
  e.preventDefault();
  if(id==='mmap'){
   const index=target.dataset.i,source=[...stage.querySelectorAll(cfg.source)].find(n=>n.dataset.e===d.raw);
   source?.click();stage.querySelector('.mmc[data-i="'+index+'"]:not(.anc)')?.click();
  }else if(d.source.isConnected)d.source.click();
  skipClickUntil=performance.now()+350;
 }
 const click=e=>{if(performance.now()<skipClickUntil&&e.isTrusted&&e.target.closest(cfg.source+', '+cfg.target)){e.preventDefault();e.stopImmediatePropagation();}};
 document.addEventListener('pointermove',move,{passive:false});document.addEventListener('pointerup',up,{capture:true});document.addEventListener('pointercancel',finish);document.addEventListener('click',click,true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')finish();});
 addEventListener('pagehide',()=>{observer.disconnect();finish();document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',finish);document.removeEventListener('click',click,true);},{once:true});bind();
})();
