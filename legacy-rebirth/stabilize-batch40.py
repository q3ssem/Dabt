"""R12 view-only stabilization; preserve source rules and existing R11 runtime."""
import hashlib
def digest(b):return hashlib.sha256(b).hexdigest()
def stabilize(out):
    audit=[]
    for n in ("014","015","016","027","029","031","032"):
        path=out/"04_PUZZLES/dragonwar1"/n/("authored-view.js" if n=="027" else "view.mjs")
        old=path.read_bytes();s=old.decode("utf-8")
        def replace(a,b):
            nonlocal s
            if s.count(a)!=1:raise ValueError(f"{n}: expected one marker: {a[:100]}")
            s=s.replace(a,b,1)
        if n in ("014","015","016","032"):
            s="import {renderStable} from '../runtime.mjs';\n"+s
        if n=="014":
            replace("b.addEventListener('click',()=>send({kind:'select',index:i}));","")
            replace("const area=document.querySelector('main'),feedback=document.querySelector('#feedback');","const area=document.querySelector('main'),feedback=document.querySelector('#feedback');scope.listen(area,'click',e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled)send({kind:'select',index:Number(b.dataset.action.split(':')[1])})});")
            replace("paint(state,area,command=>send(command));","renderStable(area,stage=>paint(state,stage,command=>send(command)));")
        elif n=="015":
            replace("assetBase+assetBase+'assets/water.png","assetBase+'assets/water.png")
            replace("b.addEventListener('click',()=>send({kind:'ship',index:i}));","")
            replace("b.addEventListener('click',()=>send({kind:'object',index:i}));","")
            replace("const value=s.assignments[i];if(value!==null){const img=document.createElement('img');img.src=assetBase+'assets/'+d.objects[value].icon;img.alt=d.objects[value].name;b.append(img)}else b.textContent=String(i+1).replace(/\\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);","""const value=s.assignments[i];d.objects.forEach((o,j)=>{const im=document.createElement('img');im.src=assetBase+'assets/'+o.icon;im.alt=o.name;im.style.display=value===j?'':'none';b.append(im)});const label=document.createElement('span');label.textContent=String(i+1).replace(/\\d/g,c=>'٠١٢٣٤٥٦٧٨٩'[c]);label.style.display=value===null?'':'none';b.append(label);""")
            a=s.index(" const animate=previousSerial")
            b=s.index("\n area.append(chart);",a)
            s=s[:a]+""" d.objects.forEach((o,j)=>{const image=document.createElement('img');image.className='cargo';image.dataset.cargo=j;image.src=assetBase+'assets/'+o.icon;image.alt='';const voyage=s.voyages?.find(v=>v.object===j);image.style.display=voyage?'':'none';if(voyage){const last=voyage.path.at(-1);image.style.left=voyage.sunk?48+(last%d.width)*38+4+'px':'7px';image.style.top=(voyage.sunk?Math.floor(last/d.width):voyage.landing)*46+6+'px';image.style.opacity=voyage.sunk?'.45':''}chart.append(image)});
"""+s[b:]
            replace("const area=document.querySelector('main'),feedback=document.querySelector('#feedback');","""const area=document.querySelector('main'),feedback=document.querySelector('#feedback');
scope.listen(area,'click',e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled){const [kind,i]=b.dataset.action.split(':');send({kind,index:Number(i)})}});
function draw(state){const animate=previousSerial!==null&&previousSerial!==state.serial;previousSerial=state.serial;for(const a of area.getAnimations({subtree:true}))a.cancel();renderStable(area,stage=>paint(state,stage,send));if(animate&&state.voyages&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const d=state.definition;for(const v of state.voyages){const im=area.querySelector('[data-cargo="'+v.object+'"]');const points=v.path.map(k=>({left:48+(k%d.width)*38+4+'px',top:Math.floor(k/d.width)*46+6+'px'}));if(!v.sunk)points.push({left:'7px',top:v.landing*46+6+'px'});im.animate(points,{duration:Math.min(1800,points.length*125),easing:'linear'})}}}
""")
            replace("paint(state,area,command=>send(command));","draw(state);")
        elif n=="016":
            replace("button.addEventListener('click',()=>send({kind:'pick',index:k}));","")
            replace("b.addEventListener('click',()=>send({kind:'watch',index:i}));","")
            replace("const area = document.querySelector('main');","const area = document.querySelector('main');scope.listen(area,'click',e=>{const b=e.target.closest('button[data-action]');if(b&&!b.disabled){const [kind,i]=b.dataset.action.split(':');send({kind,index:Number(i)})}});")
            replace("paint(state, area, send);","renderStable(area,stage=>paint(state,stage,send));")
        elif n=="027":
            replace("${s.door===i+1?`<img class=\"key\" src=\"${new URL(\"./\", import.meta.url).href}assets/golden_key.png\" alt=\"المفتاح\">`:''}","<img class=\"key\" src=\"${new URL(\"./\", import.meta.url).href}assets/golden_key.png\" alt=\"المفتاح\" style=\"display:${s.door===i+1?'':'none'}\">")
        elif n=="029":
            replace("b.replaceChildren();if(v<0)b.append(el('span','','—'));else {b.append(img('sprite-'+c+'-'+v+'.png',l.labels[c][v]),el('span','',l.labels[c][v]));}","""if(!b.querySelector('img')){for(let j=0;j<4;j++)b.append(img('sprite-'+c+'-'+j+'.png',l.labels[c][j]));b.append(el('span'));}b.querySelectorAll('img').forEach((im,j)=>im.style.display=j===v?'':'none');b.querySelector('span').textContent=v<0?'—':l.labels[c][v];""")
        elif n=="031":
            replace("b.append(img('sprite-0-'+(l.blocks.includes(i)?2:1)+'.png'),el('span','lamp-state',''));","for(let j=0;j<3;j++)b.append(img('sprite-0-'+j+'.png'));b.append(el('span','lamp-state',''));")
            replace("b.firstChild.src=assetBase+'assets/sprite-0-'+(blocked?2:on?0:1)+'.png';","b.querySelectorAll('img').forEach((im,j)=>im.style.display=j===(blocked?2:on?0:1)?'':'none');")
        elif n=="032":
            replace("e.addEventListener('click',()=>ctx.dispatch(action));","")
            replace("const main = document.querySelector('main');","""const main = document.querySelector('main');
main.addEventListener('click',e=>{const b=e.target.closest('button[data-test]');if(!b||b.disabled)return;const type=b.dataset.test;if(/^digit\\d$/.test(type))send({type:'digit',value:Number(type.slice(5))});else if(['hint','reset','erase','check'].includes(type))send({type});});""")
            replace("b.append(img(c.solved?'lock_4_open.png':'lock_4_closed.png','lockart'));","const closed=img('lock_4_closed.png','lockart'),opened=img('lock_4_open.png','lockart');closed.style.display=c.solved?'none':'';opened.style.display=c.solved?'':'none';b.append(closed,opened);")
            replace("render(main, level, state.state, {notice, muted:true, solved:state.won, error:state.error, dispatch:send});","renderStable(main,stage=>render(stage, level, state.state, {notice, muted:true, solved:state.won, error:state.error, dispatch:send}));")
        path.write_text(s,encoding="utf-8")
        audit.append({"path":path.relative_to(out).as_posix(),"source_sha256":digest(old),"derived_sha256":digest(path.read_bytes()),"scope":"stable view only"})
    return audit
