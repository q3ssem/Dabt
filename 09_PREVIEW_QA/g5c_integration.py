# G5 continuation (W06–W14) integration assertions in a real browser. usage: g5c_integration.py <tree> <engine> <out.json>
import http.server, threading, sys, functools, json
from playwright.sync_api import sync_playwright
root, engine, outp = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/'
IMG_OK = "sel=>[...document.querySelectorAll(sel)].filter(i=>i.complete&&i.naturalWidth>0).length"
BG = "([sel,pseudo])=>{const e=document.querySelector(sel);return e?getComputedStyle(e,pseudo).backgroundImage:''}"
r = {}; errs = []
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    for motion in ['no-preference', 'reduce']:
        ctx = b.new_context(viewport={'width': 430, 'height': 932}, has_touch=True, reduced_motion=motion)
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        pg.goto(base + '03_APPLICATION/index.html#home'); pg.wait_for_timeout(2000)
        if motion == 'no-preference':
            r['home_pill_icons'] = pg.evaluate(IMG_OK, '.omega-portal img')   # R02 layout B: two portal emblems (globe, mind)
            r['nav_art'] = [pg.evaluate(BG, [f'nav button[data-page={k}]', '::before']).count('url(') for k in ['home','library','progress','settings']]   # R02: integrated 4-tab strip
            r['mast_emblem'] = pg.evaluate("(()=>{const i=document.querySelector('.omega-brand .g5-hero-symbol');return !!i&&i.complete&&i.naturalWidth>0&&i.src.endsWith('/A_ROYAL.webp')})()")   # R02: A ROYAL is the Home mark
            for page, key in [('settings', 'paper.webp'), ('downloads', 'paper.webp'), ('progress', 'paper.webp'), ('journal', 'paper.webp'), ('side', 'paper.webp')]:   # R02: Sacred Luxury paper material on every shell page
                pg.goto(base + '03_APPLICATION/index.html#' + page); pg.wait_for_timeout(900)
                r['wash_' + page] = key in pg.evaluate(BG, ['body', '::before'])
                if page == 'settings': r['settings_divider'] = 'W10_UI_SECTION_DIVIDER' in pg.evaluate(BG, ['.cr-settings-group+.cr-settings-group', '::before'])
                if page == 'progress': r['mastery_crown'] = pg.evaluate(IMG_OK, '.g5-crown')
                if page == 'downloads': r['download_arrow'] = 'W13_ICON_OFFLINE_DOWNLOAD_ARROW' in pg.evaluate(BG, ['[data-g5-icon=download]', '::before'])
            pg.goto(base + '03_APPLICATION/index.html#library'); pg.wait_for_timeout(900); pg.fill('input.search', 'zzzz'); pg.wait_for_timeout(500)
            r['search_empty_scroll'] = pg.evaluate(IMG_OK, '.g5-empty-icon'); r['search_lens'] = 'W13_ICON_LIB_SEARCH_LENS' in pg.evaluate(BG, ['.cr-search-box', '::before'])
            pg.goto(base + 'NEUROGENESIS/index.html'); pg.wait_for_timeout(2500)
            pg.evaluate("()=>document.querySelectorAll('.g5-ng-art').forEach(i=>i.loading='eager')"); pg.mouse.wheel(0, 20000); pg.wait_for_timeout(2500)
            r['ng_art_loaded'] = pg.evaluate(IMG_OK, '.g5-ng-art'); r['ng_cards'] = pg.evaluate("document.querySelectorAll('a.game[data-game]').length")
        pg.goto(base + '03_APPLICATION/index.html#home'); pg.wait_for_timeout(1200); pg.goto(base + '03_APPLICATION/index.html#library'); pg.wait_for_timeout(60)
        r['entry_anim_' + motion] = pg.evaluate("()=>{const a=document.querySelector('#screen').getAnimations();return a.map(x=>[x.animationName,x.effect.getTiming().duration])}")
        ctx.close()
    b.close()
r['pageErrors'] = errs
ok = (r['home_pill_icons'] == 2 and r['nav_art'] == [1]*4 and r['mast_emblem'] and all(r[k] for k in r if k.startswith('wash_'))
      and r['settings_divider'] and r['mastery_crown'] == 1 and r['download_arrow'] and r['search_empty_scroll'] == 1 and r['search_lens']
      and r['ng_cards'] == 16 and r['ng_art_loaded'] == 16 and not errs
      and any(n == 'g5-enter' and d == 220 for n, d in r['entry_anim_no-preference'])
      and all(n != 'g5-enter' for n, d in r['entry_anim_reduce']))
r['PASS'] = ok
json.dump(r, open(outp, 'w'), ensure_ascii=False, indent=1); print(json.dumps(r, ensure_ascii=False)); sys.exit(0 if ok else 1)
