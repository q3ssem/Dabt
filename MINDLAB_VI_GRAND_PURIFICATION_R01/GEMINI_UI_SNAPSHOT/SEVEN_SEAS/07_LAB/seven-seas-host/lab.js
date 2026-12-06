import {Registry} from '../../../02_CORE/registry.js';
import {Host} from '../../../02_CORE/host.js';
import {Scope} from '../../../02_CORE/scope.js';
import {SaveStore} from '../../../02_CORE/save.js';
import {Progress} from '../../../02_CORE/progress.js';
import {AudioService} from '../../../02_CORE/audio.js';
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
let session, generation=0;
const make=(tag,className,txt)=>{
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(txt!==undefined)node.textContent=txt;
  return node;
};
const buttons=new Map();
// MINDLAB VI PURIFICATION (ISS-008): no accordions. Seven sea cards; each sea opens its own page of
// station cards with a visible way back. Station buttons keep data-station and the same open() path.
const seaGrid=make('div','sea-grid');seaGrid.setAttribute('role','list');
const seaPages=[];
for (const [i,name] of seas.entries()){
  const list=stations.filter(s=>s.sea===i);
  const card=make('button','sea-card');card.type='button';card.dataset.sea=String(i);
  card.append(make('b','','بحر '+name),make('small','',String(list.length).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])+' محطات'));
  const pageEl=make('section','sea-page');pageEl.hidden=true;pageEl.dataset.sea=String(i);
  const backToSeas=make('button','sea-back','‹ البحار السبعة');backToSeas.type='button';
  pageEl.append(backToSeas,make('h2','sea-title','بحر '+name));
  const grid=make('div','station-grid');
  for(const station of list){
    const button=make('button','station-card',station.title);
    button.type='button';
    button.dataset.station=station.legacyId;
    page.listen(button,'click',()=>void open(station));
    grid.append(button);
    buttons.set(station.id,button);
  }
  pageEl.append(grid);seaPages.push(pageEl);
  page.listen(card,'click',()=>{seaGrid.hidden=true;for(const x of seaPages)x.hidden=x!==pageEl;pageEl.querySelector('button')?.focus()});
  page.listen(backToSeas,'click',()=>{pageEl.hidden=true;seaGrid.hidden=false;card.focus()});
  seaGrid.append(card);
}
catalog.append(seaGrid,...seaPages);

function clear(){
  generation++;
  const closing=session;
  session=undefined;
  try{host.close();}finally{closing?.dispose();runtime.replaceChildren();}
}
function close(){
  clear();
  runtime.hidden=true;
  catalog.hidden=false;
  back.hidden=true;
  status.textContent='';
  const wins=new Set(progress.list());
  for(const station of stations){
    buttons.get(station.id).textContent=station.title+(wins.has(station.id)?' · حُفظ الأثر':'');
  }
}
page.listen(back,'click',close);
page.listen(sound,'click',()=>{
  audio.setMuted(!audio.muted);
  sound.setAttribute('aria-pressed',String(!audio.muted));
  sound.textContent=audio.muted?'الصوت مغلق':'الصوت مفعّل';
});
page.listen(window,'pagehide',event=>{if(!event.persisted){try{clear();}finally{page.dispose();}}});

const isolatedStyles=`
:host{display:block;position:relative;color:#2a3027;font-family:system-ui,Tahoma,sans-serif}
#app{position:relative;z-index:1;box-sizing:border-box;background:#f6ecda;margin-inline:.42rem;padding:.45rem;border-radius:.65rem;min-height:0}
#app .sea-edge{display:none}
.edges{position:absolute;inset:0;background-position:center;background-size:cover;border-radius:.65rem}
.lab-heading{font-size:1.3rem;margin:.1rem 0 .4rem}
.lab-leader{display:flex;gap:.45rem;align-items:center;line-height:1.48;margin:.1rem 0 .45rem;font-size:.91rem}
.lab-leader img{width:43px;height:43px;border-radius:50%;object-fit:cover}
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
  clear();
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
  app.append(make('h1','lab-heading',station.title),target);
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
    const restored=host.status().restore;
    update();
    if(restored==='invalid'||restored==='unavailable-or-corrupt')status.textContent='تعذر استعادة سجل المحطة؛ عُرضت بدايتها.';
  }catch(error){
    if(ticket!==generation)return;
    status.textContent=error instanceof Error?error.message:'تعذر تشغيل المحطة.';
  }
}
