import math,wave,struct
from pathlib import Path
R=Path(__file__).parent; rate=22050
for station,base in [('ml10_17',392),('ml10_18',294),('ml10_19',220)]:
 d=R/station;d.mkdir(exist_ok=True)
 for name,notes,span in [('move',[1],.14),('error',[1,.89],.13),('hint',[1,1.25],.16),('success',[1,1.25,1.5,2],.22),('reset',[.75,1],.12)]:
  samples=[]
  for ratio in notes:
   for i in range(int(rate*span)):
    t=i/rate;env=min(1,t/.014)*max(0,1-t/span)**1.6; f=base*ratio
    s=.24*env*(math.sin(2*math.pi*f*t)+.28*math.sin(2*math.pi*f*2*t)+.09*math.sin(2*math.pi*f*3.01*t))
    samples.append(int(s*32767))
  with wave.open(str(d/(name+'.wav')),'wb') as w:w.setparams((1,2,rate,0,'NONE','not compressed'));w.writeframes(struct.pack('<'+'h'*len(samples),*samples))
