
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(L,act,signal){document.querySelector('#title').textContent=L.title;document.querySelector('#instructions').textContent='لكل شجرة خيمة مجاورة أفقيًا أو رأسيًا. لا تتلامس الخيام حتى قطريًا. طابق أعداد الصفوف والأعمدة.';document.querySelector('#leader').src=assetBase+'assets/ward_display.webp';const board=document.querySelector('#board'),n=L.n;board.className='tent-grid';board.style.gridTemplateColumns=`24px repeat(${n},1fr)`;board.style.gridTemplateRows=`24px repeat(${n},1fr)`;const make=(tag,cls,txt)=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;board.append(e);return e};make('span','clue','');const cols=L.cols.map(x=>make('span','clue',x)),rows=[],cells=[];for(let r=0;r<n;r++){rows.push(make('span','clue',L.rows[r]));for(let c=0;c<n;c++){let i=r*n+c,b=make('button','cell','');b.dataset.cell=i;b.setAttribute('aria-label',`صف ${r+1} عمود ${c+1}`);if(L.trees.includes(i)){b.disabled=true;b.innerHTML=`<img src="${assetBase}assets/tree.webp" alt="شجرة">`}else {b.innerHTML=`<img src="${assetBase}assets/tent.webp" alt="خيمة" style="display:none">`;b.addEventListener('click',()=>act({type:'toggle',cell:i}),{signal});}cells.push(b)}}return{render(s){cells.forEach((b,i)=>{if(L.trees.includes(i))return;let selected=s.tents.includes(i);b.disabled=s.solved;b.setAttribute('aria-pressed',String(selected));const im=b.querySelector('img');if(im.style.display!==(selected?'':'none'))im.style.display=selected?'':'none'});rows.forEach((e,i)=>e.classList.toggle('complete',s.counts[0][i]===L.rows[i]));cols.forEach((e,i)=>e.classList.toggle('complete',s.counts[1][i]===L.cols[i]));document.querySelector('#extra').textContent=`الخيام ${s.tents.length} / ${L.trees.length}`}}}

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
