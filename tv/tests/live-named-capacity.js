/* Explicit opt-in live QA: one new synthetic account, ordinary requests only.
 * The owner UUID is logged for targeted administrator cleanup. Never log secrets. */
const assert=require('node:assert/strict'),{randomBytes,webcrypto}=require('node:crypto');
if(!globalThis.crypto)Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
require('../shared/named-account.js');require('../shared/recovery-account.js');
globalThis.DabtSec=require('../shared/sec.js');
const B=require('../shared/personal-bank.js'),D=require('../shared/core.js'),C=require('../shared/cloud-vault.js');
const original=global.fetch,base='https://prylddivpvcsyfsqoifv.supabase.co';
global.fetch=(url,options={})=>original(url,{...options,headers:{...options.headers,Origin:'https://q3ssem.github.io'}});
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const username='qa_'+randomBytes(8).toString('hex'),pass=randomBytes(32).toString('base64url'),next=randomBytes(32).toString('base64url'),phrase=randomBytes(32).toString('base64url');
const mask=s=>console.log('::add-mask::'+s);[pass,next,phrase].forEach(mask);
const stores=[];let stage='registration',owner=null;
function client(){const disk=storage();stores.push(disk);return {disk,cl:B.client(disk)}}
function hideSession(disk){const s=JSON.parse(disk.getItem('majlis:bank-session:v2')||'null');if(s){mask(s.token);mask(s.refresh)}return s}
(async()=>{
 const a=client();await a.cl.registerNamed(username,pass);owner=a.cl.id();assert.match(owner,/^[a-f0-9-]{36}$/);console.log('QA_SYNTHETIC_OWNER='+owner);hideSession(a.disk);assert(a.cl.named());
 stage='new empty bank';assert.equal(await a.cl.getSecure(),null);
 stage='capacity snapshot';const questions=Array.from({length:1000},(_,i)=>({id:B.uid(),k:'mc',tf:true,t:'سؤال اختبار '+i,a:0,s:20,studio:{folder:'اختبار السعة'}}));
 questions[0].img='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB9kAAAAASUVORK5CYII=';
 const drafts=Array.from({length:100},(_,i)=>({at:1,q:{id:B.uid(),t:'مسودة '+i,studio:{folder:'اختبار السعة'}}}));
 const local=B.secureSnapshot({name:'QA CAPACITY',questions,drafts,folders:[{name:'اختبار السعة',color:'blue',icon:'science'}]},D);
 stage='encrypt and write';const envelope=await C.encrypt(phrase,owner,1,local);const saved=await a.cl.putSecure(envelope,0);assert.equal(saved.revision,1);
 stage='fresh device recovery';const b=client();await b.cl.loginNamed(username,pass,owner);hideSession(b.disk);const row=await b.cl.getSecure();assert.equal(row.revision,1);
 const remote=await C.decrypt(phrase,owner,row.revision,row.envelope);assert.deepEqual(remote,local);assert.equal(remote.questions.length,1000);assert.equal(remote.drafts.length,100);assert.equal(remote.questions[0].img,local.questions[0].img);
 stage='second revision';remote.questions[0].t='تعديل اختبار';const saved2=await b.cl.putSecure(await C.encrypt(phrase,owner,2,remote),1);assert.equal(saved2.revision,2);
 stage='stale revision';await assert.rejects(()=>a.cl.putSecure(envelope,0));assert.equal((await a.cl.getSecure()).revision,2);
 stage='password change';await b.cl.changeNamed(username,pass,next);hideSession(b.disk);
 stage='old password denied';const c=client();await assert.rejects(()=>c.cl.loginNamed(username,pass,owner));await c.cl.loginNamed(username,next,owner);hideSession(c.disk);
 stage='restored after password change';const final=await c.cl.getSecure();assert.equal(final.revision,2);assert.equal((await C.decrypt(phrase,owner,2,final.envelope)).questions[0].t,'تعديل اختبار');
 console.log(JSON.stringify({passed:true,realSupabase:true,questions:1000,drafts:100,encryptedBoxChars:envelope.box.length,revision:2,staleRejected:true,passwordChanged:true}));
})().catch(e=>{console.error('FAILED phase: '+stage+'; '+String(e.message).replace(/[A-Za-z0-9_-]{32,}/g,'[redacted]'));process.exitCode=1}).finally(async()=>{
 for(const disk of stores){const s=hideSession(disk);if(!s)continue;try{await original(base+'/auth/v1/logout?scope=local',{method:'POST',headers:{apikey:'sb_publishable_ncUr7VSshEaZFTn2fD7osQ_rx4vMPqF',Authorization:'Bearer '+s.token},signal:AbortSignal.timeout(10000)})}catch(_){}}
});
