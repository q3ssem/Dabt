
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase,audio}) {
function mount(L,E,dispatch){
 const board=document.querySelector('.board'),status=document.querySelector('.status'),feedback=document.querySelector('.feedback');
 const img=(src,cls='prop')=>{const i=document.createElement('img');i.src=assetBase+'assets/'+src;i.alt='';i.className=cls;return i;};
 const mark=(b,t)=>{const m=document.createElement('span');m.className='marker';m.textContent=t;b.append(m);};
 const num=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
 board.style.gridTemplateColumns=`repeat(${L.width},1fr)`;board.style.gridTemplateRows=`repeat(${L.height},1fr)`;
 board.style.height=L.number===76?'390px':'490px';
 if(L.number===75)board.style.backgroundImage=`url(${assetBase}assets/hull_cutaway_frame.png)`;if(L.number===77)board.style.backgroundImage=`url(${assetBase}assets/tidal_crossing_board.jpg)`;
 const cells=Array.from({length:L.width*L.height},(_,i)=>{const b=document.createElement('button');b.className='cell';b.dataset.cell=i;b.type='button';board.append(b);return b;});
 const refs=cells.map(live=>{const im=img('parchment_tile_0.png','tile');live.append(im);const labels=['north','east','south','west'].map(dir=>{const x=document.createElement('span');x.className='edge '+dir;live.append(x);return x});return {live,im,labels}});
 function render(s,msg='',kind=''){const win=E.won(s);feedback.textContent=win?'أحسنت! اكتمل التحدي.':msg;feedback.dataset.kind=win?'success':kind;
 status.textContent=L.number===75?`المفتاح: ${s.key?'معك':'لم يُجمع'} · الأبواب: ${s.gate?'مفتوحة':'مغلقة'} · المدّ: ${num(Math.floor(s.t/L.interval))} صف`:L.number===76?`تعارضات الحواف: ${num(E.faults(s))}`:`الدقة ${num(s.t)} · الأرقام حتى انقلاب الصخرة`;
 refs.forEach(({live,im,labels},i)=>{const tile=s.board[i],edges=E.edges(tile),names={B:'حد',C:'جرف',P:'درب',R:'نهر'},src=assetBase+`assets/parchment_tile_${tile[0]}.png`,transform=`rotate(${tile[1]*90}deg)`,label=`شظية ${num(i+1)}، ${edges.map(e=>names[e]).join('، ')}`;if(im.getAttribute('src')!==src)im.src=src;if(im.style.transform!==transform)im.style.transform=transform;live.classList.toggle('anchored',i===0);live.classList.toggle('selected',i===s.selected);if(live.disabled!==win)live.disabled=win;if(live.getAttribute('aria-label')!==label)live.setAttribute('aria-label',label);labels.forEach((x,d)=>{const e=edges[d];if(x.dataset.kind!==e)x.dataset.kind=e;if(x.textContent!==names[e])x.textContent=names[e]})});}

 const onClick=e=>{const b=e.target.closest('[data-cell]');if(b)dispatch(Number(b.dataset.cell));};board.addEventListener('click',onClick);
 return {render,destroy:()=>board.removeEventListener('click',onClick)};
}  const main=document.querySelector('.board');
  const model=window.Engine;
  const status=document.querySelector('.status, #status, #feedback');
  document.querySelector('.title').textContent=level.name;
  document.querySelector('.leader').src=assetBase+'assets/'+level.leader+'_welcome.png';
  document.querySelector('.rules').textContent=level.rules;
  document.querySelector('.legend').textContent=level.legend;
  main.dataset.puzzle=level.id;
  const display=mount(level,model.rules,index=>send({type:'source',index}));
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const kind=model.won(raw)?'success':error?'error':action.type==='hint'?'hint':'interact';
      display.render(state,error||(kind==='hint'?model.hint(raw):''),kind);
      main.dataset.phase=kind;
      if(status)status.dataset.phase=kind;
    },
    dispose(){display.destroy?.();display.dispose?.();main.replaceChildren();}
  };
}
