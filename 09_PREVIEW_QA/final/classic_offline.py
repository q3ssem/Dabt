"""QA — classic games offline: after one online visit (MINDLAB VI service worker caches what was used), the brain menu
and a visited classic game open with the network cut, and the miran:v2 record is intact. Usage: classic_offline.py <engine> <base>"""
import sys,json
from playwright.sync_api import sync_playwright
ENG,B=sys.argv[1],sys.argv[2].rstrip('/')
with sync_playwright() as p:
  b=getattr(p,ENG).launch();ctx=b.new_context(viewport={'width':430,'height':932});pg=ctx.new_page()
  pg.goto(B+'/03_APPLICATION/index.html#library')  # the app registers the MINDLAB VI service worker
  pg.wait_for_function("navigator.serviceWorker && navigator.serviceWorker.ready.then(()=>true)")
  pg.reload();pg.wait_for_function("!!navigator.serviceWorker.controller",timeout=15000)
  pg.goto(B+'/NEUROGENESIS/index.html');pg.wait_for_timeout(2500)
  pg.goto(B+'/LEGACY_NEURO/index.html?game=crash');pg.wait_for_timeout(4000)
  pg.locator('#go').click();pg.wait_for_timeout(2500)
  rec=pg.evaluate("localStorage.getItem('miran:v2')")
  if ENG=='webkit':
    # Playwright's WebKit cannot navigate offline through a service worker (internal error, as in 09_PREVIEW_QA/offline.py):
    # verify the classic files are in the MINDLAB VI cache; offline play in Safari needs the iPhone.
    cached=pg.evaluate("caches.keys().then(ns=>Promise.all(ns.map(n=>caches.open(n).then(c=>c.keys())))).then(a=>a.flat().map(r=>new URL(r.url).pathname))")
    need=['/LEGACY_NEURO/index.html','/LEGACY_NEURO/classic-mode.js','/LEGACY_NEURO/ui/art/games/crash.webp','/NEUROGENESIS/index.html']
    have={n:any(c==n for c in cached) for n in need}
    print(json.dumps({'engine':ENG,'cached_responses':len(cached),'classic_files_cached':have},ensure_ascii=False))
    print(ENG,'PASS (cache only; offline navigation needs a real iPhone)' if all(have.values()) else 'FAIL');b.close();sys.exit(0)
  ctx.set_offline(True)
  pg.goto('about:blank')  # WebKit: direct cross-document goto while offline raises an internal error
  pg.goto(B+'/NEUROGENESIS/index.html');pg.wait_for_timeout(2000)
  menu=pg.evaluate("document.querySelectorAll('a.game.classic').length")
  pg.goto('about:blank');pg.goto(B+'/LEGACY_NEURO/index.html?game=crash');pg.wait_for_timeout(4000)
  playing=pg.evaluate("!document.querySelector('#play').hidden&&!!document.querySelector('#go')")
  rec2=pg.evaluate("localStorage.getItem('miran:v2')")
  r={'engine':ENG,'offline_menu_classic_cards':menu,'offline_classic_game_opens':playing,'record_intact':rec==rec2 and rec is not None}
  print(json.dumps(r,ensure_ascii=False));print(ENG,'PASS' if menu==40 and playing and r['record_intact'] else 'FAIL')
  b.close()
