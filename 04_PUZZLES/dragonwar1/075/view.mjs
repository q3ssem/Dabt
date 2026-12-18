import {patchChildren} from '../runtime.mjs';

import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase,audio}) {
function mount(L,E,dispatch){
 const board=document.querySelector('.board'),status=document.querySelector('.status'),feedback=document.querySelector('.feedback');
 const img=(src,cls='prop')=>{const i=document.createElement('img');i.src=assetBase+'assets/'+src;i.alt='';i.className=cls;return i;};
 const mark=(b,t)=>{const m=document.createElement('span');m.className='marker';m.textContent=t;b.append(m);};
 const num=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 board.style.gridTemplateColumns=`repeat(${L.width},1fr)`;board.style.gridTemplateRows=`repeat(${L.height},1fr)`;
 board.style.height=L.number===76?'390px':'490px';
 /* OMEGA R02: the hull is the approved BG77 scene (L01_ship), framed by style.css; the Gemini cutaway is no longer drawn. */;if(L.number===77)board.style.backgroundImage=`url(${assetBase}assets/tidal_crossing_board.jpg)`;
 const cells=Array.from({length:L.width*L.height},(_,i)=>{const b=document.createElement('button');b.className='cell';b.dataset.cell=i;b.type='button';board.append(b);return b;});
 const player=L.number===75?img('omega/traveler.webp','player'):null;if(player){Object.assign(player.style,{position:'absolute',left:'6%',top:'6%',width:'88%',height:'88%',objectFit:'contain',pointerEvents:'none',zIndex:4,filter:'drop-shadow(0 2px 2px #0008)'});board.append(player)}
 const tide=document.createElement('div');
 tide.className='tide';tide.setAttribute('role','status');
 board.before(tide);
 const doc=board.ownerDocument,win=doc.defaultView;let previous=null,motionEffects=[];
 let leverRaf=0,leverSweep=false;const stop=()=>{for(const a of motionEffects)a.cancel();motionEffects=[];if(leverRaf)win.cancelAnimationFrame(leverRaf);leverRaf=0};
 /* W01 P03 R10 (approved R08 art): 24 registered lever frames 000→230 sampled every 10ms on the confirmed gate transition only. */
 const sweep=()=>{const im=cells[L.lever]?.querySelector('img.lever');if(!im)return;const began=win.performance.now(),frame=()=>{const k=Math.min(23,Math.round((win.performance.now()-began)/10));im.src=assetBase+'assets/w01-r10/lever_'+String(k*10).padStart(3,'0')+'.webp';leverRaf=k<23?win.requestAnimationFrame(frame):0};im.src=assetBase+'assets/w01-r10/lever_000.webp';leverRaf=win.requestAnimationFrame(frame)};
 const canMotion=()=>!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
 const track=(node,frames,options)=>{if(typeof node.animate!=='function')return;const a=node.animate(frames,options);motionEffects.push(a);a.finished.then(()=>{motionEffects=motionEffects.filter(x=>x!==a)}).catch(()=>{});};
 scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});
 
 function render(s,msg='',kind='',action={}){const forward=previous!==null&&action.type==='source'&&s.t===previous.t+1;const animate=forward&&canMotion();const moved=animate&&s.p!==previous.p;const before=moved?player.getBoundingClientRect():null;if(forward||action.type==='reset'||action.type==='restore')stop();const win=E.won(s);feedback.textContent=win?'أحسنت! اكتمل التحدي.':msg;feedback.dataset.kind=win?'success':kind;
 status.textContent=L.number===75?`المفتاح: ${s.key?'معك':'لم يُجمع'} · الأبواب: ${s.gate?'مفتوحة':'مغلقة'} · المدّ: ${num(Math.floor(s.t/L.interval))} صف`:L.number===76?`تعارضات الحواف: ${num(E.faults(s))}`:`الدقة ${num(s.t)} · الأرقام حتى انقلاب الصخرة`;
 tide.replaceChildren();
 const phase=s.t%L.interval;
 const moves=document.createElement('span');
 moves.textContent='الخطوات '+num(s.t);
 tide.append(moves);
 for(let i=0;i<L.interval;i++){
   const tick=document.createElement('i');
   tick.setAttribute('aria-hidden','true');
   tick.classList.toggle('passed',i<phase);
   tide.append(tick);
 }
 const countdown=document.createElement('b');
 countdown.textContent='المدّ بعد '+num(L.interval-phase);
 tide.append(countdown);
 tide.classList.toggle('soon',phase===L.interval-1);
 cells.forEach((live,i)=>{const b=document.createElement('button');b.className='cell';b.disabled=win;b.setAttribute('aria-label',`خانة ${num(Math.floor(i/L.width)+1)}، ${num(i%L.width+1)}`);
 if(L.number===75){if(E.flooded(i,s.t))b.classList.add('flood');if(E.flooded(i,s.t)&&!(i>=L.width&&E.flooded(i-L.width,s.t)))b.classList.add('crest');if(L.walls.includes(i))b.append(img('omega/cargo.webp','cargo'));if(L.doors.includes(i)){b.append(img(s.gate?'omega/open.webp':'omega/closed.webp','door'));if(s.gate)b.classList.add('open');if(animate&&s.gate&&!previous.gate)b.classList.add('turned');}if(i===L.key&&!s.key)b.append(img('omega/key.webp','key'));if(i===L.lever){b.append(img(s.gate?'w01-r10/lever_230.webp':'w01-r10/lever_000.webp','lever r10'));if(animate&&s.gate&&!previous.gate)leverSweep=true;}if(i===L.exit)b.append(img('omega/hatch.webp'));if(i===s.p)b.classList.add('current');
 const label=i===L.exit?'المخرج':i===L.lever?'الذراع':i===L.key&&!s.key?'المفتاح':L.doors.includes(i)?(s.gate?'مفتوح':'باب'):null;
 if(label)mark(b,label);
 const kind=label||(L.walls.includes(i)?'برميل':'');
 b.setAttribute('aria-label',b.getAttribute('aria-label')+' '+kind+(i===s.p?'، ورد':'')+(E.flooded(i,s.t)?'، مغمورة':''));
 if(Math.abs(i%L.width-s.p%L.width)+Math.abs(Math.floor(i/L.width)-Math.floor(s.p/L.width))===1)b.classList.add('adjacent');
 }
 if(L.number===76){const tile=s.board[i];const im=img(`parchment_tile_${tile[0]}.png`,'tile');im.style.transform=`rotate(${tile[1]*90}deg)`;b.append(im);E.edges(tile).forEach((e,d)=>{const x=document.createElement('span');x.className='edge '+['north','east','south','west'][d];x.dataset.kind=e;x.textContent={B:'حد',C:'جرف',P:'درب',R:'نهر'}[e];b.append(x);});if(i===0)b.classList.add('anchored');if(i===s.selected)b.classList.add('selected');b.setAttribute('aria-label',`شظية ${num(i+1)}، ${E.edges(tile).map(e=>({B:'حد',C:'جرف',P:'درب',R:'نهر'}[e])).join('، ')}`);}
 if(L.number===77){const r=E.rock(i,s.t);if(!r.shore&&!r.empty){b.append(img(r.safe?'rock_exposed.png':'rock_submerged.png'));mark(b,r.remaining===null?'ثابت':num(r.remaining));}if(i===s.p){b.classList.add('current');b.append(img('explorer_top.png','player'));}}
 // PURIFICATION: patch the live cell (stable <img> identity) instead of rebuilding it
 const newlyWet=animate&&!E.flooded(i,previous.t)&&E.flooded(i,s.t);if(live.className!==b.className)live.className=b.className;live.disabled=b.disabled;if(live.getAttribute('aria-label')!==b.getAttribute('aria-label'))live.setAttribute('aria-label',b.getAttribute('aria-label'));patchChildren(live,b);live.classList.toggle('rising',newlyWet);
 live.style.setProperty('--sea-x',((i%L.width)*100/(L.width-1))+'%');
 live.style.setProperty('--span',L.width*100+'%');
 live.style.setProperty('--sea-y',(Math.floor(i/L.width)*100/(L.height-1))+'%');
 if(newlyWet)track(live,[{backgroundColor:'rgba(107,166,181,0)'},{backgroundColor:'rgba(107,166,181,.55)'}],{duration:340,delay:220,easing:'ease-out'});
 });if(player){player.style.gridRowStart=String(Math.floor(s.p/L.width)+1);player.style.gridColumnStart=String(s.p%L.width+1);player.style.gridRowEnd='span 1';player.style.gridColumnEnd='span 1';}if(before){const after=player.getBoundingClientRect(),dx=(before.left-after.left)/Math.max(1,after.width)*100,dy=(before.top-after.top)/Math.max(1,after.height)*100;track(player,[{transform:`translate(${dx}%,${dy}%)`},{transform:'translate(0%,0%)'}],{duration:220,easing:'cubic-bezier(.25,.65,.3,1)'});}if(leverSweep){leverSweep=false;sweep();}previous={p:s.p,t:s.t,gate:s.gate,key:s.key};}
 let touch=null,swiped=false;
 scope.listen(board,'pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  swiped=false;
  if(!e.target.closest('.current'))return;
  touch={x:e.clientX,y:e.clientY,id:e.pointerId,at:previous.p};
  e.target.closest('.cell').setPointerCapture(e.pointerId);
 });
 const cancel=()=>{if(touch)swiped=true;touch=null};
 scope.listen(board,'pointercancel',cancel);
 scope.listen(board,'lostpointercapture',cancel);
 scope.listen(win,'blur',cancel);
 scope.listen(board,'pointerup',e=>{
  if(touch?.id!==e.pointerId)return;
  const {x,y,at}=touch;touch=null;
  const dx=e.clientX-x,dy=e.clientY-y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<12)return;
  swiped=true;
  if(Math.abs(Math.abs(dx)-Math.abs(dy))<10||Math.max(Math.abs(dx),Math.abs(dy))<22||previous.p!==at)return;
  const step=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):Math.sign(dy)*L.width;
  dispatch(at+step);
 });
 const onClick=e=>{if(swiped&&e.detail){swiped=false;return;}const b=e.target.closest('[data-cell]');if(b)dispatch(Number(b.dataset.cell));};board.addEventListener('click',onClick);
 return {render,destroy:()=>{tide.remove();stop();board.removeEventListener('click',onClick)}};
}  const main=document.querySelector('.board');
  const model=window.Engine;
  const status=document.querySelector('.status, #status, #feedback');
  document.querySelector('.title').textContent=level.name;
  document.querySelector('.leader').src=assetBase+'assets/'+level.leader+'_welcome.png';
  document.querySelector('.rules').textContent=level.rules;
  document.querySelector('.legend').textContent=level.legend;
  main.dataset.puzzle=level.id;if(level.id==='pz_yhold')main.dataset.sceneAnchor='60,247,310,434';
  const display=mount(level,model.rules,index=>send({type:'source',index}));
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const kind=model.won(raw)?'success':error?'error':action.type==='hint'?'hint':'interact';
      display.render(state,error||(kind==='hint'?model.hint(raw):''),kind,action);
      main.dataset.phase=kind;
      if(status)status.dataset.phase=kind;
    },
    dispose(){display.destroy?.();display.dispose?.();main.replaceChildren();}
  };
}
