import {addEngineeringProp} from '../engineering-stages.mjs';
import {Harbor} from './engine.mjs';
import {fleetArt} from './fleet-art.mjs';
export {stages} from './stages.mjs';
const words=['أ','ب','ج','د','هـ','و','ز','ح','ط','ي','ك','ل','م','ن','س','ع'];
const colors={red:'الحمراء',teal:'الفيروزية',purple:'البنفسجية',gold:'الذهبية'};
function el(tag,cls,parent,text=''){const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;}
export function mount(host,{stage,restored,onChange,onWin,commitWin,settings={},asset,play=()=>{},signal}){
  const model=new Harbor(stage,restored),events=new AbortController(),opts={signal:events.signal};
  const root=el('section','pk-play',host),link=el('link','',root);link.rel='stylesheet';link.href=new URL('./parking.css',import.meta.url).href;
  const lab=Boolean(stage.engineering);
  const r07=lab||stage.id==='RUSH-MASTER-09' && new URLSearchParams(location.search).get('parkingPrototype')==='1';
  // One artwork path for the review stage: old bookmarks cannot re-enable a
  // previous review painting. The ordinary 40-stage campaign remains intact.
  if(r07)root.dataset.yard='portrait';
  const paintedFleet=lab||new URLSearchParams(location.search).get('polishThree')==='1';
  if(paintedFleet)root.dataset.paintedFleet='';
  const terrain=r07?'portrait-harbor':'background';
  const resource=p=>asset('parking/'+p+'.webp');
  function image(p,cls,parent){const n=el('img',cls,parent);n.alt='';n.draggable=false;n.src=resource(p);return n;}
  el('p','pk-copy',root,stage.brief||'حرّك المركبات على مساراتها، ثم اسحب الحمراء خارج البوابة.');
  const scene=el('div','pk-scene',root);const ground=image(terrain,'pk-ground',scene);
  if(r07){
    const plate=el('canvas','pk-quay-art',scene);plate.setAttribute('aria-hidden','true');
    // Only this review stage requests the quay painter; drag and app startup
    // never wait for decoration. Paint once after the original image decodes.
    Promise.all([import('./quay.mjs'),ground.decode()]).then(([{paintQuay}])=>{
      if(plate.isConnected && paintQuay(plate,ground,stage.cars[0][0]))scene.dataset.quayReady='true';
    }).catch(()=>{}); // Failure leaves the underlying native board fully usable.
  }
  addEngineeringProp(scene,stage,asset);
  const grid=el('div','pk-grid',scene);grid.setAttribute('role','group');grid.setAttribute('aria-label','ساحة الميناء، ستة صفوف وستة أعمدة');
  if(r07){
    // The opening is in the workshop painting. Its registration marker is
    // geometry only, tied to the actual engine row: do not draw a second gate.
    const exit=el('span','pk-east-opening',grid);
    exit.style.top=(stage.cars[0][0]*100/stage.boardSize)+'%';
    exit.style.height=(100/stage.boardSize)+'%';exit.setAttribute('aria-hidden','true');
  }else{
    const approach=el('div','pk-exit-approach',scene);approach.setAttribute('aria-hidden','true');scene.insertBefore(approach,grid);
    approach.style.setProperty('--pk-terrain','url("'+resource(terrain)+'")');image('gate','pk-gate',scene);
  }
  let sel=-1,drag=null,settingsNow=settings,dead=false,fx=null,winTimer=null,winSnapshot=null;
  const fleet=paintedFleet?fleetArt(stage.cars):null;
  const nodes=stage.cars.map((car,i)=>{
    const b=el('button','pk-unit',grid);b.type='button';b.dataset.car=String(i);b.classList.toggle("pk-goal",i===0);
    const [r,c,len,v,color]=car;
    b.style.width=((v?1:len)*100/6)+'%';b.style.height=((v?len:1)*100/6)+'%';
    if(r07)b.dataset.axis=v?'y':'x';
    const modelArt=color+'_'+(len===3?'long':'short');
    const im=image(fleet?'polish-fleet/'+fleet[i]:modelArt,'',b);
    if(v){im.style.width=(len*94)+'%';im.style.height=(92/len)+'%';im.style.setProperty('--pk-rot','90deg');}
    if(r07){
      const glaze=el('span','pk-coachwork',b);glaze.setAttribute('aria-hidden','true');
      glaze.style.setProperty('--pk-silhouette','url("'+im.src+'")');
      if(v){glaze.style.width=(len*94)+'%';glaze.style.height=(92/len)+'%';glaze.style.setProperty('--pk-rot','90deg');}
    }
    b.addEventListener('click',()=>{if(!model.won)choose(i);},opts);
    b.addEventListener('pointerdown',e=>{
      if(model.won||drag||!e.isPrimary||e.button!==0)return;choose(i);const sz=grid.getBoundingClientRect().width/6;
      if(!sz)return;drag={id:e.pointerId,i,x:e.clientX,y:e.clientY,sz,range:model.range(i)};b.dataset.drag='true';b.setPointerCapture(e.pointerId);
    },opts);
    function displacement(e,d){
      const dx=e.clientX-d.x,dy=e.clientY-d.y,along=v?dy:dx,across=v?dx:dy;
      if(!d.locked){if(Math.abs(along)<4||Math.abs(along)<.72*Math.abs(across))return 0;d.locked=true;}
      return along/d.sz;
    }
    b.addEventListener('pointermove',e=>{
      if(drag?.id!==e.pointerId)return;
      const active=drag,d=displacement(e,active);active.offset=Math.max(active.range[0],Math.min(active.range[1],d));
      if(!active.frame)active.frame=requestAnimationFrame(()=>{active.frame=0;if(drag===active)place(i,active.offset);});
    },opts);
    b.addEventListener('pointerup',e=>{
      if(drag?.id!==e.pointerId)return;
      const active=drag,d=displacement(e,active),intent=Math.sign(d)*Math.round(Math.abs(d));
      const clamped=Math.max(active.range[0],Math.min(active.range[1],intent));
      if(r07){active.offset=Math.max(active.range[0],Math.min(active.range[1],d));place(i,active.offset);void b.offsetWidth;}
      stopDrag(false);
      if(clamped)act(i,clamped,active.offset??0);
      else if(intent)reject(i);else place(i);
    },opts);
    b.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)stopDrag();},opts);
    b.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)stopDrag();},opts);
    b.addEventListener('keydown',e=>{const d=v?({ArrowDown:1,ArrowUp:-1})[e.key]:({ArrowRight:1,ArrowLeft:-1})[e.key];if(d&&!model.won){e.preventDefault();choose(i);act(i,d);}},opts);
    return b;
  });
  const nav=el('div','pk-stepbar',root);const back=el('button','',nav,'←'),forth=el('button','',nav,'→');back.type=forth.type='button';
  back.addEventListener('click',()=>act(sel,-1),opts);forth.addEventListener('click',()=>act(sel,1),opts);
  const info=el('p','pk-feedback',root);info.setAttribute('role','status');info.setAttribute('aria-live','polite');
  function stopDrag(reset=true){if(!drag)return;const {i,id,frame}=drag;drag=null;if(frame)cancelAnimationFrame(frame);const n=nodes[i];delete n.dataset.drag;if(n.hasPointerCapture?.(id))n.releasePointerCapture(id);if(reset)place(i);}
  function place(i,offset=0){const c=stage.cars[i],v=c[3],p=model.pos[i]+offset+(model.won&&i===0?3.3:0);
    nodes[i].style.setProperty('--pk-x',((v?c[1]:p)*100/(v?1:c[2]))+'%');nodes[i].style.setProperty('--pk-y',((v?p:c[0])*100/(v?c[2]:1))+'%');}
  function choose(i){sel=i;paint();}
  function paint(){nodes.forEach((n,i)=>{const c=stage.cars[i],p=model.pos[i];n.dataset.selected=String(!model.won&&sel===i);n.dataset.exiting=String(model.won&&i===0);n.setAttribute('aria-pressed',String(sel===i));n.setAttribute('aria-label','المركبة '+(words[i]||i)+' '+colors[c[4]]+'، '+(c[3]?'رأسية':'أفقية')+'، الصف '+((c[3]?p:c[0])+1)+' العمود '+((c[3]?c[1]:p)+1));place(i);});
    const v=sel>=0&&stage.cars[sel][3],range=sel>=0?model.range(sel):[0,0];
    back.textContent=v?'↑':'←';forth.textContent=v?'↓':'→';back.setAttribute('aria-label',v?'حرّك للأعلى':'حرّك لليسار');forth.setAttribute('aria-label',v?'حرّك للأسفل':'حرّك لليمين');
    back.disabled=model.won||range[0]>=0;forth.disabled=model.won||range[1]<=0;info.textContent=model.won?'خرجت المركبة من الميناء.':'الحركات: '+model.history.length;
    grid.dataset.won=String(model.won);
  }
  function effect(name,i,d=0){
    fx?.remove();if(settingsNow.reducedMotion||model.won)return;const c=stage.cars[i],v=c[3],trail=d<0?c[2]-.3:.12;
    fx=image('ui/'+name,'pk-fx',grid);fx.style.left=((v?c[1]+.46:model.pos[i]+trail)*100/6)+'%';fx.style.top=((v?model.pos[i]+trail:c[0]+.46)*100/6)+'%';
    fx.dataset.toward=v?(d<0?'south':'north'):(d<0?'east':'west');
    const own=fx;fx.addEventListener('animationend',()=>own.remove(),{once:true,signal:events.signal});
  }
  function reject(i){play('error');place(i);effect('contact_spark',i);info.textContent='لا يمكن التحريك في هذا الاتجاه.';}
  function finishWin(){clearTimeout(winTimer);winTimer=null;const saved=winSnapshot;winSnapshot=null;if(!dead&&model.won&&saved)onWin(saved);}
  function act(i,d,dragOffset=0){
    if(dead||model.won||i<0)return;
    if(!model.slide(i,d)){reject(i);return;}
    const duration=Math.round(142+28*Math.min(3,Math.abs(d-dragOffset)));nodes[i].style.setProperty('--pk-ms',duration+'ms');
    const snap=model.save();onChange(snap);paint();
    if(model.won){commitWin?.(snap);winSnapshot=snap;if(settingsNow.reducedMotion)finishWin();else winTimer=setTimeout(finishWin,460);}
    else{play('move');effect('tire_dust',i,d);}
  }
  function setSettings(s){settingsNow=s;root.dataset.theme=s.theme||'light';root.dataset.reduced=String(!!s.reducedMotion);if(s.reducedMotion){fx?.remove();if(winSnapshot)finishWin();}}
  window.addEventListener('resize',()=>stopDrag(),opts);
  function destroy(){if(dead)return;dead=true;clearTimeout(winTimer);winSnapshot=null;stopDrag();events.abort();root.remove();signal?.removeEventListener('abort',destroy);}
  setSettings(settings);paint();signal?.addEventListener('abort',destroy,{once:true});
  // Clue from the current yard: a first tap marks the vehicle that starts a shortest
  // exit from here and names its row and column; a second tap on the same yard adds
  // the direction only. Never the distance, never later moves.
  let clue=null,clueTimer=0;
  function flash(j){
    clearTimeout(clueTimer);nodes.forEach(n=>delete n.dataset.hinted);nodes[j].dataset.hinted='true';
    clueTimer=setTimeout(()=>{if(!dead)delete nodes[j].dataset.hinted;},settingsNow.reducedMotion?2600:1800);
  }
  function nextMove(){
    const probe=new Harbor(stage),queue=[[model.pos.slice(),null]],seen=new Set([model.pos.join(',')]);
    for(let head=0;head<queue.length;head++){
      const [pos,first]=queue[head];probe.pos=pos;
      for(let i=0;i<pos.length;i++){const [lo,hi]=probe.range(i);for(let d=lo;d<=hi;d++){if(!d)continue;
        const move=first??[i,d];
        if(i===0&&pos[i]+d+stage.cars[i][2]>stage.boardSize)return move;
        const next=pos.slice();next[i]+=d;const key=next.join(',');if(!seen.has(key)){seen.add(key);queue.push([next,move]);}
      }}
    }return null;
  }
  function hint(){
    if(model.won)return 'خرجت المركبة الحمراء من الميناء.';
    const key=model.pos.join(','),move=nextMove();
    if(!move)return 'لا يوجد مسار خروج من هذا الوضع. جرّب التراجع.';
    const [j,delta]=move,car=stage.cars[j],p=model.pos[j],fmt=n=>(n+1).toLocaleString('ar',{numberingSystem:'arab'});
    const row=car[3]?p:car[0],col=car[3]?car[1]:p,name='المركبة '+colors[car[4]]+' في الصف '+fmt(row)+' من الأعلى، العمود '+fmt(col)+' من اليسار';
    flash(j);
    if(clue?.key===key&&clue.car===j){const dir=car[3]?(delta<0?'للأعلى':'للأسفل'):(delta<0?'لليسار':'لليمين');return 'حرّك '+name+' '+dir+'.';}
    clue={key,car:j};
    return 'ابدأ بـ'+name+'. اضغط التلميح مرة ثانية لمعرفة الاتجاه.';
  }
  return {destroy,setSettings,...(r07?{hint}:{}),undo(){clearTimeout(winTimer);winSnapshot=null;stopDrag();if(model.undo()){onChange(model.save());paint();}},reset(){clearTimeout(winTimer);winSnapshot=null;stopDrag();model.reset();sel=-1;onChange(model.save());paint();}};
}