"""R11 view stabilization: only new packages, no rule or save changes."""
import hashlib
def digest(b):return hashlib.sha256(b).hexdigest()
def stabilize(out):
    audit=[]
    for n in ("017","018","020","056","058"):
        path=out/"04_PUZZLES/dragonwar1"/n/"view.mjs"
        old=path.read_bytes();s=old.decode("utf-8")
        def replace(a,b):
            nonlocal s
            if s.count(a)!=1:raise ValueError(f"{n}: expected one marker: {a[:90]}")
            s=s.replace(a,b,1)
        if n=="017":
            s="import {renderStable} from '../runtime.mjs';\n"+s
            replace("pick.addEventListener('click',()=>send({kind:'source',index:i}));","")
            replace("fact.addEventListener('click',()=>send({kind:'mark',row:i,column:j}));","")
            replace("const area = document.querySelector('main');","""const area = document.querySelector('main');
scope.listen(area,'click',event=>{
 const b=event.target.closest('button[data-action]');if(!b||b.disabled)return;
 const [kind,i,j]=b.dataset.action.split(':');
 if(kind==='source')send({kind,index:Number(i)});
 if(kind==='mark')send({kind,row:Number(i),column:Number(j)});
});""")
            replace("paint(state, area, send);","renderStable(area,stage=>paint(state,stage,send));")
        elif n=="018":
            s="import {renderStable} from '../runtime.mjs';\n"+s
            replace("  container.replaceChildren(...values.map((v,i)=>{","  renderStable(container,stage=>stage.replaceChildren(...values.map((v,i)=>{")
            replace("  }));\n}\nfunction paint","  })));\n}\nfunction paint")
            replace("target.replaceChildren(svg,caption);","renderStable(target,stage=>stage.replaceChildren(svg,caption));")
        elif n=="020":
            s="import {renderStable} from '../runtime.mjs';\n"+s
            replace("main.innerHTML=`","const html=`")
            replace("</div></div><p class=\"small panel\">","</div><canvas class=\"shadow-overlay\" aria-hidden=\"true\"></canvas></div><p class=\"small panel\">")
            replace("`;drawShadows(main.querySelector","`;const oldCanvas=main.querySelector(\'.shadow-overlay\');renderStable(main,stage=>{stage.innerHTML=html;if(oldCanvas){const next=stage.querySelector(\'.shadow-overlay\');for(const a of oldCanvas.attributes)next.setAttribute(a.name,a.value)}});drawShadows(main.querySelector")
            shadow=path.with_name("shadow-view.js");original=shadow.read_bytes();v=original.decode("utf-8")
            a=v.index("  if (!clue) return;");b=v.index("  const cells = [...grid.children];")
            v=v[:a]+"""  const grid=board.querySelector('.grid');
  const canvas=board.querySelector('.shadow-overlay');
  const width=grid.offsetWidth,height=grid.offsetHeight;
  const ratio=Math.min(3,Math.max(1,window.devicePixelRatio||1));
  const w=Math.round(width*ratio),h=Math.round(height*ratio);
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  canvas.style.width='calc(100% - 20px)';canvas.style.height='calc(100% - 20px)';
  canvas.style.left='10px';canvas.style.top='10px';
  const context=canvas.getContext('2d');
  context.setTransform(ratio,0,0,ratio,0,0);
  context.clearRect(0,0,width,height);
  if(!clue)return;
"""+v[b:]
            shadow.write_text(v,encoding="utf-8")
            audit.append({"path":shadow.relative_to(out).as_posix(),"source_sha256":digest(original),"derived_sha256":digest(shadow.read_bytes()),"scope":"reuse canvas backing store and clear old shadows"})
        elif n=="056":
            s="import {renderStable} from '../runtime.mjs';\n"+s
            replace("root.innerHTML=`<div class=\"counter\">","const html=`<div class=\"counter\">")
            replace("</div>`}const tryNode=","</div>`;renderStable(root,stage=>{stage.innerHTML=html})}const tryNode=")
        else:
            start=s.index("function paint(s){u.board.replaceChildren();")
            end=s.index("return {draw(s,n,k,m)",start)
            s=s[:start]+"""const boardCells=[],tiles=[],trayButtons=[],miniatures=[];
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
}"""+s[end:]
        path.write_text(s,encoding="utf-8")
        audit.append({"path":path.relative_to(out).as_posix(),"source_sha256":digest(old),"derived_sha256":digest(path.read_bytes()),"scope":"stable view nodes; donor rules unchanged"})
    return audit
