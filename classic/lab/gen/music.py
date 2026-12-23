# موسيقى «موعد عند الشق»: لحنان أصليان فوق تتابع واحد. القناة اليسرى ليان (قانون)، واليمنى فادي (بيانو مكتوم)، وملف مستقل للخلفية.
# كل شيء يُحسب دائريًا، فتلتحم نهاية الحلقة ببدايتها. python3 gen/music.py
import numpy as np, subprocess, os
from scipy.signal import lfilter, butter
SR=44100;BPM=66;BEAT=60/BPM;N=int(round(64*BEAT*SR));PAD=int(.15*SR);R=np.random.default_rng(7);hz=lambda m:440*2**((m-69)/12)
K={'C':0,'C#':1,'D':2,'E':4,'F':5,'G':7,'A':9,'Bb':10}
def notes(s):
    o=[]
    for b,bar in enumerate(s.strip().split('\n')):
        t=4*b
        for w in bar.split():
            n,d=w.split(':');d=float(d)
            if n!='-':o.append((t,d,12*(int(n[-1])+1)+K[n[:-1]]))
            t+=d
        assert abs(t-4*b-4)<1e-6,(b+1,bar)
    return o
LAYAN=notes('''A4:1.5 D5:.5 E5:.5 F5:1.5
D5:1 F5:.5 E5:.5 D5:2
C5:1.5 F5:.5 A5:1.5 G5:.5
E5:2 G5:.5 F5:.5 E5:1
D5:1.5 G5:.5 Bb5:1 A5:1
F5:1 A5:1 D5:2
E5:1.5 F5:.5 E5:1 C#5:1
A4:4
D5:.5 F5:.5 Bb5:1.5 A5:.5 G5:1
G5:1 E5:1 C5:2
F5:1.5 E5:.5 D5:1 A4:1
C5:1 F5:1 A5:2
Bb5:1 A5:.5 G5:.5 D5:2
C#5:1 E5:1 G5:1 E5:1
F5:1 E5:.5 D5:.5 D5:2
-:1 A4:3''')
FADI=notes('''-:2 D4:1 A3:1
Bb3:2 D4:1 F4:1
A3:3 C4:1
G3:2 C4:1 E4:1
G3:1 Bb3:1 D4:2
A3:2 F4:1 E4:1
A3:1 C#4:1 E4:2
-:1 G4:1 F4:.5 E4:.5 C#4:1
D4:2 F4:1 D4:1
E4:1 G4:1 E4:2
-:1 A3:1 D4:1 F4:1
A3:2 C4:2
D4:1 G4:1 Bb3:2
E4:2 C#4:1 A3:1
D4:1 F4:1 A4:2
D4:4''')
CH=[('D2',['A3','D4','F4']),('Bb1',['Bb3','D4','F4']),('F2',['A3','C4','F4']),('C2',['G3','C4','E4']),('G1',['G3','Bb3','D4']),('D2',['A3','D4','F4']),('A1',['A3','D4','E4']),('A1',['A3','C#4','E4']),('Bb1',['Bb3','D4','F4']),('C2',['G3','C4','E4']),('D2',['A3','D4','F4']),('F2',['A3','C4','F4']),('G1',['G3','Bb3','D4']),('A1',['A3','C#4','E4']),('D2',['A3','D4','F4']),('D2',['A3','D4','F4'])]
m=lambda n:12*(int(n[-1])+1)+K[n[:-1]]
def put(b,x,t):
    i=int(t*BEAT*SR);b[:]+=np.bincount((np.arange(len(x))+i)%N,x,N)
def pluck(f,dur,v):
    n=int(SR*3.4);o=np.zeros(n)
    for c in(-1.6,1.4):  # وتران متجاوران كالقانون
        g=f*2**(c/1200);P=SR/g-.5;k=int(P);q=P-k;x=np.zeros(n);x[:k]=R.uniform(-1,1,k);x[:k]=lfilter(*butter(1,min(.9,5.5*g/(SR/2))),x[:k]);x[:k]/=np.abs(x[:k]).max();p=int(k*.16);x[p:k+p]-=.55*x[:k].copy()
        d=.9965**(220/g*1.0) if g<220 else .9972;a=np.zeros(k+3);a[0]=1;a[k:k+3]-=d*np.convolve([1-q,q],[.5,.5]);o+=lfilter([1],a,x)
    o=lfilter(*butter(2,[180/(SR/2),6200/(SR/2)],'band'),o);t=np.arange(n)/SR;o*=np.clip(t/.004,0,1)**.7*np.exp(-t*.55)*np.clip((3.4-t)/.4,0,1);o=np.tanh(o/np.sqrt((o[:SR]**2).mean())*.42);return o/np.abs(o).max()*v
def felt(f,dur,v):
    n=int(SR*4.2);t=np.arange(n)/SR;o=np.zeros(n)
    for h,a in enumerate([1,.46,.2,.1,.045,.02],1):
        fh=f*h*(1+.00035*h*h)
        for c in(-.7,.8):o+=a*np.sin(2*np.pi*fh*2**(c/1200)*t+R.uniform(0,6))*np.exp(-t*(.75+.42*h*(f/220)**.5))
    k=lfilter(*butter(2,900/(SR/2)),R.normal(0,1,n))*np.exp(-t*55)*.5;o=(o+k)*np.clip(t/.007,0,1)*np.clip((4.2-t)/.5,0,1);return o/np.abs(o).max()*v
def room(b,wet,sec):
    n=int(SR*sec);t=np.arange(n)/SR;h=R.normal(0,1,n)*np.exp(-t*6.2/sec)*np.clip(t/.012,0,1);h=lfilter(*butter(1,3800/(SR/2)),h);h/=np.sqrt((h**2).sum());H=np.zeros(N);H[:n]=h;return b+wet*np.fft.irfft(np.fft.rfft(b)*np.fft.rfft(H),N)
L=np.zeros(N);F=np.zeros(N);B=np.zeros(N)
for t,d,p in LAYAN:put(L,pluck(hz(p),d,.62+.16*(t%4==0)+R.uniform(-.05,.05)),t+R.uniform(-.012,.012))
for t,d,p in FADI:put(F,felt(hz(p),d,.6+.14*(t%4==0)+R.uniform(-.05,.05)),t+.02+R.uniform(-.014,.014))
for b,(low,up) in enumerate(CH):
    n=int(SR*BEAT*5.4);t=np.arange(n)/SR;T=n/SR;e=np.clip(t/(BEAT*1.3),0,1)**1.5*np.clip((T-t)/(BEAT*1.6),0,1)**1.3
    x=sum(.26*sum(a*np.sin(2*np.pi*hz(m(u))*h*2**(c/1200)*t+R.uniform(0,6)) for h,a in((1,1),(2,.34),(3,.12)) for c in(-5,0,5)) for u in up)*e*(1+.08*np.sin(2*np.pi*.19*t+b));put(B,x*.2,4*b-.35)
    f=hz(m(low));bs=(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.1*np.sin(6*np.pi*f*t))*np.exp(-t*.42)*np.clip(t/.05,0,1)*np.clip((T-t)/.9,0,1);put(B,bs*.42,4*b)
L=room(L,.42,2.4);F=room(F,.34,2.6);B=room(B,.3,2.8)
rms=lambda x:np.sqrt((x**2).mean());L*=.088/rms(L);F*=.092/rms(F);B*=.07/rms(B);k=max(1,np.abs(L).max()/.9,np.abs(F).max()/.9,np.abs(B).max()/.9);L,F,B=L/k,F/k,B/k
wrap=lambda x:np.concatenate([x[-PAD:],x,x[:PAD]]);out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../meet/sfx/')
def save(x,ch,name,rate):subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',rate,'-joint_stereo','0',out+name],input=x.astype('<f4').tobytes(),check=True)
save(np.stack([wrap(L),wrap(F)],1).ravel(),2,'duet.mp3','96k');save(wrap(B),1,'air.mp3','48k')
np.save('/tmp/mus.npy',np.stack([L,F,B]));print('حلقة',N/SR,'ثانية، الذروة',[round(float(np.abs(x).max()),2) for x in(L,F,B)],'المعا',round(float(np.abs(L+F+B).max()),2))
