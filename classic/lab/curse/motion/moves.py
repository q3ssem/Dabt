# Takes the other movements of the story out of recordings of real people (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu): python3 moves.py folder-of-data [name …]
# Writes moves/<name>.json and out/<name>.png: the recording and what was taken, at the same moments, from the side and from behind. Then every file is read again and checked: python3 moves.py check
# A point is [forward, up, to his right], in lengths of his leg; the ground is 0 and the first moment stands over 0. N is his right side and F his left, as in the game. lean: how far the neck is before the hips, in radians.
# loop: the last moment is followed by the first one, moved by travel. contact: what stands still on something: the toes of a foot, a hand. For what is pushed, pulled, carried or hung on a hand is held on the thing and goes with it: thing is true then
import sys, os, json, glob, numpy as np
from PIL import Image
from draw import load, leg, facing, sheet, HERE, OUT
N = 24; S = {'N': 'Right', 'F': 'Left'}; PART = {'hip': 'UpLeg', 'knee': 'Leg', 'ankle': 'Foot', 'toe': 'ToeBase', 'shoulder': 'Arm', 'elbow': 'ForeArm', 'hand': 'Hand'}
NAME = {'pelvis': 'Hips', 'neck': 'Neck', 'head': 'Head', 'crown': 'Head_End', **{p + k: s + q for k, s in S.items() for p, q in PART.items()}}
BONES = [(p + k, q + k) for k in S for p, q in (('hip', 'knee'), ('knee', 'ankle'), ('ankle', 'toe'), ('shoulder', 'elbow'), ('elbow', 'hand'))] + [('neck', 'shoulderN'), ('neck', 'shoulderF'), ('pelvis', 'hipN'), ('pelvis', 'hipF'), ('neck', 'head'), ('head', 'crown')]
MOVES = { # gait: a round is chosen among all the rounds of these; once: this piece of this one
    'push': dict(gait=[('81_05', 3, 10), ('81_06', 3, 10), ('82_06', 2.2, 7.8), ('82_07', 3.4, 10)], thing='NF'),
    'pull': dict(gait=[('81_07', 4.2, 10.1)], thing='NF', back=True),
    'drag': dict(gait=[('81_08', 4.4, 11.5), ('81_09', 3.9, 10.8)], thing='NF', back=True),
    'pickup': dict(once=('69_70', 1.85, 4.35), thing='NF', grab=3.15),
    'carry': dict(gait=[('69_69', 3.9, 6.7), ('111_36', .9, 12.2), ('113_26', 1, 11)], thing='NF'),
    'balance': dict(gait=[('132_01', 3, 11), ('132_02', 3.3, 9.4), ('132_03', 3, 11.5)]),
    'rough': dict(gait=[('03_01', 0, 3.6), ('03_02', 0, 3), ('03_03', 0, 38)]),
    'sneak': dict(gait=[('77_14', 1, 8.2), ('77_15', .7, 9), ('77_29', 2.5, 16), ('77_30', 1.6, 10), ('77_32', 1.6, 15.2)]),
    'crawl': dict(gait=[('111_03', 4.9, 9.9), ('133_01', 4.6, 7.7), ('133_02', 3.8, 8.3)], by='Hand', grip=.3),
    'jump': dict(once=('13_11', .95, 3.2)),
    'reach': dict(once=('13_10', .02, 1.5)),
    'hang': dict(once=('01_03', 32, 34.75), thing='NF'),
    'sit': dict(once=('14_31', .95, 3.1)),
    'stand': dict(once=('111_09', 2.1, 4)),
    'getup': dict(once=('111_07', 7.7, 14.8), look='end', grip=.25, still=.12),
    'wave': dict(round=('13_26', 1.1, 2.35), secs=(.4, .8)),
    'laugh': dict(round=('79_70', .95, 4), secs=(1.5, 2.6)),
    'sad': dict(gait=[('82_10', .9, 4.7), ('91_13', 3, 24)]),
    'scared': dict(round=('79_73', 1.1, 5.5), secs=(1.4, 3)),
    'limp': dict(gait=[('77_19', 1, 8.3), ('77_20', 1.2, 12)], hurt='N'),
}
def norm(v): return v / np.maximum(1e-9, np.linalg.norm(v, axis=-1, keepdims=True))
def smooth(a, k): w = np.hanning(k + 2)[1:-1]; w /= w.sum(); f = lambda v: np.convolve(np.pad(v, (k, k), 'edge'), w, 'same')[k:-k]; return f(a) if a.ndim == 1 else np.stack([f(a[:, i]) for i in range(a.shape[1])], 1)
CACHE = {}
def tracks(f):
    if f not in CACHE: P, dt = load(D, f); dt = float(dt); CACHE[f] = (P, dt, leg(P), min(P[s + 'ToeBase'][:, 1].min() for s in S.values()))
    return CACHE[f]
def turned(f, i, j, way):
    """the piece in lengths of the leg, forward along way"""
    P, dt, L, low = tracks(f); F = way / np.linalg.norm(way); R = np.array([-F[1], F[0]]); o = P['Hips'][i, [0, 2]]
    return {k: np.stack([(P[b][i:j, [0, 2]] - o) @ F, P[b][i:j, 1] - low, (P[b][i:j, [0, 2]] - o) @ R], 1) / L for k, b in NAME.items()}, dt
def still(p, dt, most, least=.1):
    """when a point stands: slower than most, for no less than least seconds; gaps of a blink are closed"""
    v = np.linalg.norm(np.gradient(smooth(p, 9), dt, axis=0), axis=1); s = v < most; g = max(1, int(.05 / dt))
    for want in (False, True):  # first the gaps, then the crumbs
        i = 0
        while i < len(s):
            j = i
            while j < len(s) and s[j] == s[i]: j += 1
            if s[i] == want and i > 0 and j < len(s) and j - i < (g if not want else int(least / dt)): s[i:j] = not want
            i = j
    return s
def runs(s): e = np.flatnonzero(np.diff(np.concatenate([[0], s.astype(int), [0]]))); return list(zip(e[::2], e[1::2]))
def rounds(f, a, b, back, by='ToeBase'):
    """from one landing of the right foot to its next, along the way he goes; back: he goes backwards and still looks forward"""
    P, dt, L, low = tracks(f); i0, i1 = int(a / dt), min(len(P['Hips']) - 1, int(b / dt)); C = []; T = {k: P[s + by] / L for k, s in S.items()}; v = np.linalg.norm(np.gradient(smooth(P['Hips'][:, [0, 2]] / L, 61), dt, axis=0), axis=1); lim = max(.2, .3 * np.median(v[i0:i1])); st = {k: still(t, dt, lim) for k, t in T.items()}
    land = [r[0] for r in runs(st['N']) if i0 <= r[0] < i1 and r[0] > 0]
    for i, j in zip(land, land[1:]):
        go = (P['Hips'][j] - P['Hips'][i])[[0, 2]] / L; secs = (j - i) * dt
        if not .5 < secs < 4 or np.linalg.norm(go) < .15 or not any(i < r[0] < j for r in runs(st['F'])): continue
        face = facing(P)[i:j].mean(0); C.append(dict(f=f, i=i, j=j, way=-go if back else go, turn=1 - abs(np.dot(norm(face), norm(go))), secs=secs, stand={k: float(st[k][i:j].mean()) for k in S}))
    return C
def pose(T, m=24): q = np.linspace(0, len(T['pelvis']) - 1, m); g = lambda k: np.stack([np.interp(q, np.arange(len(T[k])), T[k][:, c]) for c in range(3)], 1); p = g('pelvis'); return np.stack([g(k) - p * [1, 0, 1] for k in NAME], 1)
def gap(T): return max(np.linalg.norm((T[k][-1] - T['pelvis'][-1]) - (T[k][0] - T['pelvis'][0])) for k in NAME)
def choose(M):
    """the round that is most like all the others, goes straight, and ends as it began"""
    C = [c for f, a, b in M['gait'] for c in rounds(f, a, b, M.get('back'), M.get('by', 'ToeBase'))]
    if M.get('hurt'): a, b = M['hurt'], 'NF'.replace(M['hurt'], ''); C = [c for c in C if c['stand'][a] < .75 * c['stand'][b]]  # only the rounds in which he spares that leg
    for c in C: T, _ = turned(c['f'], c['i'], c['j'] + 1, c['way']); c['pose'] = pose(T); c['gap'] = gap(T) + 2 * abs(T['pelvis'][-1, 1] - T['pelvis'][0, 1])
    for c in C: c['far'] = float(np.mean([np.sqrt(((c['pose'] - d['pose']) ** 2).sum(-1).mean()) for d in C])); c['cost'] = c['far'] + .5 * c['gap'] + 2 * c['turn']
    C.sort(key=lambda c: c['cost']); print('  rounds', len(C), [' '.join([c['f'], *(f'{v:.2f}' for v in (c['i'] / 120, c['secs'], c['far'], c['gap'], c['turn']))]) for c in C[:4]]); return C[0]
def joint(H, A, K, a, b):
    """the knee or the elbow again, so that both bones keep their length and it points where it pointed"""
    d = A - H; l = np.linalg.norm(d, axis=1, keepdims=True); m = np.clip(l, abs(a - b) + 1e-6, a + b - 1e-6); u = d / np.maximum(l, 1e-9); x = (a * a - b * b + m * m) / (2 * m); w = K - H; w = w - (w * u).sum(1, keepdims=True) * u; return H + u * x + norm(w) * np.sqrt(np.maximum(0, a * a - x * x)), H + u * m
def hold(T, end, on, loop, travel, dt):
    """what stands, stands: every stand is laid on its own middle, and the limb follows softly before and after"""
    n = len(on); p = T[end]; add = np.zeros((n, 3)); w = np.zeros(n); R = runs(on); worst = 0; pairs = [(a, b, 0) for a, b in R]
    if loop and len(R) > 1 and R[0][0] == 0 and R[-1][1] == n: a, b = R[-1]; c, d = R[0]; pairs = [(x, y, 0) for x, y in R[1:-1]] + [(a, b, d)]
    for a, b, d in pairs:
        q = np.concatenate([p[a:b], p[:d] + travel]) if d else p[a:b]; m = np.median(q, 0); off = m - q; worst = max(worst, float(np.linalg.norm(off, axis=1).max())); idx = np.concatenate([np.arange(a, b), np.arange(d)]) if d else np.arange(a, b); add[idx] = off; w[idx] = 1
        for e, s, o in ((idx[0], -1, off[0]), (idx[-1], 1, off[-1])):
            for t in range(1, int(.12 / dt)):
                k = e + s * t; k = k % n if loop else k
                if k < 0 or k >= n or w[k] == 1: break
                h = .5 + .5 * np.cos(np.pi * t / int(.12 / dt)); add[k] += o * h
    return add, worst
def make(name):
    M = MOVES[name]; loop = 'gait' in M or 'round' in M
    if 'gait' in M: c = choose(M); f, i, j, way = c['f'], c['i'], c['j'], c['way']
    else:
        f, a, b = M.get('round') or M['once']; P, dt, L, low = tracks(f); i, j = int(a / dt), min(int(b / dt), len(P['Hips']) - 1)
        if 'round' in M: i, j = best(f, i, j, *M['secs'])
        way = facing(P)[(slice(j - 30, j) if M.get('look') == 'end' else slice(i, i + 30) if M.get('look') == 'start' else slice(i, j))].mean(0)
    T, dt = turned(f, i, j + 1, way); n = j - i; secs = n * dt; u = np.arange(n + 1) / n; T = {k: smooth(v, 5) for k, v in T.items()}; size = {b: float(np.linalg.norm(T[b[0]] - T[b[1]], axis=1).mean()) for b in BONES}
    st = lambda k, most: still(T[k], dt, most)
    travel = T['pelvis'][-1] - T['pelvis'][0] if loop else np.zeros(3)
    if loop:
        if 'gait' not in M: travel = travel * 0
        travel[2] = 0; travel[1] = 0  # straight on, on level ground
        for k in T: r = T[k][-1] - T[k][0] - travel; T[k] = T[k] - r * (u[:, None] - .5)
    v = np.linalg.norm(travel) / secs; lim = M.get('still', max(.2, .3 * v)); m = n if loop else n + 1; T = {k: a[:m] for k, a in T.items()}; low = M.get('floor', 9); on = {}
    whole = {k: turned(f, max(0, i - 40), min(len(tracks(f)[0]['Hips']), j + 41), way)[0][k] for k in ('toeN', 'toeF', 'handN', 'handF')}; cut = min(40, i)
    worst = {}
    for k in S: on['foot' + k] = (still(whole['toe' + k], dt, lim)[cut:cut + m]) & (T['toe' + k][:, 1] < low); 
    for k in S:
        g = M.get('grip'); h = T['hand' + k]
        on['hand' + k] = (np.arange(m) * dt + i * dt >= M.get('grab', 0)) & (k in M.get('thing', '')) if not g else still(whole['hand' + k], dt, lim)[cut:cut + m] & ((h[:, 1] < g) if g > 0 else (h[:, 1] > -g))
    for k in on:  # a stand that is broken for less than one moment is one stand
        z = np.concatenate([on[k], on[k]]) if loop else on[k].copy()
        for (a, b), (c, d) in zip(runs(z), runs(z)[1:]):
            if c - b <= n / N: z[b:c] = True
        on[k] = z[:m] | z[m:] if loop else z
    for limb, a, b, c in (('foot', 'hip', 'knee', 'ankle'), ('hand', 'shoulder', 'elbow', 'hand')):
        for k in S:
            if limb == 'foot' or M.get('grip'): add, worst[limb + k] = hold(T, ('toe' if limb == 'foot' else 'hand') + k, on[limb + k], loop, travel, dt)
            else: add = 0
            if limb == 'foot': foot = norm(T['toe' + k] - T['ankle' + k]) * size[('ankle' + k, 'toe' + k)]; T['toe' + k] = T['toe' + k] + add; T['ankle' + k] = T['toe' + k] - foot
            else: T['hand' + k] = T['hand' + k] + add
    BODY = [k for k in NAME if k[:4] not in ('knee', 'ankl', 'toeN', 'toeF')]
    for _ in range(8):  # where a standing foot is farther than the leg is long, the body comes a little nearer
        o = 0
        for k in S: d = T['ankle' + k] - T['hip' + k]; l = np.linalg.norm(d, axis=1, keepdims=True); over = np.maximum(0, l - size[('hip' + k, 'knee' + k)] - size[('knee' + k, 'ankle' + k)] + .002) * on['foot' + k][:, None]; o = o + d / l * over
        if np.abs(o).max() < 1e-4: break
        pad = 12; o = np.concatenate([o[-pad:], o, o[:pad]]) if loop else np.pad(o, ((pad, pad), (0, 0)), 'edge'); o = np.maximum(np.abs(o), np.abs(smooth(o, 6))) * np.sign(smooth(o, 6)); o = o[pad:-pad]
        for k in BODY: T[k] = T[k] + o
    P = T['pelvis']
    for k in S:
        T['hip' + k] = P + norm(T['hip' + k] - P) * size[('pelvis', 'hip' + k)]; s0 = T['shoulder' + k].copy(); T['shoulder' + k] = T['neck'] + norm(s0 - T['neck']) * size[('neck', 'shoulder' + k)]
        foot = norm(T['toe' + k] - T['ankle' + k]); T['knee' + k], T['ankle' + k] = joint(T['hip' + k], T['ankle' + k], T['knee' + k], size[('hip' + k, 'knee' + k)], size[('knee' + k, 'ankle' + k)]); T['toe' + k] = T['ankle' + k] + foot * size[('ankle' + k, 'toe' + k)]
        T['elbow' + k], T['hand' + k] = joint(T['shoulder' + k], T['hand' + k], T['elbow' + k], size[('shoulder' + k, 'elbow' + k)], size[('elbow' + k, 'hand' + k)])
    h = T['neck'] + norm(T['head'] - T['neck']) * size[('neck', 'head')]; T['crown'] = h + norm(T['crown'] - T['head']) * size[('head', 'crown')]; T['head'] = h
    pick = np.round(np.arange(N) * (n / N if loop else n / (N - 1))).astype(int); x0 = T['pelvis'][0] * [1, 0, 1]; r3 = lambda p: [round(float(z), 4) for z in p]
    out = dict(name=name, sources=[f], piece=[round(float(i * dt), 2), round(float(j * dt), 2)], loop=loop, seconds=round(secs, 2), travel=r3(travel), thing=bool(M.get('thing')), frames=[{**{k: r3(T[k][q] - x0) for k in NAME}, 'lean': round(float(np.arctan2(T['neck'][q, 0] - T['pelvis'][q, 0], T['neck'][q, 1] - T['pelvis'][q, 1])), 3)} for q in pick], contact=[{k: bool(on[k][q]) for k in on} for q in pick])
    os.makedirs(HERE + '/moves', exist_ok=True); s = json.dumps(out, separators=(',', ':')).replace('"frames":[', '"frames":[\n').replace('},{', '},\n{').replace('],"contact"', '],\n"contact"'); open(f'{HERE}/moves/{name}.json', 'w').write(s + '\n'); print(name, f, out['piece'], 'secs', out['seconds'], 'travel', out['travel'], 'moved at most', {k: round(v, 3) for k, v in worst.items()}); picture(name, f, i, pick, way, out)
def picture(name, f, i, pick, way, out):
    P, dt, L, low = tracks(f); F = way / np.linalg.norm(way); R = np.array([-F[1], F[0]]); sel = list(range(0, N, 2)); box = (150, 230); q = {b: np.array([fr[k] for fr in out['frames']]) for k, b in NAME.items()}; w1 = [f'{f} {(i + pick[s]) * dt:.2f}s' for s in sel]; w2 = [' '.join(k[0] + k[-1] for k, v in out['contact'][s].items() if v) for s in sel]
    rows = [sheet(P, L, [i + pick[s] for s in sel], F, box=box, words=w1, floor=low / L), sheet(q, 1, sel, np.array([1., 0]), box=box, words=w2, floor=0), sheet(P, L, [i + pick[s] for s in sel], R, box=box, words=['from behind'] * 12, floor=low / L), sheet(q, 1, sel, np.array([0., 1]), box=box, words=['from behind'] * 12, floor=0)]
    im = Image.new('RGB', (rows[0].width, sum(r.height for r in rows))); y = 0
    for r in rows: im.paste(r, (0, y)); y += r.height
    os.makedirs(OUT, exist_ok=True); im.save(f'{OUT}/{name}.png')
def best(f, i, j, least, most):
    """in place: the piece between two moments that are most alike, in pose and in speed"""
    P, dt, L, low = tracks(f); X = np.concatenate([P[b][i:j] - P['Hips'][i:j] * [1, 0, 1] for b in NAME.values()], 1) / L; V = np.gradient(X, dt, axis=0) * .12; Z = np.concatenate([X, V], 1)[::3]; a, b = int(least / dt / 3), int(most / dt / 3); D2 = [(float(np.sqrt(((Z[k] - Z[k + s]) ** 2).sum() / len(NAME))), k, s) for s in range(a, b) for k in range(len(Z) - s)]; d, k, s = min(D2); print('  round', f, 'from', round((i + 3 * k) * dt, 2), 'for', round(3 * s * dt, 2), 'unlike by', round(d, 3)); return i + 3 * k, i + 3 * (k + s)
def check():
    """reads the files alone"""
    bad = 0
    for p in sorted(glob.glob(HERE + '/moves/*.json')):
        m = json.load(open(p)); F, C = m['frames'], m['contact']; n = len(F); at = lambda i, k: np.array(F[i % n][k]) + np.array(m['travel']) * (i // n); slip = {}; why = []
        for c, k in (('footN', 'toeN'), ('footF', 'toeF'), ('handN', 'handN'), ('handF', 'handF')):
            if c[0] == 'h' and m['thing']: continue
            run = None; slip[c] = 0
            for i in range(2 * n if m['loop'] else n):
                if not C[i % n][c]: run = None; continue
                if run is None: run = at(i, k)
                slip[c] = max(slip[c], float(np.linalg.norm(at(i, k) - run)))
        bone = 0
        for a, b in BONES: l = np.array([np.linalg.norm(np.array(f[a]) - np.array(f[b])) for f in F]); bone = max(bone, float(abs(l / l.mean() - 1).max()))
        step = np.array([max(np.linalg.norm(at(i + 1, k) - at(i, k)) for k in NAME) for i in range(n - 1)]); jump = max(np.linalg.norm(at(n, k) - at(n - 1, k)) for k in NAME) if m['loop'] else 0
        if max(slip.values()) > .03: why.append('slip')
        if bone > .02: why.append('bones')
        if jump > step.max() * 1.05: why.append('jump')
        if not 12 <= n <= 24: why.append('moments')
        bad += bool(why); print('✗' if why else '✓', m['name'], m['sources'], 'loop' if m['loop'] else 'once', m['seconds'], 'slip', {k: round(v, 3) for k, v in slip.items()}, f'bones {bone * 100:.2f}%', f'last step {jump:.3f} of {step.max():.3f}' if m['loop'] else '', ' '.join(why))
    print('نجح' if not bad else f'لم ينجح: {bad}'); return bad
if __name__ == '__main__':
    if sys.argv[1] == 'check': sys.exit(bool(check()))
    D = sys.argv[1]
    for name in sys.argv[2:] or MOVES: make(name)
    sys.exit(bool(check()))
