import {recordBrainRound} from '../results.mjs';
import {bindFairResume} from '../fair-resume.mjs';
import {createRound} from './session.mjs';
import {position} from './models.mjs';
const $=s=>document.querySelector(s),root=$('#round'),game=$('#game'),level=$('#level'),mode=$('#mode'),feedback=$('#feedback');
const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n),symbols=['●','◆','▲','★','✚'];
let round,seed=16,epoch=0,raf=0,lastFrame=null;
const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e};
function add(tag,t,cls){const e=el(tag,t,cls);root.append(e);return e}
function btn(p,t,f,key,cls=''){const b=el('button',t,cls);b.type='button';b.dataset.action=key;b.onclick=f;p.append(b);return b}
function stop(){epoch++;cancelAnimationFrame(raf);lastFrame=null}
function act(type,args={}){if(!round.dispatch({type,...args})){feedback.textContent='الحركة غير متاحة.';return false}feedback.textContent='';render();return true}
function newRound(){stop();round=createRound(game.value,(++seed)>>>0,Number(level.value),mode.value);feedback.textContent='';render()}
function selectMode(){const opts=game.value==='NG20'?[['practice','خطوات تدريبية'],['timed','توقيت مستمر تجريبي']]:[['practice','تدريب ذاتي']];mode.replaceChildren(...opts.map(([v,t])=>{const e=el('option',t);e.value=v;return e}));$('#mode-label').hidden=opts.length===1}
function render(){
 const v=round.view();root.replaceChildren();root.dataset.phase=v.phase;recordBrainRound(v);add('h2',v.id==='NG02'?'الثنائي N-Back':'نافذة الإشارة');add('p','جولة '+ar(v.seed)+' · درجة '+ar(v.level),'muted');
 if(v.phase==='cancelled'){add('p','أُلغيت الجولة بسبب انقطاع العرض أو التأخير.');btn(root,'جولة جديدة',newRound,'next','action');return}
 if(v.phase==='done'){const r=v.result;add('h3',r.correct?'أحسنت':'انتهت الجولة','result'+(r.correct?'':' fail'));add('p','النتيجة: '+ar(r.score)+' / '+ar(r.max));if(v.id==='NG02'){const m=r.metrics;add('p','الموقع: مطابق صحيح '+ar(m.placeHits)+' · فائت '+ar(m.placeMisses)+' · إنذار خاطئ '+ar(m.placeFalseAlarms));add('p','الرمز: مطابق صحيح '+ar(m.symbolHits)+' · فائت '+ar(m.symbolMisses)+' · إنذار خاطئ '+ar(m.symbolFalseAlarms))}else add('p','المحاولات الخاطئة: '+ar(r.strikes));btn(root,'جولة جديدة',newRound,'next','action');return}
 if(v.phase==='study'){add('p',v.id==='NG02'?'قارن الموقع والرمز مع العرض قبل '+ar(v.level)+' خطوة. اختر المطابقين أو تابع بلا تطابق. لا تظهر العروض السابقة أثناء الإجابة.':'اعبر عند وصول فتحة الحلقة إلى المؤشر العلوي. الخطأ يعيدك حلقة واحدة، وثلاثة أخطاء تنهي الجولة.');btn(root,'ابدأ',()=>{if(act('begin')&&v.mode==='timed')animate()},'begin','action');return}
 if(v.id==='NG02'){add('p',v.phase==='warmup'?'احفظ العرض التمهيدي.':'قارن مع '+ar(v.n)+' خطوة سابقة.','stat');const b=add('div','','board dual-board');for(let i=0;i<9;i++)b.append(el('div',i===v.item.place?symbols[v.item.symbol]:'·','cell'+(i===v.item.place?' active':'')));if(v.phase==='warmup'){btn(root,'تابع',()=>act('continue'),'continue','action');return}const q=add('div','','response');for(const [bit,t] of [[1,'الموقع مطابق'],[2,'الرمز مطابق']]){const b=btn(q,t,()=>act('toggle',{bit}),'match-'+bit,(v.selected&bit)?'selected':'');b.setAttribute('aria-pressed',String(!!(v.selected&bit)))}btn(root,v.selected?'تأكيد الاختيار':'لا تطابق',()=>act('submit',{confirm:true}),'submit','action');return}
 add('p','الحلقة '+ar(v.index+1)+' / '+ar(v.total)+' · أخطاء '+ar(v.strikes)+' / '+ar(v.maxStrikes),'stat');
 const b=add('div','','ring-stage'),r=el('div','','ring'),pointer=el('span','▼','pointer'),center=el('span',ar(v.index+1),'ring-center');b.append(r,pointer,center);
 const a=position(v.ring,v.tick)*360/v.ring.period,half=(v.ring.half+.5)*360/v.ring.period;r.style.setProperty('--start',(a-half)+'deg');r.style.setProperty('--width',(2*half)+'deg');
 btn(root,'اعبر',()=>{if(v.mode==='timed'&&(lastFrame===null||performance.now()-lastFrame>150)){act('cancel');return}act('cross')},'cross','action');if(v.mode==='practice')btn(root,'حرّك الحلقة خطوة',()=>act('step'),'step');
}
function animate(){const ticket=epoch;let origin=null,prev=null,key='';function tick(now){if(ticket!==epoch)return;let v=round.view();if(v.phase!=='play'||v.id!=='NG20')return;if(prev!==null&&now-prev>250){act('cancel');return}prev=now;lastFrame=now;const k=v.index+':'+v.strikes;if(key!==k){key=k;origin=now}const t=Math.floor((now-origin)/v.ring.tickMs);if(t!==v.tick){round.dispatch({type:'frame',tick:t});const next=round.view();if(next.phase!=='play'||next.index!==v.index||next.strikes!==v.strikes){render()}else{const r=root.querySelector('.ring'),a=position(next.ring,next.tick)*360/next.ring.period,half=(next.ring.half+.5)*360/next.ring.period;if(r)r.style.setProperty('--start',(a-half)+'deg')}}if(round.view().phase==='play')raf=requestAnimationFrame(tick)}raf=requestAnimationFrame(tick)}
$('#start').onclick=newRound;game.onchange=()=>{selectMode();newRound()};level.onchange=newRound;mode.onchange=newRound;bindFairResume({getRound:()=>round,stop,act,restart:newRound,redraw:render,notify:t=>{feedback.textContent=t}});window.addEventListener('pagehide',stop);selectMode();newRound();
