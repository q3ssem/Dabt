// CRYSTAL R04: pure helpers for shell work coalescing and bounded prefetch.
export function singleFlight(task){let active=null;return ()=>{if(!active)active=Promise.resolve().then(task).finally(()=>{active=null});return active}}
export function cachedDisplay(write){let prior=null;return (settings,motion)=>{const signature=JSON.stringify([settings.text,settings.contrast,motion]);if(signature===prior)return false;write(settings,motion);prior=signature;return true}}
export function planPrefetch(packages,id,order,limit=60){const index=order.indexOf(id);if(index<0||limit<=0)return [];const wanted=order.slice(index+1,index+3);const map=new Map(packages.map(p=>[p.id,p]));const urls=new Set();for(const k of wanted){for(const f of map.get(k)?.code??[]){if(typeof f.path==='string'&&/^(04_PUZZLES|02_CORE)\/[a-zA-Z0-9_.\/-]+$/.test(f.path)&&f.path.split('/').every(part=>part&&part!=='.'&&part!=='..'))urls.add('../'+f.path);if(urls.size>=limit)return [...urls]}}return [...urls]}

// Coalesce resize notifications into one layout pass per frame. Explicit callers
// may still request an immediate fit during mount. Cancellation is reusable.
export function frameCoalescer(task,request,cancel){
 let pending=null;
 return Object.freeze({
  schedule(){if(pending!==null)return;pending=request(()=>{pending=null;task()})},
  cancel(){if(pending!==null){cancel(pending);pending=null}}
 });
}
export function appendBounded(list,value,limit=512){
 if(!Number.isInteger(limit)||limit<1)throw new RangeError('trace limit');
 list.push(value);if(list.length>limit)list.splice(0,list.length-limit);
}

// Public catalogue order is the prediction; the worker independently validates IDs
// against its pinned inventory before resolving any source path.
export function planSmartPackages(packages,id,order){
 const at=order.indexOf(id);if(at<0)return [];
 const allowed=new Set(packages.filter(p=>p.active&&p.visibility==='normal').map(p=>p.id));
 return [...new Set(order.slice(at+1,at+3))].filter(x=>allowed.has(x)&&x!==id);
}
export function smartNetworkAllowed(nav){
 return nav.onLine!==false&&!nav.connection?.saveData&&!/2g/.test(nav.connection?.effectiveType??'');
}


// LIQUID GRAND — deterministic, bounded prediction. No hidden engine or speculative execution.
export function rankWarmCandidates(packages,{last=null,section=[],next=[],intent=null}={},limit=2){
 const allowed=new Set(packages.filter(p=>p.active&&p.visibility==='normal').map(p=>p.id));
 return [...new Set([intent,last,...next,...section])].filter(id=>allowed.has(id)).slice(0,Math.max(0,Math.min(2,limit)));
}
export function adaptivePolicy(nav,{slowFrames=false,hidden=false}={}){
 if(hidden||!smartNetworkAllowed(nav))return {limit:0,delay:0,mode:'paused'};
 const constrained=slowFrames||(Number.isFinite(nav.deviceMemory)&&nav.deviceMemory<=2)||/3g/.test(nav.connection?.effectiveType??'');
 return constrained?{limit:1,delay:1800,mode:'eco'}:{limit:2,delay:850,mode:'balanced'};
}
export function createRouteMemory(limit=32){
 const positions=new Map();
 return Object.freeze({remember(key,top){if(!key||!Number.isFinite(top))return;positions.delete(key);positions.set(key,Math.max(0,top));while(positions.size>limit)positions.delete(positions.keys().next().value)},read:key=>positions.get(key)??0,size:()=>positions.size});
}
export function createMotionSession({request,cancel,now,limit=64}){
 let pending=null,epoch=0,animation=null;const samples=[];
 const clear=()=>{epoch++;if(pending!==null)cancel(pending);pending=null;animation?.cancel?.();animation=null;};
 return Object.freeze({
  cancel:clear,
  transition(node,{reduce=false,back=false,initial=false}={}){
   clear();if(reduce||initial||typeof node?.animate!=='function')return;
   animation=node.animate([{opacity:.86,transform:'translate3d('+(back?-7:7)+'px,0,0)'},{opacity:1,transform:'none'}],{duration:165,easing:'cubic-bezier(.22,.72,.25,1)'});
  },
  measure(kind,start){const token=epoch;if(pending!==null)cancel(pending);pending=request(()=>{pending=null;if(token!==epoch)return;appendBounded(samples,{kind,ms:Math.max(0,now()-start)},limit)})},
  samples:()=>samples.map(x=>({...x})),
  slow:()=>samples.slice(-6).filter(x=>x.kind==='route'&&x.ms>50).length>=3
 });
}
