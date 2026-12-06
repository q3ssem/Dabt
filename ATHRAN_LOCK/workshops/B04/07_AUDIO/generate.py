'''Original synthesized short audio cues; no samples, no external composition.'''
import wave, math, random, array, hashlib,json
from pathlib import Path
R=24000
root=Path(__file__).parent
spec={
'ml10_10':{'interact':(.21,[(880,0,.11,.5),(440,.035,.13,.23)]),'error':(.34,[(294,0,.16,.4),(220,.12,.18,.32)]),'hint':(.48,[(523,0,.19,.33),(659,.19,.23,.33)]),'reset':(.24,[(392,0,.12,.32),(330,.1,.13,.24)]),'success':(1.18,[(392,0,.4,.3),(494,.22,.45,.35),(587,.46,.48,.32),(784,.72,.42,.3)])},
'ml10_11':{'interact':(.28,[(330,0,.2,.27),(660,.025,.18,.21)]),'error':(.38,[(262,0,.24,.33),(196,.14,.20,.25)]),'hint':(.5,[(440,0,.24,.32),(554,.22,.24,.32)]),'reset':(.26,[(330,0,.20,.25)]),'success':(1.3,[(330,0,.43,.32),(440,.26,.45,.31),(554,.54,.48,.3),(660,.8,.45,.3)])},
'ml10_12':{'interact':(.23,[(1400,0,.07,.25),(820,.02,.18,.22)]),'error':(.31,[(180,0,.13,.28),(147,.11,.16,.22)]),'hint':(.57,[(587,0,.25,.30),(740,.25,.27,.27)]),'reset':(.28,[(494,0,.14,.28),(392,.13,.14,.22)]),'success':(1.35,[(440,0,.45,.30),(554,.24,.45,.29),(659,.5,.5,.32),(880,.83,.48,.27)])}}
registry=[]
for i,(station, cues) in enumerate(spec.items()):
 for j,(cue,(dur,notes)) in enumerate(cues.items()):
  rng=random.Random(i*100+j); data=array.array('h');smooth=0
  for k in range(round(dur*R)):
   t=k/R; val=0
   for f,start,length,gain in notes:
    u=t-start
    if 0<=u<length:
     env=min(1,u/.012)*max(0,1-u/length)**1.9
     if i==1: wavev=math.sin(2*math.pi*f*u+0.6*math.sin(2*math.pi*7*u))+.17*math.sin(2*math.pi*f*2.03*u)
     else: wavev=math.sin(2*math.pi*f*u)+.28*math.sin(2*math.pi*f*(2.7 if i==0 else 2.01)*u)*math.exp(-u*13)
     val+=gain*env*wavev
   smooth=.91*smooth+.09*rng.uniform(-1,1)
   if cue=='interact':val+=smooth*.18*min(1,t/.01)*math.exp(-t*14)
   data.append(round(max(-.85,min(.85,val)) * 26000))
  p=root/station/(cue+'.wav');p.parent.mkdir(exist_ok=True)
  with wave.open(str(p),'wb') as w:w.setparams((1,2,R,len(data),'NONE','not compressed'));w.writeframes(data.tobytes())
  registry.append({'stationId':station,'event':cue,'file':str(p.relative_to(root)),'duration':dur,'sampleRate':R,'channels':1,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'source':'original procedural synthesis, no external samples','listeningReview':'NOT_EXECUTED'})
(root/'AUDIO_REGISTRY.json').write_text(json.dumps(registry,indent=2))
