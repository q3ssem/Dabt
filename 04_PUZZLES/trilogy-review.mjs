// The workshop's two new banks are visible only in the explicit trilogy review.
// No public catalog or experience lane is modified. No game package is imported
// by the library. Its cards read the isolated SaveStore envelopes without writing.
const banks=Object.freeze([
 Object.freeze({id:'pz_tidecaravan',number:'089',title:'قوافل المدّ',bank:'CARAVAN_R01',bankField:'bankId',solvedField:'won',sourceGroup:'caravan-review'}),
 Object.freeze({id:'pz_springgarden',number:'090',title:'حدائق الينابيع',bank:'GARDEN_R01',bankField:'bank',solvedField:'solved',sourceGroup:'garden-review'})
]);
const lookup=new Map(banks.map(b=>[b.id,b]));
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
  const env=JSON.parse(raw),s=env?.state,ids=Array.from({length:10},(_,i)=>b.bank+'-DESIGN-'+String(i+1).padStart(2,'0'));
  if(env.id!==b.id||s?.version!==1||s[b.bankField]!==b.bank||!s.records||typeof s.records!=='object'||Array.isArray(s.records))return null;
  const index=ids.indexOf(s.active);if(index===-1)return null;
  return {index,completed:ids.filter(id=>s.records[id]?.[b.solvedField]===true).length};
 }catch{return null}
}
export function createTrilogyReview({el,button,ar,head,storage,openRoute,library,getRegistry,audio,SaveStore,Progress,Host,syncSound,toggleSound,completionSound,showCompletion}) {
 let activeHost=null;
 function close(){const last=activeHost;activeHost=null;last?.close();}
 function routeId(hash){const id=hash.startsWith('#puzzle/')?hash.slice(8):null;return lookup.has(id)?id:null;}
 function card(b) {
  const article=el('article','ml-lib-card');article.dataset.game=b.id;article.dataset.trilogyReview='true';
  const open=()=>openRoute(b.id),face=button('','ml-lib-face',open),i=document.createElement('img');
  i.className='cr-icon omega-game-icon';i.alt='';i.width=i.height=96;i.loading='lazy';i.decoding='async';i.draggable=false;i.src=new URL('./dragonwar1/'+b.number+'/assets/shared/catalogue_icon.webp',import.meta.url).href;decorateIcon(i,b.id);
  const p=progress(storage,b);face.setAttribute('aria-label',b.title+'، مراجعة خاصة');
  const meter=document.createElement('progress');meter.max=10;meter.value=p?.completed??0;meter.setAttribute('aria-label','التقدم');
  face.append(i,el('h3','',b.title),el('small','',p?'أتممت '+ar(p.completed)+' من '+ar(10):ar(10)+' مراحل'),meter);
  const launch=button(p?'تابع · '+ar(p.index+1):'ابدأ','ml-lib-launch',open);launch.setAttribute('aria-label',launch.textContent+' '+b.title);if(p)launch.dataset.continue=b.id;
  article.append(face,launch);return article;
 }
 function render(id,screen){
  const b=lookup.get(id);if(!b)throw Error('Unknown trilogy review game');
  close();
  const body=el('div','trilogy-review-body'),mount=el('div','trilogy-review-mount');
  body.style.paddingInlineStart='max(12px, env(safe-area-inset-right, 0px))';body.style.paddingInlineEnd='max(12px, env(safe-area-inset-left, 0px))';
  const back=button('العودة إلى المكتبة','back',library),mute=button('','runtime-sound',toggleSound);
  mute.dataset.audioToggle='true';const bar=el('div','runtime-bar');bar.append(back,mute);
  const soundStatus=el('p','notice','');soundStatus.dataset.runtimeSoundStatus='true';soundStatus.setAttribute('role','status');soundStatus.hidden=true;
  const notice=el('p','notice','جارٍ تجهيز اللعبة…');notice.setAttribute('role','status');
  const setStatus=t=>{notice.textContent=t;notice.hidden=!t;};
  body.append(bar,soundStatus,head(b.title,'مسار مراجعة خاص.'),notice,mount);screen.append(body);syncSound();
  const local=new Host(getRegistry(),{audio,save:new SaveStore(storage),progress:new Progress(storage,{namespace:b.sourceGroup}),onCheckpoint:update=>{
   if(activeHost!==local||!mount.isConnected)return;
   if(update.save==='failed'){setStatus('تعذر حفظ تقدم اللعبة.');return}
   setStatus('');
   if(update.event==='victory'){completionSound(audio,'victory');showCompletion(screen,{title:b.title,puzzleId:b.id,event:'victory',onLibrary:library});}
  }});
  activeHost=local;
  local.open(id,mount).then(ok=>{if(activeHost===local&&mount.isConnected)setStatus(ok?'':'تعذر فتح اللعبة.');},err=>{
   if(activeHost===local&&mount.isConnected){setStatus('تعذر فتح اللعبة.');console.error('Trilogy review mount failed',err);}
  });
 }
 return {banks,card,routeId,render,close,decorateIcon};
}
