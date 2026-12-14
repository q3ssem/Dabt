#!/usr/bin/env python3
# OMEGA R02 — REMOVE OLD → INSTALL NEW for a display asset that the view draws with object-fit/background "contain".
# usage: omega-swap.py <package dir> <old asset rel path> <new webp> [<new name>]
#  - verifies the new file against the delivery's ART.csv (webp_sha) when one sits two levels up;
#  - installs it at assets/omega/<name>.webp, rewrites every exact reference in view.mjs / style.css / template.html;
#  - refuses when the old name is still referenced anywhere else in the app (static or by a dynamic prefix);
#  - removes the old file from the runtime package with git rm (it stays in Git history and the restore points).
import sys, os, hashlib, csv, subprocess, shutil, re
pkg, old, new = sys.argv[1:4]
name = sys.argv[4] if len(sys.argv) > 4 else os.path.splitext(os.path.basename(new))[0]
APP = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True, cwd=pkg).stdout.strip()
sha = hashlib.sha256(open(new, 'rb').read()).hexdigest()
art = os.path.join(os.path.dirname(os.path.dirname(new)), 'ART.csv')
if os.path.exists(art):
    ok = {r['webp_sha'] for r in csv.DictReader(open(art, encoding='utf-8-sig'))}
    if sha not in ok: sys.exit(f'REFUSE: {new} sha {sha[:12]} not in ART.csv')
dst_rel = f'assets/omega/{name}.webp'
ref = dst_rel if old.startswith('assets/') else dst_rel[len('assets/'):]   # views that prefix assets/ themselves
old_file = old if old.startswith('assets/') else 'assets/' + old
files = [f for f in ('view.mjs', 'style.css', 'template.html') if os.path.exists(os.path.join(pkg, f))]
base = os.path.basename(old)
hits = 0
for f in files:
    p = os.path.join(pkg, f); s = open(p, encoding='utf-8').read(); n = s.count(old)
    if n: open(p, 'w', encoding='utf-8').write(s.replace(old, ref)); hits += n
if not hits: sys.exit(f'REFUSE: {old} not referenced in {files}')
left = subprocess.run(['git', 'grep', '-l', base, '--', '*.mjs', '*.js', '*.css', '*.html', ':!*MANIFEST*'], capture_output=True, text=True, cwd=APP).stdout.split()
if left: sys.exit(f'REFUSE: {base} still referenced in {left}')
stem = re.sub(r'[_-]?\d*\.webp$', '', base)
os.makedirs(os.path.join(pkg, 'assets/omega'), exist_ok=True)
shutil.copyfile(new, os.path.join(pkg, dst_rel))
if os.path.exists(os.path.join(pkg, old_file)) and subprocess.run(['git', 'ls-files', '--error-unmatch', old_file], cwd=pkg, capture_output=True).returncode == 0:
    subprocess.run(['git', 'rm', '-q', old_file], cwd=pkg, check=True)
print(f'SWAP {pkg.split("/")[-1]} {old} -> {dst_rel} refs={hits} sha={sha[:12]}')
