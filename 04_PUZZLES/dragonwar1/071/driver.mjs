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

const artFiles=['captain_portrait.png','sailor_portrait.png','leader_success.png','leader_thinking.png','leader_welcome.png',...level.colors.map((c,i)=>'sack_'+i+'_'+c+'.png')].map(x=>'assets/'+x);
export const createDriver=options=>createLegacyDriver(options.verifiedResources?.nativeOffline===false?{...options,verifiedResources:undefined}:options,{
  E:model,number:'071',base:new URL('./',import.meta.url),
  offlineAssets:artFiles,
  createView:context=>createView(context,{render,level,resources:options.verifiedResources})
});

function createView({window,document,scope,send,signal,assetURL}, {render,level,resources}) {
  const root=document.getElementById('app');
  const model=window.Engine;
  // Native offline receives materialized pinned art. Online only recover images that
  // actually fail; never delay the initial board on downloading all artwork.
  const recovered=new Map(),pending=new Map(),attempted=new WeakMap();
  const resolveArt=name=>recovered.get(name)??assetURL('assets/'+name);
  const originalNames=new Map(artFiles.map(p=>[assetURL(p),p.slice(7)]));
  const recover=async image=>{
   if(signal.aborted||!resources||resources.nativeOffline!==false||image.tagName!=='IMG')return;
   const src=image.getAttribute('src'),name=originalNames.get(src);if(!name||attempted.get(image)===src)return;attempted.set(image,src);
   try{if(!pending.has(name))pending.set(name,resources.url(src,signal).then(url=>{recovered.set(name,url);return url}).finally(()=>pending.delete(name)));
    const url=await pending.get(name);if(!signal.aborted&&image.isConnected&&image.getAttribute('src')===src)image.src=url;
   }catch{/* value and colour label remain visible even if recovery fails */}
  };
  scope.listen(root,'error',event=>{void recover(event.target)},true);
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
      render(root,level,state,message,{muted:true},resolveArt);
      for(const image of root.querySelectorAll('img'))if(image.complete&&!image.naturalWidth&&image.getAttribute('src'))void recover(image);
      root.dataset.phase=state.won?'success':error||state.error?'error':hint?'hint':'interact';
    },
    dispose(){for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
