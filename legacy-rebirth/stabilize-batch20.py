"""R10 view-only stabilization. No modifications to approved R09 files or engines."""
from pathlib import Path
import hashlib
def digest(b):return hashlib.sha256(b).hexdigest()
def stabilize(out):
    audit=[]
    for n in ("001","002","009","030","055","077"):
        path=out/"04_PUZZLES/dragonwar1"/n/"view.mjs"
        old=path.read_bytes();s=old.decode("utf-8")
        def replace(a,b):
            nonlocal s
            if s.count(a)!=1:raise ValueError(f"{n}: expected exactly one marker: {a[:90]}")
            s=s.replace(a,b,1)
        if n in ("001","002"):
            replace("$('guide').src=assetBase+'assets/'+prefix+({error:'concerned',hint:'thinking',success:'success'}[kind]||'welcome')+'.png';","const guide=$('guide'),src=assetBase+'assets/'+prefix+({error:'concerned',hint:'thinking',success:'success'}[kind]||'welcome')+'.png';if(guide.getAttribute('src')!==src)guide.src=src;")
        if n=="001":
            start=s.index("b.replaceChildren();const asset=")
            end=s.index("});$('undo').disabled",start)
            s=s[:start]+"""const landmark=({[E.START]:'moss_cave.png',[E.SKULL]:'skull_rock.png',[E.WELL]:'stone_well.png'}[i]);let staticArt=b.querySelector('.landmark'),treasure=b.querySelector('.treasure'),label=b.querySelector('.num');
if(landmark&&!staticArt){staticArt=document.createElement('img');staticArt.className='landmark';staticArt.src=assetBase+'assets/'+landmark;staticArt.alt='';b.append(staticArt);}
if(!treasure){treasure=document.createElement('img');treasure.className='treasure';treasure.src=assetBase+'assets/treasure_chest.png';treasure.alt='';b.append(treasure);}
const found=won()&&i===s.ends.at(-1);if(staticArt)staticArt.style.display=found?'none':'';treasure.style.display=found?'':'none';
if(!label){label=document.createElement('span');label.className='num';b.append(label);}
const index=s.ends.indexOf(i);label.style.display=index>=0&&!found?'':'none';label.textContent=index>=0?ar(index+1):'';"""+s[end:]
        elif n=="009":
            start=s.index("buttons.forEach((b,k)=>{b.replaceChildren();")
            end=s.index("});q('check').disabled=s.confirmed;",start)
            s=s[:start]+"""buttons.forEach((b,k)=>{
 b.classList.toggle('selected',s.entries[s.active].cell===k);b.disabled=s.confirmed;
 if(k===water&&!b.querySelector('.pond-art')){const im=document.createElement('img');im.src=assetBase+'assets/pond.png';im.alt='بركة';im.className='pond-art';b.append(im);}
 const t=traces[s.active].indexOf(k);
 if(traces.some(trace=>trace.includes(k))){
   let pair=b.querySelector('.foot-pair'),z=b.querySelector('.mark');
   if(!pair){pair=document.createElement('span');pair.className='foot-pair';for(let foot=0;foot<2;foot++){const im=document.createElement('img');im.src=assetBase+'assets/wide-foot.png';im.alt='';im.className='foot '+(foot?'right':'left');pair.append(im)}b.append(pair);z=document.createElement('span');z.className='mark';b.append(z);}
   pair.className='foot-pair '+(t===0?'first':'second');pair.style.display=t<0?'none':'';pair.firstElementChild.alt=t===0?'الأثر الأول':t===1?'الأثر الثاني':'';
   z.style.display=t<0?'none':'';z.textContent=t<0?'':labels[s.active]+' · '+(t===0?'١':'٢');z.style.color=colors[s.active];
 }
 s.entries.forEach((v,i)=>{let z=b.querySelector('.tag[data-giant-tag="'+i+'"]');if(!z){z=document.createElement('span');z.className='tag';z.dataset.giantTag=i;z.textContent=labels[i];z.style.color=colors[i];z.style.transform='translateX('+i*12+'px)';b.append(z);}z.style.display=v.cell===k?'':'none';});
"""+s[end:]
        elif n=="030":
            replace("piece.src=assetBase+'assets/'+(won?'penguin_win.png':'penguin_idle.png');","const src=assetBase+'assets/'+(won?'penguin_win.png':'penguin_idle.png');if(piece.getAttribute('src')!==src)piece.src=src;")
        elif n=="055":
            start=s.index("let e,start,last=null;function render(x)")
            end=s.index("root.addEventListener('pointerdown'",start)
            s=s[:start]+"""let e,start,last=null,grid,counter,undo,player,boxes=[],cells=[];
function initialize(x){
 counter=document.createElement('div');counter.className='counter';
 grid=document.createElement('div');grid.className='soko';grid.style.position='relative';
 const image=(src,alt)=>{const im=document.createElement('img');im.src=assetBase+'assets/'+src;im.alt=alt;im.draggable=false;return im};
 for(let y=1;y<x.l.h-1;y++)for(let col=1;col<x.l.w-1;col++){
  const i=y*x.l.w+col,b=document.createElement('button');b.className='cell '+(x.l.wall[i]?'wall':'')+' '+(x.l.goals.includes(i)?'goal-spot':'');b.dataset.i=i;b.setAttribute('aria-label','خانة '+y+'،'+col);
  if(x.l.goals.includes(i)){const goal=image('goal.png','هدف');goal.className='goal';b.append(goal)}
  grid.append(b);cells.push([b,i]);
 }
 const token=(src,alt,who)=>{const im=image(src,alt);Object.assign(im.style,{position:'absolute',left:who?'12.5%':'4%',top:who?'0':'4%',width:who?'75%':'92%',height:who?'100%':'92%',objectFit:'contain',pointerEvents:'none',zIndex:who?3:2,filter:'drop-shadow(0 1px 1px #5c3c25)'});if(who)im.dataset.player='';grid.append(im);return im};
 player=token('shibl.webp','الشبل',true);boxes=x.boxes.map(()=>token('crate.webp','صندوق',false));
 undo=document.createElement('button');undo.id='undo';undo.textContent='تراجع';root.append(counter,grid,undo);
}
function render(x){e=x;if(!grid)initialize(x);
 counter.textContent='الدفعات: '+e.pushes+' · الصناديق في مواضعها: '+e.boxes.filter(b=>e.l.goals.includes(b)).length+'/'+e.boxes.length;
 cells.forEach(([b,i])=>b.disabled=e.l.wall[i]||e.solved);undo.disabled=e.solved;
 const cellpx=grid.clientWidth/6;
 function place(im,to,from){im.style.gridColumnStart=String(to%e.l.w);im.style.gridColumnEnd='span 1';im.style.gridRowStart=String(Math.floor(to/e.l.w));im.style.gridRowEnd='span 1';if(from!=null&&from!==to&&!matchMedia('(prefers-reduced-motion: reduce)').matches)im.animate([{transform:'translate('+((from%e.l.w-to%e.l.w)*cellpx)+'px,'+((Math.floor(from/e.l.w)-Math.floor(to/e.l.w))*cellpx)+'px)'},{transform:'translate(0,0)'}],{duration:150,easing:'ease-out'});}
 boxes.forEach((im,i)=>place(im,e.boxes[i],last?.boxes[i]));place(player,e.player,last?.player);
 last={player:e.player,boxes:[...e.boxes]};
}"""+s[end:]
        elif n=="077":
            replace(" function render(s,msg='',kind=''){"," const player=img('explorer_top.png','player');Object.assign(player.style,{position:'absolute',left:'6%',top:'6%',width:'88%',height:'88%',objectFit:'contain',pointerEvents:'none',zIndex:4,filter:'drop-shadow(0 2px 2px #0008)'});board.append(player);\n function render(s,msg='',kind=''){")
            replace("b.append(img(r.safe?'rock_exposed.png':'rock_submerged.png'));","const exposed=img('rock_exposed.png'),submerged=img('rock_submerged.png');exposed.style.display=r.safe?'':'none';submerged.style.display=r.safe?'none':'';b.append(exposed,submerged);")
            replace("if(i===s.p){b.classList.add('current');b.append(img('explorer_top.png','player'));}","if(i===s.p)b.classList.add('current');")
            replace(" });}\n const onClick"," });player.style.gridColumnStart=String(s.p%L.width+1);player.style.gridColumnEnd='span 1';player.style.gridRowStart=String(Math.floor(s.p/L.width)+1);player.style.gridRowEnd='span 1';}\n const onClick")
        path.write_text(s,encoding="utf-8")
        audit.append({"path":path.relative_to(out).as_posix(),"source_sha256":digest(old),"derived_sha256":digest(path.read_bytes()),"scope":"view-only; static artwork retained"})
    return audit
