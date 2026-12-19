"""Victory check with real taps: motion before panel, one success sound at the panel, reduce, back, mute, save.
Usage: vic.py ROOT OUT BROWSER W H PUZZLE MOVES_JSON MODE   (MODE: normal|reduce|back|mute)"""
import sys, json, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
ROOT, OUT, B, W, H, PZ, MOVES, MODE = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), sys.argv[6], json.loads(sys.argv[7]), sys.argv[8]
os.makedirs(OUT, exist_ok=True)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hd, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
INIT = """(()=>{window.__plays=[];const P=HTMLMediaElement.prototype,o=P.play;P.play=function(){window.__plays.push({t:performance.now(),src:String(this.src).slice(0,140),hidden:document.hidden});return o.apply(this,arguments)};})()"""
res = {'pz': PZ, 'browser': B, 'w': W, 'mode': MODE}
with sync_playwright() as p:
    br = p.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required']) if B == 'chromium' else p.webkit.launch()
    ctx = br.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=(B == 'chromium'), has_touch=True, service_workers='block')
    ctx.add_init_script(INIT)
    pg = ctx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
    pg.goto(BASE + '#puzzle/' + PZ); pg.wait_for_timeout(2300)
    t = pg.locator('.cr-stage-gate .cr-stage-tile:not([disabled])')
    if t.count() and t.first.is_visible(): t.first.tap(); pg.wait_for_timeout(1200)
    pg.locator('.puzzle-runtime').first.wait_for(timeout=20000); pg.wait_for_timeout(900)
    q = pg.locator('.puzzle-runtime').locator
    if MODE == 'reduce': pg.evaluate("()=>document.documentElement.dataset.motion='reduce'")
    if MODE == 'mute':
        m = pg.get_by_role('button', name='الصوت').first
        if m.count(): m.tap(); pg.wait_for_timeout(300)
        res['mute_label'] = pg.evaluate("()=>[...document.querySelectorAll('button')].map(b=>b.textContent.trim()).find(t=>t.includes('الصوت'))")
    def act(mv):
        if mv.startswith('KEY:'):
            sel, key = mv[4:].rsplit(':', 1); e = q(sel).first; e.focus(); e.press(key)
        elif mv.startswith('WAIT:'): pg.wait_for_timeout(int(mv[5:])); return
        else: q(mv).first.tap()
        pg.wait_for_timeout(260)
    for mv in MOVES[:-1]: act(mv)
    pg.evaluate("()=>{window.__plays=[]}")
    t0 = pg.evaluate('performance.now()')
    act(MOVES[-1])
    samples = []
    for i in range(60):
        s = pg.evaluate("""()=>({t:performance.now(),pending:!!document.querySelector('[data-victory-pending=true]'),
          dialog:!!document.querySelector('dialog[open]'),anims:(()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;return r?r.getAnimations({subtree:true}).filter(a=>a.playState==='running').length:0})()})""")
        samples.append(s)
        if MODE == 'back' and s['pending'] and not res.get('back_at'):
            res['back_at'] = round(s['t'] - t0); pg.evaluate("()=>{location.hash='#library'}")
        if s['dialog'] and MODE != 'back': break
        pg.wait_for_timeout(100)
    pg.wait_for_timeout(1200)
    first_pending = next((round(s['t'] - t0) for s in samples if s['pending']), None)
    first_dialog = next((round(s['t'] - t0) for s in samples if s['dialog']), None)
    res.update(first_pending_ms=first_pending, panel_ms=first_dialog,
               max_running_anims_before_panel=max([s['anims'] for s in samples if not s['dialog']] or [0]),
               plays=[{**x, 't': round(x['t'] - t0)} for x in pg.evaluate('window.__plays')],
               dialog_now=pg.evaluate("()=>!!document.querySelector('dialog[open]')"), hash=pg.evaluate('location.hash'),
               panel_text=(pg.locator('dialog[open]').first.inner_text()[:80] if pg.locator('dialog[open]').count() else None))
    pg.screenshot(path=f'{OUT}/{PZ}_{B}_{W}_{MODE}.jpg', type='jpeg', quality=60)
    save = pg.evaluate(f"()=>localStorage.getItem('mindlab6:{PZ}')")
    res['saved'] = bool(save)
    pg.goto(BASE + '#library'); pg.wait_for_timeout(800); pg.goto(BASE + '#puzzle/' + PZ); pg.wait_for_timeout(2500)
    res['save_same_after_reopen'] = pg.evaluate(f"()=>localStorage.getItem('mindlab6:{PZ}')") == save
    res['errors'] = errs
    br.close()
print(json.dumps(res, ensure_ascii=False))
