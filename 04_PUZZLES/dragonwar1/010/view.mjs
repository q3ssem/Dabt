// Visual movement profile; no changes to the step clock or collision checks.
export function herdStride(dx,dy,heavy){
 const duration=heavy?360:245;
 return {duration,frames:[{translate:`${dx}% ${dy}%`,scale:'1'},{translate:`${dx*.55}% ${dy*.55}%`,scale:heavy?'1.035':'1.055',offset:.5},{translate:'0% 0%',scale:'1'}]};
}

export function createView({window,document,scope,initialState,send,tone,D8Audio,assetBase}){
const E=window.Engine;let state=initialState;const {N,traces,water,config,at}=E;
function mountCommon(root,e,draw,initial,success){
 const q=id=>root.querySelector('#'+id),on=(el,type,fn)=>scope.listen(el,type,fn);
 function render(a={type:'restore'},error){draw(e.snapshot());let won=e.isSolved();q('status').textContent=error|| (won?success:a.type==='hint'?e.hint(a.hintCount):initial);q('status').dataset.kind=error?'error':won?'success':a.type==='hint'?'hint':'info';q('save').textContent='';q('hint').disabled=won;}
 const act=send;on(q('hint'),'click',()=>act({type:'hint'}));on(q('reset'),'click',()=>act({type:'reset'}));q('mute').remove();
 function board(el,fn){let start=null,drag=false;on(el,'pointerdown',ev=>{const b=ev.target.closest('[data-cell]');if(!b||b.disabled)return;start={x:ev.clientX,y:ev.clientY};drag=false});on(el,'pointerup',ev=>{if(!start)return;if(Math.hypot(ev.clientX-start.x,ev.clientY-start.y)>15){const b=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-cell]');if(b&&!b.disabled){drag=true;fn(+b.dataset.cell)}}start=null});on(el,'pointercancel',()=>{start=null;drag=false});on(el,'click',ev=>{const b=ev.target.closest('[data-cell]');if(b&&!b.disabled&&!drag)fn(+b.dataset.cell);drag=false});}
 render();return {on,act,board,setState(v,a,error){state=v;render(a,error)},dispose(){}};
 }

function mount(root){const e={snapshot:()=>E.snapshot(state),isSolved:()=>E.won(state),serialize:()=>state,hint:stage=>E.hint(state,stage)};root.innerHTML=`<header><h1>عبور القطيع</h1><div class="toolbar"><button id="hint">تلميح</button><button id="reset">إعادة</button><button id="mute">صوت</button></div></header><div class="lead"><img class="hero-img" src="${assetBase}assets/leader.png" alt="رواء"><p class="brief">اعبري مع رواء واجمعي الإشارة ١ ثم ٢. لا يفتح المخرج إلا عند النبضة ١ من الدورة الرباعية.</p></div><p class="clues">كل خطوة أو انتظار يحرك العمالقة. لا تدخلي خانة وصول عملاق ولا تتبادلي موضعه. المنقّط: الخطوة التالية؛ إطار ذهبي: بعد خطوتين.</p><div class="expert-choices" role="group" aria-label="اختر التحدي قبل اللعب"><button type="button" data-challenge="classic">التحدي الأصلي</button><button type="button" data-challenge="expert">المحترفون</button></div><div class="board" id="board" aria-label="مسارات القطيع"></div><div class="utility"><span class="phase" id="phase"></span><button id="undo">تراجع</button></div><div class="caption" id="turn"></div><div class="status" id="status" role="status" aria-live="polite"></div><div class="save-note" id="save"></div>`;
const q=id=>root.querySelector('#'+id),board=q('board'),cells=[],tokens=[];for(let i=0;i<64;i++){let b=document.createElement('button');b.className='cell';b.dataset.cell=i;b.setAttribute('aria-label',`صف ${Math.floor(i/8)+1} عمود ${i%8+1}`);let r=config.relays.indexOf(i);if(r>=0||i===7){b.classList.add('relay');let sp=document.createElement('span');sp.className='relay-label';sp.textContent=r>=0?'إشارة '+(r+1):'مخرج';b.append(sp);}board.append(b);cells.push(b);}function token(cls,src){let x=document.createElement('div');x.className='token '+cls;let im=document.createElement('img');im.src=assetBase+'assets/'+src;im.alt='';x.append(im);board.append(x);return x;}const hero=token('hero','leader.png');for(let i=0;i<7;i++){let x=token('giant','giant.png');let a=document.createElement('span');a.className='arrow';x.append(a);tokens.push(x);}const place=(x,p)=>{x.style.setProperty('--x',p%8);x.style.setProperty('--y',Math.floor(p/8));};let priorTurn=null;const doc=root.ownerDocument;const movers=[hero,...tokens];const allow=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';const stop=()=>{for(const x of movers)for(const a of x.getAnimations())a.cancel()};scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});function draw(s){const forward=priorTurn!==null&&s.turn===priorTurn+1,animate=forward&&allow();const before=animate?movers.map(x=>x.getBoundingClientRect()):null;if(priorTurn!==s.turn)stop();priorTurn=s.turn;const choices=root.querySelector('.expert-choices');choices.hidden=s.turn>0||s.solved;for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===(s.mode??'classic')));latestPosition=s.pos;let counts={},future2=at(s.turn+2);cells.forEach((b,i)=>{b.classList.toggle('next',s.future.includes(i));b.classList.toggle('future2',future2.includes(i));b.classList.toggle('current',s.pos===i);b.classList.toggle('done',config.relays.indexOf(i)>=0&&config.relays.indexOf(i)<s.stage);b.disabled=s.solved;});place(hero,s.pos);tokens.forEach((x,i)=>{let p=s.giants[i],n=s.future[i],o=counts[p]??0;counts[p]=o+1;place(x,p);x.style.setProperty('--offset',o*6+'px');x.querySelector('.arrow').textContent=({'1,0':'→','-1,0':'←','0,1':'↓','0,-1':'↑'})[`${n%8-p%8},${Math.floor(n/8)-Math.floor(p/8)}`]??'•';});q('phase').textContent=`النبضة ${s.turn%4} · التالية ${(s.turn+1)%4} · فتح ١`;q('turn').textContent=`الخطوة ${s.turn}${s.budget?' / '+s.budget:''} · الإشارات ${s.stage}/2 · المس رواء للانتظار`;q('undo').disabled=!s.canUndo;if(before)movers.forEach((x,i)=>{if(typeof x.animate!=='function')return;const after=x.getBoundingClientRect(),dx=(before[i].left-after.left)/Math.max(1,after.width)*100,dy=(before[i].top-after.top)/Math.max(1,after.height)*100;if(Math.abs(dx)+Math.abs(dy)<.1)return;const m=herdStride(dx,dy,i!==0);x.animate(m.frames,{duration:m.duration,easing:'cubic-bezier(.25,.1,.22,1)'})});}
let latestPosition = 0;
const c=mountCommon(root,e,draw,'خططي لمسارك بين الإشارات والقطيع.','وصلت رواء إلى المخرج في النبضة الصحيحة!');for(const b of root.querySelectorAll('[data-challenge]'))c.on(b,'click',()=>c.act({type:'challenge',mode:b.dataset.challenge}));const moveControls = document.createElement('div');
moveControls.className = 'move-controls';
moveControls.setAttribute('aria-label', 'اتجاه الحركة');
for (const [label, rowDelta, columnDelta] of [['↑',-1,0],['←',0,-1],['انتظار',0,0],['→',0,1],['↓',1,0]]) {
  const control = document.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.setAttribute('aria-label', label === 'انتظار' ? 'انتظار خطوة' : 'تحرك ' + label);
  c.on(control,'click',()=> {
    const row = Math.floor(latestPosition / 8) + rowDelta;
    const column = latestPosition % 8 + columnDelta;
    if (row >= 0 && row < 8 && column >= 0 && column < 8) c.act({type:'move',to:row*8+column});
  });
  moveControls.append(control);
}
board.after(moveControls);
c.on(q('undo'),'click',()=>c.act({type:'undo'}));c.board(board,v=>c.act({type:'move',to:v}));return {...c,dispose(){stop();c.dispose()}};}


const mountedView=mount(document.querySelector('#app'));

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
return mountedView;
}