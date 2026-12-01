/* Run with Node. Exercise exact client/UI functions with controlled storage and network, not a live backend. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function extract(s,a,b){let i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j)}
(async()=>{
const clientSrc=extract(read('shared/personal-bank.js'),'function client(storage)','\nfunction syncSummary');
const create=new Function('root','fetch','AbortController','setTimeout','clearTimeout','KEY_PUBLIC','URL',clientSrc+'\nreturn client');
const disk=new Map();let failSet=false,ignoreSet=false,failRemove=false;
const storage={getItem:k=>disk.get(k)??null,setItem(k,v){if(failSet)throw Error('quota');if(!ignoreSet)disk.set(k,v)},removeItem(k){if(failRemove)throw Error('quota');disk.delete(k)}};
const response={access_token:'qa-access',refresh_token:'qa-refresh',expires_in:3600,user:{id:'qa-owner'}};
const client=create({navigator:{onLine:false}},async()=>({ok:true,json:async()=>response}),AbortController,setTimeout,clearTimeout,'test-key','https://example.test')(storage);
failSet=true;await assert.rejects(()=>client.signin('test','pw',false,null));assert.equal(client.id(),null);assert.equal(disk.size,0);
failSet=false;ignoreSet=true;await assert.rejects(()=>client.signin('test','pw',false,null));assert.equal(client.id(),null);assert.equal(disk.size,0);
ignoreSet=false;await client.signin('test','pw',false,null);assert.equal(client.id(),'qa-owner');failRemove=true;assert.throws(()=>client.logout(),/quota/);assert.equal(client.id(),'qa-owner');assert.equal(disk.size,1);
failRemove=false;client.logout();assert.equal(client.id(),null);assert.equal(disk.size,0);
const syncSrc=extract(read('remote/personal-bank-ui.js'),' async function syncBank(','\n function draw()');
const factory=new Function('h',"var root=h.root,bank=h.bank,cloud=h.cloud,B=h.B,D={},serial=1,viewSerial=1,screen='library',libraryNode=h.node,cloudPhrase=null,cloudPhraseOwner=null,by=()=>h.modal;function forgetCloudPhrase(){cloudPhrase=null;cloudPhraseOwner=null}\n"+syncSrc+"\nreturn {sync:syncBank,close:()=>{screen='closed';h.modal.hidden=true},replace:()=>{viewSerial++},phrase:()=>cloudPhrase}");
for(const phase of ['normal','digest-close','read-close','encrypt-close','write-close','owner-changed','bank-changed','view-replaced','node-detached','rollback','cancel-conflict']){
let snapshot={owner:'a',questions:[],folders:[],drafts:[],name:'test'},accepted=0,writes=0,owner='a',view,modal={hidden:false},node={isConnected:true};
const data={questions:[],folders:[],drafts:[],name:'test'};
const h={modal,node,bank:{get:()=>JSON.parse(JSON.stringify(snapshot)),acceptSecure(){accepted++}},cloud:{id:()=>owner,async getSecure(){if(phase==='read-close')view.close();if(phase==='rollback'||phase==='cancel-conflict')return{revision:1,envelope:'remote'};return null},async putSecure(){writes++;if(phase==='write-close')view.close();return{revision:1,envelope:'cipher'}}},B:{secureSnapshot:()=>JSON.parse(JSON.stringify(data)),combineSecure:()=>({snapshot:data})},root:{confirm:()=>false,MajlisCloudVault:{async digest(){if(phase==='digest-close')view.close();if(phase==='owner-changed')owner='b';if(phase==='bank-changed')snapshot.name='changed';if(phase==='view-replaced')view.replace();if(phase==='node-detached')node.isConnected=false;return 'digest'},plan:()=>phase==='rollback'?'rollback':phase==='cancel-conflict'?'conflict':'push',async encrypt(){if(phase==='encrypt-close')view.close();return 'cipher'},async decrypt(){return data}}}};
view=factory(h);
if(phase==='normal'){await view.sync('phrase',true);assert.equal(writes,1);assert.equal(accepted,1);assert.equal(view.phrase(),'phrase')}
else if(phase==='cancel-conflict'){await view.sync('phrase',true);assert.equal(writes,0);assert.equal(accepted,0);assert.equal(view.phrase(),null)}
else{await assert.rejects(()=>view.sync('phrase',true));assert.equal(accepted,0);assert.equal(writes,phase==='write-close'?1:0);assert.equal(view.phrase(),null)}
}
const actionSrc=extract(read('remote/personal-bank-ui.js'),' function action(fn)','\n function ');
const actionFactory=new Function('h',"var busy=false,active=false,screen='library',serial=1,viewSerial=1,libraryNode={isConnected:true},menuOpen=true,accountOpen=false,cloud=h.cloud,by=()=>h.modal,forgetCloudPhrase=()=>h.forgot++,status=s=>h.status=s,draw=()=>h.draws++;\n"+actionSrc+"\nreturn {action,flags:()=>({busy,active,menuOpen,accountOpen})}");
for(const mode of ['401-ok','401-storage-failure','other-error','closed']){
const h={modal:{hidden:mode==='closed'},forgot:0,draws:0,status:'',logout:0,cloud:{logout(){h.logout++;if(mode==='401-storage-failure')throw Error('quota')},id:()=>null}};
const a=actionFactory(h);a.action(()=>Promise.reject(Object.assign(Error('test'),{status:mode==='other-error'?500:401})));
for(let i=0;i<12;i++)await Promise.resolve();
assert.equal(a.flags().busy,false);assert.equal(a.flags().active,false);assert.equal(h.forgot,1);
assert.equal(h.logout,mode.startsWith('401')?1:0);assert.equal(h.draws,mode==='401-ok'?1:0);
if(mode==='401-storage-failure')assert.match(h.status,/تعذر إنهاء الجلسة/);
if(mode==='401-ok')assert.equal(a.flags().accountOpen,true);
}
console.log('PASS four storage-session cases, eleven sync lifecycle cases, four UI expired-session cases (mocked dependencies)');
})().catch(e=>{console.error(e);process.exitCode=1});
