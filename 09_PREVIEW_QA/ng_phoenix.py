"""PHOENIX III trial checks for the 16 brain games (new presentation layer only).
For each game: start screen with its cover (2:3) and no round behind it, sound toggle on, real play
to the result with the same generic driver as ng_final.py, then checks on the fired effects:
none in study/exposure/sequence/mask/motion, none before the result in timed modes, NG15 silent
while driving, NG08 neutral 'move' only, exactly one result cue, no replay on redraw/background.
Also the 16 menu icons (256 WebP) and zero failed requests. Screenshots: cover / play / result.
usage: ng_phoenix.py <engine> <base-url> <out-dir> [width height]"""
import sys, json, re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
sys.path.insert(0, str(Path(__file__).parent))
engine, base, out = sys.argv[1], sys.argv[2].rstrip('/'), Path(sys.argv[3])
W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (390, 844)
out.mkdir(parents=True, exist_ok=True)
STEP = re.search(r'STEP = """(.*?)"""', (Path(__file__).parent / 'ng_final.py').read_text(), re.S).group(1)
LAB = {g: l for l, gs in {'R04': ['NG03', 'NG07', 'NG21', 'NG22', 'NG23', 'NG25'], 'WAVE_2': ['NG06', 'NG09', 'NG10', 'NG13', 'NG17'], 'WAVE_3': ['NG04', 'NG08', 'NG15', 'NG16', 'NG24']}.items() for g in gs}
RUNS = [(g, 'practice') for g in LAB] + [('NG15', 'timed'), ('NG24', 'timed')]
SENSITIVE = {'study', 'exposure', 'sequence', 'mask', 'motion', 'warmup'}
HIST = "import('/NEUROGENESIS/phoenix.mjs').then(m=>m.sfx.history.slice())"
HIDE = "Object.defineProperty(document,'hidden',{configurable:true,get:()=>%s});document.dispatchEvent(new Event('visibilitychange'))"
report, problems = {}, {}
with sync_playwright() as p:
    br = getattr(p, engine).launch()
    ctx = br.new_context(viewport={'width': W, 'height': H}); pg = ctx.new_page(); failed = []
    pg.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    pg.goto(f'{base}/NEUROGENESIS/index.html'); pg.wait_for_timeout(600)
    # CRYSTAL R03.2 (3a14a96) replaced the menu raster icons with line icons on purpose; the 16 PHOENIX
    # WebP icons are kept as art (ART FREEZE): check both — CRYSTAL icon per game, and every WebP still loads at 256px.
    icons = pg.evaluate("[...document.querySelectorAll('a.game[data-game]')].map(a=>({g:a.dataset.game,svg:!!a.querySelector('svg.cr-icon'),cw:Math.round(a.querySelector('svg.cr-icon')?.getBoundingClientRect().width||0)}))")
    import glob, os
    webps = sorted(glob.glob('NEUROGENESIS/**/*icon*/*.webp', recursive=True)) or sorted(glob.glob('NEUROGENESIS/**/*icon*.webp', recursive=True))
    art = pg.evaluate("async us=>Promise.all(us.map(u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i.naturalWidth);i.onerror=()=>r(0);i.src=u})))", ['/' + w for w in webps])
    pg.screenshot(path=str(out / f'menu_{engine}_{W}.png'), full_page=True)
    report['menu'] = {'icons': icons, 'art': dict(zip(webps, art)), 'failed': list(failed)}
    if len(icons) != 16 or not all(i['svg'] and i['cw'] > 0 for i in icons) or len(webps) != 16 or any(w != 256 for w in art) or failed: problems['menu'] = report['menu']
    ctx.close()
    for g, mode in RUNS:
        ctx = br.new_context(viewport={'width': W, 'height': H}); pg = ctx.new_page(); failed, errors, audio = [], [], set()
        pg.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.on('request', lambda r: audio.add(r.url.rsplit('/', 1)[1]) if '/audio/sfx/' in r.url else None)
        pg.on('pageerror', lambda e: errors.append(str(e)[:160]))
        pg.goto(f'{base}/NEUROGENESIS/{LAB[g]}/index.html?game={g}')
        expect(pg.locator('#round')).to_have_attribute('data-phase', 'cover')
        expect(pg.locator('#round')).to_have_attribute('data-game', g)
        cover = pg.evaluate("(()=>{const i=document.querySelector('#round .ng-cover img');return i&&{w:i.naturalWidth,h:i.naturalHeight,src:i.getAttribute('src')}})()")
        pg.wait_for_function("document.querySelector('#round .ng-cover img')?.complete")
        cover = pg.evaluate("(()=>{const i=document.querySelector('#round .ng-cover img');return {w:i.naturalWidth,h:i.naturalHeight,src:i.getAttribute('src')}})()")
        if mode == 'practice': pg.screenshot(path=str(out / f'{g}-0-cover.png'))
        pg.locator('#sfx-toggle').click()
        if mode == 'timed':
            pg.select_option('#mode', 'timed')   # mode change starts a round directly (no cover)
        else:
            pg.locator('#round [data-action="cover-start"]').click()
        pg.wait_for_timeout(700)
        if mode == 'practice': pg.screenshot(path=str(out / f'{g}-1-start.png'))
        shot = False
        for i in range(400 if g == 'NG15' else 80):
            ph = pg.evaluate("document.querySelector('#round').dataset.phase")
            if ph in ('done', 'cancelled'): break
            if ph in ('play', 'motion', 'sequence', 'exposure') and not shot and mode == 'practice':
                pg.wait_for_timeout(250); pg.screenshot(path=str(out / f'{g}-2-play.png')); shot = True
            pg.evaluate(STEP); pg.wait_for_timeout(500 if ph in ('motion', 'sequence', 'exposure', 'mask') else 160)
            if pg.evaluate("document.querySelector('#round').dataset.phase") == 'done': break
        phase = pg.evaluate("document.querySelector('#round').dataset.phase")
        if mode == 'practice': pg.wait_for_timeout(300); pg.screenshot(path=str(out / f'{g}-3-result.png'))
        hist = pg.evaluate(HIST)
        pg.evaluate(HIDE % 'true'); pg.wait_for_timeout(60); pg.evaluate(HIDE % 'false'); pg.wait_for_timeout(200)
        hist_after_bg = pg.evaluate(HIST)
        v = []
        res = [h for h in hist if h['to'] == 'done']
        for h in hist:
            if h['from'] in SENSITIVE: v.append(f"effect during {h['from']}: {h}")
            if h['ev'] in ('correct', 'wrong', 'round-end') and h['to'] != 'done': v.append(f'result cue before result: {h}')
            if (mode == 'timed' or g == 'NG15') and h['to'] != 'done': v.append(f'effect before result in timed/NG15: {h}')
            if g == 'NG08' and h['to'] == 'play' and h['ev'] not in ('move',): v.append(f'NG08 non-neutral step cue: {h}')
            if not h['audible']: v.append(f'toggle not applied: {h}')
        if phase == 'done' and len(res) != 1: v.append(f'result cues: {len(res)}')
        if hist_after_bg != hist: v.append('effects fired again after background/return')
        if phase != 'done': v.append(f'round ended in {phase}')
        if not cover or cover['w'] != 1024 or cover['h'] != 1536: v.append(f'cover {cover}')
        if failed or errors: v.append({'failed': failed, 'errors': errors})
        key = f'{g}:{mode}'
        report[key] = {'cover': cover, 'phase': phase, 'effects': hist, 'audioRequested': sorted(audio), 'violations': v}
        if v: problems[key] = v
        ctx.close()
    br.close()
(out / f'NG_PHOENIX_{engine}_{W}x{H}.json').write_text(json.dumps(report, ensure_ascii=False, indent=1))
runs = [k for k in report if k != 'menu']
print(f'{engine} {W}x{H}: games {len(runs)} runs; menu icons {len(report["menu"]["icons"])}; effects {sum(len(report[k]["effects"]) for k in runs)}; problems {list(problems)}')
assert not problems, problems
