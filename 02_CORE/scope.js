// Session-owned resources; counters track registered ownership, not JS heap size.
export class Scope {
 #clean=new Map(); #closed=false;
 get closed(){return this.#closed;}
 stats(){
  const byKind={};
  for(const kind of this.#clean.values())byKind[kind]=(byKind[kind]??0)+1;
  return Object.freeze({closed:this.#closed,total:this.#clean.size,byKind:Object.freeze(byKind)});
 }
 #own(fn,kind){
  if(typeof fn!=='function')throw new TypeError('cleanup');
  if(this.#closed){fn();return ()=>{};}
  const release=()=>{if(this.#clean.delete(release))fn();};
  this.#clean.set(release,kind);return release;
 }
 add(fn){return this.#own(fn,'custom');}
 #ensureOpen(){if(this.#closed)throw new Error('closed');}
 listen(target,event,fn,options){
  this.#ensureOpen();
  const capture=typeof options==='boolean'?options:Boolean(options?.capture);
  target.addEventListener(event,fn,options);
  return this.#own(()=>target.removeEventListener(event,fn,capture),'listener');
 }
 timeout(fn,ms){
  this.#ensureOpen();if(typeof fn!=='function'||!Number.isFinite(ms)||ms<0)throw new TypeError('timeout');
  let release;const id=setTimeout(()=>{release();if(!this.#closed)fn()},ms);
  release=this.#own(()=>clearTimeout(id),'timeout');return release;
 }
 interval(fn,ms){
  this.#ensureOpen();if(typeof fn!=='function'||!Number.isFinite(ms)||ms<=0)throw new TypeError('interval');
  const id=setInterval(()=>{if(!this.#closed)fn()},ms);return this.#own(()=>clearInterval(id),'interval');
 }
 frame(fn){
  this.#ensureOpen();if(typeof fn!=='function')throw new TypeError('frame');
  let release;const id=requestAnimationFrame(t=>{release();if(!this.#closed)fn(t)});
  release=this.#own(()=>cancelAnimationFrame(id),'frame');return release;
 }
 // Only own dedicated observers/animations. Never hand shared resources to a session.
 observe(observer,target,options){
  this.#ensureOpen();if(typeof observer?.observe!=='function'||typeof observer?.disconnect!=='function')throw new TypeError('observer');
  try{observer.observe(target,options)}catch(e){try{observer.disconnect()}catch(cleanup){throw new AggregateError([e,cleanup],'observe and cleanup failed')}throw e;}
  return this.#own(()=>observer.disconnect(),'observer');
 }
 animate(element,keyframes,options){
  this.#ensureOpen();if(typeof element?.animate!=='function')throw new TypeError('animation');
  const animation=element.animate(keyframes,options);
  const release=this.#own(()=>animation.cancel(),'animation');
  return Object.freeze({animation,release});
 }
 objectURL(blob){
  this.#ensureOpen();const url=URL.createObjectURL(blob);
  const release=this.#own(()=>URL.revokeObjectURL(url),'objectURL');
  return Object.freeze({url,release});
 }
 dispose(){
  if(this.#closed)return;this.#closed=true;const errors=[];
  for(const release of [...this.#clean.keys()].reverse()){try{release()}catch(e){errors.push(e)}}
  this.#clean.clear();if(errors.length)throw new AggregateError(errors,'cleanup');
 }
}
