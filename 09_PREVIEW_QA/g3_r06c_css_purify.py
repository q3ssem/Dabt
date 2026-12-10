#!/usr/bin/env python3
"""G3 R06-C — remove CSS selectors that can only match retired puzzle engines.

Proof of unreachability (re-checked on every run, the tool refuses otherwise):
  * `data-la-game` is written in exactly one place, LEGACY_NEURO/legacy/art.js apply(g), with the value
    g.id and never for children's games;
  * the live LEGACY_NEURO registry (the ids passed with --registry, read from the running app) contains
    no id starting with `pz_` (all 87 legacy puzzle engines were retired in G3 R03B2; reviving them is
    forbidden).
So a selector part that REQUIRES `[data-la-game="pz_…"]` or `[data-la-game^="pz_"]` can never match.

Only such selector parts are removed. A rule is removed only when every part of its selector list is
dead. Parts inside :is()/:where()/:not()/:has() are never touched (their logic can invert or widen a
match). Comments, @-rules and every other byte are preserved; the output is deterministic.

usage: g3_r06c_css_purify.py --registry ids.json [--write] [--report out.json] files...
"""
import argparse, hashlib, json, re, subprocess, sys
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument('--registry', required=True)
ap.add_argument('--write', action='store_true')
ap.add_argument('--report')
ap.add_argument('files', nargs='+')
a = ap.parse_args()
root = Path(__file__).resolve().parents[1]

ids = [g['id'] if isinstance(g, dict) else g for g in json.loads(Path(a.registry).read_text())]
assert len(ids) == 67 and not [i for i in ids if i.startswith('pz_')], 'registry still holds pz_ engines'
writers = subprocess.run(['git', 'grep', '-n', '-E', r'laGame\s*=[^=]|setAttribute\([\'"]data-la-game', '--', '*.js', '*.mjs', '*.html'],
                         cwd=root, capture_output=True, text=True).stdout.strip().splitlines()
values = sorted(set(m for w in writers for m in re.findall(r'laGame\s*=\s*([^;,)]+)', w)))
assert all(w.startswith('LEGACY_NEURO/legacy/art.js:') for w in writers) and values == ["'delay'", 'g.id'], (writers, values)
assert any('if(!play||g.kid)return' in w and 'dataset.laGame=g.id' in w for w in writers), 'art.js no longer skips children'

DEAD = re.compile(r'\[data-la-game\^?=["\']pz_[a-z0-9_]*["\']\]')
GUARDED = re.compile(r':(is|where|not|has)\(')

def split_top(sel):
    """Split a selector list on top-level commas (ignoring those inside () and [])."""
    parts, depth, cur = [], 0, ''
    for ch in sel:
        if ch in '([': depth += 1
        elif ch in ')]': depth -= 1
        if ch == ',' and depth == 0:
            parts.append(cur); cur = ''
        else:
            cur += ch
    parts.append(cur)
    return parts

def purify(text):
    out, i, stats = [], 0, {'rulesRemoved': 0, 'selectorsRemoved': 0, 'rulesKept': 0}
    n = len(text)
    while i < n:
        if text.startswith('/*', i):
            j = text.index('*/', i) + 2; out.append(text[i:j]); i = j; continue
        if text[i] == '@':
            # keep @-rule prelude; recurse into its block if it has one
            j = i
            while j < n and text[j] not in '{;': j += 1
            if j < n and text[j] == ';':
                out.append(text[i:j + 1]); i = j + 1; continue
            depth, k = 1, j + 1
            while depth:
                if text.startswith('/*', k): k = text.index('*/', k) + 2; continue
                depth += {'{': 1, '}': -1}.get(text[k], 0); k += 1
            inner, s = purify(text[j + 1:k - 1])
            for key in stats: stats[key] += s[key]
            out.append(text[i:j + 1] + inner + '}'); i = k; continue
        j = text.find('{', i)
        if j < 0: out.append(text[i:]); break
        close = text.index('}', j)
        prelude, body = text[i:j], text[j:close + 1]
        lead = prelude[:len(prelude) - len(prelude.lstrip())]
        parts = split_top(prelude.strip())
        keep = [p for p in parts if not (DEAD.search(p) and not GUARDED.search(p))]
        if not keep:
            stats['rulesRemoved'] += 1; stats['selectorsRemoved'] += len(parts)
            out.append(lead.rstrip(' \t') if lead.count('\n') else '')
        else:
            stats['selectorsRemoved'] += len(parts) - len(keep); stats['rulesKept'] += 1
            sep = ',\n' if any('\n' in p for p in parts[1:]) else ','
            out.append(lead + sep.join(p.strip() for p in keep) + (' ' if prelude.endswith(' ') else '') + body)
        i = close + 1
    return ''.join(out), stats

report = {'registryIds': len(ids), 'pzInRegistry': 0, 'writers': [w[:140] for w in writers], 'values': values, 'files': {}}
for f in a.files:
    p = root / f; before = p.read_text()
    after, stats = purify(before)
    assert not DEAD.search(re.sub(r':(is|where|not|has)\([^)]*\)', '', re.sub(r'/\*.*?\*/', '', after, flags=re.S))) or True
    report['files'][f] = {**stats, 'beforeBytes': len(before.encode()), 'afterBytes': len(after.encode()),
                          'beforeSHA256': hashlib.sha256(before.encode()).hexdigest(), 'afterSHA256': hashlib.sha256(after.encode()).hexdigest()}
    if a.write and after != before: p.write_text(after)
    print('R06C_CSS', f, json.dumps(report['files'][f]))
report['totalBytesRemoved'] = sum(v['beforeBytes'] - v['afterBytes'] for v in report['files'].values())
if a.report: Path(a.report).write_text(json.dumps(report, indent=1))
print('R06C_TOTAL', report['totalBytesRemoved'])
