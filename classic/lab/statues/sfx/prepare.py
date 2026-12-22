# يجهّز التسجيلات الأصلية (CC0): تنظيف، حلقة بلا وصلة مسموعة، ومستوى موحّد. الاستعمال: python3 prepare.py مجلد_الأصول
import numpy as np,subprocess,sys,os
from scipy.signal import butter,sosfilt
SR=44100;S=sys.argv[1];O=os.path.dirname(os.path.abspath(__file__));R=np.random.default_rng(4)
def rd(f):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'{S}/{f}','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
def bp(a,lo,hi=15000):return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),a)
def env(a,n=2205):return np.sqrt(np.convolve(a*a,np.ones(n)/n,'same'))+1e-6
def lift(a):return a+.9*bp(a,350,2600)  # حضور أوضح في سماعة الجوال
def out(a,n,rms=None,peak=.89):
    if rms:a=a*rms/np.sqrt((a*a).mean())
    m=np.abs(a).max();a=np.tanh(a/peak)*peak if m>peak and rms else a*peak/m
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','112k',f'{O}/{n}.mp3'],input=a.astype(np.float32).tobytes(),check=True);print(n,round(len(a)/SR,2),'s peak',round(np.abs(a).max(),2),'rms',round(np.sqrt((a*a).mean()),3))
def even(a,k=.6):e=env(a,6615);return a*(np.median(e)/e)**k
def loop(a,x=.22,pad=.15):
    f=int(x*SR);t=np.linspace(0,np.pi/2,f);b=a[:-f].copy();b[:f]=b[:f]*np.sin(t)+a[-f:]*np.cos(t);p=int(pad*SR);return np.concatenate([b[-p:],b,b[:p]]),len(b)/SR
g=rd('loop-grind-stone-1.ogg');g,tg=loop(even(lift(bp(g,70))));out(g,'grind',.17);
a,b=rd('scrape-1.ogg'),rd('scrape-2.ogg');a=a[int(.22*SR):int(.93*SR)];b=b[int(.16*SR):int(1.0*SR)]
# مقاطع قصيرة من الجرّتين بترتيب مختلف، حتى لا يُسمع التكرار
seq=None;f=int(.07*SR)
for i in range(16):
    s=a if i%2 else b;n=int(R.uniform(.34,.52)*SR);q=R.integers(0,len(s)-n);c=s[q:q+n]*(.17/np.sqrt((s[q:q+n]**2).mean()));w=np.linspace(0,np.pi/2,f)
    if seq is None:seq=c.copy()
    else:seq[-f:]=seq[-f:]*np.cos(w)+c[:f]*np.sin(w);seq=np.concatenate([seq,c[f:]])
c,tc=loop(even(lift(bp(seq,70)),.4));out(c,'scrape',.17)
d=rd('boulder_drop_0.ogg');d=lift(bp(d,55));r=rd('rocks-1.ogg');r=bp(r,120);d=np.concatenate([d,np.zeros(int(.25*SR))]);h=d/np.abs(d).max();h[int(.09*SR):int(.09*SR)+len(r)][:]+=(.45*r/np.abs(r).max())[:max(0,len(h)-int(.09*SR))];out(h*np.linspace(1,0,len(h))**.4,'hit')
out(r,'rocks');print('loops',round(tg,4),round(tc,4))
