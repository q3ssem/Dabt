# Puts the packed copy where the site serves it. Only what an earlier release put there is taken away; everything else in the folder stays.
#   python3 check/release.py <the classic folder of main> [path to esbuild]
import json, os, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); TO = os.path.abspath(sys.argv[1]); T = '/tmp/mind-release'; shutil.rmtree(T, ignore_errors=True)
r = subprocess.run([sys.executable, HERE + '/pack.py', T, *sys.argv[2:3]], text=True, capture_output=True); print(r.stdout.strip().split('\n')[-1]); r.returncode and sys.exit(r.stderr)
OWN = ['app.json', 'switch.json', 'sw.js']; was = json.load(open(TO + '/app.json'))['files'] if os.path.exists(TO + '/app.json') else {}; new = json.load(open(T + '/app.json'))['files']
for f in was:
    if f not in new and os.path.exists(f'{TO}/{f}'): os.remove(f'{TO}/{f}')
if not was and os.path.exists(TO + '/index.html'): shutil.move(TO + '/index.html', TO + '/old.html')   # the first release keeps the page that was there
for f in [*new, *OWN]:
    if f == 'switch.json' and os.path.exists(f'{TO}/{f}'): continue   # what the owner switched off from afar stays off
    os.makedirs(os.path.dirname(f'{TO}/{f}') or TO, exist_ok=True); shutil.copyfile(f'{T}/{f}', f'{TO}/{f}')
print(f'وُضع {len(new) + len(OWN)} ملفًا في {TO}')
