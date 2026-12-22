/* Private game link: signed discovery, ephemeral challenge/response, approved-state delivery.
 * The transport does not grant game permissions; callers must enforce the existing approval policy. */
(function(root,factory){var api=factory(root.DabtSec||(typeof require==='function'?require('./sec.js'):null),root.MajlisPrivateChannel||(typeof require==='function'?require('./private-channel.js'):null));if(typeof module==='object'&&module.exports)module.exports=api;else root.MajlisPrivateLink=api;})(typeof globalThis!=='undefined'?globalThis:this,function(S,C){'use strict';
var TTL=90000,MAX_PENDING=50,MAX_ACTIVE=50;
function parsed(raw){if(typeof raw!=='string'&&typeof raw!=='object')return null;if((typeof raw==='string'?raw:JSON.stringify(raw)).length>C.maxWire)return null;return S.parse(raw)}
function tv(identity,room,instance,boot,clock){
 clock=clock||Date.now;var pending=new Map(),active=new Map(),retired=new Map(),rev=0,closed=false;
 function cleanup(){var now=clock();pending.forEach(function(p,k){if(now-p.at>TTL){p.channel.close();pending.delete(k)}});retired.forEach(function(at,k){if(now-at>TTL)retired.delete(k)});active.forEach(function(p,id){if(now-p.at>2*TTL)remove(id)});while(retired.size>200)retired.delete(retired.keys().next().value)}
 function announcement(sequence){if(closed)throw Error('القناة مقفلة');if(sequence!==undefined){if(!Number.isSafeInteger(sequence)||sequence<=rev)throw Error('تسلسل اكتشاف غير صالح');rev=sequence}else rev++;return S.seal({kind:'majlis-discovery-v1',room:room,instance:instance,boot:boot,rev:rev,ts:clock()},identity)}
 function receive(raw,allowedIdentity){
  if(closed)return null;cleanup();var p=parsed(raw);if(!p)return null;var b=p.body;
  if(b.kind==='majlis-private-key-v1'){
   if(b.room!==room||b.instance!==instance||b.role!=='phone'||typeof b.device!=='string'||b.device.length>96)return null;var known=active.get(b.device),wait=pending.get(b.device+'|'+b.boxKey),same=typeof raw==='string'&&(known&&known.raw===raw||wait&&wait.raw===raw);/* نسخة مطابقة حرفيًا لإعلان سبق التحقق منه (ثلاثة خوادم) */if(!same&&!S.verify(p))return null;var permission=allowedIdentity(b.device,p.key);if(permission==='conflict')return {kind:'welcome',device:b.device,wire:S.seal({kind:'majlis-private-denied-v1',room:room,instance:instance,device:b.device,phoneBox:b.boxKey},identity)};if(permission!==true)return null;
   var id=b.device,k=id+'|'+b.boxKey,old=active.get(id),item=pending.get(k);
   if(old&&old.key===p.key&&old.box===b.boxKey)return {kind:'welcome',device:id,wire:old.welcome};
   if(retired.has(k))return null;
   if(item)return item.key===p.key?{kind:'welcome',device:id,wire:item.welcome}:null;
   if(pending.size>=MAX_PENDING||!old&&active.size>=MAX_ACTIVE)return null;
   var channel=C.create(identity,room,instance,'tv','screen');
   if(!channel.remember(raw,p.key,id)){channel.close();return null}
   var welcome=S.seal({kind:'majlis-private-welcome-v1',room:room,instance:instance,device:id,phoneBox:b.boxKey,binding:channel.announcement()},identity);
   item={channel:channel,key:p.key,box:b.boxKey,device:id,at:clock(),welcome:welcome,raw:typeof raw==='string'?raw:''};pending.set(k,item);
   return {kind:'welcome',device:id,wire:welcome}
  }
  if(b.kind!=='majlis-private-message-v1'||b.room!==room||b.instance!==instance||b.to!=='screen'||typeof b.from!=='string'||allowedIdentity(b.from,p.key)!==true)return null;
  var id=b.from,k=id+'|'+b.fromBox,old=active.get(id),item=old&&old.box===b.fromBox?old:pending.get(k);
  if(!item||item.key!==p.key)return null;
  var opened=item.channel.open(raw,id);if(!opened||opened.type!=='request')return null;if(!opened.duplicate){var body=opened.payload;if(!body||body.v!==2||body.device!==id||body.requestId!==opened.id||body.instance!==instance||!Number.isFinite(body.ts)||Math.abs(clock()-body.ts)>30000)return null}item.at=clock();
  if(item!==old){
   if(opened.duplicate||!opened.payload||opened.payload.type!=='hello'||opened.payload.device!==id||opened.payload.requestId!==opened.id||opened.payload.instance!==instance)return null;
   if(old){old.channel.close();retired.set(id+'|'+old.box,clock())}else if(active.size>=MAX_ACTIVE)return null;
   active.set(id,item);pending.delete(k);
   pending.forEach(function(x,n){if(x.device===id){x.channel.close();pending.delete(n)}})
  }
  return {kind:'request',device:id,key:item.key,duplicate:opened.duplicate,id:opened.id,body:opened.payload}
 }
 function send(id,type,messageId,payload){if(closed)return null;var p=active.get(id);return p?p.channel.seal(id,type,messageId,payload):null}
 function remove(id){var p=active.get(id);if(p){p.channel.close();active.delete(id);retired.set(id+'|'+p.box,clock())}pending.forEach(function(x,k){if(x.device===id){x.channel.close();pending.delete(k)}})}
 function close(){closed=true;active.forEach(function(p){p.channel.close()});pending.forEach(function(p){p.channel.close()});active.clear();pending.clear();retired.clear()}
 return {discovery:announcement,receive:receive,send:send,remove:remove,has:function(id,key){var p=active.get(id);return !!p&&(!key||p.key===key)},close:close}
}
function phone(identity,room,instance,device,tvKey){
 var channel=C.create(identity,room,instance,'phone',device),binding=channel.announcement(),box=S.open(binding).body.boxKey,ready=false,closed=false;
 function receive(raw){if(closed)return null;var p=parsed(raw);if(!p||p.key!==tvKey)return null;var b=p.body;
  if(b.kind==='majlis-private-denied-v1'){if(b.room!==room||b.instance!==instance||b.device!==device||b.phoneBox!==box||!S.verify(p))return null;return {kind:'conflict'}}
  if(b.kind==='majlis-private-welcome-v1'){if(b.room!==room||b.instance!==instance||b.device!==device||b.phoneBox!==box||!S.verify(p)||!channel.remember(b.binding,tvKey,'screen'))return null;var first=!ready;ready=true;return {kind:'welcome',first:first}}
  if(!ready)return null;var m=channel.open(raw,'screen');return m&&!m.duplicate&&['ack','state'].includes(m.type)?{kind:m.type,body:m.payload}:null
 }
 return {announcement:function(){return binding},ready:function(){return ready&&!closed},receive:receive,send:function(id,payload){if(!ready||closed)throw Error('الاتصال المشفر غير جاهز');return channel.seal('screen','request',id,payload)},close:function(){ready=false;closed=true;channel.close()}}
}
function discovery(raw,room){var p=parsed(raw);if(!p||!S.verify(p))return null;var b=p.body;if(b.kind!=='majlis-discovery-v1'||b.room!==room||typeof b.instance!=='string'||!b.instance||b.instance.length>96||!Number.isSafeInteger(b.boot)||b.boot<1||!Number.isSafeInteger(b.rev)||b.rev<1||!Number.isFinite(b.ts))return null;return {key:p.key,body:b}}
/* Pairing secrets belong in the fragment, which is not sent in an HTTP request.
 * Legacy query PINs remain readable, but are removed from the visible address on receipt. */
function pairingURL(base,room,pin,fingerprint,brokers){
 var url=new URL(base);if(url.protocol!=='https:'&&url.protocol!=='http:')throw Error('رابط ريموت غير صالح');
 if(!/^\d{6}$/.test(room)||!/^[A-Za-z0-9_-]{16}$/.test(fingerprint))throw Error('بيانات الربط غير صالحة');
 url.searchParams.set('c',room);url.searchParams.delete('p');url.searchParams.set('k',fingerprint);url.searchParams.set('b',JSON.stringify(brokers));
 var h=new URLSearchParams();if(/^\d{6}$/.test(pin||''))h.set('p',pin);url.hash=h.toString();return url.href
}
function pairingParams(href){
 var u=new URL(href),q=u.searchParams,h=new URLSearchParams(u.hash.slice(1)),room=q.get('c')||'',p=h.has('p')?h.get('p'):q.get('p'),pin=/^\d{6}$/.test(p||'')?p:'';
 q.delete('p');h.delete('p');u.hash=h.toString();
 return {room:room,pin:pin,hadPin:new URL(href).searchParams.has('p')||new URLSearchParams(new URL(href).hash.slice(1)).has('p'),clean:u.href}
}
return {tv:tv,phone:phone,discovery:discovery,pairingURL:pairingURL,pairingParams:pairingParams};
});
