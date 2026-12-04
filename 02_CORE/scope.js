export class Scope {
 #clean=[]; #closed=false;
 get closed(){return this.#closed;}
 add(fn){if(typeof fn!=='function')throw new TypeError('cleanup');if(this.#closed){fn();return;}this.#clean.push(fn);}
 listen(target,event,fn,options){if(this.#closed)throw new Error('closed');target.addEventListener(event,fn,options);this.add(()=>target.removeEventListener(event,fn,options));}
 dispose(){if(this.#closed)return;this.#closed=true;const errors=[];for(const fn of this.#clean.reverse()){try{fn()}catch(e){errors.push(e)}}this.#clean=[];if(errors.length)throw new AggregateError(errors,'cleanup');}
}