/* Registration only. Supabase Auth handles password verification and session issuance. */
(function(root){'use strict';
function create(opts){var origin=opts.origin,headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'apikey,content-type,authorization','Cache-Control':'no-store','Vary':'Origin','Content-Type':'application/json'};
function res(status,body){return new Response(JSON.stringify(body),{status:status,headers:headers})}
return async function(req){if(req.headers.get('origin')!==origin)return res(403,{error:'origin'});if(req.method==='OPTIONS')return new Response(null,{status:204,headers:headers});if(req.method!=='POST')return res(405,{error:'method'});if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))return res(415,{error:'content type'});if(!req.body||Number(req.headers.get('content-length')||0)>1024)return res(413,{error:'size'});
var v;try{var r=req.body.getReader(),chunks=[],n=0;while(true){var c=await r.read();if(c.done)break;n+=c.value.length;if(n>1024){await r.cancel();return res(413,{error:'size'})}chunks.push(c.value)}var data=new Uint8Array(n),i=0;chunks.forEach(function(c){data.set(c,i);i+=c.length});v=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));if(!v||Object.keys(v).sort().join()!=='code'||typeof v.code!=='string'||! /^[a-f0-9]{32}$/.test(v.code))return res(400,{error:'invalid request'})}catch(e){return res(400,{error:'invalid request'})}
try{if(!await opts.reserve())return res(429,{error:'registration temporarily limited'});var identity=await opts.credentials(v.code),ok=await opts.createUser(identity);return ok?res(201,{created:true}):res(409,{error:'try recovery login'})}catch(e){return res(503,{error:'registration unavailable'})}
}}
var api={create:create};root.MajlisAccountReceiver=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
