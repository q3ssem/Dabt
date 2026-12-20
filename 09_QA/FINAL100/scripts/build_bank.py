# FINAL100 — build the 20-stage bank of a single-level game (reef / coral / safe route): stage list in DIFFICULTY R01
# order (reef 15–20 from EXPERT R02), per-stage runtime art resolved R03/R04→R05→R06→R07 (artlayers.resolve),
# preserved candidates with their owner-approved art from the ART5 review, R08 markers copied when used.
# usage: build_bank.py reef|coral|safe
import json,os,shutil,hashlib,subprocess,sys
sys.path.insert(0,os.path.dirname(__file__));from artlayers import resolve
GAME=sys.argv[1];CFG={'reef':('072','REEF','/home/claude/fi/x/r02r/'),'coral':('080','CORAL',None),'safe':('083','SAFE',None)}[GAME]
FOLDER,UP,R2=CFG;REPO='/home/claude/f100';G=f'{REPO}/04_PUZZLES/dragonwar1/{FOLDER}';R1=f'/home/claude/fi/x/r01/{GAME}/{UP}_DIFFICULTY_R01/';A=f'/home/claude/fi/art/{GAME}'
sha=lambda b:hashlib.sha256(b).hexdigest()
order=json.load(open(R1+'PROPOSED_ORDER.json'))['proposedSlots']
lst=[(s['slot'],s['id'],R1+'selected_definitions/'+s['id']+'.json') for s in order if not (R2 and s['slot']>=15)]
if R2:lst+=[(k,f'{UP}-EXPERT-R02-{k}',f'{R2}stages/{UP}-EXPERT-R02-{k}.json') for k in range(15,21)]
cov={r.split(',')[2]:r.split(',')[3] for r in open('/home/claude/fi/dl/common/R08/COVERAGE_100.csv',encoding='utf-8-sig').read().splitlines()[1:] if r.startswith(UP+',')}
ART5_ID={'reef':'REEF-DESIGN-R01-%02d','coral':'CORAL-DESIGN-R01-%02d','safe':'SAFE-DESIGN-R01-%02d'}[GAME]
out=G+'/assets/f100';shutil.rmtree(out,ignore_errors=True);os.makedirs(out+'/sprites')
prov=[];sprites=set();stages=[]
EXTRA={'reef':[('R04/shared/boat_top.webp','shared/boat_top.webp','R04 shared (= REEF_R01 owner boat)'),('R08/markers/goal_target.webp','markers/goal_target.webp','R08')],
 'coral':[('R04/shared/'+n+'.webp','shared/'+n+'.webp','R04 shared') for n in ['whirl','arrow','bubbles','creature_01','reef_pearl','stream']]+[('R08/markers/goal_target.webp','markers/goal_target.webp','R08')],'safe':[('R04/shared/'+n+'.webp','shared/'+n+'.webp','R04 shared') for n in ['boat','orange','violet']]+[('R08/markers/goal_target.webp','markers/goal_target.webp','R08'),('R08/markers/patrol_A.webp','markers/patrol_A.webp','R08'),('R08/markers/patrol_B.webp','markers/patrol_B.webp','R08')]}[GAME]
def put(b,dst,rel,src):
  os.makedirs(os.path.dirname(dst),exist_ok=True);open(dst,'wb').write(b);prov.append({'runtime':os.path.relpath(dst,REPO),'sha256':sha(b),'bytes':len(b),'release':rel,'source':src})
def art5(p):return subprocess.run(['git','-C','/home/claude/dabt','show','review/mindlab-vi-claude-art5-r01:'+p],capture_output=True,check=True).stdout
def art5ls(p):return subprocess.run(['git','-C','/home/claude/dabt','ls-tree','--name-only','review/mindlab-vi-claude-art5-r01',p+'/'],capture_output=True,text=True).stdout.split()
def cells_of(d):
  if GAME in('reef','safe'):C=d['cols'];return [divmod(r,C) for r in d['rocks']]
  return None
for src,dst,rel in EXTRA:put(open(f'{A}/{src}','rb').read(),f'{out}/{dst}',rel,src)
for slot,sid,f in lst:
  j=json.load(open(f));d=j['definition'];rec={'dir':'assets/f100/'+sid+'/'}
  if cov.get(sid)=='PRESERVED_LEGACY_NOT_CHANGED':
    k=[i for i in range(1,11) if ART5_ID%i==sid];assert k,sid;th='stage_%02d'%k[0];rec['preserved']=th
    for p in art5ls(f'04_PUZZLES/dragonwar1/{FOLDER}/assets/{th}'):put(art5(p),G+'/'+rec['dir']+os.path.basename(p),f'{UP}_R01 (owner-approved, via ART5 review)',p)
    rec['props']=None;rec['fit']=0.85
  else:
    L=resolve(A,sid,cells_of(d))
    sd=json.load(open(f"{A}/{L['base']}/{sid}/stage_definition.json"));sd=sd.get('definition',sd)
    assert all(sd[k]==d[k] for k in d if k in sd and k not in('id','number','title','leader','visibility')),(sid,'art binding is for another geometry')
    for nm,(p,r) in L['files'].items():put(open(p,'rb').read(),G+'/'+rec['dir']+nm+'.webp',r,os.path.relpath(p,A))
    rec['props']={};fits=set()
    for (r,c),(p,rel,fit,name) in L['props'].items():
      key=str(r*(d.get('cols') or d.get('n'))+c) if GAME in('reef','safe') else f'{r},{c}'
      if name:
        assert name not in('pearl_pedestal','column'),'excluded R07 element'
        if name not in sprites:put(open(p,'rb').read(),out+'/sprites/'+name+'.webp',rel,os.path.relpath(p,A));sprites.add(name)
        rec['props'][key]='assets/f100/sprites/'+name+'.webp'
      else:
        dst=rec['dir']+os.path.basename(p)
        if not os.path.exists(G+'/'+dst):put(open(p,'rb').read(),G+'/'+dst,rel,os.path.relpath(p,A))
        rec['props'][key]=dst
      fits.add(fit)
    rec['fit']=max(fits) if fits else 0.85
  title=j.get('titleAr') or j.get('title')
  if title and title.startswith('مرشح'):title=None  # placeholder candidate name: the picker number is shown instead
  stages.append({'id':sid,'slot':slot,'titleAr':title,'level':d,'art':rec})
open(G+'/f100-stages.mjs','w').write('// FINAL100 — the 20 new stages of this game (DIFFICULTY R01 order'+(', slots 15–20 EXPERT R02' if R2 else '')+'), after the protected original level.\n// level = the delivery definition, played by the unchanged engine.js; art = per-stage runtime files, loaded only when open.\nexport const F100_STAGES=Object.freeze('+json.dumps(stages,ensure_ascii=False)+');\n')
os.makedirs(f'{REPO}/09_QA/FINAL100/{GAME}',exist_ok=True)
json.dump(stages,open(f'{REPO}/09_QA/FINAL100/{GAME}/BANK.json','w'),ensure_ascii=False,indent=1)
json.dump(prov,open(f'{REPO}/09_QA/FINAL100/{GAME}/ASSET_PROVENANCE.json','w'),indent=1,ensure_ascii=False)
print(GAME,len(stages),'stages',len(prov),'files',sum(p['bytes'] for p in prov),'bytes; preserved:',[s['id'] for s in stages if s['art'].get('preserved')])
