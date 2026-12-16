import definition from './definition.mjs';
export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
const E=window.Engine;
const layerArt = {
  sandstone:'g5/stratum_ochre_sandstone_flat.webp',
  clay:'g5/stratum_terracotta_clay_flat.webp',
  limestone:'g5/stratum_limestone_fossil_flat.webp'
};
const layerImage = art => layerArt[art] ?? `organic-layer-${art}.png`;
function authoredView(root,level,act){const entries=Object.fromEntries([...level.layers,...level.cuts].map(x=>[x.id,x]));root.innerHTML=`<header><h1>طبقات الزمن</h1><div class="toolbar"><button id="hint">تلميح</button><button id="reset">إعادة</button><button id="mute" aria-label="كتم الصوت">صوت</button></div></header><div class="lead"><div class="hero-atlas" role="img" aria-label="نهى"></div><p>رتّب الأحداث من الأقدم إلى الأحدث. الطبقة السفلى أقدم، والعرق أو الشق أحدث من الصخر الذي يقطعه.</p></div><div class="strata" id="strata" dir="ltr" aria-label="المقطع الجيولوجي"></div><div class="caption">من الأقدم إلى الأحدث · المس الحدث لإزالته</div><div class="timeline" id="timeline" aria-label="خط الزمن"></div><div class="caption">الأحداث · المس أو اسحب لإضافتها بالترتيب</div><div class="bank" id="bank"></div><button id="earlier">قدّم الحدث الأخير خطوة</button><div class="status" role="status" id="status" aria-live="polite"></div><div class="save-note" id="save"></div>`;
 const strata=root.querySelector('#strata');for(const l of [...level.layers].reverse()){const row=document.createElement('div');row.dataset.event=l.id;row.className='rock';row.style.backgroundImage=`url('${assetBase}assets/${layerImage(l.art)}')`;row.innerHTML=`<span>${l.label}</span>`;strata.append(row)}for(const c of level.cuts){const line=document.createElement('div');line.dataset.event=c.id;line.className='cut '+(c.art?'vein':'fracture');line.style.left=c.x+'%';line.style.height=(c.top+1)*100/6+'%';if(c.art)line.style.backgroundImage=`url('${assetBase}assets/mineral-${c.art}.png')`;line.innerHTML=`<span>${c.label}</span>`;strata.append(line)}
 const bank=root.querySelector('#bank'),timeline=root.querySelector('#timeline'),signal=new AbortController();const on=(el,k,fn)=>el.addEventListener(k,fn,{signal:signal.signal});const buttons={};for(const id of level.bank){const b=document.createElement('button');b.dataset.id=id;b.className='event';let e=entries[id];b.innerHTML=e.art?`<img alt="" src="${assetBase}assets/${id.startsWith('L')?layerImage(e.art):'mineral-'+e.art+'.png'}"><span>${e.label}</span>`:`<img alt="" src="${assetBase}assets/g5/crystal_fault_fissure_crack.webp"><span>${e.label}</span>`;bank.append(b);buttons[id]=b;} let down=null,dragged=false,current=[];
 const earlier=root.querySelector('#earlier');
 const inspect=id=>{
   for(const el of strata.children)el.classList.toggle('examined',el.dataset.event===id);
 };
 function cancel(){
   const held=down;
   down=null;
   if(held?.b.hasPointerCapture(held.pid))held.b.releasePointerCapture(held.pid);
   held?.ghost?.remove();
   timeline.classList.remove('receiving');
 }
 on(bank,'pointerdown',e=>{
   const b=e.target.closest('.event');
   if(!e.isPrimary||e.button!==0||down||!b||b.disabled)return;
   down={id:b.dataset.id,x:e.clientX,y:e.clientY,b,pid:e.pointerId};
   dragged=false;
   b.setPointerCapture(e.pointerId);
   inspect(down.id);
 });
 const inside=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#timeline');
 on(bank,'pointermove',e=>{
   if(!down||e.pointerId!==down.pid)return;
   if(!dragged&&Math.hypot(e.clientX-down.x,e.clientY-down.y)>12){
     dragged=true;
     const ghost=document.createElement('span');
     ghost.className='floating-card';ghost.setAttribute('aria-hidden','true');
     ghost.textContent=entries[down.id].label;
     root.append(ghost);down.ghost=ghost;
   }
   if(!down.ghost)return;
   const rect=root.getBoundingClientRect();
   down.ghost.style.left=(e.clientX-rect.left)*root.offsetWidth/rect.width+'px';
   down.ghost.style.top=(e.clientY-rect.top)*root.offsetHeight/rect.height+'px';
   timeline.classList.toggle('receiving',Boolean(inside(e)));
 });
 for(const type of ['pointercancel','lostpointercapture'])on(bank,type,e=>{
   if(down?.pid===e.pointerId){dragged=true;cancel();inspect(null)}
 });
 on(root.ownerDocument.defaultView,'blur',cancel);
 on(root,'pointerup',e=>{
   if(!down||e.pointerId!==down.pid)return;
   const id=down.id;
   if(Math.hypot(e.clientX-down.x,e.clientY-down.y)>12)dragged=true;
   const drop=dragged&&inside(e);
   cancel();
   if(drop)act('edit',{type:'add',id});
   else if(dragged)inspect(null);
 });
 on(bank,'click',e=>{
   const b=e.target.closest('.event');
   if(b&&(!dragged||e.detail===0)){inspect(b.dataset.id);act('edit',{type:'add',id:b.dataset.id})}
   dragged=false;
 });
 on(timeline,'click',e=>{
   const b=e.target.closest('button[data-id]');
   if(b){inspect(b.dataset.id);act('edit',{type:'remove',id:b.dataset.id})}
 });
 // To move the last event one step earlier, append its predecessor again
 // through the two existing journal operations. No new persisted action.
 on(earlier,'click',()=>{
   if(current.length<2||earlier.disabled)return;
   const id=current.at(-2);
   inspect(current.at(-1));
   act('edit',{type:'remove',id});
   if(!current.includes(id))act('edit',{type:'add',id});
 });
for(const k of ['hint','reset','mute'])on(root.querySelector('#'+k),'click',()=>act(k));
 function render(s,msg,kind,saved,muted,animateEdit){const prior=current;current=s.order.slice();earlier.disabled=current.length<2||s.solved;if(!current.length&&!down)inspect(null);for(const [id,b] of Object.entries(buttons))b.disabled=s.order.includes(id)||s.solved;timeline.replaceChildren();for(let i=0;i<level.bank.length;i++){const id=s.order[i],el=document.createElement(id?'button':'div');el.className='slot';if(id){el.dataset.id=id;el.disabled=s.solved;el.textContent=entries[id].label;}else{el.classList.add('empty');el.textContent=String(i+1).toLocaleString('ar-SA')}timeline.append(el);
// Saved timelines should be painted in place, without replaying old edits.
if(id&&prior[i]!==id&&animateEdit){
 const doc=timeline.ownerDocument;
 if(!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce'){
 const prev=prior.indexOf(id);
 const before=prev>=0?timeline.children[prev]:null;
 const dx=before?before.offsetLeft-el.offsetLeft:0;
 el.animate([{translate:dx+'px '+(prev<0?12:0)+'px',opacity:.65},{translate:'0px -2px',opacity:1,offset:.78},{translate:'0px 0px'}],{duration:275,easing:'ease-out'});
 }
}}root.querySelector('#status').textContent=msg;root.querySelector('#status').dataset.kind=kind;root.querySelector('#save').textContent=saved;root.querySelector('#mute').textContent=muted?'صامت':'صوت';root.querySelector('#mute').setAttribute('aria-pressed',String(muted));root.querySelector('#mute').setAttribute('aria-label',muted?'تفعيل الصوت':'كتم الصوت');}return{render,dispose:()=>{cancel();signal.abort()}};}
const view=authoredView(document.querySelector('#app'),definition,(type,arg)=>{if(type!=='mute')send(type==='edit'?arg:{type})});
return {setState(v,a,error){const state=E.snapshot(v);view.render(state,error|| (state.solved?'أعدت بناء التسلسل الزمني بدقة!':a.type==='hint'?E.hint(v):state.complete?'خط الزمن غير متسق. المس الأحداث المتعارضة لإعادة ترتيبها.':'رتّب الأحداث من الأقدم إلى الأحدث.'),error?'error':state.solved?'success':a.type==='hint'?'hint':'info','',true,!error&&(a.type==='add'||a.type==='remove'))},dispose(){view.dispose()}};

}