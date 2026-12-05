// R04.09: bounded, verified bytes only. No module evaluation, audio, or persistent cache.
import {validatePackage} from './package-contract.js';
export function createPackageReader(manifest,baseURL,{fetcher=globalThis.fetch,crypto=globalThis.crypto,maxFileBytes=8*1024*1024}={}){
 const p=validatePackage(manifest),files=new Map(p.files.map(f=>[f.path,f]));
 const base=new URL(baseURL);if(!['http:','https:'].includes(base.protocol)||base.username||base.password||base.search||base.hash||!base.pathname.endsWith('/'))throw Error('invalid package base');
 if(!Number.isSafeInteger(maxFileBytes)||maxFileBytes<1||maxFileBytes>64*1024*1024)throw Error('invalid byte budget');
 function file(path){const f=files.get(path);if(!f||f.bytes>maxFileBytes)throw Error('resource outside budget or manifest');return f}
 function key(path){const f=file(path);return p.id+'@'+p.version+':'+f.path+':'+f.sha256}
 async function read(path,{signal}={}){
  const f=file(path);signal?.throwIfAborted();
  const url=new URL(f.path,base);
  const response=await fetcher(url.href,{signal,redirect:'error',credentials:'same-origin',cache:'no-cache'});
  if(!response.ok||response.redirected)throw Error('resource response failed');
  if(response.url&&response.url!==url.href)throw Error('resource URL mismatch');
  const reader=response.body?.getReader();
  if(!reader){if(f.bytes!==0)throw Error('missing body');}
  const out=new Uint8Array(f.bytes);let offset=0;
  if(reader){
   try{while(true){signal?.throwIfAborted();const {done,value}=await reader.read();if(done)break;if(value.byteLength>out.length-offset)throw Error('resource size mismatch');out.set(value,offset);offset+=value.byteLength;}}
   catch(e){try{await reader.cancel()}catch{}throw e}finally{reader.releaseLock();}
  }
  if(offset!==f.bytes)throw Error('resource size mismatch');
  signal?.throwIfAborted();
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',out)),x=>x.toString(16).padStart(2,'0')).join('');
  signal?.throwIfAborted();if(digest!==f.sha256)throw Error('resource digest mismatch');return out;
 }
 return Object.freeze({manifest:p,key,read,bytes:path=>file(path).bytes});
}
export async function warmPackageResource(pool,reader,path,{saveData=false,visible=true}={}){
 if(saveData||!visible)return {status:'skipped'};
 const result=await pool.warm(reader.key(path),signal=>reader.read(path,{signal}),{bytes:reader.bytes(path)});
 // The cached mutable byte array is private to the adapter; return a copy to consumers.
 return result.status==='ready'?{status:'ready',value:result.value.slice()}:result;
}
