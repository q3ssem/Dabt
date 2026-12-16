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

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'044',base,
  createView: context=>createView(context,{render,level})
});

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
