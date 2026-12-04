import {Scope} from './scope.js';
export class Host {
 #epoch=0; #scope; #driver; #ready=false;
 constructor(registry,services){this.registry=registry;this.services=services;}
 close(){this.#epoch++;const scope=this.#scope;this.#scope=undefined;this.#driver=undefined;this.#ready=false;scope?.dispose();}
 async open(id,target){this.close();const epoch=this.#epoch;const entry=this.registry.get(id);if(!entry)throw new Error('unknown puzzle');let module;try{module=await entry.loader()}catch(e){if(epoch!==this.#epoch)return false;throw e}if(epoch!==this.#epoch)return false;const scope=new Scope(),controller=new AbortController();this.#scope=scope;try{const root=target.ownerDocument.createElement('div');root.className='puzzle-runtime';target.appendChild(root);scope.add(()=>root.remove());const driver=module.createDriver({target:root,scope,signal:controller.signal,services:this.services,manifest:entry.manifest});if(typeof driver?.dispose==='function')scope.add(()=>driver.dispose());scope.add(()=>controller.abort());for(const key of ['mount','dispose','snapshot','dispatch','isSolved'])if(typeof driver?.[key]!=='function')throw new Error('missing '+key);this.#driver=driver;await driver.mount();if(epoch!==this.#epoch)return false;this.#ready=true;return true;}catch(e){if(epoch!==this.#epoch)return false;try{this.close()}catch(cleanup){throw new AggregateError([e,cleanup],'mount and cleanup failed')}throw e;}}
 dispatch(action){if(!this.#ready)throw new Error('not mounted');return this.#driver.dispatch(action);}
 snapshot(){return this.#ready?this.#driver.snapshot():undefined;}
}