export class Progress {
 #won=new Set(); #storage; #key='mindlab6:progress:v1'; status='ok';
 constructor(storage,{namespace}={}){if(namespace!==undefined){if(!/^[a-z0-9_-]+$/.test(namespace))throw new Error('invalid progress namespace');this.#key='mindlab6:progress:'+namespace+':v1'}this.#storage=storage;if(!storage)return;try{const raw=storage.getItem(this.#key);if(raw===null)return;const x=JSON.parse(raw);if(!Array.isArray(x)||!x.every(id=>typeof id==='string'&&/^pz_[a-z0-9_]+$/.test(id)))throw new Error('invalid progress');this.#won=new Set(x);}catch{this.status='unavailable-or-corrupt';}}
 record(id,engine){if(!/^pz_[a-z0-9_]+$/.test(id)||this.status!=='ok'||!engine.isSolved()||this.#won.has(id))return false;const next=[...this.#won,id];if(this.#storage){try{this.#storage.setItem(this.#key,JSON.stringify(next))}catch{return false}}this.#won.add(id);return true;}
 list(){return [...this.#won];}
}
