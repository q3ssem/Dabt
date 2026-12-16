export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase,assetURL=p=>assetBase+p}){

const E=window.Engine,$=id=>document.getElementById(id),root=$('board'),key='mindlab/D8_R01/'+document.title,ar=n=>String(n).replace(/[0-9]/g,x=>'٠١٢٣٤٥٦٧٨٩'[+x]);
let s=initialState;function sound(win=false){tone(win?'success':'tap')}
function say(msg,kind='normal'){ $('status').textContent=msg;$('status').dataset.kind=kind; const guide=$('guide'),src=assetURL('assets/'+prefix+({error:'concerned',hint:'thinking',success:'success'}[kind]||'welcome')+'.png');if(guide.getAttribute('src')!==src)guide.src=src;}
function update(res,a={type:'restore'}){const advanced=res.state.moves.length===s.moves.length+1;
 s=res.state;render();
 for(const tile of cells)for(const effect of tile.getAnimations())effect.cancel();
 const move=s.moves.at(-1);
 if(advanced&&move&&!root.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&root.ownerDocument.documentElement.dataset.motion!=='reduce'){
  const horizontal=move.line[0]==='r',n=Number(move.line[1]);
  const lane=cells.filter((_,i)=>(horizontal?Math.floor(i/4):i%4)===n);
  const delta=-move.sign*(horizontal?lane[1].offsetLeft-lane[0].offsetLeft:lane[1].offsetTop-lane[0].offsetTop);
  const offset=d=>horizontal?d+'px 0':'0 '+d+'px';
  lane.forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
  lane.forEach((el,i)=>el.animate(i===(move.sign>0?0:3)?
   [{translate:offset(-3*delta)},{translate:offset(-3.5*delta),opacity:0,offset:.38},{translate:offset(delta*.5),opacity:0,offset:.39},{translate:offset(0),opacity:1}]:
   [{translate:offset(delta)},{translate:offset(-delta*.025),offset:.86},{translate:offset(0)}],{duration:355,easing:'cubic-bezier(.32,.08,.28,1)'}));
 }if(res.error)say(res.error,'error');else if(won())say(success,'success');else if(a.type==='hint')say(hint(),'hint');else if(full())say(failure,'error');else say(opening);}
const dispatch=send;
for(const a of ['undo','hint','reset'])$(a).addEventListener('click',()=>dispatch({type:a}));
const prefix='leader_',won=()=>E.win(s.moves),full=()=>s.moves.length===5,opening='اسحب داخل الساحل أفقيًا أو عموديًا لتحريك مسار متاح.',success='عاد قلب أثران إلى صورته القديمة.',failure='اكتملت الحركات لكن السجل لا يطابق كل القرائن. تراجع وجرّب ترتيبًا آخر.';
function hint(){if(full()){let b=E.board(s.moves),m=E.checks.map(f=>f(s.moves));return [!m[0]?'راجع أسبقية الصف الأول والعمود الثاني، ثم العمود الثالث والصف الرابع.':'ابدأ بمراجعة مجموع اليابسة في كل صف.',!m[1]?'الصفوف غير مطابقة؛ قارن مجموع كل صف بالهدف على يمينه.':'قارن الأعمدة بالهدف العلوي.',!m[2]?'تغيّر الأعداد في الأعمدة يعني أن ترتيب تحريك الصفوف مهم.':'راجع الركن العلوي الأيمن: هل هو ماء؟'][s.hint-1]}return ['تذكّر أن حركة عمود تغيّر أعداد الصفوف، وحركة صف تغيّر أعداد الأعمدة.','الأسبقية تحدّ من ترتيب الحركات لكنها لا تحدد الاتجاه. افحص الصفوف التي تحتاج يابسة إضافية.','اعمل عكسيًا من الأعداد النهائية؛ فكّر في الخانة التي يجب نقلها عند تقاطع مسارين.'][s.hint-1]}
const cells=Array.from({length:16},(_,i)=>{let el=document.createElement('div');el.dataset.tile=i;el.className='tile';root.append(el);return el});
for(const [id,values] of [['colgoals',E.C],['rowgoals',E.R],['rowlabels',[1,2,3,4]]])$(id).replaceChildren(...values.map((n,i)=>{let el=document.createElement('span');el.className='goal';el.textContent=id==='rowlabels'?'صف '+ar(n):ar(n);if(id==='colgoals'){let x=document.createElement('small');x.textContent='ع '+ar(i+1);el.prepend(x)}return el}));
const shiftControls = document.createElement('div');
shiftControls.className = 'shift-controls';
shiftControls.setAttribute('aria-label', 'تحريك الصفوف والأعمدة المتاحة');
const shiftButtons = [];
for (const line of E.LINES) {
  const row = document.createElement('div');
  const title = document.createElement('span');
  title.textContent = (line[0] === 'r' ? 'صف ' : 'عمود ') + ar(Number(line[1]) + 1);
  row.dataset.axis=line[0];row.append(title);
  for (const sign of [-1, 1]) {
    const control = document.createElement('button');
    control.type = 'button';
    const arrow = line[0] === 'r' ? (sign < 0 ? '←' : '→') : (sign < 0 ? '↑' : '↓');
    control.textContent = arrow;
    control.dataset.line = line;
    control.setAttribute('aria-label', title.textContent + ' ' + arrow);
    control.addEventListener('click', () => dispatch({type:'shift', line, sign}));
    row.append(control);
    shiftButtons.push(control);
  }
  shiftControls.append(row);
}
root.closest('.coastwrap').after(shiftControls);
let lastMoveLog=null;
function render(){
 for(const [id,axis] of [['rowlabels','r'],['colgoals','c']]){
  [...$(id).children].forEach((goal,i)=>{
   const line=axis+i;
   goal.dataset.lane=!E.LINES.includes(line)?'fixed':s.moves.some(m=>m.line===line)?'used':'free';
  });
 }
 let b=E.board(s.moves);shiftButtons.forEach(control => {control.disabled = won() || s.moves.some(move => move.line === control.dataset.line);});cells.forEach((el,i)=>{const klass='tile '+(b[i]?'land':'sea');if(el.className!==klass){el.className=klass+' changed';scope.timeout(()=>el.classList.remove('changed'),220)}el.setAttribute('aria-label',b[i]?'يابسة':'ماء')});$('progress').textContent=ar(s.moves.length)+' / ٥';const moveLog=JSON.stringify(s.moves);if(lastMoveLog!==moveLog){lastMoveLog=moveLog;$('log').replaceChildren(...s.moves.map(m=>{let el=document.createElement('span');el.textContent=(m.line[0]==='r'?'صف ':'عمود ')+ar(+m.line[1]+1)+' '+(m.line[0]==='r'?(m.sign>0?'→':'←'):(m.sign>0?'↓':'↑'));return el}));}$('undo').disabled=won()||!s.moves.length;$('hint').disabled=won();}
let gesture=null;
const boardDocument=root.ownerDocument,boardWindow=boardDocument.defaultView;
// A swipe is valid only while its starting board and visual viewport stay in place.
const viewport=boardWindow.visualViewport;
function boardFrame(){
  const {left,top,width,height}=root.getBoundingClientRect();
  return [left,top,width,height,boardWindow.innerWidth,boardWindow.innerHeight,
          viewport?.width??0,viewport?.height??0,viewport?.offsetLeft??0,viewport?.offsetTop??0];
}
function sameBoardFrame(frame){
  return boardFrame().every((v,i)=>Math.abs(v-frame[i])<=1);
}
function cancelGesture(){
  const id=gesture?.id;
  gesture=null;
  if(id!==undefined && root.hasPointerCapture?.(id)){
    try{root.releasePointerCapture(id)}catch{}
  }
}
scope.listen(root,'pointerdown',ev=>{
  if(gesture||won()||!ev.isPrimary||ev.button!==0)return;
  const tile=ev.target.closest('[data-tile]');
  if(!tile)return;
  gesture={id:ev.pointerId,x:ev.clientX,y:ev.clientY,i:+tile.dataset.tile,frame:boardFrame()};
  try{root.setPointerCapture(ev.pointerId)}catch{}
});
for(const type of ['pointercancel','lostpointercapture'])scope.listen(root,type,ev=>{
  if(gesture?.id===ev.pointerId)cancelGesture();
});
// Losing the view cancels the pending swipe rather than committing a move on release.
scope.listen(boardWindow,'blur',cancelGesture);
scope.listen(boardWindow,'pagehide',cancelGesture);
scope.listen(boardWindow,'resize',cancelGesture,{passive:true});
if(viewport)scope.listen(viewport,'resize',cancelGesture,{passive:true});
scope.listen(boardDocument,'visibilitychange',()=>{if(boardDocument.hidden)cancelGesture()});
scope.listen(root,'pointerup',ev=>{
  if(!gesture||gesture.id!==ev.pointerId)return;
  const g=gesture;
  cancelGesture();
  const dx=ev.clientX-g.x,dy=ev.clientY-g.y;
  if(Math.max(Math.abs(dx),Math.abs(dy))<24||!sameBoardFrame(g.frame))return;
  const horizontal=Math.abs(dx)>Math.abs(dy);
  dispatch({type:'shift',line:horizontal?'r'+Math.floor(g.i/4):'c'+g.i%4,sign:Math.sign(horizontal?dx:dy)});
});
render();say(won()?success:full()?failure:opening,won()?'success':full()?'error':'normal');
window.MindlabSound={muted:true};
document.addEventListener('DOMContentLoaded',()=>{
const main=document.querySelector('main');if(!main)return;
const number=document.body.dataset.target;
const header=main.querySelector('header'),status=main.querySelector('#status,.status');
let tools=main.querySelector(':scope > .tools,:scope > .actions,:scope > footer');
if(!tools){tools=document.createElement('div');tools.className='target-tools';main.append(tools)}
if(number==='005'){const submit=main.querySelector('#submit');tools.prepend(submit);tools.querySelector('span')?.remove();}
const rules=header?.querySelector('.rules');if(rules)header.after(rules);
header?.querySelector('.eyebrow,small,.brand')?.remove();
const content=document.createElement('div');content.className='play-content';content.tabIndex=0;content.setAttribute('aria-label','لوحة اللعب والقرائن');
for(const child of [...main.children])if(child!==header&&child!==status&&child!==tools)content.append(child);
main.replaceChildren(...[header,content,status,tools].filter(Boolean));
if(['009','010'].includes(number))main.classList.add('compact-header');
if(!main.querySelector('#mute,#sound')){
const b=document.createElement('button');b.id='sound';b.type='button';b.textContent='صامت';b.setAttribute('aria-pressed','true');
b.addEventListener('click',()=>{window.MindlabSound.muted=!window.MindlabSound.muted;window.D8Audio?.setMuted(window.MindlabSound.muted);b.textContent=window.MindlabSound.muted?'صامت':'صوت';b.setAttribute('aria-pressed',String(window.MindlabSound.muted));window.dispatchEvent(new Event('mindlab-mute'))});tools.append(b);
}
window.D8Audio?.setMuted(true);
const mute=main.querySelector('#mute');if(mute&&!['009','010'].includes(number)){mute.textContent='صامت';mute.setAttribute('aria-pressed','true')}
if(number==='001'){
const image=document.createElement('img');image.src=assetBase+'assets/coastal-lighthouse-r03.png';image.alt='منارة ساحلية للاتجاه';image.className='coastal-landmark';main.querySelector('.island').append(image);
}
});

return {setState:(v,a,error)=>update({state:v,error},a),getState:()=>s,dispose(){cancelGesture();for(const effect of root.getAnimations({subtree:true}))effect.cancel()}};

}