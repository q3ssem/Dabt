"""In the assembled app: open each NG game from the brain hub, play one round with real clicks (random legal taps
until the round ends), read the saved record, close the browser, reopen, and compare. Classic/library keys must not change."""
import sys,functools,threading,http.server,json,random,tempfile,time
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*x):pass
root,out,br=sys.argv[1],sys.argv[2],(sys.argv[3] if len(sys.argv)>3 else 'chromium')
GAMES=['NG03','NG04','NG06','NG07','NG08','NG09','NG10','NG13','NG15','NG16','NG17','NG22','NG24','NG25']
FIELD={'NG04':'palaceRecall','NG08':'cityNavigation','NG16':'radarScore','NG24':'estimateCounts'}
SKIP=('جميع الألعاب','المؤثرات','جولة جديدة','ابدأ اللعب','جديد')
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=root));threading.Thread(target=s.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{s.server_port}/'
KEY='mindlab6:brain-results:v1'
CLASSIC={'mindlab6:pz_asong':'{"sentinel":"classic"}','mindlab6:progress:dragonwar1-library:v1':'["pz_asong"]','mindlab6:stats:v1':'{"version":1,"items":{"pz_asong":{"attempts":3}}}'}
random.seed(7);res={'browser':br,'games':{},'errors':[]}
with sync_playwright() as p,tempfile.TemporaryDirectory() as prof:
  K=getattr(p,br);opt=dict(viewport={'width':430,'height':932},device_scale_factor=2,is_mobile=True,has_touch=True)
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page();pg.on('pageerror',lambda e:res['errors'].append(str(e)[:160]))
  pg.goto(base+'03_APPLICATION/index.html');pg.wait_for_timeout(2500)
  pg.evaluate("c=>{for(const [k,v] of Object.entries(c))localStorage.setItem(k,v)}",CLASSIC)
  pg.goto(base+'03_APPLICATION/index.html#library');pg.wait_for_timeout(2000)
  classic_before=pg.evaluate("Object.fromEntries(Object.keys(localStorage).filter(k=>!k.startsWith('mindlab6:brain')&&!k.includes('ng')&&!k.includes('neuro')).map(k=>[k,localStorage.getItem(k)]))")
  for g in GAMES:
    t0=time.time();pg.goto(base+'NEUROGENESIS/index.html');pg.wait_for_timeout(1500)
    pg.locator(f'[data-game="{g}"]').first.click();pg.wait_for_timeout(1500)
    st=pg.locator('button:has-text("ابدأ اللعب")')
    if st.count():st.first.click();pg.wait_for_timeout(1200)
    n=0;ended=False
    while time.time()-t0<150 and n<600:
      txt=pg.evaluate("document.body.innerText")
      if 'انتهت الجولة' in txt:ended=True;break
      inp=pg.locator('input[type=text]:visible,input[type=number]:visible')
      if inp.count() and not inp.first.input_value():inp.first.fill('12');pg.wait_for_timeout(100)
      cands=pg.evaluate("""(skip)=>[...document.querySelectorAll('button,[role=button],input[type=range]')].map((b,i)=>[b,i]).filter(([b])=>b.offsetParent&&!b.disabled&&!b.closest('.ml-choice-chip,header,nav')&&!b.classList.contains('ml-choice-chip')&&!skip.some(w=>(b.innerText||'').includes(w))).map(([b,i])=>i)""",list(SKIP))
      if not cands:pg.wait_for_timeout(400);continue
      i=random.choice(cands)
      try:pg.evaluate("i=>document.querySelectorAll('button,[role=button],input[type=range]')[i].click()",i)
      except Exception:pass
      n+=1;pg.wait_for_timeout(120)
    pg.wait_for_timeout(800)
    res.setdefault('played_game',{})[g]=pg.evaluate("document.querySelector('[data-game][data-phase]')?.dataset.game||null")
    rec=pg.evaluate(f"(()=>{{try{{return JSON.parse(localStorage.getItem('{KEY}')).games['{g}'].last}}catch(e){{return null}}}})()")
    ui=pg.evaluate("(document.body.innerText.match(/(النتيجة|الدقة|الدرجة)[^\\n]*/g)||[]).slice(-2)")
    pg.screenshot(path=f'{out}_{g}.png')
    res['games'][g]={'ended':ended,'taps':n,'ui':ui,'saved_field':FIELD.get(g,'measurement'),'saved':(rec or {}).get(FIELD.get(g,'measurement')),'rec_at':(rec or {}).get('at'),'played':res['played_game'][g]}
    print(g,res['games'][g],flush=True)
  c.close()
  c=K.launch_persistent_context(prof,**opt);pg=c.pages[0] if c.pages else c.new_page()
  pg.goto(base+'NEUROGENESIS/index.html');pg.wait_for_timeout(2000)
  led=pg.evaluate(f"JSON.parse(localStorage.getItem('{KEY}')||'null')")
  for g,r in res['games'].items():
    last=((led or {}).get('games',{}).get(g) or {}).get('last') or {}
    r['after_reopen']=last.get(r['saved_field']);r['reopen_matches']=r['saved'] is not None and last.get(r['saved_field'])==r['saved'] and last.get('at')==r['rec_at']
  now=pg.evaluate("Object.fromEntries(Object.keys(localStorage).map(k=>[k,localStorage.getItem(k)]))")
  res['classic_changed_keys']=[k for k,v in classic_before.items() if now.get(k)!=v]
  res['classic_keys_unchanged']=not res['classic_changed_keys'];res['classic_keys_checked']=sorted(classic_before)
  c.close()
json.dump(res,open(out+'_result.json','w'),ensure_ascii=False,indent=1)
print('SUMMARY',sum(1 for r in res['games'].values() if r['ended']),'ended',sum(1 for r in res['games'].values() if r.get('reopen_matches')),'reopen_match','classic_unchanged',res['classic_keys_unchanged'],'errors',len(res['errors']))
