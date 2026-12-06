#!/usr/bin/env python3
"""Build the three-engine legacy compatibility pilot, without modifying the old app."""
from pathlib import Path, PurePosixPath
import hashlib, json, subprocess, tempfile, shutil
ROOT = Path(__file__).resolve().parents[1]
DONOR = "e00ab43408c765fd16a9354374837ea2f4ee00b8"
BASE = "7327fdc6c6f36deaf63a2b20a7b6db9a315ad446"
IDS = {"pz_pvalve":"صمامات الأعماق","pz_abridge":"جسور الضباب","pz_aport":"ميناء ما وراء المد"}
CORE = ["host.js","scope.js","registry.js","save.js","station-context.js","progress.js","audio.js"]
OUT = ROOT / "legacy-rebirth" / "pilot"
def git(*args):
    return subprocess.check_output(["git", "-C", str(ROOT), *args])
def source(path):
    return git("show", DONOR + ":" + path)
def safe_path(path):
    p = PurePosixPath(path)
    if p.is_absolute() or ".." in p.parts:
        raise ValueError(path)
    return p
# Only these verified pilot assets are resized; donor files and original application stay untouched.
PRELOAD = {
 "005": ["copper_pedestal.png","water_body_watercolor.png","copper_dome_cap.png","shell-valve-pipe.png","shell-valve-rotor.png","rawaa_welcome.png"],
 "006": ["ravine-organic.png","leader.png","stone-node-organic.png","beam-organic.png"],
 "007": ["boat.png","breakwater-r03.png","leader.png","harbor-water.png"],
}
DISPLAY_LIMITS = {"006/leader.png":(192,240),"007/leader.png":(192,240),
                  "007/boat.png":(192,168),"007/breakwater-r03.png":(456,240)}
def optimize_display(dst, entries):
    from PIL import Image
    changes=[]
    for entry in entries:
        number=Path(entry["entry"]).parent.name
        directory=Path(entry["entry"]).parent/"assets"
        images=[]
        for name in PRELOAD[number]:
            rel=directory/name
            path=dst/rel
            before=path.read_bytes()
            with Image.open(path) as im:
                original=im.size
                limit=DISPLAY_LIMITS.get(number+"/"+name)
                if limit:
                    art=im.convert("RGBA")
                    art.thumbnail(limit,Image.Resampling.LANCZOS)
                    art.save(path,format="PNG",optimize=True)
                else:
                    art=None
                size=art.size if art is not None else original
            after=path.read_bytes()
            images.append({"path":rel.as_posix(),"width":size[0],"height":size[1]})
            if after!=before:
                changes.append({"path":rel.as_posix(),"original_size":original,"display_size":size,
                  "original_bytes":len(before),"display_bytes":len(after),
                  "original_sha256":hashlib.sha256(before).hexdigest(),"display_sha256":hashlib.sha256(after).hexdigest()})
        entry["images"]=images
        entry["decoded_estimate_bytes"]=sum(x["width"]*x["height"]*4 for x in images)
        if entry["decoded_estimate_bytes"]>12*1024*1024:
            raise ValueError("pilot image budget exceeded: "+entry["id"])
    return changes

def stabilize_harbor(dst):
    path=dst/"04_PUZZLES/dragonwar1/007/view.mjs"
    before=path.read_bytes()
    text=before.decode("utf-8")
    start=text.index("function render(){drawHarbor")
    stop=text.index("const e=E.evaluate(state.hour,state.route)",start)
    old=text[start:stop]
    if not all(x in old for x in ("clear('tides')","clear('hours')","clear('routes')")):
        raise ValueError("unexpected harbor render implementation")
    # Build static controls once; preserve direct listeners and only update aria-pressed.
    new="""const hours=[], routes=[];
E.tides.forEach((v,i)=>{let d=document.createElement('div');d.innerHTML=`${num(i)}<b>${num(v)}</b>`;put('tides',d)});
for(let h=0;h<8;h++){const b=button(num(h),{type:'hour',value:h});hours.push(b);put('hours',b)}
E.legs.forEach((l,i)=>{let d=document.createElement('div');d.className='route';d.innerHTML=`<strong>ممر ${num(i+1)}</strong>`;routes[i]=[];l.forEach(([dt,lo,hi,f,b],j)=>{const control=button(`${j?'ب':'أ'} ${b?'★':''}<span>${num(dt)}س | ${num(lo)}–${num(hi)}م | ${num(f)}و</span>`,{type:'route',index:i,value:j});routes[i].push(control);d.append(control)});put('routes',d)});
function render(){drawHarbor(state.route,!!E.result(state)?.won);hours.forEach((b,h)=>b.setAttribute('aria-pressed',String(state.hour===h)));routes.forEach((r,i)=>r.forEach((b,j)=>b.setAttribute('aria-pressed',String(state.route[i]===j))));"""
    text=text[:start]+new+text[stop:]
    path.write_text(text,encoding="utf-8")
    return {"path":path.relative_to(dst).as_posix(),"source_sha256":hashlib.sha256(before).hexdigest(),"derived_sha256":hashlib.sha256(path.read_bytes()).hexdigest(),"change":"retain hour and route controls"}

def main():
    # Refuse other base histories; never overwrite a previous generated pilot.
    subprocess.run(["git","-C",str(ROOT),"merge-base","--is-ancestor",BASE,"HEAD"],check=True)
    if OUT.exists():
        raise SystemExit("pilot already exists: move it aside explicitly before rebuilding")
    manifest = json.loads(source("04_PUZZLES/PACKAGE_MANIFESTS.json"))
    selected = [x for x in manifest["packages"] if x["id"] in IDS]
    if len(selected) != 3 or {x["id"] for x in selected} != set(IDS):
        raise ValueError("wrong donor package selection")
    files = {}
    for pkg in selected:
        for row in pkg["code"] + pkg["assets"]:
            p = row["path"]
            safe_path(p)
            b = source(p)
            if len(b) != row["bytes"] or hashlib.sha256(b).hexdigest() != row["sha256"]:
                raise ValueError("manifest mismatch: " + p)
            files[p] = b
    for name in CORE:
        p = "02_CORE/" + name
        files[p] = source(p)
    entries = [{"id":p["id"],"title":IDS[p["id"]],"entry":p["entry"],"version":p["version"]} for p in selected]
    with tempfile.TemporaryDirectory(dir=OUT.parent, prefix=".pilot-build-") as temp:
        dst = Path(temp) / "pilot"
        dst.mkdir()
        for path, data in files.items():
            f = dst / safe_path(path)
            f.parent.mkdir(parents=True, exist_ok=True)
            f.write_bytes(data)
        display_changes=optimize_display(dst,entries)
        view_change=stabilize_harbor(dst)
        (dst/"package.json").write_text('{"type":"module"}\n',encoding="utf-8")
        (dst/"catalog.json").write_text(json.dumps(entries,ensure_ascii=False,indent=2),encoding="utf-8")
        (dst/"index.html").write_text(HTML,encoding="utf-8")
        (dst/"pilot.mjs").write_text(JS,encoding="utf-8")
        for f in dst.rglob("*"):
            if f.suffix in (".js",".mjs"):
                subprocess.run(["node","--check",str(f)],check=True)
        evidence = {"base":BASE,"donor":DONOR,"packages":entries,"copied_files":len(files),
          "copied_bytes":sum(map(len,files.values())),
          "files":[{"path":p,"sha256":hashlib.sha256(b).hexdigest(),"bytes":len(b)} for p,b in sorted(files.items())],
          "derived_display_assets":display_changes,"derived_view":view_change,"syntax":"PASS","browser":"NOT_RUN","legacy_integration":"NOT_RUN","iphone":"NOT_RUN"}
        (dst/"build-evidence.json").write_text(json.dumps(evidence,ensure_ascii=False,indent=2),encoding="utf-8")
        dst.rename(OUT)
    print("Pilot prepared:",OUT,"; original application untouched.")
HTML = """<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>مختبر العقل — اختبار المحركات</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f1e5;color:#231f1a;font:16px system-ui,sans-serif}
header{padding:12px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
a,button{font:inherit;color:inherit;background:#fffdf8;border:1px solid #dfd2bc;border-radius:12px;padding:10px;min-height:44px}
#menu{display:flex;gap:8px;flex-wrap:wrap;padding:0 12px 10px}
#status{margin:0 12px 10px;min-height:24px}
body.embedded>header{padding:4px 8px;justify-content:space-between;flex-wrap:nowrap}
body.embedded>header>a,body.embedded>header>strong{display:none}
body.embedded>header>button{min-height:44px;padding:6px 14px}
body.embedded[data-playing] #menu{display:none}
body.embedded[data-playing] #status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);margin:0;min-height:0}
#viewport{width:100%;overflow:auto;direction:ltr}
#scaled{margin:auto;position:relative}
#target{position:absolute;left:0;top:0;width:430px;height:932px;transform-origin:top left}
</style></head><body><header><a href="../../index.html">النسخة الأصلية</a><strong>اختبار المحركات الثلاثة</strong><button id="sound" aria-pressed="false">تشغيل الصوت</button><button id="close">إغلاق اللغز</button></header>
<nav id="menu" aria-label="الألغاز"></nav><p id="status" role="status">اختر لغزًا.</p>
<div id="viewport"><div id="scaled"><div id="target"></div></div></div>
<script type="module" src="./pilot.mjs"></script></body></html>"""
JS = """import {Host} from './02_CORE/host.js';
import {Registry} from './02_CORE/registry.js';
import {SaveStore} from './02_CORE/save.js';
import {Progress} from './02_CORE/progress.js';
import {AudioService} from './02_CORE/audio.js';
import {Scope} from './02_CORE/scope.js';
const status=document.querySelector('#status'), target=document.querySelector('#target');
const registry=new Registry(), audio=new AudioService(), scope=new Scope();
// Never read or write legacy keys or production VI keys.
const prefix='mindlab:legacy-rebirth-pilot:r01:';
const storage={getItem:k=>localStorage.getItem(prefix+k),setItem:(k,v)=>localStorage.setItem(prefix+k,v)};
const host=new Host(registry,{audio,save:new SaveStore(storage),progress:new Progress(storage,{namespace:'pilot'})});
audio.bindVisibility(document,scope);
const catalog=await fetch('./catalog.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json()});
const menu=document.querySelector('#menu');
let generation=0, warmImages=[], warmController=null;
let warmStats={status:'idle',count:0,estimatedBytes:0};
async function warm(item, signal){
 const start=performance.now(),refs=[];
 const limit=12*1024*1024;
 if(item.decoded_estimate_bytes>limit)throw Error('تجاوز ميزانية الصور');
 warmImages=refs;warmStats={status:'loading',count:0,estimatedBytes:item.decoded_estimate_bytes};
 let timer;
 const cancelled=new Promise((_,reject)=>{
  if(signal.aborted){reject(Error('cancelled'));return}
  signal.addEventListener('abort',()=>reject(Error('cancelled')),{once:true});
  timer=setTimeout(()=>reject(Error('انتهت مهلة تجهيز الصور')),15000);
 });
 try{
  const load=async row=>{
   if(signal.aborted)throw Error('cancelled');
   const img=new Image();refs.push(img);img.src=new URL(row.path,document.baseURI).href;
   await img.decode();
   if(signal.aborted)throw Error('cancelled');
   if(img.naturalWidth!==row.width||img.naturalHeight!==row.height)throw Error('أبعاد صورة غير متوقعة');
  };
  // At most two decodes concurrently, selected puzzle only.
  for(let i=0;i<item.images.length;i+=2)await Promise.race([Promise.all(item.images.slice(i,i+2).map(load)),cancelled]);
  if(signal.aborted)throw Error('cancelled');
  warmStats={status:'ready',count:refs.length,estimatedBytes:item.decoded_estimate_bytes,ms:performance.now()-start};
 }finally{clearTimeout(timer)}
}
if(window.parent!==window){document.body.classList.add('embedded');document.querySelector('#close').textContent='الألغاز';}
function fit(){const z=Math.min(1,document.querySelector('#viewport').clientWidth/430);
const s=document.querySelector('#scaled');s.style.width=430*z+'px';s.style.height=932*z+'px';
target.style.transform='scale('+z+')';target.style.setProperty('--runtime-touch',Math.ceil(44/z)+'px');}
function close(){generation++;warmController?.abort();warmController=null;warmImages=[];warmStats={status:'idle',count:0,estimatedBytes:0};target.style.visibility='';delete document.body.dataset.playing;try{host.close();target.replaceChildren();status.textContent='اختر لغزًا.'}catch(e){status.textContent='تعذر إغلاق اللغز: '+e.message}}
for(const item of catalog){
 registry.register({id:item.id,version:item.version},()=>import('./'+item.entry));
 const b=document.createElement('button');b.textContent=item.title;menu.append(b);
 b.onclick=async()=>{close();const current=generation;status.textContent='جارٍ فتح '+item.title;
 try{const controller=new AbortController();warmController=controller;target.style.visibility='hidden';
 await warm(item,controller.signal);if(current!==generation)return;
 if(await host.open(item.id,target)&&current===generation){
 document.body.dataset.playing='true';fit();target.style.visibility='';status.textContent=item.title;
 }} 
 catch(e){if(current===generation){close();status.textContent='تعذر فتح اللغز: '+e.message}}};
}
document.querySelector('#close').onclick=close;
const sound=document.querySelector('#sound');
sound.onclick=()=>{audio.setMuted(!audio.muted);sound.textContent=audio.muted?'تشغيل الصوت':'كتم الصوت';sound.setAttribute('aria-pressed',String(!audio.muted))};
scope.listen(window,'resize',fit);scope.listen(window,'pagehide',close);fit();
window.pilotDiagnostics=()=>({host:host.diagnostics(),status:host.status(),snapshot:host.snapshot(),preload:{...warmStats,retained:warmImages.length}});
"""
if __name__=="__main__":
    main()
