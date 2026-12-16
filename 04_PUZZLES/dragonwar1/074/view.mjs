
import {frequencySequence} from '../../../02_CORE/tone.js';
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase,audio}) {
const A=assetBase+'assets/', glyph=['','●','▲','■','◆'];
function authoredView(L,engine,act,play,listen){
 // One outcome drives every input path. Keep the fixed base still, and own
 // the reset of the two original lever images for the lifetime of this view.
 const held=new Map();
 function releaseLevers(){
   for(const [button,cancel] of held){cancel();button.classList.remove('pulled')}
   held.clear();
   // Cancel pending opacity transitions as well as the timed release.
   for(const sprite of board.querySelectorAll('.lv-raised,.lv-lowered')){
     for(const effect of sprite.getAnimations())effect.cancel();
   }
 }
 function showPull(button){
   held.get(button)?.();
   button.classList.add('pulled');
   held.set(button,scope.timeout(()=>{button.classList.remove('pulled');held.delete(button)},420));
 }
 const root=document.querySelector('#game'), board=document.querySelector('#board'), info=document.querySelector('#info'), message=document.querySelector('#message');let start=null,control=null,ringAngles=null,previousOffsets=null,previousMoves=null;
 const img=(f,cls='')=>{let i=document.createElement('img');i.src=A+f;i.className=cls;i.alt='';i.draggable=false;return i;};
 function button(label,fn,cls=''){let b=document.createElement('button');b.type='button';b.className=cls;b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b;}
 function build(){document.querySelector('h1').textContent=L.title;document.querySelector('#leader').src=A+L.leader+'_welcome.png';document.querySelector('#rules').textContent=L.number===72?'اسحب القارب؛ ينزلق حتى الشعاب أو الحافة. بلغ الخليج في '+L.limit+' حركات.':L.number===73?'صِل المقاطع بتداخل رمزين، ثم اعكس اللحن إن كان طوله فرديًا.':'المس ذراعًا أو اسحبه لأسفل. طابق رمز كل حلقة عند السهم مع الهدف على يساره.';
 if(L.number===72){board.className='reef';board.style.backgroundImage=`url(${A}lagoon_water.jpg)`;for(let p=0;p<L.cols*L.rows;p++){let c=document.createElement('div');c.className='cell';c.dataset.cell=p;if(L.rocks.includes(p))c.append(img('coral_'+(L.rocks.indexOf(p)%4)+'.png'));if(p===L.goal)c.append(img('hidden_cove.png','cove'));board.append(c);}let boat=img('boat_top.png','boat');boat.id='boat';boat.alt='القارب';boat.tabIndex=0;board.append(boat);boat.addEventListener('pointerdown',e=>{if(start)return;start=[e.clientX,e.clientY,e.pointerId];boat.setPointerCapture(e.pointerId);});boat.addEventListener('pointerup',e=>{if(!start||start[2]!==e.pointerId)return;let dx=e.clientX-start[0],dy=e.clientY-start[1];start=null;if(Math.max(Math.abs(dx),Math.abs(dy))<15)return;act({type:'move',value:Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0});});const cancel=e=>{if(start?.[2]===e.pointerId)start=null};boat.addEventListener('pointercancel',cancel,{signal});boat.addEventListener('lostpointercapture',cancel,{signal});boat.addEventListener('keydown',e=>{let d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(d>=0){e.preventDefault();act({type:'move',value:d});}});}
 else if(L.number===73){board.className='bells';let clues=document.createElement('div');clues.className='clues';L.fragments.forEach((f,i)=>{let b=button('استمع للمقطع '+(i+1),()=>listen(f,b),'clue');b.dataset.fragment=i;b.innerHTML=`<span>المقطع ${i+1} · استمع</span><b dir="ltr">${f.map(v=>glyph[v]).join(' ')}</b>`;clues.append(b);});board.append(clues,img('bell_archway_4.png','arch'));let row=document.createElement('div');row.className='bellrow';for(let v=1;v<=4;v++){let b=button('جرس '+v,()=>act({type:'ring',value:v}),'bell');b.dataset.bell=v;b.append(img('bell_'+v+'.png'));let t=document.createElement('b');t.textContent=glyph[v];b.append(t);row.append(b);}board.append(row);let input=document.createElement('div');input.id='sequence';input.dir='ltr';board.append(input);let check=button('تحقق من اللحن',()=>act({type:'submit'}),'check');check.id='check';check.textContent='تحقق من اللحن';board.append(check);}
 else {board.className='door';let face=document.createElement('div');face.className='face';face.append(img('omega/door.webp','faceart'));let target=document.createElement('div');target.className='target';target.textContent='▼';face.append(target);for(let r=0;r<3;r++){let ring=document.createElement('div');ring.className='ring';ring.id='ring'+r;ring.dataset.control=r;ring.addEventListener('pointerdown',ev=>{control={id:ev.pointerId,r,x:ev.clientX,y:ev.clientY};ring.setPointerCapture(ev.pointerId)});ring.addEventListener('pointerup',ev=>{if(!control||control.id!==ev.pointerId)return;let c=control;control=null;if(Math.hypot(ev.clientX-c.x,ev.clientY-c.y)>15)act({type:'pull',value:c.r})});ring.addEventListener('pointercancel',()=>control=null);for(let i=0;i<6;i++){let t=document.createElement('span');t.textContent=L.runes[r][i];let a=(i*60-90)*Math.PI/180, radius=[42,30,18][r];t.style.left=(50+radius*Math.cos(a))+'%';t.style.top=(50+radius*Math.sin(a))+'%';ring.append(t);}face.append(ring);}const ns='http://www.w3.org/2000/svg',hit=document.createElementNS(ns,'svg');hit.setAttribute('viewBox','0 0 100 100');hit.setAttribute('class','ring-gestures');[42,30,18].forEach((rad,r)=>{const c=document.createElementNS(ns,'circle');for(const[k,v]of Object.entries({cx:50,cy:50,r:rad,fill:'none',stroke:'transparent','stroke-width':11}))c.setAttribute(k,v);c.style.pointerEvents='stroke';c.setAttribute('aria-label','دوران الحلقة '+(r+1));let gesture=null;c.addEventListener('pointerdown',e=>{gesture=[e.clientX,e.clientY,e.pointerId];c.setPointerCapture(e.pointerId)});c.addEventListener('pointerup',e=>{if(!gesture)return;const g=gesture;gesture=null;if(Math.hypot(e.clientX-g[0],e.clientY-g[1])>15){act({type:'pull',value:r});document.querySelectorAll('.ring').forEach((x,k)=>x.classList.toggle('active',!!L.levers[r][k]))}});c.addEventListener('pointercancel',()=>gesture=null);hit.append(c)});face.append(hit);
 const seal=img('omega/seal.webp','seal');
 face.append(seal);
 const readings=document.createElement('div');
 readings.className='readings';
 for(const [i,ring] of ['الخارجية','الوسطى','الداخلية'].entries()){
   const pair=document.createElement('div');
   pair.innerHTML=`<span>${ring}</span><b class="read-rune"></b><span aria-hidden="true"> ← </span><b>${L.runes[i][0]}</b>`;
   readings.append(pair);
 }
 board.append(face,readings);let levers=document.createElement('div');levers.className='levers';L.levers.forEach((v,i)=>{let b=button('ذراع '+(i+1),()=>act({type:'pull',value:i}),'lever');b.dataset.lever=i;{const st=document.createElement('span');st.className='lever-stack';st.append(img('omega/base.webp','lv-base'),img('omega/raised.webp','lv-raised'),img('omega/lowered.webp','lv-lowered'));b.append(st)}let t=document.createElement('span');t.textContent=v.map((x,j)=>x?['خارجية','وسطى','داخلية'][j]:'').filter(Boolean).join(' + ');b.setAttribute('aria-label','ذراع '+(i+1)+' يحرك '+t.textContent);
 b.append(t);
 let swipe=null,suppress=false;
 scope.listen(b,'pointerdown',e=>{if(!e.isPrimary||e.button!==0)return;suppress=false;swipe={id:e.pointerId,x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId)});
 scope.listen(b,'pointermove',e=>{
   if(swipe?.id===e.pointerId)b.style.setProperty('--tilt',Math.min(24,Math.max(0,e.clientY-swipe.y)*.6)+'deg');
 });
 const clear=()=>{swipe=null;b.style.removeProperty('--tilt')};
 scope.listen(b,'pointercancel',()=>{suppress=true;clear()});
 scope.listen(b,'lostpointercapture',clear);
 scope.listen(b,'pointerup',e=>{
   if(swipe?.id!==e.pointerId)return;
   const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y;clear();
   if(Math.hypot(dx,dy)<=12)return;
   suppress=true;
   if(dy>=24&&dy>Math.abs(dx))act({type:'pull',value:i});
 });
 b.addEventListener('click',e=>{if(suppress&&e.detail){e.stopImmediatePropagation();suppress=false}},true);
 levers.append(b);});board.append(levers);}
 }
 function render(text='',action={}){let s=engine.snapshot();if(L.number===72){let boat=document.querySelector('#boat');boat.style.left=((s.pos%6)*100/6)+'%';boat.style.top=(Math.floor(s.pos/6)*100/7)+'%';info.textContent=`الحركات ${s.moves} / ${L.limit}`;}else if(L.number===73){document.querySelector('#sequence').textContent=Array.from({length:L.length},(_,i)=>glyph[s.input[i]]||'·').join(' ');document.querySelector('#check').disabled=s.input.length!==L.length||s.submitted;info.textContent=`النغمات ${s.input.length} / ${L.length}`;}else{const fresh=ringAngles===null||action.type==='reset'||action.type==='restore';const pull=!fresh&&action.type==='pull'&&s.moves===previousMoves+1;const undo=!fresh&&action.type==='undo'&&s.moves===previousMoves-1;ringAngles=s.offsets.map((v,i)=>{if(fresh)return v*60;const delta=(v-previousOffsets[i]+L.mod)%L.mod;return ringAngles[i]+(pull?delta:undo&&delta?delta-L.mod:0)*60});const doc=board.ownerDocument;
 const quiet=doc.hidden||doc.documentElement.dataset.motion==='reduce'||doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches;
 if(fresh||undo||quiet)releaseLevers();
 if(pull&&!quiet){
   const lever=document.querySelector('[data-lever="'+action.value+'"]');
   if(lever)showPull(lever);
 }
 for(let r=0;r<3;r++){const ring=document.querySelector('#ring'+r);ring.style.transition=fresh||quiet?'none':'transform 340ms cubic-bezier(.28,.08,.22,1)';ring.style.transform=`rotate(${ringAngles[r]}deg)`;
 ring.style.setProperty('--counter',-ringAngles[r]+'deg');
 const index=(L.mod-s.offsets[r])%L.mod;
 const now=document.querySelectorAll('.read-rune')[r];
 now.textContent=L.runes[r][index];
 now.parentNode.classList.toggle('matched',index===0);
 ring.classList.toggle('active',pull&&s.offsets[r]!==previousOffsets[r]);
 for(const [k,t] of [...ring.children].entries())t.classList.toggle('at-mark',k===index);
 }previousOffsets=s.offsets.slice();previousMoves=s.moves;info.textContent=`السحبات ${s.moves} / ${L.limit}`;}
 root.dataset.state=engine.isSolved()?'success':engine.failed()?'error':'playing';message.textContent=engine.isSolved()?'أحسنت!':engine.failed()?(L.number===73?'اللحن غير مطابق؛ تراجع وعدّل المحاولة.':'نفدت الحركات المتاحة؛ تراجع وجرّب مسارًا آخر.'):text;const hero=document.querySelector('#leader'),src=A+L.leader+'_'+(engine.isSolved()?'success':engine.failed()?'concerned':'welcome')+'.png';if(hero.getAttribute('src')!==src)hero.src=src;}
 build();
 if(L.number===74)scope.listen(board.ownerDocument,'visibilitychange',()=>{if(board.ownerDocument.hidden)releaseLevers()});
 return {render,dispose(){releaseLevers();start=null;control=null;for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();}};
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
  const display=authoredView(level,{
    snapshot:()=>current.state,
    isSolved:()=>current.won,
    failed:()=>current.failed
  },send,()=>{},listen);
  for(const type of ['hint','reset','undo']){
    const button=document.getElementById(type);
    if(button)scope.listen(button,'click',()=>send({type}));
  }
  return {
    setState(raw,action,error){
      current=model.snapshot(raw);
      const hint=action.type==='hint';
      display.render(error||(hint?model.hint(raw):''),action);
      messages.dataset.phase=current.won?'success':error||current.failed&&!hint?'error':hint?'hint':'interact';
      if(action.type==='ring'&&audio)audio.play(frequencySequence([frequencies[action.value]]));
    },
    dispose(){generation++;display.dispose();}
  };
}
