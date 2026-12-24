"""موسيقى «قبل الموعد» و«موعد»: عشر مقطوعات أصلية، كل واحدة ملفان: ليان يسارًا وفادي يمينًا (x_duet)، والمرافقة (x_air). الحساب دائري فتلتحم الحلقة.
اللحن المشترك أربع نغمات صاعدة (لا ري مي فا): يُسمع ناقصًا في كل مكان، ولا يُقفل إلا في last.   python3 gen/score.py [اسم ...]"""
import numpy as np, subprocess, os, sys
from scipy.signal import lfilter, butter, sosfilt
SR = 44100; PAD = int(.15 * SR); OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../meet/sfx/')
K = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def mid(n): return 12 * (int(n[-1]) + 1) + K[n[0]] + n.count('#') - n[1:].count('b')
CH = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 10)}
def chord(c):
    r = c.rstrip('m7'); q = c[len(r):]; b = K[r[0]] + r.count('#') - r[1:].count('b'); up = sorted((b + i - 55) % 12 + 55 for i in CH[q]); return 36 + (b - 4) % 12 + 4 if False else 28 + (b - 4) % 12, up
def notes(s, beats):
    o = []; bars = [x for x in s.replace('\n', '|').split('|') if x.strip()]
    for b, bar in enumerate(bars):
        t = beats * b
        for w in bar.split():
            n, d = w.split(':'); d = float(d)
            if n != '-': o.append((t, d, mid(n)))
            t += d
        assert abs(t - beats * (b + 1)) < 1e-6, (b + 1, bar)
    return o, len(bars)
# ---------- الآلات ----------
R = np.random.default_rng(11)
lp = lambda x, f, n=1: lfilter(*butter(n, min(.97, f / (SR / 2))), x)
bp = lambda x, a, b: sosfilt(butter(2, [a / (SR / 2), min(.97, b / (SR / 2))], 'band', output='sos'), x)
nz = lambda o, v: o / (np.abs(o).max() + 1e-9) * v
def string(f, v, sec, damp, bright, pick, det, body, fade):
    n = int(SR * sec); o = np.zeros(n)
    for c in det:
        g = f * 2 ** (c / 1200); P = SR / g - .5; k = int(P); q = P - k; x = np.zeros(n); e = R.uniform(-1, 1, k); e = lp(e, bright * g + 300); x[:k] = e / np.abs(e).max(); p = max(1, int(k * pick)); x[p:k + p] -= .6 * x[:k].copy()
        a = np.zeros(k + 3); a[0] = 1; a[k:k + 3] -= damp ** (220 / g if g < 220 else 1) * np.convolve([1 - q, q], [.5, .5]); o += lfilter([1], a, x)
    t = np.arange(n) / SR; o = o + body[2] * bp(o, body[0], body[1]); return nz(o * np.clip(t / .003, 0, 1) * np.exp(-t * fade) * np.clip((sec - t) / .3, 0, 1), v)
qanun = lambda f, d, v: string(f, v, 3.0, .9972, 5.5, .16, (-1.6, 1.4), (900, 2600, .5), .6)
oud = lambda f, d, v: string(f, v, 2.4, .9945, 4.2, .27, (-3, 2.5), (140, 420, 1.1), 1.1)
guitar = lambda f, d, v: string(f, v, 2.8, .9962, 3.4, .22, (0,), (110, 260, .9), .8)
harp = lambda f, d, v: string(f, v, 3.2, .9975, 2.6, .5, (0,), (200, 700, .3), .7)
pizz = lambda f, d, v: string(f, v, 1.2, .982, 2.2, .3, (0,), (160, 500, .8), 3.2)
def bell(f, d, v, P=((1, 1, 1.3), (2.0, .22, 2.2), (3.98, .3, 3.4), (6.6, .12, 6), (10.7, .05, 11)), sec=3.4, wow=0):
    t = np.arange(int(SR * sec)) / SR; w = t + wow * np.sin(2 * np.pi * .7 * t + R.uniform(0, 6)) / 200; o = sum(a * np.sin(2 * np.pi * f * h * w) * np.exp(-t * k) for h, a, k in P if f * h < 15000); return nz(o * np.clip(t / .002, 0, 1) * np.clip((sec - t) / .4, 0, 1), v)
box = lambda f, d, v: bell(f, d, v, wow=.2)
glass = lambda f, d, v: bell(f, d, v, ((1, 1, .9), (2.32, .18, 1.6), (4.25, .1, 2.6), (6.63, .04, 4)), 4.2)
def felt(f, d, v):
    n = int(SR * 4); t = np.arange(n) / SR; o = np.zeros(n)
    for h, a in enumerate([1, .46, .2, .1, .045, .02], 1):
        for c in (-.7, .8): o += a * np.sin(2 * np.pi * f * h * (1 + .00035 * h * h) * 2 ** (c / 1200) * t + R.uniform(0, 6)) * np.exp(-t * (.75 + .42 * h * (f / 220) ** .5))
    return nz((o + lp(R.normal(0, 1, n), 900, 2) * np.exp(-t * 55) * .5) * np.clip(t / .007, 0, 1) * np.clip((4 - t) / .5, 0, 1), v)
def held(f, d, v, H, att, rel, vib, breath, cut, det=(0,)):
    s = d * .96 + rel; n = int(SR * s); t = np.arange(n) / SR; o = np.zeros(n); env = np.clip(t / att, 0, 1) ** .8 * np.clip((s - t) / rel, 0, 1); dv = vib[1] * np.clip((t - .25) / .5, 0, 1) * np.sin(2 * np.pi * (vib[0] + .3 * np.sin(t)) * t + R.uniform(0, 6))
    for c in det:
        ph = 2 * np.pi * np.cumsum(f * 2 ** ((c + dv - 18 * np.exp(-t * 22)) / 1200)) / SR; o += sum(a * np.sin(h * ph + R.uniform(0, 6) * (len(det) > 1)) for h, a in H if f * h < 11000)
    o = lp(o, cut, 2) * env * (1 + .06 * np.sin(2 * np.pi * vib[0] * t)); return nz(o + breath * bp(R.normal(0, 1, n), f * .9, f * 3.2) * env * np.abs(o).max(), v)
SAW = [(h, 1 / h) for h in range(1, 22)]
clar = lambda f, d, v: held(f, d, v, [(1, 1), (3, .42), (5, .2), (7, .1), (2, .06), (9, .04)], .045, .12, (4.6, 6), .02, 2600)
ney = lambda f, d, v: held(f, d, v, [(1, 1), (2, .34), (3, .12), (4, .05)], .13, .28, (4.9, 17), .16, 2400)
cello = lambda f, d, v: held(f, d, v, SAW, .11, .22, (5.2, 11), .012, 1500, (-2, 3))
violin = lambda f, d, v: held(f, d, v, SAW, .08, .18, (5.6, 13), .015, 3000, (-2.5, 2))
pad = lambda f, d, v, cut=1100: held(f, d, v, SAW, min(1.1, d * .4), min(1.3, d * .5), (3.1, 4), 0, cut, (-9, -3, 4, 10))
def choir(f, d, v):
    x = held(f, d, 1, SAW, .22, .4, (4.8, 15), .02, 5000, (-11, -5, 0, 6, 12)); return nz(sum(g * bp(x, a, b) for a, b, g in ((560, 800, 1), (1000, 1250, .55), (2500, 3100, .2))) + .35 * lp(x, 500), v)
horn = lambda f, d, v: held(f, d, v, [(1, 1), (2, .8), (3, .55), (4, .34), (5, .2), (6, .12), (7, .07)], .09, .2, (4.4, 6), .01, 1500, (-2, 2))
def soar(f, d, v): a = violin(f, d, 1); b = violin(f / 2, d, .6); c = choir(f, d, .55); n = max(map(len, (a, b, c))); return nz(sum(np.pad(x, (0, n - len(x))) for x in (a, b, c)), v)
def deep(f, d, v): a = horn(f, d, 1); b = cello(f, d, .8); n = max(len(a), len(b)); return nz(np.pad(a, (0, n - len(a))) + np.pad(b, (0, n - len(b))), v)
ARC = np.array([.34, .36, .42, .46, .5, .52, .56, .6, .62, .66, .7, .74, .78, .84, .9, .94, 1, 1, 1, .98, .98, .96, .9, .62])
def thump(f0, f1, sec, v, click=.2):
    t = np.arange(int(SR * sec)) / SR; return nz(np.sin(2 * np.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t * 38)) / SR) * np.exp(-t * 9 / sec * .6) + click * bp(R.normal(0, 1, len(t)), 700, 3000) * np.exp(-t * 90), v)
def burst(a, b, k, v, sec=.16): t = np.arange(int(SR * sec)) / SR; return nz(bp(R.normal(0, 1, len(t)), a, b) * np.exp(-t * k) * np.clip(t / .002, 0, 1), v)
def drip(v): t = np.arange(int(SR * .22)) / SR; return nz(np.sin(2 * np.pi * np.cumsum(900 + 1500 * np.clip(t / .05, 0, 1) ** 2) / SR) * np.exp(-t * 26), v)
# ---------- الخلط ----------
class Tape:
    def __init__(s, beats, bpm): s.beat = 60 / bpm; s.N = int(round(beats * s.beat * SR)); s.b = {k: np.zeros(s.N) for k in ('L', 'F', 'Al', 'Ar')}
    def put(s, k, x, t, g=1):
        i = int(t * s.beat * SR); s.b[k] += g * np.bincount((np.arange(len(x)) + i) % s.N, x, s.N)
    def air(s, x, t, pan=0): a = (pan + 1) * np.pi / 4; s.put('Al', x, t, np.cos(a) * 1.2); s.put('Ar', x, t, np.sin(a) * 1.2)
    def room(s, k, wet, sec, dark=3800):
        n = min(s.N, int(SR * sec)); t = np.arange(n) / SR; h = lp(R.normal(0, 1, n) * np.exp(-t * 6.2 / sec) * np.clip(t / .012, 0, 1), dark); h /= np.sqrt((h ** 2).sum()); H = np.zeros(s.N); H[:n] = h; s.b[k] = s.b[k] + wet * np.fft.irfft(np.fft.rfft(s.b[k]) * np.fft.rfft(H), s.N)
def play(T, k, seq, inst, v=.6, shift=0, oct=0, human=.012, beats=4):
    for t, d, m in seq: T.put(k, inst(hz(m + oct), d * T.beat, v + .12 * (t % beats == 0) + R.uniform(-.05, .05)), max(0, t + shift + R.uniform(-human, human)))
# ---------- المقطوعات ----------
HUM = '''A4:1 D5:1 E5:1 F#5:1|F#5:1.5 E5:.5 D5:2|B4:1 D5:1 G5:1 F#5:1|E5:3 -:1|A4:1 D5:1 E5:1 F#5:1|A5:1.5 F#5:.5 C#5:2|B4:1 D5:1 E5:1 G5:1|E5:2 C#5:2
D5:1 F#5:1 B5:2|A5:.5 G5:.5 D5:1 B4:2|A4:1 D5:1 F#5:1.5 E5:.5|E5:4|B4:1 D5:1 G5:1.5 F#5:.5|E5:1 F#5:1 C#5:2|A4:1 D5:1 E5:1 F#5:1|'''
HUM2 = '''-:2 F#4:2|D4:2 F#4:2|G4:4|-:1 E4:1 C#4:2|F#4:4|A4:2 F#4:2|G4:2 B4:2|A4:2 G4:2|F#4:2 D4:2|G4:2 D4:2|F#4:4|-:1 A4:1 G4:1 E4:1|D4:2 G4:2|E4:2 A4:2|F#4:2 D4:2|'''
HC = 'D Bm G A D F#m G A Bm G D A G A D '
def waltz(T, c, b, bass=pizz, up=harp, v=.34):
    r, u = chord(c); T.air(bass(hz(r + 12), 1, v * 1.5), b * 3); [T.air(up(hz(n), 1, v * .5), b * 3 + k, p) for k in (1, 2) for n, p in zip(u, (-.5, 0, .5))]
def rain(T, B, c):
    for b in range(B): waltz(T, c[b % 16], b, up=guitar); [T.air(burst(5000, 11000, 60, .035 + .03 * R.random(), .09), b * 3 + R.uniform(0, 3), R.uniform(-.9, .9)) for _ in range(5)]
def home(T, B, c):
    for b in range(B):
        r, u = chord(c[b % 16]); [T.air(pizz(hz(r + 12 + k), 1, .5), b * 4 + t) for t, k in ((0, 0), (2, 7))]; [T.air(guitar(hz(n), 1, .2), b * 4 + t + i * .02, .4) for t in (1, 1.5, 3) for i, n in enumerate(u)]
        [T.air(burst(6000, 12000, 45, .05 + .04 * (t % 1 == .5)), b * 4 + t, -.4) for t in np.arange(0, 4, .5)]; [T.air(burst(900, 2600, 40, .11), b * 4 + t, .2) for t in (1, 3)]
def night(T, B, c):
    for b in range(B):
        r, u = chord(c[b % 16]); [T.air(pad(hz(n), 4.6 * T.beat, .11, 800), b * 4, p) for n, p in zip(u, (-.6, 0, .6))]; T.air(felt(hz(r + 12), 4, .3), b * 4); [T.air(harp(hz(u[i % 3] + 12 * (i // 3)), 1, .11), b * 4 + .5 + i * .5, -.6 + i * .2) for i in range(6)]
        if b % 4 == 2: T.air(drip(.09), b * 4 + 3.25, .7)
def kitchen(T, B, c):
    for b in range(B):
        r, u = chord(c[b % 16]); [T.air(pizz(hz(r + 12 + k), 1, .42), b * 4 + t) for t, k in ((0, 0), (2, 0), (3, 7))]; [T.air(pad(hz(n), 4.2 * T.beat, .08, 1000), b * 4, p) for n, p in zip(u, (-.6, 0, .6))]
        [T.air(thump(150, 72, .34, .34, .15), b * 4 + t, -.1) for t in (0, 2)]; [T.air(burst(1400, 5200, 55, .15 * g), b * 4 + t, .25) for t, g in ((.5, 1), (1.5, 1), (3, 1), (3.5, .5), (2.75, .35))]
def apart(T, B, c):
    for b in range(B):
        r, u = chord(c[b % len(c)]); [T.air(pad(hz(n), 4.8 * T.beat, .1, 620), b * 4, p) for n, p in zip((u[0], u[2]), (-.7, .7))]; T.air(cello(hz(r + 12), 3.6 * T.beat, .16), b * 4)
        [T.air(burst(2300, 3600, 130, .05 if t % 2 else .075, .05), b * 4 + t, .5 if t % 2 else -.5) for t in range(4)]
def crack(T, B, c):
    for b in range(B):
        r, u = chord(c[b % 16]); s = [r + 24, r + 24, u[1], r + 24, u[2], r + 24, u[1], r + 24]; g = .55 + .45 * b / B
        [T.air(string(hz(n), .3 * g, .5, .985, 7, .12, (-4, 4), (300, 900, .5), 5), b * 4 + i * .5, (-.5, .5)[i % 2]) for i, n in enumerate(s)]; [T.air(thump(95, 46, .5, .5 * g, .04), b * 4 + t) for t in (0, .6)]
        [T.air(pad(hz(n - 12), 4.3 * T.beat, .12 * g, 700 + 60 * b), b * 4, p) for n, p in zip(u, (-.7, 0, .7))]
def tape(T, B, c):
    for b in range(B): r, u = chord(c[b % 16]); [T.air(pad(hz(n), 3.5 * T.beat, .1, 900), b * 3, p) for n, p in zip(u, (-.6, 0, .6))]; T.air(pizz(hz(r + 12), 1, .36), b * 3)
    n = T.N; h = lp(R.normal(0, 1, n), 2600) * .0035; T.b['Al'] += h; T.b['Ar'] += np.roll(h, 9000)
def ticks(T, B, c):
    for b in range(B):
        r, u = chord(c[b % 16]); s = [u[0], u[2], u[1] + 12, u[2], u[0] + 12, u[2], u[1] + 12, u[2]]; [T.air(glass(hz(n + 12), 1, .1 + .03 * (i % 4 == 0)), b * 4 + i * .5, .7 * np.sin(i * 1.7)) for i, n in enumerate(s)]
        [T.air(burst(2600, 5200, 140, .06, .05), b * 4 + t, .3) for t in range(4)]; T.air(cello(hz(r + 12), 3.7 * T.beat, .2), b * 4); [T.air(pad(hz(n), 4.3 * T.beat, .06, 900), b * 4, p) for n, p in zip(u, (-.7, 0, .7))]
def drone(T, B, c):
    for b in range(B): r, u = chord(c[b % len(c)]); [T.air(pad(hz(n), 5 * T.beat, .13, 520), b * 4, p) for n, p in zip((28 + 12, 47, u[1]), (0, -.6, .6))]; T.air(harp(hz(r + 24), 1, .16), b * 4 + 2, .4)
    [T.air(drip(.05), t, R.uniform(-.8, .8)) for t in R.uniform(0, B * 4, 5)]
def dawn(T, B, c):
    for b in range(B):
        r, u = chord(c[b % 16]); g = .7 + .3 * min(1, b / 8); [T.air(pad(hz(n), 4.6 * T.beat, .15 * g, 1500), b * 4, p) for n, p in zip(u + [u[0] + 12], (-.7, -.2, .2, .7))]; T.air(cello(hz(r + 12), 4 * T.beat, .26 * g), b * 4); [T.air(harp(hz(([r + 24] + u + [u[0] + 12, u[1] + 12])[i % 6]), 1, .2), b * 4 + i * .5, -.7 + i * .2) for i in range(8)]
        if b >= 8: [T.air(thump(120, 60, .4, .22, .05), b * 4 + t) for t in (0, 2)]
def epic(T, B, c):
    for b in range(B):
        r, u = chord(c[b]); g = ARC[b]; full = b >= 16; mid_ = b >= 8
        [T.air(pad(hz(n), 4.8 * T.beat, .16 * g, 700 + 1300 * g), b * 4, p) for n, p in zip(u + [u[0] - 12, u[2] - 12], (-.8, 0, .8, -.4, .4))]; T.air(cello(hz(r + 12), 4 * T.beat, .3 * g), b * 4); [T.air(choir(hz(n), 4.3 * T.beat, .1 * g), b * 4, p) for n, p in zip(u, (.6, -.6, 0))]
        if mid_: [T.air(oud(hz(n), .4, .2 * g), b * 4 + i * .5, (-.35, .35)[i % 2]) for i, n in enumerate([r + 24, u[0], u[1], u[0], u[2], u[0], u[1], r + 24])]
        for t, a in ((0, 1),) + (((2.5, .55), (3, .8)) if mid_ else ()) + (((1.5, .5), (2, .7), (3.5, .6), (3.75, .5)) if full else ()): T.air(thump(88, 41, 1.1, .62 * g * a, .06), b * 4 + t); T.air(thump(170, 90, .5, .2 * g * a, .25), b * 4 + t, .3)
        if b % 8 == 7: [T.air(burst(300, 2600, 9, .05 * g * (i + 1) / 8, .4), b * 4 + 2 + i * .25, -.5 + i * .14) for i in range(8)]
        if b in (8, 16): n = int(SR * 3.6); t = np.arange(n) / SR; T.air(nz(bp(R.normal(0, 1, n), 2500, 12000) * np.exp(-t * 1.5) * np.clip(t / .02, 0, 1), .13 * g), b * 4, 0)
V = {  # الاسم: [السرعة، النبضات في المقياس، ليان، فادي، التتابع، آلة ليان، آلة فادي، المرافقة، تبادل الدورين في دورة ثانية، [رنين الصوتين، رنين المرافقة، مدته]]
 'rain': [126, 3, '''A4:1 D5:1 E5:1|F#5:2 A5:1|B5:1.5 A5:.5 G5:1|E5:2 -:1|A4:1 D5:1 E5:1|F#5:1 D5:1 B4:1|E5:1.5 F#5:.5 G5:1|E5:2 C#5:1|D5:1 G5:1 B5:1|A5:1.5 G5:.5 E5:1|F#5:1 A5:1 C#6:1|B5:2 F#5:1|G5:1 F#5:1 E5:1|C#5:1 E5:1 G5:1|F#5:1.5 E5:.5 D5:1|D5:2 -:1''',
   '''F#4:2 A4:1|D4:2 F#4:1|G4:1 B4:1 D5:1|C#5:1 A4:1 G4:1|F#4:2 A4:1|D4:1 F#4:1 B4:1|G4:2 B4:1|A4:1 G4:1 E4:1|B4:2 G4:1|C#5:2 A4:1|A4:2 F#4:1|D4:1 F#4:1 B4:1|B4:1 A4:1 G4:1|E4:2 A4:1|A4:2 F#4:1|F#4:1 E4:1 A3:1''', 'D D G A D Bm Em A G A F#m Bm Em A D D', qanun, clar, rain, 1, [.3, .22, 1.8]],
 'home': [104, 4, '''D5:.5 G5:.5 A5:.5 B5:1.5 A5:1|G5:1 E5:1 B4:2|C5:.5 E5:.5 G5:1 E5:.5 D5:.5 C5:1|D5:3 -:1|D5:.5 G5:.5 A5:.5 B5:1.5 D6:1|B5:1 G5:1 E5:2|C5:.5 E5:.5 A5:1 G5:.5 F#5:.5 E5:1|F#5:1 A5:1 D5:2|E5:1.5 G5:.5 C6:1 B5:1|B5:1 A5:.5 G5:.5 D5:2|C5:1 E5:1 A5:1 C6:1|B5:.5 A5:.5 F#5:1 D5:2|G5:1 B5:1 D6:1 B5:1|A5:1 F#5:1 D5:2|E5:.5 G5:.5 C6:1 A5:.5 F#5:.5 D5:1|G5:3 -:1''',
   '''G3:1 D4:1 B3:1 D4:1|E4:1 B3:1 G3:1 B3:1|C4:1 G4:1 E4:1 G4:1|F#4:1 A4:1 D4:1 C4:1|B3:1 D4:1 G4:1 D4:1|E4:1 G4:1 B3:2|A3:1 E4:1 C4:1 E4:1|D4:1 F#4:1 A4:1 C5:1|G4:2 E4:2|D4:2 B3:2|E4:1 A4:1 C5:1 A4:1|A4:1 F#4:1 D4:2|B3:1 G4:1 D4:2|F#4:1 A4:1 D4:2|C4:1 E4:1 D4:1 C4:1|B3:1 D4:1 G3:2''', 'G Em C D G Em Am D C G Am D G D C G', clar, oud, home, 0, [.24, .18, 1.5]],
 'lamp': [72, 4, HUM + 'E5:2 -:2', HUM2 + 'C#4:2 -:2', HC + 'A', box, clar, night, 0, [.46, .4, 3]],
 'kitchen': [96, 4, '''C5:1 F5:.5 G5:.5 A5:2|A5:.5 G5:.5 F5:1 D5:2|Bb4:.5 D5:.5 G5:1 F5:.5 E5:.5 D5:1|E5:1.5 D5:.5 C5:2|C5:1 F5:.5 G5:.5 A5:1 C6:1|D6:1.5 C6:.5 Bb5:1 A5:1|G5:1 Bb5:1 A5:.5 G5:.5 F5:1|G5:3 -:1|F5:1 A5:1 D6:1.5 C6:.5|Bb5:1 A5:.5 G5:.5 F5:2|A5:1 C6:1 A5:.5 G5:.5 F5:1|E5:1 G5:1 C5:2|D5:1 F5:.5 G5:.5 Bb5:1 A5:1|G5:1 E5:1 Bb5:1 G5:1|A5:1.5 G5:.5 F5:2|F5:3 -:1''',
   '''F3:.5 A3:.5 C4:1 A3:.5 C4:.5 F4:1|D4:1 F4:.5 E4:.5 D4:1 A3:1|G3:.5 Bb3:.5 D4:1 G4:1 D4:1|C4:.5 E4:.5 G4:1 E4:1 C4:1|A3:1 C4:1 F4:.5 E4:.5 C4:1|Bb3:1 D4:1 F4:2|G3:1 D4:1 Bb3:1 G3:1|C4:.5 D4:.5 E4:1 G4:.5 E4:.5 C4:1|D4:1 A3:1 F4:1 D4:1|Bb3:1 F4:1 D4:1 Bb3:1|C4:1 F4:1 A3:2|C4:1 Bb3:.5 A3:.5 G3:2|Bb3:1 D4:1 F4:1 D4:1|E4:1 C4:1 G3:1 C4:1|F4:1 C4:1 A3:1 C4:1|F3:1 A3:.5 C4:.5 F4:2''', 'F Dm Gm C F Bb Gm C Dm Bb F C Bb C F F', violin, oud, kitchen, 0, [.28, .2, 1.7]],
 'apart': [60, 4, 'A4:1 D5:.5 E5:.5 F5:2|-:4|D5:1 Bb4:1 G4:2|-:4|F5:.5 E5:.5 D5:1 Bb4:2|-:4|G4:1 Bb4:1 D5:2|-:2 C#5:2|F5:1.5 E5:.5 D5:2|-:4|Bb4:1 G4:3|-:4',
   '-:4|A3:1 D4:.5 E4:.5 F4:2|-:4|E4:1 C#4:1 A3:2|-:4|C4:1 A3:1 F3:2|-:4|E4:2 -:2|-:4|D4:1 F4:1 Bb3:2|-:2 D4:2|C#4:1 E4:1 A3:2', 'Dm Dm Gm A Bb F Gm A Dm Bb Gm A', felt, cello, apart, 0, [.5, .4, 3.4]],
 'crack': [112, 4, '-:4|A4:1 D5:1 E5:1 F5:1|F5:4|E5:4|-:4|A4:1 D5:1 F5:1 A5:1|Bb5:3 A5:1|E5:4|D5:1 F5:1 Bb5:2|C5:1 E5:1 G5:2|A5:2 F5:2|-:4|G5:1 Bb5:1 D6:2|F5:1 Bb5:1 D6:2|C#6:4|-:4',
   'D3:2 D3:2|D3:2 F3:2|Bb2:2 D3:2|A2:2 C#3:2|D3:4|D3:2 A3:2|G3:2 Bb3:2|A3:2 E3:2|Bb3:2 F3:2|C4:2 G3:2|D4:2 A3:2|F3:1 E3:1 D3:2|G3:2 D3:2|Bb3:2 F3:2|A3:2 E3:2|A2:4', 'Dm Dm Bb A Dm Dm Gm A Bb C Dm Dm Gm Bb A A', violin, cello, crack, 0, [.36, .26, 2.4]],
 'tape': [88, 3, 'C5:1 F5:1 G5:1|A5:3|D5:1 F5:1 Bb5:1|G5:2 E5:1|C5:1 F5:1 G5:1|A5:1 F5:1 D5:1|D5:1 G5:1 Bb5:1|G5:3|D6:1.5 C6:.5 Bb5:1|C6:1 Bb5:1 G5:1|A5:1.5 G5:.5 E5:1|F5:2 D5:1|Bb4:1 D5:1 G5:1|E5:1 F5:1 G5:1|F5:3|-:3',
   'A3:1 C4:1 F4:1|A3:1 C4:1 F4:1|Bb3:1 D4:1 F4:1|C4:1 E4:1 G4:1|A3:1 C4:1 F4:1|D4:1 F4:1 A4:1|G3:1 Bb3:1 D4:1|C4:1 E4:1 Bb3:1|Bb3:1 D4:1 F4:1|C4:1 E4:1 G4:1|A3:1 C4:1 E4:1|D4:1 F4:1 A3:1|G3:1 Bb3:1 D4:1|C4:1 Bb3:1 E4:1|A3:1 C4:1 F4:1|C4:1 A3:1 F3:1', 'F F Bb C F Dm Gm C Bb C Am Dm Gm C F F', box, felt, tape, 0, [.4, .3, 2.4]],
 'glass': [96, 4, 'E5:1.5 A5:.5 B5:2|C6:1 A5:1 F5:2|G5:1.5 E5:.5 C5:2|D5:1 G5:1 B5:2|E5:1.5 A5:.5 C6:2|B5:1 A5:1 F5:2|D5:1 F5:1 A5:1 D6:1|B5:2 G#5:2|A5:1 C6:1 F5:2|B5:1 D6:1 G5:2|G5:1 B5:1 E5:2|C6:1 B5:1 A5:2|F5:1 A5:1 D6:2|C6:1 A5:1 F5:2|G#5:1 B5:1 E5:2|A5:4',
   'A3:1 -:1 E4:1 -:1|F3:1 -:1 C4:1 A3:1|C4:1 -:1 G3:1 -:1|G3:1 B3:1 D4:2|A3:1 -:1 E4:1 C4:1|F3:1 A3:1 C4:2|D4:1 -:1 A3:1 F3:1|E3:1 G#3:1 B3:2|F3:1 C4:1 A3:2|G3:1 D4:1 B3:2|E3:1 B3:1 G3:2|A3:1 E4:1 C4:2|D4:1 F4:1 A3:2|C4:1 A3:1 F3:2|E3:1 B3:1 D4:2|C4:1 B3:1 A3:2', 'Am F C G Am F Dm E F G Em Am Dm F E Am', qanun, guitar, ticks, 0, [.4, .34, 2.8]],
 'night': [56, 4, '-:2 B4:2|E5:1.5 F5:.5 E5:2|C5:1 A4:3|-:1 B4:3|C5:1 E5:1 A5:2|G5:1.5 F5:.5 E5:2|D5:1 F5:1 A4:2|B4:4|-:1 G5:1 E5:2|F5:1.5 E5:.5 D5:2|C5:2 A4:2|B4:3 -:1',
   'E3:4|-:2 G3:2|A3:2 F3:2|E3:1 F3:1 G3:2|A3:4|B3:2 G3:2|F3:2 D3:2|E3:4|C4:2 G3:2|A3:2 F3:2|F3:1 G3:1 A3:2|G3:1 F3:1 E3:2', 'Em Em F Em Am Em Dm Em C Dm F Em', ney, cello, drone, 0, [.55, .42, 3.8]],
 'epic': [84, 4, '-:4|-:4|A4:1 D5:1 E5:1 F5:1|E5:2 C5:2|D5:1.5 Bb4:.5 G4:2|A4:4|D5:2 F5:2|E5:3 -:1|A4:1 D5:1 E5:1 F5:1|F5:2 D5:2|A5:1.5 G5:.5 F5:2|G5:3 E5:1|Bb5:1.5 A5:.5 G5:2|F5:1 Bb5:1 D6:2|C#6:2 A5:2|E5:4|F5:1 Bb5:1 C6:1 D6:1|E6:2 C6:2|D6:1.5 C6:.5 A5:2|C6:1 A5:1 F5:2|D6:2 Bb5:2|F6:1.5 D6:.5 Bb5:2|E6:2 C#6:2|A5:4',
   'D3:2 A3:2|Bb2:2 F3:2|F3:2 C4:2|C3:2 G3:2|G3:2 D4:2|D4:1 C4:1 A3:2|Bb3:2 F3:2|A3:2 C#4:2|D4:3 A3:1|Bb3:2 D4:2|C4:2 A3:2|G3:2 C4:2|D4:2 Bb3:2|F4:2 D4:2|E4:2 C#4:2|A3:2 E3:2|D4:2 F4:2|E4:2 G4:2|F4:2 D4:2|A3:2 C4:2|G3:2 D4:2|D4:2 F4:2|E4:2 A3:2|C#4:2 A3:2', 'Dm Bb F C Gm Dm Bb A Dm Bb F C Gm Bb A A Bb C Dm F Gm Bb A A', soar, deep, epic, 0, [.44, .3, 3.2]],
 'last': [80, 4, HUM + 'D5:4', HUM2 + 'A3:1 D4:1 F#4:2', HC + 'D', qanun, felt, dawn, 0, [.42, .34, 3]],
}
rms = lambda x: np.sqrt((x ** 2).mean())
def render(name):
    bpm, beats, l, f, c, il, jf, air, swap, (wl, wa, sec) = V[name]; A, B = notes(l, beats); F, B2 = notes(f, beats); c = c.split(); assert B == B2 and len(c) in (B, 16), (name, B, B2, len(c)); n = B * (2 if swap else 1); T = Tape(n * beats, bpm)
    play(T, 'L', A, il, beats=beats); play(T, 'F', F, jf, shift=.02, beats=beats)
    if swap: play(T, 'F', A, jf, shift=B * beats, oct=-12, beats=beats); play(T, 'L', F, il, shift=B * beats, oct=12, v=.45, beats=beats)
    if name == 'last': play(T, 'L', A[len(A) // 2:], violin, v=.3, beats=beats)
    if name == 'epic': t = np.arange(T.N) / SR / T.beat / 4; e = np.interp(t, np.arange(24) + .5, ARC ** .8); T.b['L'] *= e; T.b['F'] *= e
    air(T, n, c); [T.room(k, wl, sec) for k in 'LF']; T.room('Al', wa, sec); T.room('Ar', wa, sec * 1.03); b = T.b; q = max(rms(b['Al']), rms(b['Ar'])); b['L'] *= .088 / rms(b['L']); b['F'] *= .086 / rms(b['F']); b['Al'] *= .07 / q; b['Ar'] *= .07 / q
    if name == 'apart': b['L'] *= .82; b['F'] *= .82
    g = max(1, *(np.abs(x).max() / .9 for x in b.values())); b = {k: x / g for k, x in b.items()}; W = lambda x: np.concatenate([x[-PAD:], x, x[:PAD]])
    for kind, (x, y), rate, js in (('duet', (b['L'], b['F']), '80k', '0'), ('air', (b['Al'], b['Ar']), '72k', '1')): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', rate, '-joint_stereo', js, f'{OUT}{name}_{kind}.mp3'], input=np.stack([W(x), W(y)], 1).ravel().astype('<f4').tobytes(), check=True)
    mix = np.stack([b['L'] * .8 + b['F'] * .5 + b['Al'], b['L'] * .5 + b['F'] * .8 + b['Ar']]); print(name, round(T.N / SR, 1), 'ث، ذروة الخليط', round(float(np.abs(mix).max()), 2), 'تخفيض', round(g, 2), flush=True); return mix
if __name__ == '__main__':
    for n in sys.argv[1:] or V: np.save(f'/tmp/mix_{n}.npy', render(n).astype('f4'))
