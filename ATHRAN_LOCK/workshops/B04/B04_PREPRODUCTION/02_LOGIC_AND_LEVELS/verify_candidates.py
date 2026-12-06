"""Independent draft design verifier, NOT production driver."""
import itertools, json, collections
from pathlib import Path
HERE=Path(__file__).parent
# All input patterns, independently evaluate intended outputs.
inputs=list(itertools.product([False,True], repeat=6))
keys=['R1','R2','W1','W2','A','I']; full=(1<<64)-1
m={k:sum(1<<i for i,x in enumerate(inputs) if x[j]) for j,k in enumerate(keys)}
m.update({'NC-I':full^m['I'],'ON':full,'OFF':0})
read=m['R1']|m['R2']; write=m['W1']&m['W2']&m['A']&m['NC-I']
# Copper track sockets; contacts may be open, substituted, or correctly routed.
slots=[(0,1,['R1','W1','OFF']),(1,3,['ON','R2','OFF']), (0,2,['R2','W2','OFF']), (2,3,['ON','R1','OFF']), (0,4,['W1','R1','OFF']), (4,5,['W2','R2','OFF']), (5,6,['A','ON','OFF']), (6,7,['NC-I','ON','OFF']), (2,5,['ON','R1','OFF']), (4,3,['ON','W2','OFF'])]
# Bidirectional reachability on each truth-table row in parallel; no hard-coded win state.
def circuit(cfg):
 reach=[full]+[0]*7
 for _ in range(8):
  before=reach[:]
  for (a,b,_),k in zip(slots,cfg):
   mask=m[k]; reach[a]|=reach[b]&mask; reach[b]|=reach[a]&mask
  if reach==before:break
 return reach[3],reach[7]
sol10=[]
for cfg in itertools.product(*(s[2] for s in slots)):
 if circuit(cfg)==(read,write):sol10.append(cfg)
assert sol10 and circuit(['OFF']*10)!=(read,write)
# 11 discrete split network. All quantities are puzzle-unit model, not real fluid simulation.
def flow(a,x,y,c,spill):
 b=18-a; ra=a-x-c; rb=b-y-spill
 if min(a,b,x,y,c,ra,rb,spill)<0:return None
 if a>11 or b>11 or x>6 or y>6 or c>3 or ra>3 or rb>5 or spill>2:return None
 # Cross regulator: calibrated level difference; independent operating modes not simulated.
 if c!=a+2-b:return None
 return [x,y+c,ra,rb,spill]
sol11=[]; legal11=0
for v in itertools.product(range(7,12),range(7),range(7),range(4),range(3)):
 out=flow(*v)
 if out is not None:legal11+=1
 if out==[5,7,2,4,0]:sol11.append(v)
assert len(sol11)==1 and flow(7,0,0,0,0)!=[5,7,2,4,0]
# 12 ice graph. S=12, G=3 are safe. Travel weight 1 before pickup, 2 after pickup.
base=(2,1,1,0,2,2,3,-1,1,3,1,2,0,-1,2,2); S=12; G=3
adj=lambda p: [i for i in range(16) if abs(p//4-i//4)+abs(p%4-i%4)==1 and base[i]>=0]
def ice(limit):
 start=(S,False,base,0); q=collections.deque([start]); prev={start:None}; end=None
 while q:
  st=q.popleft(); p,loaded,cap,used=st
  if p==S and loaded:end=st;break
  for n in adj(p):
   weight=2 if loaded else 1
   if n not in (S,G) and cap[n]<weight:continue
   nxt=list(cap)
   if n not in (S,G):nxt[n]-=weight
   ns=(n,loaded or n==G,tuple(nxt),used)
   if ns not in prev:prev[ns]=(st,['move',n]);q.append(ns)
  if used<limit:
   for n in adj(p):
    if n in (S,G):continue
    nxt=list(cap);nxt[n]+=2;ns=(p,loaded,tuple(nxt),used+1)
    if ns not in prev:prev[ns]=(st,['support',n]);q.append(ns)
 if end is None:return {'solvable':False,'visited':len(prev)}
 actions=[]
 while prev[end] is not None:
  end,a=prev[end];actions.append(a)
 return {'solvable':True,'visited':len(prev),'witness':actions[::-1]}
# Replay legality is inherent in BFS transitions; verify support budget necessity by separate runs.
r12=[ice(i) for i in range(3)]
assert not r12[0]['solvable'] and not r12[1]['solvable'] and r12[2]['solvable']
report={'status':'DRAFT_LOGIC_STUDY_NOT_PRODUCTION','10':{'configurations':3**10,'truth_rows_per_configuration':64,'valid_configurations':len(sol10),'witness':sol10[0],'slots':slots},'11':{'configurations':5*7*7*4*3,'legal_configurations':legal11,'valid_configurations':len(sol11),'witness':sol11[0]},'12':{'capacity':base,'start':S,'archive':G,'support_runs':r12},'limitations':['D8 uncalibrated','Not a runtime driver','No browser play or integration','Candidate rule extensions pending owner review']}
(HERE/'INTERNAL_WITNESS_AND_RESULTS.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps(report,ensure_ascii=False))
