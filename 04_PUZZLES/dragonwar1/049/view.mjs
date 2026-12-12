import {beam} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetBase}) {
function setup(){document.querySelector('#guide').textContent='رواء • مسار الضوء';document.querySelector('#instructions').textContent='المسي المرايا لتدويرها. يغيّر الزجاج لون الضوء؛ أضيئي كل البلورات بلونها المطابق.'}const colors=['#fdf1ba','#dc4d4d','#3b9bed','#49b37b'];const files=['','red','blue','green'];
const filters=['','g5/filter_triangle_ruby','g5/filter_circle_sapphire','g5/filter_diamond_emerald'];function mount(l,s,send){let play=document.querySelector('#play');play.replaceChildren();let b=document.createElement('div');b.className='board';b.style.gridTemplateColumns=`repeat(${l.n},1fr)`;let tr=beam(l,s);l.cell.forEach((a,i)=>{let c=document.createElement(a.t==='m'?'button':'div');c.className='cell'+(a.t==='w'?' wall':'');if(a.t==='m'){c.dataset.mirror=a.m;c.disabled=tr.lit.length===l.crys.length;}let file=a.t==='m'?'g5/mirror_octagonal_brass':a.t==='f'?filters[a.c]:a.t==='x'?'gem_'+files[a.c]:null;if(file){let img=document.createElement('img');img.src=`${assetBase}assets/${file}.webp`;img.alt=a.t==='m'?'مرآة':a.t==='x'?'بلورة':'مرشح';if(a.t==='m'){img.style.transform=`rotate(${s[a.m]?90:0}deg)`;c.setAttribute('aria-label',`مرآة ${a.m+1} ${s[a.m]?'\\':'/'}`);let label=document.createElement('span');label.className='label';label.textContent=s[a.m]?'\\':'/';c.append(label);scope.listen(c,'click',()=>send(a.m))}if(tr.lit.includes(i))img.classList.add('lit');c.append(img)}if(a.t==='x'||a.t==='f'){
 const tag=document.createElement('span');tag.className='spectrum-tag';tag.textContent=['','▲','●','◆'][a.c];
 c.dataset.optic=a.t;c.setAttribute('aria-label',(a.t==='x'?'بلورة ':'زجاج ')+['','أحمر','أزرق','أخضر'][a.c]);c.append(tag);
}
b.append(c)});let canvas=document.createElement('canvas');canvas.width=canvas.height=800;canvas.className='beam';let ctx=canvas.getContext('2d'),size=800/l.n;let prev=[0,(l.sy+.5)*size];for(let p of tr.path){let next=[(p.i%l.n+.5)*size,(Math.floor(p.i/l.n)+.5)*size];ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...next);ctx.strokeStyle=colors[p.col];ctx.lineWidth=5;ctx.shadowColor=colors[p.col];ctx.shadowBlur=7;ctx.stroke();prev=next}b.append(canvas);let cnt=document.createElement('p');cnt.className='counter';cnt.textContent=`البلورات المضيئة ${tr.lit.length} من ${l.crys.length}`;let src=document.createElement('img');src.src=assetBase+'assets/g5/light_emitter_sconce.webp';src.alt='مصدر الضوء';src.style.cssText='width:42px;height:42px;object-fit:contain;vertical-align:middle';cnt.replaceChildren(src,document.createTextNode(cnt.textContent));let key=document.createElement('div');key.className='optic-key';
key.innerHTML=`<img alt="" src="${assetBase}assets/g5/crystal_receiver_prism.webp"> طابِق الزجاج بالبلورة · ▲ أحمر · ● أزرق · ◆ أخضر`;
play.append(key,b,cnt)}

 const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs,lastPath;
 function render(l,s,send){if(!refs){mount(l,s,send);const b=document.querySelector('.board');refs={cells:[...b.children].slice(0,l.cell.length),canvas:b.querySelector('canvas'),counter:document.querySelector('.counter')};}const tr=beam(l,s),win=tr.lit.length===l.crys.length;refs.cells.forEach((c,i)=>{const a=l.cell[i],im=c.querySelector('img');if(a.t==='m'){const label=s[a.m]?'\\\\':'/';prop(im.style,'transform',`rotate(${s[a.m]?90:0}deg)`);attr(c,'aria-label',`مرآة ${a.m+1} ${label}`);prop(c.querySelector('.label'),'textContent',label);prop(c,'disabled',win)}if(im){
 const lit=tr.lit.includes(i);
 if(a.t==='x'&&im.classList.contains('lit')!==lit&&allowMotion())im.animate([{scale:1},{scale:1.32},{scale:1}],{duration:300});
 im.classList.toggle('lit',lit);
 if(a.t==='x')c.querySelector('.spectrum-tag').textContent=(lit?'✓':'')+['','▲','●','◆'][a.c];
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
  document.getElementById('hero').src=new URL('assets/'+level.portrait,assetBase).href;
  setup(level);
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
        (wrong?'راجع اختيارك مع القرائن.':action.type==='restore'?'ابدأ من عناصر اللعب.':'تابع الاستدلال.');
      feedback.dataset.state=feedback.dataset.phase=snapshot.won?'success':error||wrong&&!message?'error':message?'hint':'interact';
    },
    dispose(){for (const animation of play.getAnimations({subtree:true})) animation.cancel();play.replaceChildren();choices.remove();}
  };
}
