
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetURL}) {
function mount(root,l,s,act){root.innerHTML=`<div class="echo"><img src="${assetURL('assets/w02-r05/clam.webp')}" alt="الصدفة"><div><b>صدى أ · بالترتيب، أعلى بـ١ أو ٢</b><div class="notes">${l.echoA.map(n=>`<span>${n??'؟'}</span>`).join('')}</div><b>صدى ب · معكوس، أدنى بـ١ أو ٢</b><div class="notes">${l.echoB.map(n=>`<span>${n??'؟'}</span>`).join('')}</div><small>مثال الصعود <bdi dir="ltr">٥ + ١ → ١</bdi> · ابدأ بالوتر ${l.anchor}</small></div></div><div class="harp" ${s.notes.length?'data-last="'+s.notes.at(-1)+'"':''}><img class="art" src="${assetURL('assets/w02-r05/frame.webp')}" alt="قيثارة"><div class="raster-strings" aria-hidden="true">${[1,2,3,4,5].map((n,i)=>`<img class="${s.notes.at(-1)===n?'active':''}" src="${assetURL('assets/w02-r05/string_'+n+'.webp')}" alt="" style="left:calc(52% + ${n-3} * var(--pitch) - 7.38px)">`).join('')}</div><div class="strings">${[1,2,3,4,5].map(n=>`<button class="string ${s.notes.at(-1)===n?'last-note':''}" data-note="${n}" aria-label="وتر ${n}"><span>${n}</span></button>`).join('')}</div></div><div class="notes played">${Array.from({length:l.size},(_,i)=>s.notes[i]??'ـ').join(' · ')}</div><button data-undo aria-label="تراجع عن نغمة">تراجع</button>`;root.querySelectorAll('[data-note]').forEach(b=>b.addEventListener('click',()=>act({type:'pluck',note:+b.dataset.note}),{signal}));root.querySelector('[data-undo]').addEventListener('click',()=>act({type:'undo'}),{signal});}
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};let refs;
function draw(root,l,s,act){if(!refs){mount(root,l,s,act);refs={harp:root.querySelector('.harp'),images:[...root.querySelectorAll('.raster-strings img')],buttons:[...root.querySelectorAll('[data-note]')],notes:root.querySelector('.played')}}const last=s.notes.at(-1);if(last===undefined)refs.harp.removeAttribute('data-last');else if(refs.harp.dataset.last!==String(last))refs.harp.dataset.last=String(last);refs.images.forEach((e,i)=>e.classList.toggle('active',last===i+1));refs.buttons.forEach((e,i)=>e.classList.toggle('last-note',last===i+1));const cursor=s.notes.length;
 root.querySelectorAll('.echo .notes').forEach((line,row)=>{
  [...line.children].forEach((el,i)=>el.classList.toggle('reading',i===(row?l.size-1-cursor:cursor)));
 });
 refs.notes.innerHTML=Array.from({length:l.size},(_,i)=>`<span class="${i===cursor-1?'sounded':i===cursor?'reading':''}">${s.notes[i]??'ـ'}</span>`).join('');
 refs.notes.setAttribute('aria-label','لحنك '+s.notes.join('، '));
} 
  const model=window.Engine;
  const board=document.getElementById('board');
  const message=document.getElementById('msg');
  const doc=board.ownerDocument;let previousCount=null;
  let pulseCleanup=null;
  const stop=()=>{
    pulseCleanup?.();pulseCleanup=null;
    for(const a of board.getAnimations({subtree:true}))a.cancel();
  };
  // W02 R05: fixed ends on the original raster, 105 ms, no note audio.
  const pulse=(original)=>{
    if(!original||typeof original.animate!=='function')return;
    const strips=Array.from({length:13},(_,i)=>{
      const strip=original.cloneNode();strip.classList.add('pluck-strip');
      // Equal strips align to the rendered string length at every host size.
      strip.style.clipPath=`inset(${i/13*100}% -4px ${(12-i)/13*100}% -4px)`;
      return strip;
    });
    original.after(...strips);original.style.visibility='hidden';
    const animations=strips.map((strip,i)=>{
      const amp=i===0||i===12?0:2*Math.sin(Math.PI*i/12);
      return strip.animate([{translate:'0px 0px'},{translate:`${amp}px 0px`,offset:.19},
        {translate:`${-.65*amp}px 0px`,offset:.43},{translate:`${.35*amp}px 0px`,offset:.67},
        {translate:'0px 0px'}],{duration:105,easing:'linear'});
    });
    const clear=()=>{strips.forEach(node=>node.remove());original.style.removeProperty('visibility')};
    pulseCleanup=clear;
    animations[6].onfinish=()=>{if(pulseCleanup===clear){clear();pulseCleanup=null}};
  };
  const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});
  for(const type of ['blur','pagehide'])scope.listen(doc.defaultView,type,stop);
  scope.listen(doc,'pointercancel',stop);
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const won=model.won(raw);
      stop();draw(board,level,state,send);
      if(action.type==='pluck'&&!error&&previousCount!==null&&state.notes.length===previousCount+1&&allowMotion()){
        pulse(refs.images[action.note-1]);
      }previousCount=state.notes.length;
      const kind=won?'success':error||state.status==='error'&&action.type!=='hint'?'error':action.type==='hint'?'hint':'interact';
      message.textContent=won?'أحسنت! نجحت في التحدي.':error||(kind==='hint'?model.hint(raw):kind==='error'?'راجع ترتيب المحاولة.':'');
      message.dataset.state=message.dataset.phase=kind;
    },
    dispose(){stop();board.replaceChildren();}
  };
}
