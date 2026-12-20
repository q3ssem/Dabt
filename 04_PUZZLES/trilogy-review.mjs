// The workshop's two new banks are visible only in the explicit trilogy review.
// No public catalog or experience lane is modified. No game package is imported
// by the library. Its cards read the isolated SaveStore envelopes without writing.
const banks=Object.freeze([
 Object.freeze({id:'pz_tidecaravan',number:'089',title:'قوافل المدّ',bank:'CARAVAN_R01',bankField:'bankId',solvedField:'won',sourceGroup:'caravan-review'}),
 Object.freeze({id:'pz_springgarden',number:'090',title:'حدائق الينابيع',bank:'GARDEN_R01',bankField:'bank',solvedField:'solved',sourceGroup:'garden-review'})
]);
const lookup=new Map(banks.map(b=>[b.id,b]));
const atlas={id:'pz_atlas',number:'088',title:'أطلس الجزر المنسية',bank:'ATLAS_R01',bankField:'bank',solvedField:'dug'};
const pickerBanks=new Map([atlas,...banks].map(b=>[b.id,b]));
// Small display-only index of the names in each signed bank, in original order.
// Never import an engine, stage definition or full-size scene to browse these ten links.
const stageTitles={
 pz_atlas:['جزيرة المنارة الصامتة','خليج الأصداف','جزيرة طاحونة الريح','أطلال الفخارين','جزيرة القرم','مرصد النجوم الغارق','هضبة البلورات','مرفأ الحوت الحجري','جزيرة الأجراس','أرخبيل التاج المفقود'],
 pz_tidecaravan:['مرفأ القصب','سوق الضفتين','معبر البازلت','بستان التين','رصيف الطاحونة','جزيرة الصفصاف','مراسي الخزافين','ممر اللوتس','جسر القرية القديم','قافلة مصب النهر'],
 pz_springgarden:['حديقة الرمان','مصاطب الياسمين','فناء زهر اللوز','مدرجات التين','حوض اللوتس','مشتل الأعشاب','حديقة الليمون','أروقة السرخس','مصاطب الزعفران','بستان الينبوع الملكي']
};
function stageId(b,index){return b.bank+'-DESIGN-'+String(index+1).padStart(2,'0');}
const pickerCSS=`
.trilogy-picker{--accent:#1d655d;--soft:#dcece5;--line:#497b6b3b;max-width:42rem;margin-inline:auto;padding:0 max(14px,env(safe-area-inset-left)) max(22px,env(safe-area-inset-bottom));color:#183f39;direction:rtl;text-align:start}
.trilogy-picker[data-game="pz_tidecaravan"]{--accent:#216965;--soft:#e1eeea}
.trilogy-picker[data-game="pz_springgarden"]{--accent:#456e46;--soft:#e1eddb}
.trilogy-picker[data-game="pz_atlas"]{--accent:#526144;--soft:#eee7cf}
.trilogy-picker .tp-heading{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:.8rem;padding:clamp(10px,3vw,18px) 2px;margin:0 0 .55rem;border-bottom:1px solid var(--line)}
.trilogy-picker .tp-heading img{width:clamp(54px,16vw,72px);height:auto;aspect-ratio:1;object-fit:contain}
.trilogy-picker .tp-heading h2,.trilogy-picker .tp-heading p{margin:0;line-height:1.5}
.trilogy-picker .tp-heading h2{font-size:clamp(1.26rem,5.2vw,1.8rem);color:var(--accent)}
.trilogy-picker .tp-summary{display:flex;align-items:baseline;justify-content:space-between;gap:.5em;flex-wrap:wrap;margin:.7em 0}
.trilogy-picker .tp-summary h3,.trilogy-picker .tp-summary p{margin:0;line-height:1.55}
.trilogy-picker .tp-summary p{font-size:.86rem}
.trilogy-picker .tp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.trilogy-picker .tp-stage{display:grid;grid-template-columns:30px minmax(0,1fr);align-content:center;align-items:center;column-gap:7px;row-gap:1px;text-align:start;min-width:0;min-height:60px;padding:7px 8px;border-radius:14px;border:1px solid var(--line);background:rgba(255,253,244,.9);color:#173e36;letter-spacing:normal}
.trilogy-picker .tp-stage img{width:30px;height:30px;grid-row:span 2;object-fit:contain}
.trilogy-picker .tp-stage small,.trilogy-picker .tp-stage strong{line-height:1.45}
.trilogy-picker .tp-stage small{color:#47604a;font-size:.74rem}
.trilogy-picker .tp-stage strong{color:inherit;font-size:.91rem;white-space:normal;overflow-wrap:anywhere}
.trilogy-picker .tp-stage[data-current]{border-color:var(--accent);background:var(--soft)}
.trilogy-picker button:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
@media(max-width:330px){.trilogy-picker .tp-grid{grid-template-columns:1fr}}
@media(min-width:680px){.trilogy-picker .tp-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
`;
// Display-only contours follow each hand-painted emblem; source art stays untouched.
const iconClip=Object.freeze({
 pz_atlas:'polygon(93.6% 50%, 91.3% 61.1%, 86.7% 71.2%, 79.4% 79.4%, 70.7% 85.9%, 60.8% 90.4%, 50% 92%, 39.2% 90.2%, 29.1% 86.2%, 20.4% 79.6%, 13.8% 70.9%, 9.3% 60.9%, 7.2% 50%, 8.7% 38.9%, 13% 28.6%, 19.8% 19.8%, 28.7% 13.1%, 38.9% 8.7%, 50% 6.6%, 61.2% 8.1%, 71.5% 12.8%, 80.9% 19.1%, 87.9% 28.1%, 92.1% 38.7%)',
 pz_tidecaravan:'polygon(92.2% 50%, 90% 60.7%, 85.5% 70.5%, 79% 79%, 70.5% 85.5%, 60.7% 90%, 50% 91.8%, 39.3% 90%, 29.1% 86.2%, 20.2% 79.8%, 13.1% 71.3%, 8.5% 61.1%, 6.6% 50%, 8.1% 38.8%, 12.4% 28.3%, 19.3% 19.3%, 28.3% 12.4%, 38.9% 8.5%, 50% 7%, 61.1% 8.5%, 71.3% 13.1%, 80.1% 19.9%, 86.5% 28.9%, 90.7% 39.1%)',
 pz_springgarden:'polygon(92.6% 50%, 90.4% 60.8%, 86.2% 70.9%, 79.3% 79.3%, 70.7% 85.9%, 60.8% 90.4%, 50% 92.2%, 39.2% 90.4%, 28.9% 86.5%, 19.9% 80.1%, 13.1% 71.3%, 8.5% 61.1%, 6.6% 50%, 8.1% 38.8%, 12.8% 28.5%, 19.6% 19.6%, 28.5% 12.8%, 38.9% 8.5%, 50% 6.6%, 61.1% 8.5%, 71.3% 13.1%, 80.4% 19.6%, 86.9% 28.7%, 91.1% 39%)'
});
function decorateIcon(img,id) {
 if(id==='pz_atlas')img.src=new URL('./review-art/atlas_catalogue_icon.webp',import.meta.url).href;
 if(iconClip[id]){img.dataset.trilogyIcon=id;img.style.clipPath=iconClip[id];img.style.background='transparent';}
}
function progress(storage,b) {
 try {
  const raw=storage?.getItem('mindlab6:'+b.id);
  if(!raw)return null;
  const env=JSON.parse(raw),s=env?.state,ids=stageTitles[b.id].map((_,i)=>stageId(b,i));
  if(env.id!==b.id||!s||(b.id!=='pz_atlas'&&s.version!==1)||s[b.bankField]!==b.bank||!s.records||typeof s.records!=='object'||Array.isArray(s.records))return null;
  const index=ids.indexOf(s.active);if(index===-1)return null;
  const done=ids.filter(id=>b.id==='pz_atlas'?Array.isArray(s.records[id]?.dug):s.records[id]?.[b.solvedField]===true);
  return {index,completed:done.length,done};
 }catch{return null}
}
export function createTrilogyReview({el,button,ar,head,storage,openRoute,library,getRegistry,audio,SaveStore,Progress,Host,syncSound,toggleSound,completionSound,showCompletion}) {
 let activeHost=null,cancelFinish=()=>{};
 function close(){cancelFinish();const last=activeHost;activeHost=null;last?.close();}
 // Preserve the approved completion panel + sound; let the final move finish first.
 // Gameplay and the save already completed in Host. Back, another stage or leaving
 // the document cancels only the trailing presentation, never the recorded win.
 function finishAfterMove(id,host,mount,show){
  cancelFinish();const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const active=host.snapshot()?.active,b=pickerBanks.get(id),delayMs={pz_atlas:600,pz_tidecaravan:800,pz_springgarden:1320}[id]??0;
  let timer=null;
  const cleanup=()=>{if(timer!==null)clearTimeout(timer);timer=null;document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',motionChanged);cancelFinish=()=>{};};
  const reveal=()=>{cleanup();const s=host.snapshot();
   if(document.hidden||!mount.isConnected||s?.active!==active)return;
   // A reset or undo on the last board must suppress a now-obsolete finish.
   if(stageTitles[id].every((_,i)=>{const r=s.records?.[stageId(b,i)];return b.id==='pz_atlas'?Array.isArray(r?.dug):r?.[b.solvedField]===true;}))show();
  };
  const visibility=()=>{if(document.hidden)cleanup();},motionChanged=()=>{if(motion.matches)reveal();};
  if(!delayMs||motion.matches||document.documentElement.dataset.motion==='reduce'){reveal();return;}
  cancelFinish=cleanup;document.addEventListener('visibilitychange',visibility);motion.addEventListener('change',motionChanged);timer=setTimeout(reveal,delayMs);
 }
 function compactBar(bar,title){
  bar.classList.add('tp-play-bar');const titleNode=el('h2','tp-play-title',title);bar.insertBefore(titleNode,bar.lastElementChild);
  const css=el('style','',`
  body.playing-puzzle #screen .tp-play-bar{display:grid;grid-template-columns:44px minmax(0,1fr) 44px;align-items:center;gap:.3rem;min-height:44px;margin:0;padding-block:0;padding-inline:0}
  body.playing-puzzle #screen .tp-play-bar>button{inline-size:44px;min-inline-size:44px;min-height:44px;height:44px;justify-content:center;font-size:0;line-height:0;gap:0;padding:0}
  body.playing-puzzle #screen .tp-play-title{margin:0;color:#164b43;font-size:clamp(1rem,4.8vw,1.45rem);line-height:1.35;text-align:center;text-wrap:balance}
  .tp-play-bar>button:focus-visible{outline:3px solid #17594e;outline-offset:-2px}
  `);bar.append(css);
 }
 function routeId(hash){const id=hash.startsWith('#puzzle/')?hash.slice(8):null;return lookup.has(id)?id:null;}
 function pickerId(hash){const prefix='#trilogy-stages/';if(!hash.startsWith(prefix))return null;const id=hash.slice(prefix.length);return pickerBanks.has(id)?id:null;}
 function emblem(b,size){const img=document.createElement('img');img.alt='';img.width=img.height=size;img.decoding='async';img.draggable=false;
  if(b.id!=='pz_atlas')img.src=new URL('./dragonwar1/'+b.number+'/assets/shared/catalogue_icon.webp',import.meta.url).href;decorateIcon(img,b.id);return img;}
 function showPicker(id){if(pickerBanks.has(id))openRoute(id,{picker:true});}
 function renderPicker(id,screen){
  const b=pickerBanks.get(id),p=progress(storage,b),body=el('section','trilogy-picker');body.dataset.game=id;body.setAttribute('aria-labelledby','trilogy-picker-title');
  const bar=el('div','runtime-bar'),mute=button('','runtime-sound',toggleSound);mute.dataset.audioToggle='true';bar.append(button('العودة إلى المكتبة','back',library),mute);
  const status=el('p','notice','');status.setAttribute('role','status');status.dataset.runtimeSoundStatus='true';status.hidden=true;
  const hero=el('header','tp-heading'),copy=el('div'),title=el('h2','',b.title);title.id='trilogy-picker-title';
  copy.append(title,el('p','','اختر مرحلة لبدء اللعب.'));hero.append(emblem(b,64),copy);
  const summary=el('div','tp-summary'),grid=el('div','tp-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label','مراحل '+b.title);
  summary.append(el('h3','','اختيار المرحلة'),el('p','','أتممت '+ar(p?.completed??0)+' من '+ar(stageTitles[id].length)));
  // All ten stages in these original workshop engines are selectable. Do not
  // borrow a locked progression from another game or write a save while browsing.
  stageTitles[id].forEach((name,i)=>{const sid=stageId(b,i),done=p?.done.includes(sid),active=p?.index===i;
   const pick=button('','tp-stage',()=>openRoute(id,{stage:sid}));pick.dataset.stageId=sid;
   const number='المرحلة '+ar(i+1),state=done?'مكتملة':active?'قيد اللعب':'';
   if(active){pick.dataset.current='';pick.setAttribute('aria-current','step');}
   pick.setAttribute('aria-label',number+'، '+name+(state?'، '+state:''));
   pick.append(emblem(b,30),el('small','',number+(state?' · '+state:'')),el('strong','',name));grid.append(pick);
  });
  body.append(el('style','',pickerCSS),bar,status,hero,summary,grid);screen.append(body);syncSound();
 }
 function chooseStage(host,id,selected,mount){
  if(!selected)return true;
  const b=pickerBanks.get(id);if(!b||!stageTitles[id].some((_,i)=>stageId(b,i)===selected))return false;
  if(host.snapshot()?.active===selected){
   if(mount?.querySelector('.puzzle-runtime')?.dataset.trilogyPreselected===selected)return host.checkpoint().save!=='failed';
   return true;
  }
  return host.dispatch({type:'stage',id:selected})!==false&&host.snapshot()?.active===selected&&host.status().save!=='failed';
 }
 function card(b) {
  const article=el('article','ml-lib-card');article.dataset.game=b.id;article.dataset.trilogyReview='true';
  const pick=()=>showPicker(b.id),face=button('','ml-lib-face',pick),i=document.createElement('img');
  i.className='cr-icon omega-game-icon';i.alt='';i.width=i.height=96;i.loading='lazy';i.decoding='async';i.draggable=false;i.src=new URL('./dragonwar1/'+b.number+'/assets/shared/catalogue_icon.webp',import.meta.url).href;decorateIcon(i,b.id);
  const p=progress(storage,b);face.setAttribute('aria-label',b.title+'، اختيار المرحلة');
  const meter=document.createElement('progress');meter.max=10;meter.value=p?.completed??0;meter.setAttribute('aria-label','التقدم');
  face.append(i,el('h3','',b.title),el('small','',p?'أتممت '+ar(p.completed)+' من '+ar(10):ar(10)+' مراحل'),meter);
  const launch=button(p?'تابع · '+ar(p.index+1):'ابدأ','ml-lib-launch',p?()=>openRoute(b.id):pick);launch.setAttribute('aria-label',launch.textContent+' '+b.title);if(p)launch.dataset.continue=b.id;
  article.append(face,launch);return article;
 }
 function render(id,screen,selected){
  const b=lookup.get(id);if(!b)throw Error('Unknown trilogy review game');
  close();
  const body=el('div','trilogy-review-body'),mount=el('div','trilogy-review-mount');
  body.style.paddingInlineStart='max(12px, env(safe-area-inset-right, 0px))';body.style.paddingInlineEnd='max(12px, env(safe-area-inset-left, 0px))';
  const back=button('العودة إلى المكتبة','back',library),mute=button('','runtime-sound',toggleSound);
  mute.dataset.audioToggle='true';const bar=el('div','runtime-bar');bar.append(back,mute);
  const soundStatus=el('p','notice','');soundStatus.dataset.runtimeSoundStatus='true';soundStatus.setAttribute('role','status');soundStatus.hidden=true;
  const notice=el('p','notice','جارٍ تجهيز اللعبة…');notice.setAttribute('role','status');
  const setStatus=t=>{notice.textContent=t;notice.hidden=!t;};
  compactBar(bar,b.title);if(selected)mount.dataset.trilogyStage=selected;
  body.append(bar,soundStatus,notice,mount);screen.append(body);syncSound();
  const local=new Host(getRegistry(),{audio,save:new SaveStore(storage),progress:new Progress(storage,{namespace:b.sourceGroup}),onCheckpoint:update=>{
   if(activeHost!==local||!mount.isConnected)return;
   if(update.save==='failed'){setStatus('تعذر حفظ تقدم اللعبة.');return}
   setStatus('');
   if(update.event==='victory')finishAfterMove(id,local,mount,()=>{completionSound(audio,'victory');showCompletion(screen,{title:b.title,puzzleId:b.id,event:'victory',onLibrary:library});});
  }});
  activeHost=local;
  local.open(id,mount).then(ok=>{if(activeHost===local&&mount.isConnected)setStatus(ok&&chooseStage(local,id,selected,mount)?'':'تعذر فتح المرحلة المحددة.');},err=>{
   if(activeHost===local&&mount.isConnected){setStatus('تعذر فتح اللعبة.');console.error('Trilogy review mount failed',err);}
  });
 }
 return {banks,card,routeId,render,close,decorateIcon,pickerId,showPicker,renderPicker,chooseStage,compactBar,finishAfterMove};
}
