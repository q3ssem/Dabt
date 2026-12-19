import level from './definition.mjs';
export function createView({window,document,scope,signal,send,assetURL}){
const model=window.Engine, A=Object.fromEntries(Object.entries({"L01_BACKGROUND": "assets/experience/art/L01_BACKGROUND.webp", "clam": "assets/w02-organic-r03/shell.png", "compass": "assets/w02-organic-r03/compass.png", "ring": "assets/w02-royal/ring.webp", "royal_plaque_compact": "assets/w02-royal/royal_plaque_compact.webp", "royal_plaque_original": "assets/w02-royal/royal_plaque_original.webp", "scope": "assets/w02-organic-r03/telescope.png", "scroll": "assets/w02-royal/scroll.webp", "seal": "assets/w02-royal/seal.webp", "socket": "assets/w02-royal/socket.webp", "throne": "assets/w02-organic-r03/throne.png"}).map(([k,v])=>[k,assetURL(v)]));
const $=s=>document.querySelector(s), doc=$('main').ownerDocument;
const reduced=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches;
const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
let state;

const scene=$('#scene'),names=level.tools,assets=['clam','compass','scope'];let drag=null,suppress=false,hover=null,settle=null;
function img(key,cls=''){let e=document.createElement('img');e.src=A[key];e.alt='';e.draggable=false;e.className=cls;return e}function msg(t){$('#message').textContent=t}const centers=[[200,23],[366,90],[366,192],[200,244],[34,192],[34,90]],sockets=[],tools=[],clues=[];
centers.forEach(([x,y],i)=>{let b=document.createElement('button');b.className='socket';b.dataset.i=i;b.style.left=x+'px';b.style.top=(y-23)/221*82+9+'%';b.innerHTML=`<strong>${ar(i+1)}</strong><small class="ordinal">${ar(i+1)}</small>`;b.dataset.action='socket';$('#throne').append(b);sockets.push(b)});
[0,2,1].forEach(i=>{let b=document.createElement('button');b.className='tool';b.dataset.i=i;b.append(img(assets[i]));let t=document.createElement('span');t.textContent=names[i];b.append(t);b.dataset.action='tool';$('#tray').append(b);tools[i]=b});for(let i=0;i<6;i++){let b=document.createElement('button');b.className='clue';b.dataset.i=i;b.append(document.createElement('span'));b.firstChild.className='text';b.dataset.action='clue';$('#clues').append(b);clues.push(b)}
function draw(prior=null){let s=state,l=s.mode==='expert'?level.expert:level;scene.classList.toggle('won',s.won);$('#choices').hidden=s.started||s.won;$('#modeLabel').hidden=!$('#choices').hidden;$('#modeLabel').textContent=s.mode==='expert'?'تحدي المحترفين':'التحدي الأصلي';$('#classic').setAttribute('aria-pressed',String(s.mode!=='expert'));$('#expert').setAttribute('aria-pressed',String(s.mode==='expert'));sockets.forEach((b,i)=>{let k=s.placement.indexOf(i),old=prior?.placement.indexOf(i);b.classList.toggle('filled',k>=0);b.classList.toggle('targetable',s.selected!==null&&k<0);b.querySelector('strong').hidden=k>=0;let o=b.querySelector('.object');if(o&&+o.dataset.tool!==k){o.remove();o=null}if(k>=0&&!o){o=img(assets[k],'object');o.dataset.tool=k;b.append(o);if(prior&&old!==k&&!reduced()){b.classList.remove('placed');void b.offsetWidth;b.classList.add('placed')}}b.disabled=s.won;b.setAttribute('aria-label','فتحة '+ar(i+1)+(k>=0?'، '+names[k]:''))});tools.forEach((b,i)=>{b.classList.toggle('selected',s.selected===i);b.classList.toggle('placed',s.placement[i]!==null);b.setAttribute('aria-pressed',String(s.selected===i));b.disabled=s.won});clues.forEach((b,i)=>{b.firstChild.textContent=ar(i+1)+'. '+l.clues[i].text;b.setAttribute('aria-pressed',String(s.false===i));b.disabled=s.won});if(s.won)msg('أضاء الختم وانفتح الطريق!')}
function markHover(target,blocked){
 if(hover&&hover!==target)hover.classList.remove('drop-ready','drop-blocked');
 hover=target;
 if(hover){hover.classList.toggle('drop-ready',!blocked);hover.classList.toggle('drop-blocked',blocked)}
}
function cancel(){if(drag)drag.b.classList.remove('dragging');drag=null;markHover(null,false);$('#ghost').style.display='none'}
function cancelSettling(){settle?.cancel();settle=null}
const slotAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.socket');
const blocked=(b,i)=>b&&state.placement.includes(+b.dataset.i)&&state.placement[i]!==+b.dataset.i;
scope.listen($('#tray'),'pointerdown',e=>{
 const b=e.target.closest('.tool');if(drag||e.isPrimary===false||!b||b.disabled||(e.pointerType==='mouse'&&e.button!==0))return;
 suppress=false;cancelSettling();drag={b,i:+b.dataset.i,p:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
 b.setPointerCapture(e.pointerId);
});
scope.listen($('#tray'),'pointermove',e=>{
 if(!drag||e.pointerId!==drag.p)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;
 const g=$('#ghost');
 if(!drag.moved){drag.moved=true;drag.b.classList.add('dragging');g.src=A[assets[drag.i]];g.style.display='block'}
 const r=scene.getBoundingClientRect(),scale=r.width/scene.offsetWidth;
 if(!scale)return;
 const target=slotAt(e),invalid=blocked(target,drag.i);
 markHover(target,invalid);let x=e.clientX,y=e.clientY;
 if(target&&!invalid&&!reduced()){
  const box=target.getBoundingClientRect();
  x=x*.8+(box.left+box.width/2)*.2;y=y*.8+(box.top+box.height/2)*.2;
 }
 g.style.left=(x-r.left)/scale+'px';g.style.top=(y-r.top)/scale+'px';
});
scope.listen($('#tray'),'pointerup',e=>{
 if(!drag||e.pointerId!==drag.p)return;
 const d=drag,b=slotAt(e),from=d.moved?$('#ghost').getBoundingClientRect():null;
 cancel();if(!d.moved)return;suppress=true;
 if(!b)return;const i=+b.dataset.i;
 if(blocked(b,d.i)){msg('الفتحة مشغولة.');return}
 if(state.selected!==d.i)send({type:'tool',i:d.i});
 if(state.selected===d.i)send({type:'socket',i});
 const o=b.querySelector('.object');
 if(!o||+o.dataset.tool!==d.i||!from?.width||reduced()||typeof o.animate!=='function')return;
 b.classList.remove('placed');
 const r=o.getBoundingClientRect(),scale=r.width/o.offsetWidth;
 if(!scale)return;
 const x=(from.left+from.width/2-r.left-r.width/2)/scale,y=(from.top+from.height/2-r.top-r.height/2)/scale;
 settle=o.animate([{transform:`translate(${x}px,${y}px) scale(${from.width/r.width})`},{transform:'translate(0,0) scale(1)'}],
  {duration:155,easing:'cubic-bezier(.17,.69,.29,1)'});
});
for(const k of ['pointercancel','lostpointercapture'])scope.listen($('#tray'),k,e=>{if(drag&&e.pointerId===drag.p)cancel()});
for(const name of ['blur','resize'])scope.listen(doc.defaultView,name,()=>{cancel();cancelSettling()});
scope.listen(doc,'visibilitychange',()=>{if(doc.hidden){cancel();cancelSettling()}});
scope.listen(doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)'),'change',cancelSettling);
scope.listen(scene,'click',e=>{
 if(suppress){suppress=false;if(e.detail!==0&&e.target.closest('.tool'))return}
 const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
 cancel();send(b.dataset.i===undefined?{type:b.dataset.action}:{type:b.dataset.action,i:+b.dataset.i});
});
return {setState(raw,action,error){
 if(action.type==='reset'||action.type==='challenge'||reduced())cancelSettling();
 const prior=state;state=model.snapshot(raw);scene.classList.toggle('quiet',reduced());draw(prior);
 const kind=state.won?'success':error||action.type==='check'?'error':action.type==='hint'?'hint':'interact';
 const text=$('#message');text.dataset.state=text.dataset.phase=kind;
 const pose=kind==='success'?'success':kind==='hint'?'thinking':'welcome';
 $('#portrait').src=assetURL('assets/rawaa_'+pose+'.png');
 msg(state.won?'أضاء الختم وانفتح الطريق!':error||(kind==='hint'?model.hint(raw):kind==='error'?state.checkMessage:action.type==='clue'?'تم تحديث اختيار النقش.':action.type==='socket'?'تم تحديث موضع الأداة.':state.selected!==null?'اختر فتحة.':'اختر أداة ثم فتحة، أو اسحبها.'));
},dispose(){cancel();cancelSettling();for(const a of scene.getAnimations({subtree:true}))a.cancel();scene.replaceChildren()}};
}

