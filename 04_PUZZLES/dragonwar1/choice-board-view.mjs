import {renderStable} from './runtime.mjs';
export function createView({window,document,scope,send}, {render,level}) {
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
      const message=error||(hint?model.hint(raw):'');
      renderStable(root,stage=>render(stage,level,state,message,{muted:true}));
      root.dataset.phase=state.won?'success':error||state.error?'error':hint?'hint':'interact';
    },
    dispose(){for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
