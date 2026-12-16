import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {render,diaryPages} from './authored-view.js';
import {create} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const engine=create(level);
  return {...engine, snapshot:()=>({...engine.snapshot(),solved:engine.isSolved(),verification:engine.verify()}),
    dispatch:action=>({ok:action.type==='check'||engine.dispatch(action),error:'الحركة غير متاحة.'})};
}});

export const createDriver=options=>createLegacyDriver({...options,services:{...options.services,audio:undefined}},{
  E:model,number:'046',base:new URL('./',import.meta.url),offlineAssets:diaryPages,createView:context=>createView(context,{render,level})
});

function createView({ window, document, scope, send, assetURL }, { render, level }) {
  const root=document.getElementById('app');
  const model=window.Engine;
  const ui={selected:-1,status:'start',message:'',sound:false};
  let down;
  let suppress=false;
  let state;
  const animations=new Set();
  function stopMotion(){for(const a of animations)a.cancel();animations.clear();}
  function motionAllowed(){
    const doc=root.ownerDocument,win=doc.defaultView;
    return !doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function paint(){
    render(root,level,state,ui,assetURL);
    root.dataset.phase=ui.status;
  }
  scope.listen(root,'click',event=>{
    if(suppress){suppress=false;if(event.detail!==0)return;}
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
  scope.listen(root.ownerDocument,'visibilitychange',()=>{if(root.ownerDocument.hidden){stopMotion();down=null;suppress=false;}});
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
      const next=model.snapshot(raw);
      const moved=action.type==='swap'&&!error&&state?.order.some((v,i)=>v!==next.order[i]);
      if(action.type==='reset'||action.type==='restore'){down=null;suppress=false;}
      if(moved||action.type==='reset'||action.type==='restore')stopMotion();
      const before=moved&&motionAllowed()
        ?new Map([...root.querySelectorAll('[data-fragment]')].map(card=>[card,card.getBoundingClientRect().top])):null;
      state=next;
      ui.selected=-1;
      ui.status=state.solved?'success':error||action.type==='check'?'error':action.type==='hint'?'hint':action.type==='reset'?'reset':'interact';
      ui.message=state.solved?'أُثبت الاستدلال؛ انفتح الطريق.':error||
        (ui.status==='hint'?model.hint(raw):ui.status==='error'?(state.verification==='incomplete'?'أكمل تحديد الفرضية أولًا.':'الفرضية الحالية لا تحقق الشروط. راجع العلاقات.'):
         ui.status==='reset'?'بدأت محاولة جديدة.':' ');
      paint();
      if(before){
        const scale=root.getBoundingClientRect().width/root.offsetWidth||1;
        for(const [card,top] of before){
          const dy=(top-card.getBoundingClientRect().top)/scale;
          if(Math.abs(dy)<=1)continue;
          const a=card.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],
            {duration:140,easing:'cubic-bezier(.25,.65,.3,1)'});
          animations.add(a);a.finished.then(()=>animations.delete(a),()=>animations.delete(a));
        }
      }
    },
    dispose(){stopMotion();down=null;root.replaceChildren();}
  };
}
