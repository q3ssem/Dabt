import {LEVEL} from './engine.js';

// Lift a modular dial into a continuous signed visual angle.
export function dialAngle(previous,value,modulus,direction=1){
 const unit=360/modulus,base=Math.round(previous/unit);
 const delta=((value-base)%modulus+modulus)%modulus;
 return (base+(direction<0&&delta?delta-modulus:delta))*unit;
}

export function createView({window, document, scope, signal, send, assetBase}) {
  const engine = window.Engine;
  let sceneHost = null;
  function useLocalScene() {
    const tower = board.querySelector('.tower-shell');
    const candidate = board.getRootNode()?.host;
    if (!tower || !candidate || !candidate.classList.contains('puzzle-runtime')) return;
    const ready=()=>{if (!signal.aborted && tower.isConnected && tower.naturalWidth>0) {
      candidate.dataset.w01R14='ready'; sceneHost=candidate;
    }};
    if (tower.complete) ready(); else tower.addEventListener('load',ready,{signal,once:true});
  }
  const board = document.getElementById('board');
  const fb = document.getElementById('feedback');
  const ar = n => (n || 12).toLocaleString('ar-SA');
function mount(s){board.innerHTML=`<div class="clocks"><img class="tower-shell" src="${assetBase}assets/w01-r14/L01_tower.webp" alt="هيكل برج الساعات">${s.hands.map((h,i)=>`<section class="clock"><div class="face"><img src="${assetBase}assets/w01-r14/L02_dial_${['A','B','C'][i]}.webp" alt="ساعة ${i+1}"><img class="hand" src="${assetBase}assets/w01-r14/L05_hand.webp" style="left:${LEVEL.start&&[.50192,.50211,.50082][i]*100}%;top:${[.48266,.50624,.49563][i]*100}%;transform:rotate(${h*30-90}deg)"></div><strong>ساعة ${i+1}: ${ar(h)}</strong></section>`).join('')}<button id="bell" class="bell" ${s.won?'disabled':''}><img src="${assetBase}assets/w01-r14/L03_bell.webp"><img class="r14-stars" src="${assetBase}assets/w01-r14/L07_stars.webp" alt="">اقرع الجرس</button></div><div class="gears">${LEVEL.gears.map((g,i)=>`<div class="w01-group"><button data-gear="${i}" aria-label="ترس ${i+1}" ${s.won?'disabled':''}><span class="w01-gear-parts" aria-hidden="true"><img alt="" class="w01-moving" src="${assetBase}assets/w01-r14/L03_${['bronze','verdigris','brass'][i]}.webp" style="transform:rotate(${s.turns[i]*30}deg)"><img alt="" class="w01-mount" src="${assetBase}assets/w01-r14/L02_mount.webp"><img alt="" class="w01-axle" src="${assetBase}assets/w01-r14/L02_axle.webp"><img class="r14-fx" src="${assetBase}assets/w01-r14/L06_vibration.webp" alt=""></span></button>
<div class="r14-pair">${[-1,1].map(dir=>`<button type="button" data-r14-turn="${i}" data-dir="${dir}" aria-label="ترس ${i+1}، ${dir===1?'مع عقارب الساعة':'عكس عقارب الساعة'}"><img alt="" src="${assetBase}assets/w01-r14/L04_control.webp">${dir===1?'↻':'↺'}</button>`).join('')}</div>
<small dir="rtl"><b>${['النحاسي','المؤكسد','الذهبي'][i]}</b><br>${g.map((v,j)=>v?['أولى','ثانية','ثالثة'][j]+' <bdi dir="ltr">+'+v.toLocaleString('ar-SA')+'</bdi>':'').filter(Boolean).join(' · ')}</small></div>`).join('')}</div>`;}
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
  if(!refs){mount(s);useLocalScene();refs={pairs:Array.from(board.querySelectorAll('[data-r14-turn]')),fx:Array.from(board.querySelectorAll('.r14-fx')),hands:Array.from(board.querySelectorAll('.hand')),labels:Array.from(board.querySelectorAll('.clock strong')),gears:Array.from(board.querySelectorAll('[data-gear]')),bell:board.querySelector('#bell'),hint:document.querySelector('#hint')};}
  const forward=action.type==='turn'&&handAngles!==null;
  const rebase=handAngles===null||action.type==='reset'||action.type==='restore';handAngles=s.hands.map((h,i)=>rebase?h*30:forward?dialAngle(handAngles[i],h,12,action.dir):handAngles[i]);gearAngles=s.turns.map((v,i)=>rebase?v*30:forward?dialAngle(gearAngles[i],v,12,action.dir):gearAngles[i]);
  const instant=action.type==='reset'||action.type==='restore'||board.ownerDocument.hidden||board.ownerDocument.documentElement.dataset.motion==='reduce';
  s.hands.forEach((h,i)=>{refs.hands[i].style.transition=instant?'none':'';write(refs.hands[i].style,'transform',`rotate(${handAngles[i]-90}deg)`);write(refs.labels[i],'textContent',`ساعة ${i+1}: ${ar(h)}`)});
  s.turns.forEach((turn,i)=>{const im=refs.gears[i].querySelector('.w01-moving');im.style.transition=instant?'none':'';write(im.style,'transform',`rotate(${gearAngles[i]}deg)`);write(refs.gears[i],'disabled',s.won)});
  refs.pairs.forEach(b=>write(b,'disabled',s.won));
  refs.fx.forEach((el,i)=>{
    el.getAnimations().forEach(a=>a.cancel());
    if(forward && !instant && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches && action.gear===i)
      el.animate([{opacity:1},{opacity:1}],350);
  });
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
    if (button.dataset.r14Turn !== undefined) {
      send({type:'turn',gear:Number(button.dataset.r14Turn),dir:Number(button.dataset.dir)});
      return;
    }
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
    dispose() {if(sceneHost)delete sceneHost.dataset.w01R14;sceneHost=null;drag=null;suppressClick=false;refs=undefined;board.replaceChildren();}
  };
}
