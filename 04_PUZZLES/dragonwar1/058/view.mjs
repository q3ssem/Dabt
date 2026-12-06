import {shape} from './engine.js';
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
const $=(tag,cls='',txt='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};const img=(src,alt='')=>{let e=$('img');e.src=assetBase+'assets/'+src;e.alt=alt;return e};function shell(main,L,api,signal){let h=$('header'),c=$('div'),title=$('h1','',L.name),rule=$('p','',L.rule);c.append(title,rule);h.append(img(L.leader,L.leaderName),c);let board=$('div');board.id='board';let tray=$('div','tray'),status=$('div');status.id='status';status.setAttribute('aria-live','polite');let tools=$('div','tools');function b(text,fn,id){let el=$('button','',text);el.id=id;el.addEventListener('click',fn,{signal});tools.append(el);return el}b('تلميح',api.hint,'hint');b('تراجع',api.undo,'undo');b('إعادة',api.reset,'reset');let mute=b('صوت',api.mute,'mute');main.append(h,board,tray,status,tools);return {board,tray,status,tools,b,feedback(s,n,k,m){status.textContent=n;status.className=k;mute.textContent=m?'صامت':'صوت'}}}function mount(main,L,api,signal){let u=shell(main,L,api,signal),sel=0,drag=null;u.board.style.gridTemplateColumns=`repeat(${L.n},1fr)`;u.tray.style.gridTemplateColumns='repeat(4,1fr)';u.b('تدوير',()=>api.action({type:'rotate',i:sel}),'rotate');u.b('قلب',()=>api.action({type:'flip',i:sel}),'flip');const boardCells=[],tiles=[],trayButtons=[],miniatures=[];
let current=null,occ=new Map();
for(let k=0;k<L.n*L.n;k++){
 const e=$('button',L.region.includes(k)?'region':'outside');e.dataset.cell=k;
 e.setAttribute('aria-label','صف '+(Math.floor(k/L.n)+1)+' عمود '+(k%L.n+1)+(L.region.includes(k)?'':'، موضع ارتكاز مساعد'));
 e.onclick=()=>{if(occ.has(k)){sel=occ.get(k)[0];api.action({type:'remove',i:sel})}else api.action({type:'place',i:sel,at:k})};
 u.board.append(e);boardCells.push(e);
}
L.pieces.forEach((p,i)=>{
 const boardArt=[],miniArt=[],e=$('button'),mini=$('div','piece');
 e.dataset.piece=i;e.setAttribute('aria-label','قطعة '+(i+1));
 p.forEach((_,j)=>{
  const name='ceramic_'+i+'_'+j%3+'.webp',a=img(name),b=img(name);
  Object.assign(a.style,{position:'absolute',left:'5.5%',top:'5.5%',width:'89%',height:'89%',objectFit:'contain',pointerEvents:'none',zIndex:2});
  a.dataset.tilePiece=i;a.dataset.tileIndex=j;u.board.append(a);boardArt.push(a);
  mini.append(b);miniArt.push(b);
 });
 e.append(mini);u.tray.append(e);trayButtons.push(e);tiles.push(boardArt);miniatures.push({mini,art:miniArt});
 e.onclick=()=>{sel=i;if(current.poses[i])api.action({type:'remove',i});else paint(current)};
 e.onpointerdown=ev=>{if(current.poses[i])return;drag={i,x:ev.clientX,y:ev.clientY,started:performance.now()};e.setPointerCapture(ev.pointerId)};
 e.onpointerup=ev=>{if(!drag)return;const d=drag;drag=null;if(Math.hypot(ev.clientX-d.x,ev.clientY-d.y)<12){if(performance.now()-d.started>=420){sel=d.i;api.action({type:'rotate',i:sel})}return}const t=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-cell]');if(t){sel=d.i;api.action({type:'place',i:sel,at:Number(t.dataset.cell)})}};
 e.onpointercancel=()=>drag=null;
});
function paint(s){
 current=s;occ=new Map();
 s.poses.forEach((p,i)=>{if(p)shape(L.pieces[i],p.t).forEach(([x,y],j)=>occ.set(p.at+y*L.n+x,[i,j]))});
 boardCells.forEach(e=>e.disabled=s.won);
 s.poses.forEach((p,i)=>{
  const placed=p?shape(L.pieces[i],p.t):null;
  tiles[i].forEach((a,j)=>{a.style.display=p?'':'none';if(p){const [x,y]=placed[j],k=p.at+y*L.n+x;a.style.gridColumnStart=String(k%L.n+1);a.style.gridColumnEnd='span 1';a.style.gridRowStart=String(Math.floor(k/L.n)+1);a.style.gridRowEnd='span 1'}});
  const e=trayButtons[i],{mini,art}=miniatures[i],xy=shape(L.pieces[i],s.turn[i]),w=Math.max(...xy.map(x=>x[0]))+1,h=Math.max(...xy.map(x=>x[1]))+1;
  e.className=sel===i?'chosen':'';e.style.opacity=p?'.35':'';e.disabled=s.won;
  mini.style.gridTemplateColumns='repeat('+w+',1fr)';mini.style.gridTemplateRows='repeat('+h+',1fr)';mini.style.width=w*20+'px';mini.style.height=h*20+'px';
  art.forEach((a,j)=>{a.style.gridColumnStart=String(xy[j][0]+1);a.style.gridRowStart=String(xy[j][1]+1)});
 });
}return {draw(s,n,k,m){paint(s);u.feedback(s,n,k,m)},reset(){sel=0;drag=null},dispose(){drag=null}}}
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
