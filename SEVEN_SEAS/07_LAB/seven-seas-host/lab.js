import {createSurfaceMotion} from '../../../03_APPLICATION/ui/efficiency.js';
import {installChoiceControls} from '../../../03_APPLICATION/ui/choice-controls.js';
import {iconNode} from '../../../03_APPLICATION/ui/icons.js';
import {Registry} from '../../../02_CORE/registry.js';
import {Host} from '../../../02_CORE/host.js';
import {Scope} from '../../../02_CORE/scope.js';
import {SaveStore} from '../../../02_CORE/save.js';
import {Progress} from '../../../02_CORE/progress.js';
import {AudioService} from '../../../02_CORE/audio.js';
import {bindWorldSound} from '../../../03_APPLICATION/world-sound.js';
import {stations,seas,loadStation,portrait} from './stations.js';

// Under the lab namespace, opening an existing prototype save cannot replace it.
const namespace='mindlab6:lab:seven-seas:r03:';
const storage={
  getItem:key=>localStorage.getItem(namespace+key),
  setItem:(key,value)=>localStorage.setItem(namespace+key,value),
};
const registry=new Registry();
const loaders=new Map();
for(const station of stations){
  const load=()=>loaders.get(station.id)??remember(station);
  registry.register(station,async()=>(await load()).module);
}
function remember(station){
  const pending=loadStation(station).catch(error=>{
    loaders.delete(station.id);
    throw error;
  });
  loaders.set(station.id,pending);
  return pending;
}
const page=new Scope();
const progress=new Progress(storage);
const audio=new AudioService();
const host=new Host(registry,{audio,progress,save:new SaveStore(storage)});
audio.bindVisibility(document,page);
const catalog=document.querySelector('#catalog');
const runtime=document.querySelector('#runtime');
const back=document.querySelector('#back');
const sound=document.querySelector('#sound');
const status=document.querySelector('#host-status');
let session, generation=0,lastButton=null,catalogTop=0;
const motion=createSurfaceMotion({reduced:()=>document.documentElement.dataset.motion==='reduce'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches});
page.add(()=>motion.cancel());page.listen(document,'visibilitychange',()=>{if(document.hidden)motion.cancel()});
const make=(tag,className,txt)=>{
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(txt!==undefined)node.textContent=txt;
  return node;
};
const buttons=new Map();
for (const [i,name] of seas.entries()){
  const group=make('details');
  const summary=make('summary');const seaIcons=['sea-coral','sea-mist','sea-sand','sea-ice','sea-storm','sea-shadow','sea-final'];const arrow=iconNode(document,'chevron-left');arrow.classList.add('cr-sea-arrow');summary.append(iconNode(document,seaIcons[i]),make('span','',name.startsWith('البحر')?name:'بحر '+name),arrow);group.append(summary);
  group.open=i===0;
  const grid=make('div','cr-sea-stations');group.append(grid);
  for(const station of stations.filter(s=>s.sea===i)){
    const button=make('button','',station.title);
    button.type='button';
    button.dataset.station=station.legacyId;
    page.listen(button,'click',()=>void open(station));
    grid.append(button);
    buttons.set(station.id,button);
  }
  catalog.append(group);
}

function clear(){
  generation++;motion.cancel();
  const closing=session;
  session=undefined;
  try{host.close();}finally{try{closing?.dispose()}finally{runtime.replaceChildren()}}
}
function close({restore=true}={}){
  clear();
  runtime.hidden=true;
  catalog.hidden=false;
  back.hidden=true;
  status.textContent='';
  refreshProgress();
  if(restore){window.scrollTo(0,catalogTop);lastButton?.focus({preventScroll:true});motion.enter(catalog);}
}
function refreshProgress(){
  const wins=new Set(progress.list());
  for(const station of stations){
    const button=buttons.get(station.id),done=wins.has(station.id);
    button.replaceChildren(iconNode(document,['sea-coral','sea-mist','sea-sand','sea-ice','sea-storm','sea-shadow','sea-final'][station.sea]),make('strong','',station.title));
    if(done)button.append(make('small','cr-sea-complete','حُفظ الأثر'));
  }
}
refreshProgress();
page.listen(back,'click',()=>close());
const soundBinding=bindWorldSound({storage,key:'sound',audio,onChange:muted=>{sound.setAttribute('aria-pressed',String(!muted));sound.textContent=muted?'الصوت مغلق':'الصوت مفعّل'},onError:()=>{status.textContent='تعذر حفظ تفضيل الصوت.'}});
page.listen(sound,'click',()=>soundBinding.toggle());
page.listen(window,'pagehide',event=>{try{close({restore:false})}catch(error){console.error('sea cleanup failed',error)}finally{if(!event.persisted)page.dispose()}});

const isolatedStyles=`
:host{display:block;position:relative;color:#2a3027;font-family:system-ui,Tahoma,sans-serif}
#app{position:relative;z-index:1;box-sizing:border-box;background:#f6ecda;margin-inline:.42rem;padding:.45rem;border-radius:.65rem;min-height:0}
#app .sea-edge{display:none}
.edges{position:absolute;inset:0;background-position:center;background-size:cover;border-radius:.65rem}
.lab-heading{font-size:1.3rem;margin:.1rem 0 .4rem}
.lab-leader{display:flex;gap:.45rem;align-items:center;line-height:1.48;margin:.1rem 0 .45rem;font-size:.91rem}
.lab-leader img{width:43px;height:43px;border-radius:50%;object-fit:cover}
.lab-heading{display:flex;align-items:center;gap:.6rem}
button:not(:disabled){transition:scale 140ms cubic-bezier(.22,1,.36,1);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button:not(:disabled):active{scale:.95}
button:focus-visible{outline:3px solid #C59B38;outline-offset:2px}
@media (prefers-reduced-motion:reduce){button{transition:none!important}button:active{scale:none!important}}
.g5-station-sprite{inline-size:72px;block-size:72px;object-fit:contain;flex:none;filter:drop-shadow(0 2px 3px rgba(38,30,22,.18))}
.integrated-board{background:#f3e7d2;color:#282b25;max-inline-size:100%;box-sizing:border-box}
.integrated-tools{display:flex;gap:.32rem;flex-wrap:wrap;margin-block:.35rem}
button{min-height:44px;min-width:44px;font:inherit}
.integrated-tools button{background:#fffaf0;border:1px solid #b7a68b;border-radius:.4rem;color:#27372e;padding:.25rem .62rem}
.integrated-feedback,.integrated-success{line-height:1.45;margin:.3rem 0}
.integrated-feedback.error{color:#852c1b}
.integrated-feedback:empty{display:none}
.integrated-success{background:#e0eadf;border-inline-start:3px solid #3a6753;padding:.4rem}
[hidden]{display:none!important}
`;

async function open(station){
  catalogTop=window.scrollY;lastButton=buttons.get(station.id);clear();
  const ticket=generation;
  const scope=new Scope();
  session=scope;
  runtime.hidden=false;
  catalog.hidden=true;
  back.hidden=false;
  status.textContent='تحميل المحطة…';
  const surface=make('div');
  runtime.append(surface);
  const shadow=surface.attachShadow({mode:'open'});
  const stylesheet=make('link');
  stylesheet.rel='stylesheet';
  stylesheet.href=station.style;
  const style=make('style','',isolatedStyles);
  const edge=make('div','edges');
  edge.style.backgroundImage=`url("${station.edge}")`;
  edge.setAttribute('aria-hidden','true');
  const app=make('main');
  app.id='app';
  const target=make('div');
  const heading=make('h1','lab-heading',station.title);
  {const sprite=make('img','g5-station-sprite');sprite.src=station.sprite;sprite.alt='';sprite.width=72;sprite.height=72;sprite.decoding='async';sprite.draggable=false;heading.prepend(sprite)}
  app.append(heading,target);
  shadow.append(stylesheet,style,edge,app);
  try{
    const loaded=await (loaders.get(station.id)??remember(station));
    if(ticket!==generation)return;
    const {story,bridge}=loaded;
    if(story){
      const leader=make('p','lab-leader');
      const image=make('img');
      image.src=portrait(story.leader);
      image.alt=story.leader;
      leader.append(image,make('span','',`${story.leader} · ${story.intro}`));
      app.insertBefore(leader,target);
      if(story.instructions)app.insertBefore(make('p','instructions',story.instructions),target);
    }
    let resultNote;
    if(story?.controls){
      const tools=make('div','integrated-tools');
      for(const [key,label] of Object.entries({hint:'تلميح',undo:'تراجع',reset:'إعادة'})){
        const b=make('button','',label);
        b.type='button';
        b.dataset[key]='';
        tools.append(b);
      }
      resultNote=make('p','success integrated-success',story.outcome);
      resultNote.hidden=true;
      app.append(tools,resultNote);
    }
    function update(result){
      const info=host.status();
      const won=progress.list().includes(station.id);
      if(resultNote)resultNote.hidden=!(host.snapshot()?.won===true);
      const confirmation=info.save==='failed'?'تعذر حفظ المحاولة.':info.save==='completion-marker-retained'?'حُفظ الأثر، وستُسوّى علامة الإكمال عند الاستعادة.':'';
      status.textContent=[result?.hint || result?.error || '', confirmation, won?'حُفظ أثر المحطة.':''].filter(Boolean).join(' ');
    }
    function send(action){
      if(ticket!==generation)return;
      try{update(host.dispatch(action));}catch{status.textContent='تعذر إكمال الحركة أو حفظها. حاول مجددًا.';}
    }
    const attach={
      B01:['b01:action',event=>send(event.detail)],
      B05:['b05-action',event=>{if(event.detail?.id===station.id)send(event.detail.action);} ],
    }[station.batch]??['sea-action',event=>send(event.detail)];
    if(bridge){
      scope.add(bridge(app,{dispatch:action=>{send(action);},status:()=>host.status()}));
    }else{
      scope.listen(target,...attach);
    }
    const opened=await host.open(station.id,target);
    if(!opened||ticket!==generation)return;
    scope.add(installChoiceControls(shadow));motion.enter(surface);
    const restored=host.status().restore;
    update();
    if(restored==='invalid'||restored==='unavailable-or-corrupt')status.textContent='تعذر استعادة سجل المحطة؛ عُرضت بدايتها. لا يُستبدل السجل السابق دون حفظ نسخة مطابقة منه أولًا.';
  }catch(error){
    if(ticket!==generation)return;
    console.error('sea station open failed',error);try{clear()}catch(cleanup){console.error('sea cleanup failed',cleanup)}status.textContent='تعذر تشغيل المحطة. ارجع إلى المحطات وأعد المحاولة.';
  }
}
