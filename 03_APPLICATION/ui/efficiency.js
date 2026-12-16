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
export function adaptivePolicy(nav,{slowFrames=false,hidden=false,mode='smart'}={}){
 if(mode==='off'||hidden||!smartNetworkAllowed(nav))return {limit:0,delay:0,mode:'paused'};
 const constrained=mode==='eco'||slowFrames||(Number.isFinite(nav.deviceMemory)&&nav.deviceMemory<=2)||/3g/.test(nav.connection?.effectiveType??'');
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
  transition(node,{reduce=false,back=false,initial=false,constrained=false,quick=false}={}){
   clear();if(reduce||initial||typeof node?.animate!=='function')return false;
   try{
    const a=node.animate(constrained?[{opacity:.94},{opacity:1}]:[{opacity:.90,transform:'translate3d('+(back?-10:10)+'px,0,0)'},{opacity:1,transform:'none'}],{duration:constrained?110:quick?150:185,easing:'cubic-bezier(.22,.72,.25,1)'});
    animation=a;
    a.onfinish=a.oncancel=()=>{if(animation===a)animation=null};
    return true;
   }catch{return false}
  },
  measure(kind,start){const token=epoch;if(pending!==null)cancel(pending);pending=request(()=>{pending=null;if(token!==epoch)return;appendBounded(samples,{kind,ms:Math.max(0,now()-start)},limit)})},
  samples:()=>samples.map(x=>({...x})),
  slow:()=>samples.slice(-6).filter(x=>x.kind==='route'&&x.ms>50).length>=3
 });
}


// R05.1: a bounded, interruptible presentation layer; never animate board geometry.
export function bridgeGeometry(from,to){
 if(!from||!to||![from.left,from.top,from.width,from.height,to.left,to.top,to.width,to.height].every(Number.isFinite)||Math.min(from.width,from.height,to.width,to.height)<=0)return null;
 return {x:to.left+to.width/2-from.left-from.width/2,y:to.top+to.height/2-from.top-from.height/2,scale:Math.max(.35,Math.min(1.25,to.height/from.height))};
}
export function createSurfaceMotion({reduced=()=>false}={}){
 let active=null;
 const cancel=()=>{active?.cancel?.();active=null};
 return Object.freeze({cancel,enter(node){cancel();if(!node?.isConnected||node.hidden||reduced()||typeof node.animate!=='function')return;try{active=node.animate([{opacity:.78},{opacity:1}],{duration:145,easing:'cubic-bezier(.22,.72,.25,1)'})}catch{}}});
}
export function createCardBridge(doc,{reduced=()=>false}={}){
 let overlay=null,animation=null;
 const cancel=()=>{const a=animation,n=overlay;animation=null;overlay=null;a?.cancel?.();n?.remove()};
 return Object.freeze({cancel,capture(source){
  if(reduced()||!source?.isConnected||typeof source.getBoundingClientRect!=='function')return null;
  const rect=source.getBoundingClientRect();
  if(rect.width<=0||rect.height<=0)return null;
  return {rect:{left:rect.left,top:rect.top,width:rect.width,height:rect.height},label:(source.querySelector('.cr-puzzle-title,strong')?.textContent??source.textContent??'').trim().slice(0,96)};
 },play(snapshot,target){
  cancel();if(reduced()||!snapshot||!target?.isConnected)return false;
  const dest=target.getBoundingClientRect(),delta=bridgeGeometry(snapshot.rect,dest);if(!delta)return false;
  const n=doc.createElement('div');n.className='cr-card-bridge';n.setAttribute('aria-hidden','true');n.inert=true;n.textContent=snapshot.label;
  const r=snapshot.rect;Object.assign(n.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  doc.body.append(n);overlay=n;
  if(typeof n.animate!=='function'){cancel();return false;}
  try{const a=n.animate([{transform:'translate3d(0,0,0) scale(1)',opacity:.94},{transform:'translate3d('+delta.x+'px,'+delta.y+'px,0) scale('+delta.scale+')',opacity:0}],{duration:185,easing:'cubic-bezier(.22,.72,.25,1)'});animation=a;a.onfinish=()=>{if(animation===a)cancel()};a.oncancel=()=>{if(overlay===n){overlay=null;animation=null;n.remove()}};return true;}catch{cancel();return false;}
 }});
}
export function motionSummary(samples){
 const out={};
 for(const kind of ['route','puzzle','stage']){
  const v=samples.filter(x=>x.kind===kind&&Number.isFinite(x.ms)&&x.ms>=0).map(x=>x.ms).sort((a,b)=>a-b);
  if(v.length)out[kind]={count:v.length,p50:Math.round(v[Math.ceil(v.length*.5)-1]),p95:Math.round(v[Math.ceil(v.length*.95)-1])};
 }
 return out;
}

 
// Suppress duplicate scheduled and successful speculative batches. No persistent
// history, and no suppression for failed/cancelled work.
export function createWarmGate({now=()=>Date.now(),ttl=30000,limit=16}={}){
 const completed=new Map();let pendingKey='';
 return Object.freeze({
  allow(ids){const key=ids.join('|');return !!key&&key!==pendingKey&&(!completed.has(key)||now()-completed.get(key)>=ttl)},
  start(ids){pendingKey=ids.join('|')},
  finish(ids,success){const key=ids.join('|');if(key!==pendingKey)return false;pendingKey='';if(success){completed.delete(key);completed.set(key,now());while(completed.size>limit)completed.delete(completed.keys().next().value)}return true},
  cancel(){pendingKey=''},
  clear(){pendingKey='';completed.clear()}
 });
}


// R13: independent document catalogs animate only their own chrome, never a board.
// No navigation interception or delayed click; return and entry motions are interruptible.
export function createCatalogArrival({reduced=()=>false,constrained=()=>false}={}){
 let active=null;
 const cancel=()=>{active?.cancel?.();active=null};
 return Object.freeze({cancel,enter(node,{back=false}={}){
  cancel();if(!node?.isConnected||node.hidden||reduced()||typeof node.animate!=='function')return false;
  const eco=constrained(),offset=back?-8:8;
  try{
   const a=node.animate(eco?[{opacity:.94},{opacity:1}]:[{opacity:.90,transform:'translate3d('+offset+'px,0,0)'},{opacity:1,transform:'none'}],{duration:eco?110:185,easing:'cubic-bezier(.22,.72,.25,1)'});
   active=a;a.onfinish=()=>{if(active===a)active=null};a.oncancel=()=>{if(active===a)active=null};return true;
  }catch{return false}
 }});
}
