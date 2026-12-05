// R04.36 — ENGINE SDK (TITAN). defineEngine turns pure rules + a view into a module whose
// createDriver satisfies the Host contract (mount/dispose/snapshot/dispatch/isSolved +
// serialize/restore/validateState). The SDK owns lifecycle, isolation (shadow root via the
// Host's per-session root), input wiring through services.dispatch, save shape and cleanup;
// the engine author writes rules and a render function only.
//
// rules: {initial(level)->state, apply(state,action,level)->{state,error?}, solved(state,level),
//         validate(state,level)->boolean, hintFor?(state,tier,level)->{text,focus}}
// view:  {css?:string, render({root,state,level,send,status,doc,scope}) , dispose?()}
export const SDK_VERSION=Object.freeze({coreApi:1,minMinor:3,driverApi:2});
const clone=x=>JSON.parse(JSON.stringify(x));
export function defineEngine({id,mechanics=[],resumePolicy='restore',rules,view}){
 if(!/^pz_[a-z0-9_]+$/.test(id))throw Error('engine id must be pz_*');
 for(const k of ['initial','apply','solved','validate'])if(typeof rules?.[k]!=='function')throw Error('rules.'+k+' required');
 if(typeof view?.render!=='function')throw Error('view.render required');
 return Object.freeze({
  id,mechanics:Object.freeze([...mechanics]),sdk:SDK_VERSION,
  createDriver({target,scope,signal,services,manifest,level}){
   const lvl=Object.freeze(clone(level??manifest?.level??{}));
   let state=rules.initial(lvl),root=null,status='',dead=false;
   const send=action=>{if(dead||signal?.aborted)return false;return services.dispatch(action)};
   const draw=()=>{if(!root||dead)return;view.render({root,state:clone(state),level:lvl,send,status,doc:target.ownerDocument,scope});};
   const valid=s=>{try{return rules.validate(s,lvl)===true}catch{return false}};
   const driver={
    describe:()=>({apiVersion:2,mechanics:[...mechanics],resumePolicy,hints:typeof rules.hintFor==='function'}),
    mount(){
     const doc=target.ownerDocument,host=doc.createElement('div');host.className='sdk-engine';host.dataset.engine=id;target.append(host);
     root=host.attachShadow({mode:'open'});
     if(view.css){const st=doc.createElement('style');st.textContent=view.css;root.append(st);}
     scope.add(()=>{root?.replaceChildren();host.remove();root=null});draw();
    },
    dispatch(action){
     if(dead||!action||typeof action!=='object')return {ok:false};
     if(action.type==='reset'){state=rules.initial(lvl);status='';draw();return {ok:true}}
     const r=rules.apply(clone(state),action,lvl)??{};
     if(r.error||!r.state){status=r.error??'الحركة غير متاحة.';draw();return {ok:false,error:status}}
     if(!valid(r.state))throw Error('rules produced an invalid state');
     state=r.state;status=rules.solved(state,lvl)?'':'';draw();return {ok:true};
    },
    isSolved:()=>rules.solved(state,lvl)===true,
    snapshot:()=>clone(state),
    serialize:()=>({schema:1,state:clone(state)}),
    validateState:x=>!!x&&x.schema===1&&valid(x.state),
    restore(x){if(!driver.validateState(x))return false;state=clone(x.state);draw();return true},
    hintFor:(s,tier)=>rules.hintFor?.(clone(s),tier,lvl)??null,
    dispose(){dead=true;try{view.dispose?.()}finally{root?.replaceChildren()}}
   };
   scope.add(()=>{dead=true});
   return driver;
  }
 });
}
