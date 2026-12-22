/* One synthetic recovery account only, with explicit same-owner upgrade. */
const assert=require('node:assert/strict'),A=require('../shared/recovery-account.js'),N=require('../shared/named-account.js'),B=require('../shared/personal-bank.js'),D=require('../shared/core.js');
const original=global.fetch;global.fetch=(url,o={})=>original(url,{...o,headers:{...o.headers,Origin:'https://q3ssem.github.io'}});
const memory=()=>{let m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
let phase='create';
(async()=>{const code=A.generate(),name='qa_'+random().slice(0,18),secret='QA!'+random();const s=memory(),a=B.client(s);await a.register(code);const owner=a.id();console.log('QA_SYNTHETIC_OWNER='+owner);assert.equal(a.named(),false);let b=B.create(s,D);b.name('QA UPGRADE '+owner.slice(0,8));const image='data:image/png;base64,AAAA';b.put({id:B.uid(),k:'mc',t:'QA upgrade retained photo',o:['A','B','C','D'],a:2,s:20,img:image,oi:[image,'',image,''],studio:{folder:'QA',favorite:true}});let local=b.get(),saved=await a.put(local.name,local.questions,0);b.ack(owner,saved.revision,saved.questions,saved.display_name);
phase='wrong code';await assert.rejects(()=>a.upgradeNamed(A.generate(),name,secret,owner));assert.equal(a.id(),owner);assert.equal((await a.get()).revision,1);
phase='convert';let got=await a.upgradeNamed(code,name,secret,owner);assert.equal(got,owner);assert.equal(a.named(),true);assert.deepEqual(b.get().questions,saved.questions);
phase='fresh named device';const fresh=B.client(memory());assert.equal(await fresh.loginNamed(name,secret,owner),owner);let row=await fresh.get();assert.equal(row.revision,1);assert.equal(row.questions.length,1);assert.equal(row.questions[0].id,local.questions[0].id);assert.equal(row.questions[0].oi[2],image);assert.equal(row.questions[0].studio.favorite,true);
phase='old code retired';await assert.rejects(()=>B.client(memory()).recover(code,null));console.log('PASS REAL same UUID upgrade, unchanged bank revision and images, wrong code rejected, named fresh-device recovery, old code retired');
})().catch(e=>{console.error('FAILED phase: '+phase+'; '+String(e.message).replace(/[A-Za-z0-9_-]{20,}/g,'[redacted]'));process.exitCode=1});
