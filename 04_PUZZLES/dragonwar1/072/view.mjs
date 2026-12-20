
import {frequencySequence} from '../../../02_CORE/tone.js';
import {ORDER,stageOf,RECT} from './stages.mjs';

// Visual-only distance-dependent glide; no change to logical move count.
export const reefGlideDuration=steps=>Math.min(535,148+Math.max(0,steps)*65);

export function createView({window,document,scope,signal,send,assetBase,assetURL,loadAsset,audio}) {
const A=assetBase+'assets/', glyph=['','●','▲','■','◆'];
// FINAL100: a new stage's art is requested only while that stage is on screen (loadAsset, verified offline store).
const load=p=>loadAsset?loadAsset(p):Promise.resolve(assetURL?assetURL(p):assetBase+p);
const ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function authoredView(L,engine,act,play,listen,stage){
 const root=document.querySelector('#game'), board=document.querySelector('#board'), info=document.querySelector('#info'), message=document.querySelector('#message');let start=null,control=null,previous=null,glide=null;const doc=board.ownerDocument,win=doc.defaultView;
 const motionMedia=win.matchMedia('(prefers-reduced-motion: reduce)');
 const direction=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0;
 const clearGesture=()=>{const id=start?.[2];start=null;const boat=board.querySelector('#boat');if(!boat)return;boat.style.removeProperty('--reef-lean');boat.removeAttribute('data-swipe');if(id!=null&&boat.hasPointerCapture?.(id)){try{boat.releasePointerCapture(id)}catch{}}};
 const settle=()=>{clearGesture();stopGlide()};
 const motion=()=>!doc.hidden&&!motionMedia.matches&&doc.documentElement.dataset.motion!=='reduce';
 const stopGlide=()=>{glide?.cancel();glide=null;};
 scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)settle()});
 for(const type of ['blur','resize','pagehide'])scope.listen(win,type,settle);
 scope.listen(motionMedia,'change',()=>{if(motionMedia.matches)settle()});
 const img=(f,cls='')=>{let i=document.createElement('img');i.src=A+f;i.className=cls;i.alt='';i.draggable=false;return i;};
 function button(label,fn,cls=''){let b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b;}
 function build(){document.querySelector('h1').textContent=L.title;document.querySelector('#leader').src=A+L.leader+'_welcome.png';document.querySelector('#rules').textContent=L.number===72?('المرحلة '+ar(ORDER.indexOf(stage.id)+1)+(stage.titleAr?' · '+stage.titleAr:'')+' — ')+'اسحب القارب؛ ينزلق حتى الشعاب أو الحافة. بلغ الخليج في '+L.limit+' حركات.':L.number===73?'صِل المقاطع بتداخل رمزين، ثم اعكس اللحن إن كان طوله فرديًا.':'حرّك الأذرع لتطابق الرموز عند الأعلى. كل ذراع يحرّك حلقات مترابطة.';
 if(L.number===72&&stage.art?.r31){
  // P26 R31 skin on the original 6×7 board: scene behind the page, translucent sea grid, reefs, bay, dhow with wake/splash,
  // compass and helper buttons. Only art changes; the moves still go through act() exactly as swipe/keys do.
  const D=stage.art.dir,mine=stage.id,late=(p,apply)=>load(p).then(u=>{if(board.dataset.stage===mine)apply(u)},()=>{});
  const art=(p,cls='')=>{let i=document.createElement('img');i.className=cls;i.alt='';i.draggable=false;late(D+p,u=>{i.src=u});return i};
  board.className='reef-r31';board.dataset.stage=mine;root.classList.add('r31');
  // Share the host scene's identical bytes without changing either layer's geometry.
  late('assets/experience/art/L01_scene.webp',u=>root.style.setProperty('--r31-scene',`url("${u}")`));
  for(const [k,f] of [['hint','R31_hint'],['undo','R31_undo'],['reset','R31_reset']])late(D+f+'.webp',u=>root.style.setProperty('--r31-'+k,`url("${u}")`));
  const grid=document.createElement('div');grid.className='reef';board.append(grid);
  for(let p=0;p<L.cols*L.rows;p++){let c=document.createElement('div');c.className='cell';c.dataset.cell=p;if(L.rocks.includes(p))c.append(art(L.rocks.indexOf(p)%2?'L02_purple_reef.webp':'L02_red_reef.webp','reefrock'));if(p===L.goal)c.append(art('L02_bay.webp','cove'));grid.append(c);}
  let boat=document.createElement('div');boat.className='boat';boat.id='boat';boat.tabIndex=0;boat.setAttribute('role','img');boat.setAttribute('aria-label','القارب');
  boat.append(art('L05_wake.webp','wake'),art('L03_dhow.webp','hull'),art('L06_splash.webp','splash'));boat.style.setProperty('--hull','40deg');grid.append(boat);
  const compass=document.createElement('div');compass.className='r31-compass';compass.dir='ltr';compass.dataset.stage=mine;
  for(const [d,name,label] of [[3,'left','يسار'],[0,'up','أعلى'],[2,'down','أسفل'],[1,'right','يمين']]){const b=button(label,()=>act({type:'move',value:d}));b.dataset.dir=name;b.textContent={left:'←',up:'↑',down:'↓',right:'→'}[name];late(D+'UI_'+name+'.webp',u=>{b.style.backgroundImage=`url("${u}")`});compass.append(b)}
  board.after(compass);}
 else if(L.number===72&&stage.art){
  // FINAL100 scene: stage background, opaque surface in RECT, live grid in RECT, the stage's blocking props, goal + R08 target badge, boat.
  const fa=stage.art,mine=stage.id,late=(p,apply)=>load(p).then(u=>{if(board.dataset.stage===mine)apply(u)},()=>{});
  const art=(p,cls='')=>{let i=document.createElement('img');i.className=cls;i.alt='';i.draggable=false;late(p,u=>{i.src=u});return i};
  board.className='reef-scene';board.dataset.stage=mine;board.style.backgroundImage='';late(fa.dir+'background.webp',u=>{board.style.backgroundImage=`url("${u}")`});
  const place=e=>{e.style.left=RECT[0]*100+'%';e.style.top=RECT[1]*100+'%';e.style.width=RECT[2]*100+'%';e.style.height=RECT[3]*100+'%'};
  const surface=art(fa.dir+'surface.webp','reef-surface');place(surface);const grid=document.createElement('div');grid.className='reef';grid.style.setProperty('--fit',Math.round(fa.fit*100)+'%');place(grid);board.append(surface,grid);
  for(let p=0;p<L.cols*L.rows;p++){let c=document.createElement('div');c.className='cell';c.dataset.cell=p;if(L.rocks.includes(p))c.append(art(fa.props?.[p]??(fa.sprites?fa.sprites[L.rocks.indexOf(p)%fa.sprites.length]:fa.dir+(L.rocks.indexOf(p)%2?'obstacle_b':'obstacle_a')+'.webp'),'reefrock'));if(p===L.goal){c.append(art(fa.dir+'goal.webp','cove'));c.append(art('assets/f100/markers/goal_target.webp','goalmark'));}grid.append(c);}
  let boat=document.createElement('img');boat.className='boat';boat.draggable=false;late('assets/f100/shared/boat_top.webp',u=>{boat.src=u});boat.id='boat';boat.alt='القارب';boat.tabIndex=0;grid.append(boat);}
 if(L.number===72){const boat=board.querySelector('#boat');boat.addEventListener('pointerdown',e=>{if(start||e.isPrimary===false||e.button!==0)return;
  start=[e.clientX,e.clientY,e.pointerId];try{boat.setPointerCapture(e.pointerId)}catch{}
 },{signal});
 boat.addEventListener('pointermove',e=>{if(start?.[2]!==e.pointerId)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1],m=Math.max(Math.abs(dx),Math.abs(dy));
  boat.dataset.swipe=m>=15?'ready':'tracking';
  if(motion()&&!glide)boat.style.setProperty('--reef-lean',String(Math.sign(dx||dy)*Math.min(5,m*.22))+'deg');
 },{signal});
 boat.addEventListener('pointerup',e=>{if(start?.[2]!==e.pointerId)return;
  const dx=e.clientX-start[0],dy=e.clientY-start[1];clearGesture();
  if(Math.max(Math.abs(dx),Math.abs(dy))>=15)act({type:'move',value:direction(dx,dy)});
 },{signal});
 const cancel=e=>{if(start?.[2]===e.pointerId)clearGesture()};
 boat.addEventListener('pointercancel',cancel,{signal});boat.addEventListener('lostpointercapture',cancel,{signal});
 boat.addEventListener('keydown',e=>{const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(d>=0){e.preventDefault();if(!e.repeat){clearGesture();act({type:'move',value:d})}}},{signal});}
 else if(L.number===73){board.className='bells';let clues=document.createElement('div');clues.className='clues';L.fragments.forEach((f,i)=>{let b=button('استمع للمقطع '+(i+1),()=>listen(f,b),'clue');b.dataset.fragment=i;b.innerHTML=`<span>المقطع ${i+1} · استمع</span><b dir="ltr">${f.map(v=>glyph[v]).join(' ')}</b>`;clues.append(b);});board.append(clues,img('bell_archway_4.png','arch'));let row=document.createElement('div');row.className='bellrow';for(let v=1;v<=4;v++){let b=button('جرس '+v,()=>act({type:'ring',value:v}),'bell');b.dataset.bell=v;b.append(img('bell_'+v+'.png'));let t=document.createElement('b');t.textContent=glyph[v];b.append(t);row.append(b);}board.append(row);let input=document.createElement('div');input.id='sequence';input.dir='ltr';board.append(input);let check=button('تحقق من اللحن',()=>act({type:'submit'}),'check');check.id='check';check.textContent='تحقق من اللحن';board.append(check);}
 else {board.className='door';let face=document.createElement('div');face.className='face';face.append(img('temple_rings_base.png','faceart'));let target=document.createElement('div');target.className='target';target.textContent='▼ Ⅰ · ▷ · Ν';face.append(target);for(let r=0;r<3;r++){let ring=document.createElement('div');ring.className='ring';ring.id='ring'+r;for(let i=0;i<6;i++){let t=document.createElement('span');t.textContent=L.runes[r][i];let a=(i*60-90)*Math.PI/180, radius=[42,30,18][r];t.style.left=(50+radius*Math.cos(a))+'%';t.style.top=(50+radius*Math.sin(a))+'%';ring.append(t);}face.append(ring);}board.append(face);let levers=document.createElement('div');levers.className='levers';L.levers.forEach((v,i)=>{let b=button('ذراع '+(i+1),()=>act({type:'pull',value:i}),'lever');b.dataset.lever=i;b.append(img('temple_lever.png'));let t=document.createElement('span');t.textContent=v.map((x,j)=>x?['خارجية','وسطى','داخلية'][j]:'').filter(Boolean).join(' + ');b.append(t);levers.append(b);});board.append(levers);}
 }
 function render(text='',action={}){let s=engine.snapshot();if(L.number===72){let boat=document.querySelector('#boat');const changed=previous!==null&&previous!==s.pos;
 // Keep travel physically axis-aligned even when a new command interrupts an old glide.
 // The deck is already at the committed destination; only the visual animation is cancelled.
 if(changed||action.type==='reset'||action.type==='restore')settle();
 boat.style.left=((s.pos%L.cols)*100/L.cols)+'%';boat.style.top=(Math.floor(s.pos/L.cols)*100/L.rows)+'%';
 if(changed&&action.type==='move'&&motion()&&typeof boat.animate==='function'){
  const dx=(previous%L.cols-s.pos%L.cols)*100,dy=(Math.floor(previous/L.cols)-Math.floor(s.pos/L.cols))*100;
  const steps=(Math.abs(dx)+Math.abs(dy))/100,lean=(dx||dy)>0?-3:3;
  const curr=boat.animate([{transform:`translate(${dx}%,${dy}%) rotate(0deg)`},{transform:`translate(${dx*.78}%,${dy*.78}%) rotate(${lean}deg)`,offset:.32},{transform:'translate(0%,0%) rotate(0deg)'}],{duration:reefGlideDuration(steps),easing:'cubic-bezier(.22,.34,.29,1)'});
  glide=curr;curr.finished.then(()=>{if(glide===curr)glide=null}).catch(()=>{});
 }if(stage.art?.r31&&action.type==='move'&&Number.isInteger(action.value)){boat.style.setProperty('--hull',[-50,40,130,220][action.value]+'deg');if(changed&&motion()&&typeof boat.animate==='function'){const w=boat.querySelector('.wake'),sp=boat.querySelector('.splash');w?.animate([{opacity:.05},{opacity:.9,offset:.22},{opacity:0}],{duration:420});sp?.animate([{opacity:0},{opacity:0,offset:.6},{opacity:.85,offset:.75},{opacity:0}],{duration:620});}}
 previous=s.pos;info.textContent=`الحركات ${s.moves} / ${L.limit}`;}else if(L.number===73){document.querySelector('#sequence').textContent=Array.from({length:L.length},(_,i)=>glyph[s.input[i]]||'·').join(' ');document.querySelector('#check').disabled=s.input.length!==L.length||s.submitted;info.textContent=`النغمات ${s.input.length} / ${L.length}`;}else{for(let r=0;r<3;r++)document.querySelector('#ring'+r).style.transform=`rotate(${s.offsets[r]*60}deg)`;info.textContent=`السحبات ${s.moves} / ${L.limit}`;}
 root.dataset.state=engine.isSolved()?'success':engine.failed()?'error':'playing';message.textContent=engine.isSolved()?'أحسنت!':engine.failed()?(L.number===73?'اللحن غير مطابق؛ تراجع وعدّل المحاولة.':'نفدت الحركات المتاحة؛ تراجع وجرّب مسارًا آخر.'):text;const hero=document.querySelector('#leader'),src=A+L.leader+'_'+(engine.isSolved()?'success':engine.failed()?'concerned':'welcome')+'.png';if(hero.getAttribute('src')!==src)hero.src=src;}
 build();return {render,dispose(){control=null;settle();for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();board.style.backgroundImage='';delete board.dataset.stage;board.parentNode?.querySelectorAll('.r31-compass').forEach(x=>x.remove());root.classList.remove('r31');for(const k of ['scene','hint','undo','reset'])root.style.removeProperty('--r31-'+k);}};
}
  const model=window.Engine;
  const messages=document.getElementById('message');
  const frequencies=[0,293.66,329.63,392,440];
  let current;
  let generation=0;
  async function listen(sequence, button) {
    if (!audio) return;
    const value=++generation;
    const started=await audio.play(frequencySequence(sequence.map(note=>frequencies[note])));
    if (!started||signal.aborted||value!==generation) return;
    button.classList.add('active');
    const done=()=>button.classList.remove('active');
    scope.timeout(done,sequence.length*440);
    scope.add(done);
  }
  // FINAL100: one authored board per stage; switching stage rebuilds it for that stage's level and art.
  let display=null,shown=null;
  const ensure=raw=>{const id=model.active(raw);if(id===shown)return;display?.dispose();const st=stageOf(id);
    display=authoredView(st.level,{snapshot:()=>current.state,isSolved:()=>current.won,failed:()=>current.failed},send,()=>{},listen,st);shown=id;};
  // «إعادة» restarts the stage on screen only; other stages keep their progress.
  for(const [id,type] of [['hint','hint'],['reset','resetStage'],['undo','undo']]){
    const button=document.getElementById(id);
    if(button)scope.listen(button,'click',()=>send({type}));
  }
  return {
    setState(raw,action,error){
      current=model.snapshot(raw);ensure(raw);
      const hint=action.type==='hint';
      display.render(error||(hint?model.hint(raw):''),action);
      messages.dataset.phase=current.won?'success':error||current.failed&&!hint?'error':hint?'hint':'interact';
      if(action.type==='ring'&&audio)audio.play(frequencySequence([frequencies[action.value]]));
    },
    dispose(){generation++;display?.dispose();}
  };
}
