import {createRound} from './session.mjs';
const $=s=>document.querySelector(s),root=$('#round'),feedback=$('#feedback'),game=$('#game'),level=$('#level');
const titles={NG03:'متحف الذاكرة',NG07:'الخريطة المقلوبة',NG21:'سرب الفراشات',NG22:'مختبر السببية',NG23:'ثمن المعلومة',NG25:'محطة الأولويات'};
const names=['مزهرية','كتاب','مفتاح','ساعة','كأس','مرآة','ريشة','خاتم','مصباح','صدفة','جرس','حجر','إبريق','صندوق','ورقة','بوصلة'];
const rules=['أ وحده','ب وحده','أ وب معًا','أ أو ب أو كلاهما','أ أو ب فقط'];
const turns=['دوران ٩٠° مع عقارب الساعة','دوران ١٨٠°','دوران ٢٧٠° مع عقارب الساعة','انعكاس أفقي (يمين/يسار)'];
const ar=n=>new Intl.NumberFormat('ar-SA',{useGrouping:false}).format(n);
let round,seed=16,epoch=0,activeAnimations=[];
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;e.className=cls;return e};
const add=(tag,text,cls)=>{const e=el(tag,text,cls);root.append(e);return e};
function btn(parent,text,action,cls='',disabled=false,key=''){const b=el('button',text,cls);b.type='button';b.disabled=disabled;if(key)b.dataset.action=key;b.onclick=action;parent.append(b);return b}
function cancelMotion(){epoch++;for(const a of activeAnimations)a.cancel();activeAnimations=[]}
function act(type,args={}){if(!round.dispatch({type,...args})){feedback.textContent='هذه الحركة غير متاحة.';return}feedback.textContent='';render()}
function board(n){const b=add('div','','board');b.style.setProperty('--columns',String(n));return b}
function result(v){add('h3',v.result.correct?'أحسنت':'انتهت الجولة','result');add('p','النتيجة: '+ar(v.result.score)+' من '+ar(v.result.max));if(v.result.cost!==undefined)add('p','التكلفة: '+ar(v.result.cost)+' من '+ar(v.result.budget));btn(root,'جولة جديدة',start,'action',false,'next')}
function cell(parent,text,index,click,selected=false){if(click){const b=btn(parent,text,click,'cell'+(selected?' selected':''),false,'cell-'+index);b.setAttribute('aria-label','خانة '+ar(index+1)+' '+text);if(selected)b.setAttribute('aria-pressed','true');return b}const d=el('div',text,'cell');parent.append(d);return d}
function stateText(s,bits){return Array.from({length:bits},(_,i)=>String.fromCharCode(65+i)+': '+((s>>i)&1)).join(' · ')}
function coords(i){return {left:(i%3+.5)*100/3,top:(Math.floor(i/3)+.5)*100/3}}
function locate(node,i){const p=coords(i);node.style.left=p.left+'%';node.style.top=p.top+'%'}
function swarmBoard(v,interactive=false){const b=add('div','','swarm'),nodes=[];for(let i=0;i<9;i++){let n;if(interactive){n=btn(b,'◆',()=>act('choose',{index:i}),'token'+(v.selected.includes(i)?' selected':''),false,'cell-'+i);n.setAttribute('aria-label','هدف '+ar(i+1));n.setAttribute('aria-pressed',String(v.selected.includes(i)))}else {n=el('div',v.marked.includes(i)?'★':'◆','token'+(v.marked.includes(i)?' marked':''));b.append(n)}locate(n,i);nodes.push(n)}return {b,nodes}}
async function moveSwarm(v){
 const {b,nodes}=swarmBoard(v),ticket=epoch;
 const duration=600;
 for(const [a,c] of v.moves){
  if(ticket!==epoch)return;
  const p=nodes[a],q=nodes[c],u=coords(a),w=coords(c);
  const horizontal=Math.floor(a/3)===Math.floor(c/3),size=b.clientWidth;
  const dx=(w.left-u.left)*size/100,dy=(w.top-u.top)*size/100;
  const arc=size*.105;
  const animate=(node,x,y,sign)=>node.animate([
   {transform:'translate(-50%,-50%) translate(0px,0px)'},
   {transform:'translate(-50%,-50%) translate('+(x/2+(horizontal?0:arc*sign))+'px,'+(y/2+(horizontal?arc*sign:0))+'px)'},
   {transform:'translate(-50%,-50%) translate('+x+'px,'+y+'px)'}
  ],{duration,easing:'linear',fill:'forwards'});
  const aa=animate(p,dx,dy,1),bb=animate(q,-dx,-dy,-1);activeAnimations=[aa,bb];
  try{await Promise.all([aa.finished,bb.finished])}catch{return}
  if(ticket!==epoch)return;
  locate(p,c);locate(q,a);aa.cancel();bb.cancel();activeAnimations=[];[nodes[a],nodes[c]]=[q,p];
 }
 if(ticket===epoch)act('motionComplete')
}
function render(){
 const v=round.view();root.replaceChildren();root.dataset.phase=v.phase;add('h2',titles[v.id]);add('p','جولة '+ar(v.seed)+' · درجة '+ar(v.level),'muted');
 if(v.phase==='cancelled'){add('p','أُلغيت الجولة لأن العرض انقطع. ابدأ جولة جديدة.');btn(root,'جولة جديدة',start,'action');return}
 if(v.phase==='done'){result(v);return}
 if(v.id==='NG03'){
  add('p',v.phase==='study'?'احفظ المقتنيات ومواقعها.':'أي خانة تغيرت؟');const b=board(2);v.items.forEach((x,i)=>cell(b,names[x],i,v.phase==='play'?()=>act('choose',{index:i}):null));
  if(v.phase==='study')btn(root,'أخفيت المشهد من ذاكرتك؟ ابدأ المقارنة',()=>act('begin'),'action',false,'begin');return
 }
 if(v.id==='NG07'){
  add('p',v.phase==='study'?'احفظ مواقع الحروف.':'حوّل الخريطة: '+turns[v.kind]);const b=board(v.n);
  for(let i=0;i<v.n*v.n;i++){const pos=v.phase==='study'?v.items.indexOf(i):v.selected.indexOf(i);cell(b,pos<0?'·':String.fromCharCode(65+pos),i,v.phase==='play'?()=>act('choose',{index:i}):null,pos>=0&&v.phase==='play')}
  if(v.phase==='study')btn(root,'ابدأ التحويل',()=>act('begin'),'action',false,'begin');
  else {add('p',v.selected.length<v.count?'ضع الحرف '+String.fromCharCode(65+v.selected.length)+' في موضعه الجديد.':'اكتملت القطع.');btn(root,'تراجع',()=>act('undo'),'',!v.selected.length,'undo');btn(root,'تحقق',()=>act('submit'),'action',v.selected.length!==v.count,'submit')}return
 }
 if(v.id==='NG21'){
  add('p',v.phase==='study'?'تتبّع الأهداف ذات النجمة وعددها '+ar(v.count)+'.':v.phase==='motion'?'تابع الأهداف أثناء تبديل المواقع.':'اختر '+ar(v.count)+' أهداف.');
  if(v.phase==='motion'){moveSwarm(v).catch(()=>{if(round.view().phase==='motion'){cancelMotion();act('cancel')}});return}
  swarmBoard(v,v.phase==='play');
  if(v.phase==='study')btn(root,'ابدأ الحركة',()=>act('begin'),'action',false,'begin');
  else btn(root,'تحقق',()=>act('submit'),'action',v.selected.length!==v.count,'submit');return
 }
 if(v.id==='NG22'||v.id==='NG23'){
  const causal=v.id==='NG22',bits=v.choices.length===4?2:3;
  add('p',causal?'الجهاز مطفأ عند إغلاق المفتاحين. غيّر المدخلات واستنتج قاعدة تشغيله.':'حالة مخفية من بتّات A وB وC (0 أو 1). اشترِ أدلة: ناتج XOR يساوي ١ عندما يكون عدد القيم ١ فرديًا.');
  add('p','المتبقي: '+ar(v.budget-v.cost)+' · الاحتمالات المتبقية: '+ar(v.possible.length),'stat');
  const list=add('div','','choice-list');
  v.options.forEach((o,i)=>{const previous=v.observations.find(x=>x[0]===i),label=causal?'أ='+o.inputs[0]+'، ب='+o.inputs[1]:'دليل '+Array.from({length:bits},(_,j)=>(o.mask&(1<<j))?String.fromCharCode(65+j):'').filter(Boolean).join(' XOR ');btn(list,label+(previous?' ← '+ar(previous[1]):' · تكلفة '+ar(o.cost)),()=>act('observe',{index:i}),'choice',!!previous||v.cost+o.cost>v.budget,'observe-'+i)});
  add('h3',causal?'الفرضية الصحيحة':'الحالة الصحيحة');const answers=add('div','','choice-list');
  v.choices.forEach(x=>btn(answers,causal?rules[x]:stateText(x,bits),()=>act('submit',{choice:x}),'choice',v.possible.length!==1||!v.possible.includes(x),'answer-'+x));
  btn(root,'إنهاء الجولة',()=>act('end'),'',false,'end');return
 }
 if(v.id==='NG25'){
  add('p','لديك مورد واحد. اختر مهمة كاملة قبل موعدها، أو انتظر وحدة زمنية.');
  add('p','الوقت '+ar(v.time)+' / '+ar(v.horizon)+' · القيمة المكتسبة '+ar(v.score),'stat');
  const list=add('div','','choice-list');for(const t of v.tasks){const b=btn(list,'',()=>act('task',{index:t.id}),'choice task',!v.legal.includes(t.id),'task-'+t.id);b.append(el('strong','مهمة '+ar(t.id+1)+(v.done.includes(t.id)?' — مكتملة':'')),el('small','تصل '+ar(t.release)+' · مدة '+ar(t.duration)+' · موعد '+ar(t.deadline)+' · قيمة '+ar(t.value)))}
  btn(root,'انتظار وحدة زمنية',()=>act('wait'),'',v.time>=v.horizon,'wait');btn(root,'إنهاء الخطة',()=>act('submit'),'action',false,'submit')
 }
}
function start(){cancelMotion();seed=(seed+1)>>>0;round=createRound(game.value,seed,Number(level.value));feedback.textContent='';render();root.focus({preventScroll:true})}
$('#start').onclick=start;game.onchange=start;level.onchange=start;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&round&&!['done','cancelled'].includes(round.view().phase)){cancelMotion();act('cancel')}});
window.addEventListener('pagehide',cancelMotion);start();
