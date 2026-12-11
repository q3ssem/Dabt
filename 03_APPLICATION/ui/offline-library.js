import {confirmAction} from './g5-dialog.js';
// SMART PRELOAD R02 — explicit foreground library download.
// All progress is derived from verified cache membership, not optimistic counters.
const MiB=1024*1024;
const mb=n=>(n/1e6).toFixed(1)+' MB';
// Sizes, counts and percentages are left-to-right runs inside right-to-left Arabic sentences. Each one is
// isolated (<bdi dir="ltr">) so the bidi algorithm cannot reorder "266.2 MB" or "0 / 3093" across the
// sentence. textContent stays exactly the same string as before. Plain strings (dialogs) use the
// Unicode isolates LRI…PDI for the same reason.
const LTR=v=>({ltr:String(v)});
function measure(el,parts){const doc=el.ownerDocument;el.replaceChildren(...parts.map(p=>{if(typeof p==='string')return p;const b=doc.createElement('bdi');b.dir='ltr';b.textContent=p.ltr;return b}))}
const iso=t=>'\u2066'+t+'\u2069';
/* G5 · W03.08: while the device is offline no download action is offered; a calm offline cloud and a
   non-actionable notice take its place, and the action returns by itself when the connection does. */
const OFFLINE_CLOUD=new URL('./art/g5/W03_STATE_OFFLINE_CLOUD.webp',import.meta.url).href;
function offlineNote(doc,win,onChange){
 const n=doc.createElement('p');n.className='g5-offline-note';n.setAttribute('role','status');n.dataset.offlineNote='1';
 const i=doc.createElement('img');i.src=OFFLINE_CLOUD;i.alt='';i.width=40;i.height=40;n.append(i,doc.createTextNode('لا يوجد اتصال الآن. يتاح التنزيل عند عودة الاتصال، والملفات المنزّلة تبقى متاحة.'));
 const sync=()=>{if(!n.isConnected&&n.dataset.mounted){win.removeEventListener('online',sync);win.removeEventListener('offline',sync);return}n.hidden=win.navigator.onLine!==false;onChange()};
 win.addEventListener('online',sync);win.addEventListener('offline',sync);win.queueMicrotask(()=>{n.dataset.mounted='1';sync()});n.hidden=win.navigator.onLine!==false;return n;
}
export function storageEnough(estimate,remaining){
 if(!Number.isFinite(estimate?.quota)||!Number.isFinite(estimate?.usage))return null;
 return estimate.quota-estimate.usage>=Math.max(0,remaining)+8*MiB;
}
export function offlinePercent(s){return s?.totalFiles>0?Math.floor(100*s.readyFiles/s.totalFiles):0}
const REASONS={
 'no-controller':'عامل الخدمة لا يتحكم بهذه الصفحة بعد.',
 'worker-timeout':'انتهت مهلة انتظار رد عامل الخدمة.',
 'worker-message-failed':'تعذر إرسال الطلب إلى عامل الخدمة.',
 'package-index-missing':'فهرس حزم المكتبة غائب من تخزين هذا الجيل.',
 'package-index-invalid':'فهرس حزم المكتبة غير صالح.',
 'world-index-missing':'فهرس العوالم غائب من تخزين هذا الجيل.',
 'world-index-invalid':'فهرس العوالم غير صالح.',
 'cache-access-denied':'رفض المتصفح الوصول إلى التخزين المؤقت.',
 'cache-read-failed':'تعذرت قراءة قائمة الملفات من التخزين المؤقت.',
 'inventory-read-failed':'تعذرت قراءة فهرس الحزمة أو قائمة ملفاتها.',
 'overview-read-failed':'تعذر جمع بيانات التخزين.',
 'download-failed':'تعذرت قراءة الحزمة أو كتابة دفعة التنزيل.',
 'member-integrity':'الملف المستلم لا يطابق بصمة الجيل.',
 'network-request-failed':'تعذر جلب ملف مطلوب من الخادم.',
 quota:'بلغ التخزين الحد المتاح.',
 busy:'هناك عملية تنزيل أو فحص جارية.'
};
function explain(code,fallback){
 if(REASONS[code])return REASONS[code];
 if(/^http-\d{3}$/.test(code??''))return 'رد الخادم بالحالة '+code.slice(5)+'.';
 return fallback;
}
function checked(result){if(result?.status!=='ok')throw Error(result?.reason??result?.status??'invalid-reply');return result;}
function ask(win,type,group='library',extra={},timeout=12000,onProgress){
 return new Promise((resolve,reject)=>{
  const worker=win.navigator.serviceWorker?.controller;
  if(!worker){reject(Error('no-controller'));return;}
  const channel=new win.MessageChannel();let timer;
  const close=()=>{win.clearTimeout(timer);channel.port1.close()};
  timer=win.setTimeout(()=>{close();reject(Error('worker-timeout'))},timeout);
  channel.port1.onmessage=e=>{if(e.data?.event==='progress'){onProgress?.(e.data.state);return}close();resolve(e.data)};
  try{worker.postMessage({type,group,...extra},[channel.port2])}catch(error){close();reject(Error('worker-message-failed',{cause:error}))}
 });
}

// R11: full installation belongs to the document session, not a settings panel.
const FULL_INTENT='mindlab-download-intent:r11';
const fullControllers=new WeakMap();
export function initFullDownload({doc=document,win=window}={}){
 if(fullControllers.has(win))return fullControllers.get(win);
 let state=null,running=false,desired=false,reading=false,notice='',panel=null,drawPanel=null,retry=null;
 function readIntent(){try{return win.localStorage.getItem(FULL_INTENT)==='1'}catch{return desired}}
 function setIntent(value){desired=value;try{if(value)win.localStorage.setItem(FULL_INTENT,'1');else win.localStorage.removeItem(FULL_INTENT)}catch{}}
 desired=readIntent();
 const badge=doc.createElement('a');badge.className='cr-download-live';badge.href=new URL('../index.html#downloads',import.meta.url).href;badge.hidden=true;
 badge.setAttribute('aria-label','مركز التحميل — تقدم التنزيل');const caption=doc.createElement('span'),track=doc.createElement('span'),fill=doc.createElement('span');
 track.className='cr-download-track';track.append(fill);badge.append(caption,track);
 (doc.querySelector('main')??doc.body.firstElementChild)?.before(badge);
 function draw(){
  const pct=offlinePercent(state);
  badge.hidden=!(desired||running);measure(caption,[(running?'جارٍ التنزيل':'التنزيل محفوظ')+' · ',LTR(pct+'%'),...(state?[' · ',LTR(mb(state.readyBytes)+' / '+mb(state.totalBytes))]:[])]);fill.style.inlineSize=pct+'%';
  if(panel?.isConnected)drawPanel?.({state,running,desired,reading,notice});
 }
 function clearRetry(){if(retry!==null){win.clearTimeout(retry);retry=null}}
 function schedule(ms=0){clearRetry();if(desired&&!doc.hidden&&win.navigator.onLine!==false)retry=win.setTimeout(()=>{retry=null;void run()},ms)}
 async function scan(){
  if(running||reading)return state;
  reading=true;notice='جارٍ فحص الملفات المحققة…';draw();
  try{state=checked(await ask(win,'library-offline-status','full'));if(state.complete){setIntent(false);notice='اكتمل تنزيل التطبيق بالكامل.'}else notice='يمكن استكمال الملفات المتبقية.'}
  catch(e){state=null;notice=explain(e.message,'تعذر فحص الملفات المحققة.')}
  finally{reading=false;draw();if(desired&&!running)schedule()}
  return state;
 }
 async function start(){
  if(running||reading)return;
  await scan();
  if(!state||state.complete||win.navigator.onLine===false)return;
  if(!await confirmAction({doc,win,title:'تنزيل الملفات المتبقية',body:'الحجم: '+iso(mb(state.remainingStorageBytes??state.totalBytes-state.readyBytes))+'. أبقِ التطبيق مفتوحًا حتى انتهاء التنزيل.',confirmLabel:'تنزيل'}))return;
  try{await win.navigator.storage?.persist?.()}catch{}
  setIntent(true);draw();void run();
 }
 function pause(){setIntent(false);clearRetry();notice=running?'سيُوقف التنزيل بعد الدفعة الحالية.':'التنزيل متوقف؛ الملفات محفوظة.';draw()}
 async function run(){
  if(running||reading||!desired||doc.hidden||win.navigator.onLine===false)return;
  if(!win.navigator.serviceWorker?.controller){notice='بانتظار عامل الخدمة…';draw();schedule(1500);return}
  running=true;let conservative=false,busyCount=0,stalls=0;draw();
  try{
   state=checked(await ask(win,'library-offline-status','full'));draw();
   let estimate=null;try{estimate=await win.navigator.storage?.estimate?.()}catch{}
   if(storageEnough(estimate,state.remainingStorageBytes??state.totalBytes-state.readyBytes)===false){setIntent(false);notice='المساحة المتاحة غير كافية.';return}
   while(desired&&!doc.hidden&&win.navigator.onLine!==false&&!state.complete){
    const connection=win.navigator.connection,fast=doc.querySelector('[data-full-offline]')&&!doc.body.classList.contains('playing-puzzle')&&!connection?.saveData&&!['slow-2g','2g','3g'].includes(connection?.effectiveType)&&!(win.navigator.deviceMemory>0&&win.navigator.deviceMemory<4)&&!conservative;
    const prior=state.readyFiles;notice='جارٍ تنزيل الملفات والتحقق منها…';draw();
    const result=await ask(win,'library-offline-batch','full',{mode:fast?'fast':'safe',progress:true},90000,p=>{state=p;draw()});
    if(result.status==='busy'){if(++busyCount>120){notice='هناك عملية أخرى. أعد المحاولة.';setIntent(false);break}await new Promise(r=>win.setTimeout(r,750));continue}
    busyCount=0;
    if(result.status==='refused'&&doc.hidden)break;
    if(!Number.isFinite(result.readyFiles))throw Error(result.reason??result.status);
    state=result;draw();
    if(state.complete)break;
    if(result.status==='quota'){setIntent(false);notice='بلغ التخزين الحد المتاح.';break}
    if(result.status==='partial')conservative=true;
    if(!['ok','partial'].includes(result.status)||state.readyFiles<=prior){
     if(result.status==='partial'&&++stalls<=3&&desired&&!doc.hidden){conservative=true;notice='إعادة محاولة الملفات المتعثرة ('+stalls+'/3)…';draw();await new Promise(r=>win.setTimeout(r,stalls*1000));continue}
     setIntent(false);const f=result.failures?.[0];notice='تعذر إكمال بعض الملفات. '+(f?explain(f.reason,f.reason)+' — '+f.path:'استكمل عند استقرار الاتصال.');break
    }
    stalls=0;
    await new Promise(r=>win.setTimeout(r,100));
   }
   if(state?.complete){setIntent(false);notice='اكتمل تنزيل التطبيق بالكامل.'}
   else if(!desired&&notice.startsWith('جارٍ'))notice='التنزيل متوقف؛ الملفات محفوظة.';
   else if(doc.hidden||win.navigator.onLine===false)notice='التنزيل محفوظ؛ يُستكمل تلقائيًا عند العودة.';
  }catch(e){notice=explain(e.message,'انقطع التنزيل؛ الملفات المكتملة محفوظة.');if(!doc.hidden&&win.navigator.onLine!==false)setIntent(false)}
  finally{running=false;draw()}
 }
 function wake(){desired=readIntent();draw();if(desired)schedule()}
 doc.addEventListener('visibilitychange',wake);win.addEventListener('pageshow',wake);win.addEventListener('online',wake);
 win.addEventListener('storage',e=>{if(e.key===FULL_INTENT||e.key===null)wake()});
 win.navigator.serviceWorker?.addEventListener('controllerchange',wake);
 const controller={attach(p,render){panel=p;drawPanel=render;draw();if(!running)void scan()},scan,start,pause};
 fullControllers.set(win,controller);wake();return controller;
}
function mountFullDownload({doc,win,ui}){
 const ctrl=initFullDownload({doc,win}),panel=doc.createElement('section');panel.className='cr-settings-group';panel.dataset.fullOffline='1';
 const h=doc.createElement('h3');h.textContent='تحميل التطبيق بالكامل دون إنترنت';
 const meter=doc.createElement('p'),status=ui.status({text:''});status.dataset.offlineStatus='1';
 const progress=ui.progress({value:0,max:100,label:'تقدم تنزيل التطبيق بالكامل'});progress.dataset.offlineProgress='1';
 const scan=ui.button({label:'فحص الملفات',variant:'quiet',onPress:()=>ctrl.scan()});
 const start=ui.button({label:'تنزيل / استكمال التطبيق بالكامل',onPress:()=>ctrl.start()});start.dataset.g5Icon='download';
 const stop=ui.button({label:'إيقاف بعد الدفعة الحالية',variant:'quiet',onPress:()=>ctrl.pause()});
 const offline=offlineNote(doc,win,()=>{if(panel.isConnected&&lastPaint)paint(lastPaint)});
 panel.append(h,offline,ui.status({text:'يمكنك مغادرة مركز التحميل. يستمر التنزيل في التطبيق المفتوح ويُستكمل عند العودة إذا علّقه النظام.'}),progress,meter,status,ui.toolbar([scan,start,stop],'إدارة تنزيل التطبيق بالكامل'));
 const paint=args=>{const {state,running,desired,reading,notice}=args;lastPaint=args;const pct=offlinePercent(state);if(state)measure(meter,[LTR(mb(state.readyBytes)),' من ',LTR(mb(state.totalBytes)),' · ',LTR(state.readyFiles+' / '+state.totalFiles),' ملف · ',LTR(pct+'%')]);else meter.textContent='بانتظار الفحص…';progress.setAttribute('aria-valuenow',String(pct));progress.firstElementChild.style.inlineSize=pct+'%';status.textContent=notice;scan.disabled=running||reading;start.disabled=running||reading||desired||!!state?.complete||win.navigator.onLine===false;stop.disabled=!desired;};let lastPaint=null;
 win.queueMicrotask(()=>{if(panel.isConnected)ctrl.attach(panel,paint)});
 return panel;
}

export function mountOfflineLibrary({doc,win,ui,group='library'}){
 if(group==='full')return mountFullDownload({doc,win,ui});
 const labels={full:'التطبيق بالكامل',library:'المكتبة',seas:'البحار السبعة',brain:'ألعاب العقل',athran:'أسرار أثران'};
 const label=labels[group];if(!label)throw Error('unknown download group');
 const panel=doc.createElement('section');panel.className='cr-settings-group';if(group==='full')panel.dataset.fullOffline='1';else if(group==='library')panel.dataset.offlineLibrary='1';else panel.dataset.offlineWorld=group;
 const h=doc.createElement('h3');h.textContent='تحميل '+label+' دون إنترنت';
 const description=ui.status({text:group==='full'?'تنزيل المكتبة والبحار السبعة وألعاب العقل وأسرار أثران بزر واحد. يُستكمل من الملفات المحققة سابقًا دون تكرار الأصول المشتركة. أبقِ التطبيق مفتوحًا حتى انتهاء التنزيل.':group==='library'?'77 لغزًا ظاهرًا. التنزيل اختياري ويعمل أثناء بقاء هذه الصفحة مفتوحة. يظهر الحجم الفعلي بعد الفحص.':'حزمة مستقلة؛ يظهر حجمها الفعلي بعد الفحص. يُستكمل التنزيل من الملفات المحققة سابقًا.'});
 const status=ui.status({text:'افحص الملفات المخزنة أولًا.'});status.dataset.offlineStatus='1';
 const progress=ui.progress({value:0,max:100,label:'تقدم تنزيل '+label});progress.dataset.offlineProgress='1';
 const meter=doc.createElement('p');meter.textContent='لم يُفحص التخزين بعد.';
 let state=null,running=false,paused=false;
 const scan=ui.button({label:'فحص الملفات',variant:'quiet',onPress:()=>refresh()});
 const start=ui.button({label:'تنزيل / استكمال '+label,disabled:group!=='full',onPress:()=>download()});start.dataset.g5Icon='download';
 const stop=ui.button({label:'إيقاف بعد الدفعة الحالية',variant:'quiet',disabled:true,onPress:()=>{paused=true;status.textContent='جارٍ إيقاف التنزيل بعد انتهاء الدفعة الحالية…';stop.disabled=true;}});
 function setControls(){scan.disabled=running;start.disabled=running||(!state&&group!=='full')||!!state?.complete||win.navigator.onLine===false;stop.disabled=!running||paused;}
 function render(s){state=s;panel.dataset.g5Ready=s?.complete?'1':'';const pct=offlinePercent(s);measure(meter,[LTR(mb(s.readyBytes)),' من ',LTR(mb(s.totalBytes)),' · ',LTR(s.readyFiles+' / '+s.totalFiles),' ملف · ',LTR(pct+'%')]);progress.setAttribute('aria-valuenow',String(pct));progress.firstElementChild.style.inlineSize=pct+'%';setControls();}
 async function refresh(){
  if(running)return;
  scan.disabled=start.disabled=true;status.textContent='جارٍ فحص الملفات المحققة…';
  try{const s=checked(await ask(win,'library-offline-status',group));render(s);status.textContent=s.complete?'كل ملفات الحزمة المحددة مخزنة ومحققة.':'يمكن تنزيل الملفات المتبقية. حافظ على اتصال مستقر.';}
  catch(error){state=null;meter.textContent='حالة الملفات غير معروفة.';status.textContent=explain(error.message,'تعذر فحص الحزمة. شغّل تشخيص التخزين في الإعدادات.');}
  finally{setControls()}
 }
 async function download(){
  if(running||state?.complete)return;
  if(group==='full'){await refresh();}
  if(running||!state||state.complete)return;
  if(win.navigator.onLine===false){status.textContent='اتصل بالإنترنت لاستكمال التنزيل.';return;}
  const remaining=state.remainingStorageBytes??(state.totalBytes-state.readyBytes);
  if(!await confirmAction({doc,win,title:'تنزيل الملفات المتبقية',body:'الحجم: '+iso(mb(remaining))+'. يفضّل استخدام '+iso('Wi-Fi')+'.',confirmLabel:'تنزيل'}))return;
  running=true;paused=false;let conservative=false;setControls();
  try{
   let estimate=null;try{if(group==='full')await win.navigator.storage?.persist?.();estimate=await win.navigator.storage?.estimate?.()}catch{}
   if(storageEnough(estimate,remaining)===false){status.textContent='المساحة المقدرة غير كافية. حرر مساحة على الجهاز ثم أعد المحاولة.';return;}
   while(panel.isConnected&&!doc.hidden&&!paused&&win.navigator.onLine!==false&&!state.complete){
    status.textContent='جارٍ تنزيل والتحقق من الدفعة التالية…';
    const connection=win.navigator.connection;
    const fast=group==='full'&&!connection?.saveData&&!['slow-2g','2g','3g'].includes(connection?.effectiveType)&&!(win.navigator.deviceMemory>0&&win.navigator.deviceMemory<4)&&!conservative;
    const result=await ask(win,'library-offline-batch',group,{mode:fast?'fast':'safe'},90000);
    if(result.status==='partial'||result.status==='busy')conservative=true;
    if(result.status==='busy'){status.textContent='هناك دفعة تحميل أخرى جارية. أعد الاستكمال بعد انتهائها.';break;}
    if(!Number.isFinite(result.readyFiles))throw Error(result.reason??'download-failed');
    const prior=state.readyFiles;render(result);
    if(result.complete){status.textContent='اكتمل تنزيل ملفات الحزمة المحددة. قد يحذف النظام التخزين المؤقت عند ضغط المساحة.';break;}
    if(result.status==='quota'){status.textContent='وصل التخزين إلى الحد المتاح. تم الاحتفاظ بالملفات السليمة.';break;}
    if((result.status!=='ok'&&result.status!=='partial')||result.readyFiles<=prior){status.textContent='توقفت الدفعة بسبب تعذر بعض الملفات. أعد الاستكمال عند استقرار الاتصال.';break;}
    // Give the user interface a chance to paint and accept pause before another batch.
    await new Promise(resolve=>win.setTimeout(resolve,100));
   }
   if(paused||doc.hidden||!panel.isConnected||win.navigator.onLine===false){if(!state.complete)status.textContent='التنزيل متوقف؛ الملفات المكتملة محفوظة للاستكمال.';}
  }catch(error){status.textContent=explain(error.message,'انقطع التنزيل.')+' أعد الفحص ثم استكمل؛ الملفات السليمة محفوظة.';}
  finally{running=false;paused=false;setControls()}
 }
 panel.append(h,description,progress,meter,status,offlineNote(doc,win,()=>{if(panel.isConnected)setControls()}),ui.toolbar([scan,start,stop],'إدارة تنزيل '+label));
 if(group==='full'){const note=ui.status({text:'على الآيفون: أضف التطبيق إلى الشاشة الرئيسية من Safari ثم افتحه من الأيقونة وأكمل التنزيل داخل التطبيق. قد يحذف النظام التخزين عند ضغط المساحة.'});panel.append(note);}
 return panel;
}

const GROUP_LABELS={library:'المكتبة',seas:'البحار السبعة',brain:'ألعاب العقل',athran:'أسرار أثران'};
export function mountStorageCenter({doc,win,ui}){
 const panel=doc.createElement('section');panel.className='cr-settings-group';panel.dataset.storageCenter='1';
 const h=doc.createElement('h3');h.textContent='مركز إدارة التخزين';
 const note=ui.status({text:'إدارة الحزم المخزنة دون المساس بالحفظ أو التقدم. المساحة المعروضة لبيانات الجيل الحالي؛ قد يحتفظ المتصفح بنسخ أخرى.'});
 const summary=ui.status({text:'اضغط فحص المساحة لعرض التفاصيل.'});summary.dataset.storageSummary='1';
 const status=ui.status({text:''});status.dataset.storageStatus='1';
 const rows=doc.createElement('div');rows.className='cr-settings-group';
 let busy=false,last=null;
 const scan=ui.button({label:'فحص المساحة',variant:'quiet',onPress:()=>refresh()});
 function controls(){scan.disabled=busy;for(const b of rows.querySelectorAll('button'))b.disabled=busy||b.dataset.empty==='1';}
 function render(data){
  last=data;
  measure(summary,['بيانات الحزم: ',LTR(mb(data.physicalBytes)),' · وفر التوحيد: ',LTR(mb(data.savedBytes)),...(data.estimate?[' · استخدام النطاق المقدر: ',LTR(mb(data.estimate.usage)),' من ',LTR(mb(data.estimate.quota))]:[' · تقدير مساحة النطاق غير متاح.'])]);
  rows.replaceChildren();
  for(const group of data.groups){
   const box=doc.createElement('section');box.className='cr-settings-group';
   const title=doc.createElement('h4');title.textContent=GROUP_LABELS[group.group];
   const line=doc.createElement('p');measure(line,[LTR(offlinePercent(group)+'%'),' جاهز · ',LTR(mb(group.readyBytes)),' حجم منطقي · ',LTR(mb(group.releasableBytes)),' بيانات قابلة للتحرير']);
   const del=ui.button({label:'إزالة تنزيلات '+GROUP_LABELS[group.group],variant:'quiet',onPress:()=>remove(group.group)});
   del.dataset.empty=group.releasablePaths?'0':'1';del.dataset.storageRemove=group.group;
   box.append(title,line,del);rows.append(box);
  }
  controls();
 }
 async function refresh(){
  if(busy)return;busy=true;controls();status.textContent='جارٍ فحص بيانات التخزين…';
  try{const result=await ask(win,'storage-overview');if(result.status==='busy'){status.textContent='هناك عملية تنزيل أو فحص جارية. أعد المحاولة.';return;}render(checked(result));status.textContent='تم الفحص. الملفات المشتركة محمية.';}
  catch(error){status.textContent=explain(error.message,'تعذر فحص التخزين. شغّل التشخيص لعرض حالة العامل.');}
  finally{busy=false;controls();}
 }
 async function remove(group){
  if(busy||!panel.isConnected||doc.hidden)return;
  const data=last?.groups.find(x=>x.group===group);if(!data?.releasablePaths)return;
  if(!await confirmAction({doc,win,tone:'warning',title:'إزالة تنزيلات '+GROUP_LABELS[group]+'؟',body:'ستُحذف ملفات هذه الحزمة من الجهاز. يبقى الحفظ والتقدم والملفات المشتركة، ويمكن التنزيل مجددًا.',confirmLabel:'إزالة التنزيلات'}))return;
  busy=true;controls();status.textContent='جارٍ تحرير تنزيلات الحزمة المحددة…';
  try{const result=await ask(win,'storage-remove-group',group,{confirmed:true},90000);if(result.status==='busy'){status.textContent='هناك تنزيل أو فحص جارٍ؛ لم يتم الحذف.';return;}if(result.status!=='ok')throw Error('remove incomplete');render(result.overview);status.textContent='تمت إزالة الملفات الخاصة بالحزمة. أعد فحص تنزيلاتها لتحديث حالة التنزيل.';}
  catch{last=null;rows.replaceChildren();status.textContent='تعذر تأكيد اكتمال الحذف؛ افحص المساحة مرة أخرى.';}
  finally{busy=false;controls();}
 }
 panel.append(h,note,summary,scan,status,rows,mountStorageDiagnostics({doc,win,ui}));return panel;
}

async function probeInstallation(win,scope){
 const paths=['sw.js','GENERATION_MANIFEST.json','04_PUZZLES/PACKAGE_MANIFESTS.json','03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json'];
 const controller=new win.AbortController(),timer=win.setTimeout(()=>controller.abort(),4500);
 try{return await Promise.all(paths.map(async path=>{
  try{
   const response=await win.fetch(new URL(path,scope),{method:'HEAD',cache:'no-store',
    credentials:'same-origin',redirect:'error',signal:controller.signal});
   if(!response.ok)return {path,reason:'http-'+response.status};
   const type=response.headers.get('content-type')??'';
   if(path.endsWith('.js')?!/(javascript|ecmascript)/i.test(type):!/json/i.test(type))return {path,reason:'unexpected-content-type'};
   return {path};
  }catch{return {path,reason:'network-request-failed'}}
 }));}finally{win.clearTimeout(timer)}
}
function mountStorageDiagnostics({doc,win,ui}){
 const panel=doc.createElement('section');panel.dataset.storageDiagnostics='1';
 const output=doc.createElement('div');output.setAttribute('aria-live','polite');
 const label={installing:'قيد التثبيت',installed:'بانتظار التفعيل',activating:'قيد التفعيل',activated:'نشط',redundant:'توقف'};
 const short=id=>id?.slice(0,12)??'غير معروف';
 const line=text=>{const p=doc.createElement('p');p.textContent=text;output.append(p)};
 const resource=path=>{const code=doc.createElement('code');code.dir='ltr';code.textContent=path;output.append(code)};
 const scan=ui.button({label:'تشخيص التخزين',variant:'quiet',onPress:async()=>{
  scan.disabled=true;output.replaceChildren();line('جارٍ قراءة حالة العامل والحزم…');
  const sw=win.navigator.serviceWorker,scope=new URL('../../',import.meta.url);
  let reg,installation,errorReading;
  try{reg=await sw?.getRegistration(scope.href)}catch{errorReading=true}
  let data;
  try{data=await ask(win,'storage-diagnostics')}catch(error){data={status:'unavailable',reason:error.message};}
  const url=new URL('__mindlab_internal__/storage-install-error',scope);
  const cache='mindlab6-sw-scope:'+encodeURIComponent(scope.pathname)+':g1-control';
  try{
   if((await win.caches?.keys())?.includes(cache)){
    const control=await win.caches.open(cache),hit=await control.match(url.href);
    if(hit)installation=await hit.json();
   }
  }
  catch{errorReading=true}
  const probes=!sw?.controller&&win.navigator.onLine!==false?await probeInstallation(win,scope):[];
  output.replaceChildren();
  line(sw?'عامل الخدمة: '+(sw.controller?'يتحكم في الصفحة':'الصفحة بلا عامل متحكم')+
   ' · التسجيل: '+(reg?[reg.installing,reg.waiting,reg.active].filter(Boolean).map(w=>label[w.state]??w.state).join('، ')||'لا عامل مسجل حاليًا':'غير متاح'):'عامل الخدمة غير متاح في المتصفح.');
  if(data.worker)line('جيل العامل: '+short(data.worker)+' · جيل الصفحة: '+short(data.client)+
   ' · تثبيت العامل: '+(data.complete===undefined?'غير معروف':data.complete?'مكتمل':'غائب أو غير مكتمل'));
  if(data.status!=='ok')line(explain(data.reason,'تعذر الحصول على تشخيص من العامل. قد تكون الصفحة تحت إصدار أقدم.'));
  const registrationError=win.mindlabGeneration?.status().lastError;
  if(/^registration-[A-Za-z]+$/.test(registrationError??''))line('رفض بدء تسجيل العامل · '+registrationError);
  if(errorReading)line('تعذرت قراءة حالة التسجيل أو سجل التثبيت المحلي.');
  if(installation?.phase){
   line('آخر تثبيت فاشل · الجيل '+short(installation.generation)+' · '+installation.phase+' · '+
    explain(installation.reason,installation.reason));
   if(installation.member)resource(installation.member);
  }
  for(const probe of probes.filter(item=>item.reason)){
   line(explain(probe.reason,'نوع المحتوى المستلم لا يطابق الملف المطلوب.'));resource(probe.path);
  }
  if(probes.length&&probes.every(item=>!item.reason)&&!installation)
   line('استجابت عناوين التثبيت للفحص، لكن سبب غياب العامل غير مؤكد. أعد تحميل الصفحة بالإنترنت ثم شغّل التشخيص.');
  for(const group of data.groups??[]){
   const name=GROUP_LABELS[group.group];
   if(group.status!=='ok'){line(name+' · '+explain(group.reason,'تعذر فحص هذه الحزمة.'));continue;}
   line(name+' · حزم مكتملة '+group.readyPackages+'/'+group.packages+
    ' · ملفات جاهزة '+group.readyFiles+'/'+group.totalFiles+' · ملفات مفقودة '+group.missingCount);
   if(group.missingSample?.length){
    const details=doc.createElement('details'),title=doc.createElement('summary');
    title.textContent='أمثلة للملفات المفقودة في '+name;details.append(title);
    for(const path of group.missingSample){const p=doc.createElement('p'),code=doc.createElement('code');code.dir='ltr';code.textContent=path;p.append(code);details.append(p);}
    output.append(details);
   }
  }
  scan.disabled=false;
 }});
 panel.append(scan,output);return panel;
}
