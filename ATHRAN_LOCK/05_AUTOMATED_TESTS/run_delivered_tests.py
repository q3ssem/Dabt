from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json, re, subprocess, sys

root=Path(__file__).resolve().parents[1]
spec=json.loads((root/'05_AUTOMATED_TESTS'/'NODE_RESULTS.json').read_text())

def check(row):
    folder=root/'workshops'/row['batch']
    run=subprocess.run(['node','--test','--test-reporter=tap',*row['files']],cwd=folder,text=True,capture_output=True)
    counts={key:int(value) for key,value in re.findall(r'^# (pass|fail) (\d+)$',run.stdout,re.M)}
    if run.returncode or counts != {'pass':row['pass'],'fail':0}:
        print(run.stdout,run.stderr,file=sys.stderr)
        return False
    print(row['batch'],counts['pass'],flush=True)
    return True

with ThreadPoolExecutor(max_workers=4) as worker:
    passed=list(worker.map(check,spec))
sys.exit(0 if all(passed) else 1)
