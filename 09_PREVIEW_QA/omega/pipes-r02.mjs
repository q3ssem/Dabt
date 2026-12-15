import {createDriver} from '../../04_PUZZLES/dragonwar1/042/driver.mjs';
import {Scope} from '../../02_CORE/scope.js';
import {AudioService} from '../../02_CORE/audio.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
let log=[],n=0;
class Media{
 canPlayType(){return 'probably'}
 play(){this.paused=false;log.push(this);assert(readFileSync(new URL(this.src)).length);return Promise.resolve()}
 pause(){this.paused=true;this.onpause?.()}
 removeAttribute(){this.src=null}
 load(){}
}
for(let i=0;i<25;i++){
 const scope=new Scope(),doc=new EventTarget(),audio=new AudioService(),ctrl=new AbortController();
 doc.defaultView=Object.assign(new EventTarget(),{Audio:Media});doc.hidden=false;audio.setMuted(false);audio.bindVisibility(doc,scope);
 const d=createDriver({target:{ownerDocument:doc},scope,signal:ctrl.signal,services:{audio}});
 const start=log.length;
 d.dispatch({type:'rotate',index:-1});assert.equal(log.length,start);
 for(let k=0;k<10;k++)d.dispatch({type:'rotate',index:k});
 assert.equal(log.length,start+1);assert.match(log.at(-1).src,/turn_01/);
 const late=log.at(-1).onended;
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));late();
 assert.equal(log.length,start+1);
 d.dispatch({type:'rotate',index:2});const last=log.at(-1);assert.match(last.src,/turn_02/);
 d.dispatch({type:'reset'});assert(last.paused);
 const x=d.serialize();assert(d.restore(x));audio.setMuted(true);
 d.dispatch({type:'rotate',index:1});await Promise.resolve();assert.equal(log.length,start+2);
 d.dispose();d.dispose();ctrl.abort();scope.dispose();assert.equal(scope.stats().total,0);
 assert(log.slice(start).every(v=>v.src===null));n++;
}
console.log({cycles:n,rotations:12*n,plays:log.length,scope:'real driver + AudioService; fake Audio, no DOM mount or physical playback'});
