"""Copy only exact historical Git objects from an existing local clone; no checkout or mutation."""
from pathlib import Path
import sys, json, hashlib, subprocess
root=Path(__file__).resolve().parent.parent
repo=Path(sys.argv[1]).resolve()
registry=json.loads((root/'reference/CHARACTER_SOURCE_REGISTRY.json').read_text())
for a in registry['assets']:
 if a['kind']=='portrait': continue
 sha=a['gitBlob']; b=subprocess.check_output(['git','-C',str(repo),'cat-file','blob',sha]); assert hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()==sha
 assert b[:4]==b'RIFF' and b[8:12]==b'WEBP'
 name=f"{a['character']}-{a['pose']}.webp" if a['kind']=='pose' else f"{a['character']}-full.webp"
 dst=root/'assets'/name
 if dst.exists() and dst.read_bytes()!=b: raise RuntimeError(f'conflicting existing file: {dst}')
 dst.write_bytes(b);print(name,hashlib.sha256(b).hexdigest())
