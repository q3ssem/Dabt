import {dual,rings,open} from './models.mjs';
export const makers={NG02:dual,NG20:rings};
export function createRound(id,seed,level,mode='practice'){
 if(!Object.hasOwn(makers,id)||!Number.isInteger(seed)||seed<0||seed>0xffffffff||![1,2,3].includes(level)||!['practice','timed'].includes(mode)||(id==='NG02'&&mode!=='practice'))throw Error('parameters');
 const g=makers[id](seed,level);let phase='study',i=0,selected=0,tick=0,strikes=0,result=null;
 const metrics={placeHits:0,placeMisses:0,placeFalseAlarms:0,placeCorrectRejections:0,symbolHits:0,symbolMisses:0,symbolFalseAlarms:0,symbolCorrectRejections:0,bothCorrect:0};
 function finish(r){result=Object.freeze({...r,mode});phase='done';return true}
 function fail(reason){strikes++;i=Math.max(0,i-1);tick=0;if(strikes>=g.strikes)return finish({correct:false,score:i,max:g.rings.length,strikes,reason});return true}
 function dispatch(a){
  if(!a||['done','cancelled'].includes(phase))return false;
  if(a.type==='cancel'){phase='cancelled';return true}
  if(phase==='study'){if(a.type!=='begin')return false;phase=id==='NG02'?'warmup':'play';return true}
  if(id==='NG02'){
   if(phase==='warmup'){if(a.type!=='continue')return false;i++;if(i===g.n)phase='play';return true}
   if(a.type==='toggle'&&[1,2].includes(a.bit)){selected^=a.bit;return true}
   if(a.type!=='submit'||a.confirm!==true)return false;
   const expected=g.masks[i-g.n];for(const [name,bit] of [['place',1],['symbol',2]]){const target=!!(expected&bit),answer=!!(selected&bit);metrics[name+(target?(answer?'Hits':'Misses'):(answer?'FalseAlarms':'CorrectRejections'))]++}
   metrics.bothCorrect+=Number(expected===selected);i++;selected=0;
   return i===g.items.length?finish({correct:metrics.bothCorrect===g.scored,score:metrics.bothCorrect,max:g.scored,metrics:Object.freeze({...metrics})}):true
  }
  const ring=g.rings[i];
  if(a.type==='step'&&mode==='practice'){tick++;if(tick>=ring.period*2)return fail('timeout');return true}
  if(a.type==='frame'&&mode==='timed'){if(!Number.isInteger(a.tick)||a.tick<tick)return false;tick=a.tick;if(tick>=ring.period*2)return fail('timeout');return true}
  if(a.type!=='cross')return false;
  if(!open(ring,tick))return fail('premature');
  i++;tick=0;
  return i===g.rings.length?finish({correct:true,score:i,max:g.rings.length,strikes}):true
 }
 function view(){const v={id,seed,level,mode,phase,result};if(['done','cancelled','study'].includes(phase))return v;if(id==='NG02')return {...v,n:g.n,index:i,total:g.items.length,item:{...g.items[i]},selected};return {...v,index:i,total:g.rings.length,ring:{...g.rings[i]},tick,strikes,maxStrikes:g.strikes}}
 return Object.freeze({dispatch,view})
}
