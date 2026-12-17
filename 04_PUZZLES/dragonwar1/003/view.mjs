import stages from './stages.mjs';
import {createEngine} from './engine.mjs';
const NS='http://www.w3.org/2000/svg';
export const CSS=`:host{display:block;max-width:430px;margin:auto;color:#4b3824;font:16px/1.4 system-ui,sans-serif;direction:rtl}*{box-sizing:border-box}[hidden]{display:none!important}.screen{position:relative;isolation:isolate;min-height:932px;width:100%;padding:16px 12px 22px;background-color:#f2e0bd;background-image:var(--bg);background-size:100% 100%;display:flex;flex-direction:column;gap:12px}header{display:flex;align-items:center;gap:10px;background:#fff8e9e8;border-radius:14px;padding:10px}header img{width:65px;height:72px;object-fit:contain}h1{margin:0;font-size:22px}p{margin:0}.meta{font-size:13px;color:#6f5438}.controls,.conditions{display:flex;gap:6px;flex-wrap:wrap;align-items:center;justify-content:center}.controls button,.controls select{min-height:44px;min-width:44px;border:1px solid #a98954;background:#fff5de;border-radius:9px;color:#4b3824;font:inherit;padding:5px 9px}.controls select{flex:1}.controls button:disabled{opacity:.45}.board{position:relative;direction:ltr;width:100%;aspect-ratio:1;background:#fff7e660;border:1px solid #b59a73;border-radius:10px;touch-action:manipulation}.board svg{width:100%;height:100%;position:absolute;inset:0;overflow:visible;pointer-events:none}.piece{position:absolute;transform:translate(-50%,-50%);padding:0;border:0;background:none;display:grid;place-items:center;touch-action:manipulation}.piece img{width:100%;height:100%;object-fit:contain;pointer-events:none}.piece .glow{position:absolute;inset:0;pointer-events:none}.piece:focus-visible,button:focus-visible,select:focus-visible{outline:3px solid #24648e;outline-offset:1px}.chip{font-size:12px;padding:5px 7px;border-radius:8px;border:1px solid #a68856;background:#fffae8e8}.chip[data-ok=true]{background:#d4ebce;border-color:#48764a}.status{background:#fff8e9ee;border-radius:9px;border-inline-start:4px solid #927243;padding:10px;min-height:70px;font-size:15px}.win{color:#26632d;font-weight:bold}.small{font-size:13px;background:#fff8e9de;border-radius:9px;padding:7px}@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;

// Preserve the pre-R02 OWNER_VISUAL_V13 raster assets and presentation without reverting the multi-stage engine.
const CLASSIC_CSS=`:host{color:#304437}.screen{min-height:0;background:#f5f1e7;padding:12px 8px 16px;gap:10px}header{background:transparent;padding:0 8px;flex-direction:row-reverse;justify-content:space-between}header img{width:72px;height:78px}h1{font-size:25px;color:#304437}.board{background:transparent;border:0;isolation:isolate}.board svg{overflow:visible}.board>svg>line[stroke="#9a7a3e"]{display:none}.classic-mirror{min-width:44px;min-height:44px}.classic-mirror img{width:90%;height:90%;transition:transform 120ms ease}.classic-source,.classic-receiver,.classic-crystal{pointer-events:none}.classic-source::after{content:'';position:absolute;width:12%;height:12%;border-radius:50%;background:var(--ray);left:44%;top:44%}.classic-receiver::after{content:'';position:absolute;inset:-4%;border:2px solid var(--ray);border-radius:50%;box-shadow:0 0 0 transparent;transition:box-shadow 140ms ease,border-width 140ms ease}.classic-receiver[data-lit=true]::after{border-width:3px;box-shadow:0 0 8px var(--ray)}[data-color=gold]{--ray:#ab641b}[data-color=blue]{--ray:#236b9e}[data-color=shared]{--ray:#345844}.classic-crystal[data-lit=true] img{filter:drop-shadow(0 0 5px #f6dd75) drop-shadow(0 0 4px #e5bc41)}.gem-label{position:absolute;bottom:-.14em;left:0;right:0;text-align:center;font-size:10px;line-height:1;color:var(--ray);font-weight:700}.chip{background:transparent;border:0;border-bottom:2px solid #b4a587;border-radius:0;color:#594830;font-size:13px}.chip[data-ok=true]{background:transparent;color:#235e40;border-color:#367753}.status{min-height:54px;background:#e9e8d4;border-inline-start:3px solid #70886a;color:#304437}.small{background:transparent;color:#78694f}.controls button{background:#f9f0dc;color:#304437;border-color:#b9a986}.controls button[data-action=hint]{background:#345844;color:#fff4dd}@media(prefers-reduced-motion:reduce){.classic-mirror img,.classic-receiver::after{transition:none!important}}:host-context(html[data-motion=reduce]) .classic-mirror img,:host-context(html[data-motion=reduce]) .classic-receiver::after{transition:none!important}/* OMEGA R02 · FIRST40 · pz_laser — R01 sources, mirror (two tilts 90° apart, quarter turn in 155 ms about the centre),
   gold/blue/shared crystals bound to the engine's evaluation (dormant ↔ lit; shared: dormant / gold only / blue only / dual from the
   engine's ray points), receivers with the R01 glint when the engine lights them. Paper wash and the G5 rings stay off the art. */
/* W01 R10: retain the authored opaque scene; the host backdrop is not the board. */
.status{background:#fbf6ea9e!important;backdrop-filter:none}
.classic-mirror img{transition:transform 115ms cubic-bezier(.2,.84,.24,1)!important;object-fit:contain}
.classic-source img,.classic-receiver img,.classic-crystal img{object-fit:contain}
.classic-receiver::after{border:0!important;box-shadow:none!important;inset:-14%!important;border-radius:0!important;background:var(--om-glint) center/contain no-repeat;opacity:0;transition:opacity 155ms}
.classic-receiver[data-lit=true]::after{opacity:1}
.classic-crystal[data-lit=true] img{filter:drop-shadow(0 0 4px #f6dd75)!important}
.classic-source::after{display:none}
@media (prefers-reduced-motion:reduce){.classic-mirror img,.classic-receiver::after{transition:none!important}}
`;
export function createView({target,send,get,classicAsset}){const doc=target.ownerDocument,root=target.shadowRoot||target.attachShadow({mode:'open'});const style=doc.createElement('style');style.textContent=CSS+CLASSIC_CSS+`
.board{flex-shrink:0}
.board .piece:not(button){pointer-events:none}
.board button.classic-mirror{min-width:min(var(--runtime-touch,44px),var(--pitch));min-height:min(var(--runtime-touch,44px),var(--pitch))}
.mirror-tools{width:100%;color:#392b1b}
.mirror-tools summary{cursor:pointer;min-height:max(48px,var(--runtime-touch,44px));line-height:1.5;padding:12px;text-align:center;background:#fff9eb;border:1px solid #ac9164;border-radius:14px;font-weight:700}
.mirror-tools summary:focus-visible{outline:3px solid #24648e}
.mirror-list{max-height:176px;overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(128px,100%),1fr));gap:8px;margin-block:8px}
.mirror-list button{touch-action:manipulation;min-height:max(48px,var(--runtime-touch,44px));min-width:max(48px,var(--runtime-touch,44px));white-space:normal;padding:6px;line-height:1.45}
`;const screen=doc.createElement('main');
const r10=name=>`w01-r10/${name}.webp`;
for(const [css,asset] of [['--r10-scene','L01_scene'],['--r10-plaque','plaque'],['--om-glint','L06_glint'],['--beam-gold','beam_core_gold'],['--beam-blue','beam_core_blue']])screen.style.setProperty(css,`url("${classicAsset(r10(asset))}")`);
const r10CSS=doc.createElement('style');r10CSS.textContent=`
main.screen{background:#f2e0bd var(--r10-scene) center top/contain no-repeat!important;min-height:calc(100dvh - 64px);padding:14px 8px 15px;gap:8px}
.screen header{border:10px solid transparent;border-image:var(--r10-plaque) 24% 18% fill stretch;padding:0 16px;text-align:center;color:#39323b;flex-direction:row}
.screen header img{width:52px;height:60px}.screen header h1{font-size:22px;margin:0}.screen header p{font-size:13px}
.screen .status{border:8px solid transparent;border-image:var(--r10-plaque) 24% 18% fill stretch;background:transparent!important;color:#352944!important;padding:5px 18px}
.screen .small{background:#fff7e6e8;color:#302943;padding:5px 10px;margin:0;border-radius:8px}
.screen .chip{background:#fff7e6df;color:#403448;font-size:12px}
.screen .chip[data-ok=true]{color:#1b663e}
.screen .board{position:relative;background:transparent}
.screen .beam{position:absolute;height:8px;transform-origin:0 50%;background-size:100% 100%;pointer-events:none;z-index:1}
.screen .beam.gold{background-image:var(--beam-gold)}.screen .beam.blue{background-image:var(--beam-blue);mask-image:repeating-linear-gradient(to right,#000 0 10px,#0003 10px 15px)}
.screen .beam::after{content:'';position:absolute;inset:3px 0;background:#fff1b4}
.screen .beam.blue::after{background:repeating-linear-gradient(to right,#e1faff 0 10px,transparent 10px 15px)}
.screen .board .piece{z-index:2}
.screen .board .r10-reflection{position:absolute;z-index:6;transform:translate(-50%,-50%);pointer-events:none;opacity:0;background:var(--om-glint) center/contain no-repeat}
@media(prefers-reduced-motion:reduce){.screen .board .r10-reflection{display:none}}
.screen .gem-label{top:50%;bottom:auto;left:calc(100% + 3px);right:auto;transform:translateY(-50%);white-space:nowrap;width:max-content;padding:1px 4px;border-radius:5px;background:#fff8e7;color:#3b2c37;line-height:1.15;pointer-events:none}
@media(forced-colors:active){.screen .gem-label{background:Canvas;color:CanvasText;border:1px solid CanvasText}}

.screen .r10-seal{width:49px;height:49px;vertical-align:middle;object-fit:contain}
@media(max-height:740px){main.screen{gap:5px;padding:5px 6px 10px}.screen header img{height:43px;width:43px}.screen header{padding:0 9px;border-width:6px}.screen header h1{font-size:18px}.screen header p{font-size:12px}.screen .beam{height:7px}}
`;root.append(r10CSS);screen.className='screen';root.append(style,screen);
 screen.innerHTML=`<header><img alt="نهى"><div><h1>الليزر والمرايا</h1><p>وجّه الشعاعين وأضئ البلورات بشروطها.</p></div></header><div class="controls"><button data-action="prev" aria-label="المرحلة السابقة">السابق</button><select aria-label="اختيار المرحلة"></select><button data-action="next" aria-label="المرحلة التالية">التالي</button></div><div class="conditions"></div><div class="board" aria-label="لوحة الليزر"></div><details class="mirror-tools"><summary>تدوير المرايا بأزرار كبيرة</summary><div class="mirror-list"></div></details><div class="controls"><button data-action="undo">تراجع</button><button data-action="redo">إعادة حركة</button><button data-action="reset">إعادة</button><button data-action="hint">تلميح</button></div><div class="status" role="status" aria-live="polite"></div><p class="small">المس المرآة لتغيير اتجاهها. الذهبي خط متصل، والأزرق خط متقطع. البلورة المشتركة تحتاج اللونين.</p>`;
 const q=s=>screen.querySelector(s),board=q('.board'),sel=q('select'),status=q('.status'),conditions=q('.conditions'),hero=q('header img');let current=null,B,engine,svg,paths,mirrors,gems,receivers,scale,dead=false; const seal=imageSeal();function imageSeal(){const e=doc.createElement('img');e.alt='';e.className='r10-seal';e.src=classicAsset(r10('success'));return e} const buttons=Object.fromEntries([...screen.querySelectorAll('[data-action]')].map(b=>[b.dataset.action,b]));
 for(const s of stages){const o=doc.createElement('option');o.value=s.stageId;o.textContent=`المرحلة ${s.displayOrder} · ${s.definition.size}×${s.definition.size}`;sel.append(o);}
 const labels=['ذهبي فقط','أزرق فقط','اللونان','مستقبل ذهبي','مستقبل أزرق'];const chips=labels.map(l=>{const e=doc.createElement('span');e.className='chip';e.textContent=l;conditions.append(e);return e;});
 // The driver calls update synchronously only for accepted actions.
 // R10 uses the receiver glint at a turned mirror only when struck by a ray.
 const win=doc.defaultView;
 let rotating=-1,reflection=null,frame=0;
 function clearReflection(){
  if(frame)win.cancelAnimationFrame(frame);
  frame=0;reflection?.cancel();reflection=null;
 }
 const onVisibility=()=>{if(doc.hidden)clearReflection();};
 doc.addEventListener('visibilitychange',onVisibility);
 const allowGlint=()=>!dead&&!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&
  !win.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function reflect(ev){
  clearReflection();
  if(rotating<0||!allowGlint()||!ev.rays.some(ray=>ray.mirrors.has(rotating)))return;
  const mirror=mirrors[rotating].e,due=win.performance.now()+115;
  // R10 settles the mirror before the flash. A compositor delay alone can
  // expire under load before WebKit paints even one settled frame.
  const settle=now=>{
   frame=0;
   if(now<due){frame=win.requestAnimationFrame(settle);return;}
   if(!allowGlint()||!mirror.isConnected)return;
   let fx=board.querySelector('.r10-reflection');
   if(!fx){fx=doc.createElement('span');fx.className='r10-reflection';fx.setAttribute('aria-hidden','true');board.append(fx);}
   const size=85/scale+'%';
   Object.assign(fx.style,{left:mirror.style.left,top:mirror.style.top,width:size,height:size});
   // R10 cuts its 240 ms fade at 190 ms. No input lock or save deferral.
   try{reflection=fx.animate?.([{opacity:.85},{opacity:0}],{duration:240,endDelay:-50,easing:'ease-out'});}catch{/* Optional optical cue. */}
  };
  frame=win.requestAnimationFrame(settle);
 }
 const sendAction=a=>{if(!dead)try{rotating=a.type==='rotate'?a.i:-1;send(a)}catch(e){status.textContent='تعذر حفظ التقدم أو إكمال الحركة.';}finally{rotating=-1;}};
 const onClick=e=>{const b=e.target.closest('button');if(!b||!screen.contains(b))return;const action=b.dataset.action;
 if(b.dataset.turnMirror!==undefined){
  const mirror=mirrors[Number(b.dataset.turnMirror)]?.e;
  if(mirror&&!mirror.disabled)mirror.click();
  return;
 }
 if(b.dataset.mirror!==undefined){sendAction({type:'rotate',i:Number(b.dataset.mirror)});return;}if(action==='prev'||action==='next'){let i=stages.findIndex(s=>s.stageId===get().stageId)+(action==='prev'?-1:1);if(stages[i])sendAction({type:'stage',stageId:stages[i].stageId});}else if(action)sendAction({type:action});};const onChange=()=>sendAction({type:'stage',stageId:sel.value});screen.addEventListener('click',onClick);sel.addEventListener('change',onChange);
 // Emitters sit outside the grid on its left and top; their nozzle art reaches 0.83 cell beyond its anchor.
 // EDGE adds that room on those two sides only, so the art stays inside the board (no clipping at the
 // screen edge, no overlap with the conditions row). Geometry, rules and art are unchanged.
 const optical=(img,role,deg)=>{const [x,y]=role==='mirror'?[1,6.5]:[0,5];img.style.transformOrigin=`${50+x/2.56}% ${50+y/2.56}%`;img.style.transform=`translate(${-x/2.56}%,${-y/2.56}%) rotate(${deg}deg)`;};
 const EDGE=.25,pos=(x,y)=>[x+1.5+EDGE,y+1.5+EDGE];const svgEl=(tag,attrs)=>{const el=doc.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);svg.append(el);return el;};const image=(parent,name)=>{let img=doc.createElement('img');img.alt='';img.draggable=false;img.src=classicAsset(name);parent.append(img);return img;};
const set=(img,name)=>{const src=classicAsset(name);if(img.getAttribute('src')!==src)img.src=src;};  /* OMEGA R02: is grid point q on the ray's polyline (engine points) — display only, for the shared crystal's two-beam art */ const onRay=(pts,q)=>pts.some((a,j)=>{const b=pts[j+1];if(!b)return false;const cr=(b[0]-a[0])*(q[1]-a[1])-(b[1]-a[1])*(q[0]-a[0]);return Math.abs(cr)<1e-6&&q[0]>=Math.min(a[0],b[0])-1e-6&&q[0]<=Math.max(a[0],b[0])+1e-6&&q[1]>=Math.min(a[1],b[1])-1e-6&&q[1]<=Math.max(a[1],b[1])+1e-6;});
 function piece(x,y,name,size=.96,button=false){const e=doc.createElement(button?'button':'div');if(button)e.type='button';e.className='piece';const [a,b]=pos(x,y);Object.assign(e.style,{left:`${100*a/scale}%`,top:`${100*b/scale}%`,width:`${100*size/scale}%`,height:`${100*size/scale}%`});const img=image(e,name);board.append(e);return {e,img};}
 const tools=q('.mirror-tools'),list=q('.mirror-list');
 let alternatives=[];
 const c=['gold','blue'];const stroke=['#ab641b','#236b9e'];
 function build(id,bank){engine=createEngine(id,bank);current=engine.layoutId;B=engine.definition();scale=B.size+2+EDGE;board.replaceChildren();svg=doc.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${scale} ${scale}`);svg.setAttribute('aria-hidden','true');board.append(svg);/* OMEGA R02 fusion: no paper square — the mirrors, crystals and receivers sit on the scene's marble play surface */for(let i=0;i<=B.size;i++){svgEl('line',{x1:1+EDGE+i,y1:1+EDGE,x2:1+EDGE+i,y2:1+EDGE+B.size,stroke:'#9a7a3e','stroke-opacity':.2,'stroke-width':.016});svgEl('line',{x1:1+EDGE,y1:1+EDGE+i,x2:1+EDGE+B.size,y2:1+EDGE+i,stroke:'#9a7a3e','stroke-opacity':.2,'stroke-width':.016});}
 paths=[new Map(),new Map()];
 // R12 alternative input. Match the board's existing rotate action and orientation.
 // Cap the direct hit box below one grid pitch, even when adjacent cells are occupied.
 board.style.setProperty('--pitch',String(99/scale)+'%');
 tools.open=false;list.replaceChildren();
 alternatives=B.mirrors.map(([x,y],i)=>{
  const b=doc.createElement('button');b.type='button';b.dataset.turnMirror=String(i);
  b.textContent='صف '+(y+1)+' · عمود '+(x+1);list.append(b);return b;
 });
 mirrors=B.mirrors.map(([x,y],i)=>{let p=piece(x,y,r10('mirror'),.96,true);p.e.classList.add('classic-mirror');p.e.dataset.mirror=i;return p;});
 gems=B.gems.map(([x,y],i)=>{const p=piece(x,y,r10(['gold','blue','shared'][i]+'_dormant'),.78);p.e.classList.add('classic-crystal');p.xy=[x,y];p.e.dataset.color=['gold','blue','shared'][i];const label=doc.createElement('span');label.className='gem-label';label.textContent=['ذ','ز','ذ+ز'][i];p.e.append(label);return p;});
 B.sources.forEach(([x,y,dx,dy],i)=>{const p=piece(x,y,r10('L02_source_'+c[i]),.92);p.e.classList.add('classic-source');p.e.dataset.color=c[i];optical(p.img,'source',Math.atan2(dy,dx)*180/Math.PI);p.e.setAttribute('aria-label',`مصدر ${i?'أزرق':'ذهبي'}`);});
 receivers=B.targets.map(([x,y],i)=>{const p=piece(x,y,r10('L02_target_'+c[i]),.70);p.e.classList.add('classic-receiver');p.e.dataset.color=c[i];return p;});sel.value=id;}
 function update(message=''){if(dead)return;const s=get();if(current!==s.layoutId)build(s.stageId,s.layoutBank);const ev=engine.evaluate(s.state.orientation);ev.rays.forEach((ray,i)=>{const map=paths[i],seen=new Set(),pts=ray.points.map(([x,y])=>pos(x,y));for(let k=1;k<pts.length;k++){const [x,y]=pts[k-1],[xx,yy]=pts[k],key=[x,y,xx,yy].join(',');if(seen.has(key))continue;seen.add(key);if(map.has(key))continue;const el=doc.createElement('span');el.className='beam '+c[i];el.setAttribute('aria-hidden','true');Object.assign(el.style,{left:`${100*x/scale}%`,top:`${100*y/scale}%`,width:`${100*Math.hypot(xx-x,yy-y)/scale}%`,transform:`translateY(-50%) rotate(${Math.atan2(yy-y,xx-x)*180/Math.PI}deg)`});board.prepend(el);map.set(key,el)}for(const [k,e]of map)if(!seen.has(k)){e.remove();map.delete(k)}});mirrors.forEach((p,i)=>{let o=s.state.orientation[i];optical(p.img,'mirror',o?0:-90);p.e.setAttribute('aria-label',`مرآة ${i+1}، ${o?'ميل هابط':'ميل صاعد'}`);p.e.disabled=s.stageSolved;
 const alt=alternatives[i];alt.disabled=p.e.disabled;
 alt.setAttribute('aria-label',alt.textContent+'، '+p.e.getAttribute('aria-label'));
 });
 gems.forEach((p,i)=>{p.e.dataset.lit=String(ev.crystals[i]);const k=p.e.dataset.color;let name;if(k==='shared'){const on=ev.rays.map(r=>onRay(r.points,p.xy));name=on[0]&&on[1]?'dual':on[0]?'shared_gold_only':on[1]?'shared_blue_only':'shared_dormant';}else name=k+(ev.crystals[i]?'_lit':onRay(ev.rays[k==='gold'?1:0].points,p.xy)?'_mismatch':'_dormant');set(p.img,r10(name));});receivers.forEach((p,i)=>{p.e.dataset.lit=String(ev.receiver[i]);});[...ev.crystals,...ev.receiver].forEach((v,i)=>{chips[i].dataset.ok=v;chips[i].textContent=`${v?'✓ ':''}${labels[i]}`;});buttons.undo.disabled=!s.canUndo;buttons.redo.disabled=!s.canRedo;buttons.hint.disabled=s.stageSolved;const idx=stages.findIndex(x=>x.stageId===s.stageId);buttons.prev.disabled=idx===0;buttons.next.disabled=idx===stages.length-1;set(hero,r10(s.stageSolved?'nuha_success':'nuha_welcome'));status.classList.toggle('win',s.stageSolved);status.textContent=s.stageSolved?`تم حل المرحلة. الإنجاز ${s.completed.length}/20. يمكنك إعادة اللعب أو الانتقال.`:message||`التدويرات: ${s.state.turns} · الإنجاز ${s.completed.length}/20`;if(s.stageSolved)status.prepend(seal);reflect(ev);}
 update();return {update,dispose(){if(dead)return;dead=true;clearReflection();doc.removeEventListener('visibilitychange',onVisibility);screen.removeEventListener('click',onClick);sel.removeEventListener('change',onChange);root.replaceChildren();}};}
