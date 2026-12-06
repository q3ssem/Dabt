"""IDENTITY LOCK browser check: data saved by the previous build under pz_qa_b06_NN (storage state
captured from d441358) opens under pz_ml10_NN: partial save restored with the same state, solved
station keeps its single progress record (no second reward), old keys removed, fresh session works.
usage: identity_migration.py <engine> <old-storage-state.json> <partial17.json>"""
import sys, json
from playwright.sync_api import sync_playwright
engine, state, partial = sys.argv[1], sys.argv[2], open(sys.argv[3]).read()
from pathlib import Path
W = json.load(open(Path(__file__).with_name('witnesses.local.json')))  # from witness_export.mjs (QA only)
U = 'http://127.0.0.1:8765/ATHRAN/regenesis/index.html'
FIRE = "([ev,a])=>document.querySelector('#runtime').firstElementChild.dispatchEvent(new CustomEvent(ev,{bubbles:true,detail:a}))"
r = {}
with sync_playwright() as p:
    b = getattr(p, engine).launch(); ctx = b.new_context(storage_state=state); pg = ctx.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(U); pg.wait_for_timeout(800)
    r['migration'] = pg.evaluate('athranPreview.identityMigration()')
    r['progress_after_migration'] = pg.evaluate('athranPreview.progress()')
    r['keys'] = sorted(pg.evaluate('Object.keys(localStorage)'))
    pg.goto(U + '#station/ml10_17'); pg.wait_for_timeout(1200)
    r['17_restore'] = pg.evaluate('athranPreview.status().restore')
    r['17_same_state'] = pg.evaluate('JSON.stringify(athranPreview.snapshot().state)') == partial
    for a in W['ml10_17'][1:]: pg.evaluate(FIRE, ['b06:action', a])
    r['17_reward'] = pg.evaluate('athranPreview.status().reward')
    pg.goto(U); pg.goto(U + '#station/ml10_18'); pg.wait_for_timeout(1200)
    r['18_restore'] = pg.evaluate('athranPreview.status().restore')
    for a in W['ml10_18']: pg.evaluate(FIRE, ['b06:action', a])
    r['18_reward_again'] = pg.evaluate('athranPreview.status().reward')
    pg.goto(U); pg.wait_for_timeout(600)
    r['progress_final'] = pg.evaluate('athranPreview.progress()')
    r['second_load_migration'] = pg.evaluate('athranPreview.identityMigration()')
    pg.goto(U + '#station/ml10_19'); pg.wait_for_timeout(1200)
    r['19_fresh'] = pg.evaluate('athranPreview.status().restore')
    for a in W['ml10_19']: pg.evaluate(FIRE, ['b06:action', a])
    r['19_reward'] = pg.evaluate('athranPreview.status().reward')
    r['progress_end'] = pg.evaluate('athranPreview.progress()')
    r['errors'] = errs
    b.close()
ok = (len(r['migration']['saves']) == 2 and not r['migration']['conflicts'] and not r['migration']['errors']
      and r['progress_after_migration'] == ['pz_ml10_18'] and not any('pz_qa_b06' in k for k in r['keys'])
      and r['17_restore'] == 'ok' and r['17_same_state'] and r['17_reward'] is True
      and r['18_reward_again'] is False and sorted(r['progress_final']) == ['pz_ml10_17', 'pz_ml10_18']
      and r['second_load_migration'] == {'saves': [], 'progress': [], 'conflicts': [], 'errors': []}
      and r['19_fresh'] == 'missing' and r['19_reward'] is True and sorted(r['progress_end']) == ['pz_ml10_17', 'pz_ml10_18', 'pz_ml10_19']
      and not r['errors'])
print(engine, 'PASS' if ok else 'FAIL', json.dumps(r, ensure_ascii=False))
sys.exit(0 if ok else 1)
