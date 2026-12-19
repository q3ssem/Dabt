import css from './view/aquatic-forge-style.mjs';
import * as S from './host-state.mjs';
import {rotateMaskCW} from './engine/core.mjs';
import {createAquaticBoardView} from './view/board-view.mjs';
export function createDriver({target,scope,signal,services,verifiedResources}){
 const base=new URL('./',import.meta.url);let s=S.initial(),e=S.engineFor(s),view,shadow,dead=false,stageButtons=[],status,summary,reset,hero;const releases=[];const on=(n,k,f)=>releases.push(scope.listen(n,k,f));
 const snapshot=()=>({...e.snapshot(),stageMeta:S.definition(s,s.active),completedStages:S.PIPE_STAGES.filter(d=>S.completed(s,d)).map(d=>d.id)});
 const paint=(meta={})=>{if(!view)return;const snap=snapshot();view.update(snap,meta);summary.textContent=`${snap.stageMeta.titleAr} · المتصل ${snap.connectedCount}/${snap.totalCount} · التسريب ${snap.poweredLeakPorts} · حركات ${snap.moves}`;status.textContent=snap.isSolved?'اكتمل تدفق الماء دون تسريب.':meta.type==='hint'?meta.hint?.messageAr??'راجع المنافذ المتقابلة.':'دوّر الأنابيب حتى تتصل جميع القطع دون تسريب.';reset.disabled=false;const heroURL=new URL('assets/character/ward_'+(snap.isSolved?'success':meta.type==='hint'?'thinking':'welcome')+'.webp',base).href;if(hero.src!==heroURL)hero.src=heroURL;stageButtons.forEach((b,i)=>{const d=S.PIPE_STAGES[i];b.setAttribute('aria-current',d.id===s.active?'step':'false');b.dataset.done=String(snap.completedStages.includes(d.id));});};
 // W01 R10: keep the historical bank and renderer. Only a confirmed rotation owns audio.
 const tones=new Map(),doc=target.ownerDocument;
 let voice=null,pending=null,variant=0;
 function stopVoice(){
  const old=voice;voice=null;pending=null;
  if(old){old.media.onended=old.media.onerror=old.media.onpause=null;services.audio?.stop()}
 }
 function play(name,gain=1){
  if(dead||signal.aborted||doc.hidden||!services.audio)return;
  stopVoice();
  try{
   let media=tones.get(name);
   if(!media){
    media=new doc.defaultView.Audio();
    media.preload='none';
    const old=name==='hint'||media.canPlayType?.('audio/mp4')==='';
    const fallback=name==='hint'?'hint':name==='stage_finish'?'success':'turn';
    if(old&&name.endsWith('_confirmed'))return;
    media.src=new URL(old?'assets/living_audio/'+fallback+'.wav':'assets/r10/'+name+'.m4a',base).href;
    tones.set(name,media);
   }
   const ticket=voice={name,media};media.volume=gain;
   const finish=ended=>{
    if(voice!==ticket)return;
    const next=ended&&pending;voice=pending=null;
    media.onended=media.onerror=media.onpause=null;
    if(next)play(...next);
   };
   media.onended=()=>finish(true);media.onerror=()=>finish(false);
   media.onpause=()=>{if(media.paused&&!media.ended)finish(false)};
   Promise.resolve(services.audio.play(media)).then(ok=>{if(ok===false)finish(false)},()=>finish(false));
  }catch{stopVoice()}
 }
 function soundTurn(before,after){
  if(after.isSolved&&!before.isSolved){play('stage_finish');return}
  if(!voice?.name.startsWith('turn_')||voice.media.paused)play('turn_0'+(1+variant++%3));
  pending=after.flow.leaks.some((v,j)=>v&~before.flow.leaks[j])?['leak_confirmed',.48]:
   after.flow.powered.some((v,j)=>v&&!before.flow.powered[j])?['flow_confirmed',.66]:null;
 }
 on(doc,'visibilitychange',()=>{if(doc.hidden)stopVoice()});
 on(doc.defaultView,'pagehide',stopVoice);
 return {mount(){if(dead||signal.aborted)return;const doc=target.ownerDocument;shadow=target.attachShadow({mode:'open'});const el=(tag,cls,p,t)=>{const n=doc.createElement(tag);n.className=cls;if(t!==undefined)n.textContent=t;p.append(n);return n;};el('style','',shadow,css.replace(':root',':host')+`\n:host{display:block;width:430px;max-width:100%;min-height:932px;background:#f5efe2;color:#3b3429;font:16px/1.35 system-ui,sans-serif;direction:rtl}.living-shell{padding:36px 16px 24px;display:grid;gap:12px}.living-shell h1{margin:0;font-size:25px}.living-stages{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}.living-stages button,.living-tools button{min-height:44px;border:1px solid #bca481;background:#fffbef;border-radius:8px;font:inherit;color:#503b26}.living-stages button[aria-current=step]{background:#355f54;color:white}.living-stages button[data-done=true]:after{content:' ✓'}.living-tools{display:flex;gap:8px}.living-tools button{flex:1}.af-grid{border:0;border-radius:5px;overflow:visible}.af-cell{border:0;outline:1px solid #9b856925;outline-offset:-1px}.af-cell.is-powered .af-layer-water,.af-leak.is-leaking,.af-grid.is-victory .af-source-hub{animation:none}.af-rotor{will-change:auto}.living-status{min-height:48px;padding:8px;background:#eae5d4}.living-summary{font-size:14px;margin:0}.living-header{display:flex;align-items:center;justify-content:space-between;height:62px}.living-hero{height:62px;width:64px;object-fit:contain}.living-shell *,.living-shell *::before,.living-shell *::after{animation:none!important}.af-rotor{will-change:auto!important}`);const main=el('main','living-shell',shadow);const head=el('header','living-header',main);el('h1','',head,'الأنابيب');hero=el('img','living-hero',head);hero.alt='ورد';const nav=el('nav','living-stages',main);nav.setAttribute('aria-label','المراحل');stageButtons=S.PIPE_STAGES.map(d=>{const b=el('button','',nav,String(d.order));b.type='button';b.setAttribute('aria-label',d.titleAr);on(b,'click',()=>services.dispatch({type:'selectStage',stageId:d.id}));return b});summary=el('p','living-summary',main);const frame=el('div','af-board-frame',main);const board=el('div','af-grid',frame);view=createAquaticBoardView({container:board,assetBase:new URL('assets/copper-r01',base).href,withGlass:false,strictPointerBounds:true,onTileTap:i=>services.dispatch({type:'rotate',index:i})});status=el('div','living-status',main);status.setAttribute('role','status');const tools=el('div','living-tools',main);const hint=el('button','',tools,'تلميح');reset=el('button','',tools,'من جديد');hint.type=reset.type='button';on(hint,'click',()=>services.dispatch({type:'hint'}));on(reset,'click',()=>services.dispatch({type:'reset'}));paint();},
 dispatch(a){if(dead||signal.aborted||!a)return false;let meta={};if(a.type==='selectStage'&&S.byId.has(a.stageId)&&a.stageId!==s.active){stopVoice();s.active=a.stageId;e=S.engineFor(s);meta={type:'stage_change',fullRefresh:true};}else if(a.type==='rotate'){const i=a.index??a.i;const before=e.snapshot();if(!Number.isInteger(i)||i<0||i>=before.masks.length||rotateMaskCW(before.masks[i])===before.masks[i])return {state:S.copy(s)};const res=e.rotateTile(i);if(res.changed){const next=e.snapshot(),x=s.stages[s.active];x.masks=next.masks;x.moves=next.moves;if(next.isSolved)s.proofs[s.active]=next.masks.slice();meta={type:'rotate',dirtyTiles:res.dirtyTiles};soundTurn(before,next);}}else if(a.type==='reset'){stopVoice();s.stages[s.active]=S.fresh(S.definition(s,s.active));e.reset();meta={type:'reset',fullRefresh:true};}else if(a.type==='hint'){const x=s.stages[s.active];x.hints=Math.min(3,x.hints+1);meta={type:'hint',hint:e.getHint()};play('hint');}paint(meta);return {state:S.copy(s)};},snapshot:()=>S.copy(s),isSolved:()=>S.won(s),serialize:()=>S.encode(s),validateState:x=>!!S.decode(x),restore(x){const n=S.decode(x);if(!n)return false;stopVoice();s=n;e=S.engineFor(s);paint({type:'restore',fullRefresh:true});return true;},dispose(){if(dead)return;dead=true;stopVoice();for(const release of releases.reverse())release();view?.dispose();view=null;for(const a of shadow?.getAnimations?.()??[])a.cancel();shadow?.replaceChildren();services.audio?.stop();for(const media of tones.values()){media.pause();media.removeAttribute('src');media.load();}tones.clear();}};
}
