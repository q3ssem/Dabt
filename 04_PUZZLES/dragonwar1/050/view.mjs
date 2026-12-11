import {stars,matches} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetBase}) {
function setup(){document.querySelector('#guide').textContent='نهى • قارني النجوم';document.querySelector('#instructions').textContent='اسحبي على الخريطة لتحريك الشفافة خطوة واحدة. المسي قبضة الشفافة النحاسية لتدويرها ٩٠°. طابقي النجوم الذهبية والزرقاء جميعًا.'}let drag=null,current;const clearDrag=()=>{drag=null};function mount(l,s,send){let play=document.querySelector('#play');play.replaceChildren();let b=document.createElement('div');b.className='board starboard';b.id='chart';b.style.gridTemplateColumns=`repeat(${l.n},1fr)`;const gold=stars(l,s);let eq=(p,r,c)=>p.some(a=>a[0]===r&&a[1]===c);for(let r=-3;r<=3;r++)for(let c=-3;c<=3;c++){let d=document.createElement('div');d.className='cell';if(eq(l.target,r,c)){let im=document.createElement('img');im.src=assetBase+'assets/star_blue_glow.png';im.className='blue';im.alt='نجمة زرقاء';d.append(im)}b.append(d)}let layer=document.createElement('div');layer.className='gold-layer';layer.style.transform=`translate(${s[1]*100/l.n}%,${s[0]*100/l.n}%)`;let turn=document.createElement('div');turn.className='gold-rotation';turn.style.transform=`rotate(${s[2]*90}deg)`;for(let[r,c]of l.points){let im=document.createElement('img');im.src=assetBase+'assets/star_gold_glow.png';im.alt='نجمة ذهبية';im.style.left=((c+3+.5)*100/l.n)+'%';im.style.top=((r+3+.5)*100/l.n)+'%';turn.append(im)}layer.append(turn);b.append(layer);b.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||matches(l,current)===l.points.length||drag)return;e.preventDefault();drag=[e.clientX,e.clientY,e.pointerId];try{b.setPointerCapture(e.pointerId)}catch{clearDrag()}});b.addEventListener('pointercancel',e=>{if(drag?.[2]===e.pointerId)drag=null},{signal});b.addEventListener('lostpointercapture',e=>{if(drag?.[2]===e.pointerId)drag=null},{signal});b.addEventListener('pointerup',e=>{if(!drag||drag[2]!==e.pointerId)return;let x=e.clientX-drag[0],y=e.clientY-drag[1];drag=null;if(Math.max(Math.abs(x),Math.abs(y))<20)return;send(Math.abs(x)>Math.abs(y)?{dy:0,dx:Math.sign(x)}:{dy:Math.sign(y),dx:0})});b.tabIndex=0;b.setAttribute('aria-label','الخريطة الشفافة، استخدم الأسهم للتحريك');b.addEventListener('keydown',e=>{if(e.target!==b)return;const step={ArrowUp:{dy:-1,dx:0},ArrowDown:{dy:1,dx:0},ArrowLeft:{dy:0,dx:-1},ArrowRight:{dy:0,dx:1}}[e.key];if(step){e.preventDefault();send(step)}},{signal});let cnt=document.createElement('p');cnt.className='counter';cnt.textContent=`النجوم المتطابقة: ${matches(l,s)} من ${l.points.length}`;let rot=document.createElement('button');rot.id='rotate';rot.setAttribute('aria-label','تدوير الشفافة');rot.style.cssText='display:block;margin:12px auto;padding:0 20px';rot.addEventListener('click',()=>send({rotate:true}));rot.disabled=matches(l,s)===l.points.length;rot.className="rotation-grip";rot.innerHTML=`<img src="${assetBase}assets/g5/copper_corner_grip.webp" alt="">`;rot.style.cssText="";rot.addEventListener("pointerdown",e=>e.stopPropagation());b.append(rot);play.append(b,cnt)}

 const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs;
 function render(l,s,send){current=s;if(!refs){mount(l,s,send);refs={layer:document.querySelector('.gold-layer'),turn:document.querySelector('.gold-rotation'),cnt:document.querySelector('.counter'),rot:document.querySelector('#rotate')}}prop(refs.layer.style,'transform',`translate(${s[1]*100/l.n}%,${s[0]*100/l.n}%)`);prop(refs.turn.style,'transform',`rotate(${s[2]*90}deg)`);const count=matches(l,s);prop(refs.cnt,'textContent',`النجوم المتطابقة: ${count} من ${l.points.length}`);prop(refs.rot,'disabled',count===l.points.length)}
  const model=window.Engine;
  const play=document.getElementById('play');
  const feedback=document.getElementById('feedback');
  const doc=play.ownerDocument;let previous=null;
  const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden){clearDrag();for(const a of play.getAnimations({subtree:true}))a.cancel()}});
  scope.listen(doc.defaultView,'blur',clearDrag);
  const choices=document.createElement('div');choices.className='expert-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');
  for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=document.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;scope.listen(b,'click',()=>send({type:'challenge',mode:id}));choices.append(b)}
  play.before(choices);

  document.getElementById('title').textContent=level.title;
  document.getElementById('hero').src=new URL('assets/'+level.portrait,assetBase).href;
  setup(level);
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      drag=null;
      const snapshot=model.snapshot(raw);
      for (const animation of play.getAnimations({subtree:true})) animation.cancel();
      choices.hidden=snapshot.started||snapshot.won;
      for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===snapshot.mode));
      const active=snapshot.mode==='expert'?{...level,...level.expert}:level;
      render(active,snapshot.value,command=>send({type:'source',command}),signal);
      const v=snapshot.value;if(previous&&action.type==='source'&&!error&&allowMotion()){
        const dx=(previous[1]-v[1])*100/active.n,dy=(previous[0]-v[0])*100/active.n;
        if((dx||dy)&&typeof refs.layer.animate==='function')refs.layer.animate([{translate:`${dx}% ${dy}%`},{translate:'0% 0%'}],{duration:190,easing:'cubic-bezier(.25,.65,.3,1)'});
        if(previous[2]!==v[2]&&typeof refs.turn.animate==='function')refs.turn.animate([{rotate:'-90deg'},{rotate:'0deg'}],{duration:250,easing:'cubic-bezier(.25,.65,.3,1)'});
      }previous=v.slice();
      const message=action.type==='hint'?model.hint(raw):'';
      const wrong=false;
      feedback.textContent=snapshot.won?'أحسنت! اجتزت التحدي.':error||message||
        (wrong?'راجع اختيارك مع القرائن.':action.type==='restore'?'ابدأ من عناصر اللعب.':'تابع الاستدلال.');
      feedback.dataset.state=feedback.dataset.phase=snapshot.won?'success':error||wrong&&!message?'error':message?'hint':'interact';
    },
    dispose(){for (const animation of play.getAnimations({subtree:true})) animation.cancel();play.replaceChildren();choices.remove();}
  };
}
