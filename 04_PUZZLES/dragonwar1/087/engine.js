// ساعي الريح (pz_wind) — R02 rules. `plan` is the delivered engine, unchanged; the rest is the
// save/stage envelope used by the MINDLAB host (one record per stage, progress through `completed`).
import {WIND_STAGES} from './stages.mjs';
export const compass=['E','S','W','N'];
export function plan(stage, headings) {
 if(!Array.isArray(headings)||headings.length!==stage.windVanes.length||!headings.every(h=>compass.includes(h))) throw Error('Invalid wind directions');
 const pos=(r,c)=>r+','+c;
 const vanes=new Map(stage.windVanes.map((v,i)=>[pos(...v.cell),headings[i]])), stamps=new Map(stage.stamps.map(s=>[pos(...s.cell),s.id])), blocked=new Set(stage.obstacles.map(o=>pos(...o.cell))),seen=new Set(),picked=new Set(),frames=[];
 let [r,c]=stage.start.cell,heading=stage.start.heading;
 while(true) {
  const here=pos(r,c);
  heading=vanes.get(here)||heading;
  const key=here+':'+heading+':'+[...picked].sort().join('.');
  if(seen.has(key))return{result:'loop',at:[r,c],frames};seen.add(key);
  const [dy,dx]=({E:[0,1],S:[1,0],W:[0,-1],N:[-1,0]})[heading],nr=r+dy,nc=c+dx,next=pos(nr,nc);
  if(nr<0||nc<0||nr>=stage.board.rows||nc>=stage.board.columns)return{result:'edge',at:[r,c],frames};
  if(blocked.has(next))return{result:'chimney',at:[nr,nc],frames};
  r=nr;c=nc;const stamp=stamps.get(next),fresh=stamp&&!picked.has(stamp)?stamp:null;if(fresh)picked.add(fresh);
  frames.push({cell:[r,c],heading,stamp:fresh,picked:[...picked]});
  if(next===pos(...stage.goal.cell))return{result:stage.goal.requiredStamps.every(s=>picked.has(s))?'win':'missing',at:[r,c],frames};
 }
}

export const ORDER=WIND_STAGES.map(s=>s.id);
const byId=new Map(WIND_STAGES.map(s=>[s.id,s]));
export const stageOf=id=>byId.get(id);
const RESULTS=['win','edge','chimney','loop','missing'];
const fresh=s=>({headings:s.windVanes.map(v=>v.initialHeading),last:null,sends:0});
export function initial(){return {v:'WIND_R02',active:ORDER[0],completed:[],stages:Object.fromEntries(WIND_STAGES.map(s=>[s.id,fresh(s)]))}}
// Normalizes or rejects (null -> initial). A completed stage must still replay to a real win.
export function restore(x){
 if(!x||x.v!=='WIND_R02'||!ORDER.includes(x.active)||!Array.isArray(x.completed)||!x.stages||typeof x.stages!=='object')return initial();
 const out=initial();out.active=x.active;
 for(const s of WIND_STAGES){const r=x.stages[s.id];if(!r)continue;
  if(!Array.isArray(r.headings)||r.headings.length!==s.windVanes.length||!r.headings.every(h=>compass.includes(h)))return initial();
  out.stages[s.id]={headings:r.headings.slice(),last:RESULTS.includes(r.last)?r.last:null,sends:Number.isInteger(r.sends)&&r.sends>=0?r.sends:0};}
 out.completed=ORDER.filter(id=>x.completed.includes(id)&&plan(stageOf(id),out.stages[id].headings).result==='win');
 for(const id of out.completed)out.stages[id].last='win';
 return out;
}
export const won=s=>s.completed.includes(s.active);
const MSG={edge:'خرجت الرسالة عن مسار الأسطح.',chimney:'اعترضت المدخنة طريق الرسالة.',loop:'عادت الرسالة إلى المسار نفسه.',missing:'وصلت الرسالة قبل جمع الأختام المطلوبة.'};
export function transition(state,action){
 const s=restore(state),rec=s.stages[s.active],def=stageOf(s.active);
 switch(action?.type){
 case 'stage':if(!ORDER.includes(action.stageId))return {state:null};s.active=action.stageId;return {state:s};
 case 'rotate':{const i=action.i;if(won(s))return {state:s,error:'اكتملت هذه المرحلة.'};if(!Number.isInteger(i)||i<0||i>=def.windVanes.length)return {state:null};
  rec.headings[i]=compass[(compass.indexOf(rec.headings[i])+1)%4];rec.last=null;return {state:s};}
 case 'send':{if(won(s))return {state:s,error:'اكتملت هذه المرحلة.'};const r=plan(def,rec.headings);rec.last=r.result;rec.sends++;
  if(r.result==='win'){s.completed=ORDER.filter(id=>id===s.active||s.completed.includes(id));return {state:s,message:'وصلت الرسالة!'}}
  return {state:s,error:MSG[r.result],kind:r.result};}
 case 'retry':rec.last=won(s)?'win':null;return {state:s};
 case 'resetStage':if(won(s))return {state:s};s.stages[s.active]=fresh(def);return {state:s};
 case 'hint':return {state:s};
 default:return {state:null};
 }
}
export function hint(s){const def=stageOf(s.active);return def.stamps.length?'تتبّع المسار خانة بخانة من البداية: الدوّارة تغيّر الاتجاه فقط حين تمرّ الرسالة فوقها. اجمع '+(def.stamps.length===2?'الشمس ثم الهلال':'الختم')+' قبل النافذة.':'تتبّع المسار خانة بخانة من البداية؛ الدوّارة تغيّر الاتجاه فقط حين تمرّ الرسالة فوقها.'}
