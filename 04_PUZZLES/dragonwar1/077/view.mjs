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
 if(L.number===75)board.style.backgroundImage=`url(${assetBase}assets/hull_cutaway_frame.png)`;if(L.number===77)board.style.backgroundImage=`url(${assetBase}assets/tidal_crossing_board.jpg)`;
 const cells=Array.from({length:L.width*L.height},(_,i)=>{const b=document.createElement('button');b.className='cell';b.dataset.cell=i;b.type='button';board.append(b);return b;});
 const player=img('explorer_top.png','player');Object.assign(player.style,{position:'absolute',left:'6%',top:'6%',width:'88%',height:'88%',objectFit:'contain',pointerEvents:'none',zIndex:4,filter:'drop-shadow(0 2px 2px #0008)'});board.append(player);
 const doc=board.ownerDocument,win=doc.defaultView;let previous=null,motionEffects=[];
 const stop=()=>{for(const a of motionEffects)a.cancel();motionEffects=[]};
 const canMotion=()=>!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
 const track=(node,frames,options)=>{if(typeof node.animate!=='function')return;const a=node.animate(frames,options);motionEffects.push(a);a.finished.then(()=>{motionEffects=motionEffects.filter(x=>x!==a)}).catch(()=>{});};
 scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});
 
 function render(s,msg='',kind='',action={}){const forward=previous!==null&&action.type==='source'&&s.t===previous.t+1;const animate=forward&&canMotion();const moved=animate&&s.p!==previous.p;const before=moved?player.getBoundingClientRect():null;if(forward||action.type==='reset'||action.type==='restore')stop();const win=E.won(s);feedback.textContent=win?'أحسنت! اكتمل التحدي.':msg;feedback.dataset.kind=win?'success':kind;
 status.textContent=L.number===75?`المفتاح: ${s.key?'معك':'لم يُجمع'} · الأبواب: ${s.gate?'مفتوحة':'مغلقة'} · المدّ: ${num(Math.floor(s.t/L.interval))} صف`:L.number===76?`تعارضات الحواف: ${num(E.faults(s))}`:`الدقة ${num(s.t)} · الأرقام حتى انقلاب الصخرة`;
 cells.forEach((live,i)=>{const b=document.createElement('button');b.className='cell';b.disabled=win;b.setAttribute('aria-label',`خانة ${num(Math.floor(i/L.width)+1)}، ${num(i%L.width+1)}`);
 if(L.number===75){if(E.flooded(i,s.t))b.classList.add('flood');if(L.walls.includes(i))b.append(img('prop_barrel.png'));if(L.doors.includes(i)){b.append(img('prop_door_red.png'));if(s.gate)b.classList.add('open');}if(i===L.key&&!s.key)b.append(img('prop_gold_key.png'));if(i===L.lever)b.append(img('prop_lever_red.png'));if(i===L.exit)b.append(img('prop_exit_hatch.png'));if(i===s.p){b.classList.add('current');b.append(img('prop_explorer.png','player'));}}
 if(L.number===76){const tile=s.board[i];const im=img(`parchment_tile_${tile[0]}.png`,'tile');im.style.transform=`rotate(${tile[1]*90}deg)`;b.append(im);E.edges(tile).forEach((e,d)=>{const x=document.createElement('span');x.className='edge '+['north','east','south','west'][d];x.dataset.kind=e;x.textContent={B:'حد',C:'جرف',P:'درب',R:'نهر'}[e];b.append(x);});if(i===0)b.classList.add('anchored');if(i===s.selected)b.classList.add('selected');b.setAttribute('aria-label',`شظية ${num(i+1)}، ${E.edges(tile).map(e=>({B:'حد',C:'جرف',P:'درب',R:'نهر'}[e])).join('، ')}`);}
 if(L.number===77){const r=E.rock(i,s.t);if(!r.shore&&!r.empty){const exposed=img('rock_exposed.png'),submerged=img('rock_submerged.png');exposed.style.display=r.safe?'':'none';submerged.style.display=r.safe?'none':'';b.append(exposed,submerged);mark(b,r.remaining===null?'ثابت':num(r.remaining));}if(i===s.p)b.classList.add('current');}
 // PURIFICATION: patch the live cell (stable <img> identity) instead of rebuilding it
 if(live.className!==b.className)live.className=b.className;live.disabled=b.disabled;if(live.getAttribute('aria-label')!==b.getAttribute('aria-label'))live.setAttribute('aria-label',b.getAttribute('aria-label'));patchChildren(live,b);if(animate&&E.rock(i,previous.t).safe!==E.rock(i,s.t).safe){const art=[...live.querySelectorAll('img')].find(x=>x.style.display!=='none');if(art)track(art,[{transform:'translateY(4px) scale(.96)',opacity:.72},{transform:'translateY(0) scale(1)',opacity:1}],{duration:260,easing:'ease-out'});}
 });player.style.gridColumnStart=String(s.p%L.width+1);player.style.gridColumnEnd='span 1';player.style.gridRowStart=String(Math.floor(s.p/L.width)+1);player.style.gridRowEnd='span 1';if(before){const after=player.getBoundingClientRect(),dx=(before.left-after.left)/Math.max(1,after.width)*100,dy=(before.top-after.top)/Math.max(1,after.height)*100;track(player,[{transform:`translate(${dx}%,${dy}%)`},{transform:'translate(0%,0%)'}],{duration:220,easing:'cubic-bezier(.25,.65,.3,1)'});}previous={p:s.p,t:s.t};}
 const onClick=e=>{const b=e.target.closest('[data-cell]');if(b)dispatch(Number(b.dataset.cell));};board.addEventListener('click',onClick);
 return {render,destroy:()=>{stop();board.removeEventListener('click',onClick)}};
}  const main=document.querySelector('.board');
  const model=window.Engine;
  const status=document.querySelector('.status, #status, #feedback');
  document.querySelector('.title').textContent=level.name;
  document.querySelector('.leader').src=assetBase+'assets/'+level.leader+'_welcome.png';
  document.querySelector('.rules').textContent=level.rules;
  document.querySelector('.legend').textContent=level.legend;
  main.dataset.puzzle=level.id;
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
