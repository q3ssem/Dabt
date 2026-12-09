
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
const $=(tag,cls='',txt='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};const img=(src,alt='')=>{let e=$('img');e.src=assetBase+(src==='dug_sand_pit.png'?'../shared-assets/dug_sand_pit.png':'assets/'+src);e.alt=alt;return e};function shell(main,L,api,signal){let h=$('header'),c=$('div'),title=$('h1','',L.name),rule=$('p','',L.rule);c.append(title,rule);h.append(img(L.leader,L.leaderName),c);let board=$('div');board.id='board';let tray=$('div','tray'),status=$('div');status.id='status';status.setAttribute('aria-live','polite');let tools=$('div','tools');function b(text,fn,id){let el=$('button','',text);el.id=id;el.addEventListener('click',fn,{signal});tools.append(el);return el}b('تلميح',api.hint,'hint');b('تراجع',api.undo,'undo');b('إعادة',api.reset,'reset');let mute=b('صوت',api.mute,'mute');main.append(h,board,tray,status,tools);return {board,tray,status,tools,b,feedback(s,n,k,m){status.textContent=n;status.className=k;mute.textContent=m?'صامت':'صوت'}}}function mount(main,L,api,signal){let u=shell(main,L,api,signal);main.querySelector('header p').textContent+=' كل حفرة تعرض بعدها عن الكنز؛ استخدم النتيجة لتضييق الاحتمالات.';u.board.style.gridTemplateColumns=`repeat(${L.n},1fr)`;u.board.style.background='url('+assetBase+'assets/treasure_island_watercolor.jpg) center/100% 100%';u.tray.className='shovels';let clues=$('p','caption',L.clues.map(c=>`علامة ${c.label}: ${c.distance} خطوات`).join('  •  '));main.insertBefore(clues,u.board);let prize=img('tdig_success_treasure.png','الكنز');prize.className='treasure';prize.hidden=true;main.append(prize);const cells=[],shovels=[];for(let i=0;i<L.n*L.n;i++){const e=$('button','dig'),im=img('dug_sand_pit.png'),distance=$('span');e.dataset.cell=i;e.classList.add(L.land.includes(i)?'land':'water');e.setAttribute('aria-label',`صف ${Math.floor(i/L.n)+1} عمود ${i%L.n+1}`);const clue=L.clues.find(c=>c.at===i);if(clue)e.append($('span','',clue.label));e.append(im,distance);im.hidden=distance.hidden=true;if(!L.land.includes(i))e.style.background='#276a7150';e.addEventListener('click',()=>api.action({at:i}),{signal});u.board.append(e);cells.push({e,im,distance})}for(let i=0;i<L.maxDigs;i++){const im=img('shovel_brass.png','مجرفة');u.tray.append(im);shovels.push(im)}
return {draw(s,n,k,m){cells.forEach(({e,im,distance},i)=>{const d=s.digs.find(d=>d.at===i);e.disabled=s.won;im.style.display=distance.style.display=d?'':'none';im.hidden=distance.hidden=!d;if(d){const src=assetBase+(d.distance===0?'assets/tdig_success_treasure.png':'../shared-assets/dug_sand_pit.png');if(im.getAttribute('src')!==src)im.src=src;if(distance.textContent!==String(d.distance))distance.textContent=String(d.distance)}});shovels.forEach((im,i)=>im.classList.toggle('used',i>=s.remaining));prize.hidden=true;u.feedback(s,n,k,m)},reset(){}}}
  const main=document.querySelector('main'),model=window.Engine;
  let view,mode,controller,choices,feedback;
  signal.addEventListener('abort',()=>controller?.abort(),{once:true});
  function build(nextMode){
   controller?.abort();main.replaceChildren();controller=new AbortController();mode=nextMode;
   const activeSignal=controller.signal;
   choices=$('div','expert-choices');choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');
   for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){
    const b=$('button','',label);b.type='button';b.dataset.challenge=id;b.setAttribute('aria-pressed',String(mode===id));b.addEventListener('click',()=>send({type:'challenge',mode:id}),{signal:activeSignal});choices.append(b);
   }
   main.append(choices);
   view=mount(main,mode==='expert'?{...level,...level.expert}:level,{action:command=>send({type:'source',command}),hint:()=>send({type:'hint'}),reset:()=>send({type:'reset'}),undo:()=>send({type:'undo'}),mute:()=>{}},activeSignal);
   feedback=document.getElementById('status');
  }
  return {
   setState(raw,action,error){
    const s=model.snapshot(raw);if(!view||mode!==s.mode)build(s.mode);
    if(action.type==='reset'||action.type==='undo')view.reset?.();
    const won=model.won(raw);choices.hidden=s.started||won;
    const kind=won?'success':error?'error':action.type==='hint'?'hint':'interact';
    view.draw(s,won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):s.remaining===0?'نفدت المحاولات؛ تراجع أو أعد البدء.':''),kind,true);
    feedback.dataset.phase=kind;
   },
   dispose(){controller?.abort();main.replaceChildren();view=undefined;}
  };
}
