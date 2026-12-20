# FINAL100 host patch for one game: stage order (protected stages first, then the new bank) and the registry
# asset list (adds every runtime file under the game's assets/f100). Usage: host_patch.py <runtimeId> <folder> <order.json>
import json,os,re,sys
REPO='/home/claude/f100';gid,folder,orderf=sys.argv[1],sys.argv[2],sys.argv[3]
order=json.load(open(orderf))
p=REPO+'/03_APPLICATION/ui/stage-policy.js';s=open(p).read()
pre='export const STAGE_CONFIG=Object.freeze(';i=s.index(pre)+len(pre);j=s.index(');',i);cfg=json.loads(s[i:j])
if gid not in cfg:  # a single-level game becomes a stage family: same picker and the existing sequential unlock
  cfg[gid]={'action':'stage','active':'active','proof':'completed','order':[],'wrapped':True}
old=cfg[gid]['order']
assert order[:len(old)]==old,('protected order must stay first and unchanged',old)
assert len(set(order))==len(order)
cfg[gid]['order']=order
open(p,'w').write(s[:i]+json.dumps(cfg,ensure_ascii=False,separators=(',',':'))+s[j:])
rp=REPO+'/04_PUZZLES/PUZZLE_REGISTRY.json';r=json.load(open(rp))
e=[x for x in r['puzzles'] if x['id']==gid][0]
add=sorted(os.path.relpath(os.path.join(d,f),REPO) for d,_,fs in os.walk(REPO+'/04_PUZZLES/dragonwar1/'+folder+'/assets/f100') for f in fs)
e['assets']=sorted(set(e['assets'])|set(add))
json.dump(r,open(rp,'w'),indent=2,ensure_ascii=False);open(rp,'a').write('\n')
print(gid,'order',len(old),'->',len(order),'assets +',len(add))
