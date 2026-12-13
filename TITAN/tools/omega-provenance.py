# MINDLAB VI — OMEGA §6: Gemini provenance against the ACTUAL runtime (read-only).
# Sources: FIRST40 RUNTIME_494_REVIEW.csv (central R02), LAST37 GEMINI136.csv (AUDIT R02), BRAIN56 UXE_370.csv (R04).
# For every path a register names: is it shipped now, is its current SHA-256 the registered one, and is it reached by
# the runtime (a literal reference to the file name/stem in the package's code, CSS or HTML, or a template that
# builds it, e.g. `penguin_slide_${direction}`)? Manifests (ASSET_MANIFEST/SOURCE/PACKAGE) do not count as use.
# Classes (no class claims an origin the register does not state):
#   GEMINI_IN_RUNTIME          register says Gemini (package match / model register) and the runtime reaches it → HOLD
#   GEMINI_SHIPPED_NOT_REACHED register says Gemini; shipped in the offline unit but nothing renders it → owner decision
#   REPLACED_R01               fingerprint now differs and the path is in 09_QA/OMEGA/ART_REPLACE_R01.json
#   PRESERVED_ORIGINAL         register marks it a protected/historical original
#   UNKNOWN_SOURCE_IN_RUNTIME / UNKNOWN_SOURCE_NOT_REACHED   provenance not established either way — no ZERO GEMINI claim
#   NOT_SHIPPED                path absent from the current tree
#   python3 -I TITAN/tools/omega-provenance.py <omega_root> <repo_root> <out.json>
import sys, os, csv, json, hashlib, re, collections
O, R, OUT = sys.argv[1:4]
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
def rows(p): return list(csv.DictReader(open(p, encoding='utf-8-sig')))
replaced = {x['path'] for x in json.load(open(os.path.join(R, '09_QA/OMEGA/ART_REPLACE_R01.json')))['items']}
_text = {}
def code_text(pkg):
    if pkg in _text: return _text[pkg]
    t = []
    for d, _, fs in os.walk(os.path.join(R, pkg)):
        for f in fs:
            if f.endswith(('.mjs', '.js', '.css', '.html')): t.append(open(os.path.join(d, f), encoding='utf-8', errors='ignore').read())
    _text[pkg] = '\n'.join(t); return _text[pkg]
def pkg_of(path):
    m = re.match(r'(04_PUZZLES/dragonwar1/\d{3})/', path)
    if m: return m.group(1)
    m = re.match(r'(NEUROGENESIS/[^/]+(?:/[^/]+)?)/', path)
    return 'NEUROGENESIS' if path.startswith('NEUROGENESIS/') else os.path.dirname(path)
def reached(path):
    t = code_text(pkg_of(path)); base = os.path.basename(path); stem = base.rsplit('.', 1)[0]
    if base in t: return 'literal'
    if re.search(r'[\'"`/]' + re.escape(stem) + r'[\'"`.]', t): return 'stem'
    parts = stem.split('_')
    for i in range(len(parts) - 1, 0, -1):
        pre = '_'.join(parts[:i]) + '_'
        if re.search(re.escape(pre) + r'\$\{', t): return 'template'
    return None
out = []
def add(reg, game, path, regsha, gemini, original, note):
    p = os.path.join(R, path); e = {'register': reg, 'game': game, 'path': path, 'note': note}
    if not os.path.exists(p): e['class'] = 'NOT_SHIPPED'; out.append(e); return
    cur = sha(p); e['shaMatchesRegister'] = (cur == regsha) if regsha else None
    how = reached(path); e['reached'] = how
    if path in replaced: e['class'] = 'REPLACED_R01'
    elif original: e['class'] = 'PRESERVED_ORIGINAL'
    elif gemini: e['class'] = 'GEMINI_IN_RUNTIME' if how else 'GEMINI_SHIPPED_NOT_REACHED'
    else: e['class'] = 'UNKNOWN_SOURCE_IN_RUNTIME' if how else 'UNKNOWN_SOURCE_NOT_REACHED'
    out.append(e)
for r in rows(os.path.join(O, 'control/x/FIRST40_R02/RUNTIME_494_REVIEW.csv')):
    add('FIRST40_RUNTIME_494', r['id'], r['UXE_path'], r['sha256'], r['evidence'] in ('GEMINI_PACKAGE', 'DIRECTION_SOURCE_HOLD'),
        r['evidence'] == 'LOCKED_ORIGINAL', r['evidence'] + ' / ' + r['central_status'])
for r in rows(os.path.join(O, 'control/x/LAST37_R02_AUDIT/GEMINI136.csv')):
    path = r['live_path'] or r['runtime_path']
    if not path: continue
    add('LAST37_GEMINI136', r['puzzle'], path, None, r['source_status'].startswith('GEMINI'), False, r['source_status'] + ' / ' + r['runtime_binding'])
for r in rows(os.path.join(O, 'extra/R04_UXE_370.csv')):
    add('BRAIN56_UXE_370', r['game'], r['path'], r['sha256'], r['source'] == 'GEMINI', False, r['source'] + ' / ' + r['disposition'])
# de-duplicate by path (keep the most severe class)
SEV = ['GEMINI_IN_RUNTIME', 'GEMINI_SHIPPED_NOT_REACHED', 'UNKNOWN_SOURCE_IN_RUNTIME', 'UNKNOWN_SOURCE_NOT_REACHED', 'REPLACED_R01', 'PRESERVED_ORIGINAL', 'NOT_SHIPPED']
by = {}
for e in out:
    k = e['path']
    if k not in by or SEV.index(e['class']) < SEV.index(by[k]['class']): by[k] = e
items = sorted(by.values(), key=lambda e: (SEV.index(e['class']), e['path']))
summary = {'rows': len(out), 'paths': len(items), 'byClass': collections.Counter(e['class'] for e in items),
           'byRegister': {reg: collections.Counter(e['class'] for e in items if e['register'] == reg) for reg in sorted({e['register'] for e in items})},
           'zeroGeminiClaim': False,
           'why': 'paths of unknown source remain in the runtime; a fingerprint match or mismatch is not proof of origin'}
json.dump({'schema': 1, 'summary': summary, 'items': items}, open(OUT, 'w'), ensure_ascii=False, indent=1, default=dict)
print(json.dumps(summary, ensure_ascii=False, indent=1, default=dict))
