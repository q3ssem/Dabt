# FINAL100 — the 20 new ice stages: slots 1–14 DIFFICULTY R01 order, 15–20 EXPERT R02; art R03→R08 per stage.
import json,os,shutil,hashlib,subprocess,sys
sys.path.insert(0,os.path.dirname(__file__));from artlayers import resolve
REPO='/home/claude/f100';G=REPO+'/04_PUZZLES/dragonwar1/030';R1='/home/claude/fi/x/r01/ice/ICE_DIFFICULTY_R01/';R2='/home/claude/fi/x/r02i/';A='/home/claude/fi/art/ice'
sha=lambda b:hashlib.sha256(b).hexdigest()
o1=[s for s in json.load(open(R1+'PROPOSED_ORDER.json'))['proposedSlots'] if s['slot']<=14]
lst=[(s['slot'],s['id'],R1+'selected_definitions/'+s['id']+'.json') for s in o1]+[(k,'ICE-EXPERT-R02-%d'%k,R2+'stages/ICE-EXPERT-R02-%d.json'%k) for k in range(15,21)]
out=G+'/assets/f100';shutil.rmtree(out,ignore_errors=True);os.makedirs(out+'/sprites')
prov=[];sprites=set();stages=[]
def put(b,dst,rel,src):
  os.makedirs(os.path.dirname(dst),exist_ok=True);open(dst,'wb').write(b);prov.append({'runtime':os.path.relpath(dst,REPO),'sha256':sha(b),'bytes':len(b),'release':rel,'source':src})
def art5(p):return subprocess.run(['git','-C','/home/claude/dabt','show','review/mindlab-vi-claude-art5-r01:'+p],capture_output=True,check=True).stdout
for slot,sid,f in lst:
  j=json.load(open(f));d=j['definition'];n=d['n'];rec={'dir':'assets/f100/'+sid+'/'}
  if sid=='ICE-DESIGN-R01-09':  # R08: PRESERVED_LEGACY_NOT_CHANGED — owner-approved ICE_R01 art (theme stage_09 in the ART5 review)
    for nm in ['background','surface','goal','obstacle_a','obstacle_b']:
      p='04_PUZZLES/dragonwar1/030/assets/stage_09/'+nm+'.webp'
      try:put(art5(p),G+'/'+rec['dir']+nm+'.webp','ICE_R01 (owner-approved, via ART5 review)',p)
      except subprocess.CalledProcessError:pass
    rec['props']={str(r):rec['dir']+('obstacle_a' if i%2==0 else 'obstacle_b')+'.webp' for i,r in enumerate(sorted(d['rocks']))};rec['fit']=0.85
  else:
    L=resolve(A,sid,[divmod(r,n) for r in d['rocks']])
    sd=json.load(open(f"{A}/{L['base']}/{sid}/stage_definition.json"));sd=sd.get('definition',sd)
    assert all(sd[k]==d[k] for k in ['n','rocks','start','goal']),(sid,'art binding is for another geometry')
    assert tuple(L['start'])==divmod(d['start'],n) and tuple(L['goal'])==divmod(d['goal'],n),sid
    for nm,(p,r) in L['files'].items():put(open(p,'rb').read(),G+'/'+rec['dir']+nm+'.webp',r,os.path.relpath(p,A))
    rec['props']={};fits=set()
    for (r,c),(p,rel,fit,name) in L['props'].items():
      if name:
        if name not in sprites:put(open(p,'rb').read(),out+'/sprites/'+name+'.webp',rel,os.path.relpath(p,A));sprites.add(name)
        rec['props'][str(r*n+c)]='assets/f100/sprites/'+name+'.webp'
      else:
        dst=rec['dir']+os.path.basename(p)
        if not os.path.exists(G+'/'+dst):put(open(p,'rb').read(),G+'/'+dst,rel,os.path.relpath(p,A))
        rec['props'][str(r*n+c)]=dst
      fits.add(fit)
    rec['fit']=max(fits)
  stages.append({'stageId':sid,'displayOrder':20+slot,'definition':{'kind':'ice','n':n,'rocks':d['rocks'],'start':d['start'],'goal':d['goal']},'titleAr':j.get('titleAr'),'art':rec})
# Owner decision (FINAL100 r02): new design for every stage. The R04 shared set replaces the old penguin, keys and
# effects; each of the 20 protected stages borrows the art set (background, surface, goal, rock sprites) of the new
# stage at the same position. Their geometry, ids and save are untouched.
for f in sorted(os.listdir(A+'/R04/shared')):
  if f.endswith('.webp'):put(open(A+'/R04/shared/'+f,'rb').read(),out+'/shared/'+f,'R04 shared',f'R04/shared/{f}')
classic={}
for k,stg in enumerate(stages,1):
  a=stg['art'];sp=sorted(set(a['props'].values()))
  classic['pz_ice-%02d'%k]={'dir':a['dir'],'sprites':sp,'fit':a['fit'],'borrowedFrom':stg['stageId']}
open(G+'/f100-stages.mjs','w').write('// FINAL100 — twenty new ice stages after the twenty protected pz_ice stages: slots 1–14 DIFFICULTY R01, 15–20 EXPERT R02.\n// Played on the original R05 engine (engine.js createEngine). art = per-stage runtime files (R03→R08), loaded only when open.\nexport const f100Stages=Object.freeze('+json.dumps(stages,ensure_ascii=False)+');\n// Art of the 20 protected stages (borrowed sets; rock sprites cycle over the stage\'s own rock cells).\nexport const classicArt=Object.freeze('+json.dumps(classic,ensure_ascii=False)+');\n')
os.makedirs(REPO+'/09_QA/FINAL100/ice',exist_ok=True);json.dump(prov,open(REPO+'/09_QA/FINAL100/ice/ASSET_PROVENANCE.json','w'),indent=1,ensure_ascii=False)
print(len(stages),len(prov),sum(p['bytes'] for p in prov))
