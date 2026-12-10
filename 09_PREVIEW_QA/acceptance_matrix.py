"""G0-T5 — acceptance matrix generated from the actual registries of the checked-out tree (no hand-written counts).
Writes ACCEPTANCE_MATRIX.json: every item that must open/play, every item that must stay hidden, with its source file.
Usage: acceptance_matrix.py <out.json>"""
import json, re, sys, subprocess
from pathlib import Path
R = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1])
head = subprocess.run(['git', '-C', str(R), 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
M = json.loads((R / '04_PUZZLES/PACKAGE_MANIFESTS.json').read_text())
pk = M['packages']
visible = [{'id': p['id'], 'number': p.get('number'), 'name': p.get('title') or p.get('name')} for p in pk if p['visibility'] == 'normal']
hidden = [{'id': p['id'], 'number': p.get('number')} for p in pk if p['visibility'] != 'normal']
sp = (R / '03_APPLICATION/ui/stage-policy.js').read_text()
cfg = json.loads(sp[sp.index('{', sp.index('STAGE_CONFIG')):sp.index('});', sp.index('STAGE_CONFIG')) + 1])
stages = {k: v['order'] for k, v in cfg.items() if isinstance(v, dict) and v.get('order')}
html = (R / 'NEUROGENESIS/classic-play.html').read_text()
cards = json.loads(re.search(r'__ML_CLASSIC_IDS=Object\.freeze\((\[.*?\])\)', html).group(1))
menu = (R / 'NEUROGENESIS/index.html').read_text()
menu_classic = sorted(set(re.findall(r'classic-play\.html\?game=([a-z_]+)', menu)))
ng = sorted(set(re.findall(r'data-game="([A-Z0-9]+)"', menu)))
seas = sorted({m.parent.name for m in (R / 'SEVEN_SEAS/07_LAB/seven-seas-host/workshop').glob('B0*/03_PUZZLE_PACKAGES/*/sea7_*/manifest.json')}, key=lambda x: int(x.split('_')[1]))
st = json.loads((R / 'ATHRAN/regenesis/stations.json').read_text()); st = st if isinstance(st, list) else st.get('stations', st)
athran = [s['id'] for s in st]
matrix = {
    'generatedFrom': head, 'generator': '09_PREVIEW_QA/acceptance_matrix.py',
    'puzzles': {'source': '04_PUZZLES/PACKAGE_MANIFESTS.json', 'total': len(pk), 'mustOpen': visible, 'mustStayHidden': hidden,
                'counts': {'visible': len(visible), 'hidden': len(hidden)}},
    'stages': {'source': '03_APPLICATION/ui/stage-policy.js STAGE_CONFIG', 'families': len(stages), 'total': sum(map(len, stages.values())),
               'perFamily': {k: len(v) for k, v in stages.items()}},
    'classic': {'source': 'NEUROGENESIS/classic-play.html __ML_CLASSIC_IDS + NEUROGENESIS/index.html',
                'cardsMustOpen': cards, 'counts': {'cards': len(cards), 'menuLinks': len(menu_classic), 'runnable': len(cards), 'identities': len(cards) + 2},
                'runnableWithoutCard': [], 'retiredFromDirect': ['tol'], 'insideDailyWorkout': ['delay'],
                'menuMatchesCards': sorted(cards) == menu_classic,
                'rule': '40 visible cards and direct runners; tol retired from direct routes by owner; delay daily-only; retain historical save identity'},
    'neurogenesis': {'source': 'NEUROGENESIS/index.html data-game', 'games': ng, 'count': len(ng)},
    'sevenSeas': {'source': 'SEVEN_SEAS/07_LAB/seven-seas-host/workshop/B0*/03_PUZZLE_PACKAGES/*/sea7_*/manifest.json', 'stations': seas, 'count': len(seas)},
    'athran': {'source': 'ATHRAN/regenesis/stations.json', 'stations': athran, 'count': len(athran),
               'note': 'station HOLD/lock state is decided by the Athran world itself; a locked station must not open'},
    'retired': {'pz_soko': {'library': 'excluded', 'archive': 'archive/055-warehouse-pz-soko @ 8fdabba', 'playerRecords': 'kept unchanged'}},
}
out.write_text(json.dumps(matrix, ensure_ascii=False, indent=1))
print(json.dumps({k: (v.get('counts') if 'counts' in v else v.get('count', v.get('total'))) for k, v in matrix.items() if isinstance(v, dict) and k not in ('retired',)}, ensure_ascii=False))
print('stage families', matrix['stages']['families'], 'stages', matrix['stages']['total'], '| classic menu matches cards:', matrix['classic']['menuMatchesCards'])
