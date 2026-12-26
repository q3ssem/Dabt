# Learns climbing from recordings of real people (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu): python3 climb.py folder-of-data        writes the numbers into app/beta/curse/acts.js, between its two marks
# A clip is one movement seen from the side, forward to the right, in lengths of the leg; u runs from 0 to 1. hip [x, height above a flat ankle], lean of the back, feet N (right) and F (left): x, height and slope of the sole; hands: from the shoulder, in lengths of the arm.
# hold: when each foot and hand stands or grips [from, to]; the game puts these on its own ground and the rest follows. Waits are taken out: time never runs slower than the body moves
import sys, os, re, json, numpy as np
from PIL import Image; from draw import load, leg, facing, sheet, HERE, OUT
D = sys.argv[1]; ACTS = HERE + '/../../../app/beta/curse/acts.js'; N = 28; SEEN = []; SIDE = {'N': 'Right', 'F': 'Left'}
def smooth(a, k): w = np.hanning(k + 2)[1:-1]; w /= w.sum(); f = lambda v: np.convolve(np.pad(v, (k, k), 'edge'), w, 'same')[k:-k]; return f(a) if a.ndim == 1 else np.stack([f(a[:, i]) for i in range(a.shape[1])], 1)
def body(name, turn=1):
    """a whole recording as [x, y] tracks; turn -1: the way forward is behind him"""
    P, dt = load(D, name); L = leg(P); hip = (P['LeftUpLeg'] + P['RightUpLeg']) / 2; low = min(P[s + 'Foot'][:, 1].min() for s in SIDE.values()); toe0 = min(P[s + 'ToeBase'][:, 1].min() for s in SIDE.values())
    return dict(P=P, dt=dt, L=L, hip=hip, low=low, toe0=toe0, F=facing(P) * turn)
def cut(name, a, b, turn=1, still=None):
    """the piece from a to b seconds (b before a: played backwards); still: a moment he stands straight, to know the slope of his back"""
    B = body(name, turn); P, dt, L = B['P'], B['dt'], B['L']; i, j = sorted((int(a / dt), int(b / dt))); F = B['F'][i:j].mean(0); F /= np.linalg.norm(F); T = lambda p: np.stack([p[:, [0, 2]] @ F / L, (p[:, 1] - B['low']) / L], 1); o = {'hip': T(B['hip'])}
    back = lambda: np.arctan2((P['Neck'] - B['hip'])[:, [0, 2]] @ F, (P['Neck'] - B['hip'])[:, 1]); lean = back(); o['lean'] = lean - lean[int(still / dt)] if still else lean
    for k, s in SIDE.items():
        ank, toe = T(P[s + 'Foot']), T(P[s + 'ToeBase']); foot = np.hypot(*(toe - ank).T).mean(); rest = (B['low'] - B['toe0']) / L; flat = np.sqrt(max(0, foot ** 2 - rest ** 2)); th = np.arctan2(ank[:, 1] - toe[:, 1], np.maximum(.02, toe[:, 0] - ank[:, 0])) ; th = th - th[int((still or 0) / dt)]
        c = np.clip(th, -.35, 1.15); on = np.clip(c / .25, 0, 1); o['f' + k] = np.stack([ank[:, 0] * (1 - on) + (toe[:, 0] - flat) * on, ank[:, 1] * (1 - on) + (toe[:, 1] + rest) * on, c], 1)
        sh, ha, el = T(P[s + 'Arm']), T(P[s + 'Hand']), T(P[s + 'ForeArm']); arm = (np.linalg.norm(P[s + 'Arm'] - P[s + 'ForeArm'], axis=1) + np.linalg.norm(P[s + 'ForeArm'] - P[s + 'Hand'], axis=1)).mean() / L; o['h' + k] = (ha - sh) / arm
    o = {k: smooth(v, 9)[i:j] for k, v in o.items()}; x0 = o['hip'][0 if b > a else -1, 0]
    for k in ('hip', 'fN', 'fF'): o[k][:, 0] -= x0
    t = np.arange(i, j) * dt
    if b < a: o = {k: v[::-1] for k, v in o.items()}; t = t[::-1]
    o['t'] = t; o['at'] = np.arange(i, j)[::1 if b > a else -1] + 0.; o['who'] = np.full(j - i, len(SEEN), float); SEEN.append((P, L, F, dt, name)); return o
def join(A, B, s, over=26):
    """B goes on from A; foot s stands in both and is laid on itself; the rest passes softly from one to the other"""
    d = A['f' + s][-1, :2] - B['f' + s][0, :2]; B = {k: v.copy() for k, v in B.items()}
    for k in ('hip', 'fN', 'fF'): B[k][:, :2] += d
    e = 1 - np.linspace(0, 1, over); e = e * e * (3 - 2 * e)
    for k in A:
        if k in ('t', 'at', 'who'): continue
        g = A[k][-1] - B[k][0]; B[k][:over] += (e if B[k].ndim == 1 else e[:, None]) * g
    return {k: np.concatenate([A[k], B[k]]) for k in A}
def pace(o, T, floor=.45):
    """new times 0..1 for the frames: where nobody moves, time hurries"""
    v = sum(np.linalg.norm(np.gradient(o[k][:, :2], axis=0), axis=1) for k in ('hip', 'fN', 'fF')); v = smooth(v, 25); r = np.clip(v / (np.median(v) * floor * 2), .12, 1); u = np.concatenate([[0], np.cumsum(r)[:-1]]); return u / u[-1]
def strip(o, u, name, n=12, tall=250 / 150, back=False):
    """the recording itself, whole figures, at the moments that film.mjs shows of the game"""
    im = Image.new('RGB', (150 * n, int(150 * tall)), 'white')
    for m in range(n):
        i = int(np.argmin(abs(u - m / (n - 1)))); P, L, F, dt, f = SEEN[int(o['who'][i])]; F = np.array([-F[1], F[0]]) if back else F; k = int(o['at'][i]); im.paste(sheet(P, L, [k], F, per=1, box=(150, int(150 * tall)), span=3.4 * tall / 1.667, words=[f'{f}  {k * dt:.2f}s'], floor=None), (150 * m, 0))
    os.makedirs(OUT, exist_ok=True); im.save(f'{OUT}/clip_{name}.png')
def clip(name, o, T, holds, tall=250 / 150):
    """holds: {limb: [(from, to)]} in seconds of the recording; written in u"""
    u = pace(o, T); strip(o, u, name, tall=tall); q = np.linspace(0, 1, N + 1); at = lambda v: np.interp(q, u, v); when = lambda s: round(float(u[np.argmin(abs(o['t'] - s) if not isinstance(s, tuple) else abs(np.arange(len(u)) - s[0]))]), 3); R = lambda v: [round(float(z), 3) for z in at(v)]
    d = dict(T=T, hip=[R(o['hip'][:, 0]), R(o['hip'][:, 1])], lean=R(o['lean']))
    for k in ('fN', 'fF', 'hN', 'hF'): d[k] = [R(o[k][:, i]) for i in range(o[k].shape[1])]
    d['hold'] = {k: [[when(a), when(b)] for a, b in v] for k, v in holds.items()}; return d
def low(): # up a low stone: a boy goes up the bars of a playground: the left foot on the first, the right on the second, the left beside it
    return clip('low', cut('01_04', 4.7, 7.25, still=3.1), 1.4, dict(fN=[(4.7, 5.36), (6.15, 7.25)], fF=[(4.7, 4.71), (5.12, 6.28), (6.93, 7.25)], hN=[(5.55, 6.5)], hF=[(5.62, 6.6)]))
def off(): # down again, forward: steps, one foot to each
    return clip('off', cut('13_35', 6.2, 9.6, still=9.95), 1.25, dict(fN=[(6.2, 6.51), (7.24, 8.38), (9.23, 9.6)], fF=[(6.2, 7.05), (8.39, 9.6)], hN=[], hF=[]))
def short(v):
    if isinstance(v, dict): return '{' + ','.join(f'{k}:{short(w)}' for k, w in v.items()) + '}'
    if isinstance(v, list): return '[' + ','.join(map(short, v)) + ']'
    t = f'{v:.3f}'.rstrip('0').rstrip('.'); return '0' if t in ('-0', '') else re.sub(r'^(-?)0\.', r'\1.', t)
def high(): # up a wall: the same boys' bars for the way up it, one foot over the other, and then a man on a ledge, who came down it backwards, played from its end: a foot pushes, a knee goes up, he stands
    A = cut('01_02', 25.2, 28.5, still=24.9); B = cut('81_15', 15.1, 9.7, still=5.5); o = join(A, B, 'F'); n = len(A['t']); at = lambda i: (int(i),); b = lambda s: at(n + np.argmin(abs(B['t'] - s))); a = lambda s: at(np.argmin(abs(A['t'] - s)))
    return clip('high', o, 2.8, dict(fN=[(a(25.2), a(25.21)), (a(25.68), a(26.86)), (a(27.58), a(28.35)), (b(14.15), b(12.2)), (b(10.65), b(9.7))], fF=[(a(25.2), a(25.71)), (a(26.37), a(27.72)), (a(28.40), b(14.68)), (b(12.2), b(9.7))], hN=[(a(26.37), b(14.1)), (b(13.2), b(10.9))], hF=[(a(26.1), b(13.6)), (b(12.9), b(10.8))]), tall=330 / 165)
def ladder():
    """half a round on a ladder, from the moment a foot leaves its rung to the moment the other leaves: when the foot lands, when the hand of the same side leaves and lands, how foot, hand and hips rise (0 to 1 of their way), how high the hips are above the foot that stands, how far they go over to its side, where the hand takes hold above the shoulder"""
    H = []
    # (recording, side of the foot, foot leaves, lands, hand leaves, lands, the other foot leaves)
    for f, s, a, b, c, d, e in (('13_33', 'Right', 2.04, 2.96, 3.01, 3.37, 3.63), ('13_33', 'Left', 3.63, 4.59, 4.12, 4.62, 5.15), ('13_34', 'Right', 1.61, 2.50, 2.36, 2.73, 2.78), ('13_34', 'Left', 2.78, 3.70, 3.50, 3.98, 3.94)):
        B = body(f); P, dt, L = B['P'], B['dt'], B['L']; o = 'Left' if s == 'Right' else 'Right'; i = lambda v: int(v / dt); F = B['F'][i(a):i(e)].mean(0); F /= np.linalg.norm(F); side = np.array([-F[1], F[0]]) * (1 if s == 'Right' else -1)
        q = np.linspace(i(a), i(e), 13); y = lambda j, w: np.interp(w, np.arange(len(P[j])), P[j][:, 1]); way = lambda j, u, v: (lambda z: (z - z[0]) / (z[-1] - z[0]))(y(j, np.linspace(i(u), i(v), 9))); hip = np.interp(q, np.arange(len(B['hip'])), B['hip'][:, 1]); st = P[o + 'Foot'][i(a):i(e)].mean(0); across = np.stack([np.interp(q, np.arange(len(B['hip'])), B['hip'][:, k]) for k in (0, 2)], 1) @ side / L; m = i((c + d) / 2)
        H.append(dict(land=(b - a) / (e - a), hand=[(c - a) / (e - a), (d - a) / (e - a)], foot=way(s + 'Foot', a, b), grip=way(s + 'Hand', c, d), rise=(hip - hip[0]) / (hip[-1] - hip[0]), above=(hip[0] - st[1]) / L, up=(hip[-1] - hip[0]) / L, sway=across - across.mean(), take=(P[s + 'Hand'][i(d), 1] - P[s + 'Arm'][i(d), 1]) / L, secs=e - a, lean=np.arctan2((P['Neck'] - B['hip'])[i(a):i(e), [0, 2]] @ F, (P['Neck'] - B['hip'])[i(a):i(e), 1]).mean())); print(f, s, {k: np.round(v, 2).tolist() for k, v in H[-1].items()})
    o = dict(cut('13_33', 1.75, 6.2)); u = (o['t'] - o['t'][0]) / (o['t'][-1] - o['t'][0])
    for n in ('ladder', 'rope'): strip(o, u, n, tall=330 / 165, back=True)
    M = {k: np.mean([h[k] for h in H], 0) for k in H[0]}; return {k: [round(float(z), 3) for z in v] if np.ndim(v) else round(float(v), 3) for k, v in M.items()}
if __name__ == '__main__':
    C = dict(low=low(), off=off(), high=high(), ladder=ladder()); s = open(ACTS, encoding='utf8').read(); a, b = '/*< numbers: lab/curse/motion/climb.py */', '/*>*/'; i, j = s.index(a) + len(a), s.index(b); s = s[:i] + ' const CLIP = ' + short(C) + '; ' + s[j:]; open(ACTS, 'w', encoding='utf8').write(s); print({k: (v['T'], v['hold']) if 'hold' in v else v for k, v in C.items()})
