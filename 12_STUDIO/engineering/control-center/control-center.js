// R04.17 — Engineering Control Center (development / protected preview only).
// Reads real module state and the TITAN records; acts only on local fixture packages.
import {createPackageSlot,registerPackageSlot} from '../../../02_CORE/package-slot.js';
import {createPackageManager} from '../../../02_CORE/package-manager.js';
import {createPackageReader} from '../../../02_CORE/package-reader.js';
import {createOfflineCache} from '../../../02_CORE/offline-cache.js';
import {Registry} from '../../../02_CORE/registry.js';
import {Host} from '../../../02_CORE/host.js';
const $=s=>document.querySelector(s),el=(t,txt,cls)=>{const n=document.createElement(t);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
const json=async p=>{try{const r=await fetch(p);return r.ok?r.json():null}catch{return null}};
const fx=new URL('../../../09_QA/fixtures/r0410/',import.meta.url);
const state={errors:[]};
async function boot(){
 const [v1,v2]=await Promise.all([json(new URL('v1.manifest.json',fx)),json(new URL('v2.manifest.json',fx))]);
 const pm=createPackageManager({storage:sessionStorage});state.pm=pm;
 if(v1&&v2){
  const slot=await createPackageSlot({initial:v1,known:[v2],approved:['pz_fixture@v2'],storage:sessionStorage});
  pm.register(slot,{coreApi:1});state.slot=slot;
  if(!slot.status().previous&&slot.status().active.version==='v1'){await slot.stage(v2,createPackageReader(v2,new URL('src/v2/',fx).href));}
  const registry=new Registry();registerPackageSlot(registry,slot,async m=>{const b=await createPackageReader(m,new URL('src/'+m.version+'/',fx).href).read(m.entry);const u=URL.createObjectURL(new Blob([b],{type:'text/javascript'}));try{return await import(u)}finally{URL.revokeObjectURL(u)}});
  state.host=new Host(registry,{});
 }
 render();
}
function render(){
 const tb=$('#packages tbody');tb.replaceChildren();
 for(const r of state.pm.matrix()){
  const tr=el('tr');tr.append(el('td',r.id),el('td',r.active),el('td',r.previous??'—'),el('td',(r.enabled?'مفعلة':'معطلة: '+r.disabledReason)+(r.staged?' · مجهزة '+r.staged:'')+(r.pending?' · بانتظار '+r.pending:''),r.enabled?'ok':'bad'));
  const td=el('td');
  if(r.staged)td.append(btn('تفعيل (اعتماد اختبار)',()=>state.pm.activate(r.id,{approval:{revision:r.id+'@'+r.staged,by:'owner',reference:'local-fixture-only'}})));
  if(r.previous)td.append(btn('تراجع',()=>state.pm.rollback(r.id,'control center')));
  td.append(btn(r.enabled?'تعطيل':'تفعيل المحرك',()=>r.enabled?state.pm.disable(r.id,'manual'):state.pm.enable(r.id)));
  tr.append(td);tb.append(tr);
 }
 const rt=$('#runtime div');rt.replaceChildren();
 const d=state.host?.diagnostics();rt.append(el('p','جلسة مفتوحة: '+(d?.mounted?'نعم':'لا')+' · موارد مسجلة: '+(d?.resources.total??0)));
 const mem=performance.memory?`JS heap (Chromium، غير قياسي): ${(performance.memory.usedJSHeapSize/1048576).toFixed(1)} MB`:'قياس heap غير متاح في هذا المتصفح من الصفحة؛ يُقاس في اختبارات الذاكرة.';
 rt.append(el('p',mem));
 const lg=$('#log ol');lg.replaceChildren(...state.pm.changelog().slice(-20).reverse().map(e=>el('li',`${new Date(e.at).toLocaleTimeString('en-GB')} ${e.event} ${e.id??''} ${e.result??''}`)));
 for(const h of state.slot?.history().slice(-10)??[])lg.append(el('li',`${h.event} ${h.from??''}→${h.to??h.version??''}`));
}
function btn(label,fn){const b=el('button',label);b.type='button';b.onclick=()=>{try{fn()}catch(e){state.errors.push(String(e))}render()};return b}
async function records(){
 const base=new URL('../../../01_HANDOFF/TITAN/',import.meta.url);
 const [assets,tests,defects]=await Promise.all(['TITAN_ASSET_REGISTRY.json','TITAN_TEST_MATRIX.json','TITAN_DEFECT_REGISTER.json'].map(f=>json(new URL(f,base))));
 if(assets)$('#assets div').append(el('p',`الملفات ${assets.scanned.files} · مراجع مفقودة ${assets.missingReferences.count} · مكررات ${assets.duplicateGroups.count} · مرشحات تنظيف ${assets.cleanupPlan.candidates} (تجريبية، بلا حذف)`));
 if(tests)for(const r of tests.runs.slice(-6))$('#tests div').append(el('p',`${r.commit}: Node ${r.node??'—'} · ${r.where}${r.ci?' · CI '+String(r.ci).slice(0,40):''}`));
 if(defects)$('#defects div').append(...defects.defects.filter(x=>x.status==='OPEN').map(x=>el('p',`${x.id} — ${x.summary}`)));
 try{const oc=createOfflineCache();$('#cache div').append(el('p','نسخ مثبتة: '+((await oc.list()).join('، ')||'لا شيء')))}catch{$('#cache div').append(el('p','CacheStorage غير متاح'))}
}
boot().then(records).catch(e=>state.errors.push(String(e))).finally(()=>{window.__controlCenter={ready:true,errors:state.errors,rows:state.pm?.matrix().length??0}});
