'''Original ambient loops: periodic envelopes and integer cycle frequencies; no external samples.'''
import array,math,wave,hashlib,json
from pathlib import Path
root=Path(__file__).parent; rate=24000; dur=16; n=rate*dur
spec={'ml10_10':(110,164.8125,220,329.625),'ml10_11':(130.8125,196,261.625,392),'ml10_12':(146.8125,220,293.625,440)}
records=[]
for j,(id,freqs) in enumerate(spec.items()):
 data=array.array('h')
 for k in range(n):
  t=k/rate; theta=2*math.pi*t/dur
  v=sum((.06/(i+1))*(.58+.42*math.cos(theta*(i+1)+i*1.7))*math.sin(2*math.pi*f*t+.22*math.sin(theta*(i+2))) for i,f in enumerate(freqs))
  v+=.012*math.sin(2*math.pi*(freqs[0]*2)*t)*math.sin(theta)**2
  # Quiet smooth seam; continuous periodic oscillators.
  data.append(round(v*32767))
 p=root/id/'ambient.wav'
 with wave.open(str(p),'wb') as w:w.setparams((1,2,rate,n,'NONE','not compressed'));w.writeframes(data.tobytes())
 records.append({'stationId':id,'event':'ambient','file':str(p.relative_to(root)),'duration':dur,'sampleRate':rate,'channels':1,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'source':'original procedural synthesis; no external composition or samples','listeningReview':'NOT_EXECUTED'})
(root/'AMBIENT_REGISTRY_R06.json').write_text(json.dumps(records,indent=2))
