/* Majlis TV encrypted point-to-point transport core. Used by private-link.js.
 * Authentication: existing Ed25519 identity pins + signed ephemeral X25519 announcements.
 * Encryption: TweetNaCl box (X25519/XSalsa20-Poly1305). The routing is repeated inside the box.
 * 2.8.0: when both signed bindings carry mac:1, messages rely on the box authenticator alone
 * (v:4, no per-message Ed25519). The pairwise key is only known to the two holders of the
 * Ed25519-signed ephemeral keys, so the sender stays authenticated at a fraction of the cost.
 * A peer without mac:1 (2.7.x) still gets signed v:3 messages, and must still send them.
 * No shared room PIN is used as an encryption key. */
(function(root,factory){var api=factory(root.nacl||(typeof require==='function'?require('../vendor/nacl-fast.min.js'):null),root.DabtSec||(typeof require==='function'?require('./sec.js'):null));if(typeof module==='object'&&module.exports)module.exports=api;else root.MajlisPrivateChannel=api;})(typeof globalThis!=='undefined'?globalThis:this,function(nacl,S){'use strict';
if(!nacl||!S)throw Error('مكتبة الاتصال المشفر غير متاحة');
var MAX_BODY=1000000,MAX_WIRE=1450000,MAX_PEERS=50,WINDOW=128;
function valid(v,n){return typeof v==='string'&&v.length>0&&v.length<=n}
function key(s){if(typeof s!=='string'||s.length!==44)return null;var k=S.unb64(s);return k&&k.length===32&&S.b64(k)===s?k:null}
function bytes(s){var b=unescape(encodeURIComponent(s)),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
function string(u){var b='';for(var i=0;i<u.length;i+=4096)b+=String.fromCharCode.apply(null,u.subarray(i,i+4096));return decodeURIComponent(escape(b))}
function validContext(room,instance){return /^\d{6}$/.test(room)&&valid(instance,96)}
function binding(identity,room,instance,role,device,pair){return S.seal({kind:'majlis-private-key-v1',room:room,instance:instance,role:role,device:device,boxKey:S.b64(pair.publicKey),mac:1},identity)}
function openBinding(raw,expected,room,instance,role,device){
 if(!S.validKey(expected)||!validContext(room,instance)||!['tv','phone'].includes(role)||!valid(device,96))return null;
 var p=S.open(raw);if(!p||p.key!==expected)return null;var b=p.body,k=key(b.boxKey);
 if(b.kind!=='majlis-private-key-v1'||b.room!==room||b.instance!==instance||b.role!==role||b.device!==device||!k)return null;
 // Reject low-order public keys by checking the raw X25519 shared secret before using box.
 return {device:device,identity:expected,boxKey:b.boxKey,pk:k,role:role,mac:b.mac===1}
}
function create(identity,room,instance,role,device){
 if(!identity||!S.validKey(identity.pub)||!validContext(room,instance)||!['tv','phone'].includes(role)||!valid(device,96))throw Error('سياق اتصال غير صالح');
 var pair=nacl.box.keyPair(),pub=S.b64(pair.publicKey),peers=new Map(),closed=false;
 function live(){if(closed)throw Error('قناة الاتصال مقفلة')}
 function remember(raw,expected,peerDevice){
  live();var p=openBinding(raw,expected,room,instance,role==='tv'?'phone':'tv',peerDevice);if(!p)return false;
  var shared=nacl.scalarMult(pair.secretKey,p.pk),nz=0;for(var i=0;i<shared.length;i++)nz|=shared[i];shared.fill(0);if(!nz)return false;
  var prior=peers.get(peerDevice);if(prior){return prior.identity===p.identity&&prior.boxKey===p.boxKey}if(peers.size>=MAX_PEERS)return false;p.shared=nacl.box.before(p.pk,pair.secretKey);p.outSeq=0;p.high=0;p.seen=new Map();p.ids=new Map();peers.set(peerDevice,p);return true
 }
 function seal(peerDevice,type,id,payload){
  live();var peer=peers.get(peerDevice);if(!peer||!valid(type,64)||!valid(id,96))throw Error('الطرف الآخر غير معتمد');
  if(peer.outSeq>=Number.MAX_SAFE_INTEGER)throw Error('يلزم تجديد جلسة التشفير');var routing={kind:'majlis-private-message-v1',room:room,instance:instance,from:device,to:peerDevice,fromBox:pub,toBox:peer.boxKey,type:type,id:id,seq:++peer.outSeq};
  var plain=bytes(JSON.stringify({route:routing,payload:payload}));if(plain.length>MAX_BODY){plain.fill(0);throw Error('الرسالة أكبر من الحد المشفر')}
  var nonce=nacl.randomBytes(24),cipher;try{cipher=nacl.box.after(plain,nonce,peer.shared)}finally{plain.fill(0)}
  var full=Object.assign({},routing,{nonce:S.b64(nonce),cipher:S.b64(cipher)}),outer=peer.mac?{v:4,b:JSON.stringify(full),k:identity.pub}:S.seal(full,identity);
  if(JSON.stringify(outer).length>MAX_WIRE)throw Error('الرسالة المشفرة أكبر من حد النقل');return outer
 }
 function open(raw,peerDevice){
  live();var peer=peers.get(peerDevice);if(!peer)return null;
  try{
   if((typeof raw==='string'?raw:JSON.stringify(raw)).length>MAX_WIRE)return null;
   var p=S.parse(raw);if(!p||p.key!==peer.identity)return null;/* توقيع إلزامي إلا إذا أعلن الطرفان mac في الربط الموقّع */if(p.m.v===4?!peer.mac:!S.verify(p))return null;var b=p.body;
   if(b.kind!=='majlis-private-message-v1'||b.room!==room||b.instance!==instance||b.from!==peerDevice||b.to!==device||b.fromBox!==peer.boxKey||b.toBox!==pub||!valid(b.type,64)||!valid(b.id,96)||!Number.isSafeInteger(b.seq)||b.seq<1||b.seq<=peer.high-WINDOW||typeof b.nonce!=='string'||b.nonce.length!==32||typeof b.cipher!=='string'||b.cipher.length>Math.ceil((MAX_BODY+16)/3)*4)return null;
   var nonce=S.unb64(b.nonce),cipher=S.unb64(b.cipher);if(!nonce||nonce.length!==24||!cipher||cipher.length<16||cipher.length>MAX_BODY+16||S.b64(nonce)!==b.nonce||S.b64(cipher)!==b.cipher)return null;
   var plain=nacl.box.open.after(cipher,nonce,peer.shared);if(!plain)return null;var obj;try{obj=JSON.parse(string(plain))}finally{plain.fill(0)}
   var route={kind:b.kind,room:b.room,instance:b.instance,from:b.from,to:b.to,fromBox:b.fromBox,toBox:b.toBox,type:b.type,id:b.id,seq:b.seq};
   if(!obj||JSON.stringify(obj.route)!==JSON.stringify(route)||!Object.prototype.hasOwnProperty.call(obj,'payload'))return null;
   var old=peer.seen.get(b.seq),digest=b.cipher.length+':'+S.b64(cipher.subarray(0,16));
   if(old)return old.id===b.id&&old.digest===digest?{id:b.id,type:b.type,duplicate:true,payload:null}:null;
   if(peer.ids.has(b.id))return null;
   if(b.seq>peer.high)peer.high=b.seq;
   peer.seen.forEach(function(v,n){if(n<=peer.high-WINDOW){peer.seen.delete(n);peer.ids.delete(v.id)}});
   peer.seen.set(b.seq,{id:b.id,digest:digest});peer.ids.set(b.id,b.seq);
   return {id:b.id,type:b.type,duplicate:false,payload:obj.payload}
  }catch(e){return null}
 }
 // Replay registry stores the verified Poly1305 tag, not the ciphertext.
 function close(){if(closed)return;closed=true;pair.secretKey.fill(0);peers.forEach(function(p){p.shared.fill(0)});peers.clear()}
 return {announcement:function(){live();return binding(identity,room,instance,role,device,pair)},remember:remember,seal:seal,open:open,close:close}
}
return {create:create,openBinding:openBinding,maxBody:MAX_BODY,maxWire:MAX_WIRE,replayWindow:WINDOW};
});
