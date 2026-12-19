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
  // The candidate plank is a visual aid only: never save or dispatch while moving.
  let preview, currentPosition=0;
  const closeGesture=()=>{
    const pending=gesture;
    gesture=null;
    if(preview){preview.remove();preview=null;}
    if(pending&&root.hasPointerCapture(pending.id))root.releasePointerCapture(pending.id);
  };
  if(level.number===68){
    const overCanyon=e=>{
      const rect=root.querySelector('.canyon').getBoundingClientRect();
      return e.clientX>=rect.left-10&&e.clientX<=rect.right+10&&e.clientY>=rect.top-10&&e.clientY<=rect.bottom+10;
    };
    scope.listen(root,'pointerdown',event=>{
      if(gesture||!event.isPrimary||event.button!==0)return;
      ignoreClick=false;
      const button=event.target.closest('[data-place]');
      if(button&&!button.disabled)gesture={id:event.pointerId,len:Number(button.dataset.place),x:event.clientX,y:event.clientY,button};
    });
    scope.listen(root,'pointermove',event=>{
      if(!gesture||gesture.id!==event.pointerId)return;
      if(!gesture.moving&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<=12)return;
      if(!gesture.moving){gesture.moving=true;root.setPointerCapture(event.pointerId);}
      if(!overCanyon(event)){preview?.remove();preview=null;return;}
      if(preview)return;
      preview=root.ownerDocument.createElement('div');
      preview.className='span bridge-preview';
      preview.setAttribute('aria-hidden','true');
      Object.assign(preview.style,{left:currentPosition/level.target*100+'%',width:Math.max(0,Math.min(gesture.len,level.target-currentPosition))/level.target*100+'%',opacity:'.55',pointerEvents:'none'});
      const image=gesture.button.querySelector('img').cloneNode(false);image.alt='';preview.append(image);
      root.querySelector('.bridge-track').append(preview);
    });
    scope.listen(root,'pointerup',event=>{
      if(!gesture||gesture.id!==event.pointerId)return;
      const start=gesture;
      closeGesture();
      if(!start.moving)return; // A tap still uses the original click handler, once.
      ignoreClick=true;
      if(overCanyon(event))send({type:'place',len:start.len});
    },true);
    const cancel=e=>{if(gesture&&(!e||gesture.id===e.pointerId)){ignoreClick=!!gesture.moving;closeGesture();}};
    scope.listen(root,'pointercancel',cancel);
    // Switching capture from the original tray image bubbles a lost event to root.
    // Only the root losing its own capture actually cancels this drag.
    scope.listen(root,'lostpointercapture',e=>{if(e.target===root)cancel(e);});
    scope.listen(root.ownerDocument.defaultView,'blur',()=>cancel());
    scope.listen(root.ownerDocument,'visibilitychange',()=>{if(root.ownerDocument.hidden)cancel();});
  }
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      currentPosition=state.pos;
      if(action.type==='reset')closeGesture();
      const hint=action.type==='hint';
      const notice=state.won?'أحسنت! اكتمل التحدي.':error||(hint?model.hint(raw):action.type==='reset'?'بدأت محاولة جديدة.':'');
      const pose=state.won?'success':error?'concerned':hint?'thinking':'welcome';
      for(const animation of root.getAnimations({subtree:true}))animation.cancel();
      render(root,level,state,notice,pose);
      root.dataset.phase=state.won?'success':error?'error':hint?'hint':'interact';
    },
    dispose(){closeGesture();for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
