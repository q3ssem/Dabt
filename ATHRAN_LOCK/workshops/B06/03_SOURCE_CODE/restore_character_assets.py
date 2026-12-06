"""Run only in a network-enabled authorized environment. No repository writes.
Optional GITHUB_TOKEN env var for private repo; never printed or saved.
Exact Git blob SHA required before installing; preserve supplied portrait bytes.
"""
from pathlib import Path
import os, json, urllib.request, hashlib, base64
ROOT=Path(__file__).resolve().parent.parent
report=ROOT/'09_TEST_REPORTS/CHARACTER_ASSET_AUDIT.json'
manifest=json.loads(report.read_text()); out=ROOT/'05_SEPARATED_ASSETS/characters';out.mkdir(parents=True,exist_ok=True)
verified=[]; failures=[]
for item in manifest['assets']:
 if item['kind']=='portrait':continue
 character=item['character']; kind=item['kind']; pose=item.get('pose'); name=f'{character}-{pose}.webp' if kind=='pose' else f'{character}-full.webp'; path=out/name
 try:
  if path.exists(): b=path.read_bytes()
  else:
   req=urllib.request.Request('https://api.github.com/repos/q3ssem/Dabt/git/blobs/'+item['gitBlob'],headers={'Accept':'application/vnd.github+json','User-Agent':'MindLab-B06-asset-verifier'})
   token=os.environ.get('GITHUB_TOKEN');
   if token:req.add_header('Authorization','Bearer '+token)
   with urllib.request.urlopen(req,timeout=20) as resp:r=json.load(resp)
   if r['encoding']!='base64':raise ValueError('unexpected encoding')
   b=base64.b64decode(r['content'])
  sha=hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
  if sha!=item['gitBlob'] or b[:4]!=b'RIFF' or b[8:12]!=b'WEBP':raise ValueError('binary identity mismatch')
  path.write_bytes(b);item.update(status='VERIFIED_LOCAL_EXACT_BYTES',local=str(path.relative_to(ROOT)),sha256=hashlib.sha256(b).hexdigest())
  if kind=='pose':verified.append(f'{character}-{pose}')
 except Exception as e: failures.append({'file':name,'error':type(e).__name__});item['status']='BLOCKED_BINARY_RETRIEVAL'
(ROOT/'03_SOURCE_CODE/pose-availability.mjs').write_text('export const verifiedPoses = Object.freeze('+json.dumps(sorted(verified))+');\n')
manifest['retrievalFailures']=failures;report.write_text(json.dumps(manifest,ensure_ascii=False,indent=2));print(f'Verified poses: {len(verified)}/15; retrieval failures: {len(failures)}')
raise SystemExit(1 if failures else 0)
