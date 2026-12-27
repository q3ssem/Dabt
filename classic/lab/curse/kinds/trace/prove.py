# run it from this folder. The trace told again from its words, apart from rules.js
import json,subprocess
from collections import deque
J=lambda c:json.loads(subprocess.check_output(['node','-e',c]))
B=J("import('./boards.js').then(m=>console.log(JSON.stringify(m.default)))")
for n,b in enumerate(B):
    N=len(b['need']);Pr=b['prints']
    def cols(s):
        C=[set() for _ in range(N)]
        for p,x in zip(Pr,s):
            for k,t in enumerate(p['teeth']):
                if t!='.':C[x+k].add(t)
        return C
    def legal(s):
        if any(x<0 or x+len(p['teeth'])>N for p,x in zip(Pr,s)):return False
        for i in range(len(Pr)):
            for j in range(i):
                if Pr[i]['row']==Pr[j]['row'] and s[i]<s[j]+len(Pr[j]['teeth']) and s[j]<s[i]+len(Pr[i]['teeth']):return False
        return not any(len(c)==2 and b['need'][k] in 'udo' for k,c in enumerate(cols(s)))
    good=lambda s:all(w=='.' or (c=={w} if w in 'ud' else not c) for w,c in zip(b['need'],cols(s)))
    s0=tuple(p['at'] for p in Pr);assert legal(s0);D={s0:0};q=deque([s0]);W=[]
    while q:
        s=q.popleft()
        if good(s):W.append((D[s]+1,s))
        for i in range(len(s)):
            for z in(-1,1):
                u=list(s)
                while True:
                    u[i]+=z
                    if not legal(u):break
                    t=tuple(u)
                    if t not in D:D[t]=D[s]+1;q.append(t)
    print('trace',n,'least',W[0][0],'written',b['par'],'wins',len(W),'settings',len(D))
