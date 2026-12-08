
import level from './definition.mjs';

function makeChoices(doc,send,listen){const group=doc.createElement('div');group.className='expert-choices';group.setAttribute('role','group');group.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=doc.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;listen(b,'click',()=>send({type:'challenge',mode:id}));group.append(b)}return group}
function paintChoices(group,state){group.hidden=!!state.started||!!state.won;for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===(state.mode??'classic')))}

export function createView({window,document,scope,signal,send,assetBase}) {
function mount(root,l,s,act){let t=s.path.length-1,p=s.path.at(-1);root.innerHTML=`<div class="routeinfo">خطوات الرحلة: ${t} / ${l.budget}<br><small>المس مربعاً مجاوراً أو السفينة للانتظار. الأفاعي تتحرك بعد كل خطوة.</small></div><div class="sea">${Array.from({length:l.rows*l.cols},(_,n)=>{let img=n===p?'ship.png':n===l.goal?'harbor.png':l.rocks.includes(n)?'sea_rock.png':l.patrols[0][t%l.patrols[0].length]===n?'serpent_green.png':l.patrols[1][t%l.patrols[1].length]===n?'serpent_purple.png':null;return `<button data-cell="${n}" aria-label="صف ${Math.floor(n/l.cols)+1} عمود ${n%l.cols+1}" class="cell ${s.path.includes(n)?'visited':''}">${img?`<img src="${assetBase}assets/${img}" alt="">`:''}</button>`}).join('')}</div><div class="next">الخطوة التالية: الخضراء صف ${Math.floor(l.patrols[0][(t+1)%l.patrols[0].length]/7)+1}، عمود ${l.patrols[0][(t+1)%l.patrols[0].length]%7+1} · البنفسجية صف ${Math.floor(l.patrols[1][(t+1)%l.patrols[1].length]/7)+1}، عمود ${l.patrols[1][(t+1)%l.patrols[1].length]%7+1}</div><button data-undo>تراجع خطوة</button>`;root.querySelectorAll('[data-cell]').forEach(b=>b.addEventListener('click',()=>act({type:'move',cell:+b.dataset.cell}),{signal}));root.querySelector('[data-undo]').addEventListener('click',()=>act({type:'undo'}),{signal});}
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};let refs;
function draw(root,l,s,act){if(!refs){mount(root,l,s,act);refs={info:root.querySelector('.routeinfo').firstChild,next:root.querySelector('.next'),cells:[...root.querySelectorAll('[data-cell]')].map(b=>{let im=b.querySelector('img');if(!im){im=b.ownerDocument.createElement('img');im.alt='';b.append(im)}return {b,im}})}}const t=s.path.length-1,p=s.path.at(-1);prop(refs.info,'nodeValue',`خطوات الرحلة: ${t} / ${l.budget}`);refs.cells.forEach(({b,im},n)=>{let f=n===p?'ship.png':n===l.goal?'harbor.png':l.rocks.includes(n)?'sea_rock.png':l.patrols[0][t%l.patrols[0].length]===n?'serpent_green.png':l.patrols[1][t%l.patrols[1].length]===n?'serpent_purple.png':null;b.classList.toggle('visited',s.path.includes(n));if(f){const src=assetBase+'assets/'+f;if(im.getAttribute('src')!==src)im.src=src}prop(im.style,'display',f?'':'none')});const a=l.patrols[0][(t+1)%l.patrols[0].length],b=l.patrols[1][(t+1)%l.patrols[1].length];prop(refs.next,'textContent',`الخطوة التالية: الخضراء صف ${Math.floor(a/7)+1}، عمود ${a%7+1} · البنفسجية صف ${Math.floor(b/7)+1}، عمود ${b%7+1}`)}
  const model=window.Engine;
  const board=document.getElementById('board');
  const message=document.getElementById('msg');
  const choices=makeChoices(document,send,(...a)=>scope.listen(...a));board.before(choices);
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error){
      const state=model.snapshot(raw);
      const won=model.won(raw);
      paintChoices(choices,{...state,won});draw(board,state.mode==='expert'?{...level,...level.expert}:level,state,send);
      const kind=won?'success':error||state.status==='error'&&action.type!=='hint'?'error':action.type==='hint'?'hint':'interact';
      message.textContent=won?'أحسنت! نجحت في التحدي.':error||(kind==='hint'?model.hint(raw):kind==='error'?'راجع ترتيب المحاولة.':'');
      message.dataset.state=message.dataset.phase=kind;
    },
    dispose(){for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();choices.remove();}
  };
}
