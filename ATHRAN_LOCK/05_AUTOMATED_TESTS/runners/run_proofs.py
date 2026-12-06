from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json,subprocess
r=Path.cwd()
work=[
('B01','full/B01','python','02_LOGIC_AND_LEVELS/study.py'),
('B02','full/B02','python','prove_levels.py'),
('B03','full/B03/02_LOGIC_AND_LEVELS','python','test_candidates.py'),
('B04','full/B04/B04_PREPRODUCTION','python','02_LOGIC_AND_LEVELS/verify_candidates.py'),
('B05','recovery','node','QA_R02/B05_independent_proof.mjs'),
('B06','full/B06','node','02_LOGIC_AND_LEVELS/verify.mjs'),
('B08','originals/B08-design','python','research.py'),
]
def run(item):
 name,cwd,x,path=item
 p=subprocess.run([x,path],cwd=r/cwd,text=True,capture_output=True,timeout=160)
 (r/'evidence'/'proofs'/f'{name}.log').write_text(p.stdout+p.stderr)
 return dict(batch=name,exit=p.returncode,source=path,working_directory=cwd)
with ThreadPoolExecutor(max_workers=7) as pool: result=list(pool.map(run,work))
(r/'evidence'/'proofs'/'summary.json').write_text(json.dumps(result,indent=2))
print(result)
