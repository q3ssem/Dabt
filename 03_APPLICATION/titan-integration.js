// TITAN II — central integration of TITAN modules into the real app shell.
// Settings (R04.25) + text (R04.20) + motion, local stats (R04.28), resume/recents (R04.29),
// startup self-check (R04.33), local backup/restore with preview (R04.32), shared components
// (R04.22/23). Player progress keys are never written here except through explicit restore.
import {createSettings} from '../02_CORE/settings.js';
import {applyText} from '../02_CORE/text-settings.js';
import {createLocalStats,createResume} from '../02_CORE/player-experience.js';
import {runSelfCheck,createRepairer} from '../02_CORE/self-check.js';
import {exportBackup,inspectBackup,restoreBackup} from '../02_CORE/backup.js';
import {createComponents} from './ui/components.js';
import {readBrainResults} from '../NEUROGENESIS/results.mjs';
import {createI18n} from '../02_CORE/i18n.js';
import {CATALOGS} from './i18n-catalog.js';

export function initTitan({storage,doc=document,win=window}){
 const safe=storage??{getItem:()=>null,setItem(){},removeItem(){},key:()=>null,length:0};
 const settings=createSettings({storage:safe}),stats=createLocalStats({storage:safe}),resume=createResume({storage:safe});
 const ui=createComponents(doc);
 const media=win.matchMedia?.('(prefers-reduced-motion: reduce)');
 // A catalogue problem must never stop the app: fall back to Arabic-only chrome.
 let i18n;try{i18n=createI18n({catalogs:CATALOGS,lang:settings.get().lang})}catch(e){console.warn('i18n disabled',e?.message);i18n={t:k=>CATALOGS.ar[k]??k,dir:'rtl',lang:'ar',setLang(){return 'rtl'}}}
 function applyChrome(){const nav=doc.querySelector('nav');if(!nav)return;nav.dir=i18n.dir;nav.lang=i18n.lang;for(const b of nav.querySelectorAll('button[data-page]')){const k='nav.'+b.dataset.page;if(CATALOGS.ar[k])b.textContent=i18n.t(k)}}
 function apply(){const s=settings.get();i18n.setLang(s.lang);applyChrome();applyText(doc,s.text);doc.documentElement.dataset.motion=settings.reducedMotion(media)?'reduce':'full';doc.documentElement.dataset.contrast=s.contrast;}
 apply();settings.subscribe(apply);
 let check={status:'pending',findings:[],repairs:[]};
 const checking=runSelfCheck({storage:safe,saveKinds:{'mindlab6:progress:':x=>Array.isArray(x)||typeof x==='object'}}).then(r=>check=r).catch(()=>check={status:'unavailable',findings:[],repairs:[]});
 doc.addEventListener('visibilitychange',()=>stats.visibility(!doc.hidden));

 function renderSettings(screen,{head,notice,go}){
  const s=settings.get();
  screen.append(head('الإعدادات','تفضيلات العرض والبيانات المحفوظة على هذا الجهاز.'));
  const set=(patch)=>{const r=settings.update(patch);if(r.status!=='ok')screen.append(ui.error('تعذر حفظ الإعداد.'));};
  screen.append(ui.choices({name:'text',label:'حجم النص',value:String(s.text.scale),options:[{value:'1',label:'عادي'},{value:'1.15',label:'كبير'},{value:'1.3',label:'أكبر'}],onChange:v=>set({text:{scale:+v}})}));
  screen.append(ui.choices({name:'motion',label:'الحركة',value:s.motion,options:[{value:'system',label:'حسب إعداد الجهاز'},{value:'reduce',label:'تقليل الحركة'},{value:'full',label:'كاملة'}],onChange:v=>set({motion:v})}));
  /* ISS-015: English covers the navigation only, so the choice is offered only to bring a player who already picked it back to Arabic */
  if(s.lang!=='ar')screen.append(ui.choices({name:'lang',label:i18n.t('settings.lang'),value:s.lang,options:[{value:'ar',label:'العربية'},{value:'en',label:'English'}],onChange:v=>set({lang:v})}),ui.status({text:i18n.t('settings.lang_note')}));
  screen.append(ui.choices({name:'contrast',label:'التباين',value:s.contrast,options:[{value:'normal',label:'عادي'},{value:'high',label:'مرتفع'}],onChange:v=>set({contrast:v})}));
  const data=doc.createElement('section');data.className='titan-data';data.append(Object.assign(doc.createElement('h3'),{textContent:'البيانات المحلية'}));
  const local=settings.localData();data.append(ui.status({text:`${local.length} سجلًا محفوظًا لهذا التطبيق على هذا الجهاز.`}));
  data.append(ui.button({label:'تنزيل نسخة احتياطية',variant:'quiet',onPress:()=>{const blob=new Blob([exportBackup({storage:safe})],{type:'application/json'});const a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download='mindlab6-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}}));
  const file=doc.createElement('input');file.type='file';file.accept='application/json,.json';file.setAttribute('aria-label','اختر ملف نسخة احتياطية');
  const preview=ui.status({text:''});
  file.addEventListener('change',async()=>{const f=file.files[0];if(!f)return;const text=await f.text();const info=inspectBackup(text,{storage:safe});
   if(!info.ok){preview.textContent='لا يمكن استخدام هذا الملف: '+info.reason;return}
   const diff=info.preview.filter(p=>p.status!=='same');preview.textContent=`نسخة بتاريخ ${info.createdAt.slice(0,10)}: ${info.count} سجلًا، ${diff.length} مختلفًا عن الجهاز.`;
   preview.after(ui.button({label:'استعادة (تُحفظ نسخة من بياناتك الحالية أولًا)',onPress:()=>{const r=restoreBackup(text,{storage:safe});preview.textContent=r.status==='restored'?`تمت الاستعادة: ${r.written.length} سجلًا. أعد فتح التطبيق.`:'لم تتم الاستعادة: '+(r.reason??r.status)}}));});
  data.append(Object.assign(doc.createElement('label'),{className:'ml-choice',textContent:'استعادة من ملف '}),file,preview);
  screen.append(data);
  const report=doc.createElement('section');report.append(Object.assign(doc.createElement('h3'),{textContent:'الفحص الذاتي'}));
  const out=ui.status({text:'جارٍ الفحص…'});report.append(out);screen.append(report);
  checking.then(()=>{out.textContent=check.status==='ok'?'كل شيء سليم.':check.status==='attention'?`يحتاج انتباهًا: ${check.findings.filter(f=>f.status!=='ok').length} ملاحظة. لم يُحذف أي تقدم.`:'تعذر الفحص على هذا الجهاز.';
   for(const r of check.repairs)report.append(ui.button({label:'إصلاح آمن: نسخ السجل المتضرر للحجر',variant:'quiet',onPress:async()=>{const a=await createRepairer({storage:safe}).apply(r);out.textContent=a.status==='applied'?'تم حفظ نسخة في الحجر. السجل الأصلي لم يُحذف.':'لم يُطبق الإصلاح.'}}))});
  const brain=readBrainResults(safe),games=Object.keys(brain.games).length;
  screen.append(ui.status({text:games?`نتائج ألعاب العقل: ${games} لعبة مسجلة محليًا، منفصلة عن تقدم القصة.`:'لا نتائج لألعاب العقل بعد.'}));
 }
 // R04.14 offline + R04.09 bounded prefetch (not on save-data / 2g, at most 2 next puzzles).
 if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('../sw.js',{scope:'../'}).then(r=>navigator.onLine&&r.update()).catch(()=>{});// explicit update check each load (register() alone does not re-check)
 function prefetchNext(packages,id,order){
  const c=navigator.connection;if(c?.saveData||/2g/.test(c?.effectiveType??'')||!navigator.serviceWorker?.controller)return 0;
  const i=order.indexOf(id),next=order.slice(i+1,i+3),urls=[];
  for(const n of next){const p=packages.find(x=>x.id===n);if(p)urls.push(...p.code.map(f=>'../'+f.path))}
  navigator.serviceWorker.controller.postMessage({type:'prefetch',urls});return urls.length;
 }
 return Object.freeze({settings,stats,resume,ui,renderSettings,prefetchNext,selfCheck:()=>checking.then(()=>check)});
}
