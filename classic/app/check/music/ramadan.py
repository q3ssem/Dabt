"""The Ramadan tune: our own melody in maqam Bayati on D, played by strings, a reed and hand drums that are all reckoned here; nothing is taken from a recording.   python3 check/music/ramadan.py <out.mp3>"""
import numpy as np,subprocess,sys;from scipy.signal import butter,sosfilt,lfilter
SR=32000;BPM=88;E8=60/BPM/2;rnd=np.random.default_rng(9)
CENTS=[0,150,300,500,700,800,1000];f=lambda d,o=0:146.83*2**((CENTS[d%7]+1200*(d//7))/1200+o)
bars=36;N=int((bars*8*E8+3.2)*SR);mix=np.zeros((N,2))
def put(s,t,v,p=0):
    i=max(0,int(t*SR));n=min(len(s),N-i)
    if n>0:mix[i:i+n,0]+=s[:n]*v*(1-max(0,p));mix[i:i+n,1]+=s[:n]*v*(1+min(0,p))
lp=lambda x,c:sosfilt(butter(2,c/(SR/2),output='sos'),x);hp=lambda x,c:sosfilt(butter(2,c/(SR/2),'high',output='sos'),x)
def string(fr,dur,bright=.5,damp=.9965,body=True):
    """a plucked string: a burst that goes round a loop and loses its edge"""
    P=SR/fr;n=max(8,round(P-.5));n_=int(dur*SR);m=int(n_*(n+.5)/P)+8;b=lp(np.tile(rnd.uniform(-1,1,n),3),900+5200*bright)[n:2*n];x=np.zeros(m);x[:n]=b-b.mean()
    a=np.zeros(n+2);a[0]=1;a[n]=-damp*.5;a[n+1]=-damp*.5;y=lfilter([1],a,x);y=np.interp(np.arange(n_)*(n+.5)/P,np.arange(m),y)   # the loop has a whole number of steps; the rest of the pitch comes from how fast it is read
    y*=np.minimum(1,(n_-np.arange(n_))/(.05*SR))
    if body:y=y+.5*sosfilt(butter(2,[95/(SR/2),240/(SR/2)],'band',output='sos'),y)
    return y/np.abs(y).max()
def reed(fr,dur):
    t=np.arange(int(dur*SR))/SR;v=5.1;w=2*np.pi*np.cumsum(fr*(1+.006*np.minimum(1,t/.35)*np.sin(2*np.pi*v*t)))/SR;y=np.sin(w)+.34*np.sin(2*w+.4)+.12*np.sin(3*w)+.05*np.sin(4*w);br=hp(lp(rnd.normal(0,1,len(t)),3800),900)*.10
    e=np.minimum(1,t/.09)*np.minimum(1,(dur-t)/.14);return (y+br)*e*.5
def dum():t=np.arange(int(.42*SR))/SR;return np.sin(2*np.pi*(74*t+9*(1-np.exp(-t*26))))*np.exp(-t*10)+.15*lp(rnd.normal(0,1,len(t)),1500)*np.exp(-t*80)
def tek(s=1):t=np.arange(int(.16*SR))/SR;return (sosfilt(butter(2,[1500/(SR/2),6500/(SR/2)],'band',output='sos'),rnd.normal(0,1,len(t)))*np.exp(-t*44)+.3*np.sin(2*np.pi*410*t)*np.exp(-t*50))*s
def jingle():t=np.arange(int(.22*SR))/SR;return sum(np.sin(2*np.pi*q*t+q) for q in(6100,7350,8200,9400,10900))*np.exp(-t*21)*.12+hp(rnd.normal(0,1,len(t)),6000)*np.exp(-t*34)*.25
# the melody: [step of the maqam, eighths]; None rests
A=[[4,2],[3,1],[4,1],[5,2],[4,2], [3,1],[4,1],[3,1],[2,1],[1,2],[2,2], [3,2],[2,1],[3,1],[4,1],[3,1],[2,1],[1,1], [0,4],[None,1],[0,1],[1,1],[2,1]]
A2=[[4,2],[3,1],[4,1],[5,2],[6,2], [7,2],[6,1],[5,1],[4,2],[3,2], [4,1],[3,1],[2,1],[1,1],[2,1],[3,1],[2,1],[1,1], [0,5],[None,3]]
B=[[7,3],[6,1],[5,1],[6,1],[7,2], [8,2],[7,1],[6,1],[5,2],[4,2], [5,1],[6,1],[5,1],[4,1],[3,2],[5,2], [4,5],[None,1],[3,1],[4,1]]
B2=[[7,3],[8,1],[9,2],[8,1],[7,1], [6,2],[7,1],[6,1],[5,1],[4,1],[3,2], [4,1],[5,1],[4,1],[3,1],[2,1],[3,1],[2,1],[1,1], [0,5],[None,3]]
C=[[2,1],[2,1],[3,1],[2,1],[1,2],[0,2], [1,1],[1,1],[2,1],[1,1],[0,2],[-1,2], [0,1],[1,1],[2,1],[3,1],[4,1],[5,1],[4,1],[3,1], [4,5],[None,3]]
def line(M,bar,who):
    t=bar*8
    for d,n in M:
        if d is not None:
            T=t*E8+rnd.normal(0,.006);dur=n*E8
            if 'oud' in who:
                put(string(f(d),min(2.2,dur+.8),.42),T,.34,-.18);put(string(f(d-7),min(1.6,dur+.5),.3),T+.008,.13,-.25)
                if n>=3:[put(string(f(d),.5,.34),T+(k+2)*E8/2,.13*(1-.08*k),-.18) for k in range(2*n-4)]   # the trembling of a long note
            if 'qanun' in who:
                put(string(f(d+7),.9,.95,.993,False),T+.004,.12,.35)
                if n==2:put(string(f(d+8),.3,.9,.99,False),T+E8,.05,.4);put(string(f(d+7),.6,.9,.992,False),T+E8*1.5,.06,.4)
            if 'ney' in who:put(reed(f(d+7),dur*1.02+.03),T,.155,.05)
        t+=n
form=[(A,'oud'),(A2,'oud'),(A,'oud qanun'),(A2,'oud qanun'),(B,'ney'),(B2,'ney oud'),(C,'oud qanun'),(C,'ney qanun'),(A2,'oud qanun ney')]
for k,(M,w) in enumerate(form):line(M,k*4,w)
# a low string under every bar, and the drums: a light maqsum, from the third line on
ROOT=[0,-3,-2,0];RB=[0,-3,-4,-3]
for b in range(bars):
    L=(RB if 16<=b<24 else ROOT)[b%4];T=b*8*E8
    for s,v,d in((0,.3,0),(3,.13,0),(4,.2,4 if b%2 else 0),(6,.1,0)):put(string(f(L+d-7),1.1,.18,.995),T+s*E8,v,.1)
    if b>=4:
        for s,h in((0,'D'),(1,'t'),(3,'t'),(4,'D'),(6,'t')):put(dum() if h=='D' else tek(),T+s*E8+rnd.normal(0,.003),.34 if h=='D' else .15,-.05)
        for s in(2,5,7):put(tek(.5),T+s*E8,.08,.1)
    if b>=8:
        for s in range(8):put(jingle(),T+s*E8+rnd.normal(0,.004),(.07 if s%2 else .11),.3)
    if b in(15,31):[put(tek(.8),T+(6+k/2)*E8,.11+.02*k) for k in range(4)]
# a small courtyard round it
wet=np.zeros_like(mix)
for d,g in((.031,.30),(.047,.25),(.071,.2),(.103,.15),(.149,.11),(.211,.07),(.29,.045)):
    i=int(d*SR);wet[i:,0]+=mix[:-i,1]*g;wet[i:,1]+=mix[:-i,0]*g
mix+=np.stack([lp(wet[:,0],4200),lp(wet[:,1],4200)],1);mix=np.tanh(mix/np.abs(mix).max()*1.5)*.8
# the end rings on over the beginning, so that it goes round without a seam
L=int(bars*8*E8*SR);tail=mix[L:].copy();mix=mix[:L];mix[:len(tail)]+=tail
r=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ac','1','-b:a','48k',sys.argv[1]],input=mix.astype('f4').tobytes());print('seconds',L/SR,'samples',L,'peak',np.abs(mix).max())
