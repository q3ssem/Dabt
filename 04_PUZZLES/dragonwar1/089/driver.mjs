import {initial,stageOf,recordOf,replay,reached,won,transition,validateState} from './engine.mjs';
import {stages} from './stages.mjs';
import {art} from './art.mjs';
import {styles} from './style.mjs';
export function createDriver({target,signal,services,verifiedResources}){
 const doc=target.ownerDocument,urls=new Map(),motion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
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
 // West/east are physical positions in the painted water, not inline-start/end:
 // the Arabic UI stays RTL, but the start jetty always sits on the left.
 // All ten original landscapes have the same clear mid-water corridor. Keep the
 // horizon and every sprite upright; only their presentation anchors change.
 function crossingArt(g){
  const original=art[g.id];
  return {...original,banks:original.banks.map(bank=>{
   const west=bank.id===g.startBank,east=bank.id===g.goalBank;
   const x=west?.205:east?.795:.5;
   return {...bank,dock:[x,.535],
    landing:west?[.13,.637]:east?[.87,.637]:[.5,.405],
    cargoRect:west?[.025,.76,.43,.19]:east?[.545,.76,.43,.19]:[.365,.32,.27,.105]};
  })};
 }
 // Rendering only. Source imagery and game topology never change.
 let flight=null;
 const reduced=()=>doc.documentElement.dataset.motion==='reduce'||motion.matches;
 function motionChanged(){if(reduced()&&anim){anim=null;cancelFlight();if(root)render()}}
 function cancelFlight(){if(flight){flight.cancel();flight=null}}
 function animatePassage(boat,binding,trip,finish){
  const old=binding.banks[trip.from].dock,now=binding.banks[trip.to].dock;
  const dx=old[0]-now[0],dy=old[1]-now[1],distance=Math.hypot(dx,dy);
  if(!boat.animate||!distance){queueMicrotask(finish);return}
  const [w,h]=binding.boatSizeNormalized,driftSign=(now[0]>=old[0]?1:-1);
  // Relative transforms preserve the 1:1 map and resize with it. The hull, guide,
  // wake and passengers ride the very same layer; there is no per-frame layout.
  const frame=(offset,remaining,drift,bob,roll)=>({
    offset,transform:'translate('+(-50+(dx*remaining+drift*driftSign)*100/w)+'%, '+(-50+(dy*remaining+bob)*100/h)+'%) rotate('+(roll*driftSign)+'deg)'
  });
  const duration=Math.round(465+Math.min(.8,distance)*380);
  flight=boat.animate([
   frame(0,1,0,0,0),frame(.14,.95,.002,-.002,-1.4),
   frame(.43,.56,.008,-.004,1),frame(.73,.13,.005,.001,-.8),
   frame(.92,.012,.001,-.001,.45),frame(1,0,0,0,0)
  ],{duration,easing:'linear'});
  const run=flight;
  run.finished.then(()=>{if(flight===run){flight=null;finish()}},()=>{});
 }
 function makeBoat(group,binding,p,cargo){
  const slot=binding.banks[p.boat],boat=place(el('div',null,'boat'),slot.dock[0],slot.dock[1],...binding.boatSizeNormalized);
  boat.dataset.boat=String(p.boat);
  if(anim){const wakeX=p.boat>anim.from?.19:.81;const wake=place(pic('shared/wake','prop wake'),wakeX,.67,.53,.31),ripple=place(pic('shared/ripple','prop ripple'),.49,.65,1.08,.65);boat.append(wake,ripple)}
  boat.append(pic(binding.boatAsset,'hull'));
  const guide=pic(anim||cargo.length?binding.seatedGuideAsset:binding.guideAsset,'guide');boat.append(guide);
  cargo.forEach((id,i)=>{const a=binding.boatCargoAnchors[i];if(a){if(!anim)boat.append(place(pic('shared/selection_ring'),a[0],a[1]+.12,.33,.44));boat.append(place(pic(binding.cargoAssets[id]),a[0],a[1],.33,.55))}});
  group.append(boat);return boat;
 }
 function paintBoard(g,p){
  const b=crossingArt(g),scene=el('div',null,'scene');scene.setAttribute('role','img');
  const summary=b.banks.map(bank=>bname(g,bank.id)+': '+g.entities.filter((_,i)=>p.positions[i]===bank.id).map(e=>e.labelAr).join('، '));scene.setAttribute('aria-label','مرسى البداية يسارًا ومرسى الوصول يمينًا. '+summary.join('؛ '));
  scene.append(pic(b.assets.background,'ground'));
  const scenery=el('div',null,'layer'),animals=el('div',null,'layer');scene.append(scenery,animals);
  for(const bank of b.banks){
   const [x,y]=bank.landing;
   const prop=bank.id===0?b.assets.dock_near:bank.id===g.goalBank?b.assets.dock_far:b.assets.island;
   if(prop)scenery.append(place(pic(prop),x,y,bank.islandAsset?.30:.31,bank.islandAsset?.23:.29));
   if(bank.id===0&&b.assets.mooring)scenery.append(place(pic(b.assets.mooring),.035,.656,.081,.081));
   const occupants=g.entities.map((e,i)=>({e,i})).filter(({e,i})=>p.positions[i]===bank.id&&!selection.has(e.id)&&!anim?.cargo.includes(e.id));
   const [l,t,w,h]=bank.cargoRect,cols=Math.max(1,Math.min(4,occupants.length)),rows=Math.ceil(occupants.length/cols);
   occupants.forEach(({e},j)=>{const row=Math.floor(j/cols),inRow=Math.min(cols,occupants.length-row*cols),width=w/cols;
    animals.append(place(pic(b.cargoAssets[e.id]),l+w/2+(j%cols-(inRow-1)/2)*width,t+(row+.5)*h/rows,Math.min(width,.2),Math.min(h/rows,.18)))});
  }
  const arriving=anim&&anim.stage===g.id,boat=makeBoat(animals,b,p,arriving?anim.cargo:[...selection]);
  const journal=recordOf(saved).journal,lastFrom=journal.length>1?journal[journal.length-2].toBank:g.startBank;
  boat.dataset.facing=p.boat<lastFrom?'west':'east';
  if(arriving){
   const acceptedAnim=anim;boat.dataset.voyage='';
   animatePassage(boat,b,acceptedAnim,()=>{if(!signal.aborted&&anim===acceptedAnim){anim=null;if(host)render()}});
  }
  if(reached(g,p)&&!arriving)scene.append(place(pic('shared/success'),.50,.4,.27,.22));
  return scene;
 }
 function rememberFocus(){const n=root?.activeElement;const k=n&&['cargo','dest','sail','pick','stage','undo','reset','rules'].find(k=>Object.hasOwn(n.dataset,k));if(k)focusTarget=[k,n.dataset[k]]}
 function render(){
  if(!root||signal.aborted)return;cancelFlight();epoch++;rememberFocus();
  const g=stageOf(saved.active),r=recordOf(saved),p=replay(g,r.journal),done=reached(g,p),b=art[g.id];
  const style=el('style');style.textContent=styles;host=el('section',null,'game');host.dir='rtl';host.dataset.activeStage=g.id;host.dataset.won=String(done);host.setAttribute('aria-label','قوافل المدّ');
  // The active stage landscape is the approved visual identity. Reuse the
  // verified URL (same resource as .ground); no extra art or gameplay hotspots.
  const backdrop=pic(b.assets.background,'identity-art');backdrop.setAttribute('aria-hidden','true');host.append(backdrop);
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
   choose.dataset.cargo=e.id;choose.disabled=done||!!anim;choose.dataset.conflict=String(invalid.includes(e.id));choose.setAttribute('aria-pressed',String(selection.has(e.id)));choose.setAttribute('aria-label',e.labelAr+'، الوزن '+num(e.weight));const mass=el('small',num(e.weight),'cargo-weight');mass.setAttribute('aria-hidden','true');choose.append(pic(b.cargoAssets[e.id],'cargo-icon'),mass,el('span',e.labelAr,'cargo-name'));tray.append(choose)});
  host.append(tray);
  const helm=el('div',null,'helm');const dest=el('div',null,'destination');dest.append(el('span','إلى:'));
  for(const id of g.connections[p.boat]){const d=btn(bname(g,id),()=>{destination=id;feedback='';invalid=[];anim=null;render()});d.dataset.dest=String(id);d.disabled=done||!!anim;d.setAttribute('aria-pressed',String(destination===id));dest.append(d)}helm.append(dest);
  const actions=el('div',null,'actions');
  const sail=btn('أبحر',()=>services.dispatch({type:'sail',toBank:destination,cargo:[...selection]}),'primary');sail.dataset.sail='';sail.disabled=done||!!anim||destination===null;
  const undo=btn('تراجع',()=>services.dispatch({type:'undo'}));undo.dataset.undo='';undo.disabled=!r.journal.length;
  const reset=btn('إعادة',()=>services.dispatch({type:'reset'}));reset.dataset.reset='';reset.disabled=!r.journal.length&&!selection.size;actions.append(sail,undo,reset);helm.append(actions);host.append(helm);
  const msg=el('p',anim?'القافلة تبحر إلى المرسى.':done?'وصلت القافلة كاملة. كل رحلة كانت جزءًا من الخطة.':feedback||'رتّب الحمولة وفكّر فيما ستتركه خلفك.','status');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');msg.dataset.status='';host.append(msg);
  const ruleText=el('aside',null,'rules');ruleText.hidden=!rules;
  ruleText.append(el('h4','قبل الإبحار'),el('p','يشرف الصياد على المرسى الذي يقف فيه فقط. انقل الجميع إلى مرسى الوصول دون ترك أي زوج متعارض وحده. التفريغ تلقائي والعودة فارغًا مسموحة.'));const ul=el('ul');
  for(const [i,j] of g.conflicts)ul.append(el('li',g.entities[i].labelAr+' + '+g.entities[j].labelAr));ruleText.append(ul);host.append(ruleText);
  root.replaceChildren(style,host);
  if(focusTarget){const [k,v]=focusTarget;focusTarget=null;const n=Array.from(host.querySelectorAll('button')).find(n=>n.dataset[k]===v&&!n.disabled&&n.getClientRects().length);n?.focus({preventScroll:true})}
 }
 function defaults(){const g=stageOf(saved.active),p=replay(g,recordOf(saved).journal),dirs=g.connections[p.boat];selection=new Set();invalid=[];destination=dirs.length===1?dirs[0]:null}
 return {
  mount(){
   root=target.attachShadow({mode:'open'});motion.addEventListener('change',motionChanged);
   // For an explicit stage choice, render only its assets on this first paint.
   const choice=target.closest('[data-trilogy-stage]')?.dataset.trilogyStage;
   if(choice&&choice!==saved.active){const next=transition(saved,{type:'stage',id:choice});if(next.state){saved=next.state;target.dataset.trilogyPreselected=choice}}
   defaults();render()
  },
  dispose(){motion.removeEventListener('change',motionChanged);cancelFlight();epoch++;anim=null;urls.clear();host=null;root=null},
  snapshot:()=>structuredClone(saved),serialize:()=>structuredClone(saved),validateState,isSolved:()=>won(saved),
  restore(s){if(!validateState(s))return false;saved=structuredClone(s);anim=null;defaults();if(root)render();return true},
  dispatch(a){
   const g=stageOf(saved.active),from=replay(g,recordOf(saved).journal).boat;
   const out=transition(saved,a);if(!out.state){feedback=out.code==='conflict'?out.message.replace('دون إشراف ورد.','دون إشراف الصياد.'):out.message;invalid=out.conflicts||[];anim=null;render();return false}
   saved=out.state;anim=null;
   if(a.type==='stage'){rules=false;menu=false}
   if(a.type==='sail'&&!reduced())anim={stage:g.id,from,to:a.toBank,cargo:[...a.cargo]};
   defaults();feedback=({sail:'وصل القارب وأُفرغت الحمولة.',undo:'رجعت الرحلة السابقة.',reset:'عادت القافلة إلى نقطة البداية.'})[a.type]||'';render();return true;
  }
 };
}
