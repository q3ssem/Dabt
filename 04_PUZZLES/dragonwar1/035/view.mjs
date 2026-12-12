import {LEVEL} from './engine.js';

// Lift a modular dial into a continuous signed visual angle.
export function dialAngle(previous,value,modulus,direction=1){
 const unit=360/modulus,base=Math.round(previous/unit);
 const delta=((value-base)%modulus+modulus)%modulus;
 return (base+(direction<0&&delta?delta-modulus:delta))*unit;
}

export function createView({window, document, scope, signal, send, assetBase}) {
  const engine = window.Engine;
  const board = document.getElementById('board');
  const fb = document.getElementById('feedback');
  const ar = n => (n || 12).toLocaleString('ar-SA');
function mount(s){board.innerHTML=`<div class="clocks"><img class="tower-shell" src="${assetBase}assets/art/tower-astra2.png" alt="هيكل برج الساعات">${s.hands.map((h,i)=>`<section class="clock"><div class="face"><img src="${assetBase}assets/art/clock_${i+1}.png" alt="ساعة ${i+1}"><img class="hand" src="${assetBase}assets/art/hand.png" style="left:${LEVEL.start&&[.50192,.50211,.50082][i]*100}%;top:${[.48266,.50624,.49563][i]*100}%;transform:rotate(${h*30-90}deg)"></div><strong>ساعة ${i+1}: ${ar(h)}</strong></section>`).join('')}<button id="bell" class="bell" ${s.won?'disabled':''}><img src="${assetBase}assets/g5/chime_bell_glow.webp">اقرع الجرس</button></div><div class="gears">${LEVEL.gears.map((g,i)=>`<button data-gear="${i}" aria-label="ترس ${i+1}" ${s.won?'disabled':''}><img src="${assetBase}assets/art/gear_teal.png" style="transform:rotate(${s.turns[i]*30}deg)"><span>ترس ${(i+1).toLocaleString('ar-SA')}</span><small>${g.map((v,j)=>v?['الأولى','الثانية','الثالثة'][j]+' <bdi dir="ltr">+'+v.toLocaleString('ar-SA')+'</bdi>':'').filter(Boolean).join('<br>')}</small></button>`).join('')}</div>`;}
// Only the two affected faces are linked, using their actual layout centers.
function highlight(index){
 const panel=board.querySelector('.clocks');
 const pair=[];
 refs.labels.forEach((label,j)=>{
   const affected=!!LEVEL.gears[index]?.[j];
   label.parentNode.classList.toggle('linked',affected);
   if(affected)pair.push(label.parentNode.querySelector('.face'));
 });
 refs.gears.forEach((g,j)=>g.classList.toggle('active-gear',index===j));
 let network=panel.querySelector('.coupling');
 if(!network){
   const ns='http://www.w3.org/2000/svg';
   network=document.createElementNS(ns,'svg');
   network.setAttribute('class','coupling');
   network.setAttribute('aria-hidden','true');
   network.append(document.createElementNS(ns,'path'));
   panel.append(network);
 }
 const link=network.firstChild;
 link.removeAttribute('d');
 if(pair.length!==2)return;
 const rect=panel.getBoundingClientRect();
 network.setAttribute('viewBox','0 0 '+rect.width+' '+rect.height);
 const [[x,y,r],[u,v,t]]=pair.map(el=>{
  const a=el.getBoundingClientRect();
  return [a.x-rect.x+a.width/2,a.y-rect.y+a.height/2,a.width*.39];
 });
 const a=Math.atan2(v-y,u-x),dx=Math.cos(a),dy=Math.sin(a);
 if(!panel.ownerDocument.hidden&&panel.ownerDocument.documentElement.dataset.motion!=='reduce'&&!panel.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches){
   link.getAnimations().forEach(a=>a.cancel());
   link.animate([{strokeDasharray:'3 7',strokeDashoffset:'20'},{strokeDasharray:'3 0',strokeDashoffset:'0'}],{duration:290});
 }
 link.setAttribute('d',`M ${x+r*dx} ${y+r*dy} Q ${(x+u)/2+dy*38} ${(y+v)/2-dx*38} ${u-t*dx} ${v-t*dy}`);
}
let refs,handAngles=null,gearAngles=null;
const write=(el,k,v)=>{if(el[k]!==v)el[k]=v};
function paint(s,notice,action={}){
  if(!refs){mount(s);refs={hands:Array.from(board.querySelectorAll('.hand')),labels:Array.from(board.querySelectorAll('.clock strong')),gears:Array.from(board.querySelectorAll('[data-gear]')),bell:board.querySelector('#bell'),hint:document.querySelector('#hint')};}
  const forward=action.type==='turn'&&handAngles!==null;
  const rebase=handAngles===null||action.type==='reset'||action.type==='restore';handAngles=s.hands.map((h,i)=>rebase?h*30:forward?dialAngle(handAngles[i],h,12,action.dir):handAngles[i]);gearAngles=s.turns.map((v,i)=>rebase?v*30:forward?dialAngle(gearAngles[i],v,12,action.dir):gearAngles[i]);
  const instant=action.type==='reset'||action.type==='restore'||board.ownerDocument.hidden||board.ownerDocument.documentElement.dataset.motion==='reduce';
  s.hands.forEach((h,i)=>{refs.hands[i].style.transition=instant?'none':'';write(refs.hands[i].style,'transform',`rotate(${handAngles[i]-90}deg)`);write(refs.labels[i],'textContent',`ساعة ${i+1}: ${ar(h)}`)});
  s.turns.forEach((turn,i)=>{const im=refs.gears[i].querySelector('img');im.style.transition=instant?'none':'';write(im.style,'transform',`rotate(${gearAngles[i]}deg)`);write(refs.gears[i],'disabled',s.won)});
  if(forward||rebase)highlight(forward?action.gear:-1);
  refs.labels.forEach((l,i)=>l.classList.toggle('noon',s.hands[i]===0));
  write(refs.bell,'disabled',s.won);write(refs.hint,'disabled',s.won);
  const text=notice||(s.won?'تزامنت الساعات!':s.submitted?'لم تتزامن الساعات الثلاث.':'استنتج مجموع أثر التروس؛ اللفّ في الاتجاهين مسموح.');write(fb,'textContent',text);write(fb,'className',s.won?'success':s.submitted?'error':'')
}
  let drag = null, suppressClick=false;
board.addEventListener('pointerdown',ev=>{let b=ev.target.closest('[data-gear]');if(drag)return;suppressClick=false;if(b&&!b.disabled){highlight(+b.dataset.gear);drag={gear:+b.dataset.gear,x:ev.clientX,y:ev.clientY,id:ev.pointerId}}},{signal});
board.addEventListener('pointermove',ev=>{if(drag&&drag.id===ev.pointerId&&Math.abs(ev.clientX-drag.x)>12&&!board.hasPointerCapture(ev.pointerId))board.setPointerCapture(ev.pointerId)},{signal});
board.addEventListener('pointerup',ev=>{if(!drag||drag.id!==ev.pointerId)return;const d=drag;drag=null;const x=ev.clientX-d.x,y=ev.clientY-d.y;
 if(Math.hypot(x,y)>10)suppressClick=true;
 if(Math.abs(x)>=22&&Math.abs(x)>Math.abs(y))send({type:'turn',gear:d.gear,dir:Math.sign(x)})},{signal});
const cancel=ev=>{if(drag&&drag.id===ev.pointerId){drag=null;suppressClick=true;highlight(-1)}};
board.addEventListener('pointercancel',cancel,{signal});
board.addEventListener('lostpointercapture',cancel,{signal});
board.addEventListener('keydown',ev=>{const b=ev.target.closest('[data-gear]');if(b&&!b.disabled&&['ArrowLeft','ArrowRight'].includes(ev.key)){ev.preventDefault();send({type:'turn',gear:+b.dataset.gear,dir:ev.key==='ArrowLeft'?-1:1})}},{signal});
  scope.listen(board,'click',event=>{
    const button = event.target.closest('button');
    if (suppressClick){suppressClick=false;if(event.detail!==0)return;}
    if (!button || button.disabled) return;
    if (button.id === 'bell') send({type:'bell'});
    else if (button.dataset.gear !== undefined) send({type:'turn',gear:Number(button.dataset.gear),dir:1});
  });
  for (const type of ['hint','reset']) {
    scope.listen(document.getElementById(type),'click',()=>send({type}));
  }
  return {
    setState(raw, action, error) {
      if(action.type==='reset'){drag=null;suppressClick=false;}
      const state = engine.snapshot(raw);
      paint(state,error || (action.type === 'hint' ? engine.hint(raw) : ''),action);
      fb.dataset.phase = state.won ? 'success' : error || state.submitted ? 'error' : action.type === 'hint' ? 'hint' : 'interact';
    },
    dispose() {drag=null;suppressClick=false;refs=undefined;board.replaceChildren();}
  };
}
