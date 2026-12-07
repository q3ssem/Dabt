
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(el,L,s,act){const ring=(name,r,diam)=>`<div class="ring ${name}" style="width:${diam}px;height:${diam}px;" data-ring="${r}"><div class="rotor" style="transform:rotate(${s.steps[r]*60}deg)"><img class="ringArt" src="${assetBase}assets/wheel_${name}_ring.png">${L[name].map((g,i)=>`<span class="glyph" style="left:${50+Math.sin(i*Math.PI/3)*38}%;top:${50-Math.cos(i*Math.PI/3)*38}%">${g}</span>`).join('')}</div></div>`;el.innerHTML=`<div class="dial"><img class="pointer" src="${assetBase}assets/pointer_copper.png">${ring('outer',0,340)}${ring('inner',1,190)}<img class="hub" src="${assetBase}assets/wheel_center_hub.png"></div><div class="clues"><p>١. النقش الخارجي الأعلى يقع بين المرساة والموجة.</p><p>٢. الشمس الداخلية تقابل المؤشر من الجهة السفلى.</p><p>٣. اقرأ النقوش باتجاه عقارب الساعة. مواضعها ثابتة على كل حلقة.</p></div><p class="sub">المس الحلقة لتدويرها خطوة. اسحبها في الاتجاه الذي تريده.</p>`;el.querySelectorAll('[data-ring]').forEach(r=>{let start=null;r.tabIndex=el.closest('main').dataset.solved==='true'?-1:0;r.setAttribute('aria-disabled',el.closest('main').dataset.solved);r.setAttribute('role','button');r.setAttribute('aria-label',r.dataset.ring==='0'?'الحلقة الخارجية':'الحلقة الداخلية');r.onpointerdown=e=>{e.stopPropagation();if(s.steps&&el.closest('main').dataset.solved==='true')return;start=[e.clientX,e.clientY];r.setPointerCapture(e.pointerId)};r.onpointercancel=()=>{start=null};r.onlostpointercapture=()=>{start=null};r.onpointerup=e=>{if(!start)return;e.stopPropagation();let box=r.getBoundingClientRect(),cx=box.x+box.width/2,cy=box.y+box.height/2;let a=Math.atan2(start[1]-cy,start[0]-cx),b=Math.atan2(e.clientY-cy,e.clientX-cx),diff=Math.atan2(Math.sin(b-a),Math.cos(b-a));start=null;act({type:'rotate',ring:+r.dataset.ring,delta:diff<-.15?-1:1})};r.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act({type:'rotate',ring:+r.dataset.ring,delta:1})}}})}
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};let refs;
function draw(el,L,s,act,won){if(!refs){mount(el,L,s,act);refs=[...el.querySelectorAll('[data-ring]')]}refs.forEach((r,i)=>{prop(r.querySelector('.rotor').style,'transform',`rotate(${s.steps[i]*60}deg)`);prop(r,'tabIndex',won?-1:0);if(r.getAttribute('aria-disabled')!==String(won))r.setAttribute('aria-disabled',String(won))})}
  const model=window.Engine;
  const board=document.getElementById('board');
  const feedback=document.getElementById('msg');
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      const won=model.won(raw);
      for(const animation of board.getAnimations({subtree:true}))animation.cancel();
      draw(board,level,state,send,won);
      const invalid=!won&&action.type!=='hint'&&(state.steps.every(value=>value!==0));
      const kind=won?'success':error||invalid?'error':action.type==='hint'?'hint':'interact';
      feedback.textContent=won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):invalid?'المحاذاة غير مكتملة؛ راجع علاقة النقوش بالمؤشر.':'');
      feedback.dataset.kind=feedback.dataset.phase=kind;
    },
    dispose(){for(const animation of board.getAnimations({subtree:true}))animation.cancel();board.replaceChildren();}
  };

}
