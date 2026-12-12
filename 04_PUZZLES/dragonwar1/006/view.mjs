export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
const E=window.D8,$=id=>document.getElementById(id),letters='أبجدهوزحطيكل',ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),svgNS='http://www.w3.org/2000/svg';let s=initialState;const storageOK=true;
function say(v,k='info'){$('status').textContent=v+(storageOK?'':' · الحفظ غير متاح');$('status').dataset.kind=k}
const labels={start:'البداية',goal:'المنارة',blue:'أزرق',amber:'كهرماني',plain:''};const beams=E.edges.map(([a,b])=>{const p=E.nodes[a],q=E.nodes[b],dx=q.x-p.x,dy=q.y-p.y,distance=Math.hypot(dx,dy),inset=18,span=Math.max(1,distance-2*inset),thickness=Math.min(29, span*0.36);let e=document.createElementNS(svgNS,'image');for(const [k,v] of Object.entries({href:assetBase+'assets/g5/rope_plank_bridge_open.webp',x:inset,y:-thickness/2,width:span,height:thickness,preserveAspectRatio:'none',transform:`translate(${p.x} ${p.y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})`,class:'beam'}))e.setAttribute(k,v);$('beams').append(e);return e});
const nodes=E.nodes.map(n=>{let b=document.createElement('button');b.className='node '+n.kind;b.dataset.node=n.id;b.style.left=n.x/4+'%';b.style.top=n.y/4.8+'%';b.innerHTML=`<b>${letters[n.id]} · ${ar(n.h)}</b>${labels[n.kind]?`<em>${labels[n.kind]}</em>`:''}`;b.setAttribute('aria-label',`منصة ${letters[n.id]}، ارتفاع ${ar(n.h)} ${labels[n.kind]}`);b.onclick=()=>{if(!suppressClick)pick(n.id)};$('nodes').append(b);return b});
const lamps=E.edges.map(([a,b])=>{
 const label=document.createElement('span');
 const from=E.nodes[a],to=E.nodes[b];
 label.className='toll';
 label.style.left=(from.x+to.x)/8+'%';
 label.style.top=(from.y+to.y)/9.6+'%';
 $('nodes').append(label);
 return label;
});
const traveller=document.createElement('img');
traveller.alt='علامة موقع نهى';
traveller.src=assetBase+'assets/g5/explorer_lantern_token.webp';
traveller.className='route-light';
$('nodes').append(traveller);
function follow(path){
 const here=path.at(-1),at=E.nodes[here];
 traveller.style.left=at.x/4+'%';
 traveller.style.top=at.y/4.8+'%';
 if(priorPath&&priorPath.at(-1)!==here&&allow()){
   const from=E.nodes[priorPath.at(-1)];
   const map=$('nodes');
   traveller.getAnimations().forEach(a=>a.cancel());
   const dx=(from.x-at.x)*map.clientWidth/400,dy=(from.y-at.y)*map.clientHeight/480;
   const reverse=path.length<priorPath.length;
   if(Math.abs(path.length-priorPath.length)===1)traveller.animate([
    {translate:dx+'px '+dy+'px',rotate:'0deg'},
    {translate:dx*.53+'px '+(dy*.53+3)+'px',rotate:(reverse?-8:8)+'deg',offset:.47},
    {translate:'0 0',rotate:(reverse?3:-3)+'deg',offset:.86},{translate:'0 0',rotate:'0deg'}
   ],{duration:Math.min(480,210+Math.hypot(dx,dy)*1.65),easing:'ease-in-out'});
 }
 lamps.forEach((el,i)=>{
   const [a,b]=E.edges[i],other=here===a?b:a;
   const next=(a===here||b===here)&&!path.includes(other)&&here!==E.goal;
   const back=(a===here||b===here)&&other===path.at(-2);
   el.hidden=!next&&!back;
   if(!el.hidden){
    const cost=back?E.cost(other,here):E.cost(here,other);
    el.textContent=(back?'−':'+')+ar(cost);
    el.classList.toggle('refund',back);
   }
 });
 nodes.forEach((el,i)=>{
   const n=E.nodes[i],base='منصة '+letters[i]+'، ارتفاع '+ar(n.h)+' '+labels[n.kind];
   el.setAttribute('aria-label',base+(i===here?'، موقعك':i===path.at(-2)?'، رجوع':E.linked(here,i)&&!path.includes(i)&&here!==E.goal?'، التكلفة '+ar(E.cost(here,i)):''));
 });
}
let priorPath=null;const doc=document.getElementById('beams').ownerDocument;const allow=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
function paint(){let p=s.path,t=E.seals(p),e=E.energy(p);follow(p);nodes.forEach((b,i)=>{b.classList.toggle('current',p.at(-1)===i);b.classList.toggle('visited',p.includes(i));b.disabled=E.won(s)});beams.forEach((b,i)=>{const [a,c]=E.edges[i];const selected=p.some((v,j)=>j>0&&(v===a&&p[j-1]===c||v===c&&p[j-1]===a));const was=b.classList.contains('selected');b.classList.toggle('selected',selected);if(was!==selected){for(const effect of b.getAnimations())effect.cancel();if(selected&&priorPath!==null&&allow()&&typeof b.animate==='function')b.animate([{clipPath:p.at(-1)===c?'inset(0 100% 0 0)':'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0)'}],{duration:260,easing:'ease-out'})}});$('charge').textContent='الشحنة المصروفة: '+ar(e)+' / ١١';$('charge').classList.toggle('bad',e>11);$('seals').textContent=`أزرق ${ar(t.b.length)} · كهرماني ${ar(t.a.length)}`;const split=E.balance(p);
$('route').textContent='المسار: '+p.map(i=>letters[i]).join(' ← ')+
  (split?' · إلى الأزرق '+ar(split.toBlue)+' · بين الختمين '+ar(split.between):'');$('hint').disabled=E.won(s);priorPath=p.slice()}
function apply(a){return send(a)};function pick(i){if(E.won(s))return;if(i===E.goal&&s.path.at(-1)===E.goal){apply({type:'submit'});let w=E.won(s);say(w?'اشتعلت المنارة. عبرت نهى الوادي.':'لم تكتمل شروط المصباح. راجع الختمين وتوازن الشحنة، أو تراجع.',w?'success':'error');D8Audio.play(w?'success':'error');return}let before=s.path.join(',');apply({type:'pick',i});if(before===s.path.join(',')){say('اختر منصة متصلة جديدة، أو ارجع إلى السابقة.','error');D8Audio.play('error')}else{say(s.path.at(-1)===E.goal?'المس المنارة مرة أخرى للتحقق.':E.energy(s.path)>E.budget?'تجاوزت الشحنة. ارجع إلى المنصة السابقة.':'تغيّر المسار. راقب الشحنة والختمين.',E.energy(s.path)>E.budget?'error':'info');D8Audio.play('turn')}}
let gesture=null,suppressClick=false,suppressTimer=null;
const map=document.querySelector('.map');scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)for(const b of beams)for(const a of b.getAnimations())a.cancel()});
const nodeAt=(x,y)=>document.elementFromPoint(x,y)?.closest('[data-node]');
function clearGesture(){gesture=null;}
function releaseClick(){
  suppressClick=true;
  suppressTimer?.();
  suppressTimer=scope.timeout(()=>{suppressClick=false;},0);
}
map.addEventListener('pointerdown',e=>{
  const node=e.target.closest('[data-node]');
  if(gesture||!e.isPrimary||e.button!==0||!node||!map.contains(node)||
    Number(node.dataset.node)!==s.path.at(-1)||E.won(s))return;
  gesture={id:e.pointerId,last:Number(node.dataset.node),path:s.path.slice(),moved:false};
  node.setPointerCapture(e.pointerId);
});
function stage(e){
  if(!gesture||gesture.id!==e.pointerId)return;
  const node=nodeAt(e.clientX,e.clientY);
  if(!node||!map.contains(node))return;
  const i=Number(node.dataset.node);
  if(i===gesture.last)return;
  gesture.last=i;
  gesture.moved=true;
  gesture.path=E.step({...s,path:gesture.path},{type:'pick',i}).path;
}
map.addEventListener('pointermove',e=>{
  if(gesture?.id!==e.pointerId)return;
  stage(e);
});
map.addEventListener('pointerup',e=>{
  if(!gesture||gesture.id!==e.pointerId)return;
  stage(e);
  const finished=gesture;
  clearGesture();
  if(!finished.moved)return;
  releaseClick();
  if(s.path.join(',')===finished.path.join(','))return;
  const previous=s.path.slice();let shared=0;while(shared<previous.length&&shared<finished.path.length&&previous[shared]===finished.path[shared])shared++;for(let j=previous.length-2;j>=shared-1;j--)send({type:'pick',i:previous[j]});for(const i of finished.path.slice(shared))send({type:'pick',i});
  const over=E.energy(s.path)>E.budget;
  say(over?'تجاوزت الشحنة. ارجع إلى المنصة السابقة.':
    s.path.at(-1)===E.goal?'المس المنارة مرة أخرى للتحقق.':
    'تغيّر المسار. راقب الشحنة والختمين.',over?'error':'info');
  D8Audio.play('turn');
});
function cancel(e){if(gesture?.id===e.pointerId)clearGesture();}
map.addEventListener('pointercancel',cancel);
map.addEventListener('lostpointercapture',cancel);
$('hint').onclick=()=>{apply({type:'hint'});say(E.hint(s),'hint');D8Audio.play('hint')};$('reset').onclick=()=>{clearGesture();apply({type:'reset'});say('ارسم الطريق من البداية. لا تُهدر شحنة المصباح.')};paint();say(E.won(s)?'اشتعلت المنارة. عبرت نهى الوادي.':s.path.length>1?'استعدت المسار السابق.':'اختر الختمين، وخطّط كلفة الرحلة.',E.won(s)?'success':'info');
window.MindlabSound={muted:true};
document.addEventListener('DOMContentLoaded',()=>{
const main=document.querySelector('main');if(!main)return;
const number=document.body.dataset.target;
const header=main.querySelector('header'),status=main.querySelector('#status,.status');
let tools=main.querySelector(':scope > .tools,:scope > .actions,:scope > footer');
if(!tools){tools=document.createElement('div');tools.className='target-tools';main.append(tools)}
if(number==='005'){const submit=main.querySelector('#submit');tools.prepend(submit);tools.querySelector('span')?.remove();}
const rules=header?.querySelector('.rules');if(rules)header.after(rules);
header?.querySelector('.eyebrow,small,.brand')?.remove();
const content=document.createElement('div');content.className='play-content';content.tabIndex=0;content.setAttribute('aria-label','لوحة اللعب والقرائن');
for(const child of [...main.children])if(child!==header&&child!==status&&child!==tools)content.append(child);
main.replaceChildren(...[header,content,status,tools].filter(Boolean));
if(['009','010'].includes(number))main.classList.add('compact-header');
if(!main.querySelector('#mute,#sound')){
const b=document.createElement('button');b.id='sound';b.type='button';b.textContent='صامت';b.setAttribute('aria-pressed','true');
b.addEventListener('click',()=>{window.MindlabSound.muted=!window.MindlabSound.muted;window.D8Audio?.setMuted(window.MindlabSound.muted);b.textContent=window.MindlabSound.muted?'صامت':'صوت';b.setAttribute('aria-pressed',String(window.MindlabSound.muted));window.dispatchEvent(new Event('mindlab-mute'))});tools.append(b);
}
window.D8Audio?.setMuted(true);
const mute=main.querySelector('#mute');if(mute&&!['009','010'].includes(number)){mute.textContent='صامت';mute.setAttribute('aria-pressed','true')}
if(number==='001'){
const image=document.createElement('img');image.src=assetBase+'assets/coastal-lighthouse-r03.png';image.alt='منارة ساحلية للاتجاه';image.className='coastal-landmark';main.querySelector('.island').append(image);
}
});
return {setState(v,a){s=v;paint();if(a.type==='hint')say(E.hint(s),'hint');else if(E.won(s))say('اشتعلت المنارة. عبرت نهى الوادي.','success');},dispose(){clearGesture();suppressTimer?.();for(const b of beams)for(const a of b.getAnimations())a.cancel();}};
}