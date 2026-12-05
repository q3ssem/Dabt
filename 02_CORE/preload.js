// Optional bounded prefetch of verified package resources, not a service worker.
// Loaders must honor AbortSignal and validate bytes before resolving.
// Values are retained only inside this pool; JS module cache/network cache are browser-owned.
export class PreloadPool{
 #entries=new Map(); #pending=0; #maxEntries; #maxConcurrent; #maxBytes; #bytes=0;
 constructor({maxEntries=4,maxConcurrent=2,maxBytes=6*1024*1024}={}){
  if(!Number.isSafeInteger(maxEntries)||maxEntries<1||maxEntries>32||!Number.isSafeInteger(maxConcurrent)||maxConcurrent<1||maxConcurrent>maxEntries||!Number.isSafeInteger(maxBytes)||maxBytes<1||maxBytes>64*1024*1024)throw Error('invalid preload budget');
  this.#maxEntries=maxEntries;this.#maxConcurrent=maxConcurrent;this.#maxBytes=maxBytes;
 }
 stats(){return Object.freeze({entries:this.#entries.size,pending:this.#pending,bytes:this.#bytes});}
 #drop(key,entry){if(this.#entries.get(key)!==entry)return;this.#entries.delete(key);this.#bytes-=entry.bytes;if(entry.pending)entry.controller.abort();}
 invalidate(key){const e=this.#entries.get(key);if(e)this.#drop(key,e);}
 clear(){for(const [key,e] of this.#entries)this.#drop(key,e);}
 #touch(key,e){this.#entries.delete(key);this.#entries.set(key,e);}
 warm(key,loader,{bytes}={}){
  if(typeof key!=='string'||!key||key.length>512||typeof loader!=='function'||!Number.isSafeInteger(bytes)||bytes<0||bytes>this.#maxBytes)return Promise.resolve({status:'skipped'});
  const existing=this.#entries.get(key);
  if(existing){if(existing.bytes!==bytes)return Promise.resolve({status:'skipped'});this.#touch(key,existing);return existing.promise;}
  if(this.#pending>=this.#maxConcurrent)return Promise.resolve({status:'skipped'});
  // Never abort another in-flight load just to admit speculation.
  while(this.#entries.size>=this.#maxEntries||this.#bytes+bytes>this.#maxBytes){
   const old=[...this.#entries].find(([,v])=>!v.pending);
   if(!old)return Promise.resolve({status:'skipped'});
   this.#drop(...old);
  }
  const entry={controller:new AbortController(),pending:true,bytes,promise:null};
  this.#pending++;this.#bytes+=bytes;this.#entries.set(key,entry);
  entry.promise=Promise.resolve().then(()=>{
   if(entry.controller.signal.aborted)throw Error('aborted');
   return loader(entry.controller.signal);
  }).then(value=>{
   if(entry.controller.signal.aborted||this.#entries.get(key)!==entry)return {status:'cancelled'};
   return {status:'ready',value};
  },()=>{
   const cancelled=entry.controller.signal.aborted;
   this.#drop(key,entry);return {status:cancelled?'cancelled':'failed'};
  }).finally(()=>{entry.pending=false;this.#pending--});
  return entry.promise;
 }
}
