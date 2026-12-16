import level from './definition.mjs';
import {render} from './authored-view.js';
import {createLegacyDriver} from '../runtime.mjs';
import {create} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const engine=create(level);
  return {...engine, snapshot:()=>({...engine.snapshot(),solved:engine.isSolved(),verification:engine.verify()}),
    dispatch:action=>({ok:action.type==='check'||engine.dispatch(action),error:'الحركة غير متاحة.'})};
}});

const base=new URL('./',import.meta.url);
const countsByEvent={swap:2,accuse:2,reject:2,hint:2,won:1};
const pathFor=(event,i)=>'assets/w03-r26/audio/'+event+'_0'+i+'.m4a';
const pins=Object.entries(countsByEvent).flatMap(([event,n])=>Array.from({length:n},(_,i)=>pathFor(event,i+1)));
export function createDriver(options){
  const {target,services,signal,verifiedResources}=options, doc=target.ownerDocument, audio=services.audio;
  const supports=Boolean(audio&&doc.createElement('audio').canPlayType('audio/mp4; codecs="mp4a.40.2"'));
  const verified=new Map(),channels=new Map(),visitCounters=Object.create(null);
  const absolute=path=>new URL(path,base);
  let enabled=supports&&!verifiedResources;
  const audible=()=>{
    if(!audio||signal.aborted||audio.muted||doc.hidden)return false;
    const control=target.closest('[data-cr-page=puzzle]')?.querySelector('[data-audio-toggle]');
    return control?.getAttribute('aria-pressed')==='true'&&control.dataset.cueEffects!=='off';
  };
  // Exclusive B through the existing leased AudioService. A remains puzzleTone(044)
  // from the original shared driver when AAC selection or an authenticated pin fails.
  const route={get muted(){return enabled||!audible()},play:clip=>!enabled&&audible()?audio.play(clip):undefined,stop:()=>audio?.stop()};
  const driver=createLegacyDriver({...options,services:{...services,audio:route}},{
    E:model,number:'044',base,createView:context=>createView(context,{render,level})
  });
  async function mount(){
    if(supports&&verifiedResources&&pins.every(path=>verifiedResources.has(absolute(path)))){
      try{
        for(const path of pins){
          if(signal.aborted)return;
          verified.set(path,await verifiedResources.url(absolute(path),signal));
        }
        enabled=true;
      }catch(error){verified.clear();if(signal.aborted)return}
    }
    if(!signal.aborted)return driver.mount();
  }
  function cue(event){
    if(!audible())return;
    const n=(visitCounters[event]??0)%countsByEvent[event]+1,path=pathFor(event,n);
    let clip=channels.get(path);
    if(!clip){
      const url=verifiedResources?verified.get(path):absolute(path).href;
      if(!url)return;
      clip=doc.createElement('audio');clip.preload='none';clip.src=url;channels.set(path,clip);
    }
    visitCounters[event]=n;
    void audio.play(clip);
  }
  return {...driver,mount,
    dispatch(action){
      if(!enabled||!action||typeof action!=='object')return driver.dispatch(action);
      const before=model.snapshot(driver.snapshot());
      if(action.type==='reset')audio?.stop();
      const result=driver.dispatch(action);
      if(!result||before.solved||action.type==='reset')return result;
      const next=model.snapshot(result.state);
      if(next.solved)cue('won');
      else if(action.type==='check')cue('reject');
      else if(action.type==='hint')cue('hint');
      else if(!result.error&&action.type==='swap'&&next.order.some((value,i)=>value!==before.order[i]))cue('swap');
      else if(!result.error&&action.type==='liar'&&next.liar!==before.liar)cue('accuse');
      return result;
    },
    restore(saved){audio?.stop();return driver.restore(saved)},
    dispose(){
      try{driver.dispose()}
      finally{
        for(const c of channels.values()){c.pause();c.removeAttribute('src');c.load()}
        channels.clear();verified.clear();
      }
    }
  };
}

// Local stable renderer; shared views untouched.
function createView({ window, document, scope, send }, { render, level }) {
  const root=document.getElementById('app');
  const model=window.Engine;
  const ui={selected:-1,status:'start',message:'',sound:false};
  let down;
  let suppress=false;
  let state;
  function paint(){
    render(root,level,state,ui);
    root.dataset.phase=ui.status;
  }
  scope.listen(root,'click',event=>{
    if(suppress){suppress=false;return;}
    const button=event.target.closest('button');
    if(!button||button.disabled) return;
    const d=button.dataset;
    if(d.swap!==undefined){
      const i=Number(d.swap);
      if(ui.selected===-1||ui.selected===i){
        ui.selected=ui.selected===i?-1:i;
        ui.message=ui.selected===-1?'':'المس الموضع الذي تريد التبديل معه.';
        paint();
      }else send({type:'swap',a:ui.selected,b:i});
    } else if(d.liar!==undefined) send({type:'liar',i:Number(d.liar)});
    else if(d.door!==undefined) send({type:'door',i:Number(d.door)});
    else if(d.truth!==undefined) {
      const i=Number(d.truth);
      send({type:'truth',i,value:(state.truth[i]+1)%3});
    } else if(d.action==='verify') send({type:'check'});
    else if(d.action==='hint'||d.action==='reset') send({type:d.action});
  });
  scope.listen(root,'pointerdown',event=>{
    suppress=false;
    const button=event.target.closest('[data-swap]');
    if(button&&!button.disabled) down={id:event.pointerId,i:Number(button.dataset.swap),x:event.clientX,y:event.clientY};
  });
  scope.listen(root,'pointercancel',()=>{down=null;suppress=false;});
  scope.listen(root,'pointerup',event=>{
    if(!down||down.id!==event.pointerId)return;
    const start=down;
    down=null;
    if(Math.hypot(event.clientX-start.x,event.clientY-start.y)<15)return;
    const button=document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-swap]');
    if(button&&Number(button.dataset.swap)!==start.i){
      suppress=true;
      send({type:'swap',a:start.i,b:Number(button.dataset.swap)});
    }
  });
  return {
    setState(raw,action,error){
      const prior=state?.order;
      state=model.snapshot(raw);
      ui.selected=-1;
      ui.status=state.solved?'success':error||action.type==='check'?'error':action.type==='hint'?'hint':action.type==='reset'?'reset':'interact';
      ui.message=state.solved?'أُثبت الاستدلال؛ انفتح الطريق.':error||
        (ui.status==='hint'?model.hint(raw):ui.status==='error'?(state.verification==='incomplete'?'أكمل تحديد الفرضية أولًا.':'الفرضية الحالية لا تحقق الشروط. راجع العلاقات.'):
         ui.status==='reset'?'بدأت محاولة جديدة.':' ');
      paint();
      if(!error&&action.type==='swap'&&prior&&state.order.some((event,i)=>event!==prior[i])){
        root.querySelectorAll('.folio-swap').forEach(tile=>tile.classList.remove('folio-swap'));// root.getAnimations({subtree:true}).forEach(animation=>{if(animation.animationName==='w03FolioSwap')animation.cancel()});
        for(const i of [action.a,action.b]){
         const tile=root.querySelector('[data-swap="'+i+'"]');
         tile?.classList.remove('folio-swap');if(tile)void tile.offsetWidth;tile?.classList.add('folio-swap');
        }
      }
    },
    dispose(){down=null;root.replaceChildren();}
  };
}
