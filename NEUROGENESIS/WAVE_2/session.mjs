import * as m from './models.mjs';
export const IDS=['NG06','NG09','NG10','NG12','NG13','NG17'];
export const makers={NG06:m.prospective,NG09:m.paper,NG10:m.patterns,NG12:m.hawk,NG13:m.orchestra,NG17:m.switching};
const integer=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
export function createRound(id,seed,level,mode='practice'){
 if(!IDS.includes(id)||!Number.isInteger(seed)||seed<0||seed>0xffffffff||![1,2,3].includes(level)||!['practice','timed','audio-visual'].includes(mode))throw Error('round parameters');
 if(id!=='NG12'&&mode==='timed'||id!=='NG13'&&mode==='audio-visual')throw Error('mode');
 const g=makers[id](seed,level);
 let phase=['NG06','NG12','NG13'].includes(id)?'study':'play',index=0,picks=[],rule=null,next=null,result=null,exposure=null;
 const metrics={ordinaryCorrect:0,ordinaryTotal:0,intentHits:0,intentMisses:0,falseAlarms:0,switchCorrect:0,switchTotal:0,repeatCorrect:0,repeatTotal:0,initialCorrect:0,initialTotal:0,congruentCorrect:0,congruentTotal:0,incongruentCorrect:0,incongruentTotal:0};
 const done=r=>{result=Object.freeze({...r,mode});phase='done';return true};
 function dispatch(a){
  if(!a||['done','cancelled'].includes(phase))return false;
  if(a.type==='cancel'){phase='cancelled';return true}
  if(phase==='study'){
   if(a.type!=='begin')return false;
   phase=id==='NG06'?'play':id==='NG12'?'exposure':'sequence';return true
  }
  if(phase==='exposure'){
   if(a.type!=='exposureComplete'||!Number.isFinite(a.elapsed)||a.elapsed<0)return false;
   exposure=a.elapsed;
   if(mode==='timed'&&(exposure<g.exposureMs||exposure>g.exposureMs+100)){phase='cancelled';return true}
   phase='mask';return true
  }
  if(phase==='mask'){if(a.type!=='maskComplete')return false;phase='play';return true}
  if(phase==='sequence'){
   if(a.type!=='sequenceComplete')return false;phase='play';return true
  }
  if(phase!=='play')return false;
  if(id==='NG06'){
   if(a.type!=='respond'||!integer(a.choice,3))return false;
   const x=g.items[index],target=x.symbol===g.future;
   if(target){if(a.choice===2)metrics.intentHits++;else metrics.intentMisses++}
   else{metrics.ordinaryTotal++;if(a.choice===2)metrics.falseAlarms++;else if(a.choice===x.value%2)metrics.ordinaryCorrect++}
   index++;
   if(index===g.items.length)return done({correct:metrics.ordinaryCorrect===metrics.ordinaryTotal&&metrics.intentMisses===0,score:metrics.ordinaryCorrect+metrics.intentHits,max:g.items.length,metrics:Object.freeze({...metrics})});
   return true
  }
  if(id==='NG09'){
   if(a.type==='choose'&&integer(a.choice,16)){if(picks.includes(a.choice))picks=picks.filter(x=>x!==a.choice);else if(picks.length<g.answer.length)picks.push(a.choice);else return false;return true}
   if(a.type==='submit'&&picks.length===g.answer.length){const score=picks.filter(x=>g.answer.includes(x)).length;return done({correct:score===g.answer.length,score,max:g.answer.length,expected:[...g.answer]})}
   return false
  }
  if(id==='NG10'){
   if(a.type==='rule'&&integer(a.choice,level+2)){rule=a.choice;return true}
   if(a.type==='next'&&g.choices.includes(a.choice)){next=a.choice;return true}
   if(a.type==='submit'&&rule!==null&&next!==null){const score=Number(rule===g.rule)+Number(next===g.answer);return done({correct:score===2,score,max:2,expectedRule:g.rule,expectedNext:g.answer})}
   return false
  }
  if(id==='NG12'){
   if(a.type!=='choose'||!integer(a.choice,g.n))return false;
   return done({correct:a.choice===g.target,score:Number(a.choice===g.target),max:1,expected:g.target,nominalMs:mode==='timed'?g.exposureMs:null,observedMs:mode==='timed'?exposure:null})
  }
  if(id==='NG13'){
   if(a.type==='undo'&&picks.length){picks.pop();return true}
   if(a.type==='choose'&&integer(a.choice,5)&&picks.length<g.answer.length){picks.push(a.choice);return true}
   if(a.type==='submit'&&picks.length===g.answer.length){const score=picks.filter((x,i)=>x===g.answer[i]).length;return done({correct:score===g.answer.length,score,max:g.answer.length,reverse:g.reverse,expected:[...g.answer]})}
   return false
  }
  if(id==='NG17'){
   if(a.type!=='respond'||!integer(a.choice,2))return false;
   const x=g.items[index],kind=index===0?'initial':x.rule===g.items[index-1].rule?'repeat':'switch',congruence=x.shape===x.texture?'congruent':'incongruent',correct=a.choice===x.answer;
   metrics[kind+'Total']++;metrics[kind+'Correct']+=Number(correct);metrics[congruence+'Total']++;metrics[congruence+'Correct']+=Number(correct);index++;
   if(index===g.items.length){const score=metrics.initialCorrect+metrics.switchCorrect+metrics.repeatCorrect;return done({correct:score===g.items.length,score,max:g.items.length,metrics:Object.freeze({...metrics})})}
   return true
  }
  return false
 }
 function view(){
  const v={id,seed,level,mode,phase,result};
  if(['done','cancelled','mask'].includes(phase))return v;
  if(id==='NG06')return phase==='study'?{...v,future:g.future,total:g.items.length}:{...v,index,total:g.items.length,item:{...g.items[index]}};
  if(id==='NG09')return {...v,width:g.width,height:g.height,folds:[...g.folds],holes:g.holes.map(h=>[...h]),count:g.answer.length,picks:[...picks]};
  if(id==='NG10')return {...v,prefix:[...g.prefix],choices:[...g.choices],ruleCount:level+2,rule,next};
  if(id==='NG12')return {...v,n:g.n,nominalMs:g.exposureMs,...(phase==='exposure'?{shapes:[...g.shapes],targetShape:g.targetShape}:{})};
  if(id==='NG13')return {...v,count:g.answer.length,reverse:g.reverse,...(phase==='sequence'?{sequence:[...g.sequence]}:{}),picks:[...picks]};
  const x=g.items[index];return {...v,index,total:g.items.length,item:{rule:x.rule,shape:x.shape,texture:x.texture}}
 }
 return Object.freeze({dispatch,view})
}
