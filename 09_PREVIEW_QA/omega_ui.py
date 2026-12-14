# MINDLAB VI — OMEGA R01 browser checks (Chromium / WebKit):
#  • A ROYAL on Home and on the start screen; UI R01 nav icons; every game icon of the 77 loads (no broken image);
#    grid 3 columns at 375/390/430 and 4 at 500;
#  • all 77 puzzles: BG77 scene bound on #screen (data-uxe + --uxe-scene from the approved binding), no page error;
#  • brain landing: scene/deduce use the R04 icons, the other classic icons are unchanged;
#  • right-edge back gesture: commit / short / vertical / outer system edge / in a puzzle / page without back control.
#   python 09_PREVIEW_QA/omega_ui.py <root> <chromium|webkit> <out.json>
import http.server, threading, functools, json, sys
from playwright.sync_api import sync_playwright
root, eng, out = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root)); threading.Thread(target=s.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{s.server_port}/'
ids = [g['id'] for g in json.load(open(root + '/09_QA/UXE/GAME_IDENTITY.json'))['games'] if g['kind'] == 'puzzle']
SWIPE = """async([x0,y0,x1,y1])=>{const f=(t,x,y,el)=>(el||document).dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',isPrimary:true,clientX:x,clientY:y,bubbles:true}));
const tgt=document.elementFromPoint(x0,y0);f('pointerdown',x0,y0,tgt);for(let i=1;i<=8;i++){f('pointermove',x0+(x1-x0)*i/8,y0+(y1-y0)*i/8);await new Promise(r=>setTimeout(r,16))}
f('pointerup',x1,y1);await new Promise(r=>setTimeout(r,450));return location.hash}"""
r = {'engine': eng, 'errors': []}
with sync_playwright() as p:
    b = getattr(p, eng).launch()
    def page(w, h):
        pg = b.new_page(viewport={'width': w, 'height': h}, has_touch=True); pg.on('pageerror', lambda e: r['errors'].append(str(e)[:160])); return pg
    pg = page(430, 932)
    pg.goto(B + '03_APPLICATION/index.html#home'); pg.wait_for_timeout(2200)
    r['home'] = pg.evaluate("""()=>{const i=document.querySelector('.g5-hero-symbol');const nav=[...document.querySelectorAll('nav[aria-label="التنقل الرئيسي"]>button')].map(b=>getComputedStyle(b,'::before').backgroundImage.split('/').pop().replace('")',''));
      return {royal:!!i&&i.src.endsWith('/art/omega/A_ROYAL.webp')&&i.complete&&i.naturalWidth===1254,nav}}""")
    # OMEGA R02 — layout B Home is one screen at the iPhone 16 Plus reference and at 390/375; royal splash on #launch;
    # light theme only (also when the system asks for dark).
    r['homeScroll'] = {}
    for w, h in [(430, 932), (390, 844), (375, 812)]:
        q = page(w, h); q.goto(B + '03_APPLICATION/index.html#home'); q.wait_for_timeout(1800)
        r['homeScroll'][w] = q.evaluate("document.scrollingElement.scrollHeight-innerHeight"); q.close()
    q = page(430, 932); q.goto(B + 'index.html'); q.wait_for_timeout(2200)
    sp = q.evaluate("""()=>{const s=document.querySelector('.omega-splash');const i=s?.querySelector('img');const b=s?.querySelector('button');
      return {shown:!!s,royal:!!i&&i.src.endsWith('/art/omega/A_ROYAL.webp')&&i.naturalWidth>0,enter:b?.textContent.trim(),target:Math.round(b?.getBoundingClientRect().height||0),focus:document.activeElement===b}}""")
    q.locator('.omega-splash button').click(); q.wait_for_timeout(700)
    sp['after'] = [q.evaluate('location.hash'), q.evaluate("!!document.querySelector('.omega-splash')"), q.evaluate("!!document.querySelector('.omega-home')")]
    r['splash'] = sp; q.close()
    q = b.new_page(viewport={'width': 430, 'height': 932}, color_scheme='dark'); q.goto(B + '03_APPLICATION/index.html#settings'); q.wait_for_timeout(1500)
    r['lightOnly'] = q.evaluate("""()=>{const c=getComputedStyle(document.documentElement).colorScheme;const bg=getComputedStyle(document.body,'::before').backgroundImage;
      const t=getComputedStyle(document.querySelector('main')).color.match(/\\d+/g).map(Number);return {scheme:c,paper:bg.includes('paper.webp'),darkText:t[0]+t[1]+t[2]<300}}"""); q.close()
    start = open(root + '/03_APPLICATION/index.html', encoding='utf-8').read()
    r['startScreen'] = 'class="omega-start"' in start and './ui/art/omega/A_ROYAL.webp' in start
    icons = {}
    for sec in pg.evaluate("()=>[]") or []: pass
    secs = json.load(open(root + '/03_APPLICATION/content/routes.json'))['sections']
    for sct in [x for x in secs if x.get('visibility') == 'normal']:
        pg.goto(B + '03_APPLICATION/index.html#section/' + sct['id']); pg.wait_for_timeout(900)
        pg.evaluate("async()=>{for(const i of document.querySelectorAll('img.omega-game-icon')){i.loading='eager';if(!i.complete)await new Promise(r=>{i.onload=i.onerror=r})}}")
        for k, v in pg.evaluate("()=>Object.fromEntries([...document.querySelectorAll('.cr-puzzle-card')].map(c=>[c.dataset.warmPuzzle,!!c.querySelector('img.omega-game-icon')&&c.querySelector('img.omega-game-icon').naturalWidth>0]))").items():
            icons[k] = icons.get(k, False) or v
    r['gameIcons'] = {'shown': len(icons), 'loaded': sum(icons.values()), 'missing': sorted(set(ids) - {k for k, v in icons.items() if v})}
    cols = {}
    for w, h in [(375, 667), (390, 844), (430, 932), (500, 932)]:
        q = page(w, h); q.goto(B + '03_APPLICATION/index.html#section/palace'); q.wait_for_timeout(1500)
        cols[w] = q.evaluate("()=>getComputedStyle(document.querySelector('.cr-puzzle-grid')).gridTemplateColumns.split(' ').length"); q.close()
    r['gridColumns'] = cols
    scenes = {}
    for g in ids:
        pg.goto(B + '03_APPLICATION/index.html#puzzle/' + g); pg.wait_for_timeout(1300)
        scenes[g] = pg.evaluate("()=>{const s=document.querySelector('#screen');return s.dataset.uxe===location.hash.split('/')[1]&&getComputedStyle(s).getPropertyValue('--uxe-scene').includes('/assets/experience/art/')&&getComputedStyle(s).backgroundImage.includes('/assets/experience/art/')}")
    r['scenes'] = {'bound': sum(scenes.values()), 'of': len(ids), 'missing': [k for k, v in scenes.items() if not v]}
    pg.goto(B + '03_APPLICATION/index.html#library'); pg.wait_for_timeout(1000)
    r['sceneClearedOffPuzzle'] = pg.evaluate("()=>!document.querySelector('#screen').dataset.uxe&&!getComputedStyle(document.querySelector('#screen')).getPropertyValue('--uxe-scene').trim()")
    pg.goto(B + 'NEUROGENESIS/index.html'); pg.wait_for_timeout(1500)
    pg.evaluate("async()=>{for(const i of document.querySelectorAll('img.classic-art')){i.loading='eager';if(!i.complete||!i.naturalWidth)await new Promise(r=>{i.onload=i.onerror=r;setTimeout(r,3000)})}}")
    r['brainIcons'] = pg.evaluate("()=>{const a=[...document.querySelectorAll('img.classic-art')];return {scene:a.some(i=>i.src.endsWith('/NEUROGENESIS/art/omega/scene.webp')&&i.naturalWidth===594),deduce:a.some(i=>i.src.endsWith('/NEUROGENESIS/art/omega/deduce.webp')&&i.naturalWidth===651),legacyOthers:a.filter(i=>i.src.includes('/LEGACY_NEURO/ui/art/games/')).length}}")
    sw = {}
    for name, route, pts in [('commit', '#section/palace', [410, 500, 180, 505]), ('short', '#section/palace', [410, 500, 330, 505]),
                             ('vertical', '#section/palace', [410, 500, 400, 200]), ('outerEdge', '#section/palace', [425, 500, 150, 505]),
                             ('inPuzzle', '#puzzle/pz_lock', [410, 500, 150, 505]), ('noBackControl', '#home', [410, 500, 150, 505])]:
        pg.goto(B + '03_APPLICATION/index.html' + route); pg.wait_for_timeout(1800); sw[name] = pg.evaluate(SWIPE, pts)
    r['swipe'] = sw
    b.close()
r['PASS'] = (r['home']['royal'] and r['home']['nav'] == ['home.webp', 'book.webp', 'prize.webp', 'gear.webp']   # R02: integrated 4-tab strip (01_Concepts p5 meanings)
             and all(v <= 0 for v in r['homeScroll'].values()) and r['splash'] == {'shown': True, 'royal': True, 'enter': 'دخول المختبر', 'target': r['splash']['target'], 'focus': True, 'after': ['#home', False, True]} and r['splash']['target'] >= 48
             and r['lightOnly']['scheme'] in ('only light', 'light only') and r['lightOnly']['paper'] and r['lightOnly']['darkText'] and r['startScreen']
             and not r['gameIcons']['missing'] and r['gridColumns'] == {375: 3, 390: 3, 430: 3, 500: 4}
             and r['scenes']['bound'] == 77 and r['sceneClearedOffPuzzle'] and r['brainIcons']['scene'] and r['brainIcons']['deduce'] and r['brainIcons']['legacyOthers'] >= 38
             and sw == {'commit': '#library', 'short': '#section/palace', 'vertical': '#section/palace', 'outerEdge': '#section/palace', 'inPuzzle': '#puzzle/pz_lock', 'noBackControl': '#home'}
             and not r['errors'])
json.dump(r, open(out, 'w'), ensure_ascii=False, indent=1)
print(json.dumps({k: r[k] for k in ('PASS', 'home', 'homeScroll', 'splash', 'lightOnly', 'gameIcons', 'gridColumns', 'scenes', 'sceneClearedOffPuzzle', 'brainIcons', 'swipe', 'errors')}, ensure_ascii=False))
sys.exit(0 if r['PASS'] else 1)
