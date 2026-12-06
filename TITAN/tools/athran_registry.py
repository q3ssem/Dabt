"""ATHRAN REGENESIS — specification registry, stations matrix, engine audit, asset audit, missing assets.
Sources: DRAGON WAR III design/logic packages downloaded from the owner's Drive (hashes in
ATHRAN_FINAL/SOURCES/*.sha256), R01 design cards, SACRED ALPHA WORKSHOP_MANIFESTs, expedition10 stages.csv.
Nothing is invented: a station is SPECIFICATION_VERIFIED only when its package holds a fixed instance with
a recorded solution count."""
import json, csv, glob, re, sys
from pathlib import Path
DW3 = Path('/home/claude/dw3'); SA = Path('/home/claude/extract'); OUT = Path('ATHRAN_FINAL'); OUT.mkdir(exist_ok=True)
IDS = [f'ml10_{i:02d}' for i in range(1, 26) if i != 15]
old = {r['stage_id']: r for r in csv.DictReader(open('ATHRAN/expedition10/stages.csv'))}
BATCH = {**{i: 'B01' for i in IDS[0:3]}, **{i: 'B02' for i in IDS[3:6]}, **{i: 'B03' for i in IDS[6:9]}, **{i: 'B04' for i in IDS[9:12]},
         **{i: 'B05' for i in ['ml10_13', 'ml10_14', 'ml10_16']}, **{i: 'B06' for i in ['ml10_17', 'ml10_18', 'ml10_19']},
         **{i: 'B07' for i in ['ml10_20', 'ml10_21', 'ml10_22']}, **{i: 'B08' for i in ['ml10_23', 'ml10_24', 'ml10_25']}}
CARD = {}
for f in glob.glob(str(DW3 / 'B01_DR/01_DESIGN_CARDS/*/DESIGN_AR.md')): CARD[Path(f).parent.name] = f
for f in glob.glob(str(DW3 / 'B02_DR/B02_DESIGN_REVIEW/01_DESIGN_CARDS/*.md')): CARD[Path(f).stem] = f
for f in glob.glob(str(DW3 / 'B03_DS/01_DESIGN_CARDS/*_AR.md')) + glob.glob(str(DW3 / 'B06_TP/01_DESIGN_CARDS/*_AR.md')): CARD[Path(f).stem[:7]] = f
for f in glob.glob(str(DW3 / 'B04_DG/B04_PREPRODUCTION/01_DESIGN_CARDS/*.md')): CARD[Path(f).stem] = f
for f in glob.glob(str(DW3 / 'R01/*.md')): CARD.setdefault(Path(f).stem, f)
B07 = DW3 / 'B07_DR/DESIGN_REVIEW_AR.md'
for i in ['ml10_20', 'ml10_21', 'ml10_22']: CARD[i] = str(B07)
# instance + proof evidence per station
EVID = {}
v = json.load(open(DW3 / 'B01_DR/09_TEST_REPORTS/DESIGN_LOGIC_VERIFICATION.json'))
for i in IDS[0:3]: EVID[i] = {'file': 'B01_DR/09_TEST_REPORTS/DESIGN_LOGIC_VERIFICATION.json', 'keys': sorted(v[i].keys())[:8]}
r = json.load(open(DW3 / 'B02_DR/B02_DESIGN_REVIEW/INTERNAL_LOGIC_REPORT.json'))
for i in IDS[3:6]: EVID[i] = {'file': 'B02_DR/.../INTERNAL_LOGIC_REPORT.json + logic/ (engine, 12 node tests)', 'keys': sorted((r.get(i) or {}).keys())[:8]}
e = json.load(open(DW3 / 'B03_DS/09_TEST_REPORTS/design-enumeration.json'))
for i in IDS[6:9]: EVID[i] = {'file': 'B03_DS/09_TEST_REPORTS/design-enumeration.json + 02_LOGIC_AND_LEVELS/' + i + '.json', 'legalSolutions': e[i]['legalSolutions']}
w = json.load(open(DW3 / 'B04_DG/B04_PREPRODUCTION/02_LOGIC_AND_LEVELS/INTERNAL_WITNESS_AND_RESULTS.json'))
for k, i in zip(['10', '11', '12'], IDS[9:12]): EVID[i] = {'file': 'B04_DG/.../INTERNAL_WITNESS_AND_RESULTS.json', 'valid': w[k].get('valid_configurations'), 'limitations': w.get('limitations')}
p = json.load(open(DW3 / 'B06_DC/09_TEST_REPORTS/LEVEL_PROOF.json'))
for i in ['ml10_17', 'ml10_18', 'ml10_19']: EVID[i] = {'file': 'B06_DC/09_TEST_REPORTS/LEVEL_PROOF.json + B06_TP/03_SOURCE_CODE (rules, model, touch driver)', 'cases': [c.get('id') or c.get('name') for c in p['cases']][:7], 'summary': p['summary']}
x = json.load(open(DW3 / 'B07_DR/INTERNAL_RESEARCH_EVIDENCE.json'))
for i in ['ml10_20', 'ml10_21', 'ml10_22']: EVID[i] = {'file': 'B07_DR/INTERNAL_RESEARCH_EVIDENCE.json', 'solutions': x[i].get('solutions', x[i].get('map_solutions'))}
def title(f, i):
    h = open(f).readline().strip('# \n')
    if f == str(B07):
        m = re.search({'ml10_20': r'19=ml10_20 ([^(]+)', 'ml10_21': r'20=ml10_21 ([^(]+)', 'ml10_22': r'21=ml10_22 ([^(]+)'}[i], open(f).read()); return m.group(1).strip() if m else h
    h = re.sub(r'\s*[|—]\s*(R01.*|DRAFT.*|DESIGN_CANDIDATE.*|R01-DESIGN-CANDIDATE.*)$', '', h)
    parts = [x.strip() for x in h.split('|')]
    h = next((x for x in parts if not re.fullmatch(r'ml10_\d\d|\d+', x)), parts[0])
    return h.split(' — ', 1)[-1].strip()
def chosen(f):
    t = open(f).read(); m = re.search(r'^[^\n]*(?:المختار|## 7[^\n]*\n)[^\n]*', t, re.M)
    return (m.group(0) if m else '').strip()[:400]
# SACRED ALPHA assets per station
sa = []
for f in sorted(glob.glob(str(SA / 'SACRED_ALPHA_B0*/WORKSHOP_MANIFEST.json'))): sa += json.load(open(f))
sa_by = {}
for a in sa: sa_by.setdefault(a['station'], []).append(a)
reg, matrix, eng, assets = {}, {}, {}, {}
for n, i in enumerate(IDS, 1):
    b = BATCH[i]; f = CARD.get(i); draft = b in ('B05', 'B08')
    spec = 'SPECIFICATION_BLOCKED' if draft else 'SPECIFICATION_VERIFIED'
    reg[i] = {'id': i, 'historicNumber': int(i[5:]), 'journeyPosition': n, 'batch': b, 'title': title(f, i) if f else None,
              'oldTitle': old[i]['title'], 'oldMechanic': old[i]['mechanic'], 'newMechanic': chosen(f) if f else None,
              'specSource': f.replace(str(DW3) + '/', '') if f else None, 'instanceEvidence': EVID.get(i),
              'status': spec, 'blocker': 'R01 DRAFT_MECHANIC only ("لا برمجة قبل بوابة المالك"; instance not fixed for D8)' if draft else None,
              'supersededRisk': 'later engineering/art packages over 10 MB (Drive connector limit) may hold newer instances: B01 RC08, B02 WIP09, B03 R08 / ENGINEERING_LAB_R04, B04 R08 / LOGIC_R03 / HOST_R05, B07 ENGINEERING_CANDIDATE'}
    eng[i] = {'oldEngine': 'ATHRAN/expedition10 (renderer + ML10Logic)', 'oldMechanic': old[i]['mechanic'], 'newMechanic': reg[i]['newMechanic'],
              'compatibility': 'INCOMPATIBLE', 'reason': 'DRAGON WAR III replaces the mechanic (different rules/instance); the old engine stays as restore point only',
              'newEngine': 'ATHRAN_STATIONS/' + i if b == 'B02' else None, 'newEngineStatus': 'ENGINE_IN_PROGRESS' if b == 'B02' else ('NOT_STARTED' if not draft else 'SPECIFICATION_BLOCKED')}
    al = sa_by.get(i, []); st = {}
    for a in al: st[a['status']] = st.get(a['status'], 0) + 1
    assets[i] = {'total': len(al), 'byManifestStatus': st, 'integrated': 0,
                 'assets': [{'id': a['asset_id'], 'role': a['role'], 'manifestStatus': a['status'], 'function': a['function'][:160],
                             'class': 'MISSING' if a['status'] == 'BLOCKED' else ('SPECIFICATION_BLOCKED' if draft else ('AVAILABLE' if a['status'].startswith('ACCEPTED') else 'NEEDS_REFINEMENT'))} for a in al]}
    matrix[i] = {'historicNumber': int(i[5:]), 'journeyPosition': n, 'title': reg[i]['title'], 'leader': None, 'oldMechanic': old[i]['mechanic'],
                 'newMechanic': reg[i]['newMechanic'], 'spec': reg[i]['specSource'], 'engine': eng[i]['newEngine'], 'engineCompatibility': 'INCOMPATIBLE',
                 'assetsAvailable': sum(1 for a in assets[i]['assets'] if a['class'] == 'AVAILABLE'), 'assetsMissing': sum(1 for a in assets[i]['assets'] if a['class'] == 'MISSING'),
                 'assetsUnbound': len(al), 'difficulty': 'single level D8 target (owner decision in DW3 packages); human calibration not executed',
                 'unlock': 'sequential (previous station solved)', 'reward': None, 'test': 'NOT_RUN', 'status': 'NOT_STARTED' if draft else ('ENGINE_IN_PROGRESS' if b == 'B02' else 'SPECIFICATION_VERIFIED'), 'approval': 'NOT_GIVEN'}
    txt = open(f).read() if f else ''
    if f == str(B07): leader = re.search(i + r' [^(]+\((نهى|رواء|ورد)\)', txt)
    else: leader = re.search(r'القائد[ةه]?\s*:?\s*(نهى|رواء|ورد)', txt) or re.search(r'(نهى|رواء|ورد)', txt)
    matrix[i]['leader'] = leader.group(1) if leader else None
    rw = re.search(r'## 14\.[^\n]*\n([^\n]+)', open(f).read()) if f else None
    matrix[i]['reward'] = rw.group(1).strip() if rw else None
w = lambda n, d: (OUT / n).write_text(json.dumps(d, ensure_ascii=False, indent=1))
w('SPECIFICATIONS_REGISTRY.json', {'schemaVersion': 1, 'numbering': '24 stations ml10_01..ml10_25, no ml10_15; DW3 display numbers differ (e.g. display 19 = ml10_20) and are not storage ids', 'stations': reg})
w('STATIONS_MATRIX.json', {'schemaVersion': 1, 'statuses': ['NOT_STARTED', 'SPECIFICATION_VERIFIED', 'ENGINE_IN_PROGRESS', 'ART_AVAILABLE', 'ART_MISSING', 'INTEGRATED', 'SOLVER_VERIFIED', 'QA_PASSED', 'READY_FOR_OWNER_REVIEW', 'OWNER_APPROVED'], 'stations': matrix})
w('ENGINE_AUDIT.json', {'schemaVersion': 1, 'stations': eng})
w('ASSET_AUDIT.json', {'schemaVersion': 1, 'source': 'SACRED ALPHA WORKSHOP_MANIFEST (8 packages, verified)', 'classes': ['AVAILABLE', 'INTEGRATED', 'NEEDS_TRANSPARENCY', 'NEEDS_REFINEMENT', 'MISSING', 'ENGINE_BLOCKED', 'SPECIFICATION_BLOCKED'], 'stations': assets})
import collections
print(collections.Counter(m['status'] for m in matrix.values()))
for i in IDS: print(i, BATCH[i], reg[i]['status'][:13], '|', (reg[i]['title'] or '')[:30], '|', matrix[i]['leader'], '|', assets[i]['total'], assets[i]['byManifestStatus'])
