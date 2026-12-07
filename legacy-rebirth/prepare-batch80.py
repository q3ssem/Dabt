#!/usr/bin/env python3
"""R16: append seven visible and three isolated hidden engines, preserving every prior runtime file."""
from pathlib import Path
import hashlib,json,subprocess,runpy,sys,tempfile,zipfile
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
prior=runpy.run_path(str(ROOT/'legacy-rebirth/prepare-batch70.py'))
OUT=prior['OUT'];source=prior['source'];safe=prior['safe']
PICKS={"079":["pz_zcomp","بوصلة النجوم"],"080":["pz_zcur","بوابات المرجان"],"081":["pz_zharp","قيثارة الحورية"],"082":["pz_znim","لعبة التنين"],"083":["pz_zroute","الطريق الآمن"],"084":["pz_zshadow","ظلال الخندق"],"086":["pz_zthrone","عرش المحيط"],"063":["pz_wbone",None],"064":["pz_wfirst",None],"065":["pz_wlake",None]}
OVERLAYS={n:['view.mjs'] for n in ('079','080','081','082','083','084','086','063','064','065')}
SPECIAL={'island_map.jpg':(1200,1200),'ocean_board.jpg':(1200,1200),'ocean_watercolor.jpg':(1200,1200),'stone_wall_5x5.jpg':(1080,1080),'ocean-temple-astra2.png':(1200,1200),'ocean_throne.png':(1080,1080),'dragon-egg-astra2.png':(360,360),'wheel_outer_ring.png':(1020,1020),'wheel_inner_ring.png':(570,570),'lake_water_empty.jpg':(1080,600),'night_sky_strip.jpg':(1080,600),'bg_paper.jpg':(1080,1080)}
def digest(b):return hashlib.sha256(b).hexdigest()
def snap():return {p.relative_to(OUT).as_posix():digest(p.read_bytes()) for p in OUT.rglob('*') if p.is_file()}
def main():
 out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
 # Reconstruct cumulative approved R13.2 build; no browser and no old runtime modifications.
 with tempfile.TemporaryDirectory() as tmp:
  argv=sys.argv[:];sys.argv=[argv[0],tmp]
  try:prior['main']()
  finally:sys.argv=argv
 hidden=out/'private-hidden-stage';hidden.mkdir();private=[]
 before=snap();catalog=json.loads((OUT/'catalog.json').read_text());old=json.loads(json.dumps(catalog));rows=[]
 selected=[p for p in json.loads(source('04_PUZZLES/PACKAGE_MANIFESTS.json'))['packages'] if p['number'] in PICKS]
 assert len(selected)==10
 for p in selected:
  n=p['number'];pid,title=PICKS[n];assert p['id']==pid and p['visibility']==('secret' if title is None else 'normal') and pid not in {x['id'] for x in catalog},(n,pid,p['id'],p['visibility'],'duplicate' if pid in {x['id'] for x in catalog} else 'identity/visibility')
  stage=hidden if title is None else OUT
  images=[];derivatives=[];files={}
  for row in p['code']+p['assets']:
   name=row['path'];b=source(name);assert len(b)==row['bytes'] and digest(b)==row['sha256'],name
   dest=stage/safe(name);files[name]=b
   if dest.exists():assert dest.read_bytes()==b,'shared dependency differs: '+name
   else:dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(b)
  for name,b in files.items():
   dest=stage/safe(name)
   if dest.suffix.lower() not in ('.png','.jpg','.jpeg','.webp'):continue
   with Image.open(dest) as im:
    size=im.size;after=size
    # Never resize pre-existing shared images; preserve aspect ratio and original art.
    cap=SPECIAL.get(dest.name,(270,360) if 'full' in dest.name or dest.name in ('leader.png','ward.webp','nuha.webp','rawaa.webp') else (540,540))
    if (stage==hidden or dest.relative_to(OUT).as_posix() not in before) and (size[0]>cap[0] or size[1]>cap[1]):
     fmt=im.format;art=im.convert('RGB' if fmt=='JPEG' else 'RGBA');art.thumbnail(cap,Image.Resampling.LANCZOS)
     opts={'quality':92} if fmt=='JPEG' else {'lossless':True,'method':4} if fmt=='WEBP' else {'optimize':True}
     art.save(dest,format=fmt,**opts);after=art.size
     derivatives.append({'path':name,'source_size':size,'display_size':after,'source_sha256':digest(b),'display_sha256':digest(dest.read_bytes()),'source_bytes':len(b),'display_bytes':dest.stat().st_size})
    images.append({'path':name,'width':after[0],'height':after[1]})
  estimate=sum(x['width']*x['height']*4 for x in images);assert estimate<=12*1024*1024,(pid,estimate)
  for name in OVERLAYS.get(n,[]):
   rel='04_PUZZLES/dragonwar1/'+n+'/'+name;dest=stage/safe(rel);assert dest.read_bytes()==source(rel)
   dest.write_bytes((ROOT/'legacy-rebirth/overlays/r16'/n/name).read_bytes())
  entry={'id':pid,'entry':p['entry'],'version':p['version'],'images':images,'decoded_estimate_bytes':estimate,'visibility':p['visibility']}
  if title is None:private.append(entry)
  else:catalog.append({**entry,'title':title})
  rows.append({'id':pid,'number':n,'derivatives':derivatives,'decoded_estimate_bytes':estimate,'view_status':'STABLE_CANDIDATE' if n in OVERLAYS else 'DONOR_VIEW_REVIEW_PENDING'})
 assert catalog[:70]==old and len(catalog)==77 and len(private)==3 and len({x['id'] for x in catalog+private})==80
 after=snap();assert all(after.get(k)==v for k,v in before.items()),'prior runtime changed'
 (OUT/'catalog.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2),encoding='utf-8')
 html=OUT/'index.html';html.write_text(html.read_text(encoding='utf-8').replace('اختبار سبعين لغزًا','اختبار سبعة وسبعين لغزًا'),encoding='utf-8')
 for f in list(OUT.rglob('*'))+list(hidden.rglob('*')):
  if f.suffix in ('.js','.mjs'):subprocess.run(['node','--check',str(f)],check=True)
 subprocess.run(['node',str(ROOT/'tools/rebirth-r16-model.mjs'),str(OUT),str(hidden),str(out/'r16-model-results.json')],check=True)
 (hidden/'private-catalog.json').write_text(json.dumps(private,ensure_ascii=False,indent=2))
 assert all(not (OUT/'04_PUZZLES/dragonwar1'/n).exists() for n in ('063','064','065'))
 private_archive=out/'r16-private-hidden-qa.zip'
 with zipfile.ZipFile(private_archive,'w',zipfile.ZIP_DEFLATED) as z:
  for f in sorted(hidden.rglob('*')):
   if f.is_file():z.write(f,f.relative_to(hidden).as_posix())
 import shutil;shutil.rmtree(hidden)
 archive=out/'r16-pilot.zip'
 with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
  for f in sorted(OUT.rglob('*')):
   if f.is_file() and f.name!='batch50-evidence.json':z.write(f,f.relative_to(OUT).as_posix())
 (out/'r16-evidence.json').write_text(json.dumps({'status':'BUILD_MODEL_ONLY','catalog_count':77,'private_count':3,'total_inventory':80,'private_sha256':digest(private_archive.read_bytes()),'prior_files_verified':len(before),'new':rows,'browser':'DEFERRED','physical_iphone':'NOT_RUN','native_integration':'NOT_RUN','pilot_sha256':digest(archive.read_bytes())},ensure_ascii=False,indent=2))
if __name__=='__main__':main()
