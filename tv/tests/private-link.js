const assert=require('node:assert/strict'),S=require('../shared/sec.js'),L=require('../shared/private-link.js');
let now=1700000000000;const clock=()=>now,room='123456',instance='test-instance',screen=S.create(),alice=S.create(),bob=S.create(),outsider=S.create();
const t=L.tv(screen,room,instance,1,clock),a=L.phone(alice,room,instance,'alice',screen.pub),b=L.phone(bob,room,instance,'bob',screen.pub);
const allowed=(id,key)=>id==='alice'?key===alice.pub:id==='bob'&&key===bob.pub;
function req(device,id,type,payload){return {v:2,instance,device,requestId:id,type,payload,ts:now}}
function join(phone,device,id){let w=t.receive(JSON.stringify(phone.announcement()),allowed);assert.equal(w.kind,'welcome');assert.equal(phone.receive(w.wire).first,true);assert.equal(phone.receive(w.wire).first,false);let hello=phone.send(id,req(device,id,'hello',{entryPin:'654321',name:'اسم خاص'}));assert(!JSON.stringify(hello).includes('654321'));let got=t.receive(JSON.stringify(hello),allowed);assert.equal(got.body.payload.entryPin,'654321');assert(t.has(device));return {hello,welcome:w.wire}}
const discovery=t.discovery(10),d=L.discovery(discovery,room);assert.equal(d.body.rev,10);assert.equal(d.key,screen.pub);assert.deepEqual(Object.keys(d.body).sort(),['boot','instance','kind','rev','room','ts']);assert.equal(L.discovery(discovery,'999999'),null);assert.throws(()=>t.discovery(10));
assert.equal(t.receive(S.seal(req('alice','plain','hello',{}),alice),allowed),null);
const evil=L.phone(outsider,room,instance,'alice',screen.pub);assert.equal(t.receive(evil.announcement(),allowed),null);const notice=t.receive(evil.announcement(),()=> 'conflict');assert.equal(evil.receive(notice.wire).kind,'conflict');assert.equal(a.receive(notice.wire),null);evil.close();
let first=join(a,'alice','h1');join(b,'bob','h2');
let state=t.send('alice','state','s1',{question:'سؤال خاص',score:10});assert(!JSON.stringify(state).includes('سؤال خاص'));assert.equal(b.receive(state),null);assert.equal(a.receive(state).body.question,'سؤال خاص');assert.equal(a.receive(state),null);
let msg=a.send('r1',req('alice','r1','answer',{answer:2}));assert.equal(t.receive(msg,allowed).body.payload.answer,2);assert.equal(t.receive(msg,allowed).duplicate,true);
let ack=t.send('alice','ack','a1',{requestId:'r1',ok:true});assert.equal(a.receive(ack).body.requestId,'r1');assert.equal(b.receive(ack),null);
let reload=L.phone(alice,room,instance,'alice',screen.pub),w=t.receive(reload.announcement(),allowed);assert.equal(reload.receive(first.welcome),null);assert.equal(reload.receive(w.wire).first,true);assert.equal(t.receive(msg,allowed).duplicate,true);
let nonHello=reload.send('x',req('alice','x','answer',{}));assert.equal(t.receive(nonHello,allowed),null);assert.equal(t.receive(msg,allowed).duplicate,true);
let h=reload.send('new-hello',req('alice','new-hello','hello',{}));assert.equal(t.receive(h,allowed).body.type,'hello');assert.equal(t.receive(msg,allowed),null);assert.equal(t.receive(a.announcement(),allowed),null);
assert.equal(a.receive(t.send('alice','state','s2',{question:'new'})),null);assert.equal(reload.receive(t.send('alice','state','s3',{question:'new'})).body.question,'new');
let late=reload.send('old',req('alice','old','answer',{}));now+=31000;assert.equal(t.receive(late,allowed),null);
t.remove('alice');assert.equal(t.send('alice','state','s4',{}),null);assert.equal(t.receive(reload.announcement(),allowed),null);
a.close();b.close();reload.close();t.close();console.log('PASS private link: discovery only, encrypted PIN/hello, peer isolation, retry dedup, proof before rekey, stale message denial and removal');

const u=L.pairingURL('https://example.test/remote/remote.html?p=111111','123456','654321','abcdefghijklmnop',['wss://example.test']);assert.equal(new URL(u).searchParams.has('p'),false);assert.equal(new URLSearchParams(new URL(u).hash.slice(1)).get('p'),'654321');const parsed=L.pairingParams(u);assert.equal(parsed.pin,'654321');assert.equal(parsed.room,'123456');assert.equal(new URL(parsed.clean).hash,'');assert.equal(new URL(parsed.clean).searchParams.get('k'),'abcdefghijklmnop');const legacy=L.pairingParams('https://example.test/remote/remote.html?c=123456&p=765432');assert.equal(legacy.pin,'765432');assert.equal(new URL(legacy.clean).searchParams.has('p'),false);console.log('PASS QR PIN fragment and legacy address sanitation');
