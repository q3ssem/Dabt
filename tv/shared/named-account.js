/* Shared named-account identity. Real authentication is provided by Supabase Auth. */
(function(root){'use strict';
function username(value){if(typeof value!=='string')throw Error('اكتب اسم المستخدم');var n=value.trim().normalize('NFKC').toLowerCase();if(!/^[\p{L}\p{N}][\p{L}\p{N}_-]{2,23}$/u.test(n))throw Error('اسم المستخدم من 3 إلى 24 حرفًا أو رقمًا دون مسافات');return n}
function password(value,name){if(typeof value!=='string'||Array.from(value).length<10||new TextEncoder().encode(value).length>72||!value.trim()||value.toLowerCase()===name)throw Error('اختر كلمة سر من 10 أحرف على الأقل، لا تتجاوز 72 بايت ولا تطابق اسم المستخدم');return value}
async function alias(value){var n=username(value),h=await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode('majlis-named-v1:'+n));return Array.from(new Uint8Array(h),function(b){return b.toString(16).padStart(2,'0')}).join('')+'@named.majlis.invalid'}
async function credentials(name,secret){var n=username(name);return {username:n,email:await alias(n),password:password(secret,n)}}
var api={username:username,password:password,alias:alias,credentials:credentials};root.MajlisNamedAccount=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
