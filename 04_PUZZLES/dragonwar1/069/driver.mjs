import level from './definition.mjs';
import {createLegacyDriver} from '../runtime.mjs';
import {render} from './authored-view.js';
import {createEngine} from './engine.js';
import {factoryModel} from '../factory-model.mjs';
const model=factoryModel({createEngine(){
  const engine=createEngine(level);
  return {...engine,isSolved:()=>engine.snapshot().won,
    dispatch:action=>({ok:engine.dispatch(action),error:'راجع الخانات أو عدد مرات الاختيار.'})};
}});

export const createDriver=options=>createLegacyDriver(options,{
  E:model,number:'069',base:new URL('./',import.meta.url),
  createView:context=>createView(context,{render,level})
});

function createView({window,document,scope,send}, {render,level}) {
  const root=document.getElementById('app');
  const model=window.Engine;
  scope.listen(root,'click',event=>{
    const button=event.target.closest('[data-action]');
    if(!button||button.disabled)return;
    const [type,a,b]=button.dataset.action.split(':');
    if(type==='sound')return;
    send(type==='loot'?{type:'pick',i:Number(a),v:Number(b)}:
      type==='undo'?{type:'undo',i:Number(a)}:type==='pick'?{type:'pick',v:Number(a)}:{type});
  });
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      const hint=action.type==='hint';
      const message=action.type==='restore'?'':error||(hint?model.hint(raw):'');
      render(root,level,state,message,{muted:true});
      root.dataset.phase=state.won?'success':message&&!hint||state.error?'error':hint?'hint':'interact';
    },
    dispose(){for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
