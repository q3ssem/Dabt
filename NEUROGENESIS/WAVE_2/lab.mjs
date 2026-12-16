import {recordBrainRound} from "../results.mjs";
import {preloadArt,decorate,itemArt,artImg,withArt,hasArt} from "../art.mjs";
// Art loads in the background: the lab (and its fair-resume/void listeners) never waits for it.
const artReady=preloadArt(["NG06", "NG10", "NG13"]);
const ng09Index=preloadArt(["NG09"]);
const ng17Index=preloadArt(["NG17"]);
import {bindFairResume} from '../fair-resume.mjs';
import {coverGate,sfx} from '../phoenix.mjs';
import {createRound} from './session.mjs';
const $=s=>document.querySelector(s),root=$('#round'),game=$('#game'),level=$('#level'),mode=$('#mode'),feedback=$('#feedback');
const titles={NG06:'لا تنسَ!',NG09:'طي الورق',NG10:'محقق الأنماط',NG12:'عين الصقر',NG13:'أوركسترا الذاكرة',NG17:'ساحة التحويل'};
const rules=['زيادة ثابتة','تناوب زيادتين','زيادة متنامية','تناوب شكلين','تضاعف الزيادة دوريًا'],notes=[261.63,293.66,329.63,392,440];
const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n);
let round,seed=16,epoch=0,frame=0,timer=0,audio=null,audioStarting=null,oscillators=new Set();
const el=(tag,t='',cls='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cls;return e};
function add(tag,t,cls){const e=el(tag,t,cls);root.append(e);return e}
function btn(p,t,f,key,cls='',disabled=false){const b=el('button',t,cls),owner=round,ticket=epoch;b.type='button';b.dataset.action=key;b.disabled=disabled;b.onclick=game.value==='NG12'?f:e=>{if(b.disabled||!b.isConnected||!root.contains(b)||document.hidden||owner!==round||ticket!==epoch)return;return f(e)};p.append(b);return b}
function clear(){epoch++;audioStarting=null;cancelAnimationFrame(frame);clearTimeout(timer);for(const o of oscillators){try{o.stop()}catch{}}oscillators.clear();if(audio){const a=audio;audio=null;a.close().catch(()=>{})}}
function act(type,args={}){const before=round.view();if(!round.dispatch({type,...args})){feedback.textContent='الحركة غير متاحة.';return false}feedback.textContent='';render();sfx.after(type,before,round.view());return true}
function board(cols,cls=''){const b=add('div','','board '+cls);b.style.setProperty('--columns',String(cols));return b}
function choice(p,t,i,selected=false){const b=btn(p,t,()=>act('choose',{choice:i}),'cell-'+i,'cell'+(selected?' selected':''));b.setAttribute('aria-pressed',String(selected));return b}
function selectMode(){const opts=game.value==='NG12'?[['practice','عرض ذاتي بلا توقيت'],['timed','عرض موقوت تجريبي']]:game.value==='NG13'?[['practice','مرئي فقط'],['audio-visual','مرئي وصوتي']]:[['practice','تدريب']];mode.replaceChildren(...opts.map(([v,t])=>{const o=el('option',t);o.value=v;return o}));$('#mode-label').hidden=opts.length===1}
function newRound(){clear();sfx.stop();seed=(seed+1)>>>0;round=createRound(game.value,seed,Number(level.value),mode.value);feedback.textContent='';render();sfx.roundStart(round.view());root.focus({preventScroll:true})}
// PHOENIX III: the game's start screen (cover) before its first round; no round exists meanwhile
function openGame(){clear();sfx.stop();round=null;feedback.textContent='';coverGate(root,game.value,titles[game.value],newRound)}
function result(v){const r=v.result;add('h3',r.correct?'أحسنت':'انتهت الجولة','result'+(r.correct?'':' fail'));add('p','الدقة: '+ar(r.score)+' / '+ar(r.max));
 if(v.id==='NG06'){const m=r.metrics;add('p','المهمة العادية: '+ar(m.ordinaryCorrect)+' / '+ar(m.ordinaryTotal)+' · تذكر النية: '+ar(m.intentHits)+' · فائتة: '+ar(m.intentMisses)+' · إنذارات خاطئة: '+ar(m.falseAlarms))}
 if(v.id==='NG17'){const m=r.metrics;add('p','التبديل: '+ar(m.switchCorrect)+' / '+ar(m.switchTotal)+' · التكرار: '+ar(m.repeatCorrect)+' / '+ar(m.repeatTotal)+' · لا قياس معياري للسرعة.')}
 if(v.id==='NG12'&&r.observedMs!==null){add('p','مدة العرض المقاسة بإطارات المتصفح: '+ar(Math.round(r.observedMs))+' ms · المستهدفة '+ar(r.nominalMs)+' ms','muted')}
 if(v.id==='NG10')add('p','القاعدة: '+rules[r.expectedRule]+' · التالي '+ar(r.expectedNext));
 if(v.id==='NG09')add('p','الثقوب الصحيحة: '+r.expected.map(x=>ar(x+1)).join('، '),'muted');
 if(v.id==='NG13')add('p','التسلسل الصحيح: '+r.expected.map(x=>ar(x+1)).join('، '),'muted');
 btn(root,'جولة جديدة',newRound,'next','action')
}
async function beginAudio(){if(mode.value!=='audio-visual'){act('begin');return}if(audioStarting!==null)return;const ticket=epoch,request={};audioStarting=request;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('unsupported');const a=new C();audio=a;await a.resume();if(ticket!==epoch||audioStarting!==request||audio!==a)return;if(document.hidden){clear();return}if(a.state!=='running')throw Error('suspended');act('begin')}catch{if(ticket===epoch&&audioStarting===request){clear();render();feedback.textContent='تعذر تشغيل الصوت. اختر الوضع المرئي.'}}finally{if(audioStarting===request)audioStarting=null}}
function beep(i){if(!audio||audio.state!=='running')throw Error('audio not running');const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.value=notes[i];g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.10,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+.20);o.connect(g);g.connect(audio.destination);oscillators.add(o);o.onended=()=>{oscillators.delete(o);o.disconnect();g.disconnect()};o.start(t);o.stop(t+.22)}
// NG06: the four live W04 seal roles, also used while the async art index is unavailable.
// No shape-switch between study and response, no dependency on whether an item is a target.
const earlySeals=[
 ['art/seals/00-round.webp',318,326],
 ['art/seals/01-diamond.webp',353,346],
 ['art/seals/02-shield.webp',303,351],
 ['art/seals/03-triangle.webp',339,307],
];
function sealNode(n,id){
 let img=artImg('NG06',a=>a.role==='seals'&&a.index===id,'ng-art ng-seal');
 if(!img){
  const [path,width,height]=earlySeals[id];
  img=document.createElement('img');img.className='ng-art ng-seal';img.decoding='async';
  img.width=width;img.height=height;img.src=new URL('../art/NG06/'+path,import.meta.url).href;
 }
 img.alt='الختم '+ar(id+1);return withArt(n,img)
}

// NG06 is untimed. A missing cue must not allow an answer against an invisible stimulus.
function guardSeal(){
 const img=root.querySelector('.ng-seal'),ticket=epoch,owner=round;
 const controls=[...root.querySelectorAll('button[data-action]')];
 const active=()=>ticket===epoch&&owner===round&&root.contains(img)&&!document.hidden;
 controls.forEach(b=>b.disabled=true);
 img.decode().then(()=>{
  if(active())controls.forEach(b=>b.disabled=false);
 },()=>{
  if(!active())return;
  btn(root,'تعذر تحميل الختم. أعد المحاولة',render,'retry-seal','action');
 });
}
// NG09: wait for the authored clue and paper surfaces before allowing
// responses. This round is untimed; delaying the first render changes no rule.
let ng09Scene=null;
async function prepareNG09(retry=false){
 const owner=round,ticket=epoch,status=add('p','جارٍ تجهيز طي الورق…','muted');
 status.setAttribute('role','status');
 const current=()=>round===owner&&ticket===epoch&&root.contains(status)&&!document.hidden;
 let deadline;
 try{
  const load=async()=>{
   if(retry||!hasArt('NG09'))await (retry?preloadArt(['NG09']):ng09Index);
   if(!current())return null;
   const board=artImg('NG09',a=>a.role==='board');
   const open=artImg('NG09',a=>a.role==='paper-board'&&a.path.endsWith('/open-board.webp'));
   const folded=artImg('NG09',a=>a.role==='paper-board'&&a.path.endsWith('/folded-board.webp'));
   const hint=artImg('NG09',a=>a.path.endsWith('/fold.webp'),'ng-art ng-icon');
   const punch=artImg('NG09',a=>a.path.endsWith('/punched-hole.webp'),'ng-hole');
   const images=[board,open,folded,hint,punch];
   if(images.some(img=>!img))throw Error('Incomplete paper scene');
   await Promise.all(images.map(img=>img.decode()));
   return {board,open,folded,hint,punch};
  };
  const scene=await Promise.race([load(),new Promise((_,reject)=>{deadline=setTimeout(reject,8000)})]);
  if(scene&&current()){ng09Scene=scene;render()}
 }catch{
  if(!current())return;
  status.textContent='تعذر تحميل صور طي الورق. لم تُحتسب الجولة.';
  const retryButton=btn(root,'إعادة المحاولة',()=>{
   retryButton.remove();status.remove();prepareNG09(true)
  },'retry-paper','action');
 }finally{clearTimeout(deadline)}
}
function paper(b,kind){
 b.classList.add('ng-paper');b.style.setProperty('--ng-paper','url("'+ng09Scene[kind].src+'")');return b
}
function hole(c,on){if(on)c.append(ng09Scene.punch.cloneNode());return c}
// NG17: the piece art replaces the placeholder glyphs; shape/texture stay readable for screen readers
// NG-D8: the engine's shape ids are drawn as almond (0) / scallop (1) outlines and its texture ids as
// hatch (0) / dots (1); the bin plaques name the same categories. Choice indices are unchanged.
const NG17_LABEL=[['المحيط اللوزي','المحيط المتموج'],['خطوط','نقاط']],NG17_PLAQUE=[['almond','scallop'],['hatch','dots']];
function ariaPiece(n,it){n.setAttribute('role','img');n.setAttribute('aria-label','قطعة: '+NG17_LABEL[0][it.shape]+'، '+NG17_LABEL[1][it.texture]);return n}
// R09 names the sorting pieces and rule plaques by model identity. Only
// the four variant-0 pieces actually used here may enter the round.
// Keep the decoded nodes alive: no placeholder glyphs, no blind answers.
let ng17Scene=null;
async function prepareNG17(retry=false){
 const owner=round,ticket=epoch,status=add('p','جارٍ تجهيز ساحة التحويل…','muted');
 status.setAttribute('role','status');
 const current=()=>round===owner&&ticket===epoch&&root.contains(status)&&!document.hidden;
 let deadline;
 try{
  const load=async()=>{
   if(retry||!hasArt('NG17'))await (retry?preloadArt(['NG17']):ng17Index);
   if(!current())return null;
   const board=artImg('NG17',a=>a.role==='board');
   const pieces=[0,1].map(shape=>[0,1].map(texture=>artImg('NG17',a=>
    a.role==='sorting-piece'&&a.shape===shape&&a.texture===texture&&a.variant===0,'ng-art ng-piece')));
   const plaques=NG17_PLAQUE.map(names=>names.map(name=>artImg('NG17',a=>
    a.role==='rule-label'&&a.path.endsWith('/'+name+'.webp'),'ng-art ng-plaque')));
   const images=[board,...pieces.flat(),...plaques.flat()];
   if(images.some(img=>!img))throw Error('Incomplete sorting scene');
   await Promise.all(images.map(img=>img.decode()));
   return {board,pieces,plaques};
  };
  const scene=await Promise.race([load(),new Promise((_,reject)=>{deadline=setTimeout(reject,8000)})]);
  if(scene&&current()){ng17Scene=scene;render()}
 }catch{
  if(!current())return;
  status.textContent='تعذر تحميل صور ساحة التحويل. لم تُحتسب الجولة.';
  const retryButton=btn(root,'إعادة المحاولة',()=>{
   retryButton.remove();status.remove();prepareNG17(true)
  },'retry-sorting','action');
 }finally{clearTimeout(deadline)}
}
function plaque(b,rule,choice){b.classList.add('has-plaque');b.prepend(ng17Scene.plaques[rule][choice]);return b}
// NG17 redraws its controls per answer. Continue the keyboard path without moving touch focus.
function ng17FocusKey(){
 const b=document.activeElement;
 return root.contains(b)&&b?.matches?.('.response button[data-action^="response-"]')?b.dataset.action:null
}
function restoreNG17Focus(key){
 if(!key)return;
 if(root.dataset.phase==='done'){
  const heading=root.querySelector('h3.result');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
 }else if(root.dataset.phase==='play'){
  root.querySelector('.response button[data-action="'+key+'"]')?.focus({preventScroll:true})
 }
}
function respondNG17(choice,e){
 const key=e.isTrusted&&e.detail===0&&e.currentTarget===document.activeElement?ng17FocusKey():null;
 if(act('respond',{choice}))restoreNG17Focus(key)
}
function keyArt(n,i){withArt(n,artImg('NG13',a=>a.role==='key-lit'&&a.noteIndex===i,'ng-art ng-key-lit'));withArt(n,artImg('NG13',a=>a.role==='key-rest'&&a.index===i,'ng-art ng-key-rest'));return n}
function animateSequence(v){const b=add('div','','keys'),keys=Array.from({length:5},(_,i)=>{const n=el('div',ar(i+1),'key cell');keyArt(n,i);b.append(n);return n}),ticket=epoch;let i=0;
 function step(){if(ticket!==epoch)return;keys.forEach(k=>k.classList.remove('lit'));if(i>=v.sequence.length){act('sequenceComplete');return}const x=v.sequence[i++];keys[x].classList.add('lit');try{if(v.mode==='audio-visual')beep(x)}catch{clear();act('cancel');return}timer=setTimeout(()=>{if(ticket!==epoch)return;keys[x].classList.remove('lit');timer=setTimeout(step,190)},380)}
 step()
}
function timeExposure(v){const ticket=epoch;let start=null;function tick(now){if(ticket!==epoch)return;if(start===null)start=now;const elapsed=now-start;if(elapsed>=v.nominalMs){act('exposureComplete',{elapsed});return}frame=requestAnimationFrame(tick)}frame=requestAnimationFrame(tick)}
function render(){const v=round.view();root.replaceChildren();root.dataset.phase=v.phase;recordBrainRound(v);root.dataset.game=v.id;
 if(v.id==='NG09'){
  root.classList.toggle('has-art',!!ng09Scene);
  if(ng09Scene)root.style.setProperty('--ng-board','url("'+ng09Scene.board.src+'")');
  else root.style.removeProperty('--ng-board');
 }
 else if(v.id!=='NG17')decorate(root,v.id);
 else if(ng17Scene){
  root.classList.add('has-art');
  root.style.setProperty('--ng-board','url("'+ng17Scene.board.src+'")');
 }
 add('h2',titles[v.id]);add('p','جولة '+ar(v.seed)+' · درجة '+ar(v.level),'muted');
 if(v.phase==='done'){result(v);return}if(v.phase==='cancelled'){add('p','أُلغيت الجولة بسبب انقطاع العرض أو تجاوز هامش التوقيت. لا نتيجة محتسبة.');btn(root,'ابدأ من جديد',newRound,'next','action');return}
 if(v.phase==='mask'){add('div','استعد للإجابة','mask');const t=epoch;timer=setTimeout(()=>{if(t===epoch)act('maskComplete')},450);return}
 if(v.id==='NG06'){
  if(v.phase==='study'){add('p','صنّف الأرقام إلى زوجي وفردي. تذكّر: عند ظهور هذا الرمز اختر «تذكرت» بدل التصنيف.');sealNode(add('div','','stimulus'),v.future);btn(root,'ابدأ',()=>act('begin'),'begin','action');guardSeal();return}
  add('p',ar(v.index+1)+' / '+ar(v.total),'stat');sealNode(add('div',ar(v.item.value),'stimulus'),v.item.symbol);const b=add('div','','response');btn(b,'زوجي',()=>act('respond',{choice:0}),'response-0');btn(b,'فردي',()=>act('respond',{choice:1}),'response-1');btn(b,'تذكرت',()=>act('respond',{choice:2}),'response-2','full');guardSeal();return
 }
 if(v.id==='NG09'){
  if(!ng09Scene){prepareNG09();return}
  withArt(add('p','اطوِ الورقة إلى '+v.folds.map(a=>a==='x'?'النصف الأيسر':'النصف العلوي').join(' ثم ')+'. هذه الثقوب في الورقة المطوية:'),ng09Scene.hint);
  const f=paper(board(v.width,'folded'),'folded');for(let i=0;i<v.width*v.height;i++)f.append(hole(el('div','','cell'),v.holes.some(h=>h[0]===i%v.width&&h[1]===Math.floor(i/v.width))));
  add('p','حدد '+ar(v.count)+' ثقوب في الورقة المفتوحة.','stat');const b=paper(board(4,'paper'),'open');for(let i=0;i<16;i++){const c=hole(choice(b,'',i,v.picks.includes(i)),v.picks.includes(i));c.setAttribute('aria-label','خانة '+ar(i+1))}btn(root,'تحقق',()=>act('submit'),'submit','action',v.picks.length!==v.count);return
 }
 if(v.id==='NG10'){
  add('p','الأرقام على حلقة من ٠ إلى ١٠، ثم تعود إلى الصفر. اختر القاعدة والعنصر التالي.');const b=add('div','','pattern');v.prefix.forEach(x=>b.append(withArt(el('span',ar(x)),artImg('NG10',a=>a.role==='motif'&&a.researchValue===x,'ng-art ng-motif'))));b.append(el('span','؟'));add('h3','القاعدة');const q=add('div','','response');for(let i=0;i<v.ruleCount;i++)withArt(btn(q,rules[i],()=>act('rule',{choice:i}),'rule-'+i,'choice'+(v.rule===i?' selected':'')),artImg('NG10',x=>x.role==='rule-card'&&x.modelRule===i,'ng-art ng-rule'));add('h3','العنصر التالي');const n=add('div','','response');for(const i of v.choices)withArt(btn(n,ar(i),()=>act('next',{choice:i}),'next-'+i,'choice'+(v.next===i?' selected':'')),artImg('NG10',a=>a.role==='motif'&&a.researchValue===i,'ng-art ng-motif'));btn(root,'تحقق',()=>act('submit'),'submit','action',v.rule===null||v.next===null);return
 }
 if(v.id==='NG12'){
  if(v.phase==='study'){add('p','سيظهر شكل مختلف واحد بين ثمانية أشكال. احفظ موقعه. '+(v.mode==='timed'?'مدة قصيرة ثم حجب.':'اضغط إخفاء عندما تكون جاهزًا.'));btn(root,'ابدأ العرض',()=>act('begin'),'begin','action');return}
  if(v.phase==='exposure'){const b=board(4,'flash-grid');for(const x of v.shapes)b.append(el('div',x?'◆':'●','cell'));if(v.mode==='timed')timeExposure(v);else btn(root,'إخفاء',()=>act('exposureComplete',{elapsed:0}),'hide','action');return}
  add('p','أين كان الشكل المختلف؟');const b=board(4,'flash-grid');for(let i=0;i<v.n;i++)choice(b,ar(i+1),i);return
 }
 if(v.id==='NG13'){
  if(v.phase==='study'){add('p','راقب تسلسل المفاتيح، ثم أعده '+(v.reverse?'بالعكس':'بالترتيب')+'. '+(v.mode==='audio-visual'?'الصوت مساعد للعرض المرئي.':'عرض مرئي فقط.'));btn(root,'ابدأ',beginAudio,'begin','action');return}
  if(v.phase==='sequence'){add('p','راقب المفاتيح.');animateSequence(v);return}
  withArt(add('p','أعد '+ar(v.count)+' مفاتيح '+(v.reverse?'بالعكس.':'بالترتيب.')),artImg('NG13',x=>x.role==='interaction-cue'&&x.path.endsWith((v.reverse?'reverse':'forward')+'.webp'),'ng-art ng-icon'));const b=add('div','','keys');for(let i=0;i<5;i++)keyArt(btn(b,ar(i+1),()=>act('choose',{choice:i}),'cell-'+i,'key'),i);add('p',v.picks.map(x=>ar(x+1)).join(' · ')||'لم تختر بعد','selection');btn(root,'تراجع',()=>act('undo'),'undo','',!v.picks.length);btn(root,'تحقق',()=>act('submit'),'submit','action',v.picks.length!==v.count);return
 }
 if(!ng17Scene){
  root.classList.remove('has-art');root.style.removeProperty('--ng-board');prepareNG17();return
 }
 add('p',ar(v.index+1)+' / '+ar(v.total),'stat');add('p',v.item.rule===0?'القاعدة: الشكل':'القاعدة: النسيج','rule-banner');withArt(ariaPiece(add('div','','stimulus'),v.item),ng17Scene.pieces[v.item.shape][v.item.texture]);const b=add('div','','response');plaque(btn(b,NG17_LABEL[v.item.rule][0],e=>respondNG17(0,e),'response-0'),v.item.rule,0);plaque(btn(b,NG17_LABEL[v.item.rule][1],e=>respondNG17(1,e),'response-1'),v.item.rule,1)
}
$('#start').onclick=newRound;game.onchange=()=>{selectMode();openGame()};level.onchange=newRound;mode.onchange=newRound;
bindFairResume({getRound:()=>round,stop:clear,act,restart:newRound,redraw:render,notify:t=>{feedback.textContent=t}});
window.addEventListener('pagehide',clear);sfx.mount(document.querySelector('.setup'));selectMode();openGame();
artReady.then(()=>{const v=round?.view?.();if(v&&v.id!=='NG17'&&v.id!=='NG09')decorate(root,v.id)});
