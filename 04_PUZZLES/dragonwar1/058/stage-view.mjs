import {shape} from './engine.js';import {helpers} from './helpers.mjs';
export function mountView(c){const {root,d,send}=c,{el,img,on,button,feedback}=helpers(c);const main=root.querySelector('main'),header=el('header'),head=el('div');head.append(el('h1','',d.name),el('p','',d.rule));header.append(img(d.leader,'',d.leaderName),head);const board=el('div');board.id='board';board.style.gridTemplateColumns=`repeat(${d.n},1fr)`;const tray=el('div','tray');tray.style.gridTemplateColumns='repeat(4,1fr)';const msg=el('div');msg.id='status';msg.setAttribute('aria-live','polite');const tools=el('div','tools');let selected=0,state,drag=null,suppressClick=false;const action=command=>send({type:'source',command});const undo=button('تراجع',{type:'undo'}),rotate=button('تدوير',()=>({type:'source',command:{type:'rotate',i:selected}})),flip=button('قلب',()=>({type:'source',command:{type:'flip',i:selected}}));tools.append(button('تلميح',{type:'hint'}),undo,button('إعادة',{type:'reset'}),rotate,flip);const previewStyle=el('style');previewStyle.textContent='#board button[data-preview=valid]{box-shadow:inset 0 0 0 3px #34796a;background:#c2ddbc!important}#board button[data-preview=invalid]{box-shadow:inset 0 0 0 3px #ad5542;background:#efc6b4!important}.tray button{transition:outline-color .12s,opacity .12s}.tray button.chosen{outline-color:#34796a}@media(prefers-reduced-motion:reduce){.tray button{transition:none}}';const count=el('p','caption');main.append(previewStyle,header,board,tray,count,msg,tools);const cells=Array.from({length:d.n*d.n},(_,k)=>{const b=el('button',d.region.includes(k)?'region':'outside');b.type='button';b.dataset.cell=k;b.setAttribute('aria-label',`صف ${Math.floor(k/d.n)+1} عمود ${k%d.n+1}${d.region.includes(k)?'':'، موضع ارتكاز مساعد'}`);on(b,'click',()=>{const p=occupant(k);if(p){selected=p[0];action({type:'remove',i:selected})}else action({type:'place',i:selected,at:k})});board.append(b);return {b,image:null}});
function occupant(k){for(let i=0;i<state.poses.length;i++){const p=state.poses[i];if(p){const j=shape(d.pieces[i],p.t).findIndex(([x,y])=>p.at+y*d.n+x===k);if(j>=0)return [i,j]}}return null}const region=new Set(d.region);function clearPreview(){for(const {b} of cells)delete b.dataset.preview}function targetAt(e){const t=board.getRootNode().elementFromPoint(e.clientX,e.clientY)?.closest('[data-cell]');return t&&board.contains(t)?Number(t.dataset.cell):null}function preview(i,at){clearPreview();if(at===null||!state||state.won||state.poses[i])return;const x=at%d.n,y=Math.floor(at/d.n),xy=shape(d.pieces[i],state.turn[i]).map(([a,b])=>[x+a,y+b]);const legal=xy.every(([a,b])=>a>=0&&a<d.n&&b>=0&&b<d.n&&region.has(b*d.n+a)&&!occupant(b*d.n+a));for(const [a,b] of xy)if(a>=0&&a<d.n&&b>=0&&b<d.n)cells[b*d.n+a].b.dataset.preview=legal?'valid':'invalid'}const pieces=d.pieces.map((p,i)=>{const b=el('button');b.type='button';b.dataset.piece=i;b.setAttribute('aria-label',`قطعة ${i+1}`);const mini=el('div','piece');
 const tiles=p.map((_,index)=>{
  const tile=img(`ceramic_${i}_${index%3}.webp`,'','');
  mini.append(tile);
  return tile;
 });b.append(mini);tray.append(b);on(b,'click',()=>{if(suppressClick){suppressClick=false;return}selected=i;if(state.poses[i])action({type:'remove',i});else draw(state)});on(b,'pointerdown',e=>{suppressClick=false;if(state.poses[i]||state.won||drag)return;drag={i,id:e.pointerId,x:e.clientX,y:e.clientY,started:performance.now()};b.setPointerCapture(e.pointerId)});on(b,'pointermove',e=>{if(drag?.id===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=12)preview(i,targetAt(e))});on(b,'pointerup',e=>{const g=drag;if(!g||g.id!==e.pointerId)return;drag=null;clearPreview();if(b.hasPointerCapture(e.pointerId))b.releasePointerCapture(e.pointerId);if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<12){if(performance.now()-g.started>=420){suppressClick=true;selected=i;action({type:'rotate',i})}return}suppressClick=true;const at=targetAt(e);if(at!==null){selected=i;action({type:'place',i,at})}});on(b,'pointercancel',()=>{drag=null;clearPreview()});on(b,'lostpointercapture',()=>{drag=null;clearPreview()});return {b,mini,tiles}});
function setImage(im,src){const url=c.asset(src);if(im.src!==url)im.src=url}function draw(s){
 count.textContent=`القطع المثبتة: ${s.poses.filter(Boolean).length} / ${d.pieces.length}`;
 rotate.disabled=flip.disabled=s.won||!!s.poses[selected];
 cells.forEach((cell,k)=>{
  const p=occupant(k);
  if(p){
   const file=`ceramic_${p[0]}_${p[1]%3}.webp`;
   if(!cell.image){
    cell.image=img(file,'','');
    cell.b.append(cell.image);
   }else setImage(cell.image,file);
  }
  if(cell.image)cell.image.hidden=!p;
  cell.b.disabled=s.won;
 });
 pieces.forEach(({b,mini,tiles},i)=>{
  const xy=shape(d.pieces[i],s.turn[i]);
  const w=Math.max(...xy.map(([x])=>x))+1;
  const h=Math.max(...xy.map(([,y])=>y))+1;
  const scale=Math.min(20,48/Math.max(w,h));
  mini.style.gridTemplateColumns=`repeat(${w},minmax(0,1fr))`;
  mini.style.gridTemplateRows=`repeat(${h},minmax(0,1fr))`;
  mini.style.width=w*scale+'px';
  mini.style.height=h*scale+'px';
  xy.forEach(([x,y],index)=>{
   tiles[index].style.gridColumnStart=x+1;
   tiles[index].style.gridRowStart=y+1;
  });
  b.classList.toggle('chosen',selected===i);
  b.style.opacity=s.poses[i]?'.35':'';
  b.disabled=s.won;
 });
}
return {head,tools,undo,update(s,a,out,won){state=s;if(a.type==='reset'||a.type==='undo'||a.type==='redo'){selected=0;drag=null;clearPreview()}draw(s);feedback(msg,won,a,out)},dispose(){drag=null;clearPreview()}}}
