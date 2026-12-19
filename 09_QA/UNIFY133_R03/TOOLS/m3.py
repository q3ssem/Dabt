"""r03 motion checks: P16 fast drag, P27 cancel/drop, P28+P72 in-app reduced motion.
Real touch via CDP in Chromium; pointer (mouse) drag in WebKit. Usage: m3.py ROOT OUT BROWSER W H"""
import sys, json, threading, functools, http.server, os
from playwright.sync_api import sync_playwright
ROOT, OUT, B, W, H = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
os.makedirs(OUT, exist_ok=True)
class Hd(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Hd, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f'http://127.0.0.1:{srv.server_port}/03_APPLICATION/index.html'
RAF = '()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))'
res = {'browser': B, 'viewport': [W, H]}

with sync_playwright() as p:
    br = p.chromium.launch(args=['--no-sandbox']) if B == 'chromium' else p.webkit.launch()
    ctx = br.new_context(viewport={'width': W, 'height': H}, device_scale_factor=2, is_mobile=(B == 'chromium'), has_touch=True, service_workers='block')
    errs = []
    def page_open(rt):
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(rt + ':' + str(e)[:160]))
        pg.goto(BASE + '#puzzle/' + rt); pg.wait_for_timeout(2200)
        t = pg.locator('.cr-stage-gate [data-resume=true], .cr-stage-gate .cr-stage-tile:not([disabled])')
        if t.count() and t.first.is_visible(): t.first.tap(); pg.wait_for_timeout(1200)
        pg.locator('.puzzle-runtime').first.wait_for(timeout=20000); pg.wait_for_timeout(700)
        cdp = pg.context.new_cdp_session(pg) if B == 'chromium' else None
        return pg, cdp
    def mk(pg, cdp):
        def down(x, y):
            if cdp: cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y, 'id': 1}]})
            else: pg.mouse.move(x, y); pg.mouse.down()
            pg.evaluate(RAF)
        def move(x, y):
            if cdp: cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x, 'y': y, 'id': 1}]})
            else: pg.mouse.move(x, y)
            pg.evaluate(RAF)
        def up(cancel=False):
            if cdp: cdp.send('Input.dispatchTouchEvent', {'type': 'touchCancel' if cancel else 'touchEnd', 'touchPoints': []})
            elif cancel:  # WebKit: synthesize pointercancel on the captured target
                pg.evaluate("()=>{const r=document.querySelector('.puzzle-runtime').shadowRoot;const t=r.querySelector('[data-place]')||r;for(const el of [t,r.host]){}const ev=new PointerEvent('pointercancel',{bubbles:true,composed:true,pointerId:1,isPrimary:true});(r.querySelector('.game')||r.firstElementChild).dispatchEvent(ev)}"); pg.mouse.up()
            else: pg.mouse.up()
            pg.wait_for_timeout(350)
        return down, move, up
    LS = "k=>localStorage.getItem(k)"

    # ---------- P16 pz_flow: one fast sweep across two cells ----------
    try:
        pg, cdp = page_open('pz_flow'); down, move, up = mk(pg, cdp)
        info = pg.evaluate("""()=>{const r=document.querySelector('.puzzle-runtime').shadowRoot;const cells=[...r.querySelectorAll('[data-action^="cell:"]')];const n=Math.round(Math.sqrt(cells.length));
          const isEnd=c=>/ختم/.test(c.getAttribute('aria-label')||'');const occ=c=>c.classList.contains('occupied');
          for(let i=0;i<cells.length;i++){if(!isEnd(cells[i]))continue;for(const dir of [1,-1]){const a=i+dir,b=i+2*dir;if(Math.floor(a/n)!==Math.floor(i/n)||Math.floor(b/n)!==Math.floor(i/n)||a<0||b<0||b>=cells.length)continue;
            if(!isEnd(cells[a])&&!isEnd(cells[b])&&!occ(cells[a])&&!occ(cells[b])){const box=x=>{const q=cells[x].getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]};return {n,i,a,b,start:box(i),end:box(b)}}}}return null}""")
        res['P16_fixture'] = info
        before = pg.evaluate(LS, 'mindlab6:pz_flow')
        down(*info['start']); move(*info['end']); up()
        after = pg.evaluate("""f=>{const r=document.querySelector('.puzzle-runtime').shadowRoot;const cells=[...r.querySelectorAll('[data-action^="cell:"]')];return {a:cells[f.a].classList.contains('occupied'),b:cells[f.b].classList.contains('occupied'),covered:r.textContent.match(/الممرات [^/]*/)?.[0]}}""", info)
        saved = pg.evaluate(LS, 'mindlab6:pz_flow')
        pg.screenshot(path=f'{OUT}/P16_after_sweep.jpg', type='jpeg', quality=70)
        pg.reload(); pg.wait_for_timeout(2200)
        t = pg.locator('.cr-stage-gate [data-resume=true], .cr-stage-gate .cr-stage-tile:not([disabled])')
        if t.count() and t.first.is_visible(): t.first.tap(); pg.wait_for_timeout(1200)
        pg.wait_for_timeout(600)
        res['P16'] = {'between_cell_filled': after['a'], 'target_cell_filled': after['b'], 'covered_text': after['covered'],
                      'save_changed': saved != before, 'save_same_after_reopen': pg.evaluate(LS, 'mindlab6:pz_flow') == saved}
        pg.close()
    except Exception as e: res['P16_error'] = str(e)[:300]

    # ---------- P27 pz_xbridge: preview, cancel without save, drop once ----------
    try:
        pg, cdp = page_open('pz_xbridge'); down, move, up = mk(pg, cdp)
        G = """()=>{const r=document.querySelector('.puzzle-runtime').shadowRoot;const all=[...r.querySelectorAll('[data-place]')].filter(x=>!x.disabled);const b=all.find(x=>x.dataset.place==='3')||all[0];const c=r.querySelector('.canyon');if(!b||!c)return null;const q=b.getBoundingClientRect(),k=c.getBoundingClientRect();
          return {len:b.dataset.place,from:[q.x+q.width/2,q.y+q.height/2],to:[k.x+k.width/2,k.y+k.height/2],spans:r.querySelectorAll('[data-place]:disabled').length}}"""
        PRE = "()=>document.querySelector('.puzzle-runtime').shadowRoot.querySelectorAll('.bridge-preview').length"
        SP = "()=>document.querySelector('.puzzle-runtime').shadowRoot.querySelectorAll('[data-place]:disabled').length"
        g = pg.evaluate(G); res['P27_fixture'] = g
        s0 = pg.evaluate(LS, 'mindlab6:pz_xbridge')
        fx, fy = g['from']; tx, ty = g['to']
        if B != 'chromium': pg.locator('.puzzle-runtime').locator('.canyon').scroll_into_view_if_needed(); g = pg.evaluate(G); fx, fy = g['from']; tx, ty = g['to']
        down(fx, fy)
        for j in (0.25, 0.5, 0.75, 1): move(fx + (tx - fx) * j, fy + (ty - fy) * j)
        preview_mid = pg.evaluate(PRE); save_mid = pg.evaluate(LS, 'mindlab6:pz_xbridge')
        pg.screenshot(path=f'{OUT}/P27_preview.jpg', type='jpeg', quality=70)
        up(cancel=True)
        cancel = {'preview_during_drag': preview_mid, 'no_save_during_drag': save_mid == s0, 'preview_removed': pg.evaluate(PRE) == 0,
                  'no_save_after_cancel': pg.evaluate(LS, 'mindlab6:pz_xbridge') == s0, 'spans_unchanged': pg.evaluate(SP) == g['spans']}
        g2 = pg.evaluate(G); fx, fy = g2['from']; tx, ty = g2['to']
        down(fx, fy)
        for j in (0.25, 0.5, 0.75, 1): move(fx + (tx - fx) * j, fy + (ty - fy) * j)
        up()
        pg.wait_for_timeout(500)
        drop = {'spans_plus_one': pg.evaluate(SP) == g2['spans'] + 1, 'preview_removed': pg.evaluate(PRE) == 0}
        s1 = pg.evaluate(LS, 'mindlab6:pz_xbridge'); drop['save_changed'] = s1 != s0
        pg.screenshot(path=f'{OUT}/P27_after_drop.jpg', type='jpeg', quality=70)
        pg.reload(); pg.wait_for_timeout(2200)
        t = pg.locator('.cr-stage-gate [data-resume=true], .cr-stage-gate .cr-stage-tile:not([disabled])')
        if t.count() and t.first.is_visible(): t.first.tap(); pg.wait_for_timeout(1200)
        pg.wait_for_timeout(600)
        drop['save_same_after_reopen'] = pg.evaluate(LS, 'mindlab6:pz_xbridge') == s1
        drop['spans_after_reopen'] = pg.evaluate(SP)
        res['P27'] = {'cancel': cancel, 'drop': drop}
        pg.close()
    except Exception as e: res['P27_error'] = str(e)[:300]

    # ---------- P28 / P72: in-app reduced motion ----------
    for rt, attr, sel in [('pz_xcave', 'data-steady-torches', '.flame'), ('pz_asilent', 'data-p72-still', '.event-object')]:
        try:
            pg, _ = page_open(rt)
            pre = '[data-action^="pick:"]' if rt == 'pz_xcave' else '[data-action="next"]'
            pg.locator('.puzzle-runtime').locator(pre).first.tap(); pg.wait_for_timeout(250)
            RUN = "s=>{const r=document.querySelector('.puzzle-runtime').shadowRoot;const els=[...r.querySelectorAll(s)];return {count:els.length,running:els.flatMap(e=>e.getAnimations()).filter(a=>a.playState==='running').length}}"
            normal = pg.evaluate(RUN, sel)
            pg.evaluate("()=>document.documentElement.dataset.motion='reduce'"); pg.wait_for_timeout(400)
            reduced = pg.evaluate(RUN, sel)
            has = pg.evaluate("a=>{const r=document.querySelector('.puzzle-runtime').shadowRoot;return !!r.querySelector('['+a+']')}", attr)
            pg.screenshot(path=f'{OUT}/{rt}_reduce.jpg', type='jpeg', quality=70)
            res[rt] = {'normal': normal, 'reduced': reduced, 'attr_set': has, 'pass': has and reduced['running'] == 0}
            pg.close()
        except Exception as e: res[rt + '_error'] = str(e)[:300]
    res['page_errors'] = errs
    br.close()
json.dump(res, open(f'{OUT}/result.json', 'w'), ensure_ascii=False, indent=1)
print(json.dumps(res, ensure_ascii=False))
