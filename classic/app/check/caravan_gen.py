# Draft generator for stops 5 to 8 of the caravan (R02): finds stages and proves them. python3 check/caravan_gen.py 5b|6|7|7b|8
import random,itertools,sys
from collections import deque
R=random.Random(int(sys.argv[2]) if len(sys.argv)>2 else 7)
# ---- 5 (new): the braid. an end strand goes inwards to a slot; the old marks must match
def braid(n,rows,flip,marks,tries):
    mv=[('L',k) for k in range(1,n-1)]+[('R',k) for k in range(1,n-1)]
    def step(p,f,m):
        p=list(p)
        if m[0]=='L':x=p.pop(0);p.insert(m[1],x)
        else:x=p.pop();p.insert(n-1-m[1],x)
        return tuple(p),(f^1 if x==flip else f)
    def show(p,f):return tuple((x if x!=flip else (x if not f else n)) for x in p)
    best=None
    for _ in range(tries):
        s=[R.choice(mv) for _ in range(rows)];p,f=tuple(range(n)),0;T=[]
        for m in s:p,f=step(p,f,m);T.append(show(p,f))
        K=[(r,c) for r in range(rows) for c in range(n) if r>=1];R.shuffle(K);keep=K[:marks]
        by={}
        for r,c in keep:by.setdefault(r,[]).append((c,T[r][c]))
        nodes=[0];sol=[];w=[0]*rows
        def go(r,p,f,h):
            if len(sol)>1:return
            if r==rows:sol.append(h);return
            for m in mv:
                q,g=step(p,f,m);v=show(q,g)
                if all(v[c]==x for c,x in by.get(r,())):nodes[0]+=1;w[r]+=1;go(r+1,q,g,h+[m])
        go(0,tuple(range(n)),0,[])
        if len(sol)==1 and (not flip or any((T[r][c] in(flip,n)) for r,c in keep)):
            if best is None or nodes[0]>best[0]:best=(nodes[0],s,sorted((r,c,T[r][c]) for r,c in keep),w[:])
    return best
# ---- 6: hollows on a wall, a knock at the corner of four stones
def echo(H,W,pairs,tries,hard):
    best=None
    for _ in range(tries):
        cells=[(r,c) for r in range(H) for c in range(W)];P=[]
        if pairs:
            for _ in range(pairs):
                r,c=R.choice([(r,c) for r in range(H) for c in range(W-1)])
                if all((r,c) not in q and (r,c+1) not in q for q in P):P.append(((r,c),(r,c+1)))
        unit={};U=[]
        for c in cells:
            q=next((q for q in P if c in q),None)
            if q and q[1]==c:unit[c]=unit[q[0]]
            else:unit[c]=len(U);U.append(c)
        h=[R.random()<.45 for _ in U];K=[]
        for r in range(H-1):
            for c in range(W-1):
                u=frozenset(unit[x] for x in((r,c),(r,c+1),(r+1,c),(r+1,c+1)));k=sum(h[i] for i in u)
                if not hard or 0<k<len(u):K.append(((r,c),u,k))
        def sols(K,lim=2):
            out=[];a=[None]*len(U);by=[[] for _ in U]
            for i,(_,u,k) in enumerate(K):
                for x in u:by[x].append(i)
            if any(not b for b in by):return 9
            def go(i):
                if len(out)>=lim:return
                if i==len(U):out.append(1);return
                for v in(0,1):
                    a[i]=v
                    if all((lambda u,k:sum(a[x] or 0 for x in u)<=k<=sum(1 if a[x] is None else a[x] for x in u))(K[j][1],K[j][2]) for j in by[i]):go(i+1)
                    a[i]=None
            go(0);return len(out)
        if sols(K)!=1:continue
        order=K[:];R.shuffle(order)
        for x in order:
            if sols([y for y in K if y!=x])==1:K.remove(x)
        # how far does one knock at a time go, then two together
        a=[None]*len(U);one=two=0
        def run():
            for _,u,k in K:
                f=[x for x in u if a[x] is None];s=k-sum(a[x] or 0 for x in u)
                if f and s in(0,len(f)):
                    for x in f:a[x]=int(s>0)
                    return len(f)
            return 0
        while None in a:
            q=run()
            if q:one+=q;continue
            hit=False
            for x in range(len(U)):
                if a[x] is not None:continue
                for v in(0,1):
                    sv=a[:];a[x]=v;ok=all(sum(a[y] or 0 for y in u)<=k<=sum(1 if a[y] is None else a[y] for y in u) for _,u,k in K)
                    while ok and run():ok=all(sum(a[y] or 0 for y in u)<=k<=sum(1 if a[y] is None else a[y] for y in u) for _,u,k in K)
                    a[:]=sv
                    if not ok:a[x]=1-v;two+=1;hit=True;break
                if hit:break
            if not hit:break
        if None in a:continue
        if best is None or (two,-len(K))>(best[0],-len(best[4])):best=(two,H,W,P,[(p,k) for p,_,k in K],[U[i] for i in range(len(U)) if h[i]])
    return best
# ---- 7: the sand
def sand(shape,N,bar,tries):
    """shape: cells in every row from the top. the first row is where sand is poured"""
    best=None
    for _ in range(tries):
        rows=[];i=0
        for n in shape:rows.append(list(range(i,i+n)));i+=n
        base=[0]*i;L=len(shape)
        for r,q in enumerate(rows):
            for x in q:base[x]=(L-1-r)*2+R.choice((0,0,1)) if r else (L-1)*2+2
        out=[[] for _ in range(i)]
        for r in range(L-1):
            a,b=rows[r],rows[r+1]
            for k,x in enumerate(a):
                near=sorted(b,key=lambda y:abs((b.index(y)+.5)/len(b)-(k+.5)/len(a)))[:R.choice((1,2,2))];R.shuffle(near);out[x]=near
        if any(not any(y in out[x] for x in rows[r]) for r in range(L-1) for y in rows[r+1]):continue
        ed=[(x,y) for x in range(i) for y in out[x] if x not in rows[0]];B=R.choice(ed) if bar and ed else None
        def drop(h,x):
            while 1:
                o=[y for y in out[x] if h[x]-h[y]>=(2 if (x,y)==B else 1)]
                if not o:break
                x=min(o,key=lambda y:(h[y],out[x].index(y)))
            h=list(h);h[x]+=1;return tuple(h)
        lay={tuple(base):1}
        for _ in range(N):
            nx={}
            for h,c in lay.items():
                for x in rows[0]:
                    g=drop(h,x);nx[g]=nx.get(g,0)+c
            lay=nx
        tot=len(rows[0])**N
        good=[(c,h) for h,c in lay.items() if all(h[x]==base[x] for x in rows[0]) and sum(h[x]>base[x] for x in range(i))>=min(5,i-len(rows[0])-1)]
        if bar and B:pass
        for c,h in good:
            sc=(len(lay),-c)
            if best is None or c/tot<best[0] or(c/tot==best[0] and len(lay)>best[1]):best=(c/tot,len(lay),c,shape,base,out,B,[a-b for a,b in zip(h,base)])
    return best
# ---- 8 (new): boards with windows; silt climbs through them and rides along
def boards(nr,cols,items,stops,drain,tries,cap=60000):
    best=None
    for _ in range(tries):
        win=[]
        for r in range(nr):win.append(tuple(sorted(R.sample(range(3),R.choice((1,2,2))))))
        home=tuple(R.randrange(stops) for _ in range(nr));bad=set()
        if drain:
            r=R.randrange(nr);v=[x for x in range(stops) if x!=home[r]];bad={(r,R.choice(v))}
        start=tuple(sorted(R.sample(range(cols),items)));ex=R.randrange(cols)
        # item: -1 out, or (row,col) as number; row 0 = pit below the boards
        st=(home,tuple(c for c in start));goal=(home,(-1,)*items)
        def nb(s):
            p,it=s;o=[];occ=set(it)
            for r in range(nr):
                for d in(-1,1):
                    q=p[r]+d
                    if not 0<=q<stops or (r,q) in bad:continue
                    o.append((p[:r]+(q,)+p[r+1:],tuple(sorted(x+d if x>=0 and x//cols==r+1 else x for x in it))))
            for x in set(it):
                if x<0:continue
                r,c=divmod(x,cols)
                if r<nr:
                    y=x+cols
                    if (c-p[r]) in win[r] and y not in occ:o.append((p,tuple(sorted([y]+[z for z in it if z!=x]))))
                elif c==ex:o.append((p,tuple(sorted([-1]+[z for z in it if z!=x]))))
                if r>1 and (c-p[r-2]) in win[r-2] and x-cols not in occ:o.append((p,tuple(sorted([x-cols]+[z for z in it if z!=x]))))
            return o
        D={st:0};q=deque([st])
        while q and len(D)<cap:
            s=q.popleft()
            if s==goal:break
            for t in nb(s):
                if t not in D:D[t]=D[s]+1;q.append(t)
        if goal in D and (best is None or D[goal]>best[0]):best=(D[goal],len(D),win,home,start,ex,bad)
    return best
w=sys.argv[1]
if w=='5':
    print(braid(4,6,None,4,3000));print(braid(5,7,None,6,3000));print(braid(5,8,2,7,3000))
if w=='6':
    print(echo(4,3,0,4000,False));print(echo(5,4,0,4000,True));print(echo(5,5,2,2500,True))
if w=='7':
    print(sand((2,2,3),5,False,4000));print(sand((3,3,4),7,False,1500));print(sand((3,4,4),8,True,800))
if w=='8':
    for a in((2,5,2,3,False,400),(3,5,2,3,False,300),(3,5,3,3,True,200)):print(boards(*a))
if w=='5b':
    for a in((4,6,None,8,20000),(5,7,None,11,20000),(5,8,2,13,12000)):print(braid(*a),flush=True)
if w=='7b':
    for s in((2,3,3),(2,3,4)):print(sand(s,6,False,4000),flush=True)
if w=='8b':
    print(boards(2,5,2,3,False,300))
