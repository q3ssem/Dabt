# run it from this folder. The rulers with real lengths and angles, apart from rules.js: is every move of every place the same, and is the least the same
import json,subprocess,math
from collections import deque
B=json.loads(subprocess.check_output(['node','-e',"import('./boards.js').then(m=>console.log(JSON.stringify(m.default)))"]))
W=7;h=math.sqrt(3)/2
P=lambda c:((c%W)+.5*((c//W)&1),(c//W)*h)
def dseg(p,a,b):
    dx,dy=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));return math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy)
def cross(a,b,c,d):
    o=lambda p,q,r:(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return o(a,b,c)*o(a,b,d)<-1e-9 and o(c,d,a)*o(c,d,b)<-1e-9
E=1e-6
for n,b in enumerate(B):
    H=P(b['hole']);R=b['rulers'];pts={(round(P(c)[0],3),round(P(c)[1],3)) for c in range(56)}
    end=lambda p,a,L:(p[0]+L*math.cos(a),p[1]+L*math.sin(a))
    def clash(p,a,i,s):
        L=R[i]['len'];q=end(p,a,L)
        for g in b['pegs']:
            if dseg(P(g),p,q)<E:return True
        for j,r in enumerate(R):
            if j==i:continue
            u=P(r['rail'][s[2*j]]);v=end(u,s[2*j+1]*math.pi/3,r['len'])
            if math.dist(q,H)<E and math.dist(v,H)<E and not(dseg(u,p,q)<E or dseg(p,u,v)<E):continue
            if cross(p,q,u,v) or min(dseg(u,p,q),dseg(v,p,q),dseg(p,u,v),dseg(q,u,v))<E:return True
        return False
    on=lambda p:(round(p[0],3),round(p[1],3)) in pts
    def mv(s):
        o=[]
        for i,r in enumerate(R):
            k,d=s[2*i],s[2*i+1]
            for z in(-1,1):
                q=k
                while 0<=q+z<len(r['rail']):
                    A,C=P(r['rail'][q]),P(r['rail'][q+z])
                    if not on(end(C,d*math.pi/3,r['len'])) or any(clash((A[0]+(C[0]-A[0])*t/12,A[1]+(C[1]-A[1])*t/12),d*math.pi/3,i,s) for t in range(1,13)):break
                    q+=z
                    if q in r['stops']:o.append((i,0,q))
            p=P(r['rail'][k]);T=set()
            for z in(-1,1):
                e=d
                for _ in range(5):
                    if not on(end(p,(e+z)*math.pi/3,r['len'])) :break
                    def insec(c,L=r['len']):
                        dx,dy=c[0]-p[0],c[1]-p[1];m=math.hypot(dx,dy)
                        if m>L+E or m<E:return False
                        a=((math.atan2(dy,dx)-e*math.pi/3)*z)%(2*math.pi);return E<a<math.pi/3-E
                    # what a thin ruler touches only for an instant between two samples: every peg and every end of another inside the slice
                    if any(insec(P(c)) for c in b['pegs']) or any(insec(P(q['rail'][s[2*j]])) or insec(end(P(q['rail'][s[2*j]]),s[2*j+1]*math.pi/3,q['len'])) for j,q in enumerate(R) if j!=i):break
                    if any(clash(p,(e+z*t/60)*math.pi/3,i,s) for t in range(1,61)):break
                    e=(e+z)%6;T.add(e)
            o+=[(i,1,e) for e in T if e!=d]
        return sorted(set(o))
    s0=tuple(x for r in R for x in r['at']);D={s0:0};q=deque([s0]);least=None;wins=0
    while q:
        s=q.popleft()
        if all(math.dist(end(P(r['rail'][s[2*i]]),s[2*i+1]*math.pi/3,r['len']),H)<E for i,r in enumerate(R)):
            wins+=1;least=least or D[s]
        for i,w,t in mv(s):
            u=list(s);u[2*i+w]=t;u=tuple(u)
            if u not in D:D[u]=D[s]+1;q.append(u)
    js=json.loads(subprocess.check_output(['node','-e',"Promise.all([import('./rules.js'),import('./boards.js')]).then(([R,b])=>{const st=b.default[%d],o={},q=[R.fresh(st)];o[q[0]]=1;for(const s of q){const M=R.moves(st,s);o[s]=M.map(m=>m.m.join());for(const m of M)if(!(m.s in o)){o[m.s]=1;q.push(m.s)}}console.log(JSON.stringify(o))})"%n]))
    diff=sum(sorted(js.get(','.join(map(str,s)),['?']))!=sorted(','.join(map(str,m)) for m in mv(s)) for s in D)
    print('rulers',n,'least',least,'written',b['par'],'wins',wins,'places',len(D),len(js),'places whose moves differ',diff,flush=True)
