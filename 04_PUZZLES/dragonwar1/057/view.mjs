
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
const $=(tag,cls='',txt='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};const img=(src,alt='')=>{let e=$('img');e.src=assetBase+'assets/'+src;e.alt=alt;return e};function shell(main,L,api,signal){let h=$('header'),c=$('div'),title=$('h1','',L.name),rule=$('p','',L.rule);c.append(title,rule);h.append(img(L.leader,L.leaderName),c);let board=$('div');board.id='board';let tray=$('div','tray'),status=$('div');status.id='status';status.setAttribute('aria-live','polite');let tools=$('div','tools');function b(text,fn,id){let el=$('button','',text);el.id=id;el.addEventListener('click',fn,{signal});tools.append(el);return el}b('تلميح',api.hint,'hint');b('تراجع',api.undo,'undo');b('إعادة',api.reset,'reset');let mute=b('صوت',api.mute,'mute');main.append(h,board,tray,status,tools);return {board,tray,status,tools,b,feedback(s,n,k,m){status.textContent=n;status.className=k;mute.textContent=m?'صامت':'صوت'}}}function mount(main,L,api,signal){let u=shell(main,L,api,signal),sel=-1,shape=-1;u.board.style.gridTemplateColumns=`repeat(${L.n},1fr)`;u.tray.style.gridTemplateColumns='repeat(6,1fr)';function paint(s){u.board.replaceChildren();u.tray.replaceChildren();s.cells.forEach((x,i)=>{let el=$('button',(L.givens[i]>=0?'fixed ':'')+(sel===i?'chosen':''));el.dataset.cell=i;el.disabled=s.won;el.setAttribute('aria-label',`صف ${Math.floor(i/L.n)+1} عمود ${i%L.n+1}`);el.style.borderRight=(i%L.n===2?'3px solid #856746':'1px solid #b59c74');el.style.borderBottom=(Math.floor(i/L.n)%2===1?'3px solid #856746':'1px solid #b59c74');if(x>=0)el.append(img(L.symbols[x],L.labels[x]));el.onclick=()=>{if(L.givens[i]>=0){api.action({i,x:shape<0?0:shape});return}sel=i;if(shape>=0){let x=shape;shape=-1;api.action({i,x})}else paint(s)};u.board.append(el)});L.symbols.forEach((a,x)=>{let el=$('button',shape===x?'chosen':'');el.dataset.symbol=x;el.disabled=s.won;el.setAttribute('aria-label',L.labels[x]);el.append(img(a,L.labels[x]));el.onclick=()=>{if(sel>=0){let i=sel;sel=-1;shape=-1;api.action({i,x})}else{shape=x;paint(s)}};u.tray.append(el)})}u.b('مسح',()=>{if(sel>=0){let i=sel;sel=-1;api.action({i,x:-1})}},'erase');return {draw(s,n,k,m){paint(s);u.feedback(s,n,k,m)},reset(){sel=-1;shape=-1}}}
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
