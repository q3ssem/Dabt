import {art} from './assets.js';
import {meta,leaderArt} from './story.js';
import {createSession} from './session.js';
// The host owns persistence and progression. No direct writes or rewards in this driver.
export function makeDriver(E,V,index,{target,scope,signal,services}){
 const session=createSession(E,index),m=meta[index];let disposed=false,mounted=false;
 const button=(id,label,cls='',aria='')=>`<button type="button" data-action="${id}" class="${cls}" ${aria?`aria-label="${aria}"`:''}>${label}</button>`;
 const render=()=>{if(disposed||signal?.aborted||!mounted)return;const v=session.model();target.innerHTML=`<div class="puzzle-surface" dir="rtl"><img class="sea-edge" src="${art('01-coral')}" alt=""><div class="leader-note"><img src="${art(leaderArt[index])}" alt="${m.leader}"><p class="lead"><b>${m.leader}</b> · «${m.entry}»</p></div>${V.render(v.state,{button,selection:v.selection,art})}<div class="status ${v.kind}" role="status">${v.message||(v.won?'تم استلام الأثر.':'ابدأ باللمس.')}</div>${v.won?`<p class="reward">${m.outcome}</p>`:''}<div class="actions">${button('hint','تلميح')}${button('undo','تراجع')}${button('reset','إعادة')}</div></div>`;};
 const listener=e=>{const b=e.target.closest('[data-action]');if(!b||!target.contains(b)||disposed||signal?.aborted)return;const id=b.dataset.action;const action=['hint','undo','reset'].includes(id)?{type:id}:{type:'touch',id};const C=target.ownerDocument.defaultView.CustomEvent;target.dispatchEvent(new C('b01:action',{bubbles:true,detail:action}));};
 const dispose=()=>{if(disposed)return;disposed=true;target.removeEventListener('click',listener);services?.audio?.stop();target.replaceChildren();};
 return {mount(){if(disposed||signal?.aborted)return;if(!mounted){mounted=true;if(scope?.listen)scope.listen(target,'click',listener);else target.addEventListener('click',listener);}render();},dispose,snapshot:session.snapshot,isSolved:session.isSolved,validateState:session.validateState,serialize:session.serialize,restore(x){session.restore(x);render();},dispatch(a){if(disposed||signal?.aborted)return false;const r=session.dispatch(a);render();if(r.signal&&services?.audio){try{const Audio=target.ownerDocument.defaultView.Audio;void services.audio.play(new Audio(art('audio-'+r.signal)));}catch{}}return r;}};
}
