// R02.3.1 — single-choice touch picker. Native select remains the engine's source of truth.
// No changes to game rules, saved states, option values or native input/change contract.
const STYLE=`
select.ml-choice-source{display:none!important}
button.ml-choice-chip{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:7px;min-inline-size:var(--runtime-touch,44px);min-block-size:var(--runtime-touch,44px);max-inline-size:100%;padding:7px 12px;border:1px solid var(--ml-color-line,#cfc0a7);border-radius:12px;background:var(--ml-color-surface,#fffcf5);color:var(--ml-color-ink,#292621);font:inherit;line-height:1.35;white-space:normal;overflow-wrap:anywhere}
button.ml-choice-chip[hidden]{display:none!important}
button.ml-choice-chip:disabled{opacity:.55}
button.ml-choice-chip svg{width:17px;height:17px;flex:none;stroke:currentColor;fill:none}
button.ml-choice-chip:focus-visible,.ml-choice-dialog button:focus-visible{outline:3px solid #34796a;outline-offset:2px}
.ml-choice-dialog{box-sizing:border-box;inline-size:min(560px,calc(100% - 28px));max-block-size:calc(100dvh - 32px);margin:auto;padding:16px 14px 20px;background:var(--ml-color-surface,#fffcf5);color:var(--ml-color-ink,#292621);border:1px solid #cfc0a7;border-radius:18px;font:16px/1.45 system-ui,sans-serif;overflow:auto;overscroll-behavior:contain;direction:rtl}
.ml-choice-dialog::backdrop{background:rgba(41,38,33,.42)}
.ml-choice-heading{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-block-end:12px}
.ml-choice-heading h2{margin:0;font-size:18px;overflow-wrap:anywhere}
.ml-choice-heading button{min-inline-size:44px;min-block-size:44px;border:1px solid #b9aa91;border-radius:10px;background:transparent;color:inherit;font:inherit}
.ml-choice-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:0}
.ml-choice-grid button{min-inline-size:44px;min-block-size:48px;padding:10px 8px;border:0;border-bottom:1px solid #cfc0a7;border-radius:0;background:transparent;color:inherit;overflow-wrap:anywhere;font:inherit;text-align:start}
.ml-choice-grid button[aria-pressed=true]{background:transparent;color:#344b41;font-weight:700;border-color:#344b41}.ml-choice-grid button[aria-pressed=true]::after{content:'✓';float:left}
.ml-choice-grid button:disabled{opacity:.48}
`;
export function optionRows(select){return Array.from(select.options,(o,index)=>({index,label:o.label||o.textContent||o.value,value:o.value,selected:select.selectedIndex===index,disabled:!!(o.disabled||o.parentElement?.tagName==='OPTGROUP'&&o.parentElement.disabled)}));}
export function chooseOption(select,index){
 const row=optionRows(select)[index];if(!row||row.disabled||row.selected||select.disabled||select.matches?.(':disabled'))return false;
 select.selectedIndex=index;const E=select.ownerDocument.defaultView.Event;
 select.dispatchEvent(new E('input',{bubbles:true}));select.dispatchEvent(new E('change',{bubbles:true}));return true;
}
const isEligible=s=>s.tagName==='SELECT'&&!s.multiple&&s.size<=1&&s.options.length&&!s.dataset.mlStage&&!s.classList.contains('ml-stage-src')&&!s.dataset.mlChoice&&!s.hasAttribute('data-cr-stage-hidden');
export function installChoiceControls(root,{onLayout}={}){
 const doc=root.ownerDocument??root,view=doc.defaultView,probe=doc.createElement('dialog');
 if(typeof probe.showModal!=='function')return ()=>{};
 const controls=new Map(),watchers=new Map(),styles=new Map();let disposed=false,queued=false,dialog=null,opener=null,openSelect=null;
 const make=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
 function styleFor(r){const key=r.nodeType===11?r:doc;if(styles.has(key))return;const node=make('style');node.textContent=STYLE;(key===doc?doc.head:key).append(node);styles.set(key,node);}
 function close(restore=true){const old=opener;opener=null;openSelect=null;if(dialog){const d=dialog;dialog=null;if(d.open)d.close();d.remove()}if(restore&&old?.isConnected)old.focus({preventScroll:true});}
 function open(select,chip,label){
  if(disposed||!select.isConnected||select.disabled||select.matches(':disabled'))return;close(false);
  const rows=optionRows(select);if(!rows.some(r=>!r.disabled))return;
  const d=make('dialog','ml-choice-dialog'),head=make('div','ml-choice-heading'),title=make('h2','',label),x=make('button','','إغلاق'),grid=make('div','ml-choice-grid');
  d.setAttribute('aria-label',label);x.type='button';head.append(title,x);d.append(head,grid);dialog=d;opener=chip;openSelect=select;
  x.addEventListener('click',()=>close());d.addEventListener('cancel',e=>{e.preventDefault();close()});d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
  for(const r of rows){const b=make('button','',r.label);b.type='button';b.disabled=r.disabled;b.setAttribute('aria-pressed',String(r.selected));b.addEventListener('click',()=>{const fresh=optionRows(select)[r.index];if(!fresh||fresh.value!==r.value||fresh.disabled||!select.isConnected){close();return}close(false);try{chooseOption(select,r.index)}finally{if(chip.isConnected)chip.focus({preventScroll:true});schedule()}});grid.append(b)}
  doc.body.append(d);try{d.showModal();(grid.querySelector('[aria-pressed=true]:not(:disabled)')||grid.querySelector('button:not(:disabled)')||x).focus({preventScroll:true})}catch{close(false)}
 }
 function attach(s){
  if(!isEligible(s)||!s.isConnected)return;styleFor(s.getRootNode());
  const label=(s.getAttribute('aria-label')||Array.from(s.labels??[],l=>l.textContent.trim()).join(' ')||s.getAttribute('title')||'اختر').trim();
  const chip=make('button','ml-choice-chip'),value=make('span'),ns='http://www.w3.org/2000/svg',svg=doc.createElementNS(ns,'svg'),path=doc.createElementNS(ns,'path');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');path.setAttribute('d','M4 6h16M4 12h16M4 18h16');path.setAttribute('stroke-width','1.8');path.setAttribute('stroke-linecap','round');svg.append(path);chip.append(value,svg);chip.type='button';chip.setAttribute('aria-haspopup','dialog');
  let dead=false,last='';const patches=[];
  function sync(){if(dead)return;const rows=optionRows(s),selected=rows.find(r=>r.selected),v=selected?.label??'اختر';const disabled=s.disabled||s.matches(':disabled')||rows.filter(r=>!r.disabled).length<=1;const hidden=s.hidden||!rows.length||s.getAttribute('aria-hidden')==='true';const sig=JSON.stringify([v,disabled,hidden]);if(sig===last)return;last=sig;if(value.textContent!==v)value.textContent=v;chip.disabled=disabled;chip.hidden=hidden;chip.setAttribute('aria-label',label+': '+v);if(openSelect===s&&(disabled||hidden))close(false);}
  for(const prop of ['value','selectedIndex']){if(Object.hasOwn(s,prop))continue;const descriptor=Object.getOwnPropertyDescriptor(view.HTMLSelectElement.prototype,prop);if(!descriptor?.get||!descriptor.set)continue;try{Object.defineProperty(s,prop,{configurable:true,get(){return descriptor.get.call(this)},set(v){descriptor.set.call(this,v);queueMicrotask(sync)}});patches.push(prop)}catch{}}
  const click=e=>{e.preventDefault();e.stopPropagation();open(s,chip,label)};chip.addEventListener('click',click);s.addEventListener('input',sync);s.addEventListener('change',sync);
  const ob=new view.MutationObserver(sync);ob.observe(s,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['disabled','selected','hidden','label','value','aria-hidden']});
  s.dataset.mlChoice='1';s.classList.add('ml-choice-source');s.after(chip);sync();
  controls.set(s,()=>{dead=true;if(openSelect===s)close(false);ob.disconnect();chip.remove();s.removeEventListener('input',sync);s.removeEventListener('change',sync);for(const prop of patches)delete s[prop];delete s.dataset.mlChoice;s.classList.remove('ml-choice-source')});
 }
 function scan(r){
  if(!watchers.has(r)){const ob=new view.MutationObserver(records=>{if(disposed)return;if([...controls.keys()].some(s=>!s.isConnected||!s.nextElementSibling?.classList.contains('ml-choice-chip'))||records.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('select')||n.shadowRoot||n.querySelector?.('select')))))schedule()});ob.observe(r,{childList:true,subtree:true});watchers.set(r,ob)}
  for(const s of r.querySelectorAll('select'))attach(s);
  for(const n of r.querySelectorAll('*'))if(n.shadowRoot)scan(n.shadowRoot);
 }
 function run(){queued=false;if(disposed)return;const previous=controls.size;for(const [s,cleanup] of controls)if(!s.isConnected||!s.nextElementSibling?.classList.contains('ml-choice-chip')){cleanup();controls.delete(s)}for(const [r,ob] of watchers)if(r!==root&&r.host&&!r.host.isConnected){ob.disconnect();watchers.delete(r);styles.get(r)?.remove();styles.delete(r)}scan(root);if(previous!==controls.size)onLayout?.()}
 function schedule(){if(!queued&&!disposed){queued=true;queueMicrotask(run)}}
 const onHide=()=>close(false);view.addEventListener('pagehide',onHide);styleFor(doc);run();
 return ()=>{if(disposed)return;disposed=true;close(false);view.removeEventListener('pagehide',onHide);for(const ob of watchers.values())ob.disconnect();for(const cleanup of controls.values())cleanup();for(const n of styles.values())n.remove();watchers.clear();controls.clear();styles.clear()};
}
export function installPageChoices(){const cleanup=installChoiceControls(document.body);window.addEventListener('pagehide',e=>{if(!e.persisted)cleanup()});return cleanup}
