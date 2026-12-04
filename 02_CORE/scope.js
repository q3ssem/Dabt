export class Scope {
 #clean=new Set(); #closed=false;
 get closed(){return this.#closed;}
 add(fn){if(typeof fn!=='function')throw new TypeError('cleanup');if(this.#closed){fn();return ()=>{};}const release=()=>{if(this.#clean.delete(release))fn();};this.#clean.add(release);return release;}
 listen(target,event,fn,options){if(this.#closed)throw new Error('closed');target.addEventListener(event,fn,options);return this.add(()=>target.removeEventListener(event,fn,options));}
 timeout(fn,ms){if(this.#closed)throw new Error('closed');if(typeof fn!=='function'||!Number.isFinite(ms)||ms<0)throw new TypeError('timeout');let release;const id=setTimeout(()=>{release();if(!this.#closed)fn()},ms);release=this.add(()=>clearTimeout(id));return release;}
 interval(fn,ms){if(this.#closed)throw new Error('closed');if(typeof fn!=='function'||!Number.isFinite(ms)||ms<=0)throw new TypeError('interval');const id=setInterval(()=>{if(!this.#closed)fn()},ms);return this.add(()=>clearInterval(id));}
 frame(fn){if(this.#closed)throw new Error('closed');if(typeof fn!=='function')throw new TypeError('frame');let release;const id=requestAnimationFrame(t=>{release();if(!this.#closed)fn(t)});release=this.add(()=>cancelAnimationFrame(id));return release;}
 dispose(){if(this.#closed)return;this.#closed=true;const errors=[];for(const release of [...this.#clean].reverse()){try{release()}catch(e){errors.push(e)}}this.#clean.clear();if(errors.length)throw new AggregateError(errors,'cleanup');}
}