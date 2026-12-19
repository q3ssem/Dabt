// R02.3 — scoped presentation. Only Host-confirmed completion generates a celebration.
// (icons: approved W12 art below)
import {completionMedia} from './polish-sound.js';
export function syncStageControls(mount,info){
 if(!mount||!info)return;const shadow=mount.querySelector('.puzzle-runtime')?.shadowRoot;if(!shadow)return;
 const open=new Set(info.available),done=new Set(info.completed),idx=info.order.indexOf(info.active);
 for(const sel of shadow.querySelectorAll('select')){
  const opts=[...sel.options];if(opts.length!==info.order.length||!opts.every((o,i)=>o.value===info.order[i]))continue;
  for(const o of opts){if(info.id!=='pz_rush'){const disabled=!open.has(o.value);if(o.disabled!==disabled)o.disabled=disabled;}const flag=String(done.has(o.value));if(o.dataset.mlCompleted!==flag)o.dataset.mlCompleted=flag;}
  if(sel.value!==info.active)sel.value=info.active;
  const area=sel.parentElement;if(area)for(const b of area.querySelectorAll('button')){
   if(b.classList.contains('ml-stage-chip')||info.id==='pz_rush')continue;
   const label=(b.getAttribute('aria-label')||b.dataset.action||b.textContent).trim();
   if(['التالي','المرحلة التالية','next','›'].includes(label))b.disabled=!(info.order[idx+1]&&open.has(info.order[idx+1]));
   if(['السابق','المرحلة السابقة','prev','‹'].includes(label))b.disabled=!(info.order[idx-1]&&open.has(info.order[idx-1]));
  }
 }
 const selector=info.id==='pz_pvalve'?'.ab-stage-btn':info.id==='pz_pipe'?'.living-stages button':null;
 if(selector){const bs=[...shadow.querySelectorAll(selector)];if(bs.length===info.order.length)bs.forEach((b,i)=>{const id=info.order[i];const disabled=!open.has(id),state=done.has(id)?'done':open.has(id)?'open':'locked';if(b.disabled!==disabled)b.disabled=disabled;if(b.dataset.crStageState!==state)b.dataset.crStageState=state;});}
}
export function completionSound(audio,event){if(audio.muted||document.hidden||!['stage','victory'].includes(event))return;try{const media=completionMedia(event);if(media)void audio.play(media);}catch{}}
export function showCompletion(screen,{title,puzzleId,event,stage,onNext,onLibrary,focus=true}){
 if(screen.querySelector('.cr-victory[open]'))return;
 const doc=screen.ownerDocument,dialog=doc.createElement('dialog');dialog.className='cr-victory';dialog.setAttribute('aria-label',event==='victory'?'اكتمل اللغز':'اكتملت المرحلة');
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);n.className=cls;if(text)n.textContent=text;return n};
 /* G5 · W12 MOMENTS OF TRIUMPH: approved seal per event (puzzle solved / stage complete), live Arabic text; shown
    once per completion (the open-dialog guard above is the idempotency guard of M14.11). */
 const mark=doc.createElement('img');mark.className='cr-win-mark g5-win-seal';mark.alt='';mark.width=96;mark.height=96;mark.decoding='async';mark.src=new URL(puzzleId==='pz_aarch'&&event==='victory'?'../../04_PUZZLES/dragonwar1/013/assets/w02-p37/L07_medal.webp':'./art/g5/'+(event==='victory'?'W12_UI_VICTORY_LAUREL_SEAL':'W12_UI_STAGE_CRYSTAL_BADGE')+'.webp',import.meta.url).href;
 const next=stage?.next;const h=el('h2','','أحسنت!'),sub=el('p','cr-win-title',event==='victory'?title+' — اكتمل اللغز':title+' — اكتملت المرحلة '+(stage.order.indexOf(stage.active)+1));
 const receipt=el('p','cr-win-saved','تم حفظ تقدمك');
 const close=()=>{dialog.close?.();dialog.remove();};
 const btn=(label,cls,action)=>{const b=el('button',cls,label);b.type='button';b.addEventListener('click',()=>{close();action?.()});return b;};
 dialog.append(mark,h,sub,receipt);
 if(next&&event!=='victory'){const n=btn('المرحلة التالية','cr-win-primary g5-next-stage',onNext);const c=doc.createElement('img');c.alt='';c.width=30;c.height=30;c.src=new URL('./art/g5/W12_UI_NEXT_STAGE_COMPASS.webp',import.meta.url).href;n.prepend(c);dialog.append(n)}
 dialog.append(btn('متابعة اللعب',next&&event!=='victory'?'cr-win-secondary':'cr-win-primary'),btn('العودة إلى المكتبة','cr-win-secondary',onLibrary));
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 screen.append(dialog);try{dialog.showModal()}catch{dialog.remove();return;}if(focus)dialog.querySelector('button')?.focus({preventScroll:true});
}
