import {recordBrainRound} from "../results.mjs";
import {swarmTrajectory,SWARM_SWAP_MS} from './swarm-motion.mjs';
import {preloadArt,decorate,itemArt,artImg,withArt,hasArt,setBoard,artUrl,flapCycle} from "../art.mjs";
// Art loads in the background: the lab (and its fair-resume/void listeners) never waits for it.
const artReady=preloadArt(["NG03", "NG07", "NG22", "NG25"]);
import {VOID_NOTICE} from '../fair-resume.mjs';
import {createRound} from './session.mjs';
import {coverGate,sfx} from '../phoenix.mjs';
import {createLogicDraft,resumableLogic} from './logic-draft.mjs';
const $=s=>document.querySelector(s),root=$('#round'),feedback=$('#feedback'),game=$('#game'),level=$('#level');
const titles={NG03:'متحف الذاكرة',NG07:'الخريطة المقلوبة',NG21:'سرب الفراشات',NG22:'مختبر السببية',NG23:'ثمن المعلومة',NG25:'محطة الأولويات'};
const names=['مزهرية','كتاب','مفتاح','ساعة','كأس','مرآة','ريشة','خاتم','مصباح','صدفة','جرس','حجر','إبريق','صندوق','ورقة','بوصلة'];
const rules=['أ وحده','ب وحده','أ وب معًا','أ أو ب أو كلاهما','أحد المفتاحين فقط'];
const turns=['دوران ٩٠° مع عقارب الساعة','دوران ١٨٠°','دوران ٢٧٠° مع عقارب الساعة','انعكاس أفقي (يمين/يسار)'];
const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n);
let round,seed=16,epoch=0,activeAnimations=[],maskTimer=null,paused=false,log=[];
let storage;try{storage=window.localStorage}catch{}
const drafts=createLogicDraft(storage,createRound);
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const add=(tag,text,cls)=>{const e=el(tag,text,cls);root.append(e);return e};
function btn(parent,text,action,cls='',disabled=false,key=''){const b=el('button',text,cls),owner=round,ticket=epoch;b.type='button';b.disabled=disabled;if(key)b.dataset.action=key;b.onclick=r08Scoped(owner)?e=>{if(b.disabled||!b.isConnected||!root.contains(b)||document.hidden||owner!==round||ticket!==epoch)return;return action(e)}:action;parent.append(b);return b}
function cancelMotion(){epoch++;if(maskTimer!==null){clearTimeout(maskTimer);maskTimer=null}for(const a of activeAnimations)a.cancel();activeAnimations=[]}
function act(type,args={}){if(paused)return;const before=round.view();if(!round.dispatch({type,...args})){feedback.textContent='هذه الحركة غير متاحة.';return}if(resumableLogic(round.view().id)){if(['observe','task','wait'].includes(type))log.push({type,...args});drafts.write(round,log)}feedback.textContent='';render();sfx.after(type,before,round.view())}
function board(n){const b=add('div','','board');b.style.setProperty('--columns',String(n));return b}
function result(v){
 const r=v.result;
 add('h3',r.correct?'أحسنت':'انتهت الجولة','result'+(r.correct?'':' fail'));
 add('p','النتيجة: '+ar(r.score)+' من '+ar(r.max));
 if(r.reason){const messages={wrong:'الاختيار لا يطابق الحالة الحقيقية.',insufficient:'الاختيار مطابق، لكن الأدلة لا تستبعد جميع البدائل؛ لا نقطة للتخمين.',supported:'استنتاج صحيح ومثبت بالأدلة.',abandoned:'أنهيت الجولة دون استنتاج مثبت.'};add('p',messages[r.reason],'result-note')}
 if(r.expected!==undefined){
  const answer=v.id==='NG03'?'الخانة '+ar(r.expected+1):v.id==='NG22'?rules[r.expected]:stateText(r.expected,v.level===1?2:3);
  add('p','الإجابة بعد انتهاء الجولة: '+answer,'muted')
 }
 if(r.cost!==undefined)add('p','التكلفة: '+ar(r.cost)+' من '+ar(r.budget));
 btn(root,'جولة جديدة',start,'action',false,'next')
}
// RC5 art helpers (verified art only; never chosen by target, answer or hidden rule)
const landmark=k=>{const a=artImg('NG07',x=>x.role==='landmark'&&x.id===['lighthouse','mountain','bridge','tower','palm','bay','dome','gate','cedar','waterfall','windmill','pyramid'][k],'ng-art ng-landmark');if(a)a.alt='';return a};
function fly(n,overlay){if(!hasArt('NG21'))return;const f=artImg('NG21',a=>a.role==='flap-frame'&&a.index===0,'ng-fly');if(f)n.append(f);if(overlay){const o=artImg('NG21',a=>a.role==='interaction-overlay'&&a.path.endsWith(overlay+'.webp'),'ng-overlay');if(o)n.append(o)}}
function switches(b,inputs){if(!hasArt('NG22'))return;const w=el('span','','ng-switches');for(const [k,x] of inputs.entries()){const i=artImg('NG22',a=>a.role==='switch-state'&&a.path.endsWith((k?'b':'a')+'-'+(x?1:0)+'.webp'),'ng-art ng-switch');if(i)w.append(i)}b.prepend(w)}
const archive=name=>artImg('NG23',a=>a.role==='archive-item'&&a.path.endsWith(name+'.webp'),'ng-art ng-archive');
function cell(parent,text,index,click,selected=false){if(click){const b=btn(parent,text,click,'cell'+(selected?' selected':''),false,'cell-'+index);b.setAttribute('aria-label','خانة '+ar(index+1)+' '+text);if(selected)b.setAttribute('aria-pressed','true');return b}const d=el('div',text,'cell');parent.append(d);return d}
const seals=['أ','ب','ج'];
function stateText(s,bits){return Array.from({length:bits},(_,i)=>seals[i]+': '+(((s>>i)&1)?'نجمة':'هلال')).join(' · ')}
function clueText(mask,bits){const letters=seals.slice(0,bits).filter((_,i)=>mask&(1<<i));return letters.length===1?'افحص الختم '+letters[0]:'هل الختمان '+letters.join(' و')+' مختلفان؟'}
function clueResult(mask,y){return (mask&(mask-1))===0?(y?'نجمة':'هلال'):(y?'مختلفان':'متطابقان')}
function coords(i){return {left:21+i%3*29,top:21+Math.floor(i/3)*29}}
function locate(node,i){const p=coords(i);node.style.left=p.left+'%';node.style.top=p.top+'%'}
function swarmBoard(v,interactive=false){const b=add('div','','swarm'),nodes=[];for(let i=0;i<9;i++){let n;if(interactive){n=btn(b,hasArt('NG21')?'':'◆',()=>act('choose',{index:i}),'token'+(v.selected.includes(i)?' selected':''),false,'cell-'+i);fly(n,v.selected.includes(i)?'selection':null);n.setAttribute('aria-label','فراشة '+ar(i+1));n.setAttribute('aria-pressed',String(v.selected.includes(i)))}else {n=el('div',hasArt('NG21')?'':v.marked.includes(i)?'★':'◆','token'+(v.marked.includes(i)?' marked':''));fly(n,v.phase==='study'&&v.marked.includes(i)?'study-marker':null);
 if(v.phase==='study'&&v.marked.includes(i)){
   const star=el('span','★','study-star');
   star.setAttribute('aria-label','هدف للدراسة');
   n.append(star);
 }
 b.append(n)}locate(n,i);nodes.push(n)}flapCycle('NG21');return {b,nodes}}
async function moveSwarm(v){
 const {b,nodes}=swarmBoard(v),ticket=epoch;
 const duration=SWARM_SWAP_MS;
 for(const [a,c] of v.moves){
  if(ticket!==epoch)return;
  const p=nodes[a],q=nodes[c],u=coords(a),w=coords(c);
  const horizontal=Math.floor(a/3)===Math.floor(c/3),width=b.clientWidth,height=b.clientHeight;
  const dx=(w.left-u.left)*width/100,dy=(w.top-u.top)*height/100;
  // A pair passes with a full wing span of clearance at the midpoint.
  const arc=Math.min(width,height)*.107;
  const animate=(node,x,y,sign)=>node.animate(swarmTrajectory(x,y,arc,horizontal,sign),{duration,easing:'cubic-bezier(.36,0,.64,1)',fill:'forwards'});
  const aa=animate(p,dx,dy,1),bb=animate(q,-dx,-dy,-1);activeAnimations=[aa,bb];
  try{await Promise.all([aa.finished,bb.finished])}catch{return}
  if(ticket!==epoch)return;
  locate(p,c);locate(q,a);aa.cancel();bb.cancel();activeAnimations=[];[nodes[a],nodes[c]]=[q,p];
 }
 if(ticket===epoch)act('motionComplete')
}
function render(){
 const v=round.view();root.replaceChildren();root.dataset.phase=v.phase;recordBrainRound(v);root.dataset.game=v.id;decorate(root,v.id);add('h2',titles[v.id]);add('p','جولة '+ar(v.seed)+' · درجة '+ar(v.level),'muted');
 if(paused){root.dataset.phase='paused';add('p','توقفت الجولة مؤقتًا. استأنف عندما تكون جاهزًا.');btn(root,'استئناف الجولة',()=>{paused=false;render()},'action',false,'resume');btn(root,'جولة جديدة',start);return}
 if(v.phase==='cancelled'){add('p','أُلغيت الجولة لأن العرض انقطع. ابدأ جولة جديدة.');btn(root,'جولة جديدة',start,'action');return}
 if(v.phase==='done'){result(v);return}
 if(v.phase==='mask'){const mk=add('div','استعد…','mask');if(v.id==='NG07')withArt(mk,artImg('NG07',x=>x.role==='cover','ng-art ng-cover'));const ticket=epoch;maskTimer=setTimeout(()=>{maskTimer=null;if(ticket===epoch&&round.view().phase==='mask')act('maskComplete')},850);return}
 if(v.id==='NG03'){
  add('p',v.phase==='study'?'احفظ المقتنيات ومواقعها.':'أي خانة تغيرت؟');const b=board(2);v.items.forEach((x,i)=>{const c=cell(b,names[x],i,v.phase==='play'?()=>act('choose',{index:i}):null),img=itemArt('NG03',x,'collectible');if(img)c.prepend(img)});
  if(v.phase==='study')btn(root,'احجب المشهد وابدأ المقارنة',()=>act('begin'),'action',false,'begin');return
 }
 if(v.id==='NG07'){
  add('p',v.phase==='study'?'احفظ مواقع الحروف.':'حوّل الخريطة: '+turns[v.kind]);const b=board(v.n);
  setBoard(root,'NG07',a=>a.role==='board'&&a.path.includes(v.n+'x'+v.n));if(v.phase!=='study')withArt(root.querySelector('p:last-of-type'),artImg('NG07',a=>a.role==='transform-cue'&&a.id===['rotate-90','rotate-180','rotate-270','mirror-x'][v.kind],'ng-art ng-cue'));
  for(let i=0;i<v.n*v.n;i++){const pos=v.phase==='study'?v.items.indexOf(i):v.selected.indexOf(i);const c=cell(b,pos<0?(hasArt('NG07')?'':'·'):String.fromCharCode(65+pos),i,v.phase==='play'?()=>act('choose',{index:i}):null,pos>=0&&v.phase==='play');if(pos>=0)withArt(c,landmark(pos))}
  if(v.phase==='study')btn(root,'ابدأ التحويل',()=>act('begin'),'action',false,'begin');
  else {withArt(add('p',v.selected.length<v.count?'ضع الحرف '+String.fromCharCode(65+v.selected.length)+' في موضعه الجديد.':'اكتملت القطع.','next-piece'),v.selected.length<v.count?landmark(v.selected.length):null);btn(root,'تراجع',()=>act('undo'),'',!v.selected.length,'undo');btn(root,'تحقق',()=>act('submit'),'action',v.selected.length!==v.count,'submit')}return
 }
 if(v.id==='NG21'){
  add('p',v.phase==='study'?'تتبّع الأهداف ذات النجمة وعددها '+ar(v.count)+'.':v.phase==='motion'?'تتبّع الفراشات حتى تتوقف.':'حدّد الفراشات التي تتبّعتها · '+ar(v.selected.length)+' من '+ar(v.count));
  if(v.phase==='motion'){const ticket=epoch;moveSwarm(v).catch(()=>{if(ticket===epoch&&round.view().phase==='motion'){cancelMotion();act('cancel')}});return}
  swarmBoard(v,v.phase==='play');
  if(v.phase==='study')btn(root,'ابدأ الحركة',()=>act('begin'),'action',false,'begin');
  else btn(root,'تحقق',()=>act('submit'),'action',v.selected.length!==v.count,'submit');return
 }
 if(v.id==='NG22'){
  add('p','المصباح مطفأ في البداية. غيّر وضع المفتاحين واختر القاعدة التي تفسر جميع التجارب.');
  add('p','التجارب المتبقية: '+ar(v.budget-v.cost),'stat');
  const apparatus=add('section','','panel');apparatus.append(el('h3','جهاز التجربة'));
  const panel=el('div','','apparatus');apparatus.append(panel);
  const last=v.observations.at(-1);const output=el('p',last?'آخر تجربة: '+(last[1]?'المصباح مضيء':'المصباح مطفأ'):'الحالة الابتدائية: المصباح مطفأ','output');withArt(output,artImg('NG22',a=>a.role==='control-or-output'&&a.path.endsWith(last&&last[1]?'lamp-on.webp':'lamp-off.webp'),'ng-art ng-lamp'));panel.append(output);
  v.options.forEach((o,i)=>{const prev=v.observations.find(x=>x[0]===i),label='أ '+(o.inputs[0]?'مفعّل':'متوقف')+' · ب '+(o.inputs[1]?'مفعّل':'متوقف');const sw=btn(panel,label+(prev?' ← '+(prev[1]?'مضيء':'مطفأ'):''),()=>act('observe',{index:i}),'intervention',!!prev||v.cost>=v.budget,'observe-'+i);switches(sw,o.inputs)});
  add('h3','ما قاعدة تشغيل الجهاز؟');
  const answers=add('div','','choice-list');
  v.choices.forEach(x=>btn(answers,rules[x],()=>act('submit',{choice:x}),'choice',!v.observations.length,'answer-'+x));
  add('p','اختيار مطابق وحده لا يكفي؛ يجب أن تستبعد تجاربك جميع القواعد البديلة.','muted');
  btn(root,'إنهاء دون استنتاج',()=>act('end'),'',false,'end');return
 }
 if(v.id==='NG23'){
  const bits=v.choices.length===4?2:3;
  add('p','في الأرشيف سجل مخفي. لكل ختم شكلان محتملان: نجمة أو هلال. اشترِ أدلة لاختيار السجل الصحيح.');
  withArt(add('p','رصيد الأدلة: '+ar(v.budget-v.cost)+' / '+ar(v.budget),'stat'),artImg('NG23',a=>a.path.endsWith('budget-coin.webp'),'ng-art ng-icon'));
  const shop=add('section','','panel');shop.append(el('h3','متجر الأدلة'));
  const options=el('div','','shop');shop.append(options);
  v.options.forEach((o,i)=>{const prev=v.observations.find(x=>x[0]===i);withArt(btn(options,clueText(o.mask,bits)+(prev?' ← '+clueResult(o.mask,prev[1]):' · تكلفة '+ar(o.cost)),()=>act('observe',{index:i}),'choice',!!prev||v.cost+o.cost>v.budget,'observe-'+i),archive(['clue-envelope','clue-scroll','clue-card','clue-slip'][i%4]))});
  add('h3','اختر السجل');const answers=add('div','','archive');
  v.choices.forEach((x,i)=>withArt(btn(answers,stateText(x,bits),()=>act('submit',{choice:x}),'choice',!v.observations.length,'answer-'+x),archive(['ledger-a','ledger-b','ledger-c'][i%3])));
  add('p','قد تستهلك رصيدك دون حسم الإجابة. خطط قبل شراء الدليل.','muted');
  btn(root,'إنهاء دون استنتاج',()=>act('end'),'',false,'end');return
 }
 if(v.id==='NG25'){
  add('p','لديك مورد واحد. اختر مهمة كاملة قبل موعدها، أو انتظر وحدة زمنية.');
  withArt(add('p','الوقت '+ar(v.time)+' / '+ar(v.horizon)+' · القيمة المكتسبة '+ar(v.score),'stat'),artImg('NG25',a=>a.role==='resource-symbol'&&a.index===0,'ng-art ng-icon'));
  const timeline=add('div','','timeline');timeline.style.setProperty('--slots',String(v.horizon));{const m=artUrl('NG25',a=>a.role==='timeline');if(m)timeline.style.setProperty('--ng-timeline','url("'+m+'")')}for(let i=0;i<v.horizon;i++)timeline.append(el('span',ar(i+1),'tick'+(i<v.time?' elapsed':'')));
  const list=add('div','','choice-list');for(const t of v.tasks){const b=btn(list,'',()=>act('task',{index:t.id}),'choice task',!v.legal.includes(t.id),'task-'+t.id);withArt(b,artImg('NG25',a=>a.role==='task'&&a.index===t.id%12,'ng-art ng-task'));b.append(el('strong','مهمة '+ar(t.id+1)+(v.done.includes(t.id)?' — مكتملة':'')),el('small','تصل '+ar(t.release)+' · مدة '+ar(t.duration)+' · موعد '+ar(t.deadline)+' · قيمة '+ar(t.value)))}
  btn(root,'انتظار وحدة زمنية',()=>act('wait'),'',v.time>=v.horizon,'wait');btn(root,'إنهاء الخطة',()=>act('submit'),'action',false,'submit')
 }
}
const held=id=>id==='NG21'||id==='NG23';
function holdNotice(){
 cancelMotion();sfx.stop();round=null;paused=false;
 root.replaceChildren();feedback.textContent='هذه اللعبة قيد المراجعة. اختر لعبة أخرى من القائمة.';
 game.selectedIndex=-1;
}
function start(){if(!game.value||held(game.value))return holdNotice();cancelMotion();sfx.stop();paused=false;log=[];drafts.clear();seed=(seed+1)>>>0;round=createRound(game.value,seed,Number(level.value));feedback.textContent='';render();sfx.roundStart(round.view());root.focus({preventScroll:true})}
// PHOENIX III: the game's start screen (cover) before its first round; no round exists meanwhile
function openGame(){if(!game.value||held(game.value))return holdNotice();cancelMotion();sfx.stop();paused=false;round=null;feedback.textContent='';coverGate(root,game.value,titles[game.value],start)}
$('#start').onclick=start;game.onchange=openGame;level.onchange=start;sfx.mount(document.querySelector('.setup'));
function background(){if(!round||paused||['done','cancelled'].includes(round.view().phase))return;cancelMotion();if(resumableLogic(round.view().id)){paused=true;drafts.write(round,log);render()}else act('cancel')}
let voided=false,pendingR08=null;
function r08Scoped(r){return !!r&&['NG03','NG07','NG22','NG25'].includes(r.view().id)}
function r08Hide(){const owner=round,before=owner?.view().phase;background();if(owner===round&&!paused&&owner.view().phase==='cancelled'&&before!=='cancelled')pendingR08=owner}
function r08Show(){if(document.hidden)return;const owner=pendingR08;pendingR08=null;if(owner&&owner===round&&owner.view().phase==='cancelled'){start();feedback.textContent=VOID_NOTICE}}
document.addEventListener('visibilitychange',()=>{if(r08Scoped(round)){if(document.hidden)r08Hide();else r08Show();return}if(document.hidden){const before=round?.view().phase;background();voided=!!round&&!paused&&round.view().phase==='cancelled'&&before!=='cancelled'}else if(voided){voided=false;start();feedback.textContent=VOID_NOTICE}});
window.addEventListener('pagehide',()=>{if(r08Scoped(round))r08Hide();else background()});
window.addEventListener('pageshow',()=>{if(r08Scoped(round))r08Show()});
const selected=new URLSearchParams(location.search).get('game');if([...game.options].some(o=>o.value===selected))game.value=selected;
if(held(selected))holdNotice();else{
const restored=drafts.restore(game.value,Number(level.value));
if(restored&&held(restored.round.view().id))holdNotice();else if(restored){round=restored.round;log=restored.log;seed=round.view().seed;paused=true;render()}else openGame();
}
artReady.then(()=>{const v=round?.view?.();if(!v)return;decorate(root,v.id);if(v.id==='NG03'&&v.items){const cells=root.querySelectorAll('.board .cell');v.items.forEach((x,i)=>{const c=cells[i];if(c&&!c.querySelector('.ng-art')){const img=itemArt('NG03',x,'collectible');if(img)c.prepend(img)}})}});
