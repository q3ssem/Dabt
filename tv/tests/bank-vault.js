const assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
globalThis.crypto=webcrypto;globalThis.nacl=require('../vendor/nacl-fast.min.js');globalThis.DabtSec=require('../shared/sec.js');
const V=require('../shared/bank-vault.js'),K='majlis:personal-bank:v1',S='majlis:bank-session:v2',A=K+':account:qa',P='long unique vault phrase 27!';
function disk(seed){let m=new Map(Object.entries(seed||{})),fail=false;return {get length(){return m.size},key:i=>Array.from(m.keys())[i]??null,getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){if(fail)throw Error('quota');m.set(k,String(v))},removeItem:k=>m.delete(k),fail(v){fail=v}}}
(async()=>{
let s=disk({[K]:'private question نص خاص',[S]:'private token',[A]:'private archived account',unrelated:'unchanged'});
await assert.rejects(()=>V.enable(s,'short'));assert.equal(s.getItem(K),'private question نص خاص');
let v=await V.enable(s,P),raw=s.getItem(V.key);assert.ok(raw);assert.ok(!raw.includes('private'));assert.equal(s.getItem(K),null);assert.equal(s.getItem(S),null);assert.equal(s.getItem(A),null);assert.equal(s.getItem('unrelated'),'unchanged');assert.equal(v.getItem(K),'private question نص خاص');
v.setItem(K,'new private question');let next=s.getItem(V.key);assert.notEqual(JSON.parse(raw).nonce,JSON.parse(next).nonce);v.lock();assert.throws(()=>v.getItem(K));await assert.rejects(()=>V.unlock(s,'a different long password'));assert.equal(s.getItem(V.key),next);
v=await V.unlock(s,P);assert.equal(v.getItem(K),'new private question');let old=s.getItem(V.key);s.fail(true);assert.throws(()=>v.setItem(K,'lost change'),/quota/);assert.equal(s.getItem(V.key),old);assert.equal(v.getItem(K),'new private question');s.fail(false);
let other=await V.unlock(s,P);v.setItem(K,'latest');assert.throws(()=>other.setItem(K,'stale'),/صفحة أخرى/);other.lock();v.lock();
let valid=s.getItem(V.key),bad=JSON.parse(valid);bad.box=(bad.box[0]==='A'?'B':'A')+bad.box.slice(1);s.setItem(V.key,JSON.stringify(bad));await assert.rejects(()=>V.unlock(s,P));s.setItem(V.key,valid);
s.setItem(K,'legacy changed');await assert.rejects(()=>V.unlock(s,P),/قديمة مختلفة/);assert.equal(s.getItem(K),'legacy changed');assert.equal(s.getItem(V.key),valid);
let q=disk({[K]:'keep old'});q.fail(true);await assert.rejects(()=>V.enable(q,P),/quota/);assert.equal(q.getItem(K),'keep old');assert.equal(q.getItem(V.key),null);
console.log('PASS bank vault: encryption, wrong password, authenticated tamper rejection, quota preservation, account/session coverage, old-tab conflict and locking');
})().catch(e=>{console.error(e);process.exitCode=1});
