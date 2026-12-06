"""Create an owner-only evaluation snapshot from the reviewed legacy shell and optimized pilot."""
from pathlib import Path, PurePosixPath
import subprocess, json, re, shutil, hashlib, sys
ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1]).resolve()
if OUT.exists():raise SystemExit("snapshot already exists")
# Evaluate only the static offline manifest in an isolated Node VM with no require, process or network.
raw=subprocess.check_output(["node","-e", """const fs=require('fs'),vm=require('vm');const context={self:{}};vm.runInNewContext(fs.readFileSync('offline-manifest.js','utf8'),context,{timeout:1000});process.stdout.write(JSON.stringify(context.self.MINDLAB_OFFLINE_FILES));"""],cwd=ROOT)
paths=set(json.loads(raw))
# Include actual application runtime files from the reviewed legacy checkout.
# Manifest entries plus all tracked runtime JS/CSS/HTML/fonts/art/audio in these directories.
runtime={"audio","ui","atheran","motion","ds","fonts","upgrade","legacy","treasure","watercolor","icons","assessment","expedition10"}
extensions={".js",".mjs",".css",".html",".json",".svg",".png",".jpg",".jpeg",".webp",".gif",".woff",".woff2",".ttf",".otf",".mp3",".wav",".ogg",".m4a",".aac",".txt",".webmanifest",".avif"}
tracked=subprocess.check_output(["git","ls-files","-z"],cwd=ROOT).decode().split("\x00")
for name in tracked:
    p=PurePosixPath(name)
    if len(p.parts)>1 and (p.parts[0] in runtime or p.parts[:2]==("qa","assessment-engine")) and p.suffix.lower() in extensions and not any(x.startswith(".") for x in p.parts):
        paths.add(name)
    if len(p.parts)==1 and p.suffix in {".js",".css",".webmanifest",".html"}:
        paths.add(name)
OUT.mkdir()
missing=[]
for name in sorted(paths):
    if name=="./":continue
    p=PurePosixPath(name)
    if p.is_absolute() or ".." in p.parts or any(x.startswith(".") for x in p.parts):raise ValueError(name)
    if p.suffix.lower() not in extensions:continue
    if p.parts[0] not in runtime and p.parts[:2]!=("qa","assessment-engine") and len(p.parts)>1:continue
    src=ROOT/p
    if not src.is_file() or src.is_symlink():
        missing.append(name);continue
    dest=OUT/p
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(src,dest)
# Do not register the old service worker for this separate trial.
html=(ROOT/"legacy-rebirth-preview.html").read_text(encoding="utf-8")
html=re.sub(r'<script\s+src="(?:\./)?pwa\.js"\s*></script>',"",html)
html=html.replace("<title>مختبر العقل</title>","<title>مختبر العقل — تجربة الإنقاذ</title>")
(OUT/"index.html").write_text(html,encoding="utf-8")
(OUT/"legacy-rebirth-preview.html").write_text(html,encoding="utf-8")
(OUT/"legacy-rebirth").mkdir(exist_ok=True)
shutil.copyfile(ROOT/"legacy-rebirth/entry.js",OUT/"legacy-rebirth/entry.js")
shutil.copytree(ROOT/"legacy-rebirth/pilot",OUT/"legacy-rebirth/pilot")
# Keep the optimized pilot files unchanged. Evidence is not needed at runtime.
(OUT/"legacy-rebirth/pilot/build-evidence.json").unlink(missing_ok=True)
# Avoid exposing unrelated source artifacts and old service worker.
for p in [OUT/"sw.js",OUT/"pwa.js",OUT/"offline-manifest.js"]:
    p.unlink(missing_ok=True)
files=[p for p in OUT.rglob("*") if p.is_file()]
report={"source_commit":subprocess.check_output(["git","rev-parse","HEAD"],cwd=ROOT).decode().strip(),"files":len(files),"bytes":sum(p.stat().st_size for p in files),"missing_manifest_paths":missing,"scope":"isolated trial; old application plus three optimized engines; PWA disabled"}
(OUT/"preview-release.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
print(json.dumps(report,ensure_ascii=False))
