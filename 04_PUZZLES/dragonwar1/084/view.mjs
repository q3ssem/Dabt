import level from './definition.mjs';
export function createView({window,document,scope,signal,send,assetURL}){
const model=window.Engine, A=Object.fromEntries(Object.entries({"L01_BACKGROUND": "assets/experience/art/L01_BACKGROUND.webp", "focus": "assets/w02-royal/focus.webp", "glow": "assets/w02-royal/glow.webp", "off": "assets/w02-royal/off.webp", "on": "assets/w02-royal/on.webp", "rock": "assets/w02-royal/rock.webp", "socket": "assets/w02-royal/socket.webp", "tablet": "assets/w02-royal/tablet.webp", "trench": "assets/w02-royal/trench.webp"}).map(([k,v])=>[k,assetURL(v)]));
const $=s=>document.querySelector(s), doc=$('main').ownerDocument;
const reduced=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches;
const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
let state;
const board=$('#board'),scene=$('#scene'),cells=[],lamps=[],inv=[];let drag=null,suppress=false;
const pos=i=>{const [s,k]=level.slots[i];return s==='N'?[0,k+1]:s==='E'?[k+1,6]:s==='S'?[6,k+1]:[k+1,0]};const center=(r,c)=>[c*56+28,r*56+28]; const stone=new Set(level.statues.map(x=>x.join(','))),targets=new Set(level.target.map(x=>x.join(',')));
function img(src,cls=''){let e=document.createElement('img');e.src=src;e.alt='';e.className=cls;e.draggable=false;return e}
for(let r=0;r<5;r++)for(let c=0;c<5;c++){let k=r+','+c,e=document.createElement('div');e.className='cell';e.dataset.key=k;e.style.left=(c+1)*56+'px';e.style.top=(r+1)*56+'px';if(stone.has(k)){e.classList.add('rock');e.append(img(A.rock))}else if(targets.has(k)){let g=document.createElement('span');g.className='glyph';g.textContent='◇';e.append(g);e.setAttribute('aria-label','نقش مطلوب')}board.append(e);cells.push(e)}
for(let i=0;i<20;i++){const [r,c]=pos(i),b=document.createElement('button');b.className='lamp';b.dataset.i=i;b.style.left=c*56+2+'px';b.style.top=r*56+2+'px';b.append(img(A.socket,'socket'),img(A.glow,'halo'),img(A.off,'lantern'));b.setAttribute('aria-label','موضع المصباح '+ar(i+1));b.dataset.action='slot';board.append(b);lamps.push(b)}
for(let i=0;i<3;i++){let e=img(A.off);$('#inventory').append(e);inv.push(e)}
function message(m){$('#message').textContent=m}function draw(){const s=state;scene.classList.toggle('won',s.won);$('#counter').textContent='المصابيح: '+ar(s.lamps.length)+' من ٣';for(let i=0;i<3;i++)inv[i].src=i<s.lamps.length?A.on:A.off;let ss=new Set(s.shadows);cells.forEach(e=>e.classList.toggle('shadow',ss.has(e.dataset.key)));lamps.forEach((b,i)=>{let active=s.lamps.includes(i);b.classList.toggle('active',active);b.querySelector('.lantern').src=active?A.on:A.off;b.setAttribute('aria-pressed',String(active));b.disabled=s.won});let svg=$('#rays');svg.replaceChildren();for(const i of s.lamps){const [side,k]=level.slots[i],seq=Array.from({length:5},(_,j)=>side==='N'?[j,k]:side==='S'?[4-j,k]:side==='W'?[k,j]:[k,4-j]);let at=seq.findIndex(p=>stone.has(p.join(','))),[x1,y1]=center(...pos(i)),end=seq[at<0?4:at],[x2,y2]=center(end[0]+1,end[1]+1);if(at>=0){const d=Math.hypot(x2-x1,y2-y1);x2-=(x2-x1)/d*17;y2-=(y2-y1)/d*17}let line=document.createElementNS('http://www.w3.org/2000/svg','line');for(let [k,v] of Object.entries({x1,y1,x2,y2,stroke:'#c69540','stroke-width':3,'stroke-linecap':'round',opacity:.88}))line.setAttribute(k,v);svg.append(line)}if(s.won)message('أضاء الختم وانفتح الطريق!')}
function cancel(){if(drag)drag.b.classList.remove('dragging');drag=null;$('#ghost').style.display='none'}
scope.listen(board,'pointerdown',e=>{let b=e.target.closest('.lamp');suppress=false;if(!b||!state.lamps.includes(+b.dataset.i)||b.disabled)return;drag={b,i:+b.dataset.i,x:e.clientX,y:e.clientY,p:e.pointerId,moved:false};b.setPointerCapture(e.pointerId)});
scope.listen(board,'pointermove',e=>{if(!drag||drag.p!==e.pointerId)return;if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<12)return;drag.moved=true;drag.b.classList.add('dragging');let r=scene.getBoundingClientRect(),scale=r.width/430,g=$('#ghost');g.style.left=(e.clientX-r.left)/scale+'px';g.style.top=(e.clientY-r.top)/scale+'px';g.style.display='block'});

scope.listen(board,'pointerup',e=>{
 if(!drag||drag.p!==e.pointerId)return;
 const d=drag,b=document.elementFromPoint(e.clientX,e.clientY)?.closest('.lamp');
 cancel();if(!d.moved)return;suppress=true;scope.frame(()=>{suppress=false});
 if(b&&+b.dataset.i!==d.i&&state.lamps.includes(d.i)&&!state.lamps.includes(+b.dataset.i)){
  send({type:'slot',i:d.i});
  if(!state.lamps.includes(d.i))send({type:'slot',i:+b.dataset.i});
 }
});
for(const k of ['pointercancel','lostpointercapture'])scope.listen(board,k,cancel);
scope.listen(doc.defaultView,'blur',cancel);
scope.listen(doc,'visibilitychange',cancel);
scope.listen(scene,'click',e=>{
 if(suppress){suppress=false;return}
 const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
 cancel();send(b.dataset.i===undefined?{type:b.dataset.action}:{type:'slot',i:+b.dataset.i})
});
return {setState(raw,action,error){
 state=model.snapshot(raw);scene.classList.toggle('quiet',reduced());draw();
 const kind=state.won?'success':error||action.type==='check'?'error':action.type==='hint'?'hint':'interact';
 const msg=$('#message');msg.dataset.state=msg.dataset.phase=kind;
 const pose=kind==='success'?'success':kind==='hint'?'thinking':'welcome';
 $('#portrait').src=assetURL('assets/ward_'+pose+'.png');
 message(state.won?'أضاء الختم وانفتح الطريق!':error||(kind==='hint'?model.hint(raw):kind==='error'?state.checkMessage:state.lamps.length?'راقب أثر الضوء والظل.':'اختر موضعًا للمصباح، أو اسحب مصباحًا مثبتًا.'));
},dispose(){cancel();for(const a of scene.getAnimations({subtree:true}))a.cancel();board.replaceChildren()}};
}

