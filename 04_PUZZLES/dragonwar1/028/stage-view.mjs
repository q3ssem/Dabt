import {helpers} from './helpers.mjs';import {audit} from './engine.js';
export function mountView(c){const {root,d,send,doc}=c,{el,on,svg,feedback}=helpers(c);const main=root.querySelector('main'),head=root.querySelector('header div'),tools=root.querySelector('footer');head.querySelector('p')?.remove();const n=d.size;const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);function sprite(k,sz){const e=el('span','sprite');let i=d.spriteIndices[k];e.style.cssText=`width:${sz}px;height:${sz}px;background-image:url("${c.asset('seals-runtime.webp')}");background-size:${sz*3}px ${sz*3}px;background-position:-${i%3*sz}px -${Math.floor(i/3)*sz}px`;return e}main.append(el('p','intro','صل كل ختم بتوأمه واملأ اللوحة دون تقاطع. اسحب أو المس الخانات المتجاورة.'));const board=el('div','flow-board scene'),grid=el('div','grid');grid.style.setProperty('--board-size',String(n));grid.style.gridTemplateColumns=`repeat(${n},minmax(0,1fr))`;grid.style.aspectRatio='1';const cells=[];for(let i=0;i<n*n;i++){const b=el('button','tile');b.type='button';b.style.height='auto';b.style.aspectRatio='1';b.style.minWidth='0';b.dataset.action='cell:'+i;const k=d.ends.findIndex(p=>p.includes(i));if(k>=0)b.append(sprite(k,n>=7?36:42));b.setAttribute('aria-label',`صف ${Math.floor(i/n)+1} عمود ${i%n+1}${k>=0?' ختم '+d.names[k]:''}`);grid.append(b);cells.push(b)}const lines=svg('svg',{viewBox:`0 0 ${n*100} ${n*100}`,preserveAspectRatio:'none'});const layers=[['route-shadow',33,.24],['route-core',24,1],['route-light',5,.32]];const paths=d.colors.map(color=>layers.map(([klass,width,opacity])=>svg('polyline',{class:klass,fill:'none',stroke:klass==='route-light'?'#fff4d4':color,'stroke-width':width,opacity,'stroke-linecap':'round','stroke-linejoin':'round'})));lines.append(...paths.flat());board.append(grid,lines);const legend=el('div','seal-legend');d.names.forEach((x,i)=>{const t=el('span');t.append(sprite(i,30),el('small','',x));legend.append(t)});const panel=el('div','row spread panel small'),connected=el('span'),covered=el('span');panel.append(connected,covered);panel.className='statusline';main.append(panel,board,legend,el('p','small','المس ختمًا لبدء مساره من جديد، أو موضعًا سابقًا للرجوع.'));let gesture=null;const find=e=>{const b=grid.getRootNode().elementFromPoint(e.clientX,e.clientY)?.closest('[data-action]');return b&&grid.contains(b)?Number(b.dataset.action.slice(5)):null};// A winning pointerdown can open a modal beneath the finger before the
// compatibility click. Cancel only this board's winning touch sequence.
let touchWon=false;
on(grid,'touchend',e=>{if(touchWon&&e.cancelable)e.preventDefault()},{passive:false});
on(grid,'pointerdown',e=>{let k=find(e);if(k===null||gesture)return;e.preventDefault();gesture={id:e.pointerId,last:k,x:e.clientX,y:e.clientY};grid.setPointerCapture(e.pointerId);send({type:'cell',args:[k]})});on(grid,'pointermove',e=>{
 if(gesture?.id!==e.pointerId)return;
 const k=find(e),prev=gesture.last;
 if(k!==null&&k!==prev){
   const step=prev===null?0:Math.floor(k/n)===Math.floor(prev/n)?Math.sign(k-prev):k%n===prev%n?Math.sign(k-prev)*n:0;
   const count=step?Math.abs((k-prev)/step):0,between=[];
   // Recover only a straight, continuous sweep through measured empty tiles.
   // Do not bridge outside the board, cross other routes/endpoints or infer a corner.
   for(let j=1;j<count;j++){
     const expected=prev+j*step, t=j/count;
     const seen=find({clientX:gesture.x+(e.clientX-gesture.x)*t,clientY:gesture.y+(e.clientY-gesture.y)*t});
     if(seen!==expected||cells[seen].classList.contains('occupied')||d.ends.some(pair=>pair.includes(seen))){between.length=0;break;}
     between.push(seen);
   }
   for(const tile of between)send({type:'cell',args:[tile]});
   send({type:'cell',args:[k]});
 }
 if(gesture){gesture.last=k;gesture.x=e.clientX;gesture.y=e.clientY;}
});function cancelGesture(){
 const id=gesture?.id;gesture=null;
 if(id!==undefined&&grid.hasPointerCapture(id))grid.releasePointerCapture(id);
}
function finish(e){if(gesture?.id===e.pointerId)cancelGesture()}
on(grid,'pointerup',finish);on(grid,'pointercancel',finish);on(grid,'lostpointercapture',finish);
// R02: end a held path when the gesture's viewport or document changes.
for(const event of ['blur','resize','pagehide'])on(doc.defaultView,event,cancelGesture);
on(doc,'visibilitychange',()=>{if(doc.hidden)cancelGesture()});
on(grid,'click',e=>{if(e.detail===0){const b=e.target.closest('[data-action]');if(b)send({type:'cell',args:[Number(b.dataset.action.slice(5))]})}});for(const t of ['hint','undo','reset','check'])on(root.querySelector('#'+t),'click',()=>send({type:t}));const msg=root.querySelector('#feedback');return {head,tools,undo:root.querySelector('#undo'),update(s,a,out,won){touchWon=won;main.dataset.won=String(won);const p=audit(s);cells.forEach((b,i)=>{const k=s.paths.findIndex(p=>p.includes(i));b.classList.toggle('occupied',k>=0);b.style.background=k>=0?d.colors[k]+'18':'';b.disabled=won});paths.forEach((layers,k)=>layers.forEach(p=>p.setAttribute('points',s.paths[k].map(i=>`${i%n*100+50},${Math.floor(i/n)*100+50}`).join(' '))));connected.textContent=`أزواج متصلة ${ar(p.connected)} / ${ar(d.ends.length)}`;covered.textContent=`الممرات ${ar(p.covered)} / ${ar(n*n)}`;root.querySelector('#check').disabled=won;feedback(msg,won,a,out,s.message)},dispose:cancelGesture}}
