
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
const ar=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
const img=(name,cls='')=>`<img draggable="false" alt="" class="${cls}" src="${assetBase}assets/${name}">`;
const btn=(type,i,body,cls='',label='')=>`<button type="button" data-action="${type}" data-i="${i}" class="${cls}" aria-label="${label||type+' '+ar(i+1)}">${body}</button>`;
const lines=(points,edges,scale,offset,stroke)=>`<svg class="lines" viewBox="0 0 ${scale*5+offset*2} ${scale*5+offset*2}" aria-hidden="true">${edges.map(e=>{let [a,b]=Array.isArray(e)?e:e.split('-').map(Number),p=points[a],q=points[b];return `<line x1="${p[0]*scale+offset}" y1="${p[1]*scale+offset}" x2="${q[0]*scale+offset}" y2="${q[1]*scale+offset}" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/>`}).join('')}</svg>`;
function mount(l,s,root){let board='';const toolFiles=['tool_clam.png','tool_compass.png','tool_spyglass.png'];
 if(l.kind==='shadow'){let grid='';for(let r=0;r<7;r++)for(let c=0;c<7;c++){let slot=-1;if(r===0&&c>0&&c<6)slot=c-1;if(c===6&&r>0&&r<6)slot=5+r-1;if(r===6&&c>0&&c<6)slot=10+c-1;if(c===0&&r>0&&r<6)slot=15+r-1;if(slot>=0)grid+=btn('slot',slot,s.lamps.includes(slot)?img('bronze_lantern.png'):'<span class="socket-mark">+</span>','lamp '+(s.lamps.includes(slot)?'active':''),'موضع المصباح '+ar(slot+1));else if(r>0&&r<6&&c>0&&c<6){let p=[r-1,c-1],k=p.join(','),stone=l.statues.some(q=>q.join(',')===k),target=l.target.some(q=>q.join(',')===k),shadow=s.shadows.includes(k);grid+=`<div class="cell ${target?'target':''} ${shadow?'shadow':''}">${stone?img('g5/blocking_monolith_boulder.webp'):target?'<span class="engraving">◇</span>':''}</div>`}else grid+='<div></div>'}board=`<div class="small-note">المصابيح ${ar(s.lamps.length)} / ٣ · ◇ نقش مطلوب</div><div class="shadow-grid" dir="ltr">${grid}</div>`;}
 else if(l.kind==='stars'){let p=l.reference;let tablet=`<svg viewBox="-0.4 -0.4 3.8 3.8" aria-label="نقش الكوكبة">${l.edges.map(([a,b])=>`<line x1="${p[a][0]}" y1="${p[a][1]}" x2="${p[b][0]}" y2="${p[b][1]}" stroke="#725329" stroke-width=".045"/>`).join('')}${p.map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".085" fill="#725329"/>`).join('')}</svg>`;board=`<div class="tablet">${tablet}<span>النقش المرجعي</span></div><div class="sky" dir="ltr">${lines(l.stars,s.edges,60,30,'#f7db85')}${l.stars.map(([x,y],i)=>`<div class="starpos" style="left:${(x*60+30)/360*100}%;top:${(y*60+30)/360*100}%">${btn('star',i,'<span>✦</span>','star '+(s.selected===i?'active':''),'نجمة '+ar(i+1))}</div>`).join('')}</div><div class="small-note">الوصلات ${ar(s.edges.length)} / ${ar(l.edges.length)}</div>`;}
 else{let xy=[[50,10],[83,31],[83,72],[50,91],[17,72],[17,31]];board=`<div class="throne" dir="ltr">${img('ocean_throne.png','throne-art')}${xy.map(([x,y],i)=>{let occupant=s.placement.indexOf(i);return `<div class="socketpos" style="left:${x}%;top:${y}%">${btn('socket',i,occupant>=0?img(toolFiles[occupant]):ar(i+1),'throne-slot','فتحة '+ar(i+1))}</div>`}).join('')}</div><div class="tray">${l.tools.map((name,i)=>btn('tool',i,img(toolFiles[i])+`<span>${name}</span>`,'tool '+(s.selected===i?'active':'')+(s.placement[i]!==null?' placed':''),name)).join('')}</div><div class="clues"><div class="small-note">المس النقش الذي تظنه كاذبًا</div>${l.clues.map((c,i)=>btn('clue',i,`<span>${ar(i+1)}.</span> ${c.text}`,'clue '+(s.false===i?'active':''),c.text)).join('')}</div>`}
 root.innerHTML=board;if(l.kind==='shadow'){let grid=root.querySelector('.shadow-grid');grid.style.position='relative';let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 7 7');svg.setAttribute('class','lamp-rays');for(let i of s.lamps){let[side,k]=l.slots[i],cells=Array.from({length:5},(_,j)=>side==='N'?[j,k]:side==='S'?[4-j,k]:side==='W'?[k,j]:[k,4-j]);let at=cells.findIndex(p=>l.statues.some(q=>q[0]===p[0]&&q[1]===p[1])),origin=side==='N'?[.5,k+1.5]:side==='S'?[6.5,k+1.5]:side==='W'?[k+1.5,.5]:[k+1.5,6.5],end=cells[at<0?4:at].map(v=>v+1.5),tail=cells[4].map(v=>v+1.5);for(let[a,b,shadow]of[[origin,end,false],...(at>=0?[[end,tail,true]]:[])]){let line=document.createElementNS(svg.namespaceURI,'line');for(let[k,v]of Object.entries({x1:a[1],y1:a[0],x2:b[1],y2:b[0],stroke:shadow?'#47534b':'#d29f3a','stroke-width':shadow?.09:.06,'stroke-dasharray':shadow?'.12 .08':'none'}))line.setAttribute(k,v);svg.append(line)}}grid.append(svg)}}
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};let refs;
function render(l,s,root){if(!refs){mount(l,{...s,lamps:[],shadows:[]},root);const grid=root.querySelector('.shadow-grid'),svg=grid.querySelector('.lamp-rays'),ns=svg.namespaceURI;
 const lamps=[...root.querySelectorAll('[data-action=slot]')].map(b=>{const i=Number(b.dataset.i),im=b.ownerDocument.createElement('img');im.src=assetBase+'assets/g5/lantern_brass_unlit.webp';im.alt='';im.draggable=false;b.append(im);return {b,i,im,mark:b.querySelector('.socket-mark')}});
 const cells=[...grid.querySelectorAll('.cell')];const rays=l.slots.map(([side,k])=>{const cells=Array.from({length:5},(_,j)=>side==='N'?[j,k]:side==='S'?[4-j,k]:side==='W'?[k,j]:[k,4-j]),at=cells.findIndex(p=>l.statues.some(q=>q[0]===p[0]&&q[1]===p[1])),origin=side==='N'?[.5,k+1.5]:side==='S'?[6.5,k+1.5]:side==='W'?[k+1.5,.5]:[k+1.5,6.5],end=cells[at<0?4:at].map(v=>v+1.5),tail=cells[4].map(v=>v+1.5),g=document.createElementNS(ns,'g');for(const [a,b,shadow] of [[origin,end,false],...(at>=0?[[end,tail,true]]:[])]){const line=document.createElementNS(ns,'line');for(const [key,val] of Object.entries({x1:a[1],y1:a[0],x2:b[1],y2:b[0],stroke:shadow?'#47534b':'#d29f3a','stroke-width':shadow?.09:.06,'stroke-dasharray':shadow?'.12 .08':'none'}))line.setAttribute(key,val);g.append(line)}svg.append(g);return g});
 refs={lamps,cells,rays,note:root.querySelector('.small-note')}}
 refs.lamps.forEach(({b,i,im,mark})=>{const active=s.lamps.includes(i);b.classList.toggle('active',active);attr(im,'src',assetBase+'assets/g5/'+(active?'lantern_brass_lit':'lantern_brass_unlit')+'.webp');prop(mark.style,'display',active?'none':'');prop(b,'disabled',s.won)});
 refs.cells.forEach((b,i)=>b.classList.toggle('shadow',s.shadows.includes(Math.floor(i/5)+','+(i%5))));refs.rays.forEach((g,i)=>prop(g.style,'display',s.lamps.includes(i)?'':'none'));prop(refs.note,'textContent','المصابيح '+ar(s.lamps.length)+' / ٣ · ◇ نقش مطلوب')
}
  const model=window.Engine;
  const board=document.getElementById('board');
  const surface=board.getRootNode();
  const message=document.getElementById('message');
  const portrait=document.getElementById('portrait');
  document.getElementById('title').textContent=level.title;
  document.getElementById('leader').textContent=level.leader||'';
  document.getElementById('desc').textContent=level.description;
  let state;
  let drag;
  let suppress=false;
  scope.listen(surface,'click',event=>{
    if(suppress){suppress=false;return;}
    const button=event.target.closest('button[data-action]');
    if(!button||button.disabled)return;
    const {action,i}=button.dataset;
    if(action==='sound')return;
    send(i===undefined?{type:action}:{type:action,i:Number(i)});
  });
  scope.listen(board,'pointerdown',event=>{
    suppress=false;
    const button=event.target.closest('[data-action="tool"],[data-action="star"],[data-action="slot"]');
    if(button)drag={type:button.dataset.action,i:Number(button.dataset.i),id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  scope.listen(surface,'pointercancel',()=>{drag=null;suppress=false;});
  scope.listen(surface,'pointerup',event=>{
    const start=drag;
    drag=null;
    if(!start||start.id!==event.pointerId||Math.hypot(event.clientX-start.x,event.clientY-start.y)<15)return;
    const button=surface.elementFromPoint(event.clientX,event.clientY)?.closest('button[data-action]');
    if(!button)return;
    const type=button.dataset.action,i=Number(button.dataset.i);
    if(start.i===i&&start.type===type)return;
    if(!(start.type==='tool'&&type==='socket'||start.type==='star'&&type==='star'||start.type==='slot'&&type==='slot'))return;
    suppress=true;
    scope.frame(()=>{suppress=false;});
    if(start.type==='slot'){
      if(!state.lamps.includes(start.i)||state.lamps.includes(i))return;
      send({type:'slot',i:start.i});
    }else if(state.selected!==start.i)send({type:start.type,i:start.i});
    send({type,i});
  });
  return {
    setState(raw,action,error){
      const prior=state?.shadows;
      if(action.type==='reset'){drag=null;suppress=false;}state=model.snapshot(raw);
      render(level,state,board);
      const doc=board.ownerDocument;
      if(prior&&action.type==='slot'&&!error&&!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&!doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches){
        refs.cells.forEach((cell,i)=>{
          const was=prior.includes(Math.floor(i/5)+','+(i%5));
          if(was===cell.classList.contains('shadow'))return;
          cell.getAnimations().forEach(a=>a.cancel());
          cell.animate([{filter:was?'brightness(.65)':'brightness(1.4)'},{filter:'brightness(1)'}],{duration:280});
        });
      }
      if(action.type==='slot'&&state.lamps.includes(action.i)&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce'){
        for(const [i,part] of [...refs.rays[action.i].children].entries()){
          part.animate([{opacity:0},{opacity:1}],{duration:170,delay:i*145,fill:'backwards'});
        }
      }
      if(state.won)for(const b of board.querySelectorAll('button'))b.disabled=true;
      const kind=state.won?'success':error||action.type==='check'?'error':action.type==='hint'?'hint':'interact';
      message.dataset.state=message.dataset.phase=kind;
      const pose=kind==='success'?'success':kind==='hint'?'thinking':'welcome';
      attr(portrait,'src',assetBase+'assets/'+level.char+'_'+pose+'.png');
      message.textContent=state.won?'أضاء الختم وانفتح الطريق!':error||
        (kind==='hint'?model.hint(raw):kind==='error'?state.checkMessage:action.type==='reset'?'ابدأ من جديد.':'تابع؛ راقب أثر اختيارك.');
    },
    dispose(){drag=null;for(const effect of board.getAnimations({subtree:true}))effect.cancel();board.replaceChildren();}
  };
}
