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
          "syntax":"PASS","browser":"NOT_RUN","legacy_integration":"NOT_RUN","iphone":"NOT_RUN"}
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
let generation=0;
if(window.parent!==window){document.body.classList.add('embedded');document.querySelector('#close').textContent='الألغاز';}
function fit(){const z=Math.min(1,document.querySelector('#viewport').clientWidth/430);
const s=document.querySelector('#scaled');s.style.width=430*z+'px';s.style.height=932*z+'px';
target.style.transform='scale('+z+')';target.style.setProperty('--runtime-touch',Math.ceil(44/z)+'px');}
function close(){generation++;delete document.body.dataset.playing;try{host.close();target.replaceChildren();status.textContent='اختر لغزًا.'}catch(e){status.textContent='تعذر إغلاق اللغز: '+e.message}}
for(const item of catalog){
 registry.register({id:item.id,version:item.version},()=>import('./'+item.entry));
 const b=document.createElement('button');b.textContent=item.title;menu.append(b);
 b.onclick=async()=>{close();const current=generation;status.textContent='جارٍ فتح '+item.title;
 try{if(await host.open(item.id,target)&&current===generation){document.body.dataset.playing='true';fit();status.textContent=item.title}}
 catch(e){if(current===generation)status.textContent='تعذر فتح اللغز: '+e.message}};
}
document.querySelector('#close').onclick=close;
const sound=document.querySelector('#sound');
sound.onclick=()=>{audio.setMuted(!audio.muted);sound.textContent=audio.muted?'تشغيل الصوت':'كتم الصوت';sound.setAttribute('aria-pressed',String(!audio.muted))};
scope.listen(window,'resize',fit);scope.listen(window,'pagehide',close);fit();
window.pilotDiagnostics=()=>({host:host.diagnostics(),status:host.status(),snapshot:host.snapshot()});
"""
if __name__=="__main__":
    main()
