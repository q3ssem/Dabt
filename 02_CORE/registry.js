export class Registry {
 #entries=new Map();
 register(manifest,loader){if(!/^pz_[a-z0-9_]+$/.test(manifest.id)||typeof manifest.version!=='string'||!manifest.version||typeof loader!=='function')throw new Error('invalid manifest');if(this.#entries.has(manifest.id))throw new Error('duplicate');this.#entries.set(manifest.id,{manifest:Object.freeze({...manifest}),loader});}
 get(id){return this.#entries.get(id);}
 list(){return [...this.#entries.values()].map(x=>x.manifest);}
}