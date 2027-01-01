"""The calls of six birds, made here from nothing: two doves, a sparrow, a bulbul, a warbler and a gull far off. No recording is used.   python3 check/sound/birds.py"""
import subprocess;from pathlib import Path;import numpy as np;from scipy.signal import butter,sosfilt,fftconvolve
SR=44100;O=Path(__file__).resolve().parents[2]/'engines/street/1';R=np.random.default_rng(11)
def smooth(n,f):  # a slow wandering of the voice, which is never quite even
    k=max(2,int(n/SR*f)+2);return np.interp(np.linspace(0,k-1,n),np.arange(k),R.normal(size=k))
def note(f,d,amp=1,harm=(1,.12,.03),breath=.02,att=.012,rel=.03,curve=None,trem=None):
    """f: heights in Hz along the note. Everything in it wanders a little, and a breath lies under it"""
    n=int(SR*d);t=np.linspace(0,1,n);h=np.interp(t,np.linspace(0,1,len(f)),f);h=np.convolve(np.pad(h,400,'edge'),np.hanning(801)/np.hanning(801).sum(),'same')[400:-400] if n>900 else h
    h=h*(1+.004*smooth(n,45));p=2*np.pi*np.cumsum(h)/SR;e=np.minimum(1,np.minimum(np.arange(n)/SR/att,(n-np.arange(n))/SR/rel)).clip(0,1);e=e*e*(3-2*e)
    if curve is not None:e=e*np.interp(t,np.linspace(0,1,len(curve)),curve)
    if trem:e=e*(1-trem[1]*(.5+.5*np.sin(2*np.pi*trem[0]*t*d+1)))
    s=sum(a*np.sin(k*p+k) for k,a in enumerate(harm,1));b=R.normal(size=n);c=float(np.mean(h));b=sosfilt(butter(2,[max(60,c*.8),min(20000,c*1.25)],'band',fs=SR,output='sos'),b);b/=abs(b).max()+1e-9
    return amp*e*(1+.07*smooth(n,18))*(s+breath*8*b*.5)
def line(L):  # [(pause before, note)]
    o=np.zeros(0)
    for g,s in L:o=np.concatenate([o,np.zeros(int(SR*g)),s])
    return o
def air(s,far=.22,low=9000,room=.5):
    """heard across a courtyard: a few early echoes off the walls and a short soft tail, the highs dulled"""
    n=int(SR*room);ir=np.zeros(n);ir[0]=1
    for d,a in((.011,.3),(.019,.24),(.031,.2),(.047,.14),(.068,.1)):ir[int(SR*d)]+=a*far*2
    ir+=R.normal(size=n)*np.exp(-np.arange(n)/SR/.11)*far*.05;s=fftconvolve(np.concatenate([np.zeros(600),s,np.zeros(n)]),ir)[:len(s)+n+600];s=sosfilt(butter(2,low,'low',fs=SR,output='sos'),s);return s
def coo(f,d,a,roll=0):return note([f*.93,f*1.03,f*1.02,f*.95],d,a,(1,.09,.05),.05,.05,.09,[.5,1,.95,.55],(27,roll) if roll else None)
def collared():  # coo COOO cuk, three times
    L=[]
    for k in range(3):q=1+.01*R.normal();L+=[(0 if not k else .46,coo(455*q,.24,.62)),(.07,coo(500*q,.62,1)),(.1,coo(440*q,.17,.5))]
    return air(line(L),.3,3200)
def laughing():  # the small palm dove: a soft bubbling laugh
    f=[590,640,690,660,610,570];return air(line([(0 if not i else [.07,.06,.05,.08,.12][i-1],coo(h*(1+.01*R.normal()),[.15,.13,.12,.14,.18,.24][i],[.6,.85,1,.95,.7,.5][i],.35)) for i,h in enumerate(f)]),.3,3600)
def sparrow():  # a few chirps, no two alike
    L=[]
    for i,g in enumerate((0,.21,.34,.18,.47)):
        b=R.uniform(3300,3900);s=note([b*.95,b*1.32,b*1.12,b*1.27,b*.86],R.uniform(.075,.11),R.uniform(.6,1),(1,.3,.1),.09,.006,.03,[.7,1,.8,.95,.4]);L.append((g,s))
    return air(line(L),.2,10500,.3)
def bulbul():  # a round whistled phrase that falls and rises
    P=[(0,[1900,2250,2100],.13,.8),(.05,[2500,2350,1900],.16,1),(.045,[1700,2050,2300],.14,.9),(.06,[2650,2300,2380,1950],.24,1)];one=lambda q:[(g,note([h*q for h in f],d,a,(1,.16,.05),.03,.014,.045,[.8,1,.9,.5])) for g,f,d,a in P]
    return air(line(one(1)+[(.62,one(1.03)[0][1])]+one(1.03)[1:]),.28,8500)
def warbler():  # quick sweet notes
    L=[]
    for i in range(9):b=[4200,3500,4700,3900,5100,4300,3600,4600,3800][i];L.append((0 if not i else R.uniform(.035,.075),note([b*.92,b*1.14,b],R.uniform(.05,.1),.5+.5*np.sin((i+1)/10*np.pi),(1,.12),.05,.008,.03)))
    return air(line(L),.24,10000,.35)
def gull():  # far off over the water
    L=[]
    for i,(d,a) in enumerate(((.5,.9),(.34,1),(.28,.85),(.26,.6))):b=1120*(1-.03*i);L.append((0 if not i else .1,note([b*.72,b*1.08,b*1.16,b*1.02,b*.72],d,a,(1,.75,.5,.3,.18,.08),.1,.03,.08,[.5,1,1,.8,.35],(38,.25))))
    return air(line(L),.5,4200,.8)
for i,f in enumerate((collared,laughing,sparrow,bulbul,warbler,gull),1):
    s=f();s=sosfilt(butter(2,180,'high',fs=SR,output='sos'),s);s=s/abs(s).max()*.7;n=int(SR*.02);s[:n]*=np.linspace(0,1,n);s[-n:]*=np.linspace(1,0,n);print(i,f.__name__,round(len(s)/SR,2),'s rms',round(float(np.sqrt((s**2).mean())),3))
    subprocess.run(['ffmpeg','-y','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-b:a','96k',O/f'bird{i}.mp3'],input=(s*32767).astype('<i2').tobytes(),check=True)
