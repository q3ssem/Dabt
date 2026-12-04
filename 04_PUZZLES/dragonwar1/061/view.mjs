
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(L,act,signal){document.querySelector('#title').textContent=L.title;document.querySelector('#instructions').textContent='أربع قرائن مسافة، واحدة كاذبة. حدّد الكاذبة ثم المس موقع الكنز. احسب الخطوات أفقيًا ورأسيًا فقط.';document.querySelector('#leader').src=assetBase+'assets/rawaa_display.webp';const board=document.querySelector('#board');board.className='map-grid';const letters=['أ','ب','ج','د'],names=['المرساة','البوابة','النبع','النخلة'];const cells=Array.from({length:49},(_,i)=>{const b=document.createElement('button');b.className='cell';b.dataset.cell=i;b.disabled=!L.land.includes(i);b.setAttribute('aria-label',`صف ${Math.floor(i/7)+1} عمود ${i%7+1}`);b.addEventListener('click',()=>act({type:'dig',cell:i}),{signal});board.append(b);return b});const extra=document.querySelector('#extra');extra.className='clues';const clues=L.anchors.map((a,i)=>{const b=document.createElement('button');b.dataset.clue=i;b.innerHTML=`<span class="landmark" style="--lx:${i%2*100}%;--ly:${Math.floor(i/2)*100}%"></span><span>${letters[i]} · ${names[i]}<br>${L.distances[i]} خطوات</span>`;b.addEventListener('click',()=>act({type:'clue',index:i}),{signal});extra.append(b);return b});return{render(s){cells.forEach((b,i)=>{b.disabled=s.solved||!L.land.includes(i);let a=L.anchors.indexOf(i),label=a>=0?`<span class="landmark" style="--lx:${a%2*100}%;--ly:${Math.floor(a/2)*100}%"></span><span class="anchor">${letters[a]}</span>`:'';b.innerHTML=(s.solved&&s.cell===i?`<img src="${assetBase}assets/treasure_chest.png" alt="كنز">`:s.dug.includes(i)?`<img src="${assetBase}assets/dug_pit.png" alt="حفرة">`:'')+label});clues.forEach((b,i)=>{b.disabled=s.solved;b.setAttribute('aria-pressed',String(s.lie===i))})}}}

  const model=window.Engine;
  const feedback=document.getElementById('status');
  const view=mount(level,send,signal);
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      view.render(state);
      const noFind=action.type==='dig'&&!state.solved;
      feedback.textContent=state.solved?'أحسنت! اكتمل التحدي.':error||
        (action.type==='hint'?model.hint(raw):noFind?'لا يتوافق الحفر مع القرائن. راجع الفرضية.':'');
      feedback.dataset.phase=state.solved?'success':error||noFind?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){view.dispose?.();document.getElementById('board').replaceChildren();}
  };

}
