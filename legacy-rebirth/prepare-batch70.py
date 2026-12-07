#!/usr/bin/env python3
"""R15: append ten non-REFORGE visible engines, preserving every prior runtime file."""
from pathlib import Path
import hashlib,json,subprocess,runpy,sys,tempfile,zipfile
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
prior=runpy.run_path(str(ROOT/'legacy-rebirth/prepare-batch60.py'))
OUT=prior['OUT'];source=prior['source'];safe=prior['safe']
PICKS={"059":["pz_tdig","احفر بذكاء"],"060":["pz_tent","الخيام والأشجار"],"061":["pz_tmap","أين دُفن الكنز؟"],"068":["pz_xbridge","جسر الوادي"],"069":["pz_xcave","مشاعل الكهف"],"070":["pz_xlock","قفل الصندوق"],"071":["pz_xloot","قسمة الغنيمة"],"072":["pz_xreef","ممر الشعاب"],"074":["pz_ydoor","باب المعبد"],"078":["pz_zcode","سجلات القبطان"]}
OVERLAYS={n:['view.mjs'] for n in ('059','060','061','072','074','078')}
OVERLAYS.update({n:['authored-view.js','driver.mjs'] for n in ('068','069','070','071')})
SPECIAL={'treasure_island_watercolor.jpg':(1200,1200),'camp-ground-astra2.png':(1200,1200),'island_map_continuous.jpg':(1200,1200),'landmarks-astra2.png':(900,900),'foundation-v15.png':(540,540),'canyon_valley.png':(1200,900),'chest-astra2.png':(1200,900),'chest_lock_main.png':(900,900),'temple_rings_base.png':(1080,1080),'captain_journal_open.png':(1200,900),'cove_success_scene.png':(1080,900),'temple_door_open_success.png':(1080,900),'calm_beige_paper.jpg':(1080,1080)}
def digest(b):return hashlib.sha256(b).hexdigest()
def snap():return {p.relative_to(OUT).as_posix():digest(p.read_bytes()) for p in OUT.rglob('*') if p.is_file()}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 # Reconstruct cumulative approved R13.2 build; no browser and no old runtime modifications.
 with tempfile.TemporaryDirectory() as tmp:
  argv=sys.argv[:];sys.argv=[argv[0],tmp]
  try:prior['main']()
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
   dest.write_bytes((ROOT/'legacy-rebirth/overlays/r15'/n/name).read_bytes())
  catalog.append({'id':pid,'title':title,'entry':p['entry'],'version':p['version'],'images':images,'decoded_estimate_bytes':estimate})
  rows.append({'id':pid,'number':n,'derivatives':derivatives,'decoded_estimate_bytes':estimate,'view_status':'STABLE_CANDIDATE' if n in OVERLAYS else 'DONOR_VIEW_REVIEW_PENDING'})
 assert catalog[:60]==old and len(catalog)==70 and len({x['id'] for x in catalog})==70
 after=snap();assert all(after.get(k)==v for k,v in before.items()),'prior runtime changed'
 (OUT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding='utf-8')
 html=OUT/'index.html';html.write_text(html.read_text(encoding='utf-8').replace('اختبار ستين لغزًا','اختبار سبعين لغزًا'),encoding='utf-8')
 for f in OUT.rglob('*'):
  if f.suffix in ('.js','.mjs'):subprocess.run(['node','--check',str(f)],check=True)
 subprocess.run(['node',str(ROOT/'tools/rebirth-r15-model.mjs'),str(OUT),str(out/'r15-model-results.json')],check=True)
 archive=out/'r15-pilot.zip'
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for f in sorted(OUT.rglob('*')):
   if f.is_file() and f.name!='batch50-evidence.json':z.write(f,f.relative_to(OUT).as_posix())
 (out/'r15-evidence.json').write_text(json.dumps({'status':'BUILD_MODEL_ONLY','catalog_count':70,'prior_files_verified':len(before),'new':rows,'browser':'DEFERRED','physical_iphone':'NOT_RUN','native_integration':'NOT_RUN','pilot_sha256':digest(archive.read_bytes())},ensure_ascii=False,indent=2))
if __name__=='__main__':main()
