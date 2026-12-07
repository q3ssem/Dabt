#!/usr/bin/env python3
"""R14: append ten non-REFORGE visible engines, preserving every prior runtime file."""
from pathlib import Path
import hashlib,json,subprocess,runpy,sys,tempfile,zipfile
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
base=runpy.run_path(str(ROOT/'legacy-rebirth/prepare-batch50.py'))
palace=runpy.run_path(str(ROOT/'tools/legacy-rebirth-r13-2-palace-build.py'))
OUT=base['OUT'];source=base['base']['source'];safe=base['base']['safe_path']
PICKS={"057":["pz_sudo","سودوكو الأشكال"],"045":["pz_pliar","التماثيل المتكلمة"],"046":["pz_plib","صفحات اليوميات"],"047":["pz_plock","أقفال البوابة"],"048":["pz_pmaze","المتاهة الدوّارة"],"049":["pz_pmirror","مرايا الألوان"],"050":["pz_pobs","الخريطتان الشفافتان"],"051":["pz_pqueen","تحدي ملكة المرايا"],"052":["pz_rid","ألغاز القصة"],"054":["pz_scale","الميزان والقطعة المزيفة"]}
OVERLAYS={n:['view.mjs'] for n in ('057','047','048','049','050','051','052','054')}
OVERLAYS.update({n:['authored-view.js','driver.mjs'] for n in ('045','046')})
SPECIAL={'gate-astra2.png':(1200,900),'padlock-astra2.png':(360,540),'room-atlas-astra2.png':(1080,360),'chart-full-v15.png':(1200,1200),'fruit-atlas-astra2.png':(900,450),'coin-astra2.png':(360,360),'pan-hanging-astra2.png':(540,540),'royal_mirror_grand.png':(1080,1080),'calm_beige_paper.jpg':(1080,1080),'sky.webp':(600,600),'workbench.webp':(1080,450),'torn_strip_1.png':(1080,300),'torn_strip_2.png':(1080,300),'torn_strip_3.png':(1080,300),'torn_strip_4.png':(1080,300),'torn_strip_5.png':(1080,300)}
def digest(b):return hashlib.sha256(b).hexdigest()
def snap():return {p.relative_to(OUT).as_posix():digest(p.read_bytes()) for p in OUT.rglob('*') if p.is_file()}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 # Reconstruct cumulative approved R13.2 build; no browser and no old runtime modifications.
 with tempfile.TemporaryDirectory() as tmp:
  argv=sys.argv[:];sys.argv=[argv[0],tmp]
  try:palace['main']()
  finally:sys.argv=argv
 before=snap();catalog=json.loads((OUT/'catalog.json').read_text());old=json.loads(json.dumps(catalog));rows=[]
 selected=[p for p in json.loads(source('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if p['number'] in PICKS]
 assert len(selected)==10
 for p in selected:
  n=p['number'];pid,title=PICKS[n];assert p['id']==pid and p['visibility']=='normal' and pid not in {x['id'] for x in catalog},(n,pid,p['id'],p['visibility'],'duplicate' if pid in {x['id'] for x in catalog} else 'identity/visibility')
  images=[];derivatives=[];files={}
  for row in p['code']+p['assets']:
   name=row['path'];b=source(name);assert len(b)==row['bytes'] and digest(b)==row['sha256'],name
   dest=OUT/safe(name);files[name]=b
   if dest.exists():assert dest.read_bytes()==b,'shared dependency differs: '+name
   else:dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
  for name,b in files.items():
   dest=OUT/safe(name)
   if dest.suffix.lower() not in ('.png','.jpg','.jpeg','.webp'):continue
   with Image.open(dest) as im:
    size=im.size;after=size
    # Never resize pre-existing shared images; preserve aspect ratio and original art.
    cap=SPECIAL.get(dest.name,(270,360) if 'full' in dest.name or dest.name in ('leader.png','ward.webp','nuha.webp','rawaa.webp') else (540,540))
    if dest.relative_to(OUT).as_posix() not in before and (size[0]>cap[0] or size[1]>cap[1]):
     fmt=im.format;art=im.convert('RGB' if fmt=='JPEG' else 'RGBA');art.thumbnail(cap,Image.Resampling.LANCZOS)
     opts={'quality':92} if fmt=='JPEG' else {'lossless':True,'method':4} if fmt=='WEBP' else {'optimize':True}
     art.save(dest,format=fmt,**opts);after=art.size
     derivatives.append({'path':name,'source_size':size,'display_size':after,'source_sha256':digest(b),'display_sha256':digest(dest.read_bytes()),'source_bytes':len(b),'display_bytes':dest.stat().st_size})
    images.append({'path':name,'width':after[0],'height':after[1]})
  estimate=sum(x['width']*x['height']*4 for x in images);assert estimate<=12*1024*1024,(pid,estimate)
  for name in OVERLAYS.get(n,[]):
   rel='04_PUZZLES/dragonwar1/'+n+'/'+name;dest=OUT/safe(rel);assert dest.read_bytes()==source(rel)
   dest.write_bytes((ROOT/'legacy-rebirth/overlays/r14'/n/name).read_bytes())
  catalog.append({'id':pid,'title':title,'entry':p['entry'],'version':p['version'],'images':images,'decoded_estimate_bytes':estimate})
  rows.append({'id':pid,'number':n,'derivatives':derivatives,'decoded_estimate_bytes':estimate,'view_status':'STABLE_CANDIDATE' if n in OVERLAYS else 'DONOR_VIEW_REVIEW_PENDING'})
 assert catalog[:50]==old and len(catalog)==60 and len({x['id'] for x in catalog})==60
 after=snap();assert all(after.get(k)==v for k,v in before.items()),'prior runtime changed'
 (OUT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding='utf-8')
 html=OUT/'index.html';html.write_text(html.read_text(encoding='utf-8').replace('اختبار خمسين لغزًا','اختبار ستين لغزًا'),encoding='utf-8')
 for f in OUT.rglob('*'):
  if f.suffix in ('.js','.mjs'):subprocess.run(['node','--check',str(f)],check=True)
 subprocess.run(['node',str(ROOT/'tools/rebirth-r14-model.mjs'),str(OUT),str(out/'r14-model-results.json')],check=True)
 archive=out/'r14-pilot.zip'
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for f in sorted(OUT.rglob('*')):
   if f.is_file() and f.name!='batch50-evidence.json':z.write(f,f.relative_to(OUT).as_posix())
 (out/'r14-evidence.json').write_text(json.dumps({'status':'BUILD_MODEL_ONLY','catalog_count':60,'prior_files_verified':len(before),'new':rows,'browser':'DEFERRED','physical_iphone':'NOT_RUN','native_integration':'NOT_RUN','pilot_sha256':digest(archive.read_bytes())},ensure_ascii=False,indent=2))
if __name__=='__main__':main()
