import {campaignSection} from './navigation.js';
import {frameCoalescer,createMotionSession,createRouteMemory,createCardBridge,createSurfaceMotion,motionSummary} from './ui/efficiency.js';
import {installChoiceControls} from './ui/choice-controls.js';
import {createStagePolicy,projectStage,STAGE_CONFIG} from './ui/stage-policy.js';
import {syncStageControls,showCompletion,completionSound} from './ui/completion.js';
import {loadReview} from './audio-review/player.mjs';
import {createVictorySequence} from './victory/sequencer.mjs';
import {victoryCues} from './victory/index.mjs';
import {runtimeFit,polishRuntimeFit} from './ui/runtime-fit.js';
import {initTitan} from './titan-integration.js';
import {createGenerationClient} from './generation-client.js';
import {iconNode,decorateNavigation,polishTreeChrome,gameArt} from './ui/icons.js';import {installSceneAnchor} from './ui/omega-scene-anchor.js';import {installEdgeBack} from './ui/omega-swipe.js';
import {bindLibrarySound} from './library-sound.js';
import {createStageGate,hideEmbeddedStages} from './ui/stage-gate.js';
import {heroSymbol,pill,WORLDS,worldCard,ambientFor,icon as g5Icon,pageWash} from './ui/g5-liquid.js';
import {POLISH_CSS,polishControls} from './ui/g5-polish.js';
import {PROFILES,applyPuzzleProfile} from './ui/g5-puzzles.js';
import {loadExperience,accepted as uxeAccepted} from './experience/experience.mjs';
import {SPRITES as SEA_SPRITES} from './ui/g5-sea-sprites.js';
import {enhanceStages,STAGE_STRIP_CSS} from './ui/stage-strip.js';
import {prepareCue,createShellSonic} from './ui/polish-sound.js';
import {createVerifiedImporter} from '../02_CORE/verified-import.js';
import {registerDragonWar} from '../04_PUZZLES/dragonwar1/register.mjs';
import {Registry} from '../02_CORE/registry.js';
import {Host} from '../02_CORE/host.js';
import {Scope} from '../02_CORE/scope.js';
import {AudioService} from '../02_CORE/audio.js';
import {interactionTone,puzzleTone} from '../02_CORE/tone.js';
import {SaveStore} from '../02_CORE/save.js';
import {Progress} from '../02_CORE/progress.js';
import {resolveRoute,routeHash,publicItems,searchPublic,validateCatalog} from './navigation.js';
import {validatePresentation,chapterPresentation,chapterParent,libraryProgress} from './presentation.js';
const screen=document.querySelector('#screen'),scope=new Scope(),audio=new AudioService();
let storage;try{storage=window.localStorage}catch{}
// Owner-approved audio (113 rows): intercepts feedback sounds only. Host, engines and saves are unchanged.
// A puzzle's success sound is held for the result panel, which plays it once.
loadReview(()=>({sound:!audio.muted,effects:titan.settings.get().effects!==false})).then(r=>{r.attach(audio,()=>location.hash.startsWith('#puzzle/')?decodeURIComponent(location.hash.slice(8)):null);r.setFinishRoute(g=>typeof g==='string'&&g.startsWith('pz_'));scope.add(()=>r.stop('scope-dispose'))}).catch(error=>console.warn('approved audio unavailable',error));
decorateNavigation(document);/* OMEGA R02 · royal start screen (A_Royal_Splash): only on a real launch (#launch = manifest start_url and the root
   redirect), never on a deep link; no forced wait — the plaque enters at once, Escape too. */
if(location.hash==='#launch'){history.replaceState(null,'',location.pathname+location.search+'#home');const sp=document.createElement('div');sp.className='omega-splash';sp.setAttribute('role','dialog');sp.setAttribute('aria-modal','true');sp.setAttribute('aria-label','MINDLAB VI');const im=document.createElement('img');im.alt='';im.src=new URL('./ui/art/omega/A_ROYAL_696.webp',import.meta.url).href;im.setAttribute('fetchpriority','high');const h=document.createElement('h1');h.lang='en';h.dir='ltr';h.textContent='MINDLAB VI';const t=document.createElement('p');t.textContent='لكل لغز حكاية';const go2=document.createElement('button');go2.type='button';go2.className='omega-plaque enamel';go2.textContent='دخول المختبر';const leave=()=>{if(sp.dataset.leaving)return;sp.dataset.leaving='1';const done=()=>{sp.remove();screen.inert=false;shellChrome(!document.body.classList.contains('playing-puzzle'));screen.focus({preventScroll:true})};if(reduceMotion())done();else setTimeout(done,240)};go2.addEventListener('click',leave);addEventListener('hashchange',leave,{once:true});addEventListener('popstate',leave,{once:true});sp.addEventListener('keydown',e=>{if(e.key==='Escape')leave();else if(e.key==='Tab'){e.preventDefault();go2.focus({preventScroll:true})}});const tb2=document.createElement('div');tb2.className='omega-title';tb2.append(h,t);sp.append(im,tb2,go2);document.body.append(sp);screen.inert=true;shellChrome(false);requestAnimationFrame(()=>go2.focus())}installSceneAnchor(document,screen);installEdgeBack(document,{screen,isProtected:()=>document.body.classList.contains('playing-puzzle')||screen.dataset.crPage==='puzzle',reduceMotion:()=>reduceMotion()});
const titan=initTitan({storage});
// The touch :active state isn't reliable during a held press. Paint feedback
// only on the royal menu: never capture a pointer or activate a control here.
{
 let release;
 scope.listen(document,'pointerdown',event=>{
  release?.();
  if(event.pointerType!=='touch'||!event.isPrimary||document.documentElement.dataset.motion==='reduce')return;
  const target=event.target.closest?.('.omega-home button:enabled, .omega-splash:not([data-leaving]) button:enabled');
  if(!target)return;
  const controller=new AbortController(),options={passive:true,capture:true,signal:controller.signal};
  target.dataset.royalPress='1';
  release=()=>{controller.abort();delete target.dataset.royalPress;release=null};
  for(const type of ['pointerup','pointercancel','lostpointercapture','blur','pagehide','hashchange'])
   window.addEventListener(type,release,options);
  window.addEventListener('pointermove',e=>{
   if(e.pointerId===event.pointerId&&Math.hypot(e.clientX-event.clientX,e.clientY-event.clientY)>10)release?.();
  },options);
 },{capture:true,passive:true});
 scope.add(()=>release?.());
}

// G1: one generation per window; updates only at safe points (never during play).
const generation=createGenerationClient({win:window,isSafe:()=>current!=='puzzle'&&!document.body.classList.contains('playing-puzzle'),onChange:()=>{if(current==='settings')document.querySelector('[data-cr-generation]')?.dispatchEvent(new Event('cr-generation'))}});
generation.start();let enginePackages=null;
const progress=new Progress(storage,{namespace:'dragonwar1-library'}),registry=new Registry(),host=new Host(registry,{audio,save:new SaveStore(storage),progress,stagePolicy:createStagePolicy,onCheckpoint:presentCheckpoint});
/* UXE: unified experience layer. Only owner-approved bindings (experience/runtime.json) are ever used; with none,
   it does nothing. Cues follow the shell's own mute, effects setting and visibility. */
let uxe=null,uxeGame=null,completionEpoch=0;
let deferredFinish=null, insideVictoryDispatch=false, lastVictorySignature, genericSuccessSrc;
const victoryNumbers=new Map();
const playNativeMedia=audio.play.bind(audio);
const nativeVictoryRoute=game=>Object.hasOwn(victoryCues,game)&&victoryNumbers.has(game);
// Only exact generic SUCCESS signatures, never authored notes, prompts, or move audio.
audio.play=media=>{
 const src=media?.src;
 if(nativeVictoryRoute(uxeGame)&&typeof src==='string'){
  let match=false;
  try{
   const number=victoryNumbers.get(uxeGame);
   if(src.startsWith('data:audio/wav')){
    if(lastVictorySignature?.number!==number)lastVictorySignature={number,src:puzzleTone(number,'success').src};
    match=src===lastVictorySignature.src;
    if(!match&&['028','058'].includes(number)){genericSuccessSrc??=interactionTone('success').src;match=src===genericSuccessSrc;}
   }else{
    const url=new URL(src,location.href),soundBase='/04_PUZZLES/dragonwar1/'+number+'/assets/';
    match=url.origin===location.origin&&(['success.wav','audio/success.wav','abyssal/audio/success.wav'].some(file=>url.pathname.endsWith(soundBase+file))||
     (uxeGame==='pz_pipe'&&['r10/stage_finish.m4a','living_audio/success.wav'].some(file=>url.pathname.endsWith(soundBase+file))));
   }
  }catch{}
  if(match){
   // The bridge also requests the same tone a second time after dispatch; do not queue it.
   if(insideVictoryDispatch)deferredFinish={route:location.hash,media};
   return Promise.resolve(false);
  }
 }
 return playNativeMedia(media);
};
const experienceReady=loadExperience({
 // 046: relinquish the generated tone only when the approved player takes the cue.
 onCueStart(game){if(game==='pz_plib'&&uxeGame===game)audio.stop()},
 settings:()=>({sound:!audio.muted,effects:titan.settings.get().effects!==false})}).then(x=>{uxe=x;return x}).catch(()=>null);
/* UXE R02: observe each action's RESULT at the shell. host.dispatch is wrapped on this instance only (CORE VI file
   untouched); the engine's own call path (services.dispatch → this.dispatch) and its return value are unchanged. */
{
 const dispatch=host.dispatch.bind(host);
 host.dispatch=action=>{
  const game=uxeGame,binding=uxe?.state.bindings[game],at=completionEpoch;
  if(nativeVictoryRoute(game))deferredFinish=null;
  const control=['reset','undo','redo','stage','selectStage','hint'].includes(action?.type);
  if(control||game==='pz_pobs'||game==='pz_peng'||game==='pz_pjail'||game==='pz_pdragon'||game==='pz_plast')uxe?.stop();
  if(game==='pz_plib'&&binding?.paperSwap&&action?.type==='reset')uxe.state.last.delete(game);
  const watch=game!=='pz_pipe'&&game!=='pz_ashell'&&binding?.policy==='play'&&!control;
  let prior;
  if(watch)try{prior=host.snapshot()}catch{}
  let result;const previous=insideVictoryDispatch;insideVictoryDispatch=nativeVictoryRoute(game);
  try{const run=()=>dispatch(action);result=uxe?.review?.owns(game)?uxe.review.capture(game,action,host.snapshot(),run,()=>host.snapshot()):run()}finally{insideVictoryDispatch=previous;}
  // The host confirms completion synchronously. Never cover its finish with a late move.
  if(watch&&game===uxeGame&&at===completionEpoch)try{
   const explicit=typeof result==='boolean'||(result&&typeof result==='object'&&('accepted' in result||'ok' in result));
   const ok=uxeAccepted(result,prior,explicit?undefined:host.snapshot(),action);
   uxe.onAction(game,action,ok,screen.querySelector('.puzzle-runtime')?.shadowRoot??null);
  }catch{}
  return result;
 };
}
audio.bindVisibility(document,scope);
const sound=document.querySelector('#sound');
/* R02 integration: multi-stage engines mount their own shadow root without the shared runtime, so they
   miss its 44px touch floor. Re-apply the same floor from the host as an adopted sheet; engine files untouched. */
const TOUCH_FLOOR_CSS='button:not(.classic-mirror),[role=button]:not(.classic-mirror),input:not([type=hidden]):not([type=range]),select{min-width:var(--runtime-touch,44px)!important;min-height:var(--runtime-touch,44px)!important}';
/* CRYSTAL text size inside puzzles: the setting (--ml-text-scale, inherited into shadow roots) scales the reading
   text only — headings, instructions, status lines, notes, labels and buttons — never the board or its tiles. */
const TEXT_SCALE_CSS=':is(h1,h2,h3,h4,p,small,label,figcaption,[role=status],[aria-live],.status,.note,.title,.meta,.progress,.actions button,.stageNav button,header button,li,#hint,#undo,#reset,#restart,#again,[data-test=hint]){zoom:var(--ml-text-scale,1)}:is(h1,h2,h3,h4,p,small,label,figcaption,[role=status],[aria-live],.status,.note,.title,.meta,.progress,li) :is(li,h1,h2,h3,h4,p,small,label,figcaption,[role=status],[aria-live],.status,.note,.title,.meta,.progress,button){zoom:1}';
let touchSheet=null;
function touchFloor(root){try{if(!touchSheet){touchSheet=new CSSStyleSheet();touchSheet.replaceSync(TOUCH_FLOOR_CSS+TEXT_SCALE_CSS+STAGE_STRIP_CSS+POLISH_CSS)}
 const visit=n=>n.querySelectorAll('*').forEach(e=>{const r=e.shadowRoot;if(!r)return;if(!r.adoptedStyleSheets.includes(touchSheet))r.adoptedStyleSheets=[...r.adoptedStyleSheets,touchSheet];visit(r)});visit(root)}catch{}}
function syncSound(){uxe?.sync();for(const b of [sound,...screen.querySelectorAll('[data-audio-toggle]')]){b.textContent=audio.muted?'الصوت مغلق':'الصوت مفعّل';b.setAttribute('aria-pressed',String(!audio.muted));if(b.dataset.ownedCue==='pz_pobs'||b.dataset.ownedCue==='pz_peng'||b.dataset.ownedCue==='pz_pjail'||b.dataset.ownedCue==='pz_pdragon'||b.dataset.ownedCue==='pz_plast')b.dataset.cueEffects=titan.settings.get().effects===false?'off':'on';b.setAttribute('aria-label',audio.muted?'تشغيل الصوت':'كتم الصوت')}}
const soundBinding=bindLibrarySound({settings:titan.settings,storage,audio,onChange:syncSound});
scope.add(soundBinding.dispose);
function toggleSound(){const r=soundBinding.toggle();const status=screen.querySelector('[data-runtime-sound-status]')??soundFeedback;status.textContent=r.status==='ok'?'':'تعذر حفظ تفضيل الصوت.';status.hidden=!status.textContent}
const soundFeedback=document.createElement('p');soundFeedback.id='sound-feedback';soundFeedback.setAttribute('role','status');soundFeedback.className='notice';soundFeedback.style.margin='0';soundFeedback.hidden=true;sound.closest('header').after(soundFeedback);
function showSoundError(){soundFeedback.hidden=!soundFeedback.textContent}
scope.listen(sound,'click',()=>{toggleSound();showSoundError()});syncSound();
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const numberFormat=new Intl.NumberFormat('ar-SA-u-nu-latn',{useGrouping:false});const ar=n=>numberFormat.format(n);
const button=(label,cls,fn)=>{const b=el('button',cls,label);b.type='button';b.onclick=fn;return b};
let routes,presentation=null,current='home',renderedRoute=null,suspended=false,settingsAtHide=null;
const positions=createRouteMemory(),motion=createMotionSession({request:cb=>requestAnimationFrame(cb),cancel:id=>cancelAnimationFrame(id),now:()=>performance.now()});
let navIntent=null,renderedIndex=null;
const nav=document.querySelector('nav'),navButtons=[...nav.querySelectorAll('[data-page]')];
const sectionIndex=new Map();
function routeIndex(){return Number.isSafeInteger(history.state?.mlRouteIndex)?history.state.mlRouteIndex:0}
function rememberRouteIndex(){if(!Number.isSafeInteger(history.state?.mlRouteIndex))history.replaceState({...history.state,mlRouteIndex:0},'',location.href)}
rememberRouteIndex();
const victorySequence=createVictorySequence({doc:document});
scope.listen(document,'visibilitychange',()=>{if(document.hidden)victorySequence.skip()});
scope.add(()=>victorySequence.cancel());
const reduceMotion=()=>document.documentElement.dataset.motion==='reduce'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const bridge=createCardBridge(document,{reduced:reduceMotion}),surfaceMotion=createSurfaceMotion({reduced:reduceMotion});
function openCard(event,id,resume=false){const snapshot=bridge.capture(event.currentTarget);const before=renderedRoute;go('puzzle',id,snapshot,null,resume);if(before!==renderedRoute&&current==='puzzle'&&STAGE_CONFIG[id])navigationSound('select');}
const openFailures=[];let updateReady=false,priorWorker=navigator.serviceWorker?.controller??null;
if(navigator.serviceWorker)scope.listen(navigator.serviceWorker,'controllerchange',()=>{const next=navigator.serviceWorker.controller;if(priorWorker&&next&&next!==priorWorker)updateReady=true;priorWorker=next;if(updateReady&&current!=='puzzle')showUpdateNotice()});
// G1.6: a window from an older generation asked for a file of a newer one. Opening a puzzle is a safe
// point, so reload once into the current generation; a second refusal within a minute is shown instead.
function reloadIntoCurrentGeneration(){try{const k='mindlab6:generation-reload',t=Number(sessionStorage.getItem(k)??0);if(Date.now()-t<60000)return false;sessionStorage.setItem(k,String(Date.now()))}catch{return false}location.reload();return true}
function renderUpdateSettings(){
 const box=el('section','cr-settings-group');box.dataset.crGeneration='1';
 const title=el('h3','','التحديثات'),state=el('p','notice','');state.setAttribute('role','status');
 const now=button('تحديث الآن','cr-text-action',async()=>{now.disabled=true;state.textContent='جارٍ تطبيق التحديث…';const r=await generation.apply('user');if(r.status!=='activating'){now.disabled=false;paint()}});
 const exportDiag=button('تصدير بيانات التشخيص','cr-text-action',async()=>{exportDiag.disabled=true;try{const d=await generation.diagnostics();const blob=new Blob([JSON.stringify(d,null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='mindlab-diagnostics-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);state.textContent='صُدّر ملف التشخيص. لا يحتوي تقدمك أو إعداداتك أو أي بيانات شخصية.'}catch{state.textContent='تعذر تصدير التشخيص.'}exportDiag.disabled=false});
 const repair=button('إصلاح ملفات التطبيق','cr-text-action',async()=>{repair.disabled=true;state.textContent='جارٍ التحقق من ملفات التطبيق وإعادة تنزيل التالف منها… تقدمك محفوظ ولن يُمس.';const r=await generation.repair();if(r.status!=='ok'){repair.disabled=false;state.textContent=r.status==='busy'?'يوجد تنزيل جارٍ. أعد المحاولة بعد انتهائه.':'تعذر الإصلاح الآن. تحقق من الاتصال ثم أعد المحاولة.'}});
 const version=el('p','notice','');
 const paint=()=>{const st=generation.status();now.hidden=!st.updateReady;version.textContent=st.worker?'رقم النسخة: '+st.worker.slice(0,8):'';state.textContent=st.blocked?'التحديث جاهز، لكن توجد نافذة أخرى في جلسة لعب. أنهِ اللعب فيها ثم أعد المحاولة.':st.updateReady?'تحديث جاهز. سيُطبّق تلقائيًا عند الخروج من التطبيق، أو الآن.':st.mode==='legacy'?'يكتمل التحديث عند إعادة فتح التطبيق.':'التطبيق محدّث.'};
 box.addEventListener('cr-generation',paint);paint();
 box.append(title,state,now,version,exportDiag,repair);screen.append(box);
}
function showUpdateNotice(){if(!updateReady||screen.querySelector('[data-cr-update]'))return;const n=el('div','cr-update-notice');n.dataset.crUpdate='1';n.append(el('span','','تحديث جاهز للتطبيق.'),button('تحديث الآن','cr-text-action',()=>location.reload()));screen.prepend(n)}
window.mindlabLiquidDiagnostics=Object.freeze({summary:()=>motionSummary(motion.samples()),openFailures:()=>openFailures.map(x=>({...x}))});
// G1: background downloads only through a worker of the generation model (never through the previous
// release's worker while this window finishes the upgrade: that would hold its activation).
const prefetchAllowed=()=>['generation','unreachable'].includes(generation.status().mode);
function warm(candidates){if(enginePackages&&!suspended&&prefetchAllowed())titan.prefetchCandidates(enginePackages.packages,candidates,{slowFrames:motion.slow()})}
scope.add(()=>{motion.cancel();bridge.cancel();surfaceMotion.cancel();titan.cancelPreload()});
scope.listen(document,'visibilitychange',()=>{if(document.hidden){motion.cancel();bridge.cancel();surfaceMotion.cancel();titan.cancelPreload()}});
scope.listen(screen,'pointerover',e=>{if(e.pointerType!=='mouse')return;const id=e.target.closest?.('[data-warm-puzzle]')?.dataset.warmPuzzle;if(id)warm({intent:id})});
scope.listen(screen,'focusin',e=>{const id=e.target.closest?.('[data-warm-puzzle]')?.dataset.warmPuzzle;if(id)warm({intent:id})});
const shellAudio=new AudioService();shellAudio.setMuted(audio.muted);shellAudio.bindVisibility(document,scope);
const sonic=createShellSonic({audio:shellAudio,enabled:()=>!audio.muted&&!document.hidden&&titan.settings.get().effects});
scope.add(titan.settings.subscribe(()=>{shellAudio.setMuted(audio.muted);if(uxeGame==='pz_pobs'||uxeGame==='pz_peng'||uxeGame==='pz_pjail'||uxeGame==='pz_pdragon'||uxeGame==='pz_plast'){syncSound();if(titan.settings.get().effects===false)audio.stop()}if(!titan.settings.get().effects)sonic.stop()}));
scope.add(()=>sonic.stop());
scope.timeout(()=>{if(!document.hidden)for(const cue of ['navigate','back','select'])prepareCue(cue)},600);
function navigationSound(kind='navigate'){sonic.play(kind)}
function fitRuntime(){if(current!=='puzzle')return;const mount=screen.querySelector('.runtime-mount');if(!mount||mount.classList.contains('cr-preparing'))return;const bar=screen.querySelector('.runtime-bar'),root=mount.querySelector('.puzzle-runtime');const chrome=[...screen.children].filter(e=>e!==mount&&!e.hidden).reduce((n,e)=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return n+r.height+(parseFloat(s.marginTop)||0)+(parseFloat(s.marginBottom)||0)},0);const height=Math.min(screen.clientHeight,window.visualViewport?.height||screen.clientHeight);const natural=Math.max(932,root?.scrollHeight||0);const compact=!!root?.dataset.performanceBoard&&document.documentElement.dataset.textSize!=='large'&&(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--ml-text-scale'))||1)<=1.05&&(window.visualViewport?.scale||1)<=1.05&&!screen.querySelector('[data-cr-save-error]');const f=runtimeFit(screen.clientWidth,height,chrome,natural,compact);if(!f)return;if(root?.dataset.performanceBoard)root.toggleAttribute('data-compact-board',compact&&f.stageHeight<natural);for(const [key,value] of [['--ml-compact-room',Math.max(0,Math.floor((height-chrome)/f.scale))+'px'],['--runtime-scale',String(f.scale)],['--runtime-touch',f.touch+'px'],['--runtime-stage-height',f.stageHeight+'px']])if(screen.style.getPropertyValue(key)!==value)screen.style.setProperty(key,value);const mode=f.scroll?'scroll':'fit';if(screen.dataset.fit!==mode)screen.dataset.fit=mode;}
const fitQueue=frameCoalescer(()=>{if(!suspended&&!document.hidden)fitRuntime()},cb=>requestAnimationFrame(cb),id=>cancelAnimationFrame(id));
const scheduleFit=()=>{if(!suspended&&!document.hidden)fitQueue.schedule()};
const viewportObserver=new ResizeObserver(scheduleFit);viewportObserver.observe(screen);scope.add(()=>{viewportObserver.disconnect();fitQueue.cancel()});scope.listen(window,'resize',scheduleFit);if(window.visualViewport)scope.listen(window.visualViewport,'resize',scheduleFit);scope.listen(document,'visibilitychange',()=>{if(document.hidden)fitQueue.cancel();else scheduleFit()});
const visibleProgress=()=>libraryProgress(routes,progress.list());
let brainCatalogPromise=null;
/* G5 W02: world counts read from the shipped brain-games catalog page itself (precached shell), never hard-coded. */
let libraryGroup='multi';
/* UNIFIED R01: the brain games the hub actually links (a.game[data-game] + a.game.classic) with their own routes; protected games are not linked there and so are not listed. */
// Both screens derive their links and counts from the exact same hub document. Share
// the fetch + parse, and release the parsed DOM after deriving compact plain data.
function brainCatalog(){
 return brainCatalogPromise??=fetch('../NEUROGENESIS/index.html').then(r=>r.ok?r.text():null).then(text=>{
  if(!text)return null;
  const d=new DOMParser().parseFromString(text,'text/html'),games=[],seen=new Set(),base=new URL('../NEUROGENESIS/index.html',location.href);
  let neuro=0,classic=0;
  for(const a of d.querySelectorAll('a.game[data-game],a.game.classic[data-classic]')){
   if(a.hasAttribute('data-game'))neuro++;
   if(a.matches('.classic[data-classic]'))classic++;
   const id=a.dataset.game||a.dataset.classic;if(!id||seen.has(id))continue;
   seen.add(id);games.push({id,title:a.querySelector('b')?.textContent.trim()||id,href:new URL(a.getAttribute('href'),base).href});
  }
  return {games,counts:{neuro,classic}};
 }).catch(()=>null).then(v=>{if(!v)brainCatalogPromise=null;return v});
}
const libraryBrain=()=>brainCatalog().then(v=>v?.games??null);
const brainCounts=()=>brainCatalog().then(v=>v?.counts??null);
function head(title,desc){const h=el('section','page-head cr-page-head');h.append(el('h2','',title),el('p','muted',desc));return h}
function card(title,detail,number,action,icon='library',tone='neutral'){const c=button('','card cr-card',action);c.dataset.crTone=tone;c.append(/^pz_/.test(icon)?gameArt(document,icon):iconNode(document,icon));if(number!==null)c.append(el('span','number cr-count',ar(number)));const label=el('span','cr-stack cr-row-copy');label.append(el('strong','',title),el('small','',detail));c.append(label);const arrow=iconNode(document,'chevron-left');arrow.classList.add('cr-row-chevron');c.append(arrow);return c}
function sectionItems(section){if(!sectionIndex.has(section.id))sectionIndex.set(section.id,publicItems(routes,section).filter(p=>registry.get(p.id)));return sectionIndex.get(section.id)}
function notice(text){return el('p','notice',text)}
function chapterButton(c,i,side=false){const b=button('','chapter',()=>go('chapter',c.id));const meta=chapterPresentation(presentation,c.id);b.dataset.tone=meta.tone;const cover=el('span','chapter-cover');cover.setAttribute('aria-hidden','true');cover.append(iconNode(document,side?'athran':meta.tone==='sea'?'sea':'chapter'));cover.append(el('span','number',ar(i+1)));const text=el('div');text.append(el('strong','',c.title),el('small','',ar(c.stations.length)+' محطة · '+(side?'مسار مستقل':'فصل من الرحلة')));const arrow=iconNode(document,'chevron-left');arrow.classList.add('cr-chapter-arrow');b.append(cover,text,arrow);return b}
function go(page='home',id,snapshot=null,campaignFocus=null,resume=false){if(!routes||titan.restoreLocked())return;if(page==='brain'){location.href='../NEUROGENESIS/index.html';return;}const hash=routeHash(resolveRoute(routeHash({page,id}),routes));if(location.hash!==hash){navIntent={back:page==='home'||page==='library'&&(current==='section'||current==='puzzle'&&history.state?.fromLibrary===true)||page==='campaign'&&current==='chapter',snapshot,campaignFocus,resume};history.pushState({mlRouteIndex:routeIndex()+1,fromCampaign:page==='puzzle'&&current==='expeditions',fromLibrary:page==='puzzle'&&current==='library'},'',hash);}showRoute();}
/* Final acceptance: while a puzzle plays, #screen covers the whole viewport, so the shell chrome under it (world link, masthead, main navigation) is out of reach by touch and sight; take it out of the accessibility tree and the Tab order too, and give it back on leaving. */
function shellChrome(on){for(const n of document.querySelectorAll('body>a.preview-home,body>header.mast,body>nav')){n.inert=!on;if(on)n.removeAttribute('aria-hidden');else n.setAttribute('aria-hidden','true')}}
// Remember the focused shell entry by route without persisting it in game saves.
const atlasReviewId='pz_atlas';
// Workshop games have their own explicit review entry. Normal and atlas-only
// visits do not fetch the new library code or populate their catalogs.
const trilogyEnabled=new URLSearchParams(location.search).get('trilogyReview')==='1';
const trilogy=trilogyEnabled?(await import('../04_PUZZLES/trilogy-review.mjs')).createTrilogyReview({
 el,button,ar,head,storage,audio,SaveStore,Progress,Host,syncSound,toggleSound,completionSound,showCompletion,
 getRegistry:()=>registry,library:()=>go('library'),openRoute:(id,{picker=false,stage=null}={})=>{
  if(titan.restoreLocked())return;
  const hash=(picker?'#trilogy-stages/':'#puzzle/')+id;
  if(location.hash!==hash){navIntent={back:false,snapshot:null,campaignFocus:null,resume:false,trilogyStage:stage};history.pushState({mlRouteIndex:routeIndex()+1,fromCampaign:false,fromLibrary:current==='library'},'',hash);}
  showRoute();
 }
}):null;
const atlasReviewMode=()=>trilogyEnabled||new URLSearchParams(location.search).get('atlasReview')==='1';
const atlasReviewURL=()=>atlasReviewMode()&&location.hash==='#puzzle/pz_atlas';
/* Review-only library card: shown only when the library itself is opened with ?atlasReview=1, placed after the five
   stage games (ice, reef, safe route, coral, wind). Progress is read-only from the atlas save; the card opens the same
   review route, so the ten stages restore from that save. The normal library never shows it. */
const ATLAS_REVIEW_TITLE='أطلس الجزر المنسية',ATLAS_REVIEW_STAGES=10,ATLAS_REVIEW_NEIGHBOURS=['pz_ice','pz_xreef','pz_zroute','pz_zcur','pz_wind'];
function atlasReviewProgress(){try{const raw=storage?.getItem('mindlab6:'+atlasReviewId);if(!raw)return null;const env=JSON.parse(raw);const st=env?.id===atlasReviewId?env.state:null;if(!st||!st.records||typeof st.records!=='object')return null;const done=Object.values(st.records).filter(r=>r&&r.dug!==null&&r.dug!==undefined).length;const n=Number(/(\d+)$/.exec(String(st.active))?.[1]);return {completed:Math.min(done,ATLAS_REVIEW_STAGES),index:Number.isInteger(n)&&n>=1&&n<=ATLAS_REVIEW_STAGES?n-1:-1}}catch{return null}}
function openAtlasReview(){if(!atlasReviewMode()||titan.restoreLocked())return;if(location.hash!=='#puzzle/'+atlasReviewId){navIntent={back:false,snapshot:null,campaignFocus:null,resume:false};history.pushState({mlRouteIndex:routeIndex()+1,fromCampaign:false,fromLibrary:current==='library'},'','#puzzle/'+atlasReviewId)}showRoute()}
let atlasHost=null;
function closeAtlas(){atlasHost?.close();atlasHost=null;trilogy?.close()}
function renderAtlas(selected){
 const title='أطلس الجزر المنسية',mount=el('div','atlas-review-mount'),body=el('div','atlas-review-body');
 body.style.paddingInlineStart='max(12px, env(safe-area-inset-right, 0px))';
 body.style.paddingInlineEnd='max(12px, env(safe-area-inset-left, 0px))';
 const bar=el('div','runtime-bar'),mute=button('','runtime-sound',toggleSound);mute.dataset.audioToggle='true';
 bar.append(button('العودة إلى المكتبة','back',()=>go('library')),mute);
 const soundStatus=el('p','notice','');soundStatus.dataset.runtimeSoundStatus='true';soundStatus.hidden=true;
 const status=el('p','notice','جارٍ تجهيز الأطلس…');status.setAttribute('role','status');
 const setStatus=text=>{status.textContent=text;status.hidden=!text;};
 if(trilogy){trilogy.compactBar(bar,title);if(selected)mount.dataset.trilogyStage=selected;body.append(bar,soundStatus,status,mount);}
 else body.append(bar,soundStatus,head(title,'مسار مراجعة خاص، خارج المكتبة.'),status,mount);screen.append(body);syncSound();
 const local=new Host(registry,{audio,save:new SaveStore(storage),progress:new Progress(storage,{namespace:'atlas-review'}),onCheckpoint:update=>{
  if(!mount.isConnected||atlasHost!==local)return;
  if(update.save==='failed'){setStatus('تعذر حفظ تقدم الأطلس.');return;}
  setStatus('');
  if(update.event==='victory'){const show=()=>{completionSound(audio,'victory');showCompletion(screen,{title,puzzleId:atlasReviewId,event:'victory',onLibrary:()=>go('library')});};
   if(trilogy)trilogy.finishAfterMove(atlasReviewId,local,mount,show);else show();}
 }});
 atlasHost=local;
 local.open(atlasReviewId,mount).then(ok=>{if(ok&&atlasHost===local)setStatus(!selected||trilogy?.chooseStage(local,atlasReviewId,selected,mount)?'':'تعذر فتح المرحلة المحددة.');}).catch(error=>{if(atlasHost===local&&mount.isConnected){setStatus('تعذر فتح الأطلس.');console.error('Atlas review mount failed',error);}});
}
const shellFocus=new Map(),focusControls='button:not(:disabled),a[href]';
let pressedShellControl,libraryQuery='';
scope.listen(screen,'click',event=>{
 const control=event.target.closest?.(focusControls);
 if(!control||!screen.contains(control)||document.body.classList.contains('playing-puzzle'))return;
 pressedShellControl=control;
 queueMicrotask(()=>{if(pressedShellControl===control)pressedShellControl=null});
 },{capture:true});
function showRoute(){
 if(!routes||suspended||titan.restoreLocked())return;
 const pickerId=trilogy?.pickerId(location.hash),privateId=pickerId??(atlasReviewURL()?atlasReviewId:trilogy?.routeId(location.hash));
 const {page,id}=privateId?{page:'puzzle',id:privateId}:resolveRoute(location.hash,routes),key=pickerId?location.hash:routeHash({page,id});if(key===renderedRoute)return;
 const start=performance.now(),prior=renderedRoute,nextIndex=routeIndex(),back=navIntent?.back??(renderedIndex!==null&&nextIndex<renderedIndex),snapshot=navIntent?.snapshot,campaignFocus=navIntent?.campaignFocus,resume=navIntent?.resume===true,selected=navIntent?.trilogyStage;navIntent=null;
 if(prior&&current!=='puzzle'){
  positions.remember(prior,window.scrollY);
  if(current==='library')libraryQuery=screen.querySelector('input.search')?.value??'';
  const control=pressedShellControl||document.activeElement;
  const ordinal=Array.from(screen.querySelectorAll(focusControls)).indexOf(control);
  shellFocus.delete(prior);
  if(ordinal>=0)shellFocus.set(prior,{ordinal,label:control.textContent});
  if(shellFocus.size>32)shellFocus.delete(shellFocus.keys().next().value);
 }
 motion.cancel();bridge.cancel();surfaceMotion.cancel();titan.cancelPreload();sonic.stop();
 victorySequence.cancel();deferredFinish=null;
 if(current==='puzzle')try{closeAtlas();host.close()}catch(error){console.error('library cleanup failed',error)}
 document.body.classList.toggle('playing-puzzle',page==='puzzle');shellChrome(page!=='puzzle'&&!document.querySelector('.omega-splash'));current=page;generation.setPlaying(page==='puzzle');render(page,id,{resume,selected});if(page==='library'&&back&&libraryQuery){const field=screen.querySelector('input.search');if(field){field.value=libraryQuery;field.oninput()}}renderedRoute=key;renderedIndex=nextIndex;if(page!=='puzzle')showUpdateNotice();
 /* World wash is independent of the interruptible page entry below. */
 pageWash(document,page==='expeditions'?'section':page==='side'?'atlas':page==='chapter'&&chapterParent(routes,id)==='side'?'athran':page);
 let index=0;
 const active=page==='expeditions'||page==='chapter'||page==='side'||page==='journal'||page==='campaign'?'home':page==='section'?'library':page==='downloads'?'settings':page;   /* OMEGA R02 strip: home · library · progress · settings; the worlds hub and journeys belong to Home */
 for(const [i,b] of navButtons.entries()){if(b.dataset.page===active){b.setAttribute('aria-current','page');index=i}else b.removeAttribute('aria-current')}
 nav.style.setProperty('--liquid-index',String(index));nav.dataset.liquidActive=String(active!=='puzzle');
 const storedFocus=back&&page!=='puzzle'&&shellFocus.get(key);
 const recalled=storedFocus&&screen.querySelectorAll(focusControls)[storedFocus.ordinal];
 // Keyboard Back to Campaign returns to that exact source card, not the top of the list.
 const campaignCard=page==='expeditions'&&campaignFocus
  ?[...screen.querySelectorAll('.cr-puzzle-grid button[data-warm-puzzle]:not(:disabled)')].find(b=>b.dataset.warmPuzzle===campaignFocus):null;
 const focus=campaignCard??(recalled&&recalled.textContent===storedFocus?.label?recalled:null);
 const destination=document.querySelector('.omega-splash:not([data-leaving]) button')??focus??screen;
 destination.focus({preventScroll:true});
 // A route can render before a pending confirmation releases the modal top layer.
 const blocker=document.querySelector('dialog.g5-confirm[open]');
 if(blocker&&document.activeElement!==destination)blocker.addEventListener('close',()=>{
  if(renderedRoute===key&&!suspended&&destination.isConnected&&document.activeElement===document.body&&!document.querySelector('dialog[open]'))destination.focus({preventScroll:true});
 },{once:true});
 window.scrollTo(0,page==='puzzle'?0:positions.read(key));
 if(page!=='puzzle'){
  // Only one effect may own the screen transform. Do not flush layout to restart CSS.
  const reduce=reduceMotion();
  // Fade in place so controls never shift under an incoming tap.
  motion.transition(screen,{reduce,initial:!prior&&!document.referrer.startsWith(location.origin+'/'),constrained:true});
  motion.measure('route',start);
 }else if(snapshot){bridge.play(snapshot,screen.querySelector('.cr-stage-name')??screen.querySelector('.cr-liquid-loading'));}
}
scope.listen(window,'popstate',showRoute);
scope.listen(window,'hashchange',showRoute);
scope.listen(window,'pagehide',event=>{closeAtlas();victorySequence.cancel();deferredFinish=null;suspended=true;if(uxeGame){uxe?.leave(uxeGame);uxeGame=null}fitQueue.cancel();motion.cancel();bridge.cancel();surfaceMotion.cancel();titan.cancelPreload();disposeStageGate();disposeStageGate=()=>{};stageGate=null;disposeChoices();disposeChoices=()=>{};try{settingsAtHide=storage?.getItem('mindlab6:settings')??null}catch{}try{host.close()}catch(error){console.error('library cleanup failed',error)}finally{titan.stats.stop();renderedRoute=null;if(!event.persisted)scope.dispose()}});
scope.listen(window,'pageshow',event=>{if(!event.persisted)return;suspended=false;try{if((storage?.getItem('mindlab6:settings')??null)!==settingsAtHide){location.reload();return}}catch{}showRoute()});
function presentCheckpoint(update){
 if(current!=='puzzle'||suspended)return;
 if(update.event)completionEpoch++;
 // Stop previous cues immediately; the single finish cue is synchronized with the panel below.
 if(update.event&&uxeGame&&uxeGame!=='pz_pipe')try{uxe?.stop()}catch{}
 const mount=screen.querySelector('.runtime-mount');if(!mount?.isConnected)return;
 syncStageControls(mount,update.stage);
 let failure=screen.querySelector('[data-cr-save-error]');
 if(update.denied)return;
 if(update.save==='failed'||update.pending){
  if(!failure){failure=el('div','notice g5-warning');failure.dataset.crSaveError='1';failure.setAttribute('role','status');failure.append(el('p','','تعذر تثبيت التقدم. حاول الحفظ مجددًا قبل الانتقال.'),(b=>{b.dataset.g5Icon='retry';return b})(button('إعادة محاولة الحفظ','',()=>{try{host.checkpoint()}catch{}})));mount.before(failure);fitRuntime();}return;
 }
 if(failure){failure.remove();fitRuntime();}
 if(!update.event||mount.classList.contains('cr-preparing'))return;
 if(update.event==='transition'){victorySequence.cancel();return;}
 if(!['stage','victory'].includes(update.event))return;
 const route=location.hash,id=resolveRoute(route,routes).id,item=routes.puzzles.find(p=>p.id===id&&p.visibility==='normal');if(!item)return;
 const game=uxeGame,active=update.stage?.active;
 const nativeFinish=nativeVictoryRoute(game)&&deferredFinish?.route===route?deferredFinish.media:null;deferredFinish=null;
 const valid=()=>!suspended&&location.hash===route&&mount.isConnected&&host.stageInfo()?.active===active;
 let state;try{state=host.snapshot()}catch{}
 victorySequence.begin({mount,event:update.event,key:id+'|'+(active??'single')+'|'+update.event,cue:victoryCues[id],state,valid,reduced:reduceMotion(),
  present:({silent,focus})=>{
   showCompletion(screen,{title:item.title,puzzleId:id,event:update.event,stage:update.stage,focus,onNext:()=>{if(mount.isConnected){const next=host.stageInfo()?.next;if(next)stageGate?.show(next.id??next.stageId)}},onLibrary:()=>go('library')});
   let finishCue=null;
   if(!silent&&!audio.muted&&titan.settings.get().effects){
    // Approved audio: the panel plays the row's own success once; the 20 exceptions keep the original route.
    if(game&&uxe?.review?.owns(game))try{const c=uxe.review.panelFinish(game);if(c?.handled)finishCue=c.event}catch{}
    if(!finishCue&&game&&game!=='pz_pipe')try{finishCue=uxe?.onCheckpoint(game,update)}catch{}
    if(!finishCue&&nativeFinish)void playNativeMedia(nativeFinish);
    else if(game!=='pz_pipe'&&!(game==='pz_plib'&&uxe?.state.bindings[game]?.paperSwap)&&!finishCue&&uxe?.state.bindings[game]?.policy!=='menu-only')completionSound(audio,update.event);
   }
  }});
}

let disposeChoices=()=>{},disposeStageGate=()=>{},stageGate=null,disposePolish=()=>{};
const OMEGA_RESUME_ART={pz_zthrone:new URL('./ui/art/omega/mat/o_throne.webp',import.meta.url).href};
function render(page,id,{resume=false,selected=null}={}){fitQueue.cancel();try{uxe?.applyVisual(null,screen)}catch{}if(uxeGame){try{uxe?.closePuzzle(uxeGame)}catch{}uxeGame=null}disposePolish();disposePolish=()=>{};disposeStageGate();disposeStageGate=()=>{};stageGate=null;disposeChoices();disposeChoices=()=>{};titan.stats.stop();screen.dataset.crPage=page;delete screen.dataset.g5Ambient;if(page==='puzzle'){const sec=routes.sections.find(x=>x.puzzleIds?.includes(id));screen.dataset.g5Ambient=ambientFor(sec?.id)}screen.replaceChildren();screen.classList.remove('cr-enter');
 if(page==='puzzle'&&trilogy?.pickerId(location.hash)===id){trilogy.renderPicker(id,screen);return;}
 if(page==='puzzle'&&id===atlasReviewId&&atlasReviewURL()){renderAtlas(selected);return;}
 if(page==='puzzle'&&trilogy?.routeId(location.hash)===id){trilogy.render(id,screen,selected);return;}
 if(page==='puzzle'){
  const item=routes.puzzles.find(p=>p.id===id&&p.visibility==='normal');if(!item||!registry.get(id)){screen.append(head('اللغز غير متاح','اختر لغزًا آخر من المكتبة.'),button('العودة للمكتبة','back',()=>go('library')));return;}
  const bar=el('div','runtime-bar');const toggle=button('','runtime-sound',toggleSound);toggle.dataset.audioToggle='true';if(id==='pz_pobs'||id==='pz_peng'||id==='pz_pjail'||id==='pz_pdragon'||id==='pz_plast')toggle.dataset.ownedCue=id;const soundStatus=el('p','notice','');soundStatus.dataset.runtimeSoundStatus='true';soundStatus.setAttribute('role','status');soundStatus.hidden=true;const fromCampaign=history.state?.fromCampaign===true;bar.append(button(fromCampaign?'الحملات':'المكتبة','',event=>{go(fromCampaign?'expeditions':'library',undefined,null,fromCampaign&&event.isTrusted&&event.detail===0?id:null);if(id!=='pz_pobs'&&id!=='pz_peng'&&id!=='pz_pjail'&&id!=='pz_pdragon')navigationSound('back')}),toggle);
  /* G5 deep polish: the puzzle's one-line goal (rules only, never the solution), collapsed by default so the
     board's fit is unchanged; the engine keeps its own full instructions. */
  if(PROFILES[id]){const brief=el('details','g5-brief');const sum=el('summary','');sum.append(el('span','g5-sr','الهدف'));sum.setAttribute('aria-label','الهدف');const txt=el('p','',PROFILES[id].brief);brief.append(sum,txt);bar.insertBefore(brief,toggle)}const mount=el('div','runtime-mount');const openedAt=performance.now();const loading=el('p','cr-liquid-loading','جارٍ تجهيز اللغز…');loading.setAttribute('role','status');mount.append(loading);screen.append(bar,soundStatus,mount);const config=STAGE_CONFIG[id];let stageBack=null,playing=false;const begin=()=>{sonic.stop();const started=performance.now();playing=true;stageBack.hidden=false;titan.stats.start(id);titan.stats.visibility(!document.hidden);screen.scrollTop=0;surfaceMotion.enter(mount.querySelector('.puzzle-runtime'));motion.measure('stage',started);};if(config){stageBack=button('المراحل','runtime-stages-back',()=>stageGate?.show());stageBack.hidden=true;bar.insertBefore(stageBack,toggle);stageGate=createStageGate({screen,mount,bar,config,title:item.title,host,onStart:begin,onBack:()=>{uxe?.stop();playing=false;stageBack.hidden=true;titan.stats.stop();audio.stop();},onLayout:fitRuntime});const g=stageGate;disposeStageGate=()=>g.dispose();}else playing=true;fitRuntime();screen.scrollTop=0;syncSound();let mounted=false;
if(id==='pz_pjail')mount.addEventListener('mindlab:p54-before-cue',event=>{
 if(!mounted||suspended||document.hidden||current!=='puzzle'||uxeGame!==id||!mount.isConnected)return;
 if(event.target!==mount.querySelector(':scope > .puzzle-runtime')||(event.detail!=='read'&&event.detail!=='pin'))return;
 uxe?.stop();
});
mount.addEventListener('pointerdown',()=>{if(mounted&&playing)titan.stats.input()},{passive:true});mount.addEventListener('keydown',()=>{if(mounted&&playing)titan.stats.input()});mount.addEventListener('click',e=>{if(mounted&&playing&&e.composedPath().some(n=>n?.tagName==='BUTTON'&&(n.id==='hint'||n.dataset?.test==='hint'||n.textContent.trim()==='تلميح')))titan.stats.hint()});/* R04.26: count the engine's own hint button; hints themselves stay the engine's */host.open(id,mount).then(ok=>{if(!ok||!mount.isConnected||suspended)return;mounted=true;loading.remove();if(!config)sonic.stop();if(!config)surfaceMotion.enter(mount.querySelector('.puzzle-runtime'));touchFloor(mount);applyPuzzleProfile(mount,id);uxeGame=id;const bindExperience=(service,late)=>{
 if(!service||suspended||!mount.isConnected||uxeGame!==id)return;
 service.applyVisual(id,mount.querySelector('.puzzle-runtime'));
 service.applyVisual(id,screen);
 if(!late)service.openPuzzle(id);
};
if(uxe)bindExperience(uxe,false);else experienceReady.then(service=>bindExperience(service,true));disposePolish();disposePolish=polishControls(mount);polishRuntimeFit(mount.querySelector('.puzzle-runtime'),scheduleFit);if(id==='pz_aring')polishTreeChrome(mount);try{syncStageControls(mount,host.stageInfo());if(config){const cleanup=hideEmbeddedStages(mount,config,id),g=stageGate;disposeStageGate=()=>{cleanup();g.dispose();};stageGate.refresh();if(resume)screen.querySelector('.cr-stage-gate [data-resume=true]:not(:disabled)')?.click();}else enhanceStages(mount);disposeChoices=installChoiceControls(mount,{onLayout:fitRuntime})}catch(error){console.warn('runtime polish failed',id,error);if(config)stageGate?.error('تعذر تجهيز واجهة المراحل. عد إلى المكتبة وأعد المحاولة.');}const restored=host.status().restore;if(restored==='invalid'||restored==='unavailable-or-corrupt')screen.querySelector('[data-runtime-sound-status]').after(notice('تعذر استعادة سجل اللغز السابق. عُرضت بدايته دون تغيير السجل. لن يُستبدل عند الحفظ إلا بعد حفظ نسخة مطابقة منه في البيانات المحلية؛ إذا تعذرت الحماية فلن يُحفظ التقدم الجديد.'));fitRuntime();motion.measure('puzzle',openedAt);scope.frame(()=>{if(mount.isConnected)fitRuntime()});titan.resume.opened('library',id);if(!config){titan.stats.start(id);titan.stats.visibility(!document.hidden);}try{if(prefetchAllowed())titan.prefetchNext(enginePackages?.packages??[],id,routes.puzzles.filter(x=>x.visibility==='normal').map(x=>x.id),{slowFrames:motion.slow()})}catch{}}).catch(e=>{console.warn('puzzle open failed',id,String(e?.message||e),String(e?.stack||'').slice(0,300));if(!mount.isConnected||suspended)return;loading.remove();const message=String(e?.message??e),code=e?.code??e?.cause?.code,reason=code==='generation-mismatch'?'generation':/integrity|manifest/.test(message)?'version-or-integrity':code==='offline-missing'||navigator.onLine===false?'offline':'load';if(reason==='generation'&&reloadIntoCurrentGeneration())return;openFailures.push({id,reason});if(openFailures.length>32)openFailures.shift();const panel=el('section','cr-open-recovery');panel.setAttribute('role','alert');panel.append(el('p','',reason==='offline'?'ملفات اللغز غير مكتملة على الجهاز. اتصل بالإنترنت أو نزّل الحزمة من الإعدادات.':reason==='generation'?'هذه النافذة من نسخة سابقة للتطبيق. أعد التحميل لإكمال التحديث.':reason==='version-or-integrity'?'تعذر مطابقة ملفات اللغز. قد يكون هناك تحديث غير مكتمل.':'تعذر تجهيز اللغز. حاول مرة أخرى.'),(b=>{b.dataset.g5Icon='retry';return b})(button('إعادة المحاولة','cr-text-action',()=>{renderedRoute=null;showRoute()})),button('تحديث التطبيق','cr-text-action',()=>location.reload()));if(config){stageGate?.error('تعذر تجهيز المراحل.');screen.querySelector('.cr-stage-gate')?.append(panel);}else mount.replaceChildren(panel)});return;
 }

 if(page==='downloads'){titan.renderDownloads(screen,{head,go});return;}
 if(page==='settings'){titan.renderSettings(screen,{head,notice,go,soundBinding});renderUpdateSettings();return;}
 if(page==='home'){
  /* OMEGA R02 · SACRED LUXURY layout B (A_Royal_Home): A ROYAL, live title, the last puzzle with its own approved art
     above the enamel plaque, three linked portals; one screen at the default text size. */
  const home=el('section','omega-home g5-home');const last=titan.resume.last(),lastItem=last&&routes.puzzles.find(x=>x.id===last.id&&x.visibility==='normal'&&registry.get(x.id));
  const brand=el('div','omega-brand');const logo=heroSymbol(document);logo.classList.add('omega-logo');const title=el('h1','',' MINDLAB VI');title.setAttribute('lang','en');title.dir='ltr';title.textContent='MINDLAB VI';const tb=el('div','omega-title');tb.append(title,el('p','g5-title','لكل لغز حكاية'));brand.append(logo,tb);
  const resume=el('div','omega-resume');
  if(lastItem){const art=document.createElement('img');art.className='omega-art';art.alt='';art.decoding='async';art.draggable=false;art.src=OMEGA_RESUME_ART[lastItem.id]??new URL('./ui/art/omega/menu/'+lastItem.id+'.webp',import.meta.url).href;art.addEventListener('error',()=>art.remove(),{once:true});const line=el('p','omega-last g5-lede','');line.append(el('small','','آخر لغز'),el('strong','',lastItem.title??lastItem.id));resume.append(art,line)}
  const cont=button('مواصلة الرحلة','omega-plaque enamel g5-pill',event=>{if(lastItem)openCard(event,lastItem.id);else go('campaign')});cont.dataset.selected='true';if(lastItem){cont.dataset.warmPuzzle=lastItem.id;cont.setAttribute('aria-label','مواصلة الرحلة: '+(lastItem.title??lastItem.id));warm({last:lastItem.id})}resume.append(cont);
  const portals=el('nav','omega-portals');portals.setAttribute('aria-label','العوالم');
  for(const [label,icon,act] of [['عوالم الألغاز','worlds',()=>go('campaign')],['الحملات','journey',()=>go('expeditions')],['ألعاب العقل','mind',()=>{location.href='../NEUROGENESIS/index.html'}]]){const pb=button('','omega-portal',act);pb.dataset.portal=icon;const im=document.createElement('img');im.alt='';im.decoding='async';im.draggable=false;im.src=new URL('./ui/art/omega/nav/'+icon+'.webp',import.meta.url).href;pb.append(im,el('span','',label));portals.append(pb)}
  home.append(brand,resume,portals);screen.append(home);
  return;
 }
 if(page==='campaign'||page==='side'){
  if(page==='campaign'){const wh=el('section','omega-worlds-head');wh.append(el('h2','','عوالم الألغاز'));screen.append(wh);
  const atlas=el('div','g5-atlas');atlas.setAttribute('aria-label','عوالم الألغاز');
  const visible=routes.puzzles.filter(p=>p.visibility==='normal'&&registry.get(p.id)).length,seas=routes.campaign.find(c=>c.id==='seven_seas'),side=routes.sideJourneys[0];
  const detail={library:ar(visible)+' لغزًا · '+ar(routes.sections.filter(s=>s.visibility==='normal'&&sectionItems(s).length).length)+' أقسام',neuro:'…',classic:'…',seas:ar(seas?.stations.length??0)+' محطة في الرحلة',athran:ar(side?.stations.length??0)+' محطة · مسار مستقل'};
  const target={library:()=>go('library'),neuro:()=>{location.href='../NEUROGENESIS/index.html'},classic:()=>{location.href='../NEUROGENESIS/index.html#family-classic'},seas:()=>{location.href='../SEVEN_SEAS/07_LAB/seven-seas-host/index.html'},athran:()=>go('side')};
  for(const w of WORLDS)atlas.append(worldCard(document,w,{detail:detail[w.id],onPress:target[w.id],held:w.id==='athran'}));
  screen.append(atlas);
  brainCounts().then(c=>{if(!atlas.isConnected)return;for(const [id,text] of [['neuro',c?ar(c.neuro)+' لعبة في أربعة مجالات':'ألعاب الدماغ الجديدة'],['classic',c?ar(c.classic)+' لعبة كلاسيكية':'من مختبر العقل']]){const d=atlas.querySelector('[data-world='+id+'] [data-world-detail]');if(d)d.textContent=text}});
  }
  const side=page==='side',list=side?routes.sideJourneys:routes.campaign;screen.append(head(side?'رحلة جانبية':'رحلة الكنز',side?'مغامرة مستقلة عن تقدم القصة الرئيسية.':'تبدأ بالبحار السبعة، ثم قصر المرايا، ثم أرض أَثْرَان.'));const group=el('div','chapter-list');list.forEach((c,i)=>group.append(chapterButton(c,i,side)));screen.append(group);if(!side){screen.append(el('h3','section-heading','رحلات أخرى'),chapterButton(routes.sideJourneys[0],0,true));screen.append(button('دفتر الرحلة والأدلة','journey-entry journal-entry',()=>go('journal')))}screen.append(notice(side?'استكشف رحلة أَثْرَان في المعاينة، بتقدم مستقل عن القصة.':'استكشف الفصول والمحطات هنا، والعب الألغاز المتاحة من المكتبة.'));return;
 }
 if(page==='chapter'){
  const c=[...routes.campaign,...routes.sideJourneys].find(x=>x.id===id);if(!c)return render('campaign');const parent=chapterParent(routes,id);screen.append(button(parent==='side'?'رجوع إلى الرحلة الجانبية':'رجوع إلى الرحلات','back',()=>go(parent)),head(c.title,ar(c.stations.length)+' محطة حسب الترتيب الأصلي'),(c.id==='side'?notice('تقدم هذه الرحلة محفوظ بشكل مستقل عن القصة.'):notice('استعرض المحطات هنا. الألغاز المتاحة تجدها في المكتبة.')));const list=el('div','station-list station-grid');
  /* Grand Final: Atheran stations open the ORIGINAL journey in ATHRAN/ (read-only view of its own save, key mindlab:expedition10:v1; the host enforces unlocking) */
  if(c.id==='side'){let ex={};try{ex=JSON.parse(localStorage.getItem('mindlab:expedition10:v1')||'{}').done||{}}catch{}
   c.stations.forEach((st,k)=>{const done=!!ex[st.id],open=k===0||!!ex[c.stations[k-1].id];const row=open?el('a','station station-link'):el('div','station');if(open)row.href='../ATHRAN/index.html#station/'+st.id;const info=el('div');info.append(el('strong','',st.title),el('p','muted',st.region));row.append(el('span','number',ar(st.order)),info,el('small','station-status',done?'مكتملة':open?'متاحة':'مقفلة'));list.append(row)});screen.append(list);return}
  for(const st of c.stations){const row=el('div','station'),info=el('div');info.append(el('strong','',st.title),el('p','muted',st.region));const art=c.id==='seven_seas'&&SEA_SPRITES[st.id];if(art){const i=el('img','g5-station-sprite');i.src='../SEVEN_SEAS/07_LAB/seven-seas-host/workshop/art/w07/'+art;i.alt='';i.width=56;i.height=56;i.loading='lazy';i.decoding='async';row.append(i)}row.append(el('span','number',ar(st.order)),info,el('small','station-status','قيد التجهيز'));list.append(row)}screen.append(list);return;
 }
 if(page==='library'){
  /* UNIFIED R01 · library grid (design a1f1f73, ported onto the host): three sections over the host's own registry.
     Stage puzzles = STAGE_CONFIG families (active stage banks only); single = every other visible, registered puzzle;
     brain = the hub's playable games (read from NEUROGENESIS/index.html). Progress is read-only from the existing save
     (projectStage); nothing is written. «تابع» opens the puzzle and starts the stage the host itself restores. */
  const visible=routes.puzzles.filter(p=>p.visibility==='normal'&&registry.get(p.id));
  const groups=[['multi','ألغاز المراحل'],['single','ألغاز المرحلة الواحدة'],['brain','ألعاب العقل']];
  const puzzleGroups={multi:[],single:[]};for(const p of visible)puzzleGroups[STAGE_CONFIG[p.id]?'multi':'single'].push(p);
  if(atlasReviewMode()){const m=puzzleGroups.multi,a={id:atlasReviewId,title:ATLAS_REVIEW_TITLE,atlasReview:true};if(trilogy)m.unshift(a,...trilogy.banks.map(b=>({...b,trilogyReview:true})));else{let at=-1;m.forEach((p,i)=>{if(ATLAS_REVIEW_NEIGHBOURS.includes(p.id))at=i});m.splice(at+1,0,a)}}
  const inGroup=g=>puzzleGroups[g];
  const stageOf=id=>{try{const raw=storage?.getItem('mindlab6:'+id);if(!raw)return null;const env=JSON.parse(raw);if(env?.id!==id||env.state===undefined)return null;const c=STAGE_CONFIG[id],x=projectStage(id,env.state);return {active:x.active,index:c.order.indexOf(x.active),completed:x.completed.length,total:c.order.length}}catch{return null}};
  screen.append(head('المكتبة',''));
  const tabs=el('div','ml-lib-tabs');tabs.setAttribute('role','tablist');const search=el('input','search');search.type='search';search.placeholder='ابحث بالاسم أو الرقم';search.setAttribute('aria-label','ابحث في القسم');
  const note=el('p','ml-lib-note'),list=el('div','ml-lib-list'),searchBox=el('div','cr-search-box');searchBox.append(iconNode(document,'search'),search);
  let brain=null;
  const brainCard=g=>{const a=el('a','ml-lib-card');a.href=g.href;a.dataset.game=g.id;const face=el('span','ml-lib-face');const i=document.createElement('img');i.src='./ui/art/grid-r01/menu/'+g.id+'.webp';i.alt='';i.width=92;i.height=92;i.loading='lazy';i.decoding='async';face.append(i,el('h3','',g.title));a.append(face);return a};
  const puzzleCard=(item,multi)=>{const c=el('article','ml-lib-card');c.dataset.game=item.id;const face=button('','ml-lib-face',event=>openCard(event,item.id));face.dataset.warmPuzzle=item.id;face.append(gameArt(document,item.id),el('h3','',item.title));c.append(face);
   if(multi){const x=stageOf(item.id),n=STAGE_CONFIG[item.id].order.length;face.setAttribute('aria-label',item.title+'، اختيار المرحلة');face.append(el('small','',x?'أتممت '+ar(x.completed)+' من '+ar(n):ar(n)+(n<11?' مراحل':' مرحلة')));const bar=document.createElement('progress');bar.max=n;bar.value=x?x.completed:0;bar.setAttribute('aria-label','التقدم');face.append(bar);
    const go_=button(x&&x.index>=0?'تابع · '+ar(x.index+1):'ابدأ','ml-lib-launch',event=>openCard(event,item.id,!!x&&x.index>=0));if(x&&x.index>=0)go_.dataset.continue=item.id;go_.setAttribute('aria-label',go_.textContent+' '+item.title);c.append(go_)}
   return c};
  const atlasCard=()=>{const c=el('article','ml-lib-card');c.dataset.game=atlasReviewId;c.dataset.atlasReview='true';const choose=trilogy?()=>trilogy.showPicker(atlasReviewId):openAtlasReview;const face=button('','ml-lib-face',choose);const i=document.createElement('img');i.className='cr-icon omega-game-icon';i.alt='';i.width=96;i.height=96;i.loading='lazy';i.decoding='async';i.draggable=false;if(trilogy)trilogy.decorateIcon(i,atlasReviewId);else i.src=new URL('../04_PUZZLES/dragonwar1/088/assets/shared/compass.webp',import.meta.url).href;face.append(i,el('h3','',ATLAS_REVIEW_TITLE));
   const x=atlasReviewProgress(),n=ATLAS_REVIEW_STAGES;face.setAttribute('aria-label',ATLAS_REVIEW_TITLE+(trilogy?'، اختيار المرحلة':'، مراجعة خاصة'));face.append(el('small','',x?'أتممت '+ar(x.completed)+' من '+ar(n):ar(n)+' مراحل'));const bar=document.createElement('progress');bar.max=n;bar.value=x?x.completed:0;bar.setAttribute('aria-label','التقدم');face.append(bar);
   const go_=button(x&&x.index>=0?'تابع · '+ar(x.index+1):'ابدأ','ml-lib-launch',x&&x.index>=0?openAtlasReview:choose);if(x&&x.index>=0)go_.dataset.continue=atlasReviewId;go_.setAttribute('aria-label',go_.textContent+' '+ATLAS_REVIEW_TITLE);c.append(face,go_);return c};
  // Search stays in its tab (no duplicated cards); when other sections also match, offer a link that opens that tab
  // with the same search text. Presentation only: no catalog, board, stage or save change.
  const matches=(item,q,lower,g)=>!q||item.title.includes(q)||(g==='brain'?item.id.toLowerCase().includes(lower):item.id.includes(q));
  const groupItems=g=>g==='brain'?(brain??[]):inGroup(g);
  const elsewhere=(g,q,lower)=>{if(!q)return [];const links=[];for(const [other,label] of groups){if(other===g)continue;const n=groupItems(other).filter(p=>matches(p,q,lower,other)).length;if(!n)continue;
    const link=button((n===1?'نتيجة واحدة':ar(n)+' نتائج')+' في «'+label+'» — اعرضها','ml-lib-elsewhere',()=>{libraryGroup=other;draw();search.focus({preventScroll:true})});link.dataset.group=other;links.push(link);
   }return links};
  // At most the active tab's stateless cards are retained; release on changing tab
  // or route. Rebuild staged cards from live saves, including after Back.
  let cachedGroup=null;const cards=new Map();
  const draw=()=>{
   const g=libraryGroup,q=search.value.trim(),lower=q.toLowerCase(),changed=cachedGroup!==g;
   if(changed){cachedGroup=g;cards.clear();for(const b of tabs.children)b.setAttribute('aria-selected',String(b.dataset.group===g));
    list.className='ml-lib-list '+g;note.textContent=g==='brain'?'ألعاب العقل تفتح في مختبرها وتحفظ نتائجها هناك.':g==='multi'?'المس البطاقة لاختيار المرحلة، أو تابع من حيث توقفت.':'تحديات مستقلة على لوحة واحدة.'}
   if(g==='brain'&&!brain){list.replaceChildren(el('p','muted','جارٍ تحميل ألعاب العقل…'));return}
   const rows=[];
   const trilogySection=trilogy&&g==='multi'&&!q;
   const libraryHeading=(cls,title)=>{const h=el('h3','section-heading '+cls,title);h.style.gridColumn='1 / -1';return h};
   if(trilogySection)rows.push(libraryHeading('trilogy-review-heading','الألعاب الجديدة'));
   for(const item of groupItems(g)){
    if(!matches(item,q,lower,g))continue;
    let node=cards.get(item.id);
    if(!node){node=g==='brain'?brainCard(item):item.atlasReview?atlasCard():item.trilogyReview?trilogy.card(item):puzzleCard(item,g==='multi');if(g!=='multi')cards.set(item.id,node)}
    rows.push(node);
    if(trilogySection&&rows.length===4)rows.push(libraryHeading('trilogy-other-heading','بقية ألغاز المراحل'));
   }
   if(!rows.length)rows.push(el('p','muted','لا توجد نتائج في هذا القسم.'));
   rows.push(...elsewhere(g,q,lower));
   if(changed||g==='multi'){list.replaceChildren(...rows);return}
   // A surviving match keeps its actual image, focus, and animation. Do not
   // tear down dozens of cards each time an Arabic query gains a character.
   const wanted=new Set(rows);
   for(let node=list.firstElementChild,next;node;node=next){next=node.nextElementSibling;if(!wanted.has(node))node.remove()}
   let cursor=list.firstElementChild;
   for(const row of rows){if(cursor===row)cursor=cursor.nextElementSibling;else list.insertBefore(row,cursor)}
  };
  for(const [g,label] of groups){const b=button('','ml-lib-tab',()=>{libraryGroup=g;search.value='';draw()});b.dataset.group=g;b.setAttribute('role','tab');b.append(el('span','',label),el('b','ml-lib-count',g==='brain'?'…':ar(inGroup(g).length)));tabs.append(b)}
  search.oninput=draw;screen.append(tabs,searchBox,note,list);
  libraryBrain().then(v=>{brain=v||[];const t=tabs.querySelector('[data-group=brain] .ml-lib-count');if(t)t.textContent=ar(brain.length);if(list.isConnected&&(libraryGroup==='brain'||search.value.trim()))draw()});
  const journey=button('رحلة الكنز · الفصول والمحطات','journey-entry cr-secondary',()=>go('campaign'));screen.append(journey,el('p','cr-footnote',ar(visible.length)+' لغزًا في المكتبة.'));draw();return;
 }
 if(page==='section'||page==='expeditions'){
  const expeditions=page==='expeditions';
  const s=expeditions?campaignSection(routes,STAGE_CONFIG):routes.sections.find(s=>s.id===id&&s.visibility==='normal');if(!s)return render('library');
  const items=sectionItems(s),known=progress.status==='ok',won=new Set(known?progress.list():[]),last=titan.resume.last();
  const sectionIcon=({logic:'logic',movement:'movement',pirate:'pirate',wreck:'wreck',palace:'palace',atheran:'athran',stage_logic:'logic',stage_movement:'movement',stage_engineering:'pz_peng',stage_spatial:'pz_tan'})[s.id]??'library';
  const heading=head(s.title,ar(items.length)+' لغز'+(known?' · '+ar(items.filter(p=>won.has(p.id)).length)+' مكتملة':''));
  heading.classList.add('cr-section-head');heading.prepend(sectionItems(s)[0]?.id?gameArt(document,sectionItems(s)[0].id):iconNode(document,sectionIcon));
  const back=button(expeditions?'الرئيسية':'الأقسام','back cr-section-back',()=>go(expeditions?'home':'library'));back.prepend(iconNode(document,'chevron-right'));screen.append(back,heading);
  if(expeditions){
   const links=el('div','omega-adventures');
   links.append(button('البحار السبعة','omega-plaque',()=>{location.href='../SEVEN_SEAS/07_LAB/seven-seas-host/index.html'}),
    button('رحلة أَثْرَان','omega-plaque',()=>go('side')));
   screen.append(links);
  }
  const list=el('div','cr-puzzle-grid');list.dataset.section=s.id;list.setAttribute('aria-label','ألغاز '+s.title);
  items.forEach((p,i)=>{const complete=won.has(p.id),recent=last?.id===p.id&&!complete;const row=button('','cr-puzzle-card',event=>openCard(event,p.id));row.dataset.warmPuzzle=p.id;row.dataset.state=complete?'done':recent?'recent':'ready';const art=gameArt(document,p.id);art.classList.add('cr-puzzle-icon');const label=el('strong','cr-puzzle-title',p.title);const copy=el('span','cr-stack cr-row-copy');copy.append(label);if(STAGE_CONFIG[p.id])copy.append(el('small','cr-stage-count',ar(STAGE_CONFIG[p.id].order.length)+' مرحلة'));row.append(art,copy);if(complete||recent){const state=el('span','cr-card-state');state.append(g5Icon(document,complete?'W03_STATE_COMPLETED_SEAL':'W03_STATE_IN_PROGRESS_RING','g5-state'));state.append(el('span','',complete?'مكتمل':'آخر لغز'));row.append(state)}const arrow=iconNode(document,'chevron-left');arrow.classList.add('cr-row-chevron');row.append(arrow);list.append(row)});
  if(!items.length)list.append(notice('لا توجد ألغاز متاحة في هذا القسم الآن.'));screen.append(list);warm({section:items.map(p=>p.id)});return;
 }
 if(page==='brain'){location.replace('../NEUROGENESIS/index.html');return}
 if(page==='journal'){screen.append(button('رجوع إلى الرحلة','back',()=>go('campaign')),head('دفتر الرحلة والأدلة','سجل الاكتشافات، مستقل عن إنجازات مكتبة الألغاز.'));const shelves=el('div','journal-shelves');for(const [title,description] of [['المشاهد','تظهر المشاهد التي اكتشفها اللاعب.'],['القرائن','تظهر الأدلة بعد تحقق شروط اكتشافها.'],['المقتنيات','تظهر مقتنياتك بعد اكتشافها.']]){const shelf=el('section','journal-shelf');shelf.append(el('h3','',title),el('p','muted',description),el('p','empty-state','لا توجد اكتشافات هنا بعد.'));shelves.append(shelf)}screen.append(shelves,notice('هذا الدفتر مستقل عن إنجازات المكتبة.'));return}
 if(page==='progress'){const p=visibleProgress();screen.append(head('دفتر التقدم','إنجازات مكتبة الألغاز العامة المسجلة على هذا الجهاز.'));if(progress.status!=='ok'){screen.append(notice('تعذر قراءة سجل التقدم.'));return}const summary=el('section','progress-summary cr-progress-hero');const stat=el('div','cr-stack');stat.append(el('strong','cr-metric',ar(p.completed.length)),el('span','','إنجاز مسجل'));summary.append(g5Icon(document,'W13_ICON_MASTERY_CROWN_HALL','g5-crown'),stat,el('p','muted',ar(p.total)+' لغزًا في فهرس المكتبة.'));screen.append(summary);const stats=titan.stats.summary();const activity=el('section','progress-summary');activity.append(el('h3','','نشاط المكتبة المحلي'));const metrics=el('div','cr-metrics');for(const [value,label] of [[stats.attempts,'محاولة مسجلة'],[Math.floor(stats.playMs/60000),'دقيقة تقديرية'],[stats.hints,'ضغطة تلميح']]){const m=el('div','cr-stack');m.append(el('strong','cr-metric',ar(value)),el('small','',label));metrics.append(m)}activity.append(metrics,el('p','muted','نشاطك على هذا الجهاز. الوقت تقديري، وعدد ضغطات التلميح لا يعني عرضه.'));screen.append(activity);if(p.completed.length){const list=el('ul','achievement-list g5-laurels');for(const item of p.completed){const li=el('li','');li.append(g5Icon(document,'W12_UI_VICTORY_LAUREL_SEAL','g5-laurel'),document.createTextNode(item.title));list.append(li)}screen.append(list)}else screen.append(notice('ابدأ أول لغز لتظهر إنجازاتك هنا.'));screen.append(el('h3','section-heading','تقدم المحطات'),notice('تقدم الرحلات مستقل عن المكتبة. ستظهر إنجازات المحطات عند توفر سجلها هنا.'));return}
}
scope.listen(document.querySelector('nav'),'click',e=>{const b=e.target.closest('[data-page]');if(b){const before=renderedRoute;go(b.dataset.page);if(before!==renderedRoute&&current!=='puzzle')navigationSound()}});
try{const getJSON=async(url)=>{const response=await fetch(url);if(!response.ok)throw Error('unavailable: '+url);return response.json()};const [ledger,packages,catalog,presentationData]=await Promise.all([getJSON('../04_PUZZLES/PUZZLE_REGISTRY.json'),getJSON('../04_PUZZLES/PACKAGE_MANIFESTS.json'),getJSON('./content/routes.json'),getJSON('./content/presentation.json').catch(()=>null)]);enginePackages=packages;for(const puzzle of packages.packages)if(/^\d{3}$/.test(puzzle.number))victoryNumbers.set(puzzle.id,puzzle.number);registerDragonWar(registry,ledger,{packages:enginePackages,importer:createVerifiedImporter({baseURL:'../'})});routes=validateCatalog(catalog);if(presentationData)try{presentation=validatePresentation(presentationData,routes)}catch(e){console.warn('G03 presentation fallback',e)}showRoute()}catch{
 // Do not leave the introductory overlay or dead navigation on a failed catalogue boot.
 document.querySelector('.omega-splash')?.remove();screen.inert=false;shellChrome(false);
 screen.dataset.crPage='boot-error';
 const failure=head('تعذر تحميل الفهرس','تحقق من الاتصال ثم أعد المحاولة.');failure.setAttribute('role','alert');
 screen.replaceChildren(failure,button('إعادة المحاولة','cr-primary',()=>location.reload()));
 screen.focus({preventScroll:true});
}
