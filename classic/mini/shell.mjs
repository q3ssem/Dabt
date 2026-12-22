import {engineeringStages} from './engineering-stages.mjs';
import {campaignStages,hasCampaign} from './campaign-stages.mjs';
import {createProgress} from './progress.mjs';
import {createAudio} from './audio.mjs';
import {createStageMark} from './stage-mark.mjs';
import {namedStageIcon} from './named-stage-icon.mjs';
import {roundButton,roundNative} from './r07-round.mjs';
import {compactTools} from './compact-tools.mjs';
import {isPortraitReview} from './portrait-review.mjs';
const GAMES={
 parking:{name:'موقف السيارات',icon:'parking/ink-parking.svg',tones:['#a45a3f','#eeae8e'],chrome:['#d0ae86','#453329'],load:()=>import('./parking/game.mjs')},
 river:{name:'عبور النهر',icon:'river/hero_idle.webp',tones:['#317c79','#89d4cd'],chrome:['#e3cd9e','#273e32'],load:()=>import('./river/game.mjs')},
 pipes:{name:'ورشة الأنابيب',icon:'pipes/source_hub.webp',tones:['#9b6d38','#e1bd83'],chrome:['#e2bf86','#3d2c22'],load:()=>import('./pipes/game.mjs')},
 wind:{name:'ساعي الرياح',icon:'wind/shared/paper_plane.webp',tones:['#9a658b','#deb4d0'],chrome:['#f2e4ca','#423344'],load:()=>import('./wind/game.mjs')}
};
// Review modes are opt-in and do not share production progress.
const prototypeStages={river:'RIVER-C07',wind:'WIND-EXPERT-R02-01',parking:'RUSH-MASTER-09',pipes:'PIPE-13'};
const designReview=()=>new URLSearchParams(location.search).get('designR07')==='1';
const requestedPrototype=game=>Object.hasOwn(prototypeStages,game)&&(new URLSearchParams(location.search).get(game+'Prototype')==='1'||(game==='pipes'&&designReview()));
const asset=p=>new URL('assets/'+p,import.meta.url).href;
const format=new Intl.NumberFormat('ar-SA',{numberingSystem:'arab',useGrouping:false}).format;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
const control=(id)=>new URL('control-icons/'+id+'.webp',import.meta.url).href;
const image=(p)=>{const n=el('img');n.src=asset(p);n.alt='';n.decoding='async';return n;};
const controlImg=id=>{const i=el('img');i.alt='';i.src=control(id);return i;};
const action=(id,txt,cb)=>{const b=el('button',txt);b.type='button';b.dataset.miniAction=id;b.addEventListener('click',cb);return b;};
const go=(game,id)=>{location.hash='mini/'+game+(id?'/'+encodeURIComponent(id):'');};
const shortStageTitle=(game,full)=>{
 if(game!=='parking')return full;
 if(/^تحدي المحترفين\s*[—–-]\s*[0-9٠-٩]+$/u.test(full))return 'المحترفون';
 if(/^تشكيلة\s+[0-9٠-٩]+\s*[—–-]/u.test(full))return full.split(/[—–-]/u).at(-1).trim();
 return full.replace(/\s*[—–-]\s*اللوحة الأصلية$/u,'');
};
let sheet;
function ensureSheet(){if(!sheet){sheet=el('link');sheet.rel='stylesheet';sheet.href=new URL('shell.css',import.meta.url).href;document.head.append(sheet);}}
export function createMiniShell({root,title,prefs,storage,toggleMute}){
 let token=0,controller,instance,sound,timer=0,panel,cancelCount;
 const stores=new Map(),chrome=document.querySelector('meta[name="theme-color"]');
 let scenic=null,classicChrome=null,appliedChrome=null;
 function syncChrome(){
  if(!scenic||!chrome)return;
  if(chrome.content!==appliedChrome)classicChrome=chrome.content;
  appliedChrome=GAMES[scenic].chrome[prefs().theme==='dark'?1:0];
  if(chrome.content!==appliedChrome)chrome.content=appliedChrome;
 }
 const backdrop=(game)=>{
  const shell=document.getElementById('mini-player'),page=document.documentElement;
  scenic=game;
  if(game){shell.dataset.miniScene='active';page.dataset.miniScene=game;syncChrome();}
  else {
   delete shell.dataset.miniScene;delete page.dataset.miniScene;
   if(chrome&&appliedChrome!==null&&chrome.content===appliedChrome&&classicChrome!==null)chrome.content=classicChrome;
   classicChrome=appliedChrome=null;
  }
 };
 const reviewStorage={
   getItem:key=>storage?.getItem('classic-mini-review:r07:'+key),
   setItem:(key,value)=>storage?.setItem('classic-mini-review:r07:'+key,value)
 };
 const progressFor=(g,review=false,engineering=false)=>{const key=g+(engineering?':engineering':review?':r07':'');if(!stores.has(key))stores.set(key,createProgress(engineering?engineeringStorage:review?reviewStorage:storage,g));return stores.get(key);};
 const sc=()=>{const p=prefs();return {...p,volume:({low:.35,mid:.65,high:1}[p.volume]??1)};};
 function stopTime(){clearTimeout(timer);timer=0;}
 const engineeringStorage={
   getItem:key=>storage?.getItem('classic-mini-review:engineering:'+key),
   setItem:(key,value)=>storage?.setItem('classic-mini-review:engineering:'+key,value)
 };
 function close(){++token;const shell=document.getElementById('mini-player');shell?.removeAttribute('data-mini-prototype');shell?.removeAttribute('data-r07-design');shell?.removeAttribute('data-r07-portrait');shell?.removeAttribute('data-three-polish');shell?.removeAttribute('data-engineering-tone');backdrop(null);stopTime();controller?.abort();instance?.destroy?.();instance=null;sound?.dispose();sound=null;controller=null;panel=null;cancelCount=null;root.replaceChildren();}
 function sync(){syncChrome();sound?.sync();const p=sc();instance?.setSettings?.(p);const btn=root.querySelector('[data-mini-action=mute]');if(btn){btn.setAttribute('aria-pressed',String(p.muted));btn.setAttribute('aria-label',p.muted?'تشغيل الصوت':'كتم الصوت');btn.title=btn.getAttribute('aria-label');if(btn.matches('.round-control'))roundButton(btn,p.muted?'muted':'sound',p.muted?'تشغيل الصوت':'كتم الصوت');else{const icon=btn.querySelector('img');const path=control('sound_'+(p.muted?'off':'on'));if(icon&&icon.src!==path)icon.src=path;}}}
 async function open(game,stageId){
  // Earlier pilot links are aliases, not alternate pictures. Preserve the
  // address/hash and existing history entry while resolving the current review.
  if(requestedPrototype(game)&&!designReview()){
   const url=new URL(location.href);
   url.searchParams.set('designR07','1');
   history.replaceState(history.state,'',url);
  }
  close();ensureSheet();
  const extra=engineeringStages(game),lab=extra.length>0&&new URLSearchParams(location.search).get('engineering')==='1';
  const review=lab||requestedPrototype(game),campaign=!review&&hasCampaign(game),parking=game==='parking';
  const active=token,info=GAMES[game],designed=campaign||lab||review&&designReview(),progress=progressFor(game,review,lab);controller=new AbortController();const signal=controller.signal;
  const winOK=()=>active===token&&!signal.aborted;
  const shell=document.getElementById('mini-player');shell.dataset.mini=game;
  const polished=parking||campaign||lab||game!=='river' && new URLSearchParams(location.search).get('polishThree')==='1';
  if(polished)shell.dataset.threePolish='';if(designed)shell.dataset.r07Design='1';if(parking||campaign||lab||designed&&isPortraitReview())shell.dataset.r07Portrait='1';if(review)shell.dataset.miniPrototype=game;else delete shell.dataset.miniPrototype;shell.style.setProperty('--mini-day',info.tones[0]);shell.style.setProperty('--mini-night',info.tones[1]);title.textContent=info.name;
  root.textContent='جارٍ فتح المغامرة…';const mod=await info.load();if(!winOK())return;
  const stages=lab?extra:review?mod.stages.filter(s=>s.id===prototypeStages[game]):hasCampaign(game)?campaignStages(game,mod.stages,extra):[...mod.stages,...extra];if(!Array.isArray(stages)||!stages.length)throw Error('No stages');
  const legacyStages=!review&&Array.isArray(mod.legacyStages)?mod.legacyStages:[];
  const currentStage=stages.find(s=>String(s.id)===stageId),legacyStage=!currentStage&&legacyStages.find(s=>String(s.id)===stageId);
  const stage=currentStage||legacyStage,saved=progress.read();
  if(stage?.engineering)shell.dataset.engineeringTone=String(stage.engineering.tone);
  root.replaceChildren();window.scrollTo(0,0);
  if(!stage){
    const head=el('div',null,'mini-select-head'),art=parking||!polished?image(info.icon):null,copy=el('div');const h=el('h2','اختر المرحلة');h.tabIndex=-1;const done=stages.filter(s=>saved.stages[s.id]?.complete).length;
    copy.append(h,el('p',review&&!lab?'نموذج مراجعة · مرحلة واحدة':'أتممت '+format(done)+' من '+format(stages.length)));if(art)head.append(art);head.append(copy);root.append(head);
    if(saved.last&&stages.some(s=>String(s.id)===saved.last)){const n=stages.findIndex(s=>String(s.id)===saved.last);root.append(action('continue','تابع المرحلة '+format(n+1),()=>go(game,saved.last)));}
    // An old address and a real previous save still open the original map. Keep these
    // wins out of the new bank count, and keep the old save reachable after a new move.
    const legacySaved=legacyStages.filter(s=>Object.hasOwn(saved.stages,String(s.id))&&saved.stages[s.id]?.state?.id===s.id);
    const previous=legacySaved.find(s=>String(s.id)===saved.last)||legacySaved.find(s=>!saved.stages[s.id].complete)||legacySaved.at(-1);
    if(previous){const n=legacyStages.indexOf(previous);root.append(action('continue-legacy','تابع الحملة السابقة، المرحلة '+format(n+1),()=>go(game,String(previous.id))));}
    const grid=el('div',null,'mini-stage-grid');grid.dir='rtl';if(game!=='river')grid.classList.add('mini-named-stage-grid');if(lab)grid.classList.add('mini-engineering-list');grid.setAttribute('role','group');grid.setAttribute('aria-label','مراحل '+info.name);
    for(const [i,s] of stages.entries()){
     const b=el('button'),num=format(i+1),full=s.title||s.titleAr||('المرحلة '+num),complete=!!saved.stages[s.id]?.complete;
     b.type='button';b.dataset.miniStage=String(s.id);b.title=full;
     b.setAttribute('aria-label','المرحلة '+num+'، '+full+(s.practice?'، تدريب':'')+(complete?'، مكتملة':''));
     const heading=el('span',null,'mini-stage-heading');heading.append(el('span',num,'mini-stage-num'));
     if(game!=='river')heading.prepend(namedStageIcon(document,game,s));
     else if(!polished)heading.append(createStageMark(document,game,s));
     b.append(heading,el('span',shortStageTitle(game,full),'mini-stage-title'));
     if(s.engineering)b.append(el('span',s.engineering.level,'mini-engineering-level'));
     if(complete){b.dataset.complete='true';if(!polished){const badge=el('small','مكتملة');if(game!=='parking')badge.prepend(controlImg('seal'));b.append(badge);}}
     b.onclick=()=>go(game,String(s.id));grid.append(b);
    }
    root.append(grid);h.focus({preventScroll:true});return;
  }
  backdrop(game);
  const id=String(stage.id),bank=legacyStage?legacyStages:stages,index=bank.indexOf(stage);title.textContent=info.name+(legacyStage?'، الحملة السابقة':'')+'، المرحلة '+format(index+1);
  const tool=el('nav',null,'mini-tools');tool.setAttribute('aria-label','أدوات المرحلة');const board=el('div',null,'mini-board');board.dataset.miniBoard='';const status=el('div',null,'mini-status');status.setAttribute('role','status');
  const stopPanel=()=>{stopTime();panel?.remove();panel=null;cancelCount=null;};
  const undo=action('undo','تراجع',()=>{if(designed)status.textContent='';stopPanel();sound?.cancel();instance?.undo?.();});const reset=action('reset','إعادة',()=>{if(designed)status.textContent='';stopPanel();sound?.cancel();instance?.reset?.();});const back=action('stages','المراحل',()=>go(game));
  for(const [b,file] of [[back,'back'],[undo,'undo'],[reset,'reset']])b.prepend(controlImg(file));
  const mute=action('mute','',()=>toggleMute());mute.append(controlImg('sound_'+(sc().muted?'off':'on')));tool.append(back,undo,reset,mute);
  if(designed||parking)for(const [button,id,label] of [[back,'stages','المراحل'],[undo,'undo','تراجع'],[reset,'reset','إعادة'],[mute,'sound','كتم الصوت']])roundButton(button,id,label);
  root.append(tool,board,status);sync();
  const soundObj=createAudio(sc,game);sound=soundObj;
  for(const k of ['pointerdown','click','keydown'])board.addEventListener(k,()=>soundObj.warm(),{capture:true,passive:true,signal});
  const warn=()=>{status.textContent='تعذّر حفظ التقدم على هذا الجهاز. تقدر تكمّل في هذه الجلسة.';};
  let won=false;
  const cancel=()=>{if(!panel)return;stopTime();if(cancelCount){cancelCount.disabled=true;cancelCount.textContent='بقيت هنا';}const n=panel.querySelector('[data-count-note]');if(n)n.textContent='الانتقال التلقائي متوقف.';};
  const onChange=state=>{if(!winOK())return;if(!progress.write(id,state))warn();if(!panel)won=false;};
  const commitWin=state=>{if(!winOK())return false;const ok=progress.write(id,state,true);if(!ok)warn();soundObj.warm();soundObj.hold(7800);return ok;};
  const onWin=state=>{if(!winOK()||won)return;won=true;const persisted=progress.write(id,state,true);if(!persisted)warn();stopPanel();panel=el('section',null,'mini-win');panel.dataset.miniWin='';panel.setAttribute('aria-label','نتيجة المرحلة');panel.append(image('shared/victory_wreath.webp'),el('h2','أحسنت!'),el('div',persisted?'تم حفظ فوزك.':'اكتملت المرحلة في الجلسة فقط.'));
    const next=bank[index+1], advance=()=>next?go(game,String(next.id)):go(game);const note=el('p',next?'الانتقال بعد ٤ ثوانٍ.':'أتممت المرحلة الأخيرة. نرجع لمجموعة المراحل بعد ٤ ثوانٍ.');note.dataset.countNote='';
    const take=action('next',next?'المرحلة التالية':'مجموعة المراحل',advance);cancelCount=action('cancel-next','ابقَ هنا',cancel);panel.append(note,take,cancelCount);root.append(panel);soundObj.play('win');take.focus({preventScroll:true});
    if(persisted&&!document.hidden&&!document.getElementById('settings')?.open){timer=setTimeout(()=>{if(winOK()&&!document.hidden&&!document.getElementById('settings')?.open)advance();else cancel();},4000);}
    else cancel();
  };
  // Opening settings or backgrounding cancels automatic advance, never commits a delayed move.
  const dialog=document.getElementById('settings');const observer=new MutationObserver(()=>{if(dialog.open)cancel();});observer.observe(dialog,{attributes:true,attributeFilter:['open']});signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();soundObj.sync();},{signal});
  const mount=review&&game==='river'?(await import('./river/proto/prototype.bundle.mjs')).mountRiverPrototype:mod.mount;
  if(!winOK())return;
  instance=mount(board,{stage,restored:saved.stages[id]?.state??null,onChange,commitWin,onWin,settings:sc(),asset,play:kind=>{if(winOK()&&kind!=='win')soundObj.play(kind);},signal,prototype:review,campaign});
  let initialFocus=back;
  if(designed||parking){
   let hint,water;
   if(typeof instance?.hint==='function'){
    hint=roundButton(action('hint','تلميح',()=>{const help=instance?.hint?.();if(help)status.textContent=help;}),'hint','تلميح');
    tool.insertBefore(hint,mute);
    board.addEventListener('pointerdown',()=>{status.textContent='';},{capture:true,passive:true,signal});
   }
   if(typeof instance?.water==='function'){
    water=roundButton(action('water','الماء',()=>{const view=instance?.water?.();if(view)status.textContent=view;}),'water','الماء',{primary:true});tool.prepend(water);
   }
   if(polished&&(parking||campaign||lab||isPortraitReview())){
    initialFocus=compactTools({tool,board,back,mute,reset,undo,hint,water,signal,parking});
    roundNative(root,signal);
   }else if(!parking)roundNative(board,signal);
  }else if(stage?.engineering&&typeof instance?.hint==='function'){
   // The 12 engineering stages keep their board-reading clue in the regular bank.
   const hint=action('hint','تلميح',()=>{const help=instance?.hint?.();if(help)status.textContent=help;});tool.insertBefore(hint,mute);
   board.addEventListener('pointerdown',()=>{status.textContent='';},{capture:true,passive:true,signal});
  }
  initialFocus.focus({preventScroll:true});
 }
 return {open,close,sync};
}
