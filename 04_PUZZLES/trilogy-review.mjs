// The workshop's two new banks are visible only in the explicit trilogy review.
// No public catalog or experience lane is modified. No game package is imported
// by the library. Its cards read the isolated SaveStore envelopes without writing.
const banks=Object.freeze([
 Object.freeze({id:'pz_tidecaravan',number:'089',title:'قوافل المدّ',bank:'CARAVAN_R01',bankField:'bankId',solvedField:'won',sourceGroup:'caravan-review'}),
 Object.freeze({id:'pz_springgarden',number:'090',title:'حدائق الينابيع',bank:'GARDEN_R01',bankField:'bank',solvedField:'solved',sourceGroup:'garden-review'})
]);
const lookup=new Map(banks.map(b=>[b.id,b]));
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
  i.className='cr-icon omega-game-icon';i.alt='';i.width=i.height=96;i.loading='lazy';i.decoding='async';i.draggable=false;i.src=new URL('./dragonwar1/'+b.number+'/assets/shared/catalogue_icon.webp',import.meta.url).href;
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
 return {banks,card,routeId,render,close};
}
