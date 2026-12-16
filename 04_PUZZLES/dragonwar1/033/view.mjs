import {shape,cells,step} from './engine.js';
import level from './definition.mjs';

export function createView({window, document, send, assetBase, scope}) {
const el=(tag,cls='',text='')=>{let e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e};
function img(src,cls='',alt=''){let e=el('img',cls);e.src=assetBase+'assets/'+src;e.alt=alt;e.draggable=false;return e}
function btn(label,id,action,ctx,cls=''){let e=el('button',cls,label);e.type='button';e.dataset.test=id;e.addEventListener('click',()=>ctx.dispatch(action));return e}
function section(root,cls){let e=el('section',cls);root.append(e);return e}
function header(root,L,c,rule){let h=section(root,'head');let info=el('div','intro');info.append(el('div','eyebrow','مختبر العقل · المستوى العميق'),el('h1','',L.title),el('p','rule',rule));h.append(info,img(L.leader+'_full.png','hero','الشخصية القائدة'));let tools=section(root,'tools');tools.append(btn('تلميح','hint',{type:'hint'},c),btn('إعادة','reset',{type:'reset'},c),btn(c.muted?'الصوت مغلق':'الصوت يعمل','mute',{type:'mute'},c));}
function footer(root,c){let e=section(root,'feedback');e.setAttribute('role','status');e.dataset.test='feedback';e.textContent=c.solved?'نجحت!':c.error||c.notice||' ';e.classList.toggle('success',c.solved);e.classList.toggle('error',!!c.error);}
const k=p=>p.join(',');
function paintTile(node, piece, pieceIndex, cellIndex, rotation=0) {
  if (pieceIndex !== 0) {
    const column = {ochre: 0, cobalt: 1, crimson: 2}[piece.color];
    node.style.backgroundImage = `url(${assetBase}assets/ceramic-astra2.png)`;
    node.style.backgroundSize = '300% 200%';
    node.style.backgroundPosition = `${column * 50}% ${cellIndex === 0 ? 0 : 100}%`;
    node.style.rotate = '';
    return;
  }
  const bounds = [[3, 2], [2, 3], [3, 2], [2, 3]];
  let [x, y] = shape(piece, rotation)[cellIndex];
  for (let turn = rotation; turn > 0; turn--) {
    [x, y] = [y, bounds[turn - 1][1] - 1 - x];
  }
  node.style.backgroundImage = `url(${assetBase}assets/g5/relic_piece_T.webp)`;
  node.style.backgroundSize = '300% 200%';
  node.style.backgroundPosition = `${x * 50}% ${y * 100}%`;
  node.style.rotate = `${rotation * 90}deg`;
}
// W03 P53 approved square-cell atlas preview; preserve canonical rotated bounds.
function fitTray(node,cells) {
  const w=1+Math.max(...cells.map(c=>c[0])),h=1+Math.max(...cells.map(c=>c[1]));
  const unit=Math.min(68/w,62/h);
  node.style.width=(unit*w)+'px';node.style.height=(unit*h)+'px';
}
function preview(piece, rotation, index) {
  const cells = shape(piece, rotation);
  const preview = el('div', 'piecepreview');
  preview.style.gridTemplateColumns = `repeat(${1 + Math.max(...cells.map(cell => cell[0]))},1fr)`;
  preview.style.gridTemplateRows = `repeat(${1 + Math.max(...cells.map(cell => cell[1]))},1fr)`;
  cells.forEach(([x, y], cellIndex) => {
    const tile = el('span', 'tile ceramic');
    paintTile(tile, piece, index, cellIndex, rotation);
    tile.style.gridColumn = x + 1;
    tile.style.gridRow = y + 1;
    preview.append(tile);
  });
  fitTray(preview,cells);
  return preview;
}
// Stable board, tray and ceramic tiles: no per-action subtree replacement.
  const main=document.querySelector('main'),model=window.Engine,L=level;
  let state,ctx,dead=false;
  const proxy={dispatch(a){if(!dead)send(a)},muted:true};
  const set=(node,key,value)=>{if(node[key]!==value)node[key]=value};
  const attr=(node,key,value)=>{if(node.getAttribute(key)!==value)node.setAttribute(key,value)};
  const toggle=(node,key,value)=>{if(node.classList.contains(key)!==value)node.classList.toggle(key,value)};
  const openSet=new Set(L.open.map(k));
  main.replaceChildren();
  header(main,L,proxy,'املأ التجاويف بكل القطع. التاء الذهبية تغطي الختم؛ اختر القطعة ودوّرها ثم المس أو اسحب إلى موضع زاويتها العليا اليسرى.');
  const board=section(main,'board');board.dir='ltr';
  const boardCells=[];
  for(let y=0;y<L.size;y++)for(let x=0;x<L.size;x++){
    const id=k([x,y]),open=openSet.has(id),b=el('button','cell');
    b.type='button';b.dataset.test=`cell-${x}-${y}`;
    const art=img(open?'cell_recess_slot.png':'cell_blocked_stone.png');
    const ceramic=el('span','tile ceramic');ceramic.style.display='none';
    b.append(art,ceramic);
    if(id===k(L.anchor))b.append(el('span','anchor','✦'));
    const cell={x,y,id,open,b,ceramic,occupant:null};
    scope.listen(b,'click',()=>{if(!dead&&!b.disabled)send(cell.occupant&&state.selected===null?{type:'select',i:cell.occupant[0]}:{type:'place',x,y})});
    board.append(b);boardCells.push(cell);
  }
  const tray=section(main,'tray');tray.dir='ltr';
  const clearFit=()=>{for(const c of boardCells){c.b.classList.remove('fit-preview','bad-preview','drop-origin');c.b.querySelector('.ghost-tile')?.remove()}};
  const pieces=L.pieces.map((p,i)=>{
    const b=el('button','piece');b.type='button';b.dataset.test='piece'+i;b.style.touchAction='none';b.setAttribute('aria-label',`قطعة ${i+1}`);
    const previewNode=preview(p,0,i),tiles=Array.from(previewNode.children);
    b.append(previewNode,el('span','',String(i+1)));tray.append(b);
    let start=null,suppress=false;
    scope.listen(b,'pointerdown',e=>{if(dead||!ctx||ctx.solved||start||!e.isPrimary||e.button!==0)return;suppress=false;start={id:e.pointerId,x:e.clientX,y:e.clientY};try{b.setPointerCapture(e.pointerId)}catch{start=null}});
    scope.listen(b,'pointermove',e=>{
      if(!start||start.id!==e.pointerId||dead)return;
      clearFit();
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-test^=cell-]');
      if(!target||target.disabled)return;
      const [,x,y]=target.dataset.test.split('-').map(Number);
      const selected=step(state,{type:'select',i},L);
      if(!selected)return;
      const trial=step(selected,{type:'place',x,y},L);
      const r=selected.rot[i];
      target.classList.add('drop-origin');
      cells(L,i,{x,y,r}).forEach(([a,z],j)=>{
        const c=boardCells.find(t=>t.x===a&&t.y===z);
        if(!c)return;
        c.b.classList.add(trial&&!trial.error?'fit-preview':'bad-preview');
        const tile=el('span','ghost-tile');paintTile(tile,L.pieces[i],i,j,r);c.b.append(tile);
      });
    });
    const cancel=e=>{if(start&&start.id===e.pointerId){start=null;suppress=true;clearFit()}};
    scope.listen(b,'pointercancel',cancel);scope.listen(b,'lostpointercapture',cancel);
    scope.listen(b,'pointerup',e=>{
      if(!start||start.id!==e.pointerId)return;
      clearFit();const moved=Math.hypot(e.clientX-start.x,e.clientY-start.y)>12;start=null;
      if(!moved||dead||ctx.solved)return;
      suppress=true;
      const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-test^=cell-]');
      if(target&&!target.disabled){let [,x,y]=target.dataset.test.split('-');send({type:'select',i});send({type:'place',x:Number(x),y:Number(y)})}
    });
    scope.listen(b,'click',e=>{if(suppress){suppress=false;if(e.detail!==0)return}if(!dead&&!ctx.solved)send({type:'select',i})});
    scope.listen(b,'dblclick',()=>{if(!dead&&!ctx.solved){if(state.selected!==i)send({type:'select',i});send({type:'rotate'})}});
    return {b,previewNode,tiles,rotation:0,clear:()=>{clearFit();start=null;suppress=false}};
  });
  const rotate=section(main,'rotate'),rotateButton=btn('↻ تدوير القطعة','rotate',{type:'rotate'},proxy);rotate.append(rotateButton);
  footer(main,{solved:false,error:'',notice:''});
  const feedback=main.querySelector('[data-test=feedback]');
  board.after(feedback);const doc=main.ownerDocument;let previousPlaced=null;
  const allowMotion=()=>!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  const cancelMotion=()=>{for(const a of main.getAnimations({subtree:true}))a.cancel()};
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden){pieces.forEach(p=>p.clear());cancelMotion()}});
  scope.listen(doc.defaultView,'blur',()=>pieces.forEach(p=>p.clear()));
  function paint(s,c){
    const occ=new Map();
    s.placed.forEach((p,i)=>{if(p)cells(L,i,p).forEach((cell,j)=>occ.set(k(cell),[i,j]))});
    for(const cell of boardCells){
      const {b,ceramic,open,id,x,y}=cell,o=occ.get(id)||null,helper=!open&&s.selected!==null;
      set(b,'disabled',(!open&&!helper)||c.solved);toggle(b,'helper-anchor',helper);
      attr(b,'aria-label',`خانة ${x+1}، ${y+1}${helper?'، موضع ارتكاز مساعد':''}`);
      if(o?.join(',')!==cell.occupant?.join(',')){
        if(o){
          const [piece, part] = o;
          paintTile(ceramic, L.pieces[piece], piece, part, s.placed[piece].r);
          ceramic.style.display = 'block';
        }
        else ceramic.style.display='none';
        cell.occupant=o;
      }
    }
    pieces.forEach((node,i)=>{
      toggle(node.b,'selected',s.selected===i);toggle(node.b,'placed',!!s.placed[i]);
      if(node.rotation!==s.rot[i]){
        const sh=shape(L.pieces[i],s.rot[i]);
        fitTray(node.previewNode,sh);
        node.previewNode.style.gridTemplateColumns=`repeat(${1+Math.max(...sh.map(p=>p[0]))},1fr)`;
        node.previewNode.style.gridTemplateRows=`repeat(${1+Math.max(...sh.map(p=>p[1]))},1fr)`;
        sh.forEach(([x,y],j)=>{node.tiles[j].style.gridColumn=x+1;node.tiles[j].style.gridRow=y+1;paintTile(node.tiles[j],L.pieces[i],i,j,s.rot[i]);});node.rotation=s.rot[i];
      }
    });
    set(rotateButton,'disabled',s.selected===null||c.solved);
    set(feedback,'textContent',c.solved?'نجحت!':c.error||c.notice||' ');
    toggle(feedback,'success',c.solved);toggle(feedback,'error',!!c.error);
  }
  return {
    setState(raw,action,error){
      const snapshot=model.snapshot(raw);state=snapshot.state;
      if(action.type==='reset')pieces.forEach(p=>p.clear());
      ctx={notice:error||(action.type==='hint'?model.hint(raw):action.type==='reset'?'بدأت محاولة جديدة.':''),muted:true,solved:snapshot.won,error:snapshot.error};
      cancelMotion();paint(state,ctx);
      if(previousPlaced&&action.type==='place'&&!snapshot.error&&!error&&allowMotion()){
        const placed=state.placed.findIndex((p,i)=>p&&!previousPlaced[i]);
        if(placed>=0){
          const tiles=boardCells.filter(c=>c.occupant?.[0]===placed);
          const mid=k=>tiles.reduce((total,c)=>total+c[k],0)/tiles.length;
          const x=mid('x'),y=mid('y');
          for(const tile of tiles){
            const pivot=(50+(x-tile.x)*100)+'% '+(50+(y-tile.y)*100)+'%';
            tile.ceramic.animate([{transformOrigin:pivot,scale:'1.05',translate:'0 -5px',opacity:.8},{transformOrigin:pivot,scale:'.99',translate:'0 1px',opacity:1,offset:.78},{transformOrigin:pivot,scale:'1',translate:'0 0',opacity:1}],{duration:245,easing:'ease-out'});
          }
        }
      }previousPlaced=state.placed.map(p=>p&&{...p});
      main.dataset.solved=String(snapshot.won);
      feedback.dataset.phase=snapshot.won?'success':error||snapshot.error?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){dead=true;pieces.forEach(p=>p.clear());for(const animation of main.getAnimations({subtree:true}))animation.cancel();main.replaceChildren()}
  };
}
