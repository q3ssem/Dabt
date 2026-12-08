import {installChoiceControls} from '../../03_APPLICATION/ui/choice-controls.js';
// Grand Final — host shell for the DRAGON WAR VI locked Atheran engines (ATHRAN_LOCK, 297/297 tests).
// Engines are used as delivered: this file only registers them with the official Grand Final core,
// forwards their action events to Host.dispatch (the synchronous checkpoint), and keeps everything
// in an isolated preview namespace. HOLD: no story progress, no rewards outside the preview store.
// Gates: B05 (design gate) and B08 (production interface pending) are listed but not playable here;
// station 25 is never registered and can never be recorded.
import {Host} from '../../02_CORE/host.js';import {Registry} from '../../02_CORE/registry.js';import {SaveStore} from '../../02_CORE/save.js';
import {Progress} from '../../02_CORE/progress.js';import {Scope} from '../../02_CORE/scope.js';import {AudioService} from '../../02_CORE/audio.js';
const W='../../ATHRAN_LOCK/workshops/';
const PREFIX='mindlab6:athran-preview:';
const storage={getItem:k=>{try{return localStorage.getItem(PREFIX+k)}catch{return null}},setItem:(k,v)=>localStorage.setItem(PREFIX+k,v),removeItem:k=>localStorage.removeItem(PREFIX+k)};
const BLOCKED=new Set(['pz_ml10_25']);
// IDENTITY LOCK: data written under the old B06 ids moves to pz_ml10_NN before Progress loads
import {migrateLegacyIds,lockedIdAdapter,B06_LEGACY} from './production/identity.mjs';
const identityMigration=migrateLegacyIds(storage);
const progress=new Progress(storage);const record=progress.record.bind(progress);progress.record=(id,engine)=>BLOCKED.has(id)?false:record(id,engine);
import {athranAudio} from './production/audio-adapter.mjs';
import {bindWorldSound} from '../../03_APPLICATION/world-sound.js';
import {createSurfaceMotion} from '../../03_APPLICATION/ui/efficiency.js';
import {createRouteGate} from '../../03_APPLICATION/route-gate.js';
import {attachSkin} from './production/art-skin.mjs';
let detachSkin=()=>{};
const registry=new Registry(),scope=new Scope(),coreAudio=new AudioService(),audio=athranAudio(coreAudio),save=new SaveStore(storage),host=new Host(registry,{save,progress,audio});
audio.bindVisibility(document,scope);
// sound control: muted by default (AudioService), the choice is kept in the preview namespace
{const t=document.querySelector('#sound-toggle'),notice=document.querySelector('#sound-status');const binding=bindWorldSound({storage,key:'sound',audio,onChange:m=>{t.setAttribute('aria-pressed',String(!m));t.textContent=m?'الصوت مغلق':'الصوت مفعّل'},onError:()=>{notice.hidden=false;notice.textContent='تعذر حفظ تفضيل الصوت.'}});scope.listen(t,'click',()=>{if(binding.toggle())notice.hidden=true});}
const runtime=document.querySelector('#runtime');
const send=a=>host.dispatch(a);
// station -> {registry id, loader}; ids follow what each locked driver accepts (see INTEGRATION_CHANGES.json)
const ENTRY={};
for(const n of ['01','02','03'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:()=>import(W+`B01/03_SOURCE_CODE/ml10_${n}/driver.js`)};
for(const n of ['04','05','06'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:async()=>(await import(W+'B02/03_SOURCE_CODE/rc5-driver.mjs')).rc5DriverFor('ml10_'+n)};
for(const n of ['07','08','09'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:async()=>{const [{makeModule},{render},d]=await Promise.all([import(W+'B03/03_SOURCE_CODE/lab/driver.mjs'),import(W+'B03/03_SOURCE_CODE/lab/view.mjs'),fetch(W+`B03/02_LOGIC_AND_LEVELS/ml10_${n}.json`).then(r=>r.json())]);return makeModule(d,send,render)}};
for(const n of ['10','11','12'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:()=>import(W+'B04/03_SOURCE_CODE/driver.mjs')};
// gated stations, approved by the owner 2026-12-06: production ids through the binding layer (engines unchanged)
for(const n of ['13','14','16'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:async()=>(await import('./production/binding.mjs')).b05Module('ml10_'+n)};
for(const n of ['23','24'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:async()=>(await import('./production/binding.mjs')).b08Module('ml10_'+n)};
for(const n of ['17','18','19'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:async()=>lockedIdAdapter(await import(W+'B06/03_SOURCE_CODE/touch-driver.mjs'),B06_LEGACY['ml10_'+n])};
// MINDLAB VI: 20-22 play through the production view (direct manipulation); the locked B07 driver keeps state
for(const n of ['20','21','22'])ENTRY['ml10_'+n]={id:'pz_ml10_'+n,load:async()=>(await import('./production/view-b07.mjs')).b07Module('ml10_'+n)};
// each locked station is styled by its own workshop's delivered stylesheet(s); loaded only while it is open
const STYLE={B01:[W+'B01/03_SOURCE_CODE/HOST_FIXTURE/style.css'],B02:[W+'B02/03_SOURCE_CODE/qa.css'],B03:['styles/b03-lab.css'],B04:['styles/b04-lab.css',W+'B04/03_SOURCE_CODE/character-view.css',W+'B04/03_SOURCE_CODE/polish.css','production/art-skin.css'],B06:[W+'B06/03_SOURCE_CODE/touch.css'],B07:['production/production.css'],B05:[W+'B05/character.css','production/production.css'],B08:[W+'B08/src/character.css','production/production.css']};
let styleLinks=[],cancelStyles=()=>{};
const gate=createRouteGate();
const motion=createSurfaceMotion({reduced:()=>document.documentElement.dataset.motion==='reduce'||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches});let catalogTop=0,lastStation=null;
scope.add(()=>motion.cancel());scope.listen(document,'visibilitychange',()=>{if(document.hidden)motion.cancel()});
function clearStyles(){cancelStyles();cancelStyles=()=>{};for(const l of styleLinks)l.remove();styleLinks=[]}
function useStyles(batch){
 clearStyles();const finishers=[];
 const pending=(STYLE[batch]||[]).map(href=>new Promise(resolve=>{
  const l=document.createElement('link');l.rel='stylesheet';l.href=href;l.dataset.stationStyle=batch;styleLinks.push(l);
  let done=false,timer;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);l.onload=l.onerror=null;resolve(ok)};
  finishers.push(()=>finish(false));l.onload=()=>finish(true);l.onerror=()=>finish(false);timer=setTimeout(()=>finish(false),10000);document.head.append(l);
 }));
 cancelStyles=()=>finishers.forEach(f=>f());
 return Promise.all(pending).then(results=>results.every(Boolean));
}
const GATE={B05:'بوابة تصميم: المحرك مثبت (حل وحيد)، والمواصفة تنتظر اعتماد المالك، وواجهة الإنتاج لم تُربط.',B08:'واجهة الإنتاج ومساحات اللمس وعناوين الاستحقاق معلقة (العرض الحالي تشخيصي).'};
for(const [sid,e] of Object.entries(ENTRY))registry.register({id:e.id,version:'ENGINE_LOCK'},e.load);
// the locked views announce moves with these events; Host.dispatch is the only path to state
for(const ev of ['b01:action','b02-action','b04-action','b06:action','b07-action','b05:action','b08:action'])scope.listen(runtime,ev,e=>{e.stopPropagation();host.dispatch(e.detail)});
const stations=await fetch('stations.json').then(r=>r.json());
function render(){
 const won=new Set(progress.list()),list=document.querySelector('#stations');list.replaceChildren();
 const playable=stations.filter(s=>ENTRY[s.id]).length,done=stations.filter(s=>ENTRY[s.id]&&won.has(ENTRY[s.id].id)).length;
 document.querySelector('#summary').textContent=`${playable} محطة متاحة — ${done} مكتملة — ${stations.length-playable} مقفلة`;
 stations.forEach((s,i)=>{const li=document.createElement('li'),b=document.createElement('button');b.type='button';b.dataset.station=s.id;
  const gate=s.id==='ml10_25'?'المحطة 25: مواصفة الشهادة المستقلة غير محسومة؛ لا تقدم ولا مكافأة.':!ENTRY[s.id]?GATE[s.batch]:null;
  const t=document.createElement('span');t.append(document.createTextNode(`${i+1}. ${s.name}`));const sm=document.createElement('small');sm.textContent=gate?'المحطة غير متاحة في هذه المعاينة':'محطة من الرحلة';t.append(document.createElement('br'),sm);
  const badge=document.createElement('span');badge.className='badge'+(gate?' gate':ENTRY[s.id]&&won.has(ENTRY[s.id].id)?' done':'');badge.textContent=gate?'بوابة':won.has(ENTRY[s.id].id)?'مكتملة':'متاحة';
  b.append(t,badge);if(gate)b.disabled=true;else b.onclick=()=>{catalogTop=window.scrollY;lastStation=s.id;location.hash='#station/'+s.id};li.append(b);list.append(li)});
}
function releaseStation(){motion.cancel();detachSkin();detachSkin=()=>{};try{host.close()}finally{clearStyles();runtime.replaceChildren()}}
async function route(){
 const ticket=gate.begin(),m=/^#station\/(ml10_\d\d)$/.exec(location.hash);
 try{releaseStation()}catch(error){console.error('station cleanup failed',error);runtime.textContent='تعذر تنظيف المحطة السابقة.';return}
 if(!m||!ENTRY[m[1]]){document.querySelector('#play').hidden=true;document.querySelector('#list').hidden=false;render();if(lastStation){window.scrollTo(0,catalogTop);document.querySelector('[data-station="'+lastStation+'"]')?.focus({preventScroll:true});motion.enter(document.querySelector('#list'));}return}
 document.querySelector('#list').hidden=true;document.querySelector('#play').hidden=false;
 const station=stations.find(s=>s.id===m[1]);if(!station){runtime.textContent='المحطة غير متاحة.';return}
 runtime.textContent='تحميل المحطة…';
 try{
  const styled=await useStyles(station.batch);if(!gate.current(ticket))return;
  if(!styled)throw Error('station styles unavailable');runtime.replaceChildren();
  const opened=await host.open(ENTRY[m[1]].id,runtime);if(!opened||!gate.current(ticket))return;
  const releaseSkin=attachSkin(m[1],runtime),releaseChoices=installChoiceControls(runtime);detachSkin=()=>{releaseChoices();releaseSkin()};motion.enter(runtime);
 }catch(err){if(!gate.current(ticket))return;console.error('station open failed',err);try{releaseStation()}catch(cleanup){console.error('station cleanup failed',cleanup)}runtime.textContent='تعذر فتح المحطة.'}
}
document.querySelector('#close').onclick=()=>{location.hash=''};
scope.listen(window,'hashchange',route);
scope.listen(window,'pagehide',event=>{gate.invalidate();try{releaseStation()}catch(error){console.error('station cleanup failed',error)}finally{if(!event.persisted)scope.dispose()}});
scope.listen(window,'pageshow',event=>{if(event.persisted)void route()});
window.athranPreview=Object.freeze({audioLog:()=>audio.log.slice(),identityMigration:()=>identityMigration,status:()=>host.status(),snapshot:()=>host.snapshot(),progress:()=>progress.list(),dispatch:a=>host.dispatch(a)});
await route();
