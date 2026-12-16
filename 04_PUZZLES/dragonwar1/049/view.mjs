import {beam} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetURL}) {

const colors=['#fff4cf','#ef4e48','#4b87ff','#30c48b'],files=['','red','blue','green'];
const art=k=>assetURL('assets/w02-royal/'+k+'.webp');
const symbols=['','▲','●','◆'];
function mount(l,s,send){
 const b=document.createElement('div');b.className='board';
 b.style.setProperty('--n',l.n);
 const status=document.createElement('div');status.className='status';
 for(const i of l.crys){const c=l.cell[i].c;
  const g=document.createElement('div');g.className='status-gem';g.dataset.status=i;
  g.innerHTML=`<img src="${art('gem_'+files[c])}" alt=""><span>${symbols[c]}</span>`;
  status.append(g);
 }
 for(const [i,a] of l.cell.entries()){
  const c=document.createElement('div');c.className='cell'+(a.t==='w'?' wall':'');b.append(c);
  if(a.t==='m'){
   const hit=document.createElement('button');hit.dataset.mirror=a.m;
   const im=document.createElement('img');im.src=art('mirror');im.alt='';
   hit.append(im);c.append(hit);scope.listen(hit,'click',()=>send(a.m));
  }else if(a.t==='f'||a.t==='x'){
   c.dataset.optic=a.t;
   c.innerHTML=`<img alt="" src="${art((a.t==='f'?'':'gem_')+files[a.c])}"><span class="spectrum-tag">${symbols[a.c]}</span>`;
   c.setAttribute('aria-label',(a.t==='x'?'بلورة ':'زجاج ')+['','أحمر','أزرق','أخضر'][a.c]);
  }
 }
 const src=document.createElement('img');src.className='source';src.src=art('emitter');src.alt='مصدر الضوء';src.style.top=(l.sy+.5)*100/l.n+'%';b.append(src);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=800;canvas.className='beam';b.append(canvas);
 const legend=document.createElement('div');legend.className='legend';
 legend.innerHTML=`<img class="sample" alt="مرآة" src="${art('mirror')}"> ↻ <img alt="مرشح" src="${art('green')}"> → <img alt="بلورة" src="${art('gem')}">`;
 const count=document.createElement('p');count.className='counter';count.append(document.createTextNode(' '));
 play.append(status,b,legend,count);
}
 const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs,lastPath;
 function render(l,s,send){if(!refs){mount(l,s,send);const b=document.querySelector('.board');refs={cells:[...b.children].slice(0,l.cell.length),canvas:b.querySelector('canvas'),counter:document.querySelector('.counter')};}const tr=beam(l,s),win=tr.lit.length===l.crys.length;refs.cells.forEach((c,i)=>{const a=l.cell[i],im=c.querySelector('img');if(a.t==='m'){const label=s[a.m]?'\\\\':'/';prop(im.style,'transform',`rotate(${s[a.m]?135:45}deg)`);attr(c,'aria-label',`مرآة ${a.m+1} ${label}`);const button=c.querySelector('button');attr(button,'aria-label',c.getAttribute('aria-label'));attr(button,'aria-pressed',String(!!s[a.m]));prop(button,'disabled',win)}if(im){
 const lit=tr.lit.includes(i);
 if(a.t==='x'&&im.classList.contains('lit')!==lit&&allowMotion())im.animate([{scale:1},{scale:1.32},{scale:1}],{duration:300});
 im.classList.toggle('lit',lit);
 if(a.t==='x')document.querySelector('[data-status=\"'+i+'\"]').classList.toggle('lit',lit);if(a.t==='x')c.querySelector('.spectrum-tag').textContent=(lit?'✓':'')+['','▲','●','◆'][a.c];
 if(a.t==='f')c.classList.toggle('passing',tr.path.some(p=>p.i===i));
}});const key=JSON.stringify(tr.path);if(key!==lastPath){
 if(lastPath&&allowMotion()){
   refs.canvas.getAnimations().forEach(a=>a.cancel());
   refs.canvas.animate([{opacity:.62,filter:'brightness(1.55)'},{opacity:1,filter:'brightness(1)'}],{duration:215});
 }
 const ctx=refs.canvas.getContext('2d'),size=800/l.n;ctx.clearRect(0,0,800,800);let prev=[0,(l.sy+.5)*size];for(const p of tr.path){const next=[(p.i%l.n+.5)*size,(Math.floor(p.i/l.n)+.5)*size];ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...next);ctx.strokeStyle=colors[p.col];ctx.lineWidth=5;ctx.shadowColor=colors[p.col];ctx.shadowBlur=7;ctx.stroke();prev=next}lastPath=key}prop(refs.counter.lastChild,'nodeValue',`البلورات المضيئة ${tr.lit.length} من ${l.crys.length}`)}
  const model=window.Engine;
  const play=document.getElementById('play');
  const feedback=document.getElementById('feedback');
  const doc=play.ownerDocument;
  const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)for(const a of play.getAnimations({subtree:true}))a.cancel()});
  let previousValues=null;
  const choices=document.createElement('div');choices.className='expert-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');
  for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=document.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;scope.listen(b,'click',()=>send({type:'challenge',mode:id}));choices.append(b)}
  play.before(choices);

  document.getElementById('title').textContent=level.title;
  document.getElementById('hero').src=art('rawaa');
  
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      const snapshot=model.snapshot(raw);
      for (const animation of play.getAnimations({subtree:true})) animation.cancel();
      choices.hidden=snapshot.started||snapshot.won;
      for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===snapshot.mode));
      const active=snapshot.mode==='expert'?{...level,...level.expert}:level;
      render(active,snapshot.value,command=>send({type:'source',command}),signal);
      if(previousValues&&action.type==='source'&&allowMotion())refs.cells.forEach((cell,i)=>{const m=active.cell[i].m;if(m===undefined||previousValues[m]===snapshot.value[m])return;const im=cell.querySelector('img');if(typeof im.animate==='function')im.animate([{rotate:(previousValues[m]-snapshot.value[m])*90+'deg'},{rotate:'0deg'}],{duration:280,easing:'cubic-bezier(.28,.08,.22,1)'});});previousValues=snapshot.value.slice();
      const message=action.type==='hint'?model.hint(raw):'';
      const wrong=!snapshot.won&&beam(active,snapshot.value).lit.length===0;
      feedback.textContent=snapshot.won?'أحسنت! اجتزت التحدي.':error||message||
        (action.type==='restore'?'دوّر المرايا باللمس لإضاءة كل بلورة بلونها.':wrong?'راجع مسار الشعاع والمرشحات.':'تابع توجيه الضوء.');
      feedback.dataset.state=feedback.dataset.phase=snapshot.won?'success':error||wrong&&!message?'error':message?'hint':'interact';
    },
    dispose(){for (const animation of play.getAnimations({subtree:true})) animation.cancel();play.replaceChildren();choices.remove();}
  };
}

