from pathlib import Path
BASE = Path(__file__).resolve().parent
from itertools import combinations,product,permutations
from collections import Counter,deque
import random,json
# Station 22: balanced placement. Each of five fragments appears in exactly two distinct towers.
pairs=list(combinations(range(5),2))
states=[s for s in product(pairs,repeat=5) if all(v==2 for v in Counter(x for p in s for x in p).values()) and len(set(x for p in s for x in p))==5]
print('network states',len(states))
# represent each fragment by set of towers; evaluate receiver constraints as masks
masks=[tuple(sum(1<<i for i,p in enumerate(s) if f in p) for f in range(5)) for s in states]
# target not simply ordered cycle, but tower graph is cycle with irregular labels.
target=((0,3),(1,4),(0,2),(2,4),(1,3)); ti=states.index(target); tm=masks[ti]
# receiver can reach 3 or 4 towers; each requested fragment must survive arbitrary one tower failure.
options=[]
for n in [3,4]:
 for reach in combinations(range(5),n):
  rm=sum(1<<i for i in reach)
  eligible=[f for f in range(5) if tm[f]&rm==tm[f]]
  for demand in combinations(eligible,2):
   matching={i for i,m in enumerate(masks) if all(m[f]&rm==m[f] for f in demand)}
   options.append((reach,demand,matching))
# Random 5 distinct reception sets, ideally all fragments requested at least once, isolate unique solution
rng=random.Random(823); best=None
for _ in range(30000):
 chosen=rng.sample(options,5)
 if len({c[0] for c in chosen})<5 or len({f for c in chosen for f in c[1]})<5:continue
 remaining=set.intersection(*(c[2] for c in chosen))
 score=len(remaining)
 if best is None or score<best[0]:best=(score,chosen)
 if score==1 and all(len(set.intersection(*(c[2] for j,c in enumerate(chosen) if j!=k)))>1 for k in range(5)):break
else:chosen=best[1]
counts=[len(set.intersection(*(c[2] for j,c in enumerate(chosen) if j!=k))) for k in range(5)]
valid=set.intersection(*(c[2] for c in chosen))
print('network', [(c[0],c[1]) for c in chosen], 'solutions',len(valid),'without each',counts)
assert len(valid)==1
# Independent exhaustive failure simulation for the selected state (including no failure)
for missing in [-1,*range(5)]:
 for reach,demand,_ in chosen:
  observed={f for i in reach if i!=missing for f in target[i]}
  assert set(demand)<=observed
out={'network':{'balanced_configurations':len(states),'receivers':[{'towers':r,'fragments':d} for r,d,_ in chosen],'solutions':len(valid),'without_each_clue':counts,'witness':target,'failure_cases':30}}
open(BASE/'network.json','w').write(json.dumps(out,indent=2))
# Station 23: load-bearing collars. A/B/C each supports a subset of four bearings.
# Permanent bridges X,Y carry independent read loads. A long and a short temporary brace.
collars=[3,6,12]; bridges=[5,10]; long=[0,3,6,12]; short=[0,1,2,4,8]
# X can be mounted only when A,C are gone; Y when B gone. Supports may be moved only as remove + insert.
start=(7,0,0,0)
def stable(s):
 c,b,l,q=s
 return (sum([]) if False else ( (collars[0] if c&1 else 0)|(collars[1] if c&2 else 0)|(collars[2] if c&4 else 0)|(bridges[0] if b&1 else 0)|(bridges[1] if b&2 else 0)|long[l]|short[q]))==15
def neigh(s):
 c,b,l,q=s
 for i in range(3):
  # reversible collar, as long as its installation corridor is not occupied by bridge
  if not ((i in (0,2) and b&1) or (i==1 and b&2)):
   t=(c^(1<<i),b,l,q)
   if stable(t):yield ('collar',i,not bool(c&(1<<i))),t
 for i,block in [(0,5),(1,2)]:
  if not c&block:
   t=(c,b^(1<<i),l,q)
   if stable(t):yield ('bridge',i,not bool(b&(1<<i))),t
 for k,arr in [(2,long),(3,short)]:
  if s[k]: opts=[0]
  else:opts=range(1,len(arr))
  for j in opts:
   # braces occupy separate mechanical bearing surfaces (no overlap)
   if k==2 and long[j]&short[q]:continue
   if k==3 and short[j]&long[l]:continue
   t=list(s);t[k]=j;t=tuple(t)
   if stable(t):yield ('brace',k,j),t
end=(0,3,0,0)
Q=deque([start]); prev={start:None}; dist={start:0}; ways={start:1}
while Q:
 s=Q.popleft()
 for action,t in neigh(s):
  if t not in prev:prev[t]=(s,action);dist[t]=dist[s]+1;ways[t]=ways[s];Q.append(t)
  elif dist[t]==dist[s]+1:ways[t]+=ways[s]
assert end in prev
w=[];s=end
while prev[s]: p,a=prev[s];w.append({'action':a,'state':s});s=p
w.reverse()
print('mechanical reachable',len(prev),'min steps',dist[end],'shortest solutions',ways[end], 'witness',w)
out['mechanical']={'reachable_states':len(prev),'minimum_actions':dist[end],'shortest_paths':ways[end],'start':start,'goal':end,'witness':w}
# Station 24: 5 vows permanently identified, each can turn to one of two lawful-looking policy profiles.
# Model: roles public=0, author=1, editor=2, independent keeper=3.
# Each token has two distinct profiles: permission mask (roles), dependency origin (0-4), archive zones (bit mask).
# Socket order READ, PROPOSE, REVIEW, APPEND, STORE; roles/zone rule checks evaluate scenarios not a hidden permutation.
# Generate deterministic profiles with meaningful attributes and search all legal arrangements.
# Each profile: roles bitmask, provenance group, append_only, physical copy zone mask.
profiles=[[(15,0,False,1),(6,1,True,3)],[(6,0,True,2),(12,2,False,1)],[(8,1,False,2),(10,0,True,3)],[(4,2,True,3),(15,1,False,1)],[(12,2,True,3),(8,0,False,2)]]
# profiles don't identify correct socket individually; each operation's semantics are public.
# READ any role, PROPOSE authors + editors but not public, REVIEW at least editor/keeper, APPEND editor/keeper only append-only, STORE 2 distinct zones.
# Proposed source group must differ from reviewer, reviewer from append origin, store from propose; independent reviewer available for any proposer.
def law(p):
 r,pr,rv,ap,st=p
 return [r[0]==15,pr[0]&6==6 and not pr[0]&1, bool(rv[0]&8) and not rv[0]&1, bool(ap[0]&4) and not ap[0]&3 and ap[2], st[3]==3,pr[1]!=rv[1],rv[1]!=ap[1],st[1]!=pr[1], all(any(rv[0]&(1<<reviewer) and reviewer!=author for reviewer in range(4)) for author in range(4) if pr[0]&(1<<author))]
allconfigs=[(order,faces) for order in permutations(range(5)) for faces in product(range(2),repeat=5)]
def evaluate(c):return law([profiles[i][f] for i,f in zip(*c)])
valid=[c for c in allconfigs if all(evaluate(c))]
print('oath configs',len(allconfigs),'valid',len(valid),valid[:10])
out['oath']={'profiles':profiles,'configurations':len(allconfigs),'solutions':len(valid),'witnesses':valid}
open(BASE/'research_results.json','w').write(json.dumps(out,indent=2))
