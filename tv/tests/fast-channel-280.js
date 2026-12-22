// 2.8.0: رسائل القناة بلا توقيع لكل رسالة. نتحقق أن الهوية ما زالت مضمونة وأن التوافق مع 2.7.x قائم.
const assert=require('node:assert/strict'),S=require('../shared/sec.js'),C=require('../shared/private-channel.js'),L=require('../shared/private-link.js'),nacl=require('../vendor/nacl-fast.min.js');
const room='123456',run='i1',tv=S.create(),a=S.create(),evil=S.create();
const T=C.create(tv,room,run,'tv','screen'),A=C.create(a,room,run,'phone','alice');
assert(T.remember(A.announcement(),a.pub,'alice')&&A.remember(T.announcement(),tv.pub,'screen'));
const m=A.seal('screen','answer','r1',{n:1});
assert.equal(m.v,4);assert.equal(m.s,undefined);
// الغلاف غير الموقّع لا يمر من أي مسار يعتمد على التوقيع
assert.equal(S.open(m),null);assert.equal(S.verify(S.parse(m)),false);
// مهاجم يعرف كل ما هو عام (الإعلانات والمفاتيح العامة) ولا يملك المفتاح المؤقت
const X=nacl.box.keyPair(),b=JSON.parse(m.b),tvBox=JSON.parse(T.announcement().b).boxKey;
const route={kind:b.kind,room,instance:run,from:'alice',to:'screen',fromBox:b.fromBox,toBox:b.toBox,type:'answer',id:'evil',seq:9};
const nonce=nacl.randomBytes(24),cipher=nacl.box(new TextEncoder().encode(JSON.stringify({route,payload:{n:3}})),nonce,S.unb64(tvBox),X.secretKey);
assert.equal(T.open({v:4,b:JSON.stringify({...route,nonce:S.b64(nonce),cipher:S.b64(cipher)}),k:a.pub},'alice'),null);
// أي تغيير في التوجيه أو النص المشفر يُرفض بلا توقيع أيضًا
for(const change of [x=>x.type='key',x=>x.id='z',x=>x.seq=7,x=>x.cipher=(x.cipher[0]==='A'?'B':'A')+x.cipher.slice(1),x=>x.to='bob']){const y=JSON.parse(m.b);change(y);assert.equal(T.open({v:4,b:JSON.stringify(y),k:a.pub},'alice'),null)}
assert.equal(A.open(m,'screen'),null,'reflection');
assert.equal(T.open(m,'alice').payload.n,1);assert.equal(T.open(m,'alice').duplicate,true);
// نزع mac من الإعلان يكسر توقيعه: لا يمكن فرض وضع آخر
const stripped=JSON.parse(JSON.stringify(A.announcement())),sb=JSON.parse(stripped.b);delete sb.mac;stripped.b=JSON.stringify(sb);assert.equal(C.openBinding(stripped,a.pub,room,run,'phone','alice'),null);
// طرف 2.7.x (بلا mac): يستلم رسائل موقّعة، ولا تُقبل منه رسالة بلا توقيع
const oldPair=nacl.box.keyPair(),oldBinding=S.seal({kind:'majlis-private-key-v1',room,instance:run,role:'phone',device:'old',boxKey:S.b64(oldPair.publicKey)},evil);
assert(T.remember(oldBinding,evil.pub,'old'));const legacy=T.seal('old','state','s1',{q:1});assert.equal(legacy.v,3);assert(S.open(legacy));
const r2={...route,from:'old',fromBox:S.b64(oldPair.publicKey),id:'o1',seq:1},n2=nacl.randomBytes(24),c2=nacl.box(new TextEncoder().encode(JSON.stringify({route:r2,payload:{n:4}})),n2,S.unb64(tvBox),oldPair.secretKey),full=JSON.stringify({...r2,nonce:S.b64(n2),cipher:S.b64(c2)});
assert.equal(T.open({v:4,b:full,k:evil.pub},'old'),null);assert.equal(T.open(S.seal(JSON.parse(full),evil),'old').payload.n,4);
// إعلان مكرر حرفيًا لا يتجاوز فحص الصلاحية
const link=L.tv(tv,room,run,1),ph=L.phone(a,room,run,'alice',tv.pub),raw=JSON.stringify(ph.announcement());
assert.equal(link.receive(raw,()=>true).kind,'welcome');assert.equal(link.receive(raw,()=>true).kind,'welcome');assert.equal(link.receive(raw,()=>false),null);
const bad=JSON.parse(raw);bad.s=S.b64(new Uint8Array(64));assert.equal(link.receive(JSON.stringify(bad),()=>true),null);
console.log('PASS fast channel: unsigned envelopes only inside the box, forgery, tamper, reflection, downgrade, 2.7.x interop, duplicate announcement');
