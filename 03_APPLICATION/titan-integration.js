// TITAN II — central integration of TITAN modules into the real app shell.
// Settings (R04.25) + text (R04.20) + motion, local stats (R04.28), resume/recents (R04.29),
// startup self-check (R04.33), local backup/restore with preview (R04.32), shared components
// (R04.22/23). Player progress keys are never written here except through explicit restore.
import {createSettings} from '../02_CORE/settings.js';
import {singleFlight,planSmartPackages,smartNetworkAllowed,rankWarmCandidates,adaptivePolicy,cachedDisplay,createWarmGate} from './ui/efficiency.js';
import {confirmAction} from './ui/g5-dialog.js';
import {mountOfflineLibrary,mountStorageCenter,initFullDownload} from './ui/offline-library.js';
import {applyText} from '../02_CORE/text-settings.js';
import {createLocalStats,createResume} from '../02_CORE/player-experience.js';
import {runSelfCheck,createRepairer} from '../02_CORE/self-check.js';
import {exportBackup,inspectBackup} from '../02_CORE/backup.js';
import {inspectForRestore,restoreSafely} from './restore-transaction.js';
import {createRestoreGate} from './restore-gate.js';
import {createComponents} from './ui/components.js';
import {readBrainResults} from '../NEUROGENESIS/results.mjs';
import {createI18n} from '../02_CORE/i18n.js';
import {CATALOGS} from './i18n-catalog.js';

export function initTitan({storage,doc=document,win=window}){
 const safe=storage??{getItem:()=>null,setItem(){},removeItem(){},key:()=>null,length:0};
 const settings=createSettings({storage:safe}),restoreGate=createRestoreGate(createLocalStats({storage:safe})),stats=restoreGate.stats,resume=createResume({storage:safe});
 const ui=createComponents(doc);
 initFullDownload({doc,win});
 let performanceMode='smart';try{const saved=win.sessionStorage.getItem('mindlab6:session-performance');if(['smart','eco','off'].includes(saved))performanceMode=saved}catch{}
 const media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
 // A catalogue problem must never stop the app: fall back to Arabic-only chrome.
 let i18n;try{i18n=createI18n({catalogs:CATALOGS,lang:settings.get().lang})}catch(e){console.warn('i18n disabled',e?.message);i18n={t:k=>CATALOGS.ar[k]??k,dir:'rtl',lang:'ar',setLang(){return 'rtl'}}}
 function applyChrome(){const nav=doc.querySelector('nav');if(!nav)return;nav.dir=i18n.dir;nav.lang=i18n.lang;for(const b of nav.querySelectorAll('button[data-page]')){const k='nav.'+b.dataset.page;if(CATALOGS.ar[k]){const label=b.querySelector('.cr-nav-label');if(label)label.textContent=i18n.t(k);else b.textContent=i18n.t(k)}}}
 const writeDisplay=cachedDisplay((s,motion)=>{applyText(doc,s.text);doc.documentElement.dataset.textSize=s.text.scale>1?'large':'normal';doc.documentElement.dataset.motion=motion?'reduce':'full';doc.documentElement.dataset.contrast=s.contrast;});let priorLang=null;
 function apply(){const s=settings.get();const soundChoice=doc.querySelectorAll('input[type=radio][name=sound]');for(const input of soundChoice)input.checked=input.value===String(s.sound);if(priorLang!==s.lang){i18n.setLang(s.lang);applyChrome();priorLang=s.lang;}writeDisplay(s,settings.reducedMotion(media));}
 apply();settings.subscribe(apply);media?.addEventListener?.('change',apply);
 const checkNow=singleFlight(()=>runSelfCheck({storage:safe,saveKinds:{'mindlab6:progress:':x=>Array.isArray(x)||typeof x==='object'}}).catch(()=>({status:'unavailable',findings:[],repairs:[]})));
 doc.addEventListener('visibilitychange',()=>stats.visibility(!doc.hidden));win.addEventListener('pagehide',e=>{if(e.persisted)stats.visibility(false);else stats.stop()});
 // Keep keyboard focus visible above the fixed footer, without changing touch or tab order.
 let keyboardFocus=false;
 doc.addEventListener('pointerdown',()=>{keyboardFocus=false},{capture:true,passive:true});
 doc.addEventListener('keydown',event=>{
  if(['Tab','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(event.key)&&!event.altKey&&!event.ctrlKey&&!event.metaKey)keyboardFocus=true;
 },true);
 doc.addEventListener('focusin',event=>{
  const target=event.target,screen=target.closest?.('#screen[data-cr-page]'),page=screen?.dataset.crPage;
  if(!keyboardFocus||!screen||target===screen||target.closest('dialog,[role="dialog"]'))return;
  // Native focus scrolling only accounts for the viewport, not the sticky navigation.
  if(page!=='settings'){
   const list=['library','section','expeditions'].includes(page)&&target.matches('button:is(.search-item,.cr-puzzle-card)');
   const library=page==='library'&&target.matches('button:is(.cr-card,.journey-entry)');
   const campaign=page==='campaign'&&target.matches('button:is(.g5-world,.chapter,.journal-entry)');
   if(!list&&!library&&!campaign)return;
  }
  function reveal(){
   if(!keyboardFocus||screen.dataset.crPage!==page||doc.activeElement!==target)return;
   const bar=doc.querySelector('body > nav[aria-label="التنقل الرئيسي"]');
   if(!bar?.offsetHeight)return;
   const control=target.closest('label.ml-choice')??target,rect=control.getBoundingClientRect();
   const visibleBottom=Math.min(win.visualViewport?.height??win.innerHeight,bar.getBoundingClientRect().top);
   const hidden=rect.bottom+6-visibleBottom;
   if(rect.height>0&&hidden>0)win.scrollBy({top:Math.ceil(hidden),behavior:'instant'});
  }
  // Allow the browser to finish native focus scrolling before correcting any occlusion.
  win.setTimeout(reveal,0);
  win.requestAnimationFrame(reveal);
 });

 function renderSettings(screen,{head,notice,go,soundBinding}){
  const s=settings.get();
  screen.append(head('الإعدادات','تفضيلات العرض والبيانات المحفوظة على هذا الجهاز.'));
  const feedback=ui.status({text:''});const set=(patch)=>{const r=Object.hasOwn(patch,'sound')&&soundBinding?.migrationPending?{status:'migration-pending'}:settings.update(patch);feedback.textContent=r.status==='ok'?'تم حفظ الإعداد.':'تعذر حفظ الإعداد.';if(r.status!=='ok'){const actual=settings.get();for(const input of screen.querySelectorAll('input[type=radio]')){const value=input.name==='performance-mode'?performanceMode:input.name==='text'?actual.text.scale:actual[input.name];input.checked=input.value===String(value)}}};
  const display=doc.createElement('section');display.className='cr-settings-group';display.append(Object.assign(doc.createElement('h3'),{textContent:'العرض والقراءة'}));const previewText=doc.createElement('p');previewText.className='cr-type-preview';previewText.textContent='لكل لغز حكاية — مثال لحجم النص';display.append(previewText);screen.append(display);display.append(ui.choices({name:'text',label:'حجم النص',value:String(s.text.scale),options:[{value:'1',label:'عادي'},{value:'1.15',label:'كبير'},{value:'1.3',label:'أكبر'}],onChange:v=>set({text:{scale:+v}})}));
  const soundOptions=ui.choices({name:'sound',label:'صوت الألغاز في المكتبة',value:String(s.sound),options:[{value:'true',label:'تشغيل'},{value:'false',label:'كتم'}],onChange:v=>set({sound:v==='true'})});soundOptions.disabled=!!soundBinding?.migrationPending;const soundGroup=doc.createElement('section');soundGroup.className='cr-settings-group';soundGroup.append(Object.assign(doc.createElement('h3'),{textContent:'الصوت'}),soundOptions);if(soundOptions.disabled)soundGroup.append(ui.error('تعذر ترحيل تفضيل الصوت. أعد فتح التطبيق بعد التحقق من البيانات المحلية.'));
  display.append(ui.choices({name:'motion',label:'الحركة',value:s.motion,options:[{value:'system',label:'حسب إعداد الجهاز'},{value:'reduce',label:'تقليل الحركة'},{value:'full',label:'كاملة'}],onChange:v=>set({motion:v})}));
  display.append(ui.choices({name:'lang',label:i18n.t('settings.lang'),value:s.lang,options:[{value:'ar',label:'العربية'},{value:'en',label:'English'}],onChange:v=>set({lang:v})}),ui.status({text:i18n.t('settings.lang_note')}));
  display.append(ui.choices({name:'contrast',label:'التباين',value:s.contrast,options:[{value:'normal',label:'عادي'},{value:'high',label:'مرتفع'}],onChange:v=>set({contrast:v})}));screen.append(soundGroup);soundGroup.append(ui.choices({name:'effects',label:'مؤثرات التنقل والاحتفال في المكتبة',value:String(s.effects),options:[{value:'true',label:'تشغيل'},{value:'false',label:'إيقاف'}],onChange:v=>set({effects:v==='true'})}));soundGroup.append(ui.status({text:'الموسيقى والاهتزاز وسياسة التلميح ليست إعدادات عامة موحدة. مؤثرات الواجهة مستقلة عن الأصوات اللازمة لحل اللغز.'}));screen.append(ui.status({text:'تفضيلات العرض تخص فهارس المكتبة والبحار وأثران وألعاب العقل، وحجم النص في التجربة الشاملة. لا تغيّر هندسة لوحات اللعب. لكل عالم تفضيل صوت مستقل.'}));screen.append(feedback);
  const data=doc.createElement('section');data.className='titan-data cr-settings-group';data.append(Object.assign(doc.createElement('h3'),{textContent:'البيانات المحلية'}));
  const local=settings.localData();data.append(ui.status({text:`${local.length} سجلًا محفوظًا لهذا التطبيق على هذا الجهاز.`}));
  data.append(ui.button({label:'تنزيل نسخة احتياطية',variant:'quiet',onPress:()=>{try{const blob=new Blob([exportBackup({storage:safe})],{type:'application/json'});const a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download='mindlab6-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}catch{feedback.textContent='تعذر إنشاء النسخة الاحتياطية. تحقق من توفر التخزين المحلي.'}}}));
  const file=doc.createElement('input');file.type='file';file.id='cr-restore-file';file.accept='application/json,.json';file.setAttribute('aria-label','اختر ملف نسخة احتياطية');
  const preview=ui.status({text:''});
  // A failed rollback is not a dead end. Keep normal writes locked; expose only
  // read-only recovery export and a user-initiated reload.
  function showRecovery(result){
   const panel=doc.createElement('section');panel.className='cr-settings-group';panel.dataset.crRecovery='true';
   panel.append(head('تحتاج البيانات إلى مراجعة','تعذر التحقق من التراجع الكامل. لا يعني ذلك أن البيانات أُصلحت.'),ui.error('نزّل سجل الحماية قبل إعادة التحميل. لا تتابع اللعب قبل مراجعة البيانات.'));
   const status=ui.status({text:''});
   const exportButton=ui.button({label:'تنزيل سجل الحماية',onPress:()=>{try{const blob=new Blob([JSON.stringify(result.recovery,null,2)],{type:'application/json'});const a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download='mindlab6-restore-recovery.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);status.textContent='طُلب تنزيل سجل الحماية. هذا سجل استرداد يدوي وليس ملف استعادة عاديًا.'}catch{status.textContent='تعذر تنزيل السجل. لا تحذف بيانات التطبيق.'}}});
   const reloadButton=ui.button({label:'إعادة تحميل التطبيق',variant:'quiet',onPress:()=>win.location.reload()});
   panel.append(exportButton,reloadButton,status);screen.replaceChildren(panel);reloadButton.focus();
  }
  let selection=0,restoreButton=null;file.addEventListener('change',async()=>{const ticket=++selection;restoreButton?.remove();restoreButton=null;preview.textContent='';const f=file.files[0];if(!f)return;let text;try{text=await f.text()}catch{if(ticket===selection)preview.textContent='تعذر قراءة الملف.';return}if(ticket!==selection||!file.isConnected)return;const info=inspectForRestore(text,{storage:safe,inspect:inspectBackup});
   if(!info.ok){preview.textContent='لا يمكن استخدام هذا الملف: '+info.reason;return}
   const diff=info.preview.filter(p=>p.status!=='same');preview.textContent=`نسخة بتاريخ ${info.createdAt.slice(0,10)}: ${info.count} سجلًا، ${diff.length} مختلفًا عن الجهاز.`;
   restoreButton=ui.button({label:'استعادة (تُحفظ نسخة من بياناتك الحالية أولًا)',onPress:async()=>{if(ticket!==selection)return;if(restoreGate.isLocked())return;if(!await confirmAction({doc,win,tone:'warning',title:'استبدال بيانات هذا الجهاز؟',body:`سيُكتب ${diff.length} سجلًا مختلفًا من النسخة. تُحفظ نسخة حماية من بياناتك الحالية أولًا، ثم يلزم إعادة تحميل التطبيق.`,confirmLabel:'استعادة'}))return;if(ticket!==selection||restoreGate.isLocked())return;const r=restoreSafely(text,{storage:safe,inspect:inspectBackup});if(r.status==='restored'||r.status==='rollback-incomplete')restoreGate.lock();preview.textContent=r.status==='restored'?`تمت الاستعادة: ${r.written.length} سجلًا. أعد تحميل التطبيق قبل متابعة اللعب.`:r.status==='rollback-incomplete'?'تعذر التحقق من التراجع الكامل. احتفظ بسجل الحماية ولا تتابع اللعب قبل المراجعة.':'لم تتم الاستعادة: '+(r.reason??r.status);if(r.status==='restored'||r.status==='rollback-incomplete'){restoreButton?.remove();restoreButton=null;selection++;file.disabled=true;for(const b of doc.querySelectorAll('button,input,select,textarea'))b.disabled=true;for(const a of doc.querySelectorAll('a[href]')){a.removeAttribute('href');a.setAttribute('aria-disabled','true')}if(r.status==='restored')win.location.reload();else showRecovery(r)}}});preview.after(restoreButton);});
  data.append(Object.assign(doc.createElement('label'),{className:'ml-choice',htmlFor:'cr-restore-file',textContent:'استعادة من ملف '}),file,preview);
  screen.append(data);
  screen.append(ui.button({label:'مركز التحميل',onPress:()=>go('downloads')}));
  const report=doc.createElement('details');report.className='cr-settings-group cr-diagnostics';report.append(Object.assign(doc.createElement('summary'),{textContent:'الفحص الذاتي والصيانة'}));
  const out=ui.status({text:'افتح هذا القسم لإجراء الفحص.'});report.append(out);screen.append(report);
  let inspected=false;report.addEventListener('toggle',()=>{if(!report.open||inspected)return;inspected=true;out.textContent='جارٍ الفحص…';checkNow().then(check=>{if(!report.isConnected||restoreGate.isLocked())return;out.textContent=check.status==='ok'?'كل شيء سليم.':check.status==='attention'?`يحتاج انتباهًا: ${check.findings.filter(f=>f.status!=='ok').length} ملاحظة. لم يُحذف أي تقدم.`:'تعذر الفحص على هذا الجهاز.';
   for(const r of check.repairs)report.append(ui.button({label:'إصلاح آمن: نسخ السجل المتضرر للحجر',variant:'quiet',onPress:async()=>{if(restoreGate.isLocked())return;const a=await createRepairer({storage:safe}).apply(r);out.textContent=a.status==='applied'?'تم حفظ نسخة في الحجر. السجل الأصلي لم يُحذف.':'لم يُطبق الإصلاح.'}}))})});
  const brain=readBrainResults(safe),games=Object.keys(brain?.games??{}).length;
  screen.append(ui.status({text:games?`نتائج ألعاب العقل: ${games} لعبة مسجلة محليًا، منفصلة عن تقدم القصة.`:'لا نتائج لألعاب العقل بعد.'}));
 }
 function renderDownloads(screen,{head,go}){
  screen.append(head('مركز التحميل','نزّل التطبيق مرة واحدة أو اختر حزمًا محددة.'),ui.button({label:'العودة للإعدادات',variant:'quiet',onPress:()=>go('settings')}),mountOfflineLibrary({doc,win,ui,group:'full'}));
  const advanced=doc.createElement('details');advanced.className='cr-settings-group cr-download-advanced';advanced.append(Object.assign(doc.createElement('summary'),{textContent:'تحميل انتقائي وإدارة التخزين'}),mountOfflineLibrary({doc,win,ui}),...['seas','brain','athran'].map(group=>mountOfflineLibrary({doc,win,ui,group})),mountStorageCenter({doc,win,ui}));screen.append(advanced);
  const preload=doc.createElement('section');preload.className='cr-settings-group';preload.append(Object.assign(doc.createElement('h3'),{textContent:'التحميل الذكي'}),ui.status({text:'تجهيز آخر لغز والاختيارات القريبة واللغز التالي حسب الاستخدام، بحد أقصى 8 ميبيبايت للدفعة. يخفّ الحمل تلقائيًا عند ضعف الاتصال أو بطء الاستجابة، ويتوقف عند توفير البيانات.'}));preload.append(ui.choices({name:'performance-mode',label:'وضع التحميل لهذه الجلسة',value:performanceMode,options:[{value:'smart',label:'ذكي'},{value:'eco',label:'اقتصادي'},{value:'off',label:'إيقاف التحميل الاستباقي'}],onChange:v=>{if(!['smart','eco','off'].includes(v))return;performanceMode=v;cancelPreload();warmGate.clear();try{win.sessionStorage.setItem('mindlab6:session-performance',v)}catch{}}}),ui.status({text:'لا تؤثر هذه الأوضاع في التنزيل اليدوي أو اللعب دون اتصال. تفضيل الجلسة لا يغير سجلات الحفظ.'}));screen.append(preload);
 }
 // R04.14 offline + R04.09 bounded prefetch (not on save-data / 2g, at most 2 next puzzles).
 // G1: registration and update policy live in ./generation-client.js (started by app.js).
 let preloadTimer=null,replyTimer=null,channel=null,epoch=0;const warmGate=createWarmGate({now:()=>win.performance.now()});
 const cancelPreload=()=>{epoch++;if(preloadTimer!==null)win.clearTimeout(preloadTimer);if(replyTimer!==null)win.clearTimeout(replyTimer);preloadTimer=replyTimer=null;channel?.port1.close();channel=null;warmGate.cancel();try{win.navigator.serviceWorker?.controller?.postMessage({type:'smart-cancel'})}catch{}};
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)cancelPreload()});win.addEventListener('pagehide',cancelPreload);win.addEventListener('offline',cancelPreload);navConnectionListener();
 function navConnectionListener(){win.navigator.connection?.addEventListener?.('change',()=>{if(!smartNetworkAllowed(win.navigator))cancelPreload()})}
 function prefetchCandidates(packages,candidates,{slowFrames=false}={}){
  const nav=win.navigator,policy=adaptivePolicy(nav,{slowFrames,hidden:doc.hidden,mode:performanceMode});
  const ids=rankWarmCandidates(packages,candidates,policy.limit);
  if(!ids.length||!nav.serviceWorker?.controller){cancelPreload();return 0;}
  if(!warmGate.allow(ids))return 0;
  cancelPreload();warmGate.start(ids);const token=epoch;
  preloadTimer=win.setTimeout(()=>{
   preloadTimer=null;const next=adaptivePolicy(nav,{slowFrames,hidden:doc.hidden,mode:performanceMode});
   if(token!==epoch)return;
   if(!next.limit||!nav.serviceWorker?.controller){warmGate.cancel();return;}
   const selected=ids.slice(0,next.limit);warmGate.start(selected);
   try{
    const c=new win.MessageChannel();channel=c;
    const finish=success=>{if(token!==epoch)return;if(replyTimer!==null)win.clearTimeout(replyTimer);replyTimer=null;c.port1.close();channel=null;warmGate.finish(selected,success)};
    c.port1.onmessage=event=>finish(event.data?.status==='ok');
    replyTimer=win.setTimeout(()=>{finish(false);try{nav.serviceWorker.controller?.postMessage({type:'smart-cancel'})}catch{}},90000);
    nav.serviceWorker.controller.postMessage({type:'smart-prefetch',ids:selected},[c.port2]);
   }catch{cancelPreload();}
  },policy.delay);
  return ids.length;
 }
 function prefetchNext(packages,id,order,options){return prefetchCandidates(packages,{next:planSmartPackages(packages,id,order)},options)}
 return Object.freeze({settings,stats,resume,ui,renderSettings,renderDownloads,prefetchNext,prefetchCandidates,cancelPreload,selfCheck:checkNow,restoreLocked:restoreGate.isLocked});
}
