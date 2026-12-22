const assert=require('node:assert/strict'),D=require('../shared/core.js'),B=require('../shared/personal-bank.js');let data={};const storage={getItem:k=>data[k],setItem:(k,v)=>data[k]=v};let b=B.create(storage,D);b.name('أحمد');b.put({id:B.uid(),k:'mc',t:'سؤال أول',o:['أ','ب','ج','د'],a:1,s:20});let x=b.get().questions[0];assert.equal(B.create(storage,D).get().questions[0].t,'سؤال أول');assert.equal(b.get().name,'أحمد');let y={...x,t:'تعديل محلي'},z={...x,t:'تعديل سحابي'};assert.deepEqual(B.merge([x],[y],[x]).questions,[y]);assert.deepEqual(B.merge([x],[],[x]).questions,[]);let m=B.merge([x],[y],[z]);assert.equal(m.conflicts,1);assert.equal(m.questions.length,2);assert.notEqual(m.questions[0].id,m.questions[1].id);b.ack('owner-a',1,[x],'أحمد');assert.throws(()=>b.ack('owner-b',1,[],'آخر'));assert.throws(()=>b.put({...x,t:''}));b.remove([x.id]);assert.equal(b.get().questions.filter(q=>!q.studio.deletedAt).length,0);b.restore([x.id]);assert.equal(b.get().questions.filter(q=>!q.studio.deletedAt).length,1);b.remove([x.id]);b.purge([x.id]);assert.equal(b.get().questions.length,0);console.log('PASS local persistence, owner binding, validation, three-way merge, deletion and conflicts');
let other=B.create(storage,D);b.name('اسم جديد');assert.throws(()=>other.name('اسم قديم'),/صفحة أخرى/);assert.equal(B.create(storage,D).get().name,'اسم جديد');
// Folder migration, empty persistence, customization, rename including trash and cloud acknowledgement.
let oldData={};const disk={getItem:k=>oldData[k],setItem:(k,v)=>oldData[k]=v};let folderBank=B.create(disk,D);folderBank.name('مكتبتي');folderBank.saveFolder(null,{name:'علوم',color:'blue',icon:'science',pinned:true});assert.deepEqual(B.create(disk,D).get().folders,[{name:'علوم',color:'blue',icon:'science',pinned:true}]);assert.throws(()=>folderBank.saveFolder(null,{name:'علوم'}));folderBank.put({id:B.uid(),k:'mc',tf:true,t:'هل الشمس نجم؟',s:20,a:0,studio:{folder:'علوم'}});let q=folderBank.get().questions[0];folderBank.remove([q.id]);folderBank.saveFolder('علوم',{name:'الفلك',color:'blue',icon:'science',pinned:true});assert.equal(folderBank.get().questions[0].studio.folder,'الفلك');folderBank.restore([q.id]);let rows=folderBank.get().questions;folderBank.ack('owner',1,rows,'مكتبتي');assert.equal(folderBank.get().folders[0].name,'الفلك');assert.equal(B.folderMeta({color:'<script>',icon:'unknown'}).color,'gold');assert.equal(B.folderMeta({icon:'unknown'}).icon,'folder');console.log('PASS independent local folders, pinned appearance, duplicate rejection, atomic rename and sync preservation');

let vaultData=new Map(),denyKey=null;const vault={getItem:k=>vaultData.has(k)?vaultData.get(k):null,setItem:(k,v)=>{if(k===denyKey)throw Error('quota');vaultData.set(k,v)},removeItem:k=>vaultData.delete(k)};
let accountA=B.create(vault,D);accountA.adopt('owner-a',0,[],'أ',[]);accountA.saveFolder(null,{name:'علوم',color:'blue',icon:'science'});let draft1={id:B.uid(),k:'mc',t:'مسودة أولى',o:['أ','','',''],studio:{folder:'علوم'}},draft2={id:B.uid(),k:'mc',tf:true,t:'مسودة ثانية'};
accountA.saveDraft(draft1);accountA.saveDraft(draft2);assert.equal(accountA.get().drafts.length,2);assert.equal(B.create(vault,D).get().drafts[1].q.t,'مسودة أولى');
accountA.put({...draft2,a:0,s:20},true);assert.equal(accountA.get().drafts.length,1);assert.equal(accountA.get().questions.length,1);
accountA.saveDraft({...accountA.get().questions[0],t:'تعديل محفوظ'});accountA.put({...accountA.get().questions[0],studio:{favorite:true}});assert.equal(accountA.get().drafts.length,2);accountA.removeDraft(draft2.id);let before=accountA.get();denyKey='majlis:personal-bank:v1:account:owner-a';assert.throws(()=>B.switchAccount(vault,D,before,'owner-b'),/quota/);assert.deepEqual(B.create(vault,D).get(),before);denyKey='majlis:personal-bank:v1';assert.throws(()=>B.switchAccount(vault,D,before,'owner-b'),/quota/);assert.deepEqual(B.create(vault,D).get(),before);denyKey=null;
let accountB=B.switchAccount(vault,D,before,'owner-b');assert.equal(accountB.get().owner,'owner-b');assert.equal(accountB.get().questions.length,0);assert.equal(accountB.get().folders.length,0);assert.equal(accountB.get().drafts.length,0);accountB.name('ب');accountB.saveDraft({id:B.uid(),t:'مسودة ب'});
assert.throws(()=>accountA.name('stale'),/صفحة أخرى/);accountA=B.switchAccount(vault,D,accountB.get(),'owner-a');assert.deepEqual(accountA.get(),before);accountB=B.switchAccount(vault,D,accountA.get(),'owner-b');assert.equal(accountB.get().drafts[0].q.t,'مسودة ب');assert.equal(accountB.get().questions.length,0);
console.log('PASS multiple drafts, atomic draft promotion, separate account banks, quota failure preservation, stale writer rejection and round-trip recovery');

let orgDisk=new Map();const orgStorage={getItem:k=>orgDisk.get(k)??null,setItem:(k,v)=>orgDisk.set(k,v),removeItem:k=>orgDisk.delete(k)};
let org=B.create(orgStorage,D);org.name('منظم');org.saveFolder(null,{name:'علوم',color:'blue',icon:'science',pinned:true});let one=B.uid(),two=B.uid();
org.put({id:one,k:'mc',tf:true,t:'السؤال الأول',a:0,s:20,studio:{folder:'علوم',used:8}});org.put({id:two,k:'mc',tf:true,t:'السؤال الثاني',a:0,s:20,studio:{folder:'علوم'}});org.saveDraft({id:one,t:'مسودة أولى',studio:{folder:'علوم'}});
org.copyFolder('علوم','نسخة');let copies=org.get().questions.filter(q=>q.studio.folder==='نسخة');assert.equal(copies.length,2);assert.notEqual(copies[0].id,one);assert.equal(copies[0].studio.used,0);assert.equal(org.get().folders.find(f=>f.name==='نسخة').color,'blue');assert.equal(org.get().drafts.length,1);assert.throws(()=>org.copyFolder('علوم','نسخة'));
org.moveWithinFolder(two,-1);assert.equal(org.get().questions.filter(q=>q.studio.folder==='علوم')[0].id,two);org.moveQuestions([one],'نسخة');assert.equal(org.get().drafts[0].q.studio.folder,'نسخة');org.removeFolder('نسخة');assert.equal(org.get().questions.length,4);assert.equal(org.get().drafts[0].q.studio.folder,'');assert.equal(org.get().folders.length,1);
let snap=B.secureSnapshot(org.get(),D);assert.equal(snap.questions.length,4);assert.equal(snap.drafts.length,1);assert.equal(snap.folders[0].name,'علوم');org.adopt('owner-org',0,[],'منظم',org.get().questions);org.acceptSecure('owner-org',1,'a'.repeat(64),snap);assert.equal(org.get().secureRevision,1);assert.deepEqual(B.secureSnapshot(org.get(),D),snap);assert.throws(()=>org.acceptSecure('wrong',2,'b'.repeat(64),snap));
console.log('PASS folder clone, order, selected move, safe folder removal and secure snapshot persistence');

const collisionId=B.uid(),otherId=B.uid();
function conflictQ(id,t,f){return {id,k:'mc',tf:true,t,a:0,s:20,studio:{folder:f}}}
const left={name:'محلي',questions:[conflictQ(collisionId,'نسخة محلية','علوم'),conflictQ(otherId,'مشترك','')],folders:[{name:'علوم',color:'blue',icon:'science'}],drafts:[{at:1,q:{id:collisionId,t:'مسودة محلية',studio:{folder:'علوم'}}},{at:2,q:{id:otherId,t:'مسودة مرتبطة',studio:{folder:''}}}]};
const right={name:'سحابي',questions:[conflictQ(collisionId,'نسخة سحابية','علوم'),conflictQ(otherId,'مشترك','')],folders:[{name:'علوم',color:'green',icon:'book'}],drafts:[{at:3,q:{id:collisionId,t:'مسودة سحابية',studio:{folder:'علوم'}}}]};
const leftBefore=JSON.stringify(left),rightBefore=JSON.stringify(right),merged=B.combineSecure(left,right,D).snapshot;
assert.equal(merged.questions.length,3);assert.equal(merged.folders.length,2);assert.equal(merged.drafts.length,3);
const localCopy=merged.questions.find(q=>q.t==='نسخة محلية');assert.notEqual(localCopy.id,collisionId);assert.equal(localCopy.studio.folder,'علوم - محلي');
assert.equal(merged.drafts.find(d=>d.q.t==='مسودة محلية').q.id,localCopy.id);
assert.equal(merged.drafts.find(d=>d.q.t==='مسودة مرتبطة').q.id,otherId);
assert.equal(merged.questions.find(q=>q.id===collisionId).t,'نسخة سحابية');
assert.equal(JSON.stringify(left),leftBefore);assert.equal(JSON.stringify(right),rightBefore);
const many={name:'حد',questions:Array.from({length:B.maxQuestions},(_,i)=>conflictQ(B.uid(),'سؤال '+i,'')),folders:[],drafts:[]};assert.throws(()=>B.combineSecure(many,right,D));
console.log('PASS explicit secure conflict union: preserve divergent questions and folder colors, draft association, identical deduplication, immutable inputs and limit rejection');

const capRows=Array.from({length:1000},(_,i)=>conflictQ(B.uid(),'سؤال نصي '+i,''));
const capDrafts=Array.from({length:100},(_,i)=>({at:1,q:{id:B.uid(),t:'مسودة '+i}}));
const capSnap=B.secureSnapshot({name:'سعة',questions:capRows,folders:[],drafts:capDrafts},D);
assert.equal(B.maxQuestions,1000);assert.equal(B.maxDrafts,100);
assert.equal(B.capacity(capSnap).percent,100);assert.equal(B.capacity({questions:[],drafts:[]}).percent,0);
assert.throws(()=>B.check(capRows.concat(conflictQ(B.uid(),'زيادة','')),D));
assert.throws(()=>B.secureSnapshot({...capSnap,drafts:capDrafts.concat({at:1,q:{id:B.uid(),t:'زيادة'}})},D));
const image='data:image/jpeg;base64,'+'A'.repeat(140000);
assert.throws(()=>B.check(Array.from({length:14},(_,i)=>({...conflictQ(B.uid(),'صورة '+i,''),img:image})),D));
let saved=null,fail=false,ignore=false;const capDisk={getItem:()=>saved,setItem:(k,v)=>{if(fail)throw Error('quota');if(!ignore)saved=v}};
const cb=B.create(capDisk,D);cb.adopt('capacity-owner',0,[],'سعة',capRows);assert.equal(B.create(capDisk,D).get().questions.length,1000);
const prior=saved;fail=true;assert.throws(()=>cb.name('غير محفوظ'),/التخزين/);assert.equal(saved,prior);assert.equal(cb.get().name,'سعة');
fail=false;ignore=true;assert.throws(()=>cb.name('غير محفوظ'),/تأكيد/);assert.equal(saved,prior);assert.equal(cb.get().name,'سعة');
console.log('PASS 1000 text-question and 100 draft limits, image byte cap, verified write and quota failure preservation');
