"""Original synthesized ambient tracks, not adapted from existing music."""
from pathlib import Path
import numpy as np
import wave
R=Path(__file__).parent
rate=22050; seconds=24; N=rate*seconds; t=np.arange(N)/rate
# Every oscillator fits an integer number of periods into the loop.
for station,base,seed in [('ml10_17',130.81,17),('ml10_18',146.83,18),('ml10_19',110,19)]:
    rng=np.random.default_rng(seed); y=np.zeros(N)
    for j,(ratio,amp) in enumerate([(1,.028),(1.5,.019),(2,.013),(2.5,.008),(3,.004)]):
        f=round(base*ratio*seconds)/seconds
        env=.65+.35*np.cos(2*np.pi*t/seconds*(j%2+1)+rng.uniform(0,2*np.pi))
        y+=amp*env*np.sin(2*np.pi*f*t+rng.uniform(0,2*np.pi))
    # Quiet distinct textures: tide pulse, paper-like shimmer, rope/wood low resonances.
    if station=='ml10_17':
        for k in range(4):
            f=round((base*4+k*7)*seconds)/seconds
            y+=.0025*np.sin(2*np.pi*f*t)*(.5+.5*np.sin(2*np.pi*t/seconds*3+k))
    elif station=='ml10_18':
        for k in range(10):
            f=round((380+k*83)*seconds)/seconds
            y+=.0016*np.sin(2*np.pi*f*t+rng.uniform(0,2*np.pi))*(.5+.5*np.cos(2*np.pi*t/seconds*(k%3+1)))
    else:
        for k in range(4):
            f=round((base/2+k*13)*seconds)/seconds
            y+=.004*np.sin(2*np.pi*f*t)*(.5+.5*np.cos(2*np.pi*t/seconds*2+k))
    # Exact silent join with 150ms taper prevents discontinuity on repeat.
    ramp=int(rate*.15); taper=np.sin(np.linspace(0,np.pi/2,ramp))**2; y[:ramp]*=taper; y[-ramp:]*=taper[::-1]
    data=np.rint(np.clip(y,-1,1)*32767).astype('<i2'); assert data[0]==data[-1]==0
    with wave.open(str(R/station/'ambience.wav'),'wb') as w:
        w.setparams((1,2,rate,0,'NONE','not compressed')); w.writeframes(data.tobytes())
    print(station,len(data),float(np.max(np.abs(y))))
