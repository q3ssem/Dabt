
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
const $=(tag,cls='',txt='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};const img=(src,alt='')=>{let e=$('img');e.src=assetBase+'assets/'+src;e.alt=alt;return e};function shell(main,L,api,signal){let h=$('header'),c=$('div'),title=$('h1','',L.name),rule=$('p','',L.rule);c.append(title,rule);h.append(img(L.leader,L.leaderName),c);let board=$('div');board.id='board';let tray=$('div','tray'),status=$('div');status.id='status';status.setAttribute('aria-live','polite');let tools=$('div','tools');function b(text,fn,id){let el=$('button','',text);el.id=id;el.addEventListener('click',fn,{signal});tools.append(el);return el}b('تلميح',api.hint,'hint');b('تراجع',api.undo,'undo');b('إعادة',api.reset,'reset');let mute=b('صوت',api.mute,'mute');main.append(h,board,tray,status,tools);return {board,tray,status,tools,b,feedback(s,n,k,m){status.textContent=n;status.className=k;mute.textContent=m?'صامت':'صوت'}}}function mount(main,L,api,signal){let u=shell(main,L,api,signal),sel=-1,shape=-1;u.board.style.gridTemplateColumns=`repeat(${L.n},1fr)`;u.tray.style.gridTemplateColumns='repeat(6,1fr)';let state;const cells=[],symbols=[];
const prop=(el,k,v)=>{if(el[k]!==v)el[k]=v};
for(let i=0;i<L.n*L.n;i++){
 const el=$('button',L.givens[i]>=0?'fixed':''),im=img(L.symbols[0],L.labels[0]);el.dataset.cell=i;el.setAttribute('aria-label',`صف ${Math.floor(i/L.n)+1} عمود ${i%L.n+1}`);el.style.borderRight=i%L.n===2?'3px solid #856746':'1px solid #b59c74';el.style.borderBottom=Math.floor(i/L.n)%2===1?'3px solid #856746':'1px solid #b59c74';im.style.display='none';el.append(im);u.board.append(el);cells.push({el,im});
 el.addEventListener('click',()=>{if(!state||state.won)return;if(L.givens[i]>=0){api.action({i,x:shape<0?0:shape});return}sel=i;if(shape>=0){const x=shape;shape=-1;api.action({i,x})}else paint(state)},{signal});
}
L.symbols.forEach((a,x)=>{const el=$('button');el.dataset.symbol=x;el.setAttribute('aria-label',L.labels[x]);el.append(img(a,L.labels[x]));el.addEventListener('click',()=>{if(!state||state.won)return;if(sel>=0){const i=sel;sel=-1;shape=-1;api.action({i,x})}else{shape=x;paint(state)}},{signal});symbols.push(el);u.tray.append(el)});
function paint(s){state=s;cells.forEach(({el,im},i)=>{const x=s.cells[i];el.classList.toggle('chosen',sel===i);prop(el,'disabled',s.won);if(x>=0){const src=assetBase+'assets/'+L.symbols[x];if(im.getAttribute('src')!==src)im.setAttribute('src',src);prop(im,'alt',L.labels[x])}prop(im.style,'display',x>=0?'':'none')});symbols.forEach((el,x)=>{el.classList.toggle('chosen',shape===x);prop(el,'disabled',s.won)})}
u.b('مسح',()=>{if(sel>=0){let i=sel;sel=-1;api.action({i,x:-1})}},'erase');return {draw(s,n,k,m){paint(s);u.feedback(s,n,k,m)},reset(){sel=-1;shape=-1}}}
  const main=document.querySelector('main');
  const model=window.Engine;
  let view,mode,controller,choices,feedback;
  signal.addEventListener('abort',()=>controller?.abort(),{once:true});
  function build(nextMode){
   controller?.abort();main.replaceChildren();controller=new AbortController();mode=nextMode;
   const activeSignal=controller.signal;
   choices=$('div','expert-choices');choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');
   for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=$('button','',label);b.type='button';b.dataset.challenge=id;b.setAttribute('aria-pressed',String(mode===id));b.addEventListener('click',()=>send({type:'challenge',mode:id}),{signal:activeSignal});choices.append(b);}
   main.append(choices);
   view=mount(main,mode==='expert'?{...level,...level.expert}:level,{
    action:command=>send({type:'source',command}),hint:()=>send({type:'hint'}),reset:()=>send({type:'reset'}),undo:()=>send({type:'undo'}),mute:()=>{}
   },activeSignal);
   feedback=document.getElementById('status');
  }
  return {
   setState(raw,action,error){
    const state=model.snapshot(raw);
    if(!view||mode!==state.mode)build(state.mode);
    if(action.type==='reset'||action.type==='undo')view.reset?.();
    const won=model.won(raw);
    choices.hidden=state.started||won;
    const kind=won?'success':error?'error':action.type==='hint'?'hint':'interact';
    view.draw(state,won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):action.engineMessage||''),kind,true);
    feedback.dataset.phase=kind;
   },
   dispose(){controller?.abort();main.replaceChildren();view=undefined;}
  };
}
