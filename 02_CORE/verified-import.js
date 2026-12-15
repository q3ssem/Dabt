// TITAN II — verified package import with relative module support (fixes TITAN-R0410-001).
// Every code file of the package graph is fetched, checked against its SHA-256 and size, and
// only then evaluated. Relative specifiers inside the verified sources are rewritten to blob
// URLs (or self-contained data URLs in native offline mode) of verified dependencies; import.meta.url is
// pinned to the file's original http URL so asset paths built from it keep working.
// Nothing is evaluated from an unverified byte; any mismatch fails the whole package.
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
const SPEC=/(\b(?:import|export)\s*[{*\w$][^'"`;]*?\bfrom\s*)(['"])([^'"]+)\2|((?:^|[;\n}])\s*import\s*)(['"])([^'"\n]+)\5|(\bimport\(\s*)(['"])([^'"]+)\8(\s*\))/g;
const moduleCache=new Map();// verified module URLs, separated by origin and transport
// WebKit can reject blob: module loads while its native offline mode is active.
// Base64 avoids escaping nested specifiers; the fragment keeps distinct paths distinct.
function dataURL(bytes,mime,limit){
 if(bytes.byteLength>limit)throw Error('offline resource exceeds safe size');
 let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return 'data:'+mime+';base64,'+btoa(binary);
}
function classified(error,response){const code=response?.headers?.get?.('x-mindlab-error');if(code)error.code=code;else if(response&&!error.code)error.code='http-'+response.status;return error}
function offlineModuleURL(text,mime,original){return dataURL(new TextEncoder().encode(text),mime,2*1024*1024)+'#'+encodeURIComponent(original)}
const ASSET_MIME=Object.freeze({png:'image/png',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',svg:'image/svg+xml',avif:'image/avif',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',otf:'font/otf',wav:'audio/wav',ogg:'audio/ogg',mp3:'audio/mpeg',m4a:'audio/mp4'});
export function createVerifiedImporter({baseURL,fetcher=globalThis.fetch.bind(globalThis),crypto=globalThis.crypto,cacheStorage=globalThis.caches,isOffline=()=>globalThis.navigator?.onLine===false}){
 const base=new URL(baseURL,location.href);
 async function cacheCandidates(){
  const prefix='mindlab6-sw-scope:'+encodeURIComponent(base.pathname)+':';let names=[];try{names=await cacheStorage?.keys()??[]}catch{}
  const scoped=names.filter(n=>n.startsWith(prefix)&&n.endsWith('-verified'));
  return scoped.length?scoped:names.filter(n=>n.startsWith('mindlab6-sw-')&&!n.startsWith('mindlab6-sw-scope:')&&n.endsWith('-verified'));
 }
 async function bytesOf(f,signal,candidates){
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
  const offline=isOffline();let cachedFailure;
  if(offline&&cacheStorage){
   const ext=f.path.split('.').pop().toLowerCase();
   const mediaKey=Object.hasOwn(ASSET_MIME,ext)?ext+':'+f.bytes+':'+f.sha256:null;
   for(const name of candidates??await cacheCandidates()){
    signal?.throwIfAborted();
    try{let r=await cacheStorage.match(url,{cacheName:name});const alias=r?.headers.get('x-mindlab-media-key');if(alias){if(!mediaKey||alias!==mediaKey)continue;r=await cacheStorage.match(new URL('__mindlab_internal__/media/'+mediaKey,base).href,{cacheName:name});}const b=await checked(r);if(b)return b}catch(e){if(signal?.aborted)throw e;cachedFailure=e;}
   }
  }
  const options={signal,cache:offline?'default':'no-cache',credentials:'same-origin'};
  let failure;
  try{const r=await fetcher(url,options);if(!r.ok)throw classified(Error('package file unavailable: '+f.path),r);const b=await checked(r);if(b)return b;failure=Error('package integrity failure: '+f.path)}catch(e){if(signal?.aborted)throw e;failure=e}
  // One fresh network retry, only online. A stale worker/CDN response never bypasses the pinned digest.
  if(!offline){signal?.throwIfAborted();const fresh=new URL(url);fresh.searchParams.set('__ml_recover',f.sha256);try{const r=await fetcher(fresh.href,{...options,cache:'reload'});if(!r.ok&&r.headers?.get?.('x-mindlab-error'))failure=classified(failure??Error('package file unavailable: '+f.path),r);const b=await checked(r);if(b)return b}catch(e){if(signal?.aborted)throw e}}
  if(offline)throw Error('verified offline bytes unavailable: '+f.path+'; '+String(failure?.message??failure)+(cachedFailure?'; cache: '+String(cachedFailure.message??cachedFailure):''),{cause:failure});
  throw failure;
 }
 async function load(pkg,{signal}={}){
  signal?.throwIfAborted();
  const offline=isOffline();
  const moduleURL=(text,mime,path)=>offline?offlineModuleURL(text,mime,new URL(path,base).href):URL.createObjectURL(new Blob([text],{type:mime}));
  const byPath=new Map(pkg.code.map(f=>[f.path,f])),urlOf=new Map();
  const keyOf=f=>base.href+'|'+(offline?'data':'blob')+'|'+f.path+'@'+f.sha256;
  // Read/hash independent sources with three bounded readers. Preserve manifest dependency order
  // when rewriting and evaluating. No shared pending promise tied to another session's abort.
  const candidates=offline&&cacheStorage?await cacheCandidates():undefined;
  const missing=pkg.code.filter(f=>!moduleCache.has(keyOf(f))),sources=new Map();
  // Refill a free slot without waiting for the slowest file. Drain before
  // returning an error so a failed load cannot leave orphan readers.
  let cursor=0,failure;
  async function readNext(){
   while(!failure && cursor<missing.length){
    const f=missing[cursor++];
    try{
     signal?.throwIfAborted();
     sources.set(f.path,new TextDecoder().decode(await bytesOf(f,signal,candidates)));
    }catch(error){failure??={error};}
   }
  }
  await Promise.all(Array.from({length:Math.min(3,missing.length)},readNext));
  if(failure)throw failure.error;
  signal?.throwIfAborted();
  for(const f of pkg.code){
   const key=keyOf(f);
   if(!moduleCache.has(key)){
    const text=sources.get(f.path);if(text===undefined)throw Error('verified source missing: '+f.path);let url;
    // JSON modules (import x from './a.json' with {type:'json'}) must keep a JSON MIME type and are not rewritten.
    if(/\.json$/i.test(f.path))url=moduleURL(text,'application/json',f.path);
    else{
    const dir=f.path.slice(0,f.path.lastIndexOf('/')+1);
    const resolve=spec=>{if(!/^\.{1,2}\//.test(spec))throw Error('non-relative import in package: '+spec);const p=new URL(spec,'https://pkg/'+dir).pathname.slice(1);const dep=byPath.get(p);if(!dep)throw Error('import outside manifest: '+p);const u=urlOf.get(p);if(!u)throw Error('dependency order violated: '+p);return u;};
    const rewritten=text.replace(SPEC,(m,a,q1,s1,b,q2,s2,c,q3,s3,d)=>a!==undefined?a+q1+resolve(s1)+q1:b!==undefined?b+q2+resolve(s2)+q2:c+q3+resolve(s3)+q3+d)
     .replace(/\bimport\.meta\.url\b/g,JSON.stringify(new URL(f.path,base).href));
    url=moduleURL(rewritten,'text/javascript',f.path);
    }

    moduleCache.set(key,url);
   }
   urlOf.set(f.path,moduleCache.get(key));
  }
  signal?.throwIfAborted();
  let module;try{module=await import(urlOf.get(pkg.entry));}catch(error){if(signal?.aborted)throw error;throw Error('verified module import failed ('+(offline?'data':'blob')+'): '+pkg.entry+'; '+String(error?.message??error),{cause:error});}
  signal?.throwIfAborted();
  if((!offline&&pkg.id!=='pz_xloot')||typeof module.createDriver!=='function')return module;
  // The adapter receives only this package's pinned resources. No global fetch or
  // DOM monkey-patch; every read is re-verified and bound to the host session signal.
  const assets=new Map(pkg.assets.map(a=>[new URL(a.path,base).href,a]));
  const resource=url=>{const f=assets.get(new URL(url,base).href);if(!f)throw Error('resource outside verified package');return f};
  const verifiedResources=Object.freeze({
   nativeOffline:offline,
   has:url=>assets.has(new URL(url,base).href),
   async text(url,signal){return new TextDecoder().decode(await bytesOf(resource(url),signal))},
   async url(url,signal){const f=resource(url),mime=ASSET_MIME[f.path.split('.').pop().toLowerCase()];if(!mime)throw Error('unsupported offline asset type');return dataURL(await bytesOf(f,signal),mime,12*1024*1024)}
  });
  return Object.freeze({...module,createDriver:options=>module.createDriver({...options,verifiedResources})});
 }
 return Object.freeze({load,verifyAssets:async(pkg,{signal}={})=>{for(const a of pkg.assets)await bytesOf(a,signal);return pkg.assets.length}});
}
