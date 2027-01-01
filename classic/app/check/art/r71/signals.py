"""The signals of R71, small: the lamp of the street red, green and out, 104x180; under them those of the strip above, 112x112.   python3 check/art/r71/signals.py <folder of his pictures>"""
import sys;from PIL import Image;import numpy as np
a=np.array(Image.open(f'{sys.argv[1]}/SIGNALS.png').convert('RGBA'));a[a[...,3]<14]=0;i=Image.fromarray(a);o=Image.new('RGBA',(360,300))
for k in range(3):o.paste(i.crop((k*512+139,54,k*512+373,458)).resize((104,180),3),(k*120+8,0));o.paste(i.crop((k*512+54,566,k*512+458,970)).resize((112,112),3),(k*120+4,184))
o.save('games/cross/art/signals.webp',quality=90,method=6)
