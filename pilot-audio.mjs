// R07 pilot only. Preserve original tone and authored WAV content.
import {AudioService} from './02_CORE/audio.js';
import {interactionTone} from './02_CORE/tone.js';
export class PilotAudio extends AudioService {
  #context=null; #gain=null; #source=null; #epoch=0; #cache=new Map(); #hidden=false;
  #stats={started:0,ended:0,blocked:0,failed:0,last:'idle'};
  diagnostics(){return {...this.#stats,muted:this.muted,context:this.#context?.state??'uninitialized',cached:this.#cache.size,active:!!this.#source}}
  #ensure(){
    if(this.#context)return this.#context;
    const C=window.AudioContext||window.webkitAudioContext;
    if(!C)return null;
    const c=new C();const g=c.createGain();g.gain.value=0.8;g.connect(c.destination);
    this.#context=c;this.#gain=g;return c;
  }
  // Must be invoked directly from a real user gesture before awaiting anything.
  async enable(){
    this.setMuted(false);
    return this.play(interactionTone('tap'));
  }
  setMuted(value){super.setMuted(value);if(this.muted)this.#stats.last='muted'}
  stop(){
    ++this.#epoch;
    const s=this.#source;this.#source=null;
    if(s){try{s.stop()}catch{}try{s.disconnect()}catch{}}
    super.stop();
  }
  bindVisibility(doc,scope){
    super.bindVisibility(doc,scope);
    const sync=()=>{this.#hidden=doc.hidden;if(this.#hidden)this.stop()};
    scope.listen(doc,'visibilitychange',sync);
    scope.listen(window,'pagehide',()=>{this.#hidden=true;this.stop();this.#cache.clear()});
    scope.listen(window,'pageshow',sync);
    scope.add(()=>{this.stop();this.#cache.clear();if(this.#context){this.#context.close().catch(()=>{});this.#context=null;this.#gain=null}});
    sync();
  }
  async play(media){
    this.stop();
    if(this.muted||this.#hidden)return false;
    const token=this.#epoch;
    try {
      const c=this.#ensure();
      if(!c){const ok=await super.play(media);if(ok){this.#stats.started++;this.#stats.last='media-playing'}else{this.#stats.blocked++;this.#stats.last='blocked'}return ok}
      // resume() is called synchronously in the original gesture stack on iOS.
      const resumed=c.state==='running'?Promise.resolve():c.resume();
      let timer;
      try{await Promise.race([resumed,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('audio resume timeout')),1500)})])}finally{clearTimeout(timer)}
      if(token!==this.#epoch||this.muted||this.#hidden)return false;
      if(c.state!=='running'){this.#stats.blocked++;this.#stats.last='blocked';return false}
      const url=media.currentSrc||media.src;
      if(!url)throw Error('missing audio source');
      let pending=this.#cache.get(url);
      if(!pending){
        pending=fetch(url).then(r=>{if(!r.ok)throw Error('audio fetch');return r.arrayBuffer()}).then(b=>c.decodeAudioData(b));
        this.#cache.set(url,pending);
        pending.catch(()=>{if(this.#cache.get(url)===pending)this.#cache.delete(url)});
        while(this.#cache.size>12)this.#cache.delete(this.#cache.keys().next().value);
      }
      const buffer=await pending;
      if(token!==this.#epoch||this.muted||this.#hidden)return false;
      const s=c.createBufferSource();s.buffer=buffer;s.connect(this.#gain);this.#source=s;
      s.onended=()=>{if(this.#source===s)this.#source=null;try{s.disconnect()}catch{}this.#stats.ended++};
      s.start();this.#stats.started++;this.#stats.last='playing';
      return true;
    }catch(e){
      if(token!==this.#epoch)return false;
      this.#stats.failed++;this.#stats.last='failed';return false;
    }
  }
}
