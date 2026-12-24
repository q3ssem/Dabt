# Sends an update: only what changed goes to the site, and what nobody uses any more leaves it. The phones then fetch the changed files and nothing else.
#   python3 check/send.py 0.9.17 "سطر من الجديد" "سطر ثان"       writes the version and its news, checks everything, shows what would go. Nothing is sent
#   python3 check/send.py --push                                sends what was shown. ONLY after the owner has said yes to this very version
# Optional: --esbuild <path>. Works from any branch; the site is the folder classic/ of main.
import json, os, re, shutil, subprocess as sp, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.normpath(HERE + '/..'); GIT = os.path.normpath(ROOT + '/../..'); STATE = '/tmp/mind-send.json'; a = sys.argv[1:]
ES = a.pop(a.index('--esbuild') + 1) if '--esbuild' in a else shutil.which('esbuild') or '/tmp/esb/node_modules/.bin/esbuild'; a = [x for x in a if x != '--esbuild']
def run(*c, cwd=ROOT, quiet=False):
    r = sp.run(c, cwd=cwd, capture_output=True, text=True)
    if r.returncode and not quiet: sys.exit(f"توقف: {' '.join(c[:3])}\n{(r.stdout + r.stderr)[-1500:]}")
    return r.stdout.strip()
size = lambda n: f'{n / 1024:.0f} ك.ب' if n < 1024000 else f'{n / 1048576:.1f} م.ب'
if a == ['--push']:
    s = json.load(open(STATE)) if os.path.exists(STATE) else sys.exit('جهّز التحديث أولًا: send.py <الرقم> "سطر الجديد"')
    run('git', 'fetch', '-q', 'origin', 'main', cwd=GIT); now = run('git', 'rev-parse', 'FETCH_HEAD', cwd=GIT)
    if now != s['main']: sys.exit('تغيّر الموقع بعد التجهيز. جهّز التحديث من جديد.')
    if run('git', 'status', '--porcelain', cwd=s['tree']) and run('git', 'diff', 'HEAD', '--stat', cwd=s['tree']) != s['stat']: sys.exit('تغيّرت الملفات المجهزة. جهّز من جديد.')
    run('git', '-c', 'user.name=Claude', '-c', 'user.email=noreply@anthropic.com', 'commit', '-qm', f"Update ألعاب العقل {s['ver']}: {s['news'][0]}", cwd=s['tree']); run('git', 'push', 'origin', 'HEAD:main', cwd=s['tree']); run('git', 'worktree', 'remove', '--force', s['tree'], cwd=GIT); os.remove(STATE); print(f"أُرسل التحديث {s['ver']}. يصل إلى الموقع خلال دقيقتين، وإلى كل جوال عند فتحه."); sys.exit()
if len(a) < 2 or not re.fullmatch(r'\d+\.\d+\.\d+', a[0]): sys.exit(open(__file__).read().split('import json')[0])
ver, news = a[0], a[1:]; M = ROOT + '/core/app.meta.json'; m = json.load(open(M)); num = lambda v: [int(x) for x in v.split('.')]
# 1. the version and its news; the last six are kept
if num(ver) < num(m['ver']): sys.exit(f"الرقم {ver} أقدم من {m['ver']}")
rest = [n for n in m.get('news', []) if n['ver'] != ver][:5]; s = open(M, encoding='utf8').read(); s = re.sub(r'"ver": "[\d.]+", "stage"', f'"ver": "{ver}", "stage"', s, count=1); L = ',\n'.join('  ' + json.dumps(n, ensure_ascii=False) for n in [{'ver': ver, 'lines': news}, *rest]); s = re.sub(r'"news": \[.*?\n \],', lambda _: f'"news": [\n{L}\n ],', s, count=1, flags=re.S); json.loads(s); open(M, 'w', encoding='utf8').write(s)
# 2. the checks
print(run('node', 'check/build.mjs').split('\n')[-1] if 0 else [l for l in run('node', 'check/build.mjs').split('\n') if l.startswith('تم')][0])
for c in (['node', 'check/rules.mjs'], ['python3', 'check/app.py'], ['python3', 'check/late.py']): run(*c); print('نجح ', c[1])
# 3. beside the live site
run('git', 'fetch', '-q', 'origin', 'main', cwd=GIT); main = run('git', 'rev-parse', 'FETCH_HEAD', cwd=GIT); T = tempfile.mkdtemp(prefix='mind-send-') + '/tree'; run('git', 'worktree', 'add', '-q', '--detach', T, main, cwd=GIT); D = T + '/classic'
old = json.load(open(D + '/app.json')) if os.path.exists(D + '/app.json') else {'files': {}, 'ver': 'لا شيء'}; keep = tempfile.mkdtemp() + '/live'; shutil.copytree(D, keep); print(run('python3', 'check/release.py', D, ES).split('\n')[-1]); new = json.load(open(D + '/app.json'))
for c in (['python3', 'check/packed.py', D], ['python3', 'check/update.py', D, keep]): run(*c); print('نجح ', c[1])
ch = [f for f in new['files'] if old['files'].get(f) != new['files'][f]]; gone = [f for f in old['files'] if f not in new['files']]; B = dict(zip(new['files'], new['sizes']))
run('git', 'add', '-A', 'classic', cwd=T); out = [l for l in run('git', 'diff', '--cached', '--name-only', cwd=T).split('\n') if l and not l.startswith('classic/')]
if out: sys.exit('شيء خارج مجلد اللعبة: ' + ' '.join(out))
json.dump({'ver': ver, 'news': news, 'main': main, 'tree': T, 'stat': run('git', 'diff', 'HEAD', '--stat', cwd=T)}, open(STATE, 'w'), ensure_ascii=False)
print(f"\nالتحديث {old['ver']} ← {ver} جاهز ولم يُرسل:\n  تغيّر {len(ch)} من {len(new['files'])} ملفًا ({size(sum(B[f] for f in ch))} من {size(sum(new['sizes']))})، وحُذف {len(gone)}\n  الجديد: " + '\n          '.join(news) + '\nبعد موافقة المالك: python3 check/send.py --push')
