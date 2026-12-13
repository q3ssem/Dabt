# MINDLAB VI — Unified Experience Engine, browser checks (Chromium and WebKit).
#  1. Real app, no approvals: runtime.json is the only experience request; no --uxe property on any engine host;
#     a puzzle plays (accepted dispatches reach onCheckpoint) with no page error.
#  1b. Real wrapper path: runtime.json routed (test only) to bind pz_lights; real moves → one engage per accepted move.
#  2. Cue path with a CURRENT repo sound (04_PUZZLES/dragonwar1/004/assets/tap.wav) bound through a test overlay:
#     format choice per engine, an <audio> really loads and plays after a user gesture, mute silences it.
#  3. Visual opt-in: --uxe-board set on the engine host is visible INSIDE the engine's shadow root.
#  4. NEUROGENESIS (PHOENIX III) and classic pages open with no page error and keep their shared sfx path.
# usage: uxe_runtime.py <tree> <engine> <out.json>
import http.server, threading, sys, functools, json
from playwright.sync_api import sync_playwright
root, engine, outp = sys.argv[1:4]
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=root))
threading.Thread(target=s.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{s.server_port}/'
r, errs, reqs = {}, [], []
with sync_playwright() as p:
    b = getattr(p, engine).launch()
    ctx = b.new_context(viewport={'width': 430, 'height': 932}, has_touch=True)
    pg = ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('request', lambda q: reqs.append(q.url))
    pg.goto(base + '03_APPLICATION/index.html#puzzle/pz_lights'); pg.wait_for_timeout(1800)
    if pg.locator('.cr-stage-gate').is_visible() and pg.locator('.cr-stage-tile').count():
        pg.locator('.cr-stage-tile').first.tap(); pg.wait_for_timeout(1200)
    # play a few real moves through the engine's own controls
    moved = pg.evaluate("""()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;const lamps=r?[...r.querySelectorAll('.lamp,button.cell,[data-cell]')]:[];lamps.slice(0,3).forEach(l=>l.click());return lamps.length}""")
    pg.wait_for_timeout(400)
    r['app_puzzle_controls'] = moved
    # OMEGA: the committed runtime.json binds all 133; the app's own instance records the real cues of the moves above.
    r['real_binding'] = pg.evaluate("async()=>{const m=await import('./experience/experience.mjs');const x=await m.loadExperience();return {bound:x.bound('pz_lights'),played:x.history.filter(h=>h.game==='pz_lights'&&h.played).map(h=>h.played)}}")
    # 1b. Real wrapper path: same app, runtime.json answered (test-only route) with pz_lights bound to CURRENT repo
    #     sounds; real moves through the engine's own controls → accepted (legacy driver: state changed) → one cue each.
    ctx2 = b.new_context(viewport={'width': 430, 'height': 932}, has_touch=True)  # fresh context: first load is not yet SW-controlled, so the route sees runtime.json
    p2 = ctx2.new_page(); p2.on('pageerror', lambda e: errs.append('wrapper:' + str(e)[:200]))
    fixture = {'enabled': True, 'games': [{'game': 'pz_lights', 'kind': 'puzzle', 'policy': 'play', 'cues': {'engage': {'wav': {'path': '04_PUZZLES/dragonwar1/004/assets/tap.wav'}}, 'finish': {'wav': {'path': '04_PUZZLES/dragonwar1/004/assets/success.wav'}}}}]}
    p2.route('**/experience/runtime.json', lambda route: route.fulfill(status=200, content_type='application/json', body=json.dumps(fixture)))
    p2.goto(base + '03_APPLICATION/index.html#puzzle/pz_lights'); p2.wait_for_timeout(1800)
    if p2.locator('.cr-stage-gate').is_visible() and p2.locator('.cr-stage-tile').count():
        p2.locator('.cr-stage-tile').first.tap(); p2.wait_for_timeout(1200)
    p2.evaluate("()=>{const r=document.querySelector('.puzzle-runtime')?.shadowRoot;const l=r?[...r.querySelectorAll('.lamp,button.cell,[data-cell]')]:[];l.slice(0,3).forEach((x,i)=>setTimeout(()=>x.click(),i*200))}")
    p2.wait_for_timeout(1200)
    r['wrapper'] = p2.evaluate("async()=>{const m=await import('./experience/experience.mjs');const x=await m.loadExperience();return x.history.filter(h=>h.game==='pz_lights').map(h=>({type:h.type??null,cue:h.cue??null,played:h.played,reason:h.reason??null,route:h.route??null}))}")
    ctx2.close()
    r['experience_requests'] = sorted({u.replace(base, '') for u in reqs if '/experience/' in u and not u.endswith('.mjs')})
    r['uxe_props_on_host'] = pg.evaluate("()=>{const h=document.querySelector('.puzzle-runtime');return h?[...h.style].filter(k=>k.startsWith('--uxe-')):null}")
    # 2+3: overlay with current assets
    out = pg.evaluate("""async()=>{
      const m=await import('./experience/experience.mjs');
      const runtime={enabled:true,games:[{game:'pz_lights',kind:'puzzle',cues:{engage:{wav:{path:'04_PUZZLES/dragonwar1/004/assets/tap.wav'}},finish:{wav:{path:'04_PUZZLES/dragonwar1/004/assets/success.wav'}}},
        visual:{board:{path:'03_APPLICATION/ui/art/g5/W12_UI_STAGE_CRYSTAL_BADGE.webp'}}}]};
      let sound=true;const made=[];
      const x=m.createExperience({runtime,base:new URL('../',location.href).href,settings:()=>({sound,effects:true}),makeAudio:src=>{const a=new Audio(src);made.push(a);return a}});
      const res={format:x.format};
      res.engage=x.onAction('pz_lights',{type:'toggle'},true,null);res.rejected=x.onAction('pz_lights',{type:'toggle'},false,null);
      await new Promise(r=>setTimeout(r,700));
      const a=made[0];res.loaded=!!a&&a.readyState>=2&&!a.error;res.src=a?.src.split('/').slice(-2).join('/');res.playing=!!a&&(!a.paused||a.ended||a.currentTime>0);
      sound=false;await new Promise(r=>setTimeout(r,150));res.mutedCue=x.onCheckpoint('pz_lights',{event:'victory'});
      const host=document.querySelector('.puzzle-runtime');res.boundRoles=x.applyVisual('pz_lights',host);
      const inner=host?.shadowRoot?.querySelector('*:not(style):not(link)');res.inheritedInShadow=inner?getComputedStyle(inner).getPropertyValue('--uxe-board').includes('W12_UI_STAGE_CRYSTAL_BADGE'):false;
      x.applyVisual('none',host);res.cleared=[...host.style].filter(k=>k.startsWith('--uxe-')).length===0;
      return res}""")
    r['overlay'] = out
    # 4: other worlds
    n0 = len(errs); pg.goto(base + 'NEUROGENESIS/classic-play.html?game=dual'); pg.wait_for_timeout(2500)
    pg.wait_for_selector('html[data-classic-ready]', timeout=22000)
    cf = next((f for f in pg.frames if f.evaluate("()=>!!document.getElementById('go')")), pg.main_frame)
    cf.evaluate("()=>{window.__rounds=[];addEventListener('mindlab:classic-round',e=>__rounds.push(e.detail.phase))}")
    cf.click('#go'); pg.wait_for_timeout(2600)
    r['classic_hooks'] = cf.evaluate("async()=>{const m=await import(new URL('../03_APPLICATION/experience/experience.mjs',document.baseURI).href);const x=await m.loadExperience();return {events:__rounds,history:x.history.filter(h=>h.game==='dual'&&(h.route==='classic'||h.cue==='entry')).map(h=>h.phase??(h.cue==='entry'?'start':h.cue)),stagePlaying:!document.getElementById('go')}}")
    r['classic_play_errors'] = errs[n0:]
    for name, u in [('ng', 'NEUROGENESIS/R04/index.html?game=NG03'), ('classic', 'NEUROGENESIS/classic-play.html?game=dual')]:
        n0 = len(errs); pg.goto(base + u); pg.wait_for_timeout(2200)
        r[name + '_errors'] = errs[n0:]
        if name == 'ng': r['ng_phoenix_sfx'] = pg.evaluate("async()=>{const m=await import('/NEUROGENESIS/phoenix.mjs');return typeof m.sfx?.after==='function'&&typeof m.sfx?.roundStart==='function'}")
    ctx.close(); b.close()
r['pageErrors'] = errs
o = r['overlay']
# OMEGA (all 133 bound): only runtime.json and the OPENED game's own approved files are fetched (pz_lights = package
# 031), never another game's; the host carries exactly the roles approved for it (scene).
ok = (r['experience_requests'][0] == '03_APPLICATION/experience/runtime.json' and all(x.startswith('04_PUZZLES/dragonwar1/031/assets/experience/') for x in r['experience_requests'][1:])
      and r['uxe_props_on_host'] == ['--uxe-scene'] and r['app_puzzle_controls'] > 0
      and o['format'] in ('opus', 'wav') and o['engage'] == 'engage' and o['rejected'] is None and o['loaded'] and o['src'] == 'assets/tap.wav' and o['playing']
      and o['mutedCue'] is None and o['boundRoles'] == 1 and r['real_binding']['bound'] and 'engage' in r['real_binding']['played'] and sum(1 for h in r['wrapper'] if h['cue'] == 'engage' and h['played']) >= 2 and all(h['cue'] != 'finish' for h in r['wrapper']) and r['classic_hooks']['events'] == ['start'] and r['classic_hooks']['history'] == ['start'] and r['classic_hooks']['stagePlaying'] and o['inheritedInShadow'] and o['cleared'] and r['ng_phoenix_sfx'] and not errs)
r['PASS'] = ok
json.dump(r, open(outp, 'w'), ensure_ascii=False, indent=1); print(json.dumps(r, ensure_ascii=False)); sys.exit(0 if ok else 1)
