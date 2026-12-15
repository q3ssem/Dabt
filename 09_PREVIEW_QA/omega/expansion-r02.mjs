// Unshipped adapter contract. Supply the two originals, never embed solutions or overwrite legacy keys.
import {SaveStore} from '../../02_CORE/save.js';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import assert from 'node:assert/strict';
for(const [index,id,revision,sha,engine,data] of [
 [2,'pz_tpath','r03','a06e09b57e132bf55b6dc94e273c39f1d6e8be43c378727d7018f9228e80826c','SOURCE/expedition.js','SOURCE/campaign.json'],
 [3,'pz_xreef','r31','62c457b9cec2dc6fc890acaa9da0b1cf661078c54e7f4c9a171698c9c9d004f9','runtime/expedition.js','levels.json']]){
 const zip=process.argv[index];assert.equal(createHash('sha256').update(readFileSync(zip)).digest('hex'),sha);
 const get=p=>execFileSync('unzip',['-p',zip,p],{encoding:'utf8'});
 const api=runInNewContext(get(engine)+'\n;module.exports',{module:{exports:{}}});
 const levels=JSON.parse(get(data)),ids=levels.map(l=>l.id);assert.equal(new Set(ids).size,levels.length);
 const db=new Map(),storage={setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)??null},store=new SaveStore(storage);
 const key=id+'_expedition_'+revision;db.set(store.key(id),'legacy');
 const restore=(l,a)=>index===2?api.inspect(l,a):api.replay(l,a);
 const won=r=>index===2?r?.ok&&r.won:r?.status==='success';
 function valid(s){
 if(!s||!Array.isArray(s.cleared)||!Array.isArray(s.actions)||s.cleared.length>=ids.length||s.cleared.some((v,i)=>v!==ids[i])||s.stage!==ids[s.cleared.length])return false;
 const r=restore(levels[s.cleared.length],s.actions);return index===2?r?.ok===true:!!r
 }
 const cleared=[];
 for(const l of levels){
 const path=index===2?api.enumerate(l,1)[0]:api.solve(l).path;
 const actions=Array.from(path.slice(0,Math.max(1,Math.floor(path.length/2))));
 const snap={stage:l.id,cleared:[...cleared],actions};
 assert(!valid({...snap,stage:'unknown'}));assert(store.write(key,revision,snap,valid));
 const saved=new SaveStore(storage).read(key,revision,valid);assert.deepEqual(saved.state,snap);
 const state=restore(l,saved.state.actions);
 if(index===2){let a=saved.state.actions;for(const b of path.slice(a.length)){let r=api.step(l,a,b);assert(r.ok);a=r.path}assert(won(api.inspect(l,a)))}
 else{for(const b of path.slice(actions.length))assert(api.act(l,state,b).ok);assert(won(state))}
 cleared.push(l.id)
 }
 db.set(store.key(key),'{');assert.equal(store.read(key,revision,valid).status,'unavailable-or-corrupt');assert.equal(db.get(store.key(id)),'legacy');
 console.log(JSON.stringify({key,ids,scope:'isolated pause, restore, finish, corrupt save detection, legacy intact',live:false}))
}
