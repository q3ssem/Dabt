import numpy as np
def read(path):
    L=open(path).read().split('\n');J=[];st=[];i=0
    while not L[i].strip().startswith('MOTION'):
        w=L[i].split()
        if w and w[0] in('ROOT','JOINT','End'):J.append(dict(n=w[1] if w[0]!='End' else st[-1]['n']+'_End',p=J.index(st[-1]) if st else -1,ch=[]));st.append(J[-1])
        elif w and w[0]=='OFFSET':st[-1]['o']=np.array(list(map(float,w[1:4])))
        elif w and w[0]=='CHANNELS':st[-1]['ch']=w[2:]
        elif w and w[0]=='}':st.pop()
        i+=1
    n=int(L[i+1].split()[1]);dt=float(L[i+2].split()[2]);M=np.array([list(map(float,l.split())) for l in L[i+3:i+3+n]]);k=0;P={};R=[]
    def rot(ax,a):
        a=np.radians(a);c,s=np.cos(a),np.sin(a);r=np.zeros((len(a),3,3));x={'X':0,'Y':1,'Z':2}[ax];u,v=(x+1)%3,(x+2)%3;r[:,x,x]=1;r[:,u,u]=c;r[:,v,v]=c;r[:,u,v]=-s;r[:,v,u]=s;return r
    for j in J:
        q=np.tile(np.eye(3),(len(M),1,1));t=np.tile(j['o'],(len(M),1)).astype(float)
        for c in j['ch']:
            v=M[:,k];k+=1
            if c.endswith('position'):t[:,'XYZ'.index(c[0])]+=v if j['p']>=0 else v
            else:q=q@rot(c[0],v)
        if j['p']<0:R.append(q);P[j['n']]=t
        else:pr=R[j['p']];R.append(pr@q);P[j['n']]=P[J[j['p']]['n']]+np.einsum('nij,nj->ni',pr,t)
    return P,dt
