// TITAN II — verified package import with relative module support (fixes TITAN-R0410-001).
// Every code file of the package graph is fetched, checked against its SHA-256 and size, and
// only then evaluated. Relative specifiers inside the verified sources are rewritten to blob
// URLs of their already-verified dependencies (dependencies first), and import.meta.url is
// pinned to the file's original http URL so asset paths built from it keep working.
// Nothing is evaluated from an unverified byte; any mismatch fails the whole package.
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const SPEC=/(\b(?:import|export)\s*[{*\w$][^'"`;]*?\bfrom\s*)(['"])([^'"]+)\2|((?:^|[;\n}])\s*import\s*)(['"])([^'"\n]+)\5|(\bimport\(\s*)(['"])([^'"]+)\8(\s*\))/g;
const moduleCache=new Map();// key: path@sha256 -> Promise<blobURL>; one evaluation per verified file
export function createVerifiedImporter({baseURL,fetcher=globalThis.fetch.bind(globalThis),crypto=globalThis.crypto,cacheStorage=globalThis.caches,isOffline=()=>globalThis.navigator?.onLine===false}){
 const base=new URL(baseURL,location.href);
 async function bytesOf(f,signal){
  const url=new URL(f.path,base).href;
  const checked=async r=>{
   signal?.throwIfAborted();
   if(!r?.ok)return null;
   const b=new Uint8Array(await r.arrayBuffer());
   signal?.throwIfAborted();
   const valid=b.byteLength===f.bytes&&hex(await crypto.subtle.digest('SHA-256',b))===f.sha256;
   signal?.throwIfAborted();
   return valid?b:null;
  };
  // Native offline fetch may fail before reaching the controlling worker.
  // Existing verified caches are only candidates: check pinned digest again.
  const offline=isOffline();
  if(offline&&cacheStorage){
   let names=[];try{names=await cacheStorage.keys()}catch{}
   for(const name of names.filter(n=>n.startsWith('mindlab6-sw-')&&n.endsWith('-verified'))){
    signal?.throwIfAborted();
    try{const b=await checked(await cacheStorage.match(url,{cacheName:name}));if(b)return b}catch(e){if(signal?.aborted)throw e;}
   }
  }
  const r=await fetcher(url,{signal,cache:offline?'default':'no-cache',credentials:'same-origin'});
  if(!r.ok)throw Error('package file unavailable: '+f.path);
  const b=await checked(r);
  if(!b)throw Error('package integrity failure: '+f.path);
  return b;
 }
 async function load(pkg,{signal}={}){
  const byPath=new Map(pkg.code.map(f=>[f.path,f]));
  const urlOf=new Map();
  for(const f of pkg.code){// manifest order: dependencies before dependants
   const key=f.path+'@'+f.sha256;
   if(!moduleCache.has(key))moduleCache.set(key,(async()=>{
    const text=new TextDecoder().decode(await bytesOf(f,signal));
    // JSON modules (import x from './a.json' with {type:'json'}) must keep a JSON MIME type and are not rewritten.
    if(/\.json$/i.test(f.path))return URL.createObjectURL(new Blob([text],{type:'application/json'}));
    const dir=f.path.slice(0,f.path.lastIndexOf('/')+1);
    const resolve=spec=>{if(!/^\.{1,2}\//.test(spec))throw Error('non-relative import in package: '+spec);const p=new URL(spec,'https://pkg/'+dir).pathname.slice(1);const dep=byPath.get(p);if(!dep)throw Error('import outside manifest: '+p);const u=urlOf.get(p);if(!u)throw Error('dependency order violated: '+p);return u;};
    const rewritten=text.replace(SPEC,(m,a,q1,s1,b,q2,s2,c,q3,s3,d)=>a!==undefined?a+q1+resolve(s1)+q1:b!==undefined?b+q2+resolve(s2)+q2:c+q3+resolve(s3)+q3+d)
     .replace(/\bimport\.meta\.url\b/g,JSON.stringify(new URL(f.path,base).href));
    return URL.createObjectURL(new Blob([rewritten],{type:'text/javascript'}));
   })().catch(e=>{moduleCache.delete(key);throw e}));
   urlOf.set(f.path,await moduleCache.get(key));
  }
  return import(urlOf.get(pkg.entry));
 }
 return Object.freeze({load,verifyAssets:async(pkg,{signal}={})=>{for(const a of pkg.assets)await bytesOf(a,signal);return pkg.assets.length}});
}
