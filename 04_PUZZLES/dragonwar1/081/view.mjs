
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,l,s,act){root.innerHTML=`<div class="echo"><img src="${assetBase}assets/g5/pearl_clam_chamber.webp" alt="الصدفة"><div><b>صدى أ — بالترتيب، أعلى بـ١ أو ٢</b><div class="notes">${l.echoA.map(n=>`<span>${n??'؟'}</span>`).join('')}</div><b>صدى ب — معكوس، أدنى بـ١ أو ٢</b><div class="notes">${l.echoB.map(n=>`<span>${n??'؟'}</span>`).join('')}</div><small>مثال الصعود <bdi dir="ltr">٥ + ١ → ١</bdi> · ابدأ بالوتر ${l.anchor}</small></div></div><div class="harp" ${s.notes.length?'data-last="'+s.notes.at(-1)+'"':''}><img class="art" src="${assetBase}assets/seahorse_harp.png" alt="قيثارة"><div class="raster-strings" aria-hidden="true">${[1,2,3,4,5].map((n,i)=>`<img class="${s.notes.at(-1)===n?'active':''}" src="${assetBase}assets/g5/string_${n}.webp" alt="" style="left:${[33.68,42.49,51.81,60.62,69.95][i]}%;top:${[22.4,19.81,19.10,19.81,22.4][i]}%;height:${[62.03,64.62,65.33,64.62,62.03][i]}%;transform:rotate(${[4,1.7,0,-2.1,-3.9][i]}deg)">`).join('')}</div><div class="strings">${[1,2,3,4,5].map(n=>`<button class="string ${s.notes.at(-1)===n?'last-note':''}" data-note="${n}" aria-label="وتر ${n}"><span>${n}</span></button>`).join('')}</div></div><div class="notes played">${Array.from({length:l.size},(_,i)=>s.notes[i]??'ـ').join(' · ')}</div><button data-undo>تراجع عن نغمة</button>`;root.querySelectorAll('[data-note]').forEach(b=>b.addEventListener('click',()=>act({type:'pluck',note:+b.dataset.note}),{signal}));root.querySelector('[data-undo]').addEventListener('click',()=>act({type:'undo'}),{signal});}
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
  const stop=()=>{for(const a of board.getAnimations({subtree:true}))a.cancel()};
  const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const won=model.won(raw);
      stop();draw(board,level,state,send);
      if(action.type==='pluck'&&!error&&previousCount!==null&&state.notes.length===previousCount+1&&allowMotion()){
        refs.notes.querySelector('.sounded')?.animate([{scale:'1.18'},{scale:'1'}],{duration:320});
        const string=refs.images[action.note-1];if(string&&typeof string.animate==='function'){
          string.getAnimations().forEach(a=>a.cancel());
          string.animate([{translate:'0px 0px'},{translate:'3px 0px',offset:.13},{translate:'-2.1px 0px',offset:.32},{translate:'1.4px 0px',offset:.51},{translate:'-.7px 0px',offset:.72},{translate:'0px 0px'}],{duration:380-20*action.note,easing:'linear'});}
      }previousCount=state.notes.length;
      const kind=won?'success':error||state.status==='error'&&action.type!=='hint'?'error':action.type==='hint'?'hint':'interact';
      message.textContent=won?'أحسنت! نجحت في التحدي.':error||(kind==='hint'?model.hint(raw):kind==='error'?'راجع ترتيب المحاولة.':'');
      message.dataset.state=message.dataset.phase=kind;
    },
    dispose(){for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();}
  };
}
