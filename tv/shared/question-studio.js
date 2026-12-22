/* Pure, bounded metadata. Private library fields never enter the TV payload. */
(function(root){'use strict';
var DAY=86400000;
function text(s,n){return typeof s==='string'?s.trim().slice(0,n):''}
function ts(v){return Number.isSafeInteger(v)&&v>=0&&v<=8640000000000000?v:0}
function norm(m){m=m&&typeof m==='object'?m:{};return {folder:text(m.folder,40),difficulty:['easy','medium','hard'].indexOf(m.difficulty)>=0?m.difficulty:'medium',favorite:m.favorite===true,pack:text(m.pack,40),used:Math.min(9999,Number.isInteger(m.used)&&m.used>=0?m.used:0),lastUsed:ts(m.lastUsed),deletedAt:ts(m.deletedAt),updatedAt:ts(m.updatedAt),history:Array.isArray(m.history)?m.history.slice(-3).filter(function(x){return x&&typeof x.t==='string'}).map(function(x){return {t:text(x.t,240),k:['mc','vote','who','said'].indexOf(x.k)>=0?x.k:'mc',tf:x.tf===true,o:Array.isArray(x.o)?x.o.slice(0,4).map(function(y){return text(y,100)}):[],a:Number.isInteger(x.a)?x.a:-1,s:[10,20,30,45,60,90].indexOf(x.s)>=0?x.s:20,x:text(x.x,240),at:ts(x.at)}}):[]}}
function snapshot(q,now){return {t:q.t,k:q.k,tf:q.tf,o:q.o,a:q.a,s:q.s,x:q.x,at:now}}
function edit(q,old,now){var m=norm(q.studio||old&&old.studio);if(old&&JSON.stringify(snapshot(old,0))!==JSON.stringify(snapshot(q,0)))m.history=norm({history:m.history.concat([snapshot(old,now)])}).history;m.updatedAt=now;return Object.assign({},q,{studio:m})}
function active(q){return !norm(q.studio).deletedAt}
function expired(q,now){var t=norm(q.studio).deletedAt;return t>0&&now-t>=30*DAY}
function clean(s){return text(s,240).toLowerCase().normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').trim()}
function duplicate(a,b){var x=clean(a),y=clean(b);if(!x||!y)return false;if(x===y)return true;var aa=new Set(x.split(' ')),bb=new Set(y.split(' ')),n=0;aa.forEach(function(v){if(bb.has(v))n++});return Math.min(aa.size,bb.size)>=3&&n/(aa.size+bb.size-n)>=.8}
function similar(q,rows){return rows.filter(function(x){return active(x)&&x.id!==q.id&&duplicate(x.t,q.t)})}
function filter(rows,f){f=f||{};return rows.filter(function(q){var m=norm(q.studio);return (f.mode==='trash'?!!m.deletedAt:!m.deletedAt)&&(!f.folder||m.folder===f.folder)&&(!f.pack||m.pack===f.pack)&&(!f.difficulty||m.difficulty===f.difficulty)&&(!f.search||clean(q.t).indexOf(clean(f.search))>=0)&& (f.mode!=='favorite'||m.favorite)&&(f.mode!=='unused'||!m.used)&&(f.mode!=='used'||m.used>0)})}
function quality(q){var notes=[];if(q.k==='mc'&&!q.tf){var o=q.o.map(clean);if(new Set(o).size!==o.length)notes.push('خيارات متكررة');if(q.s===10&&q.t.length>100)notes.push('مدة قصيرة لنص طويل')}if(q.t.length<8)notes.push('نص قصير؛ راجع وضوح السؤال');return notes}
var api={norm:norm,edit:edit,active:active,expired:expired,filter:filter,similar:similar,quality:quality,snapshot:snapshot};root.MajlisQuestionStudio=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
