"""Grand Final — import NEUROGENESIS art from the VERIFIED packages into NEUROGENESIS/art/<game>/.
usage: python3 -I TITAN/tools/import_ng_art.py <extracted-packages-dir>
- every asset listed in a game's MANIFEST.json is re-hashed; any mismatch aborts (fail closed)
- only manifest-listed art is imported (sources/ masters stay in the asset repository)
- derived WebP at display size (boards/covers <= 1024 px, pieces <= 512 px, alpha kept), no other
  change: no recolouring, cropping or redrawing
- NEUROGENESIS/art/<game>/index.json keeps role, ids, model ids, names, source path + SHA-256 and the
  derived file's SHA-256 and size"""
import sys, json, hashlib, glob, os
from pathlib import Path
from PIL import Image
src = Path(sys.argv[1]); out_root = Path(__file__).resolve().parents[2] / 'NEUROGENESIS' / 'art'
BIG = {'board', 'board-base', 'cover', 'cabinet', 'paper-board', 'timeline', 'case'}
KEEP = ['id', 'index', 'researchModelId', 'researchValue', 'modelRule', 'nameAr', 'noteIndex', 'shape', 'texture', 'variant', 'anchor', 'bodyAnchorXY', 'wingWidthScale']
manifests = sorted(glob.glob(str(src / '*/*/NG*/MANIFEST.json')) + glob.glob(str(src / '*/NG03_MUSEUM_ART_R01/MANIFEST.json')))
summary = {}
for mf in manifests:
    d = json.load(open(mf)); game = d['game']; base = Path(mf).parent
    out = out_root / game; out.mkdir(parents=True, exist_ok=True); items = []
    for a in d['assets']:
        f = base / a['path']
        if not f.exists(): f = base.parent / a['path']  # W1 records paths from the package root (NG04/art/...)
        raw = f.read_bytes()
        if hashlib.sha256(raw).hexdigest() != a['sha256']:
            sys.exit(f'HASH MISMATCH {game} {a["path"]}')
        im = Image.open(f); im.load()
        lim = 1024 if a.get('role') in BIG else 512
        if max(im.size) > lim:
            r = lim / max(im.size); im = im.resize((max(1, round(im.size[0] * r)), max(1, round(im.size[1] * r))), Image.LANCZOS)
        rel = Path(a['path'][len(game) + 1:] if a['path'].startswith(game + '/') else a['path']).with_suffix('.webp'); dst = out / rel; dst.parent.mkdir(parents=True, exist_ok=True)
        if im.mode not in ('RGB', 'RGBA'): im = im.convert('RGBA')
        im.save(dst, 'WEBP', quality=82, method=6)
        b = dst.read_bytes()
        items.append({'path': str(rel), 'role': a.get('role'), **{k: a[k] for k in KEEP if k in a},
                      'size': list(im.size), 'sha256': hashlib.sha256(b).hexdigest(), 'bytes': len(b),
                      'source': {'path': a['path'], 'sha256': a['sha256'], 'pixels': a.get('pixels')}})
    meta = {'game': game, 'revision': d.get('revision'), 'status': d.get('status'), 'manifestSha256': hashlib.sha256(Path(mf).read_bytes()).hexdigest(),
            'integration': d.get('integration'), 'applicationNotes': d.get('applicationNotes'), 'assets': items}
    (out / 'index.json').write_text(json.dumps(meta, ensure_ascii=False, indent=1))
    summary[game] = {'assets': len(items), 'KB': sum(i['bytes'] for i in items) // 1024}
print(json.dumps(summary, ensure_ascii=False)); print('total KB', sum(v['KB'] for v in summary.values()))
