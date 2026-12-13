# MINDLAB VI — UXE: read the Work production register (WORK69_133.xlsx, sheets «سجل 133» and «الحزم») into an intake
# record: per game the sound scope (cue count, material, contract note) and the package fingerprint. Read-only.
#   python3 -I TITAN/tools/experience-scope.py <WORK69_133.xlsx> <out.json>
import sys, json, re, hashlib, openpyxl
src, out = sys.argv[1:3]
wb = openpyxl.load_workbook(src, read_only=True)
reg = [r for r in list(wb['سجل 133'].iter_rows(values_only=True))[1:] if r[2]]
pk = {r[1]: {'sha256': r[4], 'bytes': int(r[5] or 0)} for r in list(wb['الحزم'].iter_rows(values_only=True))[1:] if r[1]}
games = []
for r in reg:
    m = re.match(r'(\d+)\s*•\s*([^•]+?)\s*•\s*(.+)$', (r[10] or '').strip())
    note = m.group(3).strip() if m else ''
    games.append({'game': r[2], 'title': r[1], 'group': r[3], 'cues': int(m.group(1)) if m else 0, 'material': m.group(2).strip() if m else None,
                  'note': note, 'policy': 'menu-only' if 'قائمة فقط' in note else 'measurement-silence' if 'خارج القياس' in note else 'bind-event',
                  'listeningReview': 'تشابه' in note, 'package': pk.get(r[2])})
json.dump({'kind': 'scope', 'source': src.split('/')[-1], 'sourceSha256': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
           'games': len(games), 'cues': sum(g['cues'] for g in games), 'items': games}, open(out, 'w'), ensure_ascii=False, indent=1)
print(len(games), sum(g['cues'] for g in games))
