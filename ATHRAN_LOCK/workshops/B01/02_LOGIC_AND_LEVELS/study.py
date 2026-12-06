"""Design-time mathematical verifier only; no game engine, UI or runtime integration."""
from itertools import permutations, product
from collections import deque, Counter
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1]
P=list(permutations(range(5)))
# Receivers A-E, channels 1-5 internally indexed 0-4. Group g energizes g and g+1 mod 5.
PULSE=[(3,0,1),(4,0,1),(1,1,4),(1,2,4),(1,0,3),(2,3,4),(2,2,4),(0,1,2)]
ORDER=[('before',4,1,True),('before',0,3,True),('gap',0,3,1),('gap',1,3,2),('gap',0,2,3)]
def match(p,c):
 g,a,b=c; active={g,(g+1)%5};return (int(p[a] in active)+int(p[b] in active))==1
def ordered(p,c):
 k,a,b,v=c;d=p.index(b)-p.index(a);return (d>0 if k=='before' else abs(d))==v
m=[p for p in P if all(match(p,c) for c in PULSE)];o=[p for p in P if all(ordered(p,c) for c in ORDER)]
assert len(m)==len(o)==1
assert m[0]==(3,0,4,1,2) and o[0]==(2,4,1,0,3)
mc=[sum(all(match(p,c) for c in PULSE[:i]+PULSE[i+1:]) for p in P) for i in range(len(PULSE))]
oc=[sum(all(ordered(p,c) for c in ORDER[:i]+ORDER[i+1:]) for p in P) for i in range(len(ORDER))]
assert all(x>1 for x in mc+oc)
# River: cargo mask and platform mask mark east bank; boat b=0 west, b=1 east.
WEIGHTS=(1,3,2,1);CAP=((3,2),(4,4),(2,3));START=(0,4,0)
def transitions(s):
 c,p,b=s;available=c if b else 15^c
 for k in range(3):
  if (p>>k&1)!=b:continue
  for load in range(16):
   if load&~available:continue
   if sum(WEIGHTS[i] for i in range(4) if load>>i&1)>CAP[k][b]:continue
   if load&1 and k!=0:continue
   if load&2 and load&4:continue
   nc=c^load;np=p^(1<<k);nb=b^1;unattended=nc if b else nc^15
   if unattended&1 and not unattended&8:continue
   if unattended&2 and unattended&(4|8):continue
   yield (nc,np,nb),(k,load)
q=deque([START]);distance={START:0};parents={START:None};ways={START:1};edgecount=0;goals=[]
while q:
 s=q.popleft()
 if s[0]==15 and s[2]==1:goals.append(s)
 for ns,a in transitions(s):
  edgecount+=1
  if ns not in distance:distance[ns]=distance[s]+1;parents[ns]=(s,a);ways[ns]=0;q.append(ns)
  if distance[ns]==distance[s]+1:ways[ns]+=ways[s]
assert goals and START not in goals
short=min(distance[s] for s in goals);assert short==7
terminal=min(goals,key=lambda s:distance[s]);w=[];cur=terminal
while parents[cur]:prev,a=parents[cur];w.append((a,cur));cur=prev
w=list(reversed(w));assert len(w)==7
state=START
for a,ns in w:assert (ns,a) in list(transitions(state));state=ns
# A wet platform with paper; an overload; a missing platform; unsafe departure.
for a in [(1,1),(0,7),(2,0),(0,0)]: assert not any(action==a for _,action in transitions(START)),a
# Atlas coordinates are row southward and column eastward (zero based). L B S W A G.
POINTS=list(product(range(5),repeat=2)); NAMES=['lighthouse','bridge','store','well','archive','gate']
U=[(0,'N'),(1,'E'),(5,'S'),(3,'W')]
C=[(0,3,'dy',2),(2,3,'dy',1),(0,1,'dy',1),(3,4,'diag',True),(0,2,'d',5),(4,5,'row',True),(3,5,'col',True),(0,3,'d',3)]
def rel(k,a,b):
 dy=b[0]-a[0];dx=b[1]-a[1]
 return {'dy':abs(dy),'diag':abs(dx)==abs(dy),'d':abs(dx)+abs(dy),'row':dy==0,'col':dx==0}[k]
def solve(cs,us):
 adj=[[] for _ in NAMES]
 for c in cs:adj[c[0]].append(c);adj[c[1]].append(c)
 ds=[list(POINTS) for _ in NAMES]
 for i,e in us:ds[i]=[p for p in ds[i] if {'N':p[0]==0,'S':p[0]==4,'E':p[1]==4,'W':p[1]==0}[e]]
 sol=[];a={}
 def rec():
  if len(a)==6:sol.append(tuple(a[i] for i in range(6)));return
  opts=[]
  for i in range(6):
   if i in a:continue
   ps=[p for p in ds[i] if p not in a.values() and all((j not in a or rel(k,p,a[j])==v) if i==h else (h not in a or rel(k,a[h],p)==v) for h,j,k,v in adj[i])]
   opts.append((len(ps),i,ps))
  _,i,ps=min(opts,key=lambda x:x[0])
  for p in ps:a[i]=p;rec();del a[i]
 rec();return sol
sol=solve(C,U);assert sol==[((0,1),(1,4),(3,3),(2,0),(4,2),(4,0))]
clue_counts=[len(solve(C[:i]+C[i+1:],U)) for i in range(len(C))]
assert all(x>1 for x in clue_counts)
# official edition contains five exact reconstructed landmarks, excludes well only
actual=dict(zip(NAMES,sol[0]));official={k:v for k,v in actual.items() if k!='well'};assert set(actual)-set(official)=={'well'}
report={'status':'DESIGN_STUDY_NOT_RUNTIME_TEST','ml10_01':{'mapping_candidates':len(P),'sequence_candidates':len(P),'combined_candidates':len(P)**2,'valid_combination_count':len(m)*len(o),'mapping':m[0],'sequence':o[0],'mapping_clues':PULSE,'sequence_clues':ORDER,'solutions_if_mapping_clue_removed':mc,'solutions_if_order_clue_removed':oc},'ml10_02':{'start':START,'weights':WEIGHTS,'capacity_by_platform_and_departure_bank':CAP,'reachable_states':len(distance),'directed_legal_transitions':edgecount,'goal_states':len(goals),'shortest_crossings':short,'shortest_paths':sum(ways[g] for g in goals if distance[g]==short),'witness':w,'rejected_examples':4,'difficulty':'UNVERIFIED'},'ml10_03':{'coordinates':'row southward, column eastward; 0-based','edge_clues':U,'relational_clues':C,'solutions':len(sol),'solutions_when_relational_clue_removed':clue_counts,'witness':actual,'official':official,'missing':'well'}}
(ROOT/'09_TEST_REPORTS'/'DESIGN_LOGIC_VERIFICATION.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
print(json.dumps(report,indent=2,ensure_ascii=False))
# Enhanced candidate: berth occupancy is a resource, empty boat may cross alone.
# 0 W sheltered/shallow,1 W deep,2 E sheltered/shallow,3 E deep. Three platforms D,W,N.
PLATFORM_CAP=(3,4,2);DOCK_CAP=(2,4,2,4);ENHANCED_START=(0,(2,0,1),0)
def safe(mask):return not (mask&1 and not mask&8) and not (mask&2 and mask&4)
def enhanced_edges(s):
 c,pos,b=s;av=c if b else c^15;dest=next(x for x in range(4) if x not in pos)
 if safe(av):yield (c,pos,b^1),(-1,0,-1,-1)
 if dest//2==b:return
 for k,src in enumerate(pos):
  if src//2!=b:continue
  for load in range(16):
   if load&~av or sum(WEIGHTS[i] for i in range(4) if load>>i&1)>min(PLATFORM_CAP[k],DOCK_CAP[src],DOCK_CAP[dest]):continue
   if load&1 and k!=0:continue
   if load&2 and load&4:continue
   if not safe(av^load):continue
   np=list(pos);np[k]=dest
   yield (c^load,tuple(np),b^1),(k,load,src,dest)
q=deque([ENHANCED_START]);d={ENHANCED_START:0};par={ENHANCED_START:None};ways={ENHANCED_START:1};g=[];e=0
while q:
 s=q.popleft()
 if s[0]==15 and s[2]==1:g.append(s)
 for ns,a in enhanced_edges(s):
  e+=1
  if ns not in d:d[ns]=d[s]+1;par[ns]=(s,a);ways[ns]=0;q.append(ns)
  if d[ns]==d[s]+1:ways[ns]+=ways[s]
shortest=min(d[s] for s in g);assert shortest==7 and len(d)==138
best=min(g,key=lambda s:d[s]);ew=[];s=best
while par[s]:p,a=par[s];ew.append((a,s));s=p
ew=ew[::-1];s=ENHANCED_START
for a,ns in ew:assert (ns,a) in list(enhanced_edges(s));s=ns
assert s[0]==15 and s[2]==1
# Every reachable state either already solved or can reach a goal: reverse reachability.
rev={s:[] for s in d}
for s in d:
 for ns,_ in enhanced_edges(s):rev[ns].append(s)
back=set(g);q=deque(g)
while q:
 for s in rev[q.popleft()]:
  if s not in back:back.add(s);q.append(s)
report['ml10_02']['enhanced_candidate']={'selected_for_review':True,'start':ENHANCED_START,'platform_capacity':PLATFORM_CAP,'dock_capacity':DOCK_CAP,'reachable_states':len(d),'directed_legal_transitions':e,'goal_states':len(g),'states_without_route_to_goal':len(d)-len(back),'shortest_crossings':shortest,'shortest_paths':sum(ways[x] for x in g if d[x]==shortest),'witness':ew}
(ROOT/'09_TEST_REPORTS'/'DESIGN_LOGIC_VERIFICATION.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
print('Enhanced river:',json.dumps(report['ml10_02']['enhanced_candidate'],ensure_ascii=False))
