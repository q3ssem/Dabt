import {Scope} from './scope.js';
export class Host {
 #epoch=0; #scope; #driver;
 constructor(registry,services){this.registry=registry;this.services=services;}
 close(){this.#epoch++;const scope=this.#scope;this.#scope=undefined;this.#driver=undefined;scope?.dispose();}
 async open(id,target){this.close();const epoch=this.#epoch;const entry=this.registry.get(id);if(!entry)throw new Error('unknown puzzle');const module=await entry.loader();if(epoch!==this.#epoch)return false;const scope=new Scope();this.#scope=scope;try{const driver=module.createDriver({target,scope,services:this.services,manifest:entry.manifest});for(const key of ['mount','dispose','snapshot','dispatch','isSolved'])if(typeof driver[key]!=='function')throw new Error('missing '+key);scope.add(()=>driver.dispose());this.#driver=driver;await driver.mount();return epoch===this.#epoch;}catch(e){if(epoch===this.#epoch)this.close();throw e;}}
 dispatch(action){if(!this.#driver)throw new Error('not mounted');return this.#driver.dispatch(action);}
 snapshot(){return this.#driver?.snapshot();}
}