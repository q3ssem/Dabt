
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(L,act,signal){
  document.querySelector('#title').textContent=L.title;
  document.querySelector('#instructions').textContent='لكل شجرة خيمة مجاورة أفقيًا أو رأسيًا. لا تتلامس الخيام حتى قطريًا. طابق أعداد الصفوف والأعمدة.';
  document.querySelector('#leader').src=assetBase+'assets/ward_display.webp';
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
  let focus=0,solved=false;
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
        b.classList.add('tree');
        b.innerHTML=`<img src="${assetBase}assets/w01-r03/tree.webp" alt="">`;
      }else{
        b.innerHTML=`<img src="${assetBase}assets/w01-r03/tent.webp" alt="" style="display:none">`;
        b.addEventListener('click',()=>act({type:'toggle',cell:i}),{signal});
      }
      cells.push(b);
    }
  }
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
  return {render(s){
    solved=s.solved;
    const selected=new Set(s.tents);
    cells.forEach((b,i)=>{
      b.tabIndex=!solved&&i===focus?0:-1;
      if(trees.has(i))return;
      if(b.disabled!==solved)b.disabled=solved;
      const pressed=String(selected.has(i));
      if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
      const im=b.querySelector('img'),display=selected.has(i)?'':'none';
      if(im.style.display!==display)im.style.display=display;
      b.classList.toggle('tent',selected.has(i));
    });
    rows.forEach((e,i)=>e.update(s.counts[0][i]));
    cols.forEach((e,i)=>e.update(s.counts[1][i]));
    const extra=document.querySelector('#extra'),count=`الخيام ${s.tents.length} / ${L.trees.length}`;
    if(extra.textContent!==count)extra.textContent=count;
  }};
}

  const model=window.Engine;
  const feedback=document.getElementById('status');
  const view=mount(level,send,signal);
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      view.render(state);
      feedback.textContent=state.solved?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):'');
      feedback.dataset.phase=state.solved?'success':error?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){view.dispose?.();document.getElementById('board').replaceChildren();}
  };

}
