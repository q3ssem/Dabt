
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
const $=(tag,cls='',txt='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};const img=(src,alt='')=>{let e=$('img');e.src=assetBase+'assets/'+src;e.alt=alt;return e};function shell(main,L,api,signal){let h=$('header'),c=$('div'),title=$('h1','',L.name),rule=$('p','',L.rule);c.append(title,rule);h.append(img(L.leader,L.leaderName),c);let board=$('div');board.id='board';let tray=$('div','tray'),status=$('div');status.id='status';status.setAttribute('aria-live','polite');let tools=$('div','tools');function b(text,fn,id){let el=$('button','',text);el.id=id;el.addEventListener('click',fn,{signal});tools.append(el);return el}b('تلميح',api.hint,'hint');b('تراجع',api.undo,'undo');b('إعادة',api.reset,'reset');let mute=b('صوت',api.mute,'mute');main.append(h,board,tray,status,tools);return {board,tray,status,tools,b,feedback(s,n,k,m){status.textContent=n;status.className=k;mute.textContent=m?'صامت':'صوت'}}}function mount(main,L,api,signal){let u=shell(main,L,api,signal);main.querySelector('header p').textContent+=' كل حفرة تعرض بعدها عن الكنز؛ استخدم النتيجة لتضييق الاحتمالات.';u.board.style.gridTemplateColumns=`repeat(${L.n},1fr)`;u.board.style.background='url('+assetBase+'assets/treasure_island_watercolor.jpg) center/100% 100%';u.tray.className='shovels';let clues=$('p','caption',L.clues.map(c=>`علامة ${c.label}: ${c.distance} خطوات`).join('  •  '));main.insertBefore(clues,u.board);let prize=img('tdig_success_treasure.png','الكنز');prize.className='treasure';prize.hidden=true;main.append(prize);return {draw(s,n,k,m){u.board.replaceChildren();u.tray.replaceChildren();for(let i=0;i<L.n*L.n;i++){let e=$('button','dig');e.dataset.cell=i;e.classList.add(L.land.includes(i)?'land':'water');e.disabled=s.won;e.setAttribute('aria-label',`صف ${Math.floor(i/L.n)+1} عمود ${i%L.n+1}`);let clue=L.clues.find(c=>c.at===i),d=s.digs.find(d=>d.at===i);if(clue)e.append($('span','',clue.label));if(d){e.append(img(d.distance===0?'tdig_success_treasure.png':'dug_sand_pit.png'),$('span','',String(d.distance)))}if(!L.land.includes(i))e.style.background='#276a7150';e.onclick=()=>api.action({at:i});u.board.append(e)}for(let i=0;i<L.maxDigs;i++){let e=img('shovel_brass.png','مجرفة');if(i>=s.remaining)e.className='used';u.tray.append(e)}prize.hidden=true;u.feedback(s,n,k,m)},reset(){}}}
  const main=document.querySelector('main');
  const model=window.Engine;
  const view=mount(main,level,{
    action:command=>send({type:'source',command}),
    hint:()=>send({type:'hint'}),
    reset:()=>send({type:'reset'}),
    undo:()=>send({type:'undo'}),
    mute:()=>{}
  },signal);
  const feedback=document.getElementById('status');
  return {
    setState(raw,action,error) {
      if(action.type==='reset'||action.type==='undo')view.reset?.();
      const state=model.snapshot(raw);
      const won=model.won(raw);
      const kind=won?'success':error?'error':action.type==='hint'?'hint':'interact';
      view.draw(state,won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):action.engineMessage||''),kind,true);
      feedback.dataset.phase=kind;
    },
    dispose(){view.dispose?.();main.replaceChildren();}
  };

}
