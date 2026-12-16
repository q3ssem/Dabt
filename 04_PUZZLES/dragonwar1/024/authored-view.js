import {bind,button,ar} from './ui.js';
import {remaining,audit} from './engine.js';
import {renderStable} from '../runtime.mjs';
export function mount(main,send,signal){
  bind(main,send,signal);
  const doc=main.ownerDocument;
  const stop=()=>{
    for(const fx of main.getAnimations({subtree:true}))fx.cancel();
    main.querySelector('.flight')?.replaceChildren();
  };
  doc.addEventListener('visibilitychange',stop,{signal});
  doc.defaultView.addEventListener('pagehide',stop,{signal});
  signal.addEventListener('abort',stop,{once:true});
}
function wind(main,s,prev,axis,index){
  const doc=main.ownerDocument;
  if(doc.hidden||doc.documentElement.dataset.motion==='reduce'||doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const field=main.querySelector('.flight'),row=axis==='row',power=(row?s.rows:s.cols)[index];
  const duration=560-32*power, w=field.offsetWidth, h=field.offsetHeight;
  function track(name,x,y,frames,timing){
    const el=doc.createElement('span');el.className=name;el.style.left=x+'px';el.style.top=y+'px';
    if(name==='fly')el.append(doc.createElement('i'));
    field.append(el);
    const fx=el.animate(frames,{...timing,fill:'both'});
    fx.onfinish=fx.oncancel=()=>el.remove();
  }
  for(let j=0;j<4;++j){
    const frames=Array.from({length:13},(_,i)=>{
      const t=i/12,travel=((row?w:h)+24)*t,curve=(j-1.5)*6+7*Math.sin(t*Math.PI*2+j*.9)*Math.sin(t*Math.PI);
      return {transform:`translate(-50%,-50%) translate(${row?travel:curve}px,${row?curve:travel}px) rotate(${(row?0:90)+12*Math.sin(t*6+j)}deg) scale(${.78+.18*Math.sin(Math.PI*t)})`,opacity:Math.min(1,t*7,(1-t)*6),offset:t};
    });
    track('fly',row?-12:(index+.5)*w/6,row?(index+.5)*h/6:-12,frames,{duration,delay:j*35,easing:'linear'});
  }
  for(let j=0;j<6;++j){
    const i=row?index*6+j:j*6+index,delta=remaining(s,i)-remaining(prev,i);
    if(!delta)continue;
    for(let n=0;n<3;++n){
      const vx=(row?45:(n-1)*30)*(delta<0?1:-1),vy=(row?(n-1)*15:36)*(delta<0?1:-1)-45;
      const frames=Array.from({length:9},(_,k)=>{const t=k/8,sec=t*.32;return {transform:`translate(${vx*sec}px,${vy*sec+145*sec*sec}px)`,opacity:.7*(1-t),offset:t}});
      track('dust',(i%6+.5)*w/6,(Math.floor(i/6)+.5)*h/6,frames,{duration:320,delay:duration*(j+.5)/6});
    }
  }
}
export function render(main,s,prev,action){
  const d=s.definition,p=audit(s);
  function counter(axis,v,i){
    const fixed=axis==='row'&&i===d.fixedRow;
    const label=fixed?'ثابت':axis==='row'?'صف':'عمود';
    return button(axis+':'+i,`<small>${label}</small><span>${ar(v)}</span>`,'wind'+(fixed?' fixed':''),`aria-label="قوة ${label} ${ar(i+1)}: ${ar(v)}" ${s.won?'disabled':''}`);
  }
  renderStable(main,stage=>{
    stage.innerHTML=`<div class="heads north">${s.cols.map((v,i)=>counter('col',v,i)).join('')}</div>
    <div class="heads west">${s.rows.map((v,i)=>counter('row',v,i)).join('')}</div>
    <div class="dig-board">${d.types.map((type,i)=>{
      const left=remaining(s,i);
      return `<div class="digcell ${type} ${!left?(type==='gold'?'exposed':'damaged'):''}"><span class="mark" role="img" aria-label="${type==='gold'?'ذهب':'ريشة'}"></span><span class="sand" style="opacity:${Math.min(.7,left*.12)}"></span><b>${ar(d.depths[i])}←${ar(left)}</b></div>`;
    }).join('')}</div>
    <div class="flight" aria-hidden="true"></div>
    <div class="stats">ذهب ظاهر: ${ar(p.revealed)} من ${ar(p.gold)} · ريش مكشوف: ${ar(p.broken)}</div>`;
  });
  if(prev&&action&&['row','col'].includes(action.type)&&s.phase==='interact'){
    const i=action.args?.[0],axis=action.type+'s';
    if(Number.isInteger(i)&&s[axis][i]!==prev[axis][i])wind(main,s,prev,action.type,i);
  }
}
