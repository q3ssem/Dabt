# MINDLAB VI — OMEGA FINAL INTEGRATION — gate A: the 133 intake index (read-only on every source).
# For each runtime ID of the 133 (09_QA/UXE/GAME_IDENTITY.json, catalog k), it lists every VERIFIED source the owner's
# directive names, per role and version, with path and SHA-256 as found in the staged packages, then the decision
# the directive fixes for that role (ACTIVE in the candidate / HOLD / PROTECTED) and the gaps.
#   python3 -I TITAN/tools/omega-index.py <omega_root> <repo_root> <out.json>
# omega_root holds staging/ (39 central), staging2/ (UI 08, LAST37 R02 deltas, BRAIN R04), staging3/ (FIRST40 R01),
# control/x/ (OMEGA_CONTROL_R01). LAST37 R01 single packages: <omega_root>/../uxe/inbox/lib37 (verified in UXE R02).
import sys, os, json, hashlib, csv, re, zipfile, collections

O, R, OUT = sys.argv[1:4]
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rel(p): return os.path.relpath(p, O)
ident = json.load(open(os.path.join(R, '09_QA/UXE/GAME_IDENTITY.json')))['games']
cat = {c['k']: c for c in json.load(open(os.path.join(O, 'control/x/CATALOG_133_REFERENCE.json')))}
ids = [g['id'] for g in ident]
assert len(ids) == 133 and set(ids) == set(cat), 'identity and catalog disagree'

idx = {k: {'id': k, 'title': cat[k]['t'], 'group': {'p': 'puzzle77', 'n': 'brain16', 'c': 'classic40'}[cat[k]['g']],
           'catalogN': cat[k]['n'], 'section': cat[k]['c'], 'roles': collections.defaultdict(list), 'decisions': {}, 'gaps': []}
       for k in ids}
NUM = re.compile(r'^(\d\d)_(.+)$')

def add(k, role, src, path, version, note=None):
    if k not in idx: return
    e = {'source': src, 'path': rel(path), 'sha256': sha(path), 'bytes': os.path.getsize(path), 'version': version}
    if note: e['note'] = note
    idx[k]['roles'][role].append(e)

# 1. Backgrounds 77 — BG_FIRST40_01..09 + BG_LAST37_01..03 (original runtime WebP, never re-encoded)
for pk in sorted(os.listdir(os.path.join(O, 'staging'))):
    if not pk.startswith('BG_'): continue
    for d in sorted(os.listdir(os.path.join(O, 'staging', pk))):
        m = NUM.match(d)
        if not m: continue
        for f in sorted(os.listdir(os.path.join(O, 'staging', pk, d))):
            if f.endswith('.webp'): add(m.group(2), 'background', pk, os.path.join(O, 'staging', pk, d, f), 'BG77')
# 2. Menu icons 133 — 08_MENU_1/2 a/<k>.webp
for pk in ('08_MENU_1', '08_MENU_2'):
    a = os.path.join(O, 'staging2', pk, 'a')
    for f in sorted(os.listdir(a)):
        k = f[:-5]
        if k in idx: add(k, 'menuIcon', pk, os.path.join(a, f), 'UI R01')
# 3. Audio 310 — ACOUSTIC236/<k>/<cue>.{wav,opus} + MENU74/03_SOUND/<k>/{entry,exit}.{wav,opus}
for pk in ('AUDIO310_BASE_01', 'AUDIO310_BASE_02', 'AUDIO310_BASE_03'):
    for d, _, fs in os.walk(os.path.join(O, 'staging', pk)):
        parts = os.path.relpath(d, os.path.join(O, 'staging', pk)).split(os.sep)
        k = parts[-1]
        if k not in idx: continue
        for f in sorted(fs):
            if f.endswith(('.wav', '.opus')): add(k, 'audio', pk, os.path.join(d, f), 'AUDIO310_BASE', f.rsplit('.', 1)[0])
# 4. FIRST40 layered art — STUDIO02_SEVEN (base runtime + geometry for the seven), FIRST40 R01, CENTRAL R02 deltas
for pk in ('STUDIO02_SEVEN_01', 'STUDIO02_SEVEN_02', 'STUDIO02_SEVEN_03'):
    for d in sorted(os.listdir(os.path.join(O, 'staging', pk))):
        m = NUM.match(d)
        if not m: continue
        for dd, _, fs in os.walk(os.path.join(O, 'staging', pk, d)):
            for f in sorted(fs):
                if f.endswith('.webp'): add(m.group(2), 'art', pk, os.path.join(dd, f), 'STUDIO02_MASTER40')
for pk in sorted(os.listdir(os.path.join(O, 'staging3'))):
    for d in sorted(os.listdir(os.path.join(O, 'staging3', pk))):
        m = NUM.match(d)
        if not m: continue
        w = os.path.join(O, 'staging3', pk, d, 'WEBP_RUNTIME')
        if os.path.isdir(w):
            for dd, _, fs in os.walk(w):
                for f in sorted(fs):
                    if f.endswith('.webp'): add(m.group(2), 'art', pk, os.path.join(dd, f), 'FIRST40_R01')
for pk in ('CENTRAL_R02_01', 'CENTRAL_R02_02'):
    for d in sorted(os.listdir(os.path.join(O, 'staging', pk))):
        m = NUM.match(d)
        if not m: continue
        for dd, _, fs in os.walk(os.path.join(O, 'staging', pk, d)):
            for f in sorted(fs):
                if f.endswith('.webp'): add(m.group(2), 'art', pk, os.path.join(dd, f), 'FIRST40_CENTRAL_R02')
# 5. LAST37 — R01 single packages (verified in UXE R02) + R02 owner-approved art delta
lib37 = os.path.join(O, '..', 'uxe', 'inbox', 'lib37')
if os.path.isdir(lib37):
    for z in sorted(os.listdir(lib37)):
        m = NUM.match(z[:-4]) if z.endswith('.zip') else None
        if not m: continue
        k = m.group(2); zp = os.path.join(lib37, z)
        with zipfile.ZipFile(zp) as zf:
            n = sum(1 for i in zf.namelist() if '/WEBP_RUNTIME/' in i and i.endswith('.webp'))
        if k in idx: idx[k]['roles']['art'].append({'source': 'LAST37_R01', 'path': rel(zp), 'sha256': sha(zp),
                                                    'bytes': os.path.getsize(zp), 'version': 'LAST37_R01', 'note': f'{n} runtime WebP (package-level)'})
d2 = os.path.join(O, 'staging2', 'L37R02_CLAUDE_ART_DELTA')
for d in sorted(os.listdir(d2)):
    m = NUM.match(d)
    if not m or not os.path.isdir(os.path.join(d2, d)): continue
    for f in sorted(os.listdir(os.path.join(d2, d))):
        p = os.path.join(d2, d, f)
        add(m.group(2), 'artDelta' if f.endswith('.webp') else 'study', 'L37R02_CLAUDE_ART_DELTA', p, 'LAST37_R02_OWNER_APPROVED')
d3 = os.path.join(O, 'staging2', 'L37R02_CLAUDE_AUDIO_DELTA')
for d in sorted(os.listdir(d3)):
    m = NUM.match(d)
    if m and os.path.isdir(os.path.join(d3, d)):
        for f in sorted(os.listdir(os.path.join(d3, d))): add(m.group(2), 'audioDelta', 'L37R02_CLAUDE_AUDIO_DELTA', os.path.join(d3, d, f), 'LAST37_R02')
# 6. BRAIN56 — R04 packs, R06 sources, R07 assets (buttons/emblems)
for pk in sorted(os.listdir(os.path.join(O, 'staging2'))):
    if not pk.startswith('R04_CLAUDE_'): continue
    pd = os.path.join(O, 'staging2', pk, 'packs')
    for d in sorted(os.listdir(pd)):
        m = NUM.match(d)
        if not m: continue
        for dd, _, fs in os.walk(os.path.join(pd, d)):
            for f in sorted(fs):
                if f.endswith(('.webp', '.wav', '.opus')): add(m.group(2), 'brainR04', pk, os.path.join(dd, f), 'BRAIN56_R04')
for pk in ('BRAIN56_R06_FINAL_ASSETS_01', 'BRAIN56_R06_FINAL_ASSETS_02', 'BRAIN56_R06_FINAL_ASSETS_03'):
    sd = os.path.join(O, 'staging', pk, 'sources')
    for k in sorted(os.listdir(sd)):
        for dd, _, fs in os.walk(os.path.join(sd, k)):
            for f in sorted(fs):
                if f.endswith('.webp'): add(k, 'brainR06', pk, os.path.join(dd, f), 'BRAIN56_R06')
for pk in ('R07_ASSETS_01', 'R07_ASSETS_02', 'R07_ASSETS_03', 'R07_ASSETS_04', 'MINDLAB_BRAIN56_R07_BATCH01'):
    for sub in ('assets', 'assets_R04'):
        sd = os.path.join(O, 'staging', pk, sub)
        if not os.path.isdir(sd): continue
        for k in sorted(os.listdir(sd)):
            for dd, _, fs in os.walk(os.path.join(sd, k)):
                for f in sorted(fs):
                    if f.endswith('.webp'): add(k, 'brainR07', pk + '/' + sub, os.path.join(dd, f), 'BRAIN56_R07' if sub == 'assets' else 'BRAIN56_R04_menu')
# 7. Hero poses — 48 independent poses (not 48 characters); bound only by a state contract
heroes = []
for pk in sorted(x for x in os.listdir(os.path.join(O, 'staging')) if x.startswith('HERO48_')):
    for dd, _, fs in os.walk(os.path.join(O, 'staging', pk)):
        for f in sorted(fs):
            if f.endswith('.webp'):
                p = os.path.join(dd, f); heroes.append({'pose': f[:-5], 'source': pk, 'path': rel(p), 'sha256': sha(p)})
hero9 = list(csv.DictReader(open(os.path.join(O, 'control/x/LAST37_R02_AUDIT/HERO9.csv'), encoding='utf-8-sig')))

# Decisions fixed by the directive (§3–§6) and the UXE contracts already in the repo
ac = {r['id']: r for r in json.load(open(os.path.join(R, '09_QA/UXE/EXPERIENCE_REGISTRY.json')))['games']} if os.path.exists(os.path.join(R, '09_QA/UXE/EXPERIENCE_REGISTRY.json')) else {}
PROTECT = {'NG21': 'F01–F04 only; no W3 or substitute', 'NG23': 'research HOLD until availability is settled',
           'NG03': 'immediate masking, no fade', 'NG15': 'measurement silence', 'NG24': 'measurement silence'}
by_n = {}
for k, c in cat.items():
    if c['g'] == 'p': by_n[c['n']] = k
for k, e in idx.items():
    r = e['roles']
    e['decisions']['background'] = 'ACTIVE' if r.get('background') else ('n/a' if e['group'] != 'puzzle77' else 'MISSING')
    e['decisions']['menuIcon'] = 'ACTIVE' if r.get('menuIcon') else 'MISSING'
    cues = sorted({x['note'] for x in r.get('audio', [])})
    e['audioCues'] = cues
    fmt_ok = all({x['note'] for x in r['audio'] if x['path'].endswith('.wav')} == {x['note'] for x in r['audio'] if x['path'].endswith('.opus')} for _ in [0]) if r.get('audio') else False
    e['decisions']['audio'] = ('ACTIVE (base, per contract)' if cues and fmt_ok else 'MISSING')
    if r.get('audioDelta'): e['decisions']['audioDelta'] = 'HOLD — listening on iPhone required'
    if r.get('art') or r.get('artDelta') or r.get('brainR04') or r.get('brainR06') or r.get('brainR07'):
        e['decisions']['layeredArt'] = 'HOLD — per-role binding to the engine view not yet integrated (see report)'
    else:
        e['decisions']['layeredArt'] = ('KEEP — current runtime art (FIRST40 R01 delivered no new pairs; MASTERS decision «حفظ»)' if e['group'] == 'puzzle77' and e['catalogN'] <= 40 else 'MISSING') if e['group'] == 'puzzle77' else 'n/a'
    if k in PROTECT: e['decisions']['protection'] = PROTECT[k]
for n, k in ((46, by_n.get(46)), (67, by_n.get(67)), (68, by_n.get(68)), (74, by_n.get(74))):
    if k: idx[k]['decisions']['audioProtected'] = 'base kept — protected (46/67/68/74)'
for h in hero9:
    k = by_n.get(int(h['no']))
    if k: idx[k]['decisions']['heroCandidate'] = f"{h['identity']} {h['study_only']} — {h['status']}"

gaps = []
for k, e in idx.items():
    for role, dec in e['decisions'].items():
        if dec.startswith(('MISSING', 'HOLD')): gaps.append({'id': k, 'role': role, 'state': dec})
    e['roles'] = dict(e['roles'])
summary = {
    'games': 133, 'groups': collections.Counter(e['group'] for e in idx.values()),
    'backgrounds': sum(1 for e in idx.values() if e['roles'].get('background')),
    'menuIcons': sum(1 for e in idx.values() if e['roles'].get('menuIcon')),
    'audioGames': sum(1 for e in idx.values() if e['audioCues']),
    'audioCues': sum(len(e['audioCues']) for e in idx.values()),
    'audioFiles': sum(len(e['roles'].get('audio', [])) for e in idx.values()),
    'heroPoses': len(heroes), 'heroPoseNames': len({h['pose'] for h in heroes}),
    'decisionCounts': collections.Counter(f'{r}:{d.split(" ")[0]}' for e in idx.values() for r, d in e['decisions'].items()),
}
json.dump({'schema': 1, 'summary': summary, 'games': [idx[k] for k in ids], 'heroes': heroes, 'gaps': gaps},
          open(OUT, 'w'), ensure_ascii=False, indent=1)
print(json.dumps(summary, ensure_ascii=False, indent=1, default=dict))
