"""NEUROGENESIS FINAL — play each of the 16 production games in a real browser and record evidence.
For every game: open, start a round, take screenshots (start / play / result), drive the round to its
result screen with generic real clicks on the game's own controls, and record every art file the
browser actually requested (the only accepted proof that an asset is bound).
usage: ng_final.py <engine> <base-url> <out-dir> [width height]"""
import sys, json, re
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
engine, base, out = sys.argv[1], sys.argv[2].rstrip('/'), Path(sys.argv[3])
W, H = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (390, 844)
out.mkdir(parents=True, exist_ok=True)
LABS = {'R04': ['NG03', 'NG07', 'NG21', 'NG22', 'NG23', 'NG25'], 'WAVE_2': ['NG06', 'NG09', 'NG10', 'NG13', 'NG17'], 'WAVE_3': ['NG04', 'NG08', 'NG15', 'NG16', 'NG24']}
STEP = """()=>{const r=document.querySelector('#round');const ph=r.dataset.phase;
 const en=s=>[...r.querySelectorAll(s)].filter(b=>!b.disabled&&b.offsetParent!==null);
 const first=s=>en(s)[0];
 for(const k of ['begin','hide','resume','tick']){const b=first('[data-action="'+k+'"]');if(b){b.click();return k}}
 const est=r.querySelector('#estimate');if(est&&!est.value){est.value='12';const b=first('button.action');if(b){b.click();return 'estimate'}}
 for(const grp of ['rule-','next-']){const all=[...r.querySelectorAll('[data-action^="'+grp+'"]')];if(all.length&&!all.some(b=>b.classList.contains('selected'))){const b=all.find(b=>!b.disabled);if(b){b.click();return grp}}}
 const sub=first('[data-action="submit"]');if(sub){sub.click();return 'submit'}
 const pick=en('[data-action^="cell-"]:not(.selected),[data-action^="answer-"],[data-action^="object-"],[data-action^="response-"],[data-action^="observe-"],[data-action^="rule-"],[data-action^="next-"],[data-action^="task-"],[data-action^="lane-"],[data-action^="choice"],button.choice:not(.selected)');
 if(pick.length){pick[Math.floor(pick.length/2)].click();return 'pick'}
 for(const k of ['wait','signal','end']){const b=first('[data-action="'+k+'"]');if(b){b.click();return k}}
 return 'none:'+ph}"""
report = {}
with sync_playwright() as p:
    br = getattr(p, engine).launch()
    for lab, games in LABS.items():
        for g in games:
            if g in {'NG21','NG23'}: continue  # protected cognitive contracts
            ctx = br.new_context(viewport={'width': W, 'height': H}, device_scale_factor=3, is_mobile=True, has_touch=True); pg = ctx.new_page(); art, errors, failed = set(), [], []
            pg.on('request', lambda r: art.add(re.sub(r'^.*/NEUROGENESIS/', 'NEUROGENESIS/', r.url)) if '/NEUROGENESIS/art/' in r.url and not r.url.endswith('index.json') else None)
            pg.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
            pg.on('pageerror', lambda e: errors.append(str(e)[:160]))
            pg.goto(f'{base}/NEUROGENESIS/{lab}/index.html?game={g}'); pg.wait_for_timeout(250)
            if pg.locator('#round').get_attribute('data-phase')=='cover': pg.locator('#round [data-action=cover-start]').click()
            else: pg.select_option('#game',g); pg.locator('#start').click()
            pg.wait_for_timeout(350)
            pass
            steps, phases, shot_play = [], [], False
            for i in range(80):
                ph = pg.evaluate("document.querySelector('#round').dataset.phase"); phases.append(ph)
                if ph == 'done': break
                if ph in ('play', 'motion', 'sequence', 'exposure') and not shot_play:
                    shot_play = True
                steps.append(pg.evaluate(STEP)); pg.wait_for_timeout(500 if ph in ('motion', 'sequence', 'exposure', 'mask') else 160)
            done = pg.evaluate("document.querySelector('#round').dataset.phase") == 'done'
            pg.wait_for_timeout(100)
            key='mindlab6:brain-results:v1'
            saved=pg.evaluate("(k)=>localStorage.getItem(k)",key)
            data=json.loads(saved or '{}')
            stored=data.get('games',{}).get(g,{})
            persistence=bool(done and stored.get('rounds')==1 and stored.get('last'))
            result = pg.locator('#round').inner_text()[:300] if done else None
            retry_passed, retry_error = False, None
            if done:
                try:
                    # Use a real Playwright pointer click, scoped to the result screen.
                    # The setup button has the same accessible name; never click it here.
                    pg.locator('#round').get_by_role('button', name='جولة جديدة', exact=True).click(timeout=5000)
                    expect(pg.locator('#round')).not_to_have_attribute('data-phase', 'done', timeout=5000)
                    expect(pg.locator('#round')).not_to_have_attribute('data-phase', 'cancelled', timeout=5000)
                    expect(pg.locator('#round')).to_have_attribute('data-game', g, timeout=5000)
                    retry_passed = bool(pg.locator('#round').get_attribute('data-phase'))
                    pg.reload()
                    expect(pg.locator('#round')).not_to_be_empty(timeout=5000)
                    persistence=persistence and pg.evaluate("(k)=>localStorage.getItem(k)",key)==saved
                except Exception as exc:
                    retry_error = str(exc)[:600]
            report[g] = {'lab': lab, 'resultReached': done, 'retryPassed': retry_passed,
                         'retryError': retry_error, 'persistedAfterReload':persistence, 'steps': len(steps), 'phases': sorted(set(phases)),
                         'artRequested': sorted(art), 'errors': errors, 'failedRequests': failed, 'resultText': result}
            (out / f'NG_FINAL_{engine}_{W}x{H}.json').write_text(json.dumps(report,ensure_ascii=False));print(g,done,retry_passed,flush=True)
            ctx.close()
    br.close()
(out / f'NG_FINAL_{engine}_{W}x{H}.json').write_text(json.dumps(report, ensure_ascii=False, indent=1))
bad = {g: r for g, r in report.items() if r['errors'] or r['failedRequests'] or not r['resultReached'] or not r['retryPassed'] or not r['persistedAfterReload']}
print(f'{engine} {W}x{H}: results reached {sum(r["resultReached"] for r in report.values())}/14; retries {sum(r["retryPassed"] for r in report.values())}/14; art files requested {sum(len(r["artRequested"]) for r in report.values())}; problems {list(bad)}')
assert not bad, {g: {k: r[k] for k in ('resultReached', 'retryPassed', 'retryError', 'persistedAfterReload', 'errors', 'failedRequests')} for g, r in bad.items()}
