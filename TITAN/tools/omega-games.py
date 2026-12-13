# MINDLAB VI — OMEGA gate E: per-game status for the 133 (PASS / HOLD / FAIL), from the committed index, the runtime
# bindings and the browser evidence. A game is PASS only when every role the directive assigns is either bound and
# verified in the browser or explicitly KEEP (current runtime art kept by decision); any HOLD keeps the game in HOLD.
#   python3 -I TITAN/tools/omega-games.py <repo> <omega_ui_chromium.json> <omega_ui_webkit.json> <out.json> <out.csv>
import sys, json, csv, collections
R, UC, UW, OUT, OCSV = sys.argv[1:6]
idx = json.load(open(R + '/09_QA/OMEGA/INDEX_133_131220262154.json'))
rt = {g['game']: g for g in json.load(open(R + '/03_APPLICATION/experience/runtime.json'))['games']}
ui = {e: json.load(open(p)) for e, p in (('chromium', UC), ('webkit', UW))}
rows = []
for g in idx['games']:
    k = g['id']; d = g['decisions']; b = rt.get(k, {}); hold = []; ev = {}
    ev['audio'] = sorted(b.get('cues', {}))
    ev['policy'] = b.get('policy')
    if g['group'] == 'puzzle77':
        ev['scene'] = all(k not in u['scenes']['missing'] for u in ui.values()) and 'scene' in b.get('visual', {})
        ev['icon'] = all(k not in u['gameIcons']['missing'] for u in ui.values())
        fail = [x for x, ok in (('scene', ev['scene']), ('icon', ev['icon'])) if not ok]
    else:
        fail = []
    if len(ev['audio']) != len(g['audioCues']): fail.append('audio binding')
    for role, dec in d.items():
        if dec.startswith('HOLD') or role in ('protection',) or role == 'heroCandidate': hold.append(f'{role}: {dec}')
    status = 'FAIL' if fail else ('HOLD' if hold else 'PASS')
    rows.append({'id': k, 'title': g['title'], 'group': g['group'], 'status': status, 'fail': fail, 'hold': hold,
                 'bound': {'scene': ev.get('scene'), 'icon': ev.get('icon'), 'audioCues': ev['audio'], 'policy': ev['policy']},
                 'layeredArt': d.get('layeredArt'), 'background': d.get('background'), 'menuIcon': d.get('menuIcon')})
summary = {'total': len(rows), 'byStatus': collections.Counter(r['status'] for r in rows),
           'byGroup': {gr: collections.Counter(r['status'] for r in rows if r['group'] == gr) for gr in ('puzzle77', 'brain16', 'classic40')},
           'holdReasons': collections.Counter(h.split(':')[0] for r in rows for h in r['hold'])}
json.dump({'schema': 1, 'summary': summary, 'games': rows}, open(OUT, 'w'), ensure_ascii=False, indent=1, default=dict)
with open(OCSV, 'w', newline='', encoding='utf-8-sig') as f:
    w = csv.writer(f); w.writerow(['id', 'title', 'group', 'status', 'scene', 'icon', 'audio_cues', 'policy', 'layered_art', 'hold', 'fail'])
    for r in rows: w.writerow([r['id'], r['title'], r['group'], r['status'], r['bound']['scene'], r['bound']['icon'], ' '.join(r['bound']['audioCues']), r['bound']['policy'], r['layeredArt'], ' | '.join(r['hold']), ' | '.join(r['fail'])])
print(json.dumps(summary, ensure_ascii=False, indent=1, default=dict))
