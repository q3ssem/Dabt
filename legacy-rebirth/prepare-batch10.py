#!/usr/bin/env python3
"""R07: extend the approved R06 pilot, never change the R06 deployment or legacy source."""
from pathlib import Path
import hashlib, json, subprocess, runpy
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
base=runpy.run_path(str(ROOT/"legacy-rebirth/prepare-pilot.py"))
OUT=base["OUT"]
ADDITIONS={
 "pz_laser":"الليزر والمرايا","pz_rush":"مواقف السيارات",
 "pz_aroot":"ممرات راعي الجذور","pz_flow":"توصيل المسارات",
 "pz_pipe":"الأنابيب","pz_river":"عبور النهر","pz_yhold":"السفينة الغارقة"
}
# Explicit, provisional display derivatives for 430 CSS px stage at up to 3x DPR.
# No source art is overwritten; visual acceptance is mandatory.
LIMITS={
 "003":{"paper-wash.png":(1200,1200),"emitter_nozzle.png":(240,240),"gem.png":(180,180),"new-mirror.png":(240,240)},
 "004":{"courtyard.jpg":(1200,1200)},
 "019":{"ward_full.png":(192,256),"mangrove-water.png":(1080,1200),"mangrove-bank.png":(1200,240),"living-root-long.png":(1200,240),"living-root-short.png":(600,240)},
 "028":{"ward_full.png":(192,256),"seals-atlas.png":(540,540)},
 "042":{"hero.png":(240,300),"fountain.png":(240,240),"pipe-atlas-astra2.png":(900,600)},
 "053":{"river.webp":(1080,1200),"raft.webp":(420,420)},
 "075":{"calm_beige_paper.jpg":(720,960),"hull_cutaway_frame.png":(1080,1260),"sea_waves_watercolor.png":(270,270),"ward_welcome.png":(240,300)}
}
# The 042 current renderer uses the atlas, not old per-shape source images.
# Keep unused original alternatives in the trial tree, but do not decode them.
UNUSED_042={"pipe1.png","pipe3.png","pipe5.png","pipe7.png","pipe15.png","house_dry.png","house_wet.png","splash.png"}
def digest(b):return hashlib.sha256(b).hexdigest()
def limit(n,name):
    if name in LIMITS.get(n,{}):return LIMITS[n][name]
    if n in {"003","004"} and name.startswith("leader_"):return (192,256)
    if n=="004" and name.startswith("car_"):return (540,540)
    if n=="053":return (300,300)
    if n=="075" and name.startswith("prop_"):return (270,270)
    return None
def stabilize_svg_engines():
    """Keep SVG elements and car controls alive during ordinary valid moves."""
    changes=[]
    for n in ("003","004"):
        p=OUT/"04_PUZZLES/dragonwar1"/n/"view.mjs"
        old=p.read_bytes();s=old.decode("utf-8")
        def replace(a,b):
            nonlocal s
            if s.count(a)!=1:raise ValueError(f"{n}: expected one source marker: {a[:80]}")
            s=s.replace(a,b,1)
        s="import {patchChildren} from '../runtime.mjs';\n"+s
        replace("svg=board.querySelector('svg'),msg=", "svg=board.querySelector('svg'),liveSvg=svg,msg=")
        replace("svg.replaceChildren();","svg=document.createElementNS(NS,'svg');")
        if n=="003":
            replace("if(e.crystals[i])add('circle',{cx:x,cy:y,r:18,fill:'#f6dd75',opacity:.7});","add('circle',{cx:x,cy:y,r:18,fill:'#f6dd75',opacity:e.crystals[i]?.7:0});")
            replace("controls.forEach((b,i)=>{","patchChildren(liveSvg,svg);svg=liveSvg;controls.forEach((b,i)=>{")
        else:
            replace("board.querySelectorAll('.car').forEach(el=>el.remove());","patchChildren(liveSvg,svg);svg=liveSvg;")
            replace("if(s.won&&i===0)return;let el=document.createElement('button');","if(s.won&&i===0){board.querySelector('[data-car=\"0\"]')?.remove();return;}let el=board.querySelector('[data-car=\"'+i+'\"]')||document.createElement('button');")
            replace("let im=document.createElement('img');im.src=assetBase+'assets/car_'+col+'_'+(v?'v':'h')+'.png';im.alt='';im.draggable=false;el.append(im);","let im=el.querySelector('img');if(!im){im=document.createElement('img');im.src=assetBase+'assets/car_'+col+'_'+(v?'v':'h')+'.png';im.alt='';im.draggable=false;el.append(im);}")
            replace("board.append(el)});","if(!el.isConnected)board.append(el)});")
        replace("$('hero').src=assetBase+'assets/leader_'+", "const nextHero=assetBase+'assets/leader_'+")
        following="$('count').textContent" if n=="003" else "$('hint').disabled"
        replace("'.png';"+following,"'.png';if($('hero').getAttribute('src')!==nextHero)$('hero').src=nextHero;"+following)
        p.write_text(s,encoding="utf-8")
        changes.append({"path":p.relative_to(OUT).as_posix(),"source_sha256":digest(old),"derived_sha256":digest(p.read_bytes()),"change":"retain SVG and interactive car elements; stable guide source"})
    return changes

def stabilize_remaining_views():
    """Keep visual nodes alive during ordinary moves; preserve donor rules."""
    changes=[]
    for n in ("019","053","075"):
        p=OUT/"04_PUZZLES/dragonwar1"/n/"view.mjs"
        old=p.read_bytes();s=old.decode("utf-8")
        def replace(a,b):
            nonlocal s
            if s.count(a)!=1:raise ValueError(f"{n}: expected one source marker: {a[:90]}")
            s=s.replace(a,b,1)
        if n=="019":
            s="import {renderStable} from '../runtime.mjs';\n"+s
            start=s.index("function rootGroups(");end=s.index("\n\nfunction render(",start)
            s=s[:start]+"""function rootGroups(d,s){
 const W=d.width,H=d.height;let out='';
 for(let y=0;y<H;y++){
  let x=0;const runs=[];
  while(x<W){if(!occupied(d,y,x,s.turn)){x++;continue}
   const start=x;while(x<W&&occupied(d,y,x,s.turn))x++;
   runs.push([start,x-start]);}
  const ones=d.patterns[y].filter(Boolean).length,cap=Math.min(ones,W-ones+1);
  for(let i=0;i<cap;i++){const run=runs[i],start=run?.[0]??0,length=run?.[1]??1;
   out+=`<div class="root-band" style="left:${start/W*100}%;top:${(y+1)/(H+2)*100}%;width:${length/W*100}%;height:${100/(H+2)}%;${run?'':'display:none;'}"><img class="rootart" src="${assetBase}assets/living-root-long.png" alt="" style="scale:${y%2?-1:1} 1;${length>1?'':'display:none;'}"><img class="rootart" src="${assetBase}assets/living-root-short.png" alt="" style="scale:${y%2?-1:1} 1;${length===1?'':'display:none;'}"></div>`;
  }
 }return out;
}"""+s[end:]
            replace("main.innerHTML=`","const html=`")
            replace("`;if(previous","`;renderStable(main,stage=>{stage.innerHTML=html});if(previous")
            replace("main.querySelectorAll('.rootart').forEach(el=>{","main.querySelectorAll('.rootart').forEach(el=>{if(el.style.display==='none'||el.parentElement.style.display==='none')return;")
        elif n=="053":
            s="import {renderStable} from '../runtime.mjs';\n"+s
            replace("if((s.mask>>i&1)!==side)continue;const sel=", "const visible=(s.mask>>i&1)===side;const sel=")
            replace('data-i="${i}" aria-pressed=', 'data-i="${i}" style="${visible?\'\':\'display:none;\'}" aria-pressed=')
            replace("""${cargo.map((i,j)=>`<img class="cargo c${j} ${crossing?'transit':''}" src="${assetBase}assets/${l.items[i]}.webp" alt="${l.labels[i]}">`).join('')}""", """${l.items.map((name,i)=>{const j=cargo.indexOf(i);return `<img class="cargo c${Math.max(0,j)} ${crossing?'transit':''}" src="${assetBase}assets/${name}.webp" alt="${l.labels[i]}" style="${j>=0?'':'display:none;'}">`}).join('')}""")
            replace("root.innerHTML=html;if(crossing){","renderStable(root,stage=>{stage.innerHTML=html});const raft=root.querySelector('.raft');raft.onanimationend=null;if(crossing){")
            replace("root.querySelector('.raft').addEventListener('animationend',()=>{","raft.onanimationend=()=>{")
            replace("},{once:true})}lastTrips=","};}lastTrips=")
        else:
            replace(" function render(s,msg='',kind=''){"," const player=L.number===75?img('prop_explorer.png','player'):null;if(player){Object.assign(player.style,{position:'absolute',left:'6%',top:'6%',width:'88%',height:'88%',objectFit:'contain',pointerEvents:'none',zIndex:4,filter:'drop-shadow(0 2px 2px #0008)'});board.append(player)}\n function render(s,msg='',kind=''){")
            replace("if(i===L.key&&!s.key)b.append(img('prop_gold_key.png'));","if(i===L.key){const key=img('prop_gold_key.png');if(s.key)key.style.display='none';b.append(key)}")
            replace("if(i===s.p){b.classList.add('current');b.append(img('prop_explorer.png','player'));}","if(i===s.p)b.classList.add('current');")
            replace(" });}\n const onClick"," });if(player){player.style.gridRowStart=String(Math.floor(s.p/L.width)+1);player.style.gridColumnStart=String(s.p%L.width+1);player.style.gridRowEnd='span 1';player.style.gridColumnEnd='span 1';}}\n const onClick")
        p.write_text(s,encoding="utf-8")
        changes.append({"path":p.relative_to(OUT).as_posix(),"source_sha256":digest(old),"derived_sha256":digest(p.read_bytes()),"change":"stable artwork slots and player positioning; visual review pending"})
    return changes

def main():
    base["main"]()
    source=base["source"];safe=base["safe_path"]
    selected=[x for x in json.loads(source("04_PUZZLES/PACKAGE_MANIFESTS.json"))["packages"] if x["id"] in ADDITIONS]
    assert len(selected)==7 and {x["id"] for x in selected}==set(ADDITIONS)
    catalog=json.loads((OUT/"catalog.json").read_text(encoding="utf-8"))
    audit=[]
    for p in selected:
        assert p["visibility"]=="normal"
        files={}
        for row in p["code"]+p["assets"]:
            name=row["path"];b=source(name)
            assert len(b)==row["bytes"] and digest(b)==row["sha256"],name
            dest=OUT/safe(name)
            if dest.exists():
                assert dest.read_bytes()==b,"shared dependency mismatch: "+name
            else:
                dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
            files[name]=b
        n=p["number"];images=[];derivatives=[];original_rgba=0
        for name,b in files.items():
            dest=OUT/safe(name)
            if dest.suffix.lower() not in {".png",".jpg",".jpeg",".webp"}:continue
            if n=="042" and dest.name in UNUSED_042:continue
            with Image.open(dest) as im:
                before=im.size;original_rgba+=before[0]*before[1]*4
                cap=limit(n,dest.name)
                if cap and (before[0]>cap[0] or before[1]>cap[1]):
                    fmt=im.format
                    # Keep original encoding and alpha; preserve aspect ratio.
                    art=im.convert("RGB" if fmt=="JPEG" else "RGBA")
                    art.thumbnail(cap,Image.Resampling.LANCZOS)
                    opts={"quality":92} if fmt=="JPEG" else {"lossless":True,"method":4} if fmt=="WEBP" else {"optimize":True}
                    art.save(dest,format=fmt,**opts)
                    after=art.size
                    derivatives.append({"path":name,"source_size":before,"display_size":after,"source_sha256":digest(b),"display_sha256":digest(dest.read_bytes()),"source_bytes":len(b),"display_bytes":dest.stat().st_size})
                else:after=before
            images.append({"path":name,"width":after[0],"height":after[1]})
        estimate=sum(x["width"]*x["height"]*4 for x in images)
        if estimate>12*1024*1024:raise ValueError(f"{p['id']} decoded estimate {estimate} exceeds 12 MiB; review art manually")
        catalog.append({"id":p["id"],"title":ADDITIONS[p["id"]],"entry":p["entry"],"version":p["version"],"images":images,"decoded_estimate_bytes":estimate})
        audit.append({"id":p["id"],"number":n,"verified_files":len(files),"original_rgba_estimate":original_rgba,"display_rgba_estimate":estimate,"derivatives":derivatives,"view_status":"donor unchanged; performance review pending"})
    # R07-only sound adapter: leave the verified donor audio service intact.
    (OUT/"pilot-audio.mjs").write_bytes((ROOT/"legacy-rebirth/pilot-audio.mjs").read_bytes())
    pilot=OUT/"pilot.mjs"
    js=pilot.read_text(encoding="utf-8")
    js=js.replace("import {AudioService} from './02_CORE/audio.js';","import {PilotAudio} from './pilot-audio.mjs';").replace("audio=new AudioService()","audio=new PilotAudio()")
    old="sound.onclick=()=>{audio.setMuted(!audio.muted);sound.textContent=audio.muted?'تشغيل الصوت':'كتم الصوت';sound.setAttribute('aria-pressed',String(!audio.muted))};"
    new="""function soundLabel(){sound.textContent=audio.muted?'تشغيل الصوت':'كتم الصوت';sound.setAttribute('aria-pressed',String(!audio.muted))}
sound.onclick=async()=>{if(!audio.muted){audio.setMuted(true);soundLabel();return}
 const ready=audio.enable();soundLabel();
 if(!await ready&&!audio.muted){audio.setMuted(true);soundLabel();status.textContent='تعذر تفعيل الصوت؛ المس زر الصوت مجددًا.'}
};"""
    assert old in js,"audio button contract changed"
    js=js.replace(old,new).replace("snapshot:host.snapshot(),preload:","snapshot:host.snapshot(),audio:audio.diagnostics(),preload:")
    assert "audio=new PilotAudio()" in js and "audio:audio.diagnostics()" in js
    pilot.write_text(js,encoding="utf-8")
    svg_changes=stabilize_svg_engines()+stabilize_remaining_views()
    assert len(catalog)==10
    (OUT/"catalog.json").write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding="utf-8")
    html=OUT/"index.html"
    html.write_text(html.read_text(encoding="utf-8").replace("اختبار المحركات الثلاثة","اختبار عشرة ألغاز"),encoding="utf-8")
    for f in OUT.rglob("*"):
        if f.suffix in (".js",".mjs"):subprocess.run(["node","--check",str(f)],check=True)
    (OUT/"batch10-evidence.json").write_text(json.dumps({"source":base["DONOR"],"approved_reference":"cca74cb57d097f9c8c1894fd6021a9596324f4c9","catalog_count":10,"new":audit,"derived_view_changes":svg_changes,"status":"BUILD_ONLY","physical_iphone":"NOT_RUN"},ensure_ascii=False,indent=2),encoding="utf-8")
    print("R07 staged 10 puzzles; approved three engine files unchanged.")
if __name__=="__main__":main()
