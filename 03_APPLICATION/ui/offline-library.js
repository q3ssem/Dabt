// SMART PRELOAD R02 — explicit foreground library download.
// All progress is derived from verified cache membership, not optimistic counters.
const MiB=1024*1024;
const mb=n=>(n/1e6).toFixed(1)+' MB';
export function storageEnough(estimate,remaining){
 if(!Number.isFinite(estimate?.quota)||!Number.isFinite(estimate?.usage))return null;
 return estimate.quota-estimate.usage>=Math.max(0,remaining)+8*MiB;
}
export function offlinePercent(s){return s?.totalFiles>0?Math.floor(100*s.readyFiles/s.totalFiles):0}
function ask(win,type,group='library'){
 return new Promise((resolve,reject)=>{
  const worker=win.navigator.serviceWorker?.controller;
  if(!worker){reject(Error('worker unavailable'));return;}
  const channel=new win.MessageChannel();let timer;
  const close=()=>{win.clearTimeout(timer);channel.port1.close()};
  timer=win.setTimeout(()=>{close();reject(Error('worker timeout'))},90000);
  channel.port1.onmessage=e=>{close();resolve(e.data)};
  try{worker.postMessage({type,group},[channel.port2])}catch(error){close();reject(error)}
 });
}
export function mountOfflineLibrary({doc,win,ui,group='library'}){
 const labels={library:'المكتبة',seas:'البحار السبعة',brain:'ألعاب العقل',athran:'أسرار أثران'};
 const label=labels[group];if(!label)throw Error('unknown download group');
 const panel=doc.createElement('section');panel.className='cr-settings-group';if(group==='library')panel.dataset.offlineLibrary='1';else panel.dataset.offlineWorld=group;
 const h=doc.createElement('h3');h.textContent='تحميل '+label+' دون إنترنت';
 const description=ui.status({text:group==='library'?'77 لغزًا ظاهرًا، نحو 137 MB. التنزيل اختياري ويعمل أثناء بقاء هذه الصفحة مفتوحة. يُستكمل من الملفات السليمة الموجودة.':'حزمة مستقلة؛ يظهر حجمها الفعلي بعد الفحص. يُستكمل التنزيل من الملفات المحققة سابقًا.'});
 const status=ui.status({text:'افحص الملفات المخزنة أولًا.'});status.dataset.offlineStatus='1';
 const progress=ui.progress({value:0,max:100,label:'تقدم تنزيل '+label});progress.dataset.offlineProgress='1';
 const meter=doc.createElement('p');meter.textContent='لم يُفحص التخزين بعد.';
 let state=null,running=false,paused=false;
 const scan=ui.button({label:'فحص الملفات',variant:'quiet',onPress:()=>refresh()});
 const start=ui.button({label:'تنزيل / استكمال '+label,disabled:true,onPress:()=>download()});
 const stop=ui.button({label:'إيقاف بعد الدفعة الحالية',variant:'quiet',disabled:true,onPress:()=>{paused=true;status.textContent='جارٍ إيقاف التنزيل بعد انتهاء الدفعة الحالية…';stop.disabled=true;}});
 function setControls(){scan.disabled=running;start.disabled=running||!state||state.complete;stop.disabled=!running||paused;}
 function render(s){state=s;const pct=offlinePercent(s);meter.textContent=mb(s.readyBytes)+' من '+mb(s.totalBytes)+' · '+s.readyFiles+' / '+s.totalFiles+' ملف · '+pct+'%';progress.setAttribute('aria-valuenow',String(pct));progress.firstElementChild.style.inlineSize=pct+'%';setControls();}
 async function refresh(){
  if(running)return;
  scan.disabled=start.disabled=true;status.textContent='جارٍ فحص الملفات المحققة…';
  try{const s=await ask(win,'library-offline-status',group);if(s.status!=='ok')throw Error('inventory unavailable');render(s);status.textContent=s.complete?'كل ملفات الحزمة المحددة مخزنة ومحققة.':'يمكن تنزيل الملفات المتبقية. حافظ على اتصال مستقر.';}
  catch{state=null;status.textContent=group==='library'?'تعذر فحص التخزين. افتح التطبيق بالإنترنت وأعد المحاولة.':'فهرس العالم غير متاح أو لم يُثبت بعد. لا يمكن اعتماد التنزيل.';}
  finally{setControls()}
 }
 async function download(){
  if(running||!state||state.complete)return;
  if(win.navigator.onLine===false){status.textContent='اتصل بالإنترنت لاستكمال التنزيل.';return;}
  const remaining=state.totalBytes-state.readyBytes;
  if(!win.confirm('تنزيل الملفات المتبقية ('+mb(remaining)+')؟ يفضّل استخدام Wi-Fi.'))return;
  running=true;paused=false;setControls();
  try{
   let estimate=null;try{estimate=await win.navigator.storage?.estimate?.()}catch{}
   if(storageEnough(estimate,remaining)===false){status.textContent='المساحة المقدرة غير كافية. حرر مساحة على الجهاز ثم أعد المحاولة.';return;}
   while(panel.isConnected&&!doc.hidden&&!paused&&win.navigator.onLine!==false&&!state.complete){
    status.textContent='جارٍ تنزيل والتحقق من الدفعة التالية…';
    const result=await ask(win,'library-offline-batch',group);
    if(result.status==='busy'){status.textContent='هناك دفعة تحميل أخرى جارية. أعد الاستكمال بعد انتهائها.';break;}
    if(!Number.isFinite(result.readyFiles))throw Error('download unavailable');
    const prior=state.readyFiles;render(result);
    if(result.complete){status.textContent='اكتمل تنزيل ملفات الحزمة المحددة. قد يحذف النظام التخزين المؤقت عند ضغط المساحة.';break;}
    if(result.status==='quota'){status.textContent='وصل التخزين إلى الحد المتاح. تم الاحتفاظ بالملفات السليمة.';break;}
    if(result.status!=='ok'||result.readyFiles<=prior){status.textContent='توقفت الدفعة بسبب تعذر بعض الملفات. أعد الاستكمال عند استقرار الاتصال.';break;}
    // Give the user interface a chance to paint and accept pause before another batch.
    await new Promise(resolve=>win.setTimeout(resolve,100));
   }
   if(paused||doc.hidden||!panel.isConnected||win.navigator.onLine===false){if(!state.complete)status.textContent='التنزيل متوقف؛ الملفات المكتملة محفوظة للاستكمال.';}
  }catch{status.textContent='انقطع التنزيل. أعد الفحص ثم استكمل؛ الملفات السليمة محفوظة.';}
  finally{running=false;paused=false;setControls()}
 }
 panel.append(h,description,progress,meter,status,ui.toolbar([scan,start,stop],'إدارة تنزيل '+label));
 return panel;
}
