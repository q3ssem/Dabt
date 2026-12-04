import {ports,destination} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, scope, signal, send, assetBase}) {
function setup(){document.querySelector('#guide').textContent='ورد • راقبي الممرات';document.querySelector('#instructions').textContent='المسي غرفة مجاورة للرحالة. يجب اتصال الممرين. الغرف ذات الحواف الذهبية تدور ربع دورة بعد كل خطوة ناجحة.'}function render(l,s,send){let play=document.querySelector('#play');play.replaceChildren();let board=document.createElement('div');board.className='board';board.style.gridTemplateColumns=`repeat(${l.n},1fr)`;for(let i=0;i<l.n*l.n;i++){let b=document.createElement('button');b.className='cell'+(l.rot[i]?' rotating':'')+(s.p===i?' current':'');b.dataset.cell=i;b.setAttribute('aria-label',`غرفة ${i+1}`);let m=ports(l,s,i),base=0,turns=0;for(let candidate of [3,5,7]){let x=candidate;for(let r=0;r<4;r++){if(x===m){base=candidate;turns=r}x=((x<<1)&15)|(x>>3)}}let tile=document.createElement('span');tile.className='room-art';tile.style.backgroundPosition=({3:'50% 0%',5:'0% 0%',7:'100% 0%'})[base];tile.style.transform=`rotate(${turns*90}deg)`;b.append(tile);b.disabled=s.p===l.goal;if(i===s.p){let a=document.createElement('img');a.className='traveler';a.src=assetBase+'assets/player.webp';a.alt='الرحالة';b.append(a)}if(i===l.goal){let d=document.createElement('span');d.className='label';d.textContent='خروج';b.append(d)}b.addEventListener('click',()=>{let d=[0,1,2,3].find(d=>destination(l,s.p,d)===i);send(d??-1)});board.append(b)}let counter=document.createElement('p');counter.className='counter';counter.textContent=`الحركات المتبقية: ${l.limit-s.t} · طور الغرف: ${s.t%4+1} من 4`;play.append(board,counter)}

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
