import {stages} from './stages.mjs';
import {art} from './art.mjs';
import {styles} from './style.mjs';
import {initial,recordOf,run,route,stageOf,transition,validateState,won,ar} from './engine.mjs';
const NS='http://www.w3.org/2000/svg';
const clone=x=>structuredClone(x);
const reduced=()=>globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches===true;
export function createDriver({target,signal,services,verifiedResources}){
 const doc=target.ownerDocument;
 let saved=initial(),root=null,view=null,epoch=0,stageAbort=null,frame=null,delay=null,menuOpen=false,status=''; const stageURL=new Map();
 const el=(tag,txt='',cl='')=>{const e=doc.createElement(tag);if(txt)e.textContent=txt;if(cl)e.className=cl;return e};
 const svg=(tag,attrs={})=>{const e=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e};
 function button(txt,fn,attr,value=''){const b=el('button',txt);b.type='button';b.onclick=fn;if(attr)b.setAttribute(attr,value);return b}
 function stopMotion(){if(frame!=null){cancelAnimationFrame(frame);frame=null}if(delay!=null){clearTimeout(delay);delay=null}view?.fx.replaceChildren()}
 function closeStage(){stopMotion();epoch++;stageAbort?.abort();stageAbort=null;stageURL.clear()}
 function resolveAsset(id){const a=art.assets[id];if(!a)throw Error('Unmapped garden asset '+id);
  if(!stageURL.has(id)){const url=new URL(a.path,import.meta.url);stageURL.set(id,verifiedResources?Promise.resolve(verifiedResources.url(url,stageAbort.signal)):Promise.resolve(url.href))}return stageURL.get(id)}
 function image(id,x,y,w,h=w,anchor=art.assets[id]?.anchor||[.5,.5]){
  const at=epoch,im=svg('image',{x:x-w*anchor[0],y:y-h*anchor[1],width:w,height:h,preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'});
  resolveAsset(id).then(url=>{if(at===epoch&&!signal.aborted)im.setAttribute('href',url)},()=>{if(at===epoch&&!signal.aborted&&view){status='تعذر تحميل صورة من الحديقة.';view.status.textContent=status}});
  return im
 }
 const points=pts=>pts.map(x=>x.join(',')).join(' ');
 function line(pts,color,width,extra={}){return svg('polyline',{points:points(pts),fill:'none',stroke:color,'stroke-width':width,'stroke-linecap':'round','stroke-linejoin':'round',...extra})}
 function label(txt,x,y,size=34){const t=svg('text',{x,y,'text-anchor':'middle','dominant-baseline':'middle',class:'vis-text',direction:'ltr'});t.style.fontSize=size+'px';t.textContent=txt;return t}
 function atIntersection(a,b,c,d){const av=a[0]===b[0],cv=c[0]===d[0];if(av===cv)return null;
  const [v,w,p,q]=av?[a,b,c,d]:[c,d,a,b],x=v[0],y=p[1];
  if(x>Math.min(p[0],q[0])+3&&x<Math.max(p[0],q[0])-3&&y>Math.min(v[1],w[1])+3&&y<Math.max(v[1],w[1])-3)return [x,y];return null}
 function drawStatic(map,stage,g){
  const W=1000,H=1200;const bg=image(g.assets.background,W/2,H/2,W,H);bg.setAttribute('preserveAspectRatio','xMidYMid slice');map.append(bg);
  const quiet=image(g.assets.surface,W/2,H/2,W,H);quiet.setAttribute('preserveAspectRatio','xMidYMid slice');quiet.setAttribute('opacity','.27');map.append(quiet);
  map.append(image(g.assets.trellis,822,128,235));
  const channels=svg('g'),bridges=svg('g');map.append(channels,bridges);
  const sourceLink=[g.sourceXY,[g.sourceXY[0],g.junctions[0].xy[1]]];channels.append(line(sourceLink,'#63533f',16),line(sourceLink,'#e2cfa2',7));
  const segments=[],crossings=new Map();
  for(const e of g.channelEdges){const pts=e.polyline;channels.append(line(pts,'#715d43',14),line(pts,'#ddcda7',7));for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i];for(const [c,d,id] of segments){if(e.from+':'+e.outlet===id)continue;const cross=atIntersection(a,b,c,d);if(cross)crossings.set(cross.join(),cross)}
    segments.push([a,b,e.from+':'+e.outlet]);
   }
   const p0=pts[0];channels.append(image('shared/channel_t',p0[0],p0[1],33));
   const p1=pts[1];channels.append(image('shared/channel_straight',(p1[0]+p0[0])/2,(p1[1]+p0[1])/2,46));
   if(pts.length>2)channels.append(image('shared/channel_bend',p1[0],p1[1],38));
  }
  for(const [x,y] of crossings.values()){bridges.append(line([[x-11,y],[x+11,y]],'#f4e9c6',17),image('shared/channel_bridge',x,y,37))}
  map.append(image(g.sourceAsset,...g.sourceXY,128));
  const valves=g.junctions.map(j=>{const z=svg('g');z.append(image(j.baseAsset,...j.xy,75));const rotor=image(j.rotorAsset,...j.xy,67);z.append(rotor);const title=svg('title'),mark=label('',j.xy[0]+82,j.xy[1],31);z.append(title,mark);map.append(z);return {z,rotor,title,mark,j}});
  const basins=g.basins.map(b=>{const [x,y]=b.xy;const z=svg('g');z.append(image(b.basinAsset,x,y,144));const plant=svg('g'),lab=label('',x,y+57,37);z.append(plant,lab);map.append(z);return {b,plant,lab,paint:''}});
  return {valves,basins};
 }
 function animatePulse(trace){
  if(!view||!trace)return;stopMotion();const st=stageOf(saved.active),g=art.bindings[st.id],fx=view.fx;
  const pts=[g.sourceXY,g.junctions[0].xy];const activeEdges=g.channelEdges.filter(e=>trace.edges.includes(e.from+':'+e.outlet));
  for(const edgeId of trace.edges){const e=activeEdges.find(e=>e.from+':'+e.outlet===edgeId);if(!e)continue;pts.push(...e.polyline);if(Number.isInteger(e.to))pts.push(g.junctions[e.to].xy);else pts.push(g.basins.find(b=>b.id===e.to).xy)}
  const trail=line(pts,'#258795',9);fx.append(trail);const end=pts[pts.length-1];const p0=pts[0],p1=pts[1];fx.append(image('shared/water_straight',(p0[0]+p1[0])/2,(p0[1]+p1[1])/2,42));const firstTurn=activeEdges[0]?.polyline[1];if(firstTurn)fx.append(image('shared/water_bend',firstTurn[0],firstTurn[1],36));
  if(reduced()){const splash=image('shared/splash',...end,84);fx.append(splash);return}
  const dot=image('shared/drop',0,0,60),total=trail.getTotalLength(),at=epoch;fx.append(dot);let t0=null;
  const tick=t=>{if(at!==epoch||signal.aborted)return;t0??=t;const f=Math.min(1,(t-t0)/425);const p=trail.getPointAtLength(total*f);dot.setAttribute('transform','translate('+p.x+' '+p.y+')');if(f<1)frame=requestAnimationFrame(tick);else{frame=null;dot.remove();fx.append(image('shared/splash',...end,84));delay=setTimeout(()=>{if(at===epoch)fx.replaceChildren();delay=null},220)}};
  frame=requestAnimationFrame(tick)
 }
 function refresh(rebuildMenu=false){
  if(!view)return;const st=stageOf(saved.active),r=recordOf(saved),v=run(st,r.journal),g=art.bindings[st.id];
  view.wrap.dataset.gardenWon=String(v.won);view.wrap.dataset.gardenActive=st.id;view.status.textContent=status;
  view.stock.textContent='الماء '+ar(st.sourceUnits-v.spent)+' من '+ar(st.sourceUnits);view.budget.textContent='التبديلات المتاحة '+ar(st.turnBudget-v.turns)+' من '+ar(st.turnBudget);
  view.pulse.disabled=v.won;view.undo.disabled=!r.journal.length||v.won;view.reset.disabled=!r.journal.length||v.won;
  view.title.textContent=st.titleAr+' · '+ar(st.order)+'/١٠';view.menu.hidden=!menuOpen;view.pick.setAttribute('aria-expanded',String(menuOpen));
  view.done.hidden=!v.won;if(v.won&&!view.done.firstChild){const medal=svg('svg',{width:38,height:38,viewBox:'0 0 100 100','aria-hidden':'true'});medal.append(image('shared/success_ring',50,50,96));view.done.append(medal,el('span','ارتوت الحديقة كاملة.'))}
  for(const btn of view.groupBtns){const group=+btn.dataset.gardenGroup;btn.disabled=v.won;btn.setAttribute('aria-pressed',String(Boolean(v.mask&(1<<group))));btn.textContent=ar(group+1)+' '+(v.mask&(1<<group)?'◀':'▶');btn.setAttribute('aria-label','تبديل المجموعة '+ar(group+1)+'، الوضع '+ar((v.mask>>group)&1))}
  for(const {j,rotor,title,mark} of view.valves){const bit=((v.mask>>j.group)&1)^j.offset;rotor.setAttribute('transform','rotate('+(bit?45:-45)+' '+j.xy.join(' ')+')');mark.textContent=ar(j.group+1)+(bit?' ◀':' ▶');title.textContent='مفترق '+ar(j.id+1)+'، مجموعة '+ar(j.group+1)+': '+ar(bit+1)}
  for(const vb of view.basins){const ix=Number(vb.b.id.slice(1)),value=v.fills[ix],goal=st.targets[ix],kind=value===0?0:value===goal?2:1,artId=vb.b.growthAssets[kind];vb.lab.textContent=ar(ix+1)+': '+ar(value)+'/'+ar(goal);if(vb.paint!==artId){vb.paint=artId;vb.plant.replaceChildren(image(artId,vb.b.xy[0],vb.b.xy[1]+5,142))}}
  view.ledger.textContent='الأحواض: '+v.fills.map((f,i)=>ar(i+1)+' ('+ar(f)+' من '+ar(st.targets[i])+')').join('، ');
  view.directions.replaceChildren();for(const j of st.junctions){const bit=((v.mask>>j.group)&1)^j.offset,k=j.outputs[bit];view.directions.append(el('li','مفترق '+ar(j.id+1)+'، مجموعة '+ar(j.group+1)+' ← '+(typeof k==='number'?'مفترق '+ar(k+1):'حوض '+ar(1+Number(k.slice(1))))))}
  if(rebuildMenu||menuOpen){for(const b of view.menu.children){const id=b.dataset.gardenStage;const a=stageOf(id);b.setAttribute('aria-current',String(id===st.id));b.setAttribute('aria-label','المرحلة '+ar(a.order)+' · '+a.titleAr+(recordOf(saved,id).solved?' · مكتملة':''));b.textContent=ar(a.order)+(recordOf(saved,id).solved?' ✓':'')}}
 }
 function mountStage(){
  closeStage();stageAbort=new AbortController();if(signal.aborted)stageAbort.abort();const st=stageOf(saved.active),g=art.bindings[st.id];
  root.replaceChildren();const css=el('style',styles),wrap=el('section');wrap.dir='rtl';wrap.setAttribute('aria-label','حدائق الينابيع');root.append(css,wrap);
  const hd=el('div','','hd'),title=el('h3'),pick=button('المراحل',()=>{menuOpen=!menuOpen;refresh(true)},'data-garden-pick');hd.append(title,pick);
  const menu=el('div','','stage-buttons');menu.setAttribute('role','group');menu.setAttribute('aria-label','مراحل حدائق الينابيع');
  for(const s of stages)menu.append(button(ar(s.order),()=>{menuOpen=false;services.dispatch({type:'stage',id:s.id})},'data-garden-stage',s.id));
  const metrics=el('div','','metrics'),stock=el('span'),budget=el('span');metrics.append(stock,budget);
  const visual=el('div','','visual'),map=svg('svg',{viewBox:'0 0 1000 1200',preserveAspectRatio:'xMidYMid meet',role:'img','aria-label':'شبكة القنوات. تفاصيل التوجيه متاحة نصيًا أسفل الأزرار.'});visual.append(map);const {valves,basins}=drawStatic(map,st,g);const fx=svg('g',{'pointer-events':'none'});map.append(fx);
  const groups=el('div','','groups');groups.setAttribute('aria-label','مجموعات البوابات');const groupMark=svg('svg',{width:28,height:28,viewBox:'0 0 100 100','aria-hidden':'true'});groupMark.append(image('shared/group_plaque',50,50,96));groups.append(groupMark);const groupBtns=[];
  for(const ctl of g.groupControls){const b=button('',()=>services.dispatch({type:'toggle',group:ctl.group}),'data-garden-group',ctl.group);groupBtns.push(b);groups.append(b)}
  const ops=el('div','','ops'),pulse=button('أرسل الماء',()=>services.dispatch({type:'pulse'}),'data-garden-pulse'),undo=button('تراجع',()=>services.dispatch({type:'undo'}),'data-garden-undo'),reset=button('إعادة',()=>services.dispatch({type:'reset'}),'data-garden-reset');ops.append(pulse,undo,reset);
  const msg=el('p','','status');msg.setAttribute('data-garden-status','');msg.setAttribute('role','status');msg.setAttribute('aria-live','polite');const done=el('div','','win');
  const legend=el('details','','legend'),summary=el('summary','تعليمات ومسارات البوابات'),ledger=el('p'),directions=el('ul');legend.append(summary,el('p','كل قطرة لها مكان. بدّل مجموعة لتغيير كل بواباتها، ثم أرسل وحدة ماء واحدة. الحوض الممتلئ يرفض القطرة ولا يستهلك الماء.'),ledger,directions);
  legend.addEventListener('toggle',()=>{if(!legend.open||legend.querySelector('[data-rawaa]'))return;const portrait=svg('svg',{width:54,height:54,viewBox:'0 0 100 100','aria-hidden':'true','data-rawaa':''});portrait.append(image('shared/rawaa_welcome',50,50,100));ledger.before(portrait)});wrap.append(hd,menu,metrics,visual,groups,ops,msg,done,legend);view={wrap,title,pick,menu,stock,budget,pulse,undo,reset,groupBtns,status:msg,done,ledger,directions,valves,basins,fx};refresh(true)
 }
 return {mount(){root=target.attachShadow({mode:'open'});signal.addEventListener('abort',closeStage,{once:true});mountStage()},dispose(){signal.removeEventListener('abort',closeStage);closeStage();view=null;root=null},
 snapshot:()=>clone(saved),serialize:()=>clone(saved),validateState,restore(s){if(!validateState(s))return false;saved=clone(s);if(root)mountStage();return true},isSolved:()=>won(saved),
 dispatch(a){const result=transition(saved,a);if(!result.state){status=result.error;refresh();return false}const prev=saved.active;saved=result.state;status=result.message??'';if(prev!==saved.active){mountStage()}else{stopMotion();refresh();if(result.trace)animatePulse(result.trace)}return true}};
}
