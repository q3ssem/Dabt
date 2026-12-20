import {initial,stageOf,recordOf,replay,reached,won,transition,validateState} from './engine.mjs';
import {stages} from './stages.mjs';
import {art} from './art.mjs';
import {styles} from './style.mjs';
export function createDriver({target,signal,services,verifiedResources}){
 const doc=target.ownerDocument,urls=new Map();
 let saved=initial(),root,host,epoch=0,selection=new Set(),destination=null,feedback='',invalid=[],menu=false,rules=false,anim=null,focusTarget=null;
 const el=(tag,text,cls)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined&&text!==null)n.textContent=text;return n};
 const btn=(text,handler,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=handler;return n};
 const bname=(g,b)=>b===0?'مرسى البداية':b===g.goalBank?'مرسى الوصول':'مرسى الجزيرة';
 const num=x=>String(x);
 function pic(path,cls='prop'){
  const n=el('img',null,cls);n.alt='';n.decoding='async';const token=epoch;
  if(!urls.has(path)){
   const url=new URL('./assets/'+path+'.webp',import.meta.url);
   const request=verifiedResources?verifiedResources.url(url,signal):Promise.resolve(url.href);
   urls.set(path,Promise.resolve(request).catch(e=>{urls.delete(path);throw e}));
  }
  urls.get(path).then(url=>{if(!signal.aborted&&token===epoch)n.src=url}).catch(()=>{if(!signal.aborted&&token===epoch){n.remove();const notice=root?.querySelector('[data-status]');if(notice)notice.textContent='تعذّر تحميل رسم من رسوم المرحلة.'}});
  return n;
 }
 const place=(n,x,y,w,h)=>{Object.assign(n.style,{left:(x*100)+'%',top:(y*100)+'%',width:(w*100)+'%',height:(h*100)+'%'});return n};
 function makeBoat(group,binding,p,cargo){
  const slot=binding.banks[p.boat],boat=place(el('div',null,'boat'),slot.dock[0],slot.dock[1],...binding.boatSizeNormalized);
  boat.dataset.boat=String(p.boat);
  if(anim){boat.append(place(pic('shared/wake'),.50,.86,.88,.45),place(pic('shared/ripple'),.49,.65,1.08,.65))}
  boat.append(pic(binding.boatAsset,'hull'));
  const guide=pic(anim||cargo.length?binding.seatedGuideAsset:binding.guideAsset,'guide');boat.append(guide);
  cargo.forEach((id,i)=>{const a=binding.boatCargoAnchors[i];if(a){if(!anim)boat.append(place(pic('shared/selection_ring'),a[0],a[1]+.12,.33,.44));boat.append(place(pic(binding.cargoAssets[id]),a[0],a[1],.33,.55))}});
  group.append(boat);return boat;
 }
 function paintBoard(g,p){
  const b=art[g.id],scene=el('div',null,'scene');scene.setAttribute('role','img');
  const summary=b.banks.map(bank=>bname(g,bank.id)+': '+g.entities.filter((_,i)=>p.positions[i]===bank.id).map(e=>e.labelAr).join('، '));scene.setAttribute('aria-label',summary.join('؛ '));
  scene.append(pic(b.assets.background,'ground'));
  const scenery=el('div',null,'layer'),animals=el('div',null,'layer');scene.append(scenery,animals);
  for(const bank of b.banks){
   const [x,y]=bank.dock;
   const prop=bank.id===0?b.assets.dock_near:bank.id===g.goalBank?b.assets.dock_far:b.assets.island;
   if(prop)scenery.append(place(pic(prop),x,y,bank.islandAsset?.33:.43,bank.islandAsset?.24:.21));
   if(bank.id===0&&b.assets.mooring)scenery.append(place(pic(b.assets.mooring),.25,.70,.12,.12));
   const occupants=g.entities.map((e,i)=>({e,i})).filter(({e,i})=>p.positions[i]===bank.id&&!selection.has(e.id)&&!anim?.cargo.includes(e.id));
   const [l,t,w,h]=bank.cargoRect,cols=Math.max(1,Math.min(5,occupants.length)),rows=Math.ceil(occupants.length/cols);
   occupants.forEach(({e},j)=>{const row=Math.floor(j/cols),inRow=Math.min(cols,occupants.length-row*cols),width=w/cols;
    animals.append(place(pic(b.cargoAssets[e.id]),l+w/2+(j%cols-(inRow-1)/2)*width,t+(row+.5)*h/rows,Math.min(width,.2),Math.min(h/rows,.18)))});
  }
  const arriving=anim&&anim.stage===g.id,boat=makeBoat(animals,b,p,arriving?anim.cargo:[...selection]);
  if(arriving){
   const old=b.banks[anim.from].dock,now=b.banks[p.boat].dock;
   const moving=boat.animate?.([{left:old[0]*100+'%',top:old[1]*100+'%'},{left:now[0]*100+'%',top:now[1]*100+'%'}],{duration:280,easing:'ease-in-out'});const acceptedAnim=anim;
   const finish=()=>{if(!signal.aborted&&anim===acceptedAnim){anim=null;if(host)render()}};
   if(moving)moving.finished.then(finish,()=>{});else queueMicrotask(finish);
  }
  if(reached(g,p)&&!arriving)scene.append(place(pic('shared/success'),.50,.4,.27,.22));
  return scene;
 }
 function rememberFocus(){const n=root?.activeElement;const k=n&&['cargo','dest','sail','pick','stage','undo','reset','rules'].find(k=>Object.hasOwn(n.dataset,k));if(k)focusTarget=[k,n.dataset[k]]}
 function render(){
  if(!root||signal.aborted)return;epoch++;rememberFocus();
  const g=stageOf(saved.active),r=recordOf(saved),p=replay(g,r.journal),done=reached(g,p),b=art[g.id];
  const style=el('style');style.textContent=styles;host=el('section',null,'game');host.dir='rtl';host.dataset.activeStage=g.id;host.dataset.won=String(done);host.setAttribute('aria-label','قوافل المدّ');
  const header=el('div',null,'mast'),title=el('h3',g.order+' · '+g.titleAr);
  const choose=btn(menu?'إغلاق المراحل':'المراحل',()=>{menu=!menu;render()});choose.dataset.pick='';choose.setAttribute('aria-expanded',String(menu));
  const ruleBtn=btn(rules?'إغلاق الدليل':'دليل الرحلة',()=>{rules=!rules;render()});ruleBtn.dataset.rules='';ruleBtn.setAttribute('aria-expanded',String(rules));header.append(title,choose,ruleBtn);host.append(header);
  const pager=el('nav',null,'pager');pager.hidden=!menu;pager.setAttribute('aria-label','اختيار المرحلة');for(const s of stages){
   const a=btn(num(s.order)+(recordOf(saved,s.id).won?' ✓':''),()=>{menu=false;services.dispatch({type:'stage',id:s.id})});a.dataset.stage=s.id;a.setAttribute('aria-label',s.order+' · '+s.titleAr);a.title=s.titleAr;a.setAttribute('aria-current',String(g.id===s.id));pager.append(a)}
  host.append(pager,paintBoard(g,p));
  const weight=g.entities.reduce((n,e)=>n+(selection.has(e.id)?e.weight:0),0);
  const sum=el('div',null,'row');sum.append(el('strong',bname(g,p.boat)),el('span','الوزن '+weight+'/'+g.capacityWeight+' · الأماكن '+selection.size+'/'+g.maxCargoItems),el('span','الرحلات '+r.journal.length));host.append(sum);
  const tray=el('div',null,'tray');tray.setAttribute('role','group');tray.setAttribute('aria-label','حمولة مرسى القارب');
  g.entities.forEach((e,i)=>{if(p.positions[i]!==p.boat)return;
   const choose=btn(null,()=>{if(selection.has(e.id))selection.delete(e.id);else selection.add(e.id);feedback='';invalid=[];anim=null;render()});
   choose.dataset.cargo=e.id;choose.disabled=done;choose.dataset.conflict=String(invalid.includes(e.id));choose.setAttribute('aria-pressed',String(selection.has(e.id)));choose.setAttribute('aria-label',e.labelAr+'، الوزن '+num(e.weight));choose.append(pic(b.cargoAssets[e.id],'cargo-icon'),el('span',e.labelAr+' · '+num(e.weight)));tray.append(choose)});
  host.append(tray);
  const dest=el('div',null,'destination');dest.append(el('span','إلى:'));
  for(const id of g.connections[p.boat]){const d=btn(bname(g,id),()=>{destination=id;feedback='';invalid=[];anim=null;render()});d.dataset.dest=String(id);d.disabled=done;d.setAttribute('aria-pressed',String(destination===id));dest.append(d)}host.append(dest);
  const actions=el('div',null,'actions');
  const sail=btn('أبحر',()=>services.dispatch({type:'sail',toBank:destination,cargo:[...selection]}),'primary');sail.dataset.sail='';sail.disabled=done||destination===null;
  const undo=btn('تراجع',()=>services.dispatch({type:'undo'}));undo.dataset.undo='';undo.disabled=!r.journal.length;
  const reset=btn('إعادة',()=>services.dispatch({type:'reset'}));reset.dataset.reset='';reset.disabled=!r.journal.length&&!selection.size;actions.append(sail,undo,reset);host.append(actions);
  const msg=el('p',done?'وصلت القافلة كاملة. كل رحلة كانت جزءًا من الخطة.':feedback||'رتّب الحمولة وفكّر فيما ستتركه خلفك.','status');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');msg.dataset.status='';host.append(msg);
  const ruleText=el('aside',null,'rules');ruleText.hidden=!rules;
  ruleText.append(el('h4','قبل الإبحار'),el('p','ورد يراقب مرسى وصوله وحده. انقل الجميع إلى مرسى الوصول دون ترك أي زوج متعارض وحده. التفريغ تلقائي والعودة فارغًا مسموحة.'));const ul=el('ul');
  for(const [i,j] of g.conflicts)ul.append(el('li',g.entities[i].labelAr+' + '+g.entities[j].labelAr));ruleText.append(ul);host.append(ruleText);
  root.replaceChildren(style,host);
  if(focusTarget){const [k,v]=focusTarget;focusTarget=null;const n=Array.from(host.querySelectorAll('button')).find(n=>n.dataset[k]===v&&!n.disabled&&n.getClientRects().length);n?.focus({preventScroll:true})}
 }
 function defaults(){const g=stageOf(saved.active),p=replay(g,recordOf(saved).journal),dirs=g.connections[p.boat];selection=new Set();invalid=[];destination=dirs.length===1?dirs[0]:null}
 return {
  mount(){root=target.attachShadow({mode:'open'});defaults();render()},
  dispose(){epoch++;anim=null;urls.clear();host=null;root=null},
  snapshot:()=>structuredClone(saved),serialize:()=>structuredClone(saved),validateState,isSolved:()=>won(saved),
  restore(s){if(!validateState(s))return false;saved=structuredClone(s);anim=null;defaults();if(root)render();return true},
  dispatch(a){
   const g=stageOf(saved.active),from=replay(g,recordOf(saved).journal).boat;
   const out=transition(saved,a);if(!out.state){feedback=out.message;invalid=out.conflicts||[];anim=null;render();return false}
   saved=out.state;anim=null;
   if(a.type==='stage'){rules=false;menu=false}
   if(a.type==='sail'&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches)anim={stage:g.id,from,cargo:[...a.cargo]};
   defaults();feedback=({sail:'وصل القارب وأُفرغت الحمولة.',undo:'رجعت الرحلة السابقة.',reset:'عادت القافلة إلى نقطة البداية.'})[a.type]||'';render();return true;
  }
 };
}
