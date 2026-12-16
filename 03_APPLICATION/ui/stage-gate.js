// R02.4 — stage selection is a separate screen, not a control inside gameplay.
import {art} from './g5-liquid.js';
// The Host restores and verifies progress behind an inert, visually hidden runtime.
export function stageAction(config,id){return config.action==='select'?{type:'select',id}:{type:config.action,stageId:id};}
export function stageMenu(info){
 const open=new Set(info.available),done=new Set(info.completed);
 return info.order.map((id,i)=>({id,number:i+1,active:id===info.active,done:done.has(id),locked:!open.has(id)}));
}
const mark=n=>{if(n&&!n.hasAttribute('data-cr-stage-hidden')){n.setAttribute('data-cr-stage-hidden','');n.hidden=true;n.inert=true;n.setAttribute('aria-hidden','true');}};
export function hideEmbeddedStages(mount,config,id){
 const root=mount.querySelector('.puzzle-runtime')?.shadowRoot;if(!root)return ()=>{};
 const doc=mount.ownerDocument;const style=doc.createElement('style');style.textContent='[data-cr-stage-hidden]{display:none!important}:host-context(.cr-preparing) *, :host-context(.cr-preparing) *::before, :host-context(.cr-preparing) *::after{animation-play-state:paused!important}';root.append(style);
 const scan=()=>{
  for(const sel of root.querySelectorAll('select')){
   const opts=Array.from(sel.options);if(opts.length!==config.order.length||!opts.every(o=>config.order.includes(o.value))||new Set(opts.map(o=>o.value)).size!==config.order.length)continue;
   mark(sel);if(sel.nextElementSibling?.classList.contains('ml-stage-chip'))mark(sel.nextElementSibling);
   const area=sel.parentElement;
   for(const b of area?.querySelectorAll('button')??[]){const label=b.getAttribute('aria-label')??'';if(/^(المرحلة السابقة|المرحلة التالية)$/.test(label)||['prev','next'].includes(b.dataset.action)||b.classList.contains('prev')||b.classList.contains('next'))mark(b);}
   // Collapse empty selector-only rows; preserve unrelated controls and text.
   if(area&&['DIV','NAV'].includes(area.tagName)&&area.children.length>0&&Array.from(area.children).every(n=>n.hasAttribute('data-cr-stage-hidden'))&&!Array.from(area.childNodes).some(n=>n.nodeType===3&&n.textContent.trim()))mark(area);
  }
  if(id==='pz_pipe')for(const n of root.querySelectorAll('.living-stages'))mark(n);
  if(id==='pz_pvalve')for(const n of root.querySelectorAll('.ab-stages-row'))mark(n);
 };
 scan();const observer=new doc.defaultView.MutationObserver(scan);observer.observe(root,{subtree:true,childList:true});return ()=>{observer.disconnect();style.remove()};
}
export function createStageGate({screen,mount,bar,config,title,host,onStart,onBack,onLayout}){
 const doc=screen.ownerDocument,el=(tag,cls,txt)=>{const n=doc.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
 const gate=el('section','cr-stage-gate'),heading=el('h1','','اختر المرحلة'),name=el('p','cr-stage-name',title),meta=el('p','cr-stage-meta','جارٍ استعادة تقدمك…'),grid=el('div','cr-stage-grid'),status=el('p','cr-stage-status',''),legend=el('p','cr-stage-legend g5-stage-legend');for(const [img,label] of [['W04_STATE_COMPLETED','مكتملة'],['W04_NODE_IN_PROGRESS','قيد اللعب'],['W04_NODE_AVAILABLE','متاحة'],['W04_STATE_LOCKED','مقفلة']]){const s=el('span','');const i=doc.createElement('img');i.src=art(img);i.alt='';i.width=22;i.height=22;s.append(i,doc.createTextNode(label));legend.append(s);}const resumeSlot=el('div','g5-resume-slot');status.setAttribute('role','status');grid.setAttribute('role','group');grid.setAttribute('aria-label','مراحل '+title);gate.append(name,heading,meta,grid,resumeSlot,legend,status);bar.after(gate);
 let pending=false,active=true;
 const hide=()=>{mount.classList.add('cr-preparing');mount.inert=true;mount.setAttribute('aria-hidden','true');gate.hidden=false;};
 hide();
 const refresh=()=>{if(!active||!gate.isConnected)return;const info=host.stageInfo();if(!info)return;meta.textContent=info.completed.length+' / '+info.order.length+' مكتملة';grid.replaceChildren();for(const x of stageMenu(info)){const b=el('button','cr-stage-tile',String(x.number));b.type='button';b.dataset.stageId=x.id;b.disabled=x.locked;b.dataset.state=x.done?'done':x.locked?'locked':'open';b.dataset.num=String(x.number);if(x.active)b.dataset.resume='true';if(x.active&&!x.done&&(info.completed.length||x.number>1))b.dataset.g5Progress='true';b.setAttribute('aria-label','المرحلة '+x.number+(x.done?'، مكتملة':x.locked?'، مقفلة':'، متاحة')+(x.active?'، متابعة':''));
 b.onclick=()=>{if(pending||!active||b.disabled)return;const ownedFocus=gate.contains(doc.activeElement);pending=true;status.textContent='';try{const before=host.stageInfo();if(!before?.available.includes(x.id))return;if(before.active!==x.id){host.dispatch(stageAction(config,x.id));if(host.stageInfo()?.active!==x.id||host.status().save==='failed'){status.textContent='تعذر حفظ اختيار المرحلة. أعد المحاولة.';return;}}else if(host.status().save==='failed'){host.checkpoint();if(host.status().save==='failed'){status.textContent='تعذر حفظ التقدم. أعد المحاولة.';return;}}gate.hidden=true;mount.classList.remove('cr-preparing');mount.inert=false;mount.removeAttribute('aria-hidden');onStart();onLayout();
  // The chosen tile is now hidden. Keep its keyboard context in the live stage,
  // without stealing focus if the runtime has already moved it elsewhere.
  if(ownedFocus&&screen.isConnected&&(doc.activeElement===doc.body||gate.contains(doc.activeElement)))screen.focus({preventScroll:true});
 }catch{hide();onBack();status.textContent='تعذر بدء المرحلة. أعد المحاولة.';}finally{pending=false;}};grid.append(b);}resumeSlot.replaceChildren();const cur=stageMenu(info).find(x=>x.active&&!x.done&&!x.locked);if(cur&&(info.completed.length||cur.number>1)){const r=el('button','g5-resume');r.type='button';const ri=doc.createElement('img');ri.src=art('W04_STATE_RESUME_RIBBON');ri.alt='';ri.width=34;ri.height=34;r.append(ri,doc.createTextNode('استئناف المرحلة '+cur.number));r.onclick=()=>grid.querySelector('[data-stage-id="'+cur.id+'"]')?.click();resumeSlot.append(r);}};
 const show=(preferred)=>{if(!active)return;hide();refresh();onBack();onLayout();const target=[...grid.querySelectorAll('button:not(:disabled)')].find(b=>b.dataset.stageId===preferred)??grid.querySelector('[data-resume=true]:not(:disabled)')??grid.querySelector('button:not(:disabled)');target?.focus({preventScroll:true});};
 return {refresh,show,error(message){meta.textContent=message;legend.hidden=true;},dispose(){active=false;gate.remove();}};
}
