import json,sys,pathlib
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
M=json.load(open('/tmp/m67.json'));ext=pathlib.Path('/home/claude/extract');out=pathlib.Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
st=sorted({m['station'] for m in M})
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',22)
with sync_playwright() as p:
  b=p.chromium.launch();pg=b.new_page(viewport={'width':390,'height':844})
  for s in st:
    pg.goto('http://127.0.0.1:8765/ATHRAN/regenesis/index.html#station/'+s);pg.wait_for_timeout(1500)
    pg.screenshot(path=str(out/f'run_{s}.png'),full_page=True)
  b.close()
for s in st:
  run=Image.open(out/f'run_{s}.png').convert('RGB');run.thumbnail((390,1400))
  items=[m for m in M if m['station']==s];W=390+20+2*300;H=max(run.height,((len(items)+1)//2)*330)
  bd=Image.new('RGB',(W,H),(245,240,230));bd.paste(run,(0,0));d=ImageDraw.Draw(bd)
  for i,m in enumerate(items):
    im=Image.open(ext/m['source']).convert('RGBA');im.thumbnail((280,280));bg=Image.new('RGBA',im.size,(200,200,200,255));bg.alpha_composite(im)
    x=410+(i%2)*300;y=(i//2)*330;bd.paste(bg.convert('RGB'),(x,y));d.text((x,y+285),m['asset_id'].split('/')[1],fill=(0,0,0),font=F)
  bd.save(out/f'before_after_{s}.jpg',quality=80)
print(len(st))
