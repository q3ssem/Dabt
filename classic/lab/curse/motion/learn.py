# Learns the round of a step from recordings of real people (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu; free to use, BVH by B. Hahne): python3 learn.py folder-of-data > ../../../app/beta/curse/gait.js
# u runs from one landing of a foot to its next. Of every kind of walk: down, the part of the round the foot stands; e, how the foot travels while in the air (0 to 1); lift, its height in the air by the leg; sole, its slope; arm and elbow; bob, the height of the hips by the leg
import sys, glob, json, numpy as np
from bvh import read
D = sys.argv[1]; N = 24
def smooth(a, k): w = np.hanning(k + 2)[1:-1]; w /= w.sum(); return np.convolve(np.pad(a, (k, k), 'edge'), w, 'same')[k:-k]
def series(f, window=None):
    P, dt = read(glob.glob(f'{D}/*/{f}.bvh')[0]); P = {k: v[1:] for k, v in P.items()}
    if window: P = {k: v[int(window[0] / dt):int(window[1] / dt)] for k, v in P.items()}
    leg = np.linalg.norm(P['LeftUpLeg'] - P['LeftLeg'], axis=1).mean() + np.linalg.norm(P['LeftLeg'] - P['LeftFoot'], axis=1).mean(); hip = (P['LeftUpLeg'] + P['RightUpLeg']) / 2
    v = np.stack([smooth(np.gradient(hip[:, 0], dt), 31), smooth(np.gradient(hip[:, 2], dt), 31)], 1); across = P['LeftUpLeg'] - P['RightUpLeg']; face = np.stack([-across[:, 2], across[:, 0]], 1); face /= np.linalg.norm(face, axis=1)[:, None]; sgn = np.sign((face * v).sum(1).mean()) or 1; F = face * sgn; F = np.stack([smooth(F[:, 0], 41), smooth(F[:, 1], 41)], 1); F /= np.linalg.norm(F, axis=1)[:, None]
    fwd = lambda p: (p[:, [0, 2]] * F).sum(1)
    out = dict(dt=dt, leg=leg, speed=(v * F).sum(1) / leg, hipy=hip[:, 1] / leg, trunk=np.arctan2(fwd(P['Neck']) - fwd(P['Hips']), P['Neck'][:, 1] - P['Hips'][:, 1]))
    for s in ('Left', 'Right'):
        ank, toe = P[s + 'Foot'], P[s + 'ToeBase']; sh, el, ha = P[s + 'Arm'], P[s + 'ForeArm'], P[s + 'Hand']; d = toe - ank; pit = np.arctan2(ank[:, 1] - toe[:, 1], np.hypot(d[:, 0], d[:, 2])); u, w = el - sh, ha - el
        out[s] = dict(x=(fwd(ank) - fwd(hip)) / leg, y=np.minimum(ank[:, 1], toe[:, 1] + .3 * leg * 0) / leg, toe=toe[:, 1] / leg, wx=ank[:, [0, 2]] / leg, pit=pit, arm=np.arctan2(fwd(u), -u[:, 1]), elbow=np.arccos(np.clip((u * w).sum(1) / np.linalg.norm(u, axis=1) / np.linalg.norm(w, axis=1), -1, 1)))
    return out
def rounds(o, s, least=.35):  # from landing to landing: the foot is farthest ahead just before it lands
    x = smooth(o[s]['x'], 9); dt = o['dt']; g = int(least / dt); K = [i for i in range(3, len(x) - 3) if x[i] == x[max(0, i - g):i + g].max() and x[i] > .12]; R = []
    for i in K:  # landing: the first moment after it that the foot is still
        sp = np.linalg.norm(np.gradient(o[s]['wx'], dt, axis=0), axis=1); lim = .35 * max(.6, np.median(abs(o['speed']))); j = i
        while j < len(x) - 1 and sp[j] > lim and j < i + int(.12 / dt): j += 1
        R.append(j)
    return R, sp if K else None
def learn(files, window=None, least=.35):
    C = []
    for f in files:
        o = series(f, window)
        for s, t in (('Left', 'Right'), ('Right', 'Left')):
            R, sp = rounds(o, s, least)
            for a, b in zip(R, R[1:]):
                if (b - a) * o['dt'] > 1.9: continue
                q = lambda v: np.interp(np.linspace(a, b, 97), np.arange(len(v)), v); S = o[s]; still = q(sp) < .55 * max(.6, np.median(abs(o['speed'])))
                m = np.flatnonzero(~still[4:]); down = (m[0] + 4) / 96 if len(m) else .6
                C.append(dict(T=(b - a) * o['dt'], speed=q(o['speed']).mean(), down=down, x=q(S['x']), y=q(S['y']), pit=q(S['pit']), arm=q(S['arm']), elbow=q(S['elbow']), hip=q(o['hipy']), trunk=q(o['trunk']), far=np.linalg.norm(S['wx'][b] - S['wx'][a])))
    if not C: return None
    M = {k: np.median([c[k] for c in C], 0) for k in C[0]}; M['n'] = len(C); return M
def pack(M):
    u = np.linspace(0, 1, 97); r = lambda v, n=N: [round(float(z), 3) for z in np.interp(np.linspace(0, 1, n + 1), u, v)]; down = float(M['down']); adv = M['x'] + M['far'] * u; q = np.linspace(down, 1, 13); a = np.interp(q, u, adv); e = np.clip((a - a[0]) / (a[-1] - a[0]), 0, 1); y = M['y'] - np.interp(u, [0, down, 1], [np.interp(.15, u, M['y'])] * 3); flat = float(np.median(M['pit'][int(97 * down * .3):int(97 * down * .6)])); arm = M['arm']
    return dict(speed=round(float(M['speed']), 2), T=round(float(M['T']), 2), down=round(down, 3), stride=round(float(M['far']), 3), n=M['n'], e=[round(float(z), 3) for z in e], lift=[round(max(0, float(z)), 3) for z in np.interp(q, u, y)], sole=r(M['pit'] - flat), arm=r(arm - arm.mean()), lean=round(float(M['trunk'].mean()), 3), hold=round(float(arm.mean()), 3), elbow=r(M['elbow']), bob=r(M['hip'] - M['hip'].max()))
if __name__ == '__main__':
    G = {'walk': learn(['07_01', '07_02', '35_01', '16_15', '02_01']), 'run': learn(['09_01', '09_02', '09_03', '09_04', '16_45', '16_46', '35_17', '35_18', '35_22', '16_35', '02_03'], least=.22)}
    G = {k: pack(v) for k, v in G.items()}; print('// Written by lab/curse/motion/learn.py from recordings of real people (CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu).\nexport default ' + json.dumps(G, separators=(',', ':')).replace('"', '') + ';')
