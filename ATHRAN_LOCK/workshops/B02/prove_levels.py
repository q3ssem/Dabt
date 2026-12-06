"""Independent exhaustive enumeration of the B02 design candidates; not browser QA."""
import itertools as it,json
from pathlib import Path

L04=[(((0,1),(2,1)),((1,3),(4,1))),(((0,2),(2,2)),((3,3),(4,2))),(((0,2),(5,2)),((2,2),(3,1))),(((5,3),),((1,2),(4,1)))]
def run(pool,clues):
    initial=len(pool); p=pool; counts=[]
    for f in clues:
        p=[x for x in p if f(x)];counts.append(len(p))
    omitted=[sum(all(f(x) for j,f in enumerate(clues) if j!=i) for x in pool) for i in range(len(clues))]
    assert len(p)==1
    return dict(initial_candidates=initial,remaining_after_each_clue=counts,solutions=p,solutions_without_each_clue=omitted)
def eq(x,l,r):return sum(x[k]*d for k,d in l)==sum(x[k]*d for k,d in r)
p4=[x for x in it.permutations(range(1,13),6) if sum(x)==39]
a4=run(p4,[lambda x,l=l,r=r:eq(x,l,r) for l,r in L04])
p5=[]
for t in it.product(range(5),repeat=6):
    if len(set(t))!=5:continue
    for sx in it.combinations(range(6),3):
        s=tuple(int(i not in sx) for i in range(6))
        if len(set(zip(t,s)))==6:p5.append(t+s)
a5=run(p5,[lambda x:x[6]==0,lambda x:x[1]==x[2]+1 and x[7]!=x[8],lambda x:x[3]<x[4] and x[9]!=x[10],lambda x:x[0]+2==x[3] and x[6]!=x[9],lambda x:x[5]==x[1]+1 and x[11]!=x[7]])
def sig(p):
    rows=[sorted((c,i) for i,(r,c) in enumerate(p) if r==k) for k in range(4)]
    cols=[sorted((r,i) for i,(r,c) in enumerate(p) if c==k) for k in range(4)]
    return tuple(x[0][1] if x else -1 for x in rows),tuple(x[0][1] if x else -1 for x in cols)
p6=[]
for comb in it.combinations(it.product(range(4),repeat=2),6):
    if tuple(sum(r==k for r,c in comb) for k in range(4))!=(2,2,1,1):continue
    if tuple(sum(c==k for r,c in comb) for k in range(4))!=(2,2,1,1):continue
    for p in it.permutations(comb):p6.append((p,sig(p)))
a6=run(p6,[lambda x:x[1][1][0]==2,lambda x:3 not in x[1][0] and 3 not in x[1][1],lambda x:x[0][3][0]+1==x[0][4][0],lambda x:x[1][1][2]==4,lambda x:x[1][0][0]==0,lambda x:x[0][5][1]==x[0][2][1]])
report={'status':'LOGIC_TESTED — candidate constraints only','D8':'NOT_CALIBRATED','browser':'NOT_EXECUTED','integration':'NOT_EXECUTED','owner':'PENDING','ml10_04':a4,'ml10_05':a5,'ml10_06':a6}
Path(__file__).with_name('INTERNAL_LOGIC_REPORT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
for k in ['ml10_04','ml10_05','ml10_06']:print(k,report[k]['initial_candidates'],report[k]['remaining_after_each_clue'],report[k]['solutions_without_each_clue'])
