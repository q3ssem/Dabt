"""Static render of actual Host-generated markup. No JS runtime, HTTP or touch claim."""
from pathlib import Path
import json, subprocess, re, base64, mimetypes, urllib.parse, sys
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
css=(ROOT/'03_SOURCE_CODE/HOST_FIXTURE/style.css').read_text(); shell=(ROOT/'03_SOURCE_CODE/HOST_FIXTURE/index.html').read_text(); data=json.loads(subprocess.check_output(['node',str(ROOT/'09_TEST_REPORTS/offline_snapshots.mjs')],text=True))
report={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage']); page=b.new_page(viewport={'width':430,'height':932},device_scale_factor=3,is_mobile=True,has_touch=True)
 for key,v in data.items():
  if not key.startswith("ml10_01_"): continue
  def embed(m):
   path=Path(urllib.parse.unquote(urllib.parse.urlparse(m[1]).path)); mime=mimetypes.guess_type(path.name)[0];return 'src="data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()+'"'
  html=re.sub(r'src="(file:[^"]+)"',embed,v['html']); doc=shell.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<main id="runtime"></main>','<main id="runtime"><div class="puzzle-runtime">'+html+'</div></main>').replace('<script type="module" src="app.js"></script>','');page.set_content(doc);page.evaluate('Promise.all([...document.images].map(i=>i.decode()))');
  r=page.evaluate('''()=>({width:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight,viewport:[innerWidth,innerHeight],play:Math.round(document.querySelector('.play-area').getBoundingClientRect().height),hero:Math.round(document.querySelector('.hero-scene').getBoundingClientRect().height),small:[...document.querySelectorAll('button')].filter(e=>{let r=e.getBoundingClientRect();return r.width<43.9||r.height<43.9}).map(e=>e.dataset.testid||e.innerText),out:[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().bottom>innerHeight+1).map(e=>e.dataset.testid||e.innerText),broken:[...document.images].filter(i=>!i.complete||!i.naturalWidth).length})''');report[key]=r
  if '--capture' in sys.argv:
   folder=ROOT/'10_BEFORE_AFTER'/'RC08_OFFLINE_STATIC_NOT_PLAY'/key.split('_')[0] # use single folder, names unique
   folder=ROOT/'10_BEFORE_AFTER'/'RC08_OFFLINE_STATIC_NOT_PLAY';folder.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(folder/(key+'.png')),animations='disabled')
 b.close()
print(json.dumps(report,ensure_ascii=False,indent=2)); (ROOT/'09_TEST_REPORTS/RC08_OFFLINE_LAYOUT.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
