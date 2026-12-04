import * as m from './models.mjs';
export const IDS=['NG04','NG08','NG15','NG16','NG24'];
export const makers={NG04:m.palace,NG08:m.city,NG15:m.driver,NG16:m.radar,NG24:m.estimate};
const valid=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
export function createRound(id,seed,level,mode='practice'){
 if(!IDS.includes(id)||!Number.isInteger(seed)||seed<0||seed>0xffffffff||![1,2,3].includes(level)||!['practice','timed'].includes(mode)||(mode==='timed'&&!['NG15','NG24'].includes(id)))throw Error('invalid round');
 const g=makers[id](seed,level);
 let phase=['NG04','NG08','NG15','NG24'].includes(id)?'study':'play',i=0,score=0,picks=[],result=null,pos=g.start,heading=g.heading,lane=g.startLane,signaled=false,exposure=null;
 const metrics={roadCorrect:0,roadTotal:0,hits:0,misses:0,falseAlarms:0,correctRejections:0,signalTotal:0,weighted:0,weightedMax:0};
 const finish=r=>{result=Object.freeze({...r,mode});phase='done';return true};
 function dispatch(a){
  if(!a||['done','cancelled'].includes(phase))return false;
  if(a.type==='cancel'){phase='cancelled';return true}
  if(phase==='study'){
   if(a.type!=='begin')return false;
   phase=id==='NG04'?'mask':id==='NG24'?'exposure':'play';return true
  }
  if(phase==='exposure'){
   if(a.type!=='exposureComplete'||!Number.isFinite(a.elapsed)||a.elapsed<0)return false;
   exposure=a.elapsed;
   if(mode==='timed'&&(exposure<g.exposureMs||exposure>g.exposureMs+120)){phase='cancelled';return true}
   phase='mask';return true
  }
  if(phase==='mask'){if(a.type!=='maskComplete')return false;phase='play';return true}
  if(phase!=='play')return false;
  if(id==='NG04'){
   if(a.type!=='choose'||!valid(a.choice,16))return false;
   score+=Number(a.choice===g.objects[g.locations.indexOf(g.queries[i])]);i++;
   return i===g.queries.length?finish({correct:score===i,score,max:i}):true
  }
  if(id==='NG08'){
   if(a.type!=='move'||!valid(a.choice,g.n*g.n))return false;
   const target=g.path[i+1];score+=Number(a.choice===target);i++;
   // Explicit checkpoint correction: mistakes never cascade into impossible paths.
   pos=target;heading=g.headings[i];
   return i===g.commands.length?finish({correct:score===i,score,max:i}):true
  }
  if(id==='NG15'){
   if(a.type==='steer'&&valid(a.choice,3)){lane=a.choice;return true}
   if(a.type==='signal'&&!signaled){signaled=true;return true}
   if(a.type!=='tick'||(mode==='timed'&&(!Number.isFinite(a.elapsed)||a.elapsed<g.stepMs||a.elapsed>g.stepMs+150))) {
    if(a.type==='tick'&&mode==='timed'){phase='cancelled';return true}return false
   }
   const roadOK=lane===g.road[i],target=g.signals[i]===1,signalOK=signaled===target,roadWeight=g.weights[i]==='road'?2:1,signalWeight=3-roadWeight;
   metrics.roadTotal++;metrics.roadCorrect+=Number(roadOK);metrics.signalTotal+=Number(target);metrics.hits+=Number(target&&signaled);metrics.misses+=Number(target&&!signaled);metrics.falseAlarms+=Number(!target&&signaled);metrics.correctRejections+=Number(!target&&!signaled);metrics.weighted+=Number(roadOK)*roadWeight+Number(signalOK)*signalWeight;metrics.weightedMax+=3;i++;signaled=false;
   return i===g.road.length?finish({correct:metrics.weighted===metrics.weightedMax,score:metrics.weighted,max:metrics.weightedMax,metrics:Object.freeze({...metrics})}):true
  }
  if(id==='NG16'){
   if(a.type==='choose'&&valid(a.choice,g.cells.length)){if(picks.includes(a.choice))picks=picks.filter(x=>x!==a.choice);else picks.push(a.choice);return true}
   if(a.type!=='submit')return false;
   const hits=picks.filter(x=>g.answer.includes(x)).length,falseAlarms=picks.length-hits,misses=g.answer.length-hits;
   return finish({correct:misses===0&&falseAlarms===0,score:Math.max(0,hits-falseAlarms),max:g.answer.length,hits,misses,falseAlarms})
  }
  if(id==='NG24'){
   if(a.type!=='estimate'||!Number.isInteger(a.choice)||a.choice<g.min||a.choice>g.max)return false;
   const absoluteError=Math.abs(a.choice-g.n);
   return finish({correct:absoluteError===0,estimate:a.choice,actual:g.n,absoluteError,relativeError:absoluteError/g.n,nominalMs:mode==='timed'?g.exposureMs:null,observedMs:mode==='timed'?exposure:null})
  }
  return false
 }
 function view(){
  const v={id,seed,level,mode,phase,result};
  if(['done','cancelled','mask'].includes(phase))return v;
  if(id==='NG04')return phase==='study'?{...v,pairs:g.locations.map((x,j)=>({location:x,object:g.objects[j]}))}:{...v,index:i,total:g.queries.length,location:g.queries[i]};
  if(id==='NG08')return {...v,n:g.n,pos,heading,index:i,total:g.commands.length,...(phase==='play'?{command:g.commands[i]}:{})};
  if(id==='NG15')return {...v,index:i,total:g.road.length,lane,stepMs:g.stepMs,signaled,...(phase==='play'?{road:g.road[i],signal:g.signals[i],priority:g.weights[i]}:{})};
  if(id==='NG16')return {...v,cells:g.cells.map(x=>({...x})),shape:g.shape,texture:g.texture,picks:[...picks]};
  return {...v,nominalMs:g.exposureMs,min:g.min,max:g.max,...(phase==='exposure'?{positions:[...g.positions]}:{})}
 }
 return Object.freeze({dispatch,view})
}
