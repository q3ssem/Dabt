# FINAL100 — install the 20 wind stages (DIFFICULTY R01 order) and their art (R03 owner set / R04 / R05 / R07 / R08).
# Runtime WebP files are copied byte-for-byte from the delivery (no re-encode); provenance with SHA-256 is written.
import json,os,shutil,hashlib,subprocess,sys
REPO='/home/claude/f100';G=REPO+'/04_PUZZLES/dragonwar1/087';R01='/home/claude/fi/x/r01/wind/WIND_DIFFICULTY_R01/';A='/home/claude/fi/art/wind/'
ART5='review/mindlab-vi-claude-art5-r01'
sha=lambda b:hashlib.sha256(b).hexdigest()
order=json.load(open(R01+'PROPOSED_ORDER.json'))['proposedSlots']
out=G+'/assets/f100';shutil.rmtree(out,ignore_errors=True);os.makedirs(out+'/sprites');os.makedirs(out+'/shared');os.makedirs(out+'/markers')
prov=[]
def put(src_bytes,dst,release,src):
  os.makedirs(os.path.dirname(dst),exist_ok=True);open(dst,'wb').write(src_bytes)
  prov.append({'runtime':os.path.relpath(dst,REPO),'sha256':sha(src_bytes),'bytes':len(src_bytes),'release':release,'source':src})
def git_art5(path):return subprocess.run(['git','-C','/home/claude/dabt','show',ART5+':'+path],capture_output=True,check=True).stdout
# shared roles of the WIND_R03/R04 art (identical in both deliveries, checked by hash)
for n in ['paper_plane','wind_base','wind_rotor','stamp_sun','stamp_moon']:
  b=open(A+'R04/shared/'+n+'.webp','rb').read();assert b==git_art5('04_PUZZLES/dragonwar1/087/assets/shared/'+n+'.webp')
  put(b,out+'/shared/'+n+'.webp','R04 shared (= WIND_R03 owner set)','R04/shared/'+n+'.webp')
for n in ['dir_E','dir_S','dir_W','dir_N']+['vane_'+c for c in 'ABCDEF']:
  put(open(A+'R08/markers/'+n+'.webp','rb').read(),out+'/markers/'+n+'.webp','R08','markers/'+n+'.webp')
ART5_THEME={'WIND-DESIGN-R03-%02d'%i:'stage_%02d'%i for i in range(1,11)}
ROLE={'chimney_teal':'obstacle_a','chimney_terracotta':'obstacle_b','obstacle_a':'obstacle_a','obstacle_b':'obstacle_b'}
stages=[];art={};sprites={}
for s in order:
  sid=s['id'];d=json.load(open(R01+'selected_definitions/'+sid+'.json'));rec={'dir':'assets/f100/'+sid+'/','props':{}}
  if sid in ART5_THEME:  # preserved candidate: owner-approved WIND_R03 art already bound to this stage (R08: PRESERVED_LEGACY_NOT_CHANGED)
    th=ART5_THEME[sid];title=d['titleAr']
    for n in ['background','surface','goal','obstacle_a','obstacle_b']:
      p='04_PUZZLES/dragonwar1/087/assets/'+th+'/'+n+'.webp'
      put(git_art5(p),G+'/'+rec['dir']+n+'.webp','WIND_R03 (owner-approved, via ART5 review)',p)
    for o in d['obstacles']:rec['props'][','.join(map(str,o['cell']))]=rec['dir']+ROLE[o['art']]+'.webp'
  else:
    b=json.load(open(A+'R04/'+sid+'/ART_BINDING.json'));title=b['artTitleAr']
    assert b['definitionSHA256']==sha(open(R01+'selected_definitions/'+sid+'.json','rb').read()) or json.load(open(A+'R04/'+sid+'/stage_definition.json'))==d
    for n in ['background','surface','goal']:
      src=A+'R05/'+sid+'/'+n+'.webp';rel='R05'
      if not os.path.exists(src):src=A+'R04/'+sid+'/'+n+'.webp';rel='R04'
      put(open(src,'rb').read(),G+'/'+rec['dir']+n+'.webp',rel,os.path.relpath(src,A))
    patch=json.load(open(A+'R07/stage_patches/'+sid+'/ROLE_PATCH.json'));assert patch['definitionSHA256']==b['definitionSHA256']
    cells={tuple(x['cell']) for x in b['props'] if x['blocking']};assert cells=={tuple(o['cell']) for o in d['obstacles']}
    for x in patch['patches']:
      name=os.path.basename(x['newAsset'])[:-5];src=A+'R07/'+x['newAsset'];by=open(src,'rb').read();assert sha(by)==x['newSHA256'];assert x['fitCell']==0.85 and x['anchor']==[0.5,0.5]
      if name not in sprites:put(by,out+'/sprites/'+name+'.webp','R07',x['newAsset']);sprites[name]=1
      rec['props'][','.join(map(str,x['cell']))]='assets/f100/sprites/'+name+'.webp'
    assert set(rec['props'])=={','.join(map(str,o['cell'])) for o in d['obstacles']}
  req=d['goal']['requiredStamps']
  brief='وجّه الدوّارات لتصل الرسالة إلى الهدف.' if not req else ('اجمع ختم الشمس ثم أوصل الرسالة إلى الهدف.' if req==['sun'] else 'اجمع الختمين ثم أوصل الرسالة إلى الهدف.')
  stages.append({'id':sid,'titleAr':title,'briefAr':brief,'order':d['order'],'start':d['start'],'windVanes':d['windVanes'],'stamps':d['stamps'],'obstacles':d['obstacles'],'goal':d['goal'],'board':{'rows':d['board']['rows'],'columns':d['board']['columns']}})
  art[sid]=rec
# Owner decision (FINAL100 r02): the five R02 stages also take the new design. Each borrows the art set of one new
# R04-art stage (background, surface, goal) and R07 sprites for its two chimney roles; geometry and save unchanged.
donors=[x['id'] for x in order if x['id'] not in ART5_THEME][:5]
for k,did in enumerate(donors,1):
  rid='WIND-R02-0%d'%k;block='assets/f100/sprites/stone_block.webp'
  art[rid]={'dir':art[did]['dir'],'props':{},'roles':{'chimney_terracotta':block,'chimney_teal':block},'borrowedFrom':did}
# stages: append after the five protected R02 definitions (engine.js reads WIND_STAGES; engine file untouched)
src=open(G+'/stages.mjs').read();base=src[:src.index('export const WIND_STAGES')]
cur=json.loads(src[src.index('['):src.rindex(']')+1]);assert [x['id'] for x in cur]==['WIND-R02-0%d'%i for i in range(1,6)]
open(G+'/stages.mjs','w').write(base.rstrip()+'\n// FINAL100: the 20 stages of DIFFICULTY R01 follow, in its proposed order (ids and internal order unchanged).\nexport const WIND_STAGES=Object.freeze('+json.dumps(cur+stages,ensure_ascii=False)+');\n')
open(G+'/f100-art.mjs','w').write('// FINAL100 art binding of the 20 new wind stages. Protected WIND-R02 stages keep their original art (not listed).\n// Every path is loaded only when its stage is open (loadAsset). Markers (R08): live arrow + vane letter.\nexport const F100_ART=Object.freeze('+json.dumps(art,ensure_ascii=False)+');\nexport const F100_SHARED=Object.freeze({plane:"assets/f100/shared/paper_plane.webp",base:"assets/f100/shared/wind_base.webp",rotor:"assets/f100/shared/wind_rotor.webp",sun:"assets/f100/shared/stamp_sun.webp",moon:"assets/f100/shared/stamp_moon.webp"});\nexport const dirMarker=h=>"assets/f100/markers/dir_"+h+".webp";\nexport const vaneMarker=id=>"assets/f100/markers/vane_"+id+".webp";\n')
os.makedirs(REPO+'/09_QA/FINAL100/wind',exist_ok=True)
json.dump(prov,open(REPO+'/09_QA/FINAL100/wind/ASSET_PROVENANCE.json','w'),indent=1,ensure_ascii=False)
print(len(stages),'stages',len(prov),'files',sum(p['bytes'] for p in prov),'bytes')
