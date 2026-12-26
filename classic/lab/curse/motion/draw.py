# Stick figures of a recording, to be looked at before a number is taken from it: python3 draw.py folder-of-data 83_02 [from to] [frames] [turn in degrees] → out/look_83_02.png
import sys, os, glob, numpy as np
from PIL import Image, ImageDraw
from bvh import read
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = HERE + '/out'
RIGHT, LEFT, MID = (205, 80, 40), (40, 110, 200), (40, 40, 40)
LINES = [(MID, ['Hips', 'Spine', 'Spine1', 'Neck', 'Head', 'Head_End'])] + [(c, l) for s, c in (('Left', LEFT), ('Right', RIGHT)) for l in (['Hips', s + 'UpLeg', s + 'Leg', s + 'Foot', s + 'ToeBase'], ['Neck', s + 'Arm', s + 'ForeArm', s + 'Hand'])]
def load(folder, name):
    P, dt = read(glob.glob(f'{folder}/*/{name}.bvh')[0]); return {k: v[1:] for k, v in P.items()}, dt  # the first frame is a T-pose
def leg(P): return sum(np.linalg.norm(P[s + 'UpLeg'] - P[s + 'Leg'], axis=1).mean() + np.linalg.norm(P[s + 'Leg'] - P[s + 'Foot'], axis=1).mean() for s in ('Left', 'Right')) / 2
def facing(P):  # where the hips point, on the ground
    a = P['LeftUpLeg'] - P['RightUpLeg']; f = np.stack([-a[:, 2], a[:, 0]], 1); return f / np.linalg.norm(f, axis=1)[:, None]
def sheet(P, L, picks, F, path=None, per=12, box=(150, 260), span=3.2, words=None, follow=True, floor=None):
    """one figure in a box for every pick, seen from the side: F is the way that is drawn to the right, one for all or one for each frame"""
    way = np.asarray(F); W, H = box; rows = -(-len(picks) // per); im = Image.new('RGB', (W * per, H * rows), 'white'); d = ImageDraw.Draw(im); k = H / span; base = min(P[s + 'ToeBase'][:, 1].min() for s in ('Left', 'Right')) / L if floor is None else floor
    for n, i in enumerate(picks):
        x0, y0 = n % per * W, n // per * H; F = way[i] if way.ndim == 2 else way; c = P['Hips'][i if follow else picks[0], [0, 2]] @ F / L; to = lambda p: (x0 + W / 2 + (p[i, [0, 2]] @ F / L - c) * k, y0 + H - 14 - (p[i, 1] / L - base) * k)
        d.line([(x0, y0 + H - 14), (x0 + W, y0 + H - 14)], fill=(200, 200, 200)); d.line([(x0, y0), (x0, y0 + H)], fill=(225, 225, 225))
        for col, l in LINES: d.line([to(P[j]) for j in l if j in P], fill=col, width=3)
        d.text((x0 + 4, y0 + 3), words[n] if words else str(i), fill=(90, 90, 90))
    if path: os.makedirs(os.path.dirname(path), exist_ok=True); im.save(path)
    return im
if __name__ == '__main__':
    a = sys.argv; P, dt = load(a[1], a[2]); n = len(P['Hips']); t0, t1 = (float(a[3]), float(a[4])) if len(a) > 4 and a[-1] != a[4] else (0, n * dt); m = int(a[5]) if len(a) > 5 else 24; picks = np.linspace(t0 / dt, min(n - 1, t1 / dt - 1), m).astype(int)
    v = P['Hips'][picks[-1], [0, 2]] - P['Hips'][picks[0], [0, 2]]; f = facing(P)[picks].mean(0); go = v if np.linalg.norm(v) > .5 * leg(P) else f; F = go / np.linalg.norm(go); q = np.radians(float(a[6]) if len(a) > 6 and a[6] != 'self' else 0); F = np.array([F[0] * np.cos(q) - F[1] * np.sin(q), F[0] * np.sin(q) + F[1] * np.cos(q)])
    if a[-1] == 'self': F = facing(P)  # each figure from his own side
    sheet(P, leg(P), picks, F, f'{OUT}/look_{a[2]}.png', words=[f'{i * dt:.2f}s' for i in picks]); print(a[2], f'{n * dt:.1f}s', 'leg', round(leg(P), 2), 'hips up', np.round(P['Hips'][picks, 1] / leg(P), 2).tolist())
