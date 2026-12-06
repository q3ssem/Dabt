export class Registry {
 #entries=new Map();
 register(manifest,loader){if(!manifest||typeof manifest.id!=='string'||!/^pz_[a-z0-9_]+$/.test(manifest.id)||typeof manifest.version!=='string'||!manifest.version.trim()||typeof loader!=='function')throw new Error('invalid manifest');if(this.#entries.has(manifest.id))throw new Error('duplicate');this.#entries.set(manifest.id,Object.freeze({manifest:Object.freeze({id:manifest.id,version:manifest.version}),loader}));}
 get(id){return this.#entries.get(id);}
 list(){return [...this.#entries.values()].map(x=>x.manifest);}
}