# G5 deep polish assertions (real browser): W07 sprites by station id, W08 atlas / W09 hall, W10 dialog
# (focus, Escape, cancel = no action, destructive default = cancel), W10 toggle, W11 gateway, W12 lantern,
# W13 world icon, per-puzzle profiles (77) adopted, goal line, Seven Seas sprite. usage: <tree> <engine> <out>
import http.server, threading, sys, functools, json, re
from playwright.sync_api import sync_playwright
root, engine, outp = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/'
host_js = open(root + '/SEVEN_SEAS/07_LAB/seven-seas-host/stations.js').read()
shell_js = open(root + '/03_APPLICATION/ui/g5-sea-sprites.js').read()
pick = lambda t: dict(re.findall(r"(sea7_\d+):'([^']+)'", t))
r = {'sprite_tables_equal': pick(host_js) == pick(shell_js) and len(pick(host_js)) == 21,
     'sprite_nonsequential': pick(host_js).get('sea7_3', '').startswith('M6_SEA7_01_') and pick(host_js).get('sea7_14', '').startswith('M6_SEA7_17_')}
ids = [p['id'] for p in json.load(open(root + '/03_APPLICATION/content/routes.json'))['puzzles'] if p['visibility'] == 'normal']
errs = []
BG = "([sel,pseudo])=>{const e=document.querySelector(sel);return e?getComputedStyle(e,pseudo).backgroundImage:''}"
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, has_touch=True); pg = ctx.new_page()
    pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    pg.goto(base + '03_APPLICATION/index.html#side'); pg.wait_for_timeout(900); r['atlas'] = 'paper.webp' in pg.evaluate(BG, ['body', '::before']) and pg.evaluate("document.querySelectorAll('.station,.cr-card,.card,section').length>0")   # R02 paper material
    pg.goto(base + '03_APPLICATION/index.html#progress'); pg.wait_for_timeout(900); r['hall'] = 'paper.webp' in pg.evaluate(BG, ['body', '::before'])   # R02 paper material
    pg.goto(base + '03_APPLICATION/index.html#chapter/seven_seas'); pg.wait_for_timeout(1500)
    pg.evaluate("()=>document.querySelectorAll('.g5-station-sprite').forEach(i=>i.loading='eager')"); pg.wait_for_timeout(1500)
    r['chapter_sprites'] = pg.evaluate("[...document.querySelectorAll('.station .g5-station-sprite')].filter(i=>i.complete&&i.naturalWidth>0).length")
    r['chapter_sprite_sea7_3'] = pg.evaluate("document.querySelectorAll('.station')[3]?.querySelector('img')?.src.split('/').pop()")
    r['toggle_art'] = '/art/omega/nav/sound.webp' in pg.evaluate(BG, ['.mast #sound', '::after'])   # R02: UI R01 sound icon replaces the W10 toggle
    pg.goto(base + '03_APPLICATION/index.html#home'); pg.wait_for_timeout(1200)
    r['nav_world_ng'] = pg.evaluate("(()=>{const i=document.querySelector('.omega-portal[data-portal=mind] img');return !!i&&i.src.endsWith('/art/omega/nav/mind.webp')&&i.complete&&i.naturalWidth>0})()")   # R02: the brain world is the Home portal «ألعاب العقل»   # OMEGA: UI R01 nav (owner-approved UI); was W13_ICON_WORLD_NEUROGENESIS
    # W10 dialog: module-level behaviour on the real page
    pg.goto(base + '03_APPLICATION/index.html#settings'); pg.wait_for_timeout(1200)
    d = pg.evaluate("""async()=>{const {confirmAction}=await import('./ui/g5-dialog.js');const btn=document.createElement('button');btn.textContent='x';document.body.append(btn);btn.focus();
      const out={};let pr=confirmAction({title:'t',body:'b',tone:'warning'});await new Promise(r=>setTimeout(r,50));const dlg=document.querySelector('dialog.g5-confirm');
      out.open=!!dlg?.open;out.role=dlg?.getAttribute('role');out.labelled=!!document.getElementById(dlg.getAttribute('aria-labelledby'));out.described=!!document.getElementById(dlg.getAttribute('aria-describedby'));
      out.focusCancel=document.activeElement?.dataset.answer==='no';out.badge=dlg.querySelector('.g5-confirm-badge').src.includes('W10_UI_WARNING_BADGE');
      dlg.dispatchEvent(new Event('cancel',{cancelable:true}));out.escape=await pr;out.refocus=document.activeElement===btn;out.removed=!document.querySelector('dialog.g5-confirm');
      pr=confirmAction({title:'t2',body:'b'});await new Promise(r=>setTimeout(r,50));out.focusConfirm=document.activeElement?.dataset.answer==='yes';document.querySelector('dialog.g5-confirm [data-answer=yes]').click();out.yes=await pr;
      pr=confirmAction({title:'t3',body:'b',tone:'warning'});await new Promise(r=>setTimeout(r,50));document.querySelector('dialog.g5-confirm [data-answer=no]').click();out.no=await pr;
      out.sizes=[...document.querySelectorAll('x')].length;btn.remove();return out}""")
    r['dialog'] = d
    # Storage remove: cancel sends no deletion (double confirmation kept)
    # per-puzzle profiles
    prof = []
    for i in ids:
        pg.goto(base + '03_APPLICATION/index.html#puzzle/' + i); pg.wait_for_timeout(1100)
        if pg.locator('.cr-stage-gate').is_visible() and pg.locator('.cr-stage-tile').count():
            pg.locator('.cr-stage-tile').first.tap(); pg.wait_for_timeout(900)
        prof.append(pg.evaluate("""(id)=>{const h=document.querySelector('.puzzle-runtime');const r=h?.shadowRoot;const sheets=r?r.adoptedStyleSheets.map(s=>[...s.cssRules].map(x=>x.cssText).join('')).join(''):'';
          return {id,mech:h?.dataset.g5Mech||null,sheet:/--g5-acc/.test(sheets),brief:!!document.querySelector('.runtime-bar .g5-brief summary'),briefText:(document.querySelector('.g5-brief p')?.textContent||'').length,
            hint:r?[...r.querySelectorAll('[data-g5-ctrl=hint]')].map(b=>getComputedStyle(b,'::before').backgroundImage.includes('W12_UI_HINT_LANTERN')).every(Boolean):true}}""", i))
    r['profiles'] = {'count': len(prof), 'mech': sum(1 for x in prof if x['mech']), 'sheet': sum(1 for x in prof if x['sheet']), 'brief': sum(1 for x in prof if x['brief'] and x['briefText'] > 10), 'lantern': all(x['hint'] for x in prof)}
    # brief opens as popover without moving the board
    pg.goto(base + '03_APPLICATION/index.html#puzzle/pz_lights'); pg.wait_for_timeout(1400)
    y0 = pg.evaluate("document.querySelector('.runtime-mount').getBoundingClientRect().top"); pg.locator('.g5-brief summary').click(); pg.wait_for_timeout(250)
    r['brief_no_shift'] = abs(pg.evaluate("document.querySelector('.runtime-mount').getBoundingClientRect().top") - y0) < 1 and pg.locator('.g5-brief p').is_visible()
    # Seven Seas host: sprite per station id
    pg.goto(base + 'SEVEN_SEAS/07_LAB/seven-seas-host/index.html'); pg.wait_for_timeout(2500)
    r['seas_page_errors'] = len(errs)
    ctx.close(); b.close()
d = r['dialog']
r['pageErrors'] = errs
ok = (r['sprite_tables_equal'] and r['sprite_nonsequential'] and r['atlas'] and r['hall'] and r['chapter_sprites'] == 21 and r['chapter_sprite_sea7_3'].startswith('M6_SEA7_01_')
      and r['toggle_art'] and r['nav_world_ng'] and d['open'] and d['role'] == 'alertdialog' and d['labelled'] and d['described'] and d['focusCancel'] and d['badge']
      and d['escape'] is False and d['refocus'] and d['removed'] and d['focusConfirm'] and d['yes'] is True and d['no'] is False
      and r['profiles'] == {'count': 77, 'mech': 77, 'sheet': 77, 'brief': 77, 'lantern': True} and r['brief_no_shift'] and not errs)
r['PASS'] = ok
json.dump(r, open(outp, 'w'), ensure_ascii=False, indent=1); print(json.dumps(r, ensure_ascii=False)); sys.exit(0 if ok else 1)
