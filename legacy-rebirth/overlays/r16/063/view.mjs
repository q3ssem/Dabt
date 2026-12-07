
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(el,L,s,act){let j=L.start;const chain=s.path.map(i=>{const e=L.edges[i],end=e[0]===j?e[1]:e[0],start=j;j=end;return `<div class="joined" aria-label="العظمة ${i+1}: ${start} إلى ${end}"><span>${start}</span><img src="${assetBase}assets/bone_${i%4+1}.png"><span>${end}</span><small>${i+1}</small></div>`}).join('');el.innerHTML=`<div class="ends"><div><img src="${assetBase}assets/fossil_skull.png"><b>${L.start}</b></div><div><b>${L.end}</b><img src="${assetBase}assets/fossil_tail.png"></div></div><div class="assembly" aria-label="العظام المركبة">${chain||'<p>وصل العظام بين الرأس والذيل وفق رموز المفاصل.</p>'}</div><div class="joint-status">المفصل المفتوح: <b>${s.joint}</b> · العظام ${s.path.length} / ${L.edges.length}</div><div class="bones">${L.edges.map((e,i)=>`<button data-piece="${i}" ${s.path.includes(i)||s.path.length===L.edges.length?'disabled':''} aria-label="العظمة ${i+1}: ${e.join(' إلى ')}"><span>${e[0]}</span><img src="${assetBase}assets/bone_${i%4+1}.png"><span>${e[1]}</span><small>${i+1}</small></button>`).join('')}</div><button class="undo" data-undo ${!s.path.length?'disabled':''}>فك آخر عظمة</button>`;el.querySelectorAll('[data-piece]').forEach(b=>b.addEventListener('click',()=>act({type:'piece',i:+b.dataset.piece}),{signal}));el.querySelector('[data-undo]').addEventListener('click',()=>act({type:'undo'}),{signal})}
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs;
function draw(el,L,s,act){if(!refs){mount(el,L,{...s,path:[],joint:L.start},act);const assembly=el.querySelector('.assembly'),blank=assembly.firstElementChild;const slots=L.edges.map(()=>{const node=document.createElement('div'),a=document.createElement('span'),im=document.createElement('img'),b=document.createElement('span'),label=document.createElement('small');node.className='joined';node.append(a,im,b,label);assembly.append(node);return {node,a,im,b,label}});refs={blank,slots,status:el.querySelector('.joint-status'),pieces:[...el.querySelectorAll('[data-piece]')],undo:el.querySelector('[data-undo]')}}
 let j=L.start;refs.slots.forEach(({node,a,im,b,label},k)=>{const i=s.path[k],active=i!==undefined;prop(node.style,'display',active?'':'none');if(active){const edge=L.edges[i],end=edge[0]===j?edge[1]:edge[0];prop(a,'textContent',String(j));prop(b,'textContent',String(end));prop(label,'textContent',String(i+1));attr(node,'aria-label',`العظمة ${i+1}: ${j} إلى ${end}`);attr(im,'src',assetBase+'assets/bone_'+(i%4+1)+'.png');j=end}});prop(refs.blank.style,'display',s.path.length?'none':'');prop(refs.status.querySelector('b'),'textContent',String(s.joint));prop(refs.status.lastChild,'nodeValue',` · العظام ${s.path.length} / ${L.edges.length}`);refs.pieces.forEach((b,i)=>prop(b,'disabled',s.path.includes(i)||s.path.length===L.edges.length));prop(refs.undo,'disabled',!s.path.length)}
  const model=window.Engine;
  const board=document.getElementById('board');
  const feedback=document.getElementById('msg');
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      const won=model.won(raw);
      for(const animation of board.getAnimations({subtree:true}))animation.cancel();
      draw(board,level,state,send);
      const invalid=!won&&action.type!=='hint'&&(state.joint===level.end);
      const kind=won?'success':error||invalid?'error':action.type==='hint'?'hint':'interact';
      feedback.textContent=won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):invalid?'بقيت عظام غير موصولة؛ فك آخر عظمة.':'');
      feedback.dataset.kind=feedback.dataset.phase=kind;
    },
    dispose(){for(const animation of board.getAnimations({subtree:true}))animation.cancel();board.replaceChildren();}
  };

}
