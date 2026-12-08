"""QA — real audio playback calls (not just a toggle state). Hooks HTMLMediaElement.play and Web Audio source
start() from page start, then: sound OFF + taps -> must play nothing; sound ON + taps -> must really start playback
(media.play resolved / audio sources started, AudioContext running). Covers a puzzle in the app, a NEUROGENESIS game
and a classic game. Headless browsers have no speakers: this proves playback is requested and decoded, not heard.
Usage: audio_real.py <engine> <base>"""
import sys, json
from playwright.sync_api import sync_playwright
ENG, B = sys.argv[1], sys.argv[2].rstrip('/')
HOOK = """(()=>{const L=window.__audio={play:0,playOk:0,playErr:[],src:0,ctx:[]};
 const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){L.play++;const r=P.call(this);if(r&&r.then)r.then(()=>L.playOk++,e=>L.playErr.push(String(e).slice(0,80)));return r};
 for(const C of [window.AudioBufferSourceNode,window.OscillatorNode]){if(!C)continue;const S=C.prototype.start;C.prototype.start=function(...a){L.src++;return S.apply(this,a)}}
 const AC=window.AudioContext||window.webkitAudioContext;if(AC){const W=function(...a){const c=new AC(...a);L.ctx.push(c);return c};W.prototype=AC.prototype;window.AudioContext=W;if(window.webkitAudioContext)window.webkitAudioContext=W}})()"""
DEEPTAP = """([sel,i])=>{let o=[];const w=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);if(e.matches&&e.matches(sel)&&!e.disabled&&e.getBoundingClientRect().width>8)o.push(e)});w(document);if(o.length)o[i%o.length].click();return o.length}"""
STATE = "()=>({play:window.__audio.play,playOk:window.__audio.playOk,src:window.__audio.src,ctx:window.__audio.ctx.map(c=>c.state),err:window.__audio.playErr.slice(0,2)})"
res = {}
with sync_playwright() as p:
    br = getattr(p, ENG).launch(args=['--autoplay-policy=no-user-gesture-required'] if ENG == 'chromium' else [])
    def fresh():
        ctx = br.new_context(viewport={'width': 430, 'height': 932}); ctx.add_init_script(HOOK); return ctx, ctx.new_page()
    # 1) app puzzles that ship sound files: sound off, then on (hint / reset / moves)
    TAPS = """([re_])=>{const rx=new RegExp(re_);let o=[];const w=r=>r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)w(e.shadowRoot);if(e.tagName==='BUTTON'&&!e.disabled&&rx.test(e.textContent.trim())&&e.getBoundingClientRect().width>8)o.push(e)});w(document.querySelector('.runtime-mount'));o.forEach(b=>b.click());return o.length}"""
    for pid in ['pz_rush', 'pz_laser', 'pz_xreef']:
        for mode in ['off', 'on']:
            ctx, pg = fresh()
            pg.goto(B + '/03_APPLICATION/index.html#puzzle/' + pid); pg.wait_for_timeout(2500)
            label = pg.locator('.runtime-sound').inner_text()
            if (mode == 'on') != ('مفعّل' in label):
                pg.locator('.runtime-sound').click(); pg.wait_for_timeout(400)
            label2 = pg.locator('.runtime-sound').inner_text()
            for i in range(4):
                pg.evaluate(TAPS, ['^(تلميح|إعادة|من جديد)$']); pg.wait_for_timeout(600)
                pg.evaluate(DEEPTAP, ['.cell,.tile,.mirror,[data-i],.grid button,.board button', i]); pg.wait_for_timeout(400)
            res[f'{pid}, sound {mode}'] = {'toggle': label2, **pg.evaluate(STATE)}
            ctx.close()
    # 2) NEUROGENESIS game
    ctx, pg = fresh()
    pg.goto(B + '/NEUROGENESIS/R04/index.html?game=NG03'); pg.wait_for_timeout(2500)
    for i in range(10): pg.evaluate(DEEPTAP, ['button', i]); pg.wait_for_timeout(250)
    res['NEUROGENESIS NG03 (default sound)'] = pg.evaluate(STATE); ctx.close()
    # 3) classic game (its own audio engine)
    ctx, pg = fresh()
    pg.goto(B + '/LEGACY_NEURO/index.html?game=piano'); pg.wait_for_timeout(3000)
    pg.evaluate(DEEPTAP, ['#go', 0]); pg.wait_for_timeout(3500)
    for i in range(6): pg.evaluate(DEEPTAP, ['#stage button', i]); pg.wait_for_timeout(300)
    res['classic piano (default sound)'] = pg.evaluate(STATE); ctx.close()
    br.close()
for k, v in res.items(): print(ENG, '|', k, '|', json.dumps(v, ensure_ascii=False))
offs=[v for k,v in res.items() if k.endswith('sound off')];ons=[v for k,v in res.items() if k.endswith('sound on')]
silent_off=all(v['play']+v['src']==0 for v in offs);plays_on=sum(1 for v in ons if v['playOk']+v['src']>0)
print(ENG, 'sound OFF plays nothing:', 'PASS' if silent_off else 'FAIL', '| sound ON really plays in', plays_on, 'of', len(ons), 'puzzles')
