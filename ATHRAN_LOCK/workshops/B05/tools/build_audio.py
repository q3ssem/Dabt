from pathlib import Path
import wave, math, random, hashlib, json
root=Path(__file__).resolve().parents[1]; out=root/'assets/audio'; out.mkdir(exist_ok=True)
rate=24000
# Small synthesized original sound design. No samples or pre-existing melodies.
recipes={'ml10_13':(740,0.20,0.22),'ml10_14':(330,0.24,0.32),'ml10_16':(180,0.27,0.45)}
manifest=[]
for station,(base,dur,noise) in recipes.items():
 for event in ('INTERACT','ERROR','HINT','SUCCESS'):
  f=out/f'{station}_{event.lower()}.wav'; rng=random.Random(station+event)
  length={'INTERACT':dur,'ERROR':0.28,'HINT':0.42,'SUCCESS':0.88}[event]
  notes={'INTERACT':[base],'ERROR':[base*.72,base*.61],'HINT':[base,base*1.26],'SUCCESS':[base,base*1.2,base*1.5,base*1.8]}[event]
  frames=bytearray()
  for i in range(round(rate*length)):
   t=i/rate; seg=length/len(notes); k=min(len(notes)-1,int(t/seg)); u=t-k*seg; a=min(1,u/.012,max(0,(seg-u)/.035))*math.exp(-u*5/seg); freq=notes[k]
   v=(math.sin(2*math.pi*freq*u)+.24*math.sin(2*math.pi*freq*2.17*u))/1.24
   v=v*(1-noise)+noise*(rng.random()*2-1)*math.exp(-u*18)
   frames+=int(6500*a*v).to_bytes(2,'little',signed=True)
  with wave.open(str(f),'wb') as w:w.setparams((1,2,rate,0,'NONE','not compressed'));w.writeframes(frames)
  manifest.append({'stationId':station,'event':event,'file':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'durationSeconds':length,'sampleRate':rate,'source':'Original deterministic synthesis, tools/build_audio.py','license':'Original project-generated sound, no external samples','audition':'NOT_EXECUTED'})
(out/'manifest.json').write_text(json.dumps(manifest,indent=2)+'\n')
print(len(manifest),'WAV files')
