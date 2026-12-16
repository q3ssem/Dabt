import level from './definition.mjs';

// The approved treasure-island artwork follows only accepted authoritative digs.
// Neither rendering nor the hint path reads a concealed target.
export function createView({document,window,scope,send,assetURL}){
 const $=id=>document.getElementById(id),board=$('board'),doc=board.ownerDocument;
 const model=window.Engine,win=doc.defaultView,feedback=$('feedback');
 const url=id=>assetURL('assets/w02-r18c/'+id+'.webp');
 function element(tag,cls='',text=''){
   const e=doc.createElement(tag);e.className=cls;e.textContent=text;return e;
 }
 function image(id,cls=''){
   const e=element('img',cls);e.alt='';e.draggable=false;e.dataset.artRole=id;e.src=url(id);return e;
 }
 $('title').textContent=level.name;
 $('rules').textContent=level.rule+' كل حفرة تعرض المسافة المتبقية.';
 for(const id of ['classic','expert'])scope.listen($(id),'click',()=>send({type:'challenge',mode:id}));
 for(const type of ['hint','undo','reset'])scope.listen($(type),'click',()=>send({type}));
 const cells=Array.from({length:level.n**2},(_,at)=>{
   const b=element('button',level.land.includes(at)?'cell land':'cell water');
   b.dataset.cell=at;b.type='button';
   const name='صف '+(Math.floor(at/level.n)+1)+' عمود '+(at%level.n+1);
   b.setAttribute('aria-label',name);
   if(level.land.includes(at))scope.listen(b,'click',()=>send({type:'source',command:{at}}));
   board.append(b);return {b,name};
 });
 let prior=null,pending=null,cancelMotion=null;
 function clear(){
   cancelMotion?.();cancelMotion=null;
   if(!pending)return;
   const old=pending;pending=null;
   for(const tween of old.tweens)tween.cancel();
   for(const node of old.nodes)node.remove();
 }
 const reduced=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||win.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function digMotion(at){
   if(reduced())return;
   const dust=image('L06_dust','dust'),spade=image('L05_spade','spade');
   cells[at].b.append(dust,spade);
   const timing={duration:145,easing:'ease-out',fill:'forwards'};
   const tweens=[dust.animate([{opacity:.9,transform:'scale(.7)'},{opacity:0,transform:'scale(1.12)'}],timing),
     spade.animate([{opacity:0,transform:'translateY(-23%) rotate(-8deg)'},{opacity:1,transform:'translateY(5%) rotate(0)',offset:.35},{opacity:0,transform:'translateY(-8%) rotate(4deg)'}],timing)];
   const fx=pending={tweens,nodes:[dust,spade]};
   tweens[1].onfinish=()=>{if(pending===fx)clear()};
 }
 scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)clear()});
 function paint(s,L){
   $('modes').hidden=s.started||s.won;
   for(const id of ['classic','expert'])$(id).setAttribute('aria-pressed',String(s.mode===id));
   $('clues').replaceChildren(...L.clues.map(c=>element('span','','علامة '+c.label+': '+c.distance+' خطوات')));
   cells.forEach(({b,name},at)=>{
     const dig=s.digs.find(v=>v.at===at),clue=L.clues.find(c=>c.at===at),land=L.land.includes(at);
     const key=clue?.label??(dig?'hole:'+dig.distance:land?'sand':'water');
     if(b.dataset.display!==key){
       b.dataset.display=key;
       b.setAttribute('aria-label',name+(dig?'، المسافة '+dig.distance:clue?'، علامة '+clue.label:''));
       b.replaceChildren();
       if(clue)b.append(image(clue.label==='أ'?'L02_red':'L02_blue','mark'),element('span','flaglabel',clue.label));
       if(land)b.append(image(dig?'L04_hole':'L03_sand'));
       if(dig){
         const label=element('span','distance',String(dig.distance));
         label.style.backgroundImage='url("'+url('L02_distance')+'")';b.append(label);
       }
     }
     b.disabled=s.won||!land||!!dig||!s.remaining;
   });
   $('tray').replaceChildren(...(s.won?[image('L07_treasure','reward')]:Array.from({length:L.maxDigs},(_,i)=>image('L05_spade',i>=s.remaining?'used':''))));
   $('undo').disabled=!s.started||s.won;$('hint').disabled=s.won;
 }
 return {
   setState(raw,action,error){
     const s=model.snapshot(raw),L=s.mode==='expert'?{...level,...level.expert}:level;
     const accepted=!error&&action.type==='source'&&prior&&prior.mode===s.mode&&prior.digs.length+1===s.digs.length;
     clear();paint(s,L);
     // The accepted hole and distance settle now. Run the 145 ms cosmetic
     // after-effect in its own task: a short dig gets a single settle cue,
     // not an engage sound cut off by a second settle 145 ms later.
     if(accepted&&!reduced()){
       cancelMotion=scope.timeout(()=>{
         cancelMotion=null;digMotion(s.digs.at(-1).at);
       },0);
     }
     feedback.dataset.phase=s.won?'success':error?'error':action.type==='hint'?'hint':'interact';
     feedback.textContent=s.won?'أحسنت! عُثر على الكنز.':error||(action.type==='hint'?model.hint(raw):!s.remaining?'نفدت المحاولات؛ تراجع أو أعد البدء.':action.engineMessage||'المحاولات المتبقية: '+s.remaining);
     prior=s;
   },
   dispose(){clear();prior=null;}
 };
}
