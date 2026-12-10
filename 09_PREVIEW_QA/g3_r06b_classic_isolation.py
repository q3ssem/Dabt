#!/usr/bin/env python3
"""R06B: eliminate no-op release hooks and bypass historical story bundle for approved classic games.
Preserve fallback for children, story calls, invalid IDs, and other non-classic queues."""
import subprocess,re,json,hashlib
from pathlib import Path
p=Path('LEGACY_NEURO/ui/app.js')
old=p.read_bytes()
assert subprocess.check_output(['git','hash-object',str(p)],text=True).strip()=='9aae72dfb2cce4b07f5765fe4dcc6a3e7aae2131'
s=old.decode()
prior='if (window.__mlPlayReady||window.__ML_CLASSIC_DIRECT&&Array.isArray(arguments[0])&&arguments[0].every(id=>window.__ML_CLASSIC_IDS?.includes(id))) return startRun0.apply(this, arguments);'
new="""const queue = arguments[0];
      const classicOnly = Array.isArray(queue) && queue.length > 0 && queue.every(id => {
        const game = GM[id];
        const allowed = window.__ML_CLASSIC_DIRECT ? window.__ML_CLASSIC_IDS : window.MINDLAB_CLASSIC_IDS;
        return allowed?.includes(id) && game && !game.puz && !game.kid && (typeof game.run === 'function' || !!game.quiz);
      });
      if (window.__mlPlayReady || classicOnly) return startRun0.apply(this, arguments);"""
assert s.count(prior)==1
s=s.replace(prior,new)
for name in ['loadPuzzleDesign558','loadAdventureDesign559']:
 pattern=r'(?m)^/\* 5\.5\.[89] [^\n]+\*/\n\(function '+name+r'\(\) \{\n  // perf-cleanup: loaded with the play-layer bundle above \(window\.mindlabPlayLayers\)\.\n\}\)\(\);\n'
 s,n=re.subn(pattern,'',s)
 assert n==1,(name,n)
# The three fallback icons never execute because these IDs are in the literal ML_GAME_ART allowlist.
fallback=next(l for l in s.splitlines() if "filter(([id]) => !ML_GAME_ART.includes(id))" in l)
art=re.search(r'const ML_GAME_ART = \[(.*?)\];',s,re.S)[1]
assert all(re.search(r"'"+id+r"'",art) for id in ('brake','revspan','deduce'))
assert fallback.startswith("  if (typeof I === 'object') [['brake', 'brain_brake'], ['revspan', 'brain_backward'], ['deduce', 'brain_rules']]")
s=s.replace(fallback+'\n','',1)
# No other changes to protected layers, children, assets, or persistent state.
assert s.count('window.mindlabSide = { start: startSide };')==1
assert s.count('window.mindlabPlayLayers = { start, get ready() { return !!window.__mlPlayReady; } };')==1
assert s.count('const KID_ART = [')==1
p.write_bytes(s.encode())
subprocess.run(['node','--check',str(p)],check=True)
report={'scope':'classic startup only, 2 empty hooks and 1 unreachable fallback removed','file':str(p),'beforeBytes':len(old),'afterBytes':p.stat().st_size,'beforeSHA256':hashlib.sha256(old).hexdigest(),'afterSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'removedFiles':0,'childAndStoryFallbackPreserved':True}
Path('/tmp/r06b-change.json').write_text(json.dumps(report,indent=2))
print('R06B_CHANGE',json.dumps(report))
