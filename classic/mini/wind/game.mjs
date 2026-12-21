// Mini app adapter; independent from classic games' engines, stages, and save keys.
import {stages as bank} from './wind-stages.mjs';
import {expert} from './wind-expert.mjs';
import {fly,initial,aligned,rotate} from './wind-engine.mjs';
import {makeWindBoard} from './wind-view.mjs';
export const legacyStages=bank.map(s=>({...s,title:s.titleAr}));
export const stages=expert.map(s=>({...s,title:s.titleAr}));
const byID=new Map([...legacyStages,...stages].map(s=>[s.id,s]));
const stylesheet=new URL('./wind.css',import.meta.url).href;
function loadStyle(){if(![...document.querySelectorAll('link[rel="stylesheet"]')].some(n=>n.href===stylesheet)){const e=document.createElement('link');e.rel='stylesheet';e.href=stylesheet;document.head.append(e)}}
export function mount(host,{stage,restored,onChange,onWin,commitWin,settings,asset,play,signal,campaign=false}){
 loadStyle();
 const map=stage.engineering?stage:byID.get(stage.id);if(!map)throw Error('Unknown Wind stage');
 const valid=restored?.version===1&&restored.id===map.id&&aligned(map,restored.headings);
 let heading=valid?restored.headings.slice():initial(map),history=valid&&Array.isArray(restored.history)?restored.history.filter(h=>aligned(map,h)).slice(-64).map(h=>h.slice()):[],lastResult=valid&&['win','edge','loop','missing','chimney'].includes(restored.lastResult)?restored.lastResult:null;
 // Never accept a save's victory flag in lieu of the engine verdict.
 if(lastResult==='win'&&!fly(map,heading).won)lastResult=null;
 let settled=lastResult==='win',disposed=false,current={...settings},run=0;
 const state=()=>({version:1,id:map.id,headings:heading.slice(),history:history.map(x=>x.slice()),lastResult});
 const board=makeWindBoard({root:host,stage:map,campaign,asset:p=>asset('wind/'+p),
 reduced:()=>current.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches,
 onStamp:()=>play?.('stamp'),
 onVane(idx,to){if(disposed||settled||heading[idx]===to)return;const v=rotate(map,heading,idx,to-heading[idx]);if(!v)return;run++;history=[...history.slice(-63),heading.slice()];heading=v;lastResult=null;board.update(heading);onChange(state());play?.('move')},
 async onLaunch(){
  if(disposed||settled)return;play?.('launch');const token=++run;const result=fly(map,heading);lastResult=result.outcome;settled=result.won;if(settled && commitWin)commitWin(state());else onChange(state());
  if(!await board.animate(result)||disposed||token!==run)return;
  if(result.won)onWin(state());else play?.('error');
 }});
 function setSettings(value){current={...value};board.root.classList.toggle('wd-dark',current.theme==='dark');board.root.classList.toggle('wd-reduced',!!current.reducedMotion)}
 function undo(){if(disposed||!history.length)return;run++;settled=false;lastResult=null;heading=history.pop();board.update(heading);onChange(state());return true}
 function reset(){if(disposed)return;run++;settled=false;heading=initial(map);history=[];lastResult=null;board.update(heading);onChange(state());return true}
 function destroy(){if(disposed)return;disposed=true;run++;board.destroy();signal?.removeEventListener('abort',destroy)}
 board.update(heading);if(settled)board.restoreVictory(fly(map,heading));setSettings(settings);
 // Only the accepted pilot exposes this read-only, engine-checked clue. The
 // published solution supplies the destination; no search delays a touch.
 const windPilot=map.id==='WIND-EXPERT-R02-01' && new URLSearchParams(location.search).get('designR07')==='1' && new URLSearchParams(location.search).get('windPrototype')==='1';
 function hint(){const goal=[3,3,0,0,1,2];if(!fly(map,goal).won)return 'اجمع الختمين قبل الوصول إلى الباب.';
  const i=goal.findIndex((n,j)=>heading[j]!==n);if(i<0)return 'المسار جاهز. أطلق الطائرة نحو نافذة البريد.';
  const [r,c]=map.windVanes[i].cell,fmt=n=>(n+1).toLocaleString('ar',{numberingSystem:'arab'});
  return 'وجّه دوّارة الصف '+fmt(r)+'، العمود '+fmt(c)+' نحو '+['الشمال','الشرق','الجنوب','الغرب'][goal[i]]+'.';}
 // Engineering stages: a clue read from the current roof. The first tap marks the
 // first vane on the plane's present route that differs from the nearest winning
 // setting, with no direction. A second tap on the same roof says what happens after it.
 let winners=null,clue=null,clueTimer=0;
 function nearestWinner(){
  if(!winners){winners=[];const n=map.windVanes.length,h=new Array(n).fill(0);
   for(let k=0;k<4**n;k++){let x=k;for(let i=0;i<n;i++){h[i]=x&3;x>>=2;}if(fly(map,h).won)winners.push(h.slice());}}
  let best=null,cost=Infinity;for(const w of winners){const c=w.reduce((a,v,i)=>a+(v!==heading[i]),0);if(c<cost){cost=c;best=w;}}return best;
 }
 function markVane(i){clearTimeout(clueTimer);const all=board.root.querySelectorAll('[data-vane]');all.forEach(n=>delete n.dataset.hinted);const node=board.root.querySelector('[data-vane="'+i+'"]');if(!node)return;node.dataset.hinted='true';clueTimer=setTimeout(()=>{if(!disposed)delete node.dataset.hinted;},current.reducedMotion?2600:1800);}
 function routeHint(){
  const now=fly(map,heading);if(now.won)return 'المسار جاهز. أطلق الطائرة نحو باب البريد.';
  const goal=nearestWinner();if(!goal)return map.brief;
  const at=new Map(map.windVanes.map((v,i)=>[v.cell[0]+','+v.cell[1],i]));let pick=-1;
  for(const step of now.path){const i=at.get(step.r+','+step.c);if(i!=null&&heading[i]!==goal[i]){pick=i;break;}}
  if(pick<0)pick=goal.findIndex((v,i)=>v!==heading[i]);
  const [r,c]=map.windVanes[pick].cell,fmt=n=>(n+1).toLocaleString('ar',{numberingSystem:'arab'}),key=heading.join('');
  markVane(pick);
  if(clue?.key===key&&clue.vane===pick){
   const after={edge:'تخرج الطائرة من حافة السطح',loop:'تدور الطائرة في حلقة',chimney:'تصطدم الطائرة بمدخنة',missing:'تصل الطائرة إلى الباب قبل جمع الختمين'}[now.outcome]||'لا تصل الطائرة';
   return 'مع الاتجاه الحالي لهذه الدوّارة: '+after+'.';
  }
  clue={key,vane:pick};
  return 'راجع الدوّارة المضيئة في الصف '+fmt(r)+' من الأعلى، العمود '+fmt(c)+' من اليسار. اضغط التلميح مرة ثانية لمعرفة ماذا يحدث بعدها.';
 }
 signal?.addEventListener('abort',destroy,{once:true});return {undo,reset,destroy,setSettings,...(windPilot?{hint}:map.engineering?{hint:routeHint}:{})};
}
