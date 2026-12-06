import concurrent.futures as futures,subprocess,pathlib,re,json
root=pathlib.Path.cwd()
evidence=root/'evidence'
def node(n):
 b=root/'full'/f'B{n:02}'
 files=sorted(str(p.relative_to(b)) for p in b.rglob('*') if p.name.endswith(('.test.js','.test.mjs')) and 'node_modules' not in p.parts)
 out=subprocess.run(['node','--test',*files],cwd=b,capture_output=True,text=True)
 (evidence/f'B{n:02}.tap').write_text(out.stdout+out.stderr)
 counts={k:int(v) for k,v in re.findall(r'^# (tests|pass|fail|skipped) (\d+)',out.stdout,re.M)}
 return dict(batch=b.name,files=files,exit=out.returncode,**counts)
with futures.ThreadPoolExecutor(max_workers=8) as ex: result=list(ex.map(node,range(1,9)))
(evidence/'node-summary.json').write_text(json.dumps(result,indent=2))
print(json.dumps([(x['batch'],x.get('pass'),x.get('fail'),x['exit']) for x in result]))
