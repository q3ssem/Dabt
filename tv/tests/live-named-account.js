/* External test uses one disposable QA account. Credentials are generated in memory and never printed. */
const assert=require('node:assert/strict'),N=require('../shared/named-account.js'),B=require('../shared/personal-bank.js'),D=require('../shared/core.js');
const native=global.fetch;global.fetch=(url,options={})=>native(url,{...options,headers:{...options.headers,Origin:'https://q3ssem.github.io'}});
const memory=()=>{let m=new Map();return {getItem:k=>m.get(k)||null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
let phase='initial';
(async()=>{const username='qa_'+random().slice(0,18),oldSecret='QA!'+random(),nextSecret='QA!'+random();const a=memory(),client=B.client(a);
phase='register';await client.registerNamed(username,oldSecret);let owner=client.id();assert.match(owner,/^[a-f0-9-]{36}$/);assert.ok(client.named());console.log('QA_SYNTHETIC_OWNER='+owner);
phase='bank';let bank=B.create(a,D);bank.name('QA NAME '+owner.slice(0,8));const image='data:image/png;base64,AAAA';bank.put({id:B.uid(),k:'mc',t:'QA named account picture',o:['A','B','C','D'],a:2,s:20,oi:[image,'',image,'']});let local=bank.get(),saved=await client.put(local.name,local.questions,0);assert.equal(saved.revision,1);
phase='fresh-device login';const fresh=B.client(memory());await fresh.loginNamed(username,oldSecret,null);assert.equal(fresh.id(),owner);let remote=await fresh.get();assert.equal(remote.questions[0].a,2);assert.equal(remote.questions[0].oi[2],image);
phase='wrong password';await assert.rejects(()=>B.client(memory()).loginNamed(username,nextSecret,null));
phase='change password';await fresh.changeNamed(username,oldSecret,nextSecret);assert.equal(fresh.id(),owner);
phase='old password denied';await assert.rejects(()=>B.client(memory()).loginNamed(username,oldSecret,null));
phase='new password recovery';let restored=B.client(memory());await restored.loginNamed(username,nextSecret,null);assert.equal(restored.id(),owner);assert.equal((await restored.get()).questions[0].oi[2],image);
console.log('PASS named registration, fresh device, cloud photos, wrong password denial, password change, same owner and bank restoration');
})().catch(e=>{console.error('FAILED phase: '+phase+'; '+String(e.message).replace(/[A-Za-z0-9_-]{20,}/g,'[redacted]'));process.exitCode=1});
