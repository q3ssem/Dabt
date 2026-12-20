# FINAL100 r02 (owner decision: new design for every stage, old design removed). Deletes the given old art files of one
# game only after proving that no code, style, template or host file still names them (generated manifests, the
# registry entry being edited and QA evidence excepted), then removes them from the registry asset list.
# usage: drop_old.py <runtimeId> <folder> <relative path or dir under assets/> ...
import json,os,subprocess,sys
REPO='/home/claude/f100';gid,folder,items=sys.argv[1],sys.argv[2],sys.argv[3:]
G=f'04_PUZZLES/dragonwar1/{folder}/assets/'
files=[]
for it in items:
  p=REPO+'/'+G+it
  if os.path.isdir(p):files+=[os.path.relpath(os.path.join(d,f),REPO) for d,_,fs in os.walk(p) for f in fs]
  elif os.path.isfile(p):files.append(G+it)
  else:sys.exit('missing '+it)
assert files and not any('/f100/' in f or '/experience/' in f for f in files)
SKIP=('01_HANDOFF','ATHRAN_FINAL_LOCK','MANIFEST','PUZZLE_REGISTRY.json','09_QA/','sw.js','GENERATION','EXPERIENCE_REGISTRY')
bad=[]
for f in files:
  name=f.split('/assets/',1)[1]
  out=subprocess.run(['git','-C',REPO,'grep','-n','-F',name,'--','*.mjs','*.js','*.css','*.html','*.json'],capture_output=True,text=True).stdout
  def real(l):
    path,txt=l.split(':',1)[0],l.split(':',2)[-1]
    if any(k in path for k in SKIP):return False
    # with DATA_TOKENS=1: names inside the protected level data (hazard kinds, an unused paper field) are data, not loads;
    # checked by hand for each game before use.
    if os.environ.get('DATA_TOKENS')=='1' and path.endswith(('definition.mjs','level.json')):return False
    if f in txt:return True  # the full old path, anywhere
    if not path.startswith(f'04_PUZZLES/dragonwar1/{folder}/'):return False  # other games' own files of the same name
    if 'assets/'+name in txt:return txt.count('assets/'+name)>txt.count('f100/'+name)+txt.count('f100/shared/'+name)
    bare=any(q+name in txt for q in ("'",'"','(','`'))
    return bare and not any(k in txt for k in ('fa.dir','ART.dir','.dir+','f100/'))
  hits=[l for l in out.splitlines() if real(l)]
  if hits:bad.append((f,hits[:3]))
if bad:
  for b in bad:print('STILL REFERENCED',b[0],[h[:160] for h in b[1]])
  sys.exit(1)
subprocess.run(['git','-C',REPO,'rm','-q','--']+files,check=True)
rp=REPO+'/04_PUZZLES/PUZZLE_REGISTRY.json';r=json.load(open(rp));e=[x for x in r['puzzles'] if x['id']==gid][0]
before=len(e['assets']);e['assets']=[a for a in e['assets'] if a not in set(files)]
json.dump(r,open(rp,'w'),indent=2,ensure_ascii=False);open(rp,'a').write('\n')
log=REPO+'/09_QA/FINAL100/DELETED_OLD_DESIGN.txt'
open(log,'a').write(''.join(f'{gid}\t{f}\n' for f in files))
print(gid,'deleted',len(files),'files; registry',before,'->',len(e['assets']))
