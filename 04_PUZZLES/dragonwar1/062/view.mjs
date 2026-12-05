
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(L,act,signal){document.querySelector('#title').textContent=L.title;document.querySelector('#instructions').textContent='اسحب الحلقات النحاسية حتى تصبح الحبال بلا تقاطع. الحبال المتعارضة داكنة؛ لا يلزم ترتيب محدد.';document.querySelector('#leader').src=assetBase+'assets/nuha.webp';const board=document.querySelector('#board');board.className='rope-board';const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 400 520');board.append(svg);const lines=L.edges.map(()=>{const l=document.createElementNS(ns,'line');svg.append(l);return l});let snap,drag=null;const nodes=L.start.map((_,i)=>{let b=document.createElement('button');b.className='ring';b.dataset.node=i;b.setAttribute('aria-label',`حلقة ${i+1}`);b.innerHTML=`<img src="${assetBase}assets/copper-ring.png" alt=""><span>${i+1}</span>`;board.append(b);b.addEventListener('pointerdown',e=>{if(snap.solved||drag)return;e.preventDefault();b.setPointerCapture(e.pointerId);drag={i,id:e.pointerId};board.dataset.dragging=String(i);draw(snap);},{signal});b.addEventListener('pointermove',e=>{if(drag?.id!==e.pointerId)return;const p=coord(e);draw(snap,p,drag.i)},{signal});b.addEventListener('pointerup',e=>{if(drag?.id!==e.pointerId)return;let p=coord(e),index=drag.i;drag=null;delete board.dataset.dragging;act({type:'move',index,x:p[0],y:p[1]});draw(snap)},{signal});b.addEventListener('pointercancel',()=>{drag=null;delete board.dataset.dragging;draw(snap)},{signal});return b});function coord(e){const r=board.getBoundingClientRect();return [Math.round((e.clientX-r.left)*400/r.width),Math.round((e.clientY-r.top)*520/r.height)]}function draw(s,p,i){const pts=s.points.map((x,j)=>j===i?p:x);lines.forEach((l,k)=>{let[a,b]=L.edges[k];for(const [key,val] of Object.entries({x1:pts[a][0],y1:pts[a][1],x2:pts[b][0],y2:pts[b][1]}))l.setAttribute(key,val);l.classList.toggle('conflict',s.edges.includes(k));l.classList.toggle('incident',!!drag&&L.edges[k].includes(drag.i));l.classList.toggle('dimmed',!!drag&&!L.edges[k].includes(drag.i))});nodes.forEach((b,k)=>{b.disabled=s.solved;b.classList.toggle('moving',drag?.i===k);b.style.left=pts[k][0]/4+'%';b.style.top=pts[k][1]/5.2+'%'})}return{render(s){snap=s;draw(s);document.querySelector('#extra').textContent=`التقاطعات: ${s.count}`},dispose(){drag=null}}}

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
