import {stages as classicStages} from './stages.mjs';
import {f100Stages,classicArt} from './f100-stages.mjs';
// FINAL100: the stage selector, the arrows and the progress count cover the 20 protected + 20 new stages.
const stages=[...classicStages,...f100Stages],TOTAL=stages.length;
import {dirs} from './engine.mjs';
// FINAL100 r02: one design for every stage — the R04 shared penguin, keys and effects; per-stage scene art (f100-stages.mjs).
const S='f100/shared/',COMPASS={up:'n',right:'e',down:'s',left:'w'};
// Owner preview 2026-12-20: P24 R04 art on two ICE-MASTER boards (7×7 and 8×8), bound to the live engine coordinates.
// The 7×7 lake texture has no drawn grid lines (they come from the cell borders), so it carries an 8×8 grid unchanged.
const P24=new Set(['pz_ice-03','pz_ice-01']),PA='p24/',LAKE=PA+'lakes/A03_polar_sanctuary/';
const P24ROCKS=['ice_rock_1.png','ice_rock_2.png','ice_rock_3.png','ice_rock_4_crystalline.webp','ice_rock_5_translucent_block.webp','ice_rock_6_snow_capped.webp','ice_rock_7_ancient_turquoise.webp','ice_rock_8_frozen_outcrop.webp','ice_rock_9_wind_carved.webp'];
const isP24=s=>P24.has(s.stageId);
const penguin=(s,k)=>isP24(s)?PA+'characters/'+({idle:'penguin_idle.png',win:'penguin_win.png'}[k]??'penguin_slide_'+k+'.webp'):S+({idle:'penguin_idle.webp',win:'penguin_victory.webp'}[k]??'penguin_slide_'+COMPASS[k]+'.webp');
export const iceArt=[
 ...dirs.map(direction=>S+'penguin_slide_'+COMPASS[direction]+'.webp'),...dirs.map(d=>S+d+'.webp'),
 'characters/leader.png',S+'penguin_idle.webp',S+'penguin_victory.webp',S+'ice_trail.webp',S+'snow_puff.webp',S+'goal_ring.webp'
];
const css=`:host{display:block;width:100%;max-width:430px;height:100%;min-height:0;color:#173c4b;font:16px system-ui,sans-serif;direction:rtl}*{box-sizing:border-box}.shell{position:relative;isolation:isolate;min-height:0;height:100%;max-height:932px;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px 12px 16px;background:#dfedf0 center/cover no-repeat;border-radius:16px}.head{display:flex;align-items:center;width:100%;background:#f9f5e8ed;padding:9px 12px;border-radius:14px;gap:10px;box-shadow:0 3px 12px #173c4b20}.head img{width:55px;height:88px;object-fit:contain;flex:none}.head h1{font-size:22px;margin:0 0 5px}.head p{font-size:14px;line-height:1.5;margin:0}.eyebrow{font-size:11px;letter-spacing:1px;color:#527983}.stagebar{display:flex;align-items:center;gap:8px;width:100%;justify-content:space-between;background:#f7fbf8e8;padding:6px;border-radius:12px}.stagebar select{width:100%;min-width:0}.lake{width:100%;aspect-ratio:1;position:relative;flex:none;direction:ltr;isolation:isolate;touch-action:none;outline-offset:2px}.layer{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;object-fit:fill}.rim{z-index:4;clip-path:polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,8% 8%,8% 92%,92% 92%,92% 8%,8% 8%,0% 0%)}.grid{position:absolute;inset:8%;display:grid;grid-template-columns:repeat(var(--n),1fr);grid-template-rows:repeat(var(--n),1fr);z-index:3;overflow:hidden;direction:ltr;border:1px solid #2e64743b}.cell{position:relative;border:1px solid #285e702a;display:grid;place-items:center;min-width:0;min-height:0}.cell img{width:94%;height:94%;object-fit:contain;pointer-events:none}.goal{background:#f8e6b340;box-shadow:inset 0 0 0 2px #b87d36;border-radius:9px}.goal .warm{position:absolute;inset:0;width:100%;height:100%;opacity:.65}.goal .house{position:relative;z-index:1}.piece,.trail,.puff,.ring{position:absolute;left:0;top:0;width:calc(100% / var(--n));height:calc(100% / var(--n));object-fit:contain;pointer-events:none;z-index:5;will-change:auto}.piece{padding:3px}.trail,.puff,.ring{z-index:4;opacity:0}.controls{display:flex;gap:7px;width:100%;direction:ltr}.controls button{flex:1;font-size:25px}.actions{display:flex;gap:6px;width:100%}.actions button{flex:1;padding:0 4px;font-size:13px}.stats{width:100%;display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:650;padding:7px 10px;background:#f7fbf8e8;border-radius:10px}.feedback{width:100%;min-height:55px;padding:10px;border-radius:10px;background:#f7fbf8ef;font-size:14px;line-height:1.5;text-align:center}.stagebar button,.controls button,.actions button,select{min-height:44px;min-width:44px;border:1px solid #9bb9bd;border-radius:10px;background:#faf7ec;color:#244e59;font:inherit;cursor:pointer}button:disabled{opacity:.42;cursor:default}button:focus-visible,select:focus-visible,.lake:focus-visible{outline:3px solid #ac6b26;outline-offset:2px}.won{color:#176d4c;font-weight:700}.note{font-size:12px;text-align:center;background:#f7fbf8cc;padding:5px;border-radius:8px}.counter{white-space:nowrap}.shell img{user-select:none;-webkit-user-drag:none}@media(max-width:360px){.shell{padding:8px 5px;gap:6px}.head h1{font-size:18px}.head img{height:64px}.head p{font-size:12px}.actions button{font-size:12px}}
/* OMEGA R02 · FIRST40 · pz_ice — R01 control keys (CENTRAL R02 CONTROL_GEOMETRY: cross pad, art 78 in an 84 touch box, press 72 / 55 ms),
   R01 lakes per theme, R01 rocks 4–9, R01 fx (slide / spray / home / reward), R02 master penguin poses; Gemini lake layers, rim and
   backdrop removed (the BG77 scene paints the page). */
.controls{display:grid!important;direction:ltr;grid-template-columns:repeat(3,84px);grid-template-rows:46px 38px 8px 38px 46px;justify-content:center;column-gap:8px;row-gap:0}
.controls button[data-direction]{inline-size:84px;block-size:84px;min-block-size:84px;padding:0;border:0!important;background:transparent!important;box-shadow:none!important;display:grid;place-items:center}
.controls button[data-direction="0"]{grid-column:2;grid-row:1/4}
.controls button[data-direction="3"]{grid-column:1;grid-row:2/5}
.controls button[data-direction="1"]{grid-column:3;grid-row:2/5}
.controls button[data-direction="2"]{grid-column:2;grid-row:4/6}
.keyart{inline-size:78px;block-size:78px;object-fit:contain;pointer-events:none;transition:transform 55ms}
.controls button[data-direction]:active .keyart{transform:scale(.923)}
.controls button[data-direction]:disabled .keyart{opacity:.45}
@media (prefers-reduced-motion:reduce){.keyart{transition:none}}

/* OMEGA R02 · CREATIVE FUSION (PROOF A, R03 stage 01): the frozen lake of the scene IS the board — no lake card, no shell panel.
   The grid is anchored at (30,264) 370 px in the 430 frame; each cell is an R01 ice tile; rocks, penguin and the warm home stand on it. */
section.shell{background:transparent!important}
.head{background:transparent!important;box-shadow:none!important;border:0!important}
.lake{inline-size:min(100%,calc(min(430px,100vw) * 370 / 430 / .94));margin-inline:auto;background:transparent!important;box-shadow:none!important;border:0!important;border-radius:0!important}
.lake .grid{inset:3%!important}
.cell{border:0!important;background:var(--ice-tile) center/92% 92% no-repeat}
.stats,.feedback,.note{background:#f7fbf8b8!important}
.lake[data-swipe]:not([data-swipe=""]) .piece{filter:drop-shadow(0 0 4px #e8fbff)}
.controls button[data-swipe="true"] .keyart{filter:brightness(1.16) drop-shadow(0 0 3px #6fa5af)}
[data-motion="reduce"] .keyart{transition:none}
/* FINAL100 new stages: the stage's own opaque surface fills the board; scene background covers the page (set inline). */
section.shell{background-size:cover!important;background-position:center!important}
.lake.f100 .surface{position:absolute;inset:3%;width:94%;height:94%;object-fit:cover;z-index:1;pointer-events:none;border-radius:4px}
.lake.f100 .grid{z-index:3}
.lake.f100 .cell{background:none;border:1px solid #2e64742a!important}
.lake.f100 .cell img.rock{width:var(--fit,85%);height:var(--fit,85%)}
.lake.f100 .goal img.house{width:88%;height:88%}
.lake.f100 img:not([src]){visibility:hidden}
.lake.p24{background:none}.lake.p24 .grid{background:none;inset:10%!important}.lake.p24 .cell img{width:94%;height:94%}`;
export function createView({target,send,get,asset,loadArt}){
 const doc=target.ownerDocument,win=doc.defaultView,motionMedia=win.matchMedia('(prefers-reduced-motion: reduce)'),shadow=target.attachShadow({mode:'open'}),abort=new AbortController();let dead=false,stageId=null,grid,piece,trail,puff,ring,lake,activeAnimations=[],busy=false,origin=null,pointerId=null,generation=0;
 const el=(tag,cls,text)=>{const x=doc.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
 const listen=(x,type,fn)=>x.addEventListener(type,fn,{signal:abort.signal});const img=(p,cls,alt='')=>{const x=el('img',cls);x.src=asset(p);x.alt=alt;x.draggable=false;return x};
 const button=(label,action,cls)=>{const b=el('button',cls,label);b.type='button';listen(b,'click',()=>send(action()));return b};
 const style=el('style','',css);shadow.append(style);const root=el('section','shell');shadow.append(root);
 const header=el('header','head');header.append(img('characters/leader.png','','القائدة'));const headerText=el('div');headerText.append(el('div','eyebrow','THE FROZEN PATH · 030'),el('h1','','الجليد المنزلق'),el('p','','انزلق حتى الصخر أو الحافة، وتوقّف عند البيت الدافئ.'));header.append(headerText);root.append(header);
 const bar=el('div','stagebar'),prev=button('‹',()=>({type:'stage',stageId:stages[Math.max(0,get().displayOrder-2)].stageId})),next=button('›',()=>({type:'stage',stageId:stages[Math.min(TOTAL-1,get().displayOrder)].stageId}));prev.setAttribute('aria-label','المرحلة السابقة');next.setAttribute('aria-label','المرحلة التالية');const select=el('select');select.setAttribute('aria-label','اختر المرحلة');for(const s of stages){const o=el('option','',`المرحلة ${s.displayOrder} · ${s.definition.n}×${s.definition.n}`);o.value=s.stageId;select.append(o)}listen(select,'change',()=>send({type:'stage',stageId:select.value}));bar.append(prev,select,next);root.append(bar);
 const boardHost=el('div');boardHost.style.width='100%';root.append(boardHost);const stats=el('div','stats'),moves=el('span','counter'),progress=el('span','counter');stats.append(moves,progress);root.append(stats);
 const controls=el('div','controls');const directions=['↑','→','↓','←'].map((label,i)=>{const b=button(label,()=>({type:'slide',i}));b.dataset.direction=i;b.setAttribute('aria-label',['أعلى','يمين','أسفل','يسار'][i]);b.textContent='';b.append(img(S+['up','right','down','left'][i]+'.webp','keyart',''));controls.append(b);return b});root.append(controls);
 const actions=el('div','actions'),undo=button('تراجع',()=>({type:'undo'})),redo=button('إعادة',()=>({type:'redo'})),hint=button('تلميح',()=>({type:'hint'})),reset=button('ابدأ مجددًا',()=>({type:'reset'}));undo.dataset.action='undo';redo.dataset.action='redo';hint.dataset.action='hint';reset.dataset.action='reset';actions.append(undo,redo,hint,reset);root.append(actions);const status=el('div','feedback','اسحب فوق البحيرة أو استخدم الأسهم.');status.setAttribute('role','status');status.setAttribute('aria-live','polite');root.append(status,el('div','note','البيت ليس حاجزًا؛ لا يُحتسب الوصول إلا عند التوقف في خليته.'));
 function cue(i){
   if(lake)lake.dataset.swipe=i<0?'':String(i);
   directions.forEach((b,k)=>{b.dataset.swipe=String(i===k)});
 }
 const swipeDirection=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
 function cancelSwipe(){
   const id=pointerId;
   origin=null;pointerId=null;cue(-1);
   if(id!==null&&lake?.hasPointerCapture?.(id)){try{lake.releasePointerCapture(id)}catch{}}
 }
 function stop(){generation++;for(const a of activeAnimations)a.cancel();activeAnimations=[];busy=false;cancelSwipe();if(trail)trail.style.opacity='0';if(puff)puff.style.opacity='0';}
 function mountBoard(s){stop();boardHost.replaceChildren();const st=s.stageMeta,d=st.definition;root.style.backgroundImage='none';lake=el('div','lake');
 directions.forEach((b,i)=>{b.querySelector('img').src=asset(isP24(s)?PA+'controls/key_'+dirs[i]+'.webp':S+['up','right','down','left'][i]+'.webp')});
 if(isP24(s)){const mine=s.stageId,lz=(p,cls,alt='')=>{const x=el('img',cls);x.alt=alt;x.draggable=false;(loadArt?loadArt(p):Promise.resolve(asset(p))).then(u=>{if(get().stageId===mine)x.src=u},()=>{});return x};
  root.style.removeProperty('background-image');(loadArt?loadArt(LAKE+'outer_backdrop_1290x2796.webp'):Promise.resolve(asset(LAKE+'outer_backdrop_1290x2796.webp'))).then(u=>{if(get().stageId===mine)root.style.setProperty('background-image','url("'+u+'")','important')},()=>{});
  lake.classList.add('p24');lake.tabIndex=0;lake.setAttribute('aria-label','بحيرة الجليد، اسحب أو استخدم الأسهم');lake.setAttribute('role','group');
  for(const p of ['surface_continuous','watercolor_texture_overlay','ice_cracks_overlay'])lake.append(lz(LAKE+p+'.webp','layer'));
  grid=el('div','grid');grid.style.setProperty('--n',d.n);for(let i=0;i<d.n*d.n;i++){const cell=el('div','cell');cell.dataset.cell=i;if(d.rocks.includes(i))cell.append(lz(PA+'rocks/'+P24ROCKS[(i+st.displayOrder)%9],'rock','صخرة'));if(i===d.goal){cell.classList.add('goal');cell.append(lz(PA+'fx/fx_igloo_warm_glow.webp','warm'),lz(PA+'goal/igloo_glow.png','house','البيت'));}grid.append(cell)}
  trail=img(PA+'fx/fx_ice_glide_trail.webp','trail');puff=img(PA+'fx/fx_snow_puff_stop.webp','puff');piece=img(PA+'characters/penguin_idle.png','piece','البطريق');ring=img(PA+'fx/fx_victory_frost_ring.webp','ring');grid.append(trail,puff,ring,piece);lake.append(grid,lz(LAKE+'snow_rim_frame.webp','layer rim'));boardHost.append(lake);stageId=s.stageMeta.layoutId??s.stageId;return}
 // FINAL100 stage art (R03→R08): scene background, opaque surface under the grid, one sprite per rock cell, the stage's own goal.
 const fa=st.art??classicArt[st.stageId],mine=st.stageId;const lazy=(p,cls,alt='')=>{const x=el('img',cls);x.alt=alt;x.draggable=false;x.decoding='async';(loadArt?loadArt(p.replace(/^assets\//,'')):Promise.resolve(asset(p.replace(/^assets\//,'')))).then(u=>{if(get().stageId===mine)x.src=u},()=>{});return x};
 lake.classList.add('f100');{lake.style.setProperty('--ice-tile','none');lake.style.setProperty('--fit',String(Math.round(fa.fit*100))+'%');(loadArt?loadArt(fa.dir.replace(/^assets\//,'')+'background.webp'):Promise.resolve('')).then(u=>{if(get().stageId===mine&&u)root.style.setProperty('background-image','url("'+u+'")','important')},()=>{});lake.append(lazy(fa.dir+'surface.webp','surface'))}lake.tabIndex=0;lake.setAttribute('aria-label','بحيرة الجليد، اسحب أو استخدم الأسهم');lake.setAttribute('role','group');grid=el('div','grid');grid.dataset.sceneAnchor='30,264,370,370';grid.style.setProperty('--n',d.n);for(let i=0;i<d.n*d.n;i++){const cell=el('div','cell');cell.dataset.cell=i;if(d.rocks.includes(i))cell.append(lazy(fa.props?.[i]??fa.sprites[d.rocks.indexOf(i)%fa.sprites.length],'rock','صخرة'));if(i===d.goal){cell.classList.add('goal');cell.append(lazy(fa.dir+'goal.webp','house','البيت'));}grid.append(cell)}trail=img(S+'ice_trail.webp','trail');puff=img(S+'snow_puff.webp','puff');piece=img(S+'penguin_idle.webp','piece','البطريق');ring=img(S+'goal_ring.webp','ring');grid.append(trail,puff,ring,piece);lake.append(grid);boardHost.append(lake);stageId=s.stageMeta.layoutId??s.stageId;
 // Per-stage listeners use delegated boardHost listeners below, not accumulating on old boards.
 }
 listen(boardHost,'pointerdown',e=>{
   if(dead||busy||pointerId!==null||!lake?.contains(e.target)||e.isPrimary===false||e.button!==0)return;
   origin=[e.clientX,e.clientY];pointerId=e.pointerId;
   try{lake.setPointerCapture(e.pointerId)}catch{}
 });
 // Only the finger that began a swipe can end it. Losing focus invalidates
 // the gesture without interrupting any previously committed slide.
 for(const type of ['pointercancel','lostpointercapture'])listen(boardHost,type,e=>{
   if(e.pointerId===pointerId)cancelSwipe();
 });
 function settle(){if(dead)return;stop();pose(get());refresh(get());}
 for(const type of ['blur','resize','pagehide'])listen(win,type,settle);
 listen(doc,'visibilitychange',()=>{if(doc.hidden)settle();});
 listen(motionMedia,'change',()=>{if(motionMedia.matches)settle()});
 listen(boardHost,'pointermove',e=>{
   if(!origin||e.pointerId!==pointerId)return;
   const dx=e.clientX-origin[0],dy=e.clientY-origin[1];
   cue(Math.max(Math.abs(dx),Math.abs(dy))<18?-1:swipeDirection(dx,dy));
 });
 listen(boardHost,'pointerup',e=>{
   if(!origin||e.pointerId!==pointerId)return;
   const [x,y]=origin;cancelSwipe();
   const dx=e.clientX-x,dy=e.clientY-y;
   if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;
   send({type:'slide',i:swipeDirection(dx,dy)});
 });
 listen(boardHost,'keydown',e=>{const i=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(i>=0){e.preventDefault();if(!e.repeat&&!busy)send({type:'slide',i})}});
 const xy=(p,n)=>`translate(${(p%n)*100}%,${Math.floor(p/n)*100}%)`;
 const pose=(s)=>{piece.src=asset(penguin(s,s.stageSolved?'win':'idle'));const n=s.stageMeta.definition.n;piece.style.transform=xy(s.state.pos,n);ring.style.transform=xy(s.state.pos,n);ring.style.opacity=s.stageSolved?'0.8':'0';};
 function refresh(s){select.value=s.stageId;prev.disabled=s.displayOrder===1;next.disabled=s.displayOrder===TOTAL;moves.textContent=`الانزلاقات: ${s.state.turns}`;progress.textContent=`الإنجاز: ${s.completed.length}/${TOTAL}`;undo.disabled=!s.canUndo;redo.disabled=!s.canRedo;directions.forEach(b=>b.disabled=busy||s.stageSolved);hint.disabled=busy;status.classList.toggle('won',s.stageSolved&&!busy);}
 function update(result){if(dead)return;const s=get();if(stageId!==(s.stageMeta.layoutId??s.stageId)){mountBoard(s);pose(s)}else if(result?.motion&&!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&!motionMedia.matches&&typeof piece.animate==='function'){
   stop();ring.style.opacity='0';const m=result.motion,n=s.stageMeta.definition.n,epoch=generation;busy=true;const from=xy(m.from,n),to=xy(m.to,n),duration=Math.min(550,138+m.path.length*63);piece.src=asset(penguin(s,dirs[m.direction]));piece.style.transform=to;trail.style.transform=from+' rotate('+([-90,0,90,180][m.direction])+'deg)';const a=piece.animate([{transform:from},{transform:to}],{duration,easing:'cubic-bezier(.22,.2,.34,1)'});const t=trail.animate([{opacity:0},{opacity:.55,offset:.26},{opacity:0}],{duration});activeAnimations=[a,t];a.finished.then(()=>{if(dead||generation!==epoch)return;busy=false;activeAnimations=[];pose(get());puff.style.transform=to;const p=puff.animate([{opacity:.38,scale:'.78'},{opacity:0,scale:'1.12'}],{duration:155});activeAnimations=[p];p.finished.then(()=>{if(!dead&&generation===epoch)activeAnimations=[]}).catch(()=>{});refresh(get());if(get().stageSolved)status.textContent='أحسنت! وصلت إلى الملاذ.';}).catch(()=>{});
 }else {stop();pose(s)}
 refresh(s);status.textContent=result?.message||(s.stageSolved&&!busy?'أحسنت! وصلت إلى الملاذ.':'خطّط لنقطة التوقف التالية.');}
 update();return {update,isBusy:()=>busy,dispose(){if(dead)return;dead=true;stop();abort.abort();shadow.replaceChildren();}};
}
