
import {ORDER,stageOf,RECT} from './stages.mjs';

function makeChoices(doc,send,listen){const group=doc.createElement('div');group.className='expert-choices';group.setAttribute('role','group');group.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=doc.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;listen(b,'click',()=>send({type:'challenge',mode:id}));group.append(b)}return group}
function paintChoices(group,state){group.hidden=!!state.started||!!state.won;for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===(state.mode??'classic')))}

export function createView({window,document,scope,signal,send,assetBase,assetURL,loadAsset}) {
// FINAL100: a new stage draws its own scene (R06 background, R05/R04 surface, its rocks, its goal + R08 goal badge) and keeps
// the original boat and the orange/violet patrols; R08 A/B labels ride on each patrol and each patrol's route cells are tinted,
// all from the live engine state. Stage art is requested only while that stage is on screen.
const load=p=>loadAsset?loadAsset(p):Promise.resolve(assetURL?assetURL(p):assetBase+p);
let ART=null,MINE=null,STAGE=null;const late=(p,apply)=>{const m=MINE;load(p).then(u=>{if(m===MINE)apply(u)},()=>{})};
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function mount(root,l,s,act){let t=s.path.length-1,p=s.path.at(-1);root.innerHTML=`<div class="routeinfo">خطوات الرحلة: ${t} / ${l.budget}<br><small>${ART?'المرحلة '+ar(ORDER.indexOf(MINE)+1)+(STAGE.titleAr?' · '+STAGE.titleAr:'')+' — ':''}المس مربعاً مجاوراً أو السفينة للانتظار. الأفاعي تتحرك بعد كل خطوة.</small></div><div class="sea">${Array.from({length:l.rows*l.cols},(_,n)=>{return `<button data-cell="${n}" aria-label="صف ${Math.floor(n/l.cols)+1} عمود ${n%l.cols+1}" class="cell ${s.path.includes(n)?'visited':''}"><img alt="" style="display:none"></button>`}).join('')}</div><div class="next"></div><button data-undo>تراجع خطوة</button>`;if(ART)sceneLayer(root,l);root.querySelectorAll('[data-cell]').forEach(b=>b.addEventListener('click',()=>act({type:'move',cell:+b.dataset.cell}),{signal}));root.querySelector('[data-undo]').addEventListener('click',()=>act({type:'undo'}),{signal});}
  function sceneLayer(root,l){
    const sea=root.querySelector('.sea'),scene=document.createElement('div'),surface=document.createElement('img');
    scene.className='route-scene';late(ART.dir+'background.webp',u=>{scene.style.backgroundImage=`url("${u}")`});
    surface.className='route-surface';surface.alt='';surface.draggable=false;late(ART.dir+'surface.webp',u=>{surface.src=u});
    for(const e of [surface,sea]){e.style.left=RECT[0]*100+'%';e.style.top=RECT[1]*100+'%';e.style.width=RECT[2]*100+'%';e.style.height=RECT[3]*100+'%'}
    sea.classList.add('f100');sea.style.setProperty('--fit',Math.round(ART.fit*100)+'%');sea.replaceWith(scene);scene.append(surface,sea);
    // fixed layers per cell: rock art, goal art + badge, route tint of each patrol; live layers stay the original <img>
    sea.querySelectorAll('[data-cell]').forEach(b=>{const n=+b.dataset.cell;
      if(l.rocks.includes(n)){const r=document.createElement('img');r.className='rockart';r.alt='';late(ART.props?.[n]??(ART.sprites?ART.sprites[l.rocks.indexOf(n)%ART.sprites.length]:ART.dir+(l.rocks.indexOf(n)%2?'obstacle_b':'obstacle_a')+'.webp'),u=>{r.src=u});b.prepend(r)}
      if(n===l.goal){const g=document.createElement('img'),k=document.createElement('img');g.className='goalart';k.className='goalmark';g.alt=k.alt='';late(ART.dir+'goal.webp',u=>{g.src=u});late('assets/f100/markers/goal_target.webp',u=>{k.src=u});b.prepend(g);b.append(k)}
      if(l.patrols[0].includes(n))b.classList.add('route-a');if(l.patrols[1].includes(n))b.classList.add('route-b');
      for(const [i,tag] of [[0,'A'],[1,'B']]){const m=document.createElement('img');m.className='patrol-tag tag-'+tag;m.alt='';m.hidden=true;late('assets/f100/markers/patrol_'+tag+'.webp',u=>{m.src=u});b.append(m)}});
  }
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};let refs;
function draw(root,l,s,act){if(!refs){mount(root,l,s,act);refs={info:root.querySelector('.routeinfo').firstChild,next:root.querySelector('.next'),cells:[...root.querySelectorAll('[data-cell]')].map(b=>{let im=b.querySelector('img:not(.rockart):not(.goalart):not(.goalmark):not(.patrol-tag)');if(!im){im=b.ownerDocument.createElement('img');im.alt='';b.append(im)}return {b,im,tags:[...b.querySelectorAll('.patrol-tag')]}})}}const classic=s.mode!=='expert';const sea=root.querySelector('.sea');
const t=s.path.length-1,p=s.path.at(-1);prop(refs.info,'nodeValue',`خطوات الرحلة: ${t} / ${l.budget}`);refs.cells.forEach(({b,im,tags},n)=>{if(ART){tags[0].hidden=l.patrols[0][t%l.patrols[0].length]!==n;tags[1].hidden=l.patrols[1][t%l.patrols[1].length]!==n}let f=n===p?'boat':n===l.goal?'port':l.rocks.includes(n)?'rock':l.patrols[0][t%l.patrols[0].length]===n?'orange':l.patrols[1][t%l.patrols[1].length]===n?'violet':null;b.classList.toggle('visited',s.path.includes(n));if(n===p)b.style.outline='2px solid #34796a';else b.style.removeProperty('outline');if(f==='rock'||f==='port')f=null;
if(f){const named=f;const src=assetBase+'assets/f100/shared/'+named+'.webp';if(im.getAttribute('src')!==src)im.src=src}if(!f&&im.getAttribute('src'))im.removeAttribute('src');prop(im.style,'display',f?'':'none')});const a=l.patrols[0][(t+1)%l.patrols[0].length],b=l.patrols[1][(t+1)%l.patrols[1].length];const C=l.cols;prop(refs.next,'textContent',`الخطوة التالية: A البرتقالية صف ${Math.floor(a/C)+1}، عمود ${a%C+1} · B البنفسجية صف ${Math.floor(b/C)+1}، عمود ${b%C+1}`)}
  // Render from the last committed state, using only sprite positions that were
  // actually visible. A rejected command never moves a sprite.
  const actors=new Set(['boat.webp','orange.webp','violet.webp']);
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
  // «إعادة» restarts the stage on screen only; other stages keep their progress.
  for(const [type,action] of [['hint','hint'],['reset','resetStage']])scope.listen(document.getElementById(type),'click',()=>send({type:action}));
  return {
    setState(raw,action,error){
      const id=model.active(raw);if(id!==MINE){MINE=id;STAGE=stageOf(id);ART=STAGE.art;stopMotion();refs=null;lastState=null;board.replaceChildren();board.classList.toggle('f100',!!ART)}
      const level=STAGE.level;
      const state=model.snapshot(raw);
      const won=model.won(raw);
      const accepted=lastState&&lastState.mode===state.mode&&
        (action.type==='move'||action.type==='undo')&&
        lastState.path.length!==state.path.length;
      const before=accepted&&allowMotion()?actorsOnBoard():null;
      if(before||!lastState||action.type==='reset'||action.type==='challenge'||!allowMotion())stopMotion();
      paintChoices(choices,{...state,won});choices.hidden=choices.hidden||!level.expert;draw(board,state.mode==='expert'?{...level,...level.expert}:level,state,send);
      if(before)playDelta(before,action.type==='move'&&lastState.path.at(-1)===state.path.at(-1));
      lastState=state;
      const kind=won?'success':error||state.status==='error'&&action.type!=='hint'?'error':action.type==='hint'?'hint':'interact';
      message.textContent=won?'أحسنت! نجحت في التحدي.':error||(kind==='hint'?model.hint(raw):kind==='error'?'راجع ترتيب المحاولة.':'');
      message.dataset.state=message.dataset.phase=kind;
    },
    dispose(){stopMotion();for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();choices.remove();}
  };
}
