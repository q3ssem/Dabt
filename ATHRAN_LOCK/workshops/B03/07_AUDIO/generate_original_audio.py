from pathlib import Path
import numpy as np, wave, hashlib, json
root=Path(__file__).resolve().parents[1]
# Original procedural audio: integer-period ambient beds, distinct handmade sound gestures.
SR=44100; rng=np.random.default_rng(7028); audio=[]
def tvec(d): return np.arange(round(d*SR))/SR
def envelope(t,attack=.025,release=.12):return np.minimum(1,t/attack)*np.minimum(1,np.maximum(0,(len(t)/SR-t)/release))
def note(d,f,amp=.4,decay=2.8):
 t=tvec(d); return amp*(np.sin(2*np.pi*f*t)+.18*np.sin(2*np.pi*f*2*t)+.08*np.sin(2*np.pi*f*3*t))*np.exp(-decay*t)*envelope(t,.012,.12)
def filtered_noise(d,low,high):
 t=tvec(d); y=rng.normal(0,1,len(t)); sp=np.fft.rfft(y); fs=np.fft.rfftfreq(len(t),1/SR); sp*=((fs>=low)&(fs<=high)); y=np.fft.irfft(sp,n=len(t)); return y/(np.std(y)+1e-9)
def gesture(d,low,high):
 t=tvec(d); return filtered_noise(d,low,high)*envelope(t,.035,.16)*np.exp(-3*t)*.25
def melody(freqs,step=.19,duration=1.25):
 y=np.zeros(len(tvec(duration)))
 for i,f in enumerate(freqs):
  s=round(i*step*SR); n=note(min(.65,(len(y)-s)/SR),f); y[s:s+len(n)]+=n
 return y
def write(st,event,y,target=.44,loop=False):
 out=root/'07_AUDIO'/st/(event+'.wav');out.parent.mkdir(parents=True,exist_ok=True)
 y=y/(max(np.abs(y))+1e-12)*target
 if not loop: y[0]=y[-1]=0
 pcm=np.int16(np.round(y*32767));
 with wave.open(str(out),'wb') as w:w.setparams((1,2,SR,len(pcm),'NONE','not compressed'));w.writeframes(pcm.tobytes())
 with wave.open(str(out),'rb') as w:
  assert w.getnchannels()==1 and w.getsampwidth()==2 and w.getframerate()==SR; dat=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2');assert np.array_equal(dat,pcm)
 assert np.max(np.abs(dat.astype(float)))<32767 and np.std(dat)>0
 audio.append(dict(stationId=st,event=event,path=str(out.relative_to(root)),durationSeconds=len(pcm)/SR,peakDbFS=round(20*np.log10(max(abs(pcm.astype(float)))/32767),2),rmsDbFS=round(20*np.log10(np.sqrt(np.mean(pcm.astype(float)**2))/32767),2),loop=loop,edgeDelta=int(abs(int(pcm[-1])-int(pcm[0]))),sha256=hashlib.sha256(out.read_bytes()).hexdigest(),sampleRate=SR,channels=1,source='Original procedural synthesis; no recordings/samples or third-party music.'))
for st,base,noiseband in [('ml10_07',146.833,(1600,4200)),('ml10_08',130.833,(200,1100)),('ml10_09',174.583,(700,2600))]:
 d=12;t=tvec(d); # all frequencies integer multiples of 1/12, periodic modulation/noise
 amb=np.zeros(len(t));
 for k,m in enumerate([1,1.5,2,2.5]):
  f=round(base*m*d)/d; amb+=.035/(k+1)*np.sin(2*np.pi*f*t+0.3*k)*(.75+.25*np.cos(2*np.pi*(k+1)*t/d))
 amb+=.012*filtered_noise(d,*noiseband)*(0.75+.25*np.cos(2*np.pi*t/d))
 write(st,'thinking_loop',amb,.19,True)
 g=gesture(.36,*noiseband); g+=.08*note(.36,base*3);write(st,'interact',g,.38)
 write(st,'error',melody([base*2.0,base*1.85],.13,.76),.32)
 write(st,'hint',melody([base*2,base*2.5,base*3],.12,.85),.32)
 m=gesture(.55,*noiseband);m+=.12*note(.55,base*1.5);write(st,'mechanism',m,.40)
 fs=[base*2,base*2.5,base*3,base*4] if st!='ml10_08' else [base*2,base*3,base*2.5,base*4]
 write(st,'success',melody(fs,.23,1.55),.45)
(root/'07_AUDIO'/'AUDIO_MANIFEST.json').write_text(json.dumps({'status':'ORIGINAL_AUDIO_CANDIDATE_SIGNAL_TESTED_NOT_LISTENED','source':'procedural original composition','authoring':'B03','integration':'NOT_EXECUTED','assets':audio},ensure_ascii=False,indent=2))
