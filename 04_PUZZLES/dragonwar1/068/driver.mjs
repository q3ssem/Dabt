import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {render} from './authored-view.js';
import {createEngine} from './engine.js';
import {replayModel} from '../replay-model.mjs';
const replay=replayModel({
  create:()=>createEngine(level),
  hint:engine=>engine.hint(),
  act(engine,action){
    const result=engine.dispatch(action.type==='source-undo'?{type:'undo'}:action);
    const problem=level.number===66?'الترتيب غير صحيح؛ راجع العلاقات الزمنية.':
      level.number===67?'النمط غير مطابق أو عدد البذور غير صحيح.':'لا يوجد عمود ارتكاز في الموضع.';
    return {accepted:result.ok,state:engine,error:result.error?problem:undefined,message:problem};
  }
},level);
const model={...replay,snapshot:raw=>replay.snapshot(raw)?.snapshot(),won:raw=>replay.snapshot(raw)?.snapshot().won===true};

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'068',base:new URL('./',import.meta.url),
  createView:context=>createView(context,{render,level})
});

function createView({window,document,scope,send}, {render,level}) {
  const root=document.getElementById('app');
  const model=window.Engine;
  let gesture;
  let ignoreClick=false;
  scope.listen(root,'click',event=>{
    if(ignoreClick){ignoreClick=false;if(event.detail!==0)return;}
    const button=event.target.closest('button');
    if(!button||button.disabled)return;
    const data=button.dataset;
    if('hint'in data)send({type:'hint'});
    else if('reset'in data)send({type:'reset'});
    else if('pick'in data)send({type:'pick',id:data.pick});
    else if('seed'in data)send({type:'seed',i:Number(data.seed)});
    else if('send'in data)send({type:'send'});
    else if('place'in data)send({type:'place',len:Number(data.place)});
    else if('undo'in data)send({type:'source-undo'});
  });
  if(level.number===68){
    scope.listen(root,'pointerdown',event=>{
      ignoreClick=false;
      const button=event.target.closest('[data-place]');
      if(button&&!button.disabled)gesture={id:event.pointerId,len:Number(button.dataset.place),x:event.clientX,y:event.clientY};
    });
    scope.listen(root,'pointermove',event=>{
      if(!gesture||gesture.id!==event.pointerId)return;
      if(Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>12){
        gesture.moving=true;
        if(!root.hasPointerCapture(event.pointerId))root.setPointerCapture(event.pointerId);
      }
    });
    scope.listen(root,'pointerup',event=>{
      if(!gesture||gesture.id!==event.pointerId)return;
      const start=gesture;
      gesture=null;
      if(!start.moving)return;
      ignoreClick=true;
      const rect=root.querySelector('.canyon').getBoundingClientRect();
      if(event.clientX>=rect.left-10&&event.clientX<=rect.right+10&&event.clientY>=rect.top-10&&event.clientY<=rect.bottom+10){
        send({type:'place',len:start.len});
      }
    },true);
    const cancel=e=>{if(gesture?.id===e.pointerId){gesture=null;ignoreClick=false}};scope.listen(root,'pointercancel',cancel);scope.listen(root,'lostpointercapture',cancel);
  }
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      if(action.type==='reset')gesture=null;
      const hint=action.type==='hint';
      const notice=state.won?'أحسنت! اكتمل التحدي.':error||(hint?model.hint(raw):action.type==='reset'?'بدأت محاولة جديدة.':'');
      const pose=state.won?'success':error?'concerned':hint?'thinking':'welcome';
      for(const animation of root.getAnimations({subtree:true}))animation.cancel();
      render(root,level,state,notice,pose);
      root.dataset.phase=state.won?'success':error?'error':hint?'hint':'interact';
    },
    dispose(){gesture=null;for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
