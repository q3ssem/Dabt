import {beam} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetBase}) {
function setup(){document.querySelector('#guide').textContent='رواء • مسار الضوء';document.querySelector('#instructions').textContent='المسي المرايا لتدويرها. يغيّر الزجاج لون الضوء؛ أضيئي كل البلورات بلونها المطابق.'}const colors=['#fdf1ba','#dc4d4d','#3b9bed','#49b37b'];const files=['','red','blue','green'];function render(l,s,send){let play=document.querySelector('#play');play.replaceChildren();let b=document.createElement('div');b.className='board';b.style.gridTemplateColumns=`repeat(${l.n},1fr)`;let tr=beam(l,s);l.cell.forEach((a,i)=>{let c=document.createElement(a.t==='m'?'button':'div');c.className='cell'+(a.t==='w'?' wall':'');if(a.t==='m'){c.dataset.mirror=a.m;c.disabled=tr.lit.length===l.crys.length;}let file=a.t==='m'?'mirror':a.t==='f'?files[a.c]:a.t==='x'?'gem_'+files[a.c]:null;if(file){let img=document.createElement('img');img.src=`${assetBase}assets/${file}.webp`;img.alt=a.t==='m'?'مرآة':a.t==='x'?'بلورة':'مرشح';if(a.t==='m'){img.style.transform=`rotate(${s[a.m]?90:0}deg)`;c.setAttribute('aria-label',`مرآة ${a.m+1} ${s[a.m]?'\\':'/'}`);let label=document.createElement('span');label.className='label';label.textContent=s[a.m]?'\\':'/';c.append(label);c.addEventListener('click',()=>send(a.m))}if(tr.lit.includes(i))img.classList.add('lit');c.append(img)}b.append(c)});let canvas=document.createElement('canvas');canvas.width=canvas.height=800;canvas.className='beam';let ctx=canvas.getContext('2d'),size=800/l.n;let prev=[0,(l.sy+.5)*size];for(let p of tr.path){let next=[(p.i%l.n+.5)*size,(Math.floor(p.i/l.n)+.5)*size];ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(...next);ctx.strokeStyle=colors[p.col];ctx.lineWidth=5;ctx.shadowColor=colors[p.col];ctx.shadowBlur=7;ctx.stroke();prev=next}b.append(canvas);let cnt=document.createElement('p');cnt.className='counter';cnt.textContent=`البلورات المضيئة ${tr.lit.length} من ${l.crys.length}`;let src=document.createElement('img');src.src=assetBase+'assets/emitter.webp';src.alt='مصدر الضوء';src.style.cssText='width:42px;height:42px;object-fit:contain;vertical-align:middle';cnt.prepend(src);play.append(b,cnt)}

  const model=window.Engine;
  const play=document.getElementById('play');
  const feedback=document.getElementById('feedback');
  document.getElementById('title').textContent=level.title;
  document.getElementById('hero').src=new URL('assets/'+level.portrait,assetBase).href;
  setup(level);
  for (const type of ['hint','reset']) scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw, action, error) {
      const snapshot=model.snapshot(raw);
      for (const animation of play.getAnimations({subtree:true})) animation.cancel();
      render(level,snapshot.value,command=>send({type:'source',command}),signal);
      const message=action.type==='hint'?model.hint(raw):'';
      const wrong=level.number===47&&snapshot.value.every(x=>x>0)||
        level.number===49&&!snapshot.won&&beam(level,snapshot.value).lit.length===0;
      feedback.textContent=snapshot.won?'أحسنت! اجتزت التحدي.':error||message||
        (wrong?'راجع اختيارك مع القرائن.':action.type==='restore'?'ابدأ من عناصر اللعب.':'تابع الاستدلال.');
      feedback.dataset.state=feedback.dataset.phase=snapshot.won?'success':error||wrong&&!message?'error':message?'hint':'interact';
    },
    dispose(){for (const animation of play.getAnimations({subtree:true})) animation.cancel();play.replaceChildren();}
  };
}
