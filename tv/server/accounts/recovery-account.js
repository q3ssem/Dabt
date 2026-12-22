/* Recovery identity: 128-bit CSPRNG secret. The alias is NOT a real email. */
(function(root){'use strict';
function normalize(code){if(typeof code!=='string')throw Error('رمز الاستعادة غير صالح');var v=code.trim().toLowerCase().replace(/[\s-]/g,'');if(!/^[a-f0-9]{32}$/.test(v))throw Error('أدخل رمز الاستعادة الكامل');return v}
function generate(){var b=root.crypto.getRandomValues(new Uint8Array(16));return Array.from(b,function(v){return ('0'+v.toString(16)).slice(-2)}).join('').match(/.{8}/g).join('-').toUpperCase()}
async function credentials(code){var v=normalize(code),hash=new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode('majlis-recovery-v1:'+v))),alias=Array.from(hash,function(b){return ('0'+b.toString(16)).slice(-2)}).join('');return {email:alias+'@recovery.majlis.invalid',password:'Majlis!'+v}}
var api={normalize:normalize,generate:generate,credentials:credentials};root.MajlisRecoveryAccount=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
