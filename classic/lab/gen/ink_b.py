"""الدفعة ب: الخريطة والغلاف والأيقونة وصفحة الألبوم.  python3 ink_b.py OUT مجلد_INK_A
يكتب أيضًا map_nodes.json وalbum_slots.json: مواضع التشابترات والإطارات بالنسبة"""
import sys, os, json, shutil, numpy as np
from PIL import Image, ImageDraw
OUT, INA = sys.argv[1:3]; ARG = sys.argv; H0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H0)
src = open(H0 + '/ink_batch.py').read(); ns = {}; sys.argv = ['x', OUT, 'a', 'b', 'c']; exec(compile(src[:src.index('TWO =')].replace("__file__", repr(H0 + '/ink_batch.py')), 'head', 'exec'), ns); head = ns['head']; PAPER = (241, 233, 214); INK = (24, 20, 18)
# الخريطة: 21 موضعًا على طريق واحد من الأسفل إلى الأعلى
X = [270, 512, 754]; N = []
for r in range(7):
    y = 1390 - r * 178; xs = X if r % 2 == 0 else X[::-1]
    for i, x in enumerate(xs): N.append((x + [0, 10, -8, 6][(r + i) % 4], y - [0, 26, 4][i]))
S = 2; o = Image.new('RGB', (1024 * S, 1536 * S), PAPER); d = ImageDraw.Draw(o); P = [(-40, 1400)] + N + [(1064, 225)]; C = []
for i in range(len(P) - 1):
    a, b, c, e = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
    for t in np.linspace(0, 1, 40): C.append(tuple(S * .5 * ((2 * b[k]) + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (-a[k] + 3 * b[k] - 3 * c[k] + e[k]) * t ** 3) for k in (0, 1)))
d.line(C, fill=INK, width=7 * S, joint='curve')
for x, y in N: d.ellipse([(x - 54) * S, (y - 54) * S, (x + 54) * S, (y + 54) * S], fill=(255, 250, 236), outline=INK, width=5 * S)
o.resize((1024, 1536), Image.LANCZOS).save(OUT + '/MAP_BASE.png'); json.dump([[round(x / 1024, 4), round(y / 1536, 4)] for x, y in N], open(OUT + '/../map_nodes.json', 'w'))
# الألبوم: ستة إطارات 2:3
o = Image.new('RGB', (1024, 1536), PAPER); d = ImageDraw.Draw(o); W, H = 248, 372; Q = [(cx - W // 2, y) for y in (190, 604, 1018) for cx in (346, 678)]
for x, y in Q: d.rectangle([x, y, x + W, y + H], fill=(214, 204, 182), outline=INK, width=4)
o.save(OUT + '/ALBUM_BASE.png'); json.dump([[x / 1024, y / 1536, W / 1024, H / 1536] for x, y in Q], open(OUT + '/../album_slots.json', 'w'))
def heads(size, hs, f):
    o = Image.new('RGB', size, PAPER)
    for h in hs: i, q = head(*h); o.paste(i, q, i)
    o.save(OUT + '/' + f)
heads((1536, 1024), [('layan', 'soft', 520, 372, 232, 0, 3), ('fadi', 'soft', 1016, 360, 242, 1, 5)], 'MAIN_COVER_HEADS.png')
heads((1024, 1024), [('layan', 'soft', 268, 545, 372, 0, 2), ('fadi', 'soft', 762, 528, 388, 1, 3)], 'MAIN_ICON_HEADS.png')
for f in ('STYLE_COLOUR.jpg', 'REF_TWO.jpg'): shutil.copy(f'{INA}/{f}', OUT)
CL = 'Layan: teal shawl with cream embroidery and tassels over a long cream dress. Fadi: navy coat, rust-red scarf, white shirt, brown trousers.'
ST = 'Hand-drawn COLOURED INK exactly in the technique of STYLE_COLOUR.jpg: dip-pen lines and hatching in black ink, transparent colour washes over them, warm paper shining through, small pools and dry brush. Take only the technique, not the scene. Not digital, not airbrush, not glossy, not 3D.'
HD = 'THE HEADS in the HEADS file are final in place, size, tilt, direction, features and expression; they are in ink, give them colour. Let the image tool draw the whole picture in one piece. Faces young and clean, no hatching on skin. Tall slim adults, correct hands with five fingers.'
T = f"""ORDER INK B - 6 PICTURES: MAP, MAIN COVER, ICON, ALBUM PAGE

These pictures contain no story secrets. You may show them in the chat after saving. Still do not explain the story.

HOW TO WORK
1. Open the named input files from this folder with your real image tool as input pictures.
2. One picture at a time, in this order. Save the DIRECT result of the image tool, full size, untouched, as CODE.png in the subfolder OUT. No cutting, pasting, masking or retouching.
3. Do all six without waiting. After each one write only the code and DONE. If you stop because of a limit, continue after GO with the first missing file in OUT.
4. No text, letters, numbers, signature, logo or frame in any picture.

------------------------------------------------------------
1. MAP_DAY   ->   OUT/MAP_DAY.png      vertical 2:3
Inputs: MAP_BASE.png (base), STYLE_COLOUR.jpg (technique only)
------------------------------------------------------------
The chapter map of a story game. One single ink road climbs from the lower left edge to the upper right edge through four landscapes and passes 21 empty round places.
a. THE ROAD AND THE 21 CIRCLES of MAP_BASE.png are final. Every circle stays exactly at its place, with its size, round, empty, bare light paper inside with a dark ink rim: the game writes into them later. Nothing covers a circle. Draw the road as a slightly swelling ink line that becomes a path, a thread, stairs or a roof edge on its way, always continuous.
b. Small scenery is drawn AROUND the circles and the road, never over them, from the bottom to the top:
 - Circles 1 to 6 (the two lowest rows): the front of one old stone house split by a jagged glowing crack. The left half is warm: sunset orange, pink flowers, a brass lantern. The right half is cold: night blue, broken stone, an olive branch.
 - Circles 7 to 12 (rows 3 and 4): the inside of the same house as a dark labyrinth: stairs, arches, a tape reel, an oval mirror, a balance scale, a loop of red thread, a door that stands open.
 - Circles 13 to 18 (rows 5 and 6): earlier days: a rainy harbour street with a bakery awning and a teal umbrella, then a small warm home with a wooden table, two cups and an open window.
 - Circles 19 to 21 (the top row): a calm morning over the harbour: a wide gold and rose sky, sea, two chimneys whose smoke joins into one line, the sun rising at the end of the road.
c. The four landscapes flow into each other without borders. Quiet: the 21 circles and the road are the clearest things in the picture. No people, no animals.
d. The top 9% and the bottom 6% are nearly empty. Nothing important within 8% of the left and right side.
e. {ST}

------------------------------------------------------------
2. MAP_NIGHT   ->   OUT/MAP_NIGHT.png
Input: your own OUT/MAP_DAY.png (base)
------------------------------------------------------------
The night version of exactly the same picture. Nothing moves: road, circles and scenery stay at the same pixels. Deep indigo and violet washes, windows and lanterns glow warm gold, stars above the harbour, the sun becomes a large pale moon. The circles stay bare light paper and clearly readable. Same technique.

------------------------------------------------------------
3. MAIN_COVER_DAY   ->   OUT/MAIN_COVER_DAY.png      horizontal 3:2
Inputs: MAIN_COVER_HEADS.png (base), REF_TWO.jpg (clothes, hair and colours), STYLE_COLOUR.jpg (technique only)
------------------------------------------------------------
The cover of the whole game: a dinner date for two people who live in two different worlds.
a. {HD}
b. {CL}
c. SCENE: Layan and Fadi sit opposite each other at ONE small round table that stands exactly in the middle, seen from the head to the waist. A jagged crack of light runs from the top of the picture down through the wall between them and through the table top. Left of it everything is her warm world: orange evening, arched window, pink flowers, a brass lantern. Right of it everything is his cold world: blue night, broken stone, an olive branch, a moon. Two halves of one plate and two cups, a cream one and a blue one, stand close to the crack. Each of them has laid one open hand on the table, palm up, toward the other; their fingertips stop just before the crack.
d. THE SECOND PICTURE: one single candle stands in the middle of the table exactly on the crack, and the bright crack above it, narrow at the wick, wide in the middle, pointed at the top, is its huge flame. At first one sees a broken wall; then one sees a candle flame between two people. Do not outline it.
e. Everything important is between 6% and 74% of the height and at least 6% away from the sides. The bottom quarter is calm and dark: the title stands there later.
f. Mood: longing, warmth, mystery. Rich and bright. {ST}

------------------------------------------------------------
4. MAIN_COVER_NIGHT   ->   OUT/MAIN_COVER_NIGHT.png
Input: your own OUT/MAIN_COVER_DAY.png (base)
------------------------------------------------------------
The night version of exactly the same picture. Nothing moves. Both worlds are darker, stars in her window too, only the candle flame of light in the middle shines on both faces and hands. Faces clearly readable. Same technique.

------------------------------------------------------------
5. MAIN_ICON   ->   OUT/MAIN_ICON.png      square 1:1
Inputs: MAIN_ICON_HEADS.png (base), REF_TWO.jpg (clothes and colours), STYLE_COLOUR.jpg (technique only)
------------------------------------------------------------
The app icon: the two faces close to each other, between them the bright flame-shaped crack.
a. {HD}
b. {CL} Only necks and shoulders are visible.
c. Left background plain warm orange, right background plain deep blue. In the middle one simple tall flame of light, from the bottom to the top, golden white.
d. Very few and bold shapes, readable at 60 pixels, thicker outlines than usual. The picture fills the square to the edges with square corners, no paper border.
e. {ST}

------------------------------------------------------------
6. ALBUM_PAGE   ->   OUT/ALBUM_PAGE.png      vertical 2:3
Inputs: ALBUM_BASE.png (base), STYLE_COLOUR.jpg (technique only)
------------------------------------------------------------
One page of an old photo album; the game puts its pictures into it later.
a. THE SIX GREY RECTANGLES of ALBUM_BASE.png are final in place and size. They stay completely empty: one even, slightly darker paper tone, each held by four small dark paper photo corners at its corners. Nothing lies on them.
b. The page is warm old paper with worn edges, a stitched dark red binding thread along the right side, a few faint ink stains. Between and around the frames only a few small quiet ink drawings: a pressed flower, a sewing needle with red thread, a small old key, a bread crumb with sesame, an olive leaf. The top 11% is empty for a title.
c. Low contrast: the pictures that come later must be the strongest thing on the page.
d. {ST}

CHECK BEFORE SAVING: circles, frames and heads at their places, no text, technique as in STYLE_COLOUR.jpg.
"""
open(OUT + '/ORDER_INK_B.txt', 'w').write(T); print(len(T), sorted(os.listdir(OUT)))
