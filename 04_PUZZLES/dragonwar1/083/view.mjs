
import level from './definition.mjs';

function makeChoices(doc,send,listen){const group=doc.createElement('div');group.className='expert-choices';group.setAttribute('role','group');group.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=doc.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;listen(b,'click',()=>send({type:'challenge',mode:id}));group.append(b)}return group}
function paintChoices(group,state){group.hidden=!!state.started||!!state.won;for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===(state.mode??'classic')))}

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,l,s,act){let t=s.path.length-1,p=s.path.at(-1);root.innerHTML=`<div class="routeinfo">خطوات الرحلة: ${t} / ${l.budget}<br><small>المس مربعاً مجاوراً أو السفينة للانتظار. الأفاعي تتحرك بعد كل خطوة.</small></div><div class="sea">${Array.from({length:l.rows*l.cols},(_,n)=>{let img=n===p?'ship.png':n===l.goal?'harbor.png':l.rocks.includes(n)?'sea_rock.png':l.patrols[0][t%l.patrols[0].length]===n?'serpent_green.png':l.patrols[1][t%l.patrols[1].length]===n?'serpent_purple.png':null;return `<button data-cell="${n}" aria-label="صف ${Math.floor(n/l.cols)+1} عمود ${n%l.cols+1}" class="cell ${s.path.includes(n)?'visited':''}">${img?`<img src="${assetBase}assets/${img}" alt="">`:''}</button>`}).join('')}</div><div class="next">الخطوة التالية: الخضراء صف ${Math.floor(l.patrols[0][(t+1)%l.patrols[0].length]/7)+1}، عمود ${l.patrols[0][(t+1)%l.patrols[0].length]%7+1} · البنفسجية صف ${Math.floor(l.patrols[1][(t+1)%l.patrols[1].length]/7)+1}، عمود ${l.patrols[1][(t+1)%l.patrols[1].length]%7+1}</div><button data-undo>تراجع خطوة</button>`;root.querySelectorAll('[data-cell]').forEach(b=>b.addEventListener('click',()=>act({type:'move',cell:+b.dataset.cell}),{signal}));root.querySelector('[data-undo]').addEventListener('click',()=>act({type:'undo'}),{signal});}
  const terrain=[{"asset":"coral_arch","cell":7,"w":2,"h":2},{"asset":"shipwreck","cell":42,"w":2,"h":2},{"asset":"coral","cell":0,"w":1,"h":1},{"asset":"reef","cell":1,"w":1,"h":1},{"asset":"pillar","cell":2,"w":1,"h":1},{"asset":"pillar","cell":9,"w":1,"h":1},{"asset":"coral_arch","cell":21,"w":1,"h":1},{"asset":"shipwreck","cell":22,"w":1,"h":1},{"asset":"coral","cell":23,"w":1,"h":1},{"asset":"reef","cell":24,"w":1,"h":1},{"asset":"pillar","cell":28,"w":1,"h":1},{"asset":"coral_arch","cell":29,"w":1,"h":1},{"asset":"shipwreck","cell":30,"w":1,"h":1},{"asset":"coral","cell":31,"w":1,"h":1},{"asset":"reef","cell":33,"w":1,"h":1},{"asset":"pillar","cell":34,"w":1,"h":1},{"asset":"coral_arch","cell":41,"w":1,"h":1},{"asset":"shipwreck","cell":44,"w":1,"h":1},{"asset":"coral","cell":48,"w":1,"h":1},{"asset":"reef","cell":51,"w":1,"h":1},{"asset":"pillar","cell":52,"w":1,"h":1},{"asset":"coral_arch","cell":53,"w":1,"h":1},{"asset":"shipwreck","cell":55,"w":1,"h":1}];
  const art=name=>assetBase+'assets/w02-r03/'+name+'.webp';
  function terrainLayer(root){
    const sea=root.querySelector('.sea'),layer=document.createElement('div');
    sea.style.position='relative';
    layer.setAttribute('aria-hidden','true');layer.dataset.w02Terrain='03';
    layer.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;display:block;overflow:hidden;contain:strict;pointer-events:none;z-index:2;';
    for(const {asset,cell,w,h} of terrain){
      const img=document.createElement('img');img.alt='';img.src=art(asset);
      const col=cell%7,row=Math.floor(cell/7);
      const pos=(i,n)=>`calc(${i/n*100}% + ${i/n}px)`;
      const size=(span,n)=>`calc(${span/n*100}% + ${span/n-1}px)`;
      img.dataset.anchor=String(cell);img.dataset.span=`${w},${h}`;
      img.style.cssText=`position:absolute;left:${pos(col,7)};top:${pos(row,8)};width:${size(w,7)};height:${size(h,8)};max-width:none;max-height:none;display:block;object-fit:contain;pointer-events:none;`;
      layer.append(img);
    }
    sea.append(layer);return layer;
  }
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};let refs;
function draw(root,l,s,act){if(!refs){mount(root,l,s,act);refs={info:root.querySelector('.routeinfo').firstChild,next:root.querySelector('.next'),cells:[...root.querySelectorAll('[data-cell]')].map(b=>{let im=b.querySelector('img');if(!im){im=b.ownerDocument.createElement('img');im.alt='';b.append(im)}return {b,im}})}}const classic=s.mode!=='expert';const sea=root.querySelector('.sea');
if(classic&&!refs.terrain)refs.terrain=terrainLayer(root);
if(!classic&&refs.terrain){refs.terrain.remove();refs.terrain=null;sea.style.removeProperty('position')}
const t=s.path.length-1,p=s.path.at(-1);prop(refs.info,'nodeValue',`خطوات الرحلة: ${t} / ${l.budget}`);refs.cells.forEach(({b,im},n)=>{let f=n===p?'ship.png':n===l.goal?'harbor.png':l.rocks.includes(n)?'sea_rock.png':l.patrols[0][t%l.patrols[0].length]===n?'serpent_green.png':l.patrols[1][t%l.patrols[1].length]===n?'serpent_purple.png':null;b.classList.toggle('visited',s.path.includes(n));if(classic&&n===p)b.style.outline='2px solid #34796a';else b.style.removeProperty('outline');if(classic&&f==='sea_rock.png')f=null;
if(f){const named=({'ship.png':'boat','harbor.png':'port','serpent_green.png':'orange','serpent_purple.png':'violet'})[f];const src=classic&&named?art(named):assetBase+'assets/'+f;if(im.getAttribute('src')!==src)im.src=src}if(!f&&im.getAttribute('src')?.includes('/w02-r03/'))im.removeAttribute('src');prop(im.style,'display',f?'':'none')});const a=l.patrols[0][(t+1)%l.patrols[0].length],b=l.patrols[1][(t+1)%l.patrols[1].length];prop(refs.next,'textContent',`الخطوة التالية: ${classic?'البرتقالية':'الخضراء'} صف ${Math.floor(a/7)+1}، عمود ${a%7+1} · البنفسجية صف ${Math.floor(b/7)+1}، عمود ${b%7+1}`)}
  // Render from the last committed state, using only sprite positions that were
  // actually visible. A rejected command never moves a sprite.
  const actors=new Set(['boat.webp','orange.webp','violet.webp','ship.png','serpent_green.png','serpent_purple.png']);
  const doc=document.getElementById('board').ownerDocument,win=doc.defaultView;
  const preference=win.matchMedia('(prefers-reduced-motion: reduce)');
  const effects=new Set();
  const stopMotion=()=>{for(const effect of effects)effect.cancel();effects.clear()};
  const allowMotion=()=>!doc.hidden&&!preference.matches&&doc.documentElement.dataset.motion!=='reduce';
  function actorsOnBoard(){
    const visible=new Map();
    const origin=refs?.cells[0]?.b.parentElement.getBoundingClientRect();
    for(const {im} of refs?.cells??[]){
      const src=im.getAttribute('src')?.split('/').at(-1);
      if(!actors.has(src)||im.style.display==='none')continue;
      const rect=im.getBoundingClientRect();
      if(rect.width>0&&rect.height>0)visible.set(src,{im,rect:{left:rect.left-origin.left,top:rect.top-origin.top,width:rect.width,height:rect.height}});
    }
    return visible;
  }
  function playDelta(before,waiting){
    for(const [sprite,{im,rect}] of actorsOnBoard()){
      const old=before.get(sprite)?.rect;
      const sx=rect.width/im.offsetWidth,sy=rect.height/im.offsetHeight;
      if(!old||!sx||!sy||typeof im.animate!=='function')continue;
      const x=(old.left-rect.left)/sx,y=(old.top-rect.top)/sy;
      if(Math.abs(x)+Math.abs(y)<1&&!waiting)continue;
      const effect=im.animate([
        {transform:`translate(${x}px,${y}px)`},
        ...(Math.abs(x)+Math.abs(y)<1?[{transform:'translateY(-2px)',offset:.45}]:[]),
        {transform:'translate(0,0)'}
      ],{duration:waiting&&sprite.includes('boat')?170:215,easing:'cubic-bezier(.2,.72,.32,1)'});
      effects.add(effect);
      effect.finished.then(()=>effects.delete(effect)).catch(()=>{});
    }
  }
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stopMotion()});
  scope.listen(win,'resize',stopMotion);
  scope.listen(preference,'change',stopMotion);
  let lastState=null;
  const model=window.Engine;
  const board=document.getElementById('board');
  const message=document.getElementById('msg');
  const choices=makeChoices(document,send,(...a)=>scope.listen(...a));board.before(choices);
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const won=model.won(raw);
      const accepted=lastState&&lastState.mode===state.mode&&
        (action.type==='move'||action.type==='undo')&&
        lastState.path.length!==state.path.length;
      const before=accepted&&allowMotion()?actorsOnBoard():null;
      if(before||!lastState||action.type==='reset'||action.type==='challenge'||!allowMotion())stopMotion();
      paintChoices(choices,{...state,won});draw(board,state.mode==='expert'?{...level,...level.expert}:level,state,send);
      if(before)playDelta(before,action.type==='move'&&lastState.path.at(-1)===state.path.at(-1));
      lastState=state;
      const kind=won?'success':error||state.status==='error'&&action.type!=='hint'?'error':action.type==='hint'?'hint':'interact';
      message.textContent=won?'أحسنت! نجحت في التحدي.':error||(kind==='hint'?model.hint(raw):kind==='error'?'راجع ترتيب المحاولة.':'');
      message.dataset.state=message.dataset.phase=kind;
    },
    dispose(){stopMotion();for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();choices.remove();}
  };
}
