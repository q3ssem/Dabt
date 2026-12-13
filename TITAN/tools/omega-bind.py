# MINDLAB VI — OMEGA FINAL INTEGRATION — gate B: bind the selected, verified assets through the UXE approval path.
# Nothing is placed by this script directly: it stages the exact files, writes the VERIFIED intake record (fingerprints
# from the 39 central packages) and one approval input per game, then calls TITAN/tools/experience-intake.mjs approve,
# which refuses any file whose SHA-256 differs. Rollback = experience-intake.mjs unapprove --game <id> + rebuild.
#   python3 -I TITAN/tools/omega-bind.py <INDEX_133.json> <stage_dir> <repo_root> [--only id,id]
# Selection (owner directive OMEGA §4–§5, owner authorization 13-12-2026 21:48):
#   • scene  = the game's BG77 runtime WebP (77 puzzles), original file, no re-encoding;
#   • sound  = AUDIO310_BASE cues of the game (WAV + Opus), bound per the game's existing contract
#              (play / menu-only / phoenix / classic-hooks). Candidate deltas (LAST37 R02 audio delta, FIRST40 R01
#              124, BRAIN R04 9) are NOT bound: they need listening on iPhone first.
import sys, os, json, shutil, subprocess, hashlib, datetime

INDEX, STAGE, REPO = sys.argv[1:4]
only = set(sys.argv[sys.argv.index('--only') + 1].split(',')) if '--only' in sys.argv else None
OMEGA = os.path.dirname(os.path.abspath(INDEX))
idx = json.load(open(INDEX))
def sha(p): return hashlib.sha256(open(p, 'rb').read()).hexdigest()
AT = '2026-12-13T21:48:00+03:00'
REF = ('OWNER AUTHORIZATION «OMEGA FINAL INTEGRATION — EXECUTE» 13-12-2026 21:48 (Asia/Riyadh); directive '
       'OMEGA_FINAL_INTEGRATION_133_DIRECTIVE_AR.md (Drive 120yYytpiFqLO4lSSd2Z-KhJxRxek-9jB) §4 backgrounds, §5 audio; '
       'packages verified against PACK_INDEX_WITH_DRIVE.json (39/39 SHA-256)')
CUES = {'entry', 'engage', 'settle', 'finish', 'exit', 'bell', 'escapement', 'oar', 'hinge'}
visual_recs, audio_items, inputs = [], [], []
for g in idx['games']:
    k = g['id']
    if only and k not in only: continue
    roles, cues = [], []
    bg = g['roles'].get('background', [])
    if bg:
        assert len(bg) == 1, k
        src = os.path.join(OMEGA, bg[0]['path']); name = os.path.basename(src)[:-5]
        assert sha(src) == bg[0]['sha256']
        d = os.path.join(STAGE, k, 'BG77'); os.makedirs(d, exist_ok=True); shutil.copyfile(src, os.path.join(d, name + '.webp'))
        roles.append({'role': 'scene', 'asset': name, 'sha256': bg[0]['sha256']})
        visual_recs.append({'kind': 'visual', 'game': k, 'revision': 'BG77', 'status': 'VERIFIED',
                            'source': bg[0]['source'], 'files': [{'name': name + '.webp', 'sha256': bg[0]['sha256'], 'bytes': bg[0]['bytes']}]})
    by = {}
    for a in g['roles'].get('audio', []):
        by.setdefault(a['note'], {})[a['path'].rsplit('.', 1)[1]] = a
    for cue, fs in sorted(by.items()):
        if cue not in CUES: continue
        assert set(fs) == {'wav', 'opus'}, (k, cue)
        d = os.path.join(STAGE, 'audio', k); os.makedirs(d, exist_ok=True)
        for fmt, a in fs.items():
            src = os.path.join(OMEGA, a['path']); assert sha(src) == a['sha256']
            shutil.copyfile(src, os.path.join(d, cue + '.' + fmt))
        cues.append({'cue': cue, 'wav': fs['wav']['sha256'], 'opus': fs['opus']['sha256']})
        audio_items.append({'game': k, 'cue': cue, 'files': {'wav': {'sha256': fs['wav']['sha256']}, 'opus': {'sha256': fs['opus']['sha256']}},
                            'source': fs['wav']['source']})
    if not roles and not cues: continue
    rec = {'game': k, 'approvedBy': 'owner', 'approvedAt': AT, 'reference': REF}
    if roles: rec['visual'] = {'revision': 'BG77', 'roles': roles}
    if cues: rec['sound'] = {'set': 'AUDIO310_BASE', 'cues': cues}
    inputs.append(rec)

intake = {'schema': 1, 'kind': 'omega-intake', 'created': '13-12-2026 (Asia/Riyadh)',
          'method': 'SHA-256 of each file against the OMEGA intake register (39 packages, PACK_INDEX_WITH_DRIVE.json)',
          'records': visual_recs + ([{'kind': 'audio', 'status': 'VERIFIED', 'set': 'AUDIO310_BASE', 'items': audio_items}] if audio_items else [])}
ip = os.path.join(REPO, '09_QA/UXE/intake/OMEGA_INTAKE_131220262154.json')
if only and os.path.exists(ip):   # merge a partial run into the existing record
    old = json.load(open(ip)); keep = [r for r in old['records'] if r.get('kind') == 'visual' and r['game'] not in only]
    oa = [r for r in old['records'] if r.get('kind') == 'audio']
    items = [i for r in oa for i in r['items'] if i['game'] not in only] + audio_items
    intake['records'] = keep + visual_recs + [{'kind': 'audio', 'status': 'VERIFIED', 'set': 'AUDIO310_BASE', 'items': items}]
json.dump(intake, open(ip, 'w'), ensure_ascii=False, indent=1)
adir = os.path.join(OMEGA, 'approvals_in'); os.makedirs(adir, exist_ok=True)
ok = 0
for rec in inputs:
    p = os.path.join(adir, rec['game'] + '.json'); json.dump(rec, open(p, 'w'), ensure_ascii=False, indent=1)
    r = subprocess.run(['node', 'TITAN/tools/experience-intake.mjs', 'approve', '--record', p, '--stage', STAGE], cwd=REPO, capture_output=True, text=True)
    if r.returncode: print('REFUSED', rec['game'], r.stderr.strip()[:300]); continue
    ok += 1
print(json.dumps({'approved': ok, 'of': len(inputs), 'scenes': len(visual_recs), 'cues': len(audio_items)}))
