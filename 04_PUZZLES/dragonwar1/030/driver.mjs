import {createSession} from './session.mjs';
import {createView,iceArt} from './view.mjs';
export function createDriver({target,scope,signal,services,verifiedResources}){
 const session=createSession();let view,dead=false;
 const bundled=new Map();
 const assetURL=path=>new URL(`assets/${path}`,import.meta.url);
 const asset=path=>bundled.get(path)??assetURL(path).href;
 return {async mount(){if(dead||signal.aborted||view)return;
 if(verifiedResources?.nativeOffline){
  for(const path of iceArt){
   bundled.set(path,await verifiedResources.url(assetURL(path),signal));
   if(dead||signal.aborted)return;
  }
 }
 view=createView({target,send:a=>{if(dead||signal.aborted)return false;return services.dispatch(a)},get:session.snapshot,asset});},dispatch(a){if(dead||signal.aborted||!a)return false;if((a.type==='slide'||a.type==='hint')&&view?.isBusy())return false;const r=session.dispatch(a);if(r)view?.update(r);return r;},snapshot:session.snapshot,serialize:session.serialize,validateState:session.validateState,restore(x){if(dead||signal.aborted)return false;const ok=session.restore(x);if(ok)view?.update();return ok;},isSolved:session.isSolved,dispose(){if(dead)return;dead=true;view?.dispose();view=undefined;bundled.clear();services.audio?.stop();}};
}
