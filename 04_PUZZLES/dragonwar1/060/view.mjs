
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase,assetURL=p=>assetBase+p}) {
function mount(L,act,signal){
  document.querySelector('#title').textContent=L.title;
  document.querySelector('#instructions').textContent='لكل شجرة خيمة مجاورة أفقيًا أو رأسيًا. لا تتلامس الخيام حتى قطريًا. طابق أعداد الصفوف والأعمدة.';
  document.querySelector('#leader').src=assetURL('assets/ward_display.webp');
  const board=document.querySelector('#board'),n=L.n,trees=new Set(L.trees);
  board.className='tent-grid';
  board.style.gridTemplateColumns=`24px repeat(${n},1fr)`;
  board.style.gridTemplateRows=`24px repeat(${n},1fr)`;
  const make=(tag,cls,txt)=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;board.append(e);return e};
  const describe=(id,text='')=>{const e=make('span','',text);e.id=id;e.hidden=true;return e};
  const keys=describe('tent-keys','استخدم الأسهم للتنقّل بين الخانات، والإدخال أو المسافة لوضع خيمة أو إزالتها.');
  board.setAttribute('aria-describedby',keys.id);
  const clue=(axis,i,count)=>{
    const e=make('span','clue',count);
    e.setAttribute('aria-hidden','true');
    const kind=axis==='row'?'الصف':'العمود';
    const text=describe(`tent-${axis}-${i}`);
    return {id:text.id,update(value){
      e.classList.toggle('complete',value===count);
      const next=`${kind} ${i+1}: الخيام الموضوعة ${value}، المطلوب ${count}.`;
      if(text.textContent!==next)text.textContent=next;
    }};
  };
  make('span','clue','').setAttribute('aria-hidden','true');
  const cols=L.cols.map((x,i)=>clue('col',i,x)),rows=[],cells=[];
  let focus=0,solved=false,grassMode=false,lastState=null,stroke=null;
  const grassTool=document.getElementById('grass');
  function eligible(i){return Number.isInteger(i)&&i>=0&&i<n*n&&!trees.has(i)&&!lastState?.tents.includes(i)&&!solved}
  function mark(i){if(stroke&&eligible(i)&&!stroke.cells.has(i)){stroke.cells.add(i);cells[i].classList.add('brush-preview')}}
  function cancel(){if(!stroke)return;const old=stroke;stroke=null;old.cells.forEach(i=>cells[i].classList.remove('brush-preview'));if(board.hasPointerCapture(old.id))board.releasePointerCapture(old.id)}
  const hit=e=>{const b=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');return b&&board.contains(b)?Number(b.dataset.cell):-1};
  function paint(i){if(eligible(i))act({type:'grass',cells:[i],add:!lastState?.grass.includes(i)})}
  function toggleTool(){cancel();grassMode=!grassMode;grassTool.setAttribute('aria-pressed',String(grassMode));board.dataset.tool=grassMode?'grass':'tent';if(lastState)render(lastState)}
  grassTool.addEventListener('click',toggleTool,{signal});
  for(let r=0;r<n;r++){
    rows.push(clue('row',r,L.rows[r]));
    for(let c=0;c<n;c++){
      const i=r*n+c,b=make('button','cell',''),tree=trees.has(i);
      b.type='button';
      b.dataset.cell=i;
      b.tabIndex=i===focus?0:-1;
      b.setAttribute('aria-label',`صف ${r+1}، عمود ${c+1}، ${tree?'شجرة':'موضع خيمة'}`);
      b.setAttribute('aria-describedby',`${rows[r].id} ${cols[c].id}`);
      if(tree){
        // Tree squares are perceivable and reachable, but have no action.
        b.setAttribute('aria-disabled','true');
        b.innerHTML=`<img src="${assetURL('assets/w01-r03/tree.webp')}" alt="">`;
      }else{
        b.innerHTML=`<img src="${assetURL('assets/w01-r03/tent.webp')}" alt="" style="display:none">`;
        b.addEventListener('click',e=>{if(solved)return;if(grassMode){if(e.detail===0)paint(i);return}act({type:'toggle',cell:i})},{signal});
      }
      cells.push(b);
    }
  }
  // Grass strokes are one transaction. Cancellation never changes the log.
  board.addEventListener('pointerdown',e=>{if(!grassMode||stroke||e.isPrimary===false||e.button!==0)return;const i=hit(e);if(!eligible(i))return;e.preventDefault();stroke={id:e.pointerId,add:!lastState?.grass.includes(i),cells:new Set()};board.setPointerCapture(e.pointerId);mark(i)},{signal});
  board.addEventListener('pointermove',e=>{if(stroke?.id===e.pointerId)mark(hit(e))},{signal});
  board.addEventListener('pointerup',e=>{if(stroke?.id!==e.pointerId)return;mark(hit(e));const action={type:'grass',cells:[...stroke.cells],add:stroke.add};cancel();if(action.cells.length)act(action)},{signal});
  for(const name of ['pointercancel','lostpointercapture'])board.addEventListener(name,e=>{if(stroke?.id===e.pointerId)cancel()},{signal});
  for(const name of ['blur','resize','pagehide'])scope.listen(document.defaultView,name,cancel);
  scope.listen(document,'visibilitychange',()=>{if(document.hidden)cancel()});
  scope.listen(board,'focusin',event=>{
    const i=Number(event.target.dataset?.cell);
    if(solved||!cells[i]||focus===i)return;
    cells[focus].tabIndex=-1;
    cells[i].tabIndex=0;
    focus=i;
  });
  scope.listen(board,'keydown',event=>{
    const i=Number(event.target.dataset?.cell);
    if(solved||!cells[i]||event.altKey||event.metaKey)return;
    const r=Math.floor(i/n),c=i%n;
    const next=event.key==='ArrowLeft'&&c>0?i-1:
      event.key==='ArrowRight'&&c<n-1?i+1:
      event.key==='ArrowUp'&&r>0?i-n:
      event.key==='ArrowDown'&&r<n-1?i+n:
      event.key==='Home'?(event.ctrlKey?0:r*n):
      event.key==='End'?(event.ctrlKey?n*n-1:r*n+n-1):i;
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(event.key))return;
    event.preventDefault();
    if(i!==next)cells[next].focus();
  });
  function render(s){
    lastState=s;solved=s.solved;grassTool.disabled=solved;if(solved)cancel();
    const selected=new Set(s.tents),grass=new Set(s.grass??[]);
    cells.forEach((b,i)=>{
      b.tabIndex=!solved&&i===focus?0:-1;
      if(trees.has(i))return;
      if(b.disabled!==solved)b.disabled=solved;
      b.classList.toggle('grass',grass.has(i));
      b.setAttribute('aria-label',`صف ${Math.floor(i/n)+1}، عمود ${i%n+1}، ${selected.has(i)?'خيمة':grass.has(i)?'عشب مستبعد':'موضع خيمة'}`);
      const pressed=String(grassMode?grass.has(i):selected.has(i));
      if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
      const im=b.querySelector('img'),display=selected.has(i)?'':'none';
      if(im.style.display!==display)im.style.display=display;
    });
    rows.forEach((e,i)=>e.update(s.counts[0][i]));
    cols.forEach((e,i)=>e.update(s.counts[1][i]));
    const extra=document.querySelector('#extra'),count=`الخيام ${s.tents.length} / ${L.trees.length}`;
    if(extra.textContent!==count)extra.textContent=count;
  }
  return {render,cancel,dispose:cancel};
}

  const model=window.Engine;
  const feedback=document.getElementById('status');
  const view=mount(level,send,signal);
  for(const type of ['hint','reset','undo'])scope.listen(document.getElementById(type),'click',()=>{view.cancel();send({type})});
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      if(action.type==='reset'||action.type==='restore')view.cancel();
      view.render(state);
      document.getElementById('undo').disabled=!raw.actions.length;
      feedback.textContent=state.solved?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):'');
      feedback.dataset.phase=state.solved?'success':error?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){view.dispose?.();document.getElementById('board').replaceChildren();}
  };

}
