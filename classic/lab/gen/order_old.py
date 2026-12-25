"""أمر المخطوطات السبع، والخريطة التي تبدأ من البيت في أعلاها.  python3 order_old.py مجلد_الدفعة_ب OUT"""
import sys, os, json, re, shutil
from PIL import Image, ImageDraw
B, O = sys.argv[1:3]; L = os.path.dirname(os.path.abspath(__file__)) + '/../'; os.makedirs(O, exist_ok=True)
N = [n for n in reversed(json.loads(re.search(r'NODES = (\[.*?\]);', open(L + 'story/places.mjs').read()).group(1)))]; W, H = 1024, 1536
P = [[1.0391, .1465], *N, [-.0391, .9115]]; pts = []
for i in range(len(P) - 1):
    a, b, c, e = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
    for j in range(25): t = j / 24; pts.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3) * (W, H)[k] for k in (0, 1)))
im = Image.new('RGB', (W, H), (243, 226, 194)); d = ImageDraw.Draw(im)
for y0, y1, c in ((.06, .37, (228, 176, 132)), (.37, .6, (150, 128, 150)), (.6, .82, (132, 150, 178)), (.82, .97, (240, 178, 140))): d.rectangle((0, y0 * H, W, y1 * H), fill=c)
d.line(pts, fill=(25, 18, 14), width=17, joint='curve'); d.line(pts, fill=(255, 246, 226), width=6, joint='curve')
r = round(.047 * W)
for x, y in N: d.ellipse((x * W - r, y * H - r, x * W + r, y * H + r), fill=(255, 246, 226), outline=(25, 18, 14), width=6)
im.save(O + '/MAP2_GUIDE.png'); im.resize((512, 768)).save('/tmp/m2.png')
for f in ('MAP_DAY', 'MAP_NIGHT', 'ALBUM_PAGE'): shutil.copy(f'{B}/{f}.png', O)
PG = [('OLD_1', 'THE CITY', 'an old bird\'s-eye map of a small harbour city on a hill, tiny houses, towers, trees, boats. A deep crooked chasm runs from the mountain to the sea and cuts the city into two halves. Left half painted in warm ochre and red, right half in cool blue and grey. No bridge anywhere. A compass flower without letters in one corner.'),
 ('OLD_2', 'THE POTTER AND THE WEAVER', 'two people in old flowing clothes, small, in the flat manner of old miniatures, each in an open house on one side of the chasm: on the left a woman at a potter\'s wheel, on the right a man at a loom. Each one has stopped working and looks across. They are NOT the couple of the game: grey hair, headscarf, turban, other clothes.'),
 ('OLD_3', 'THE BOWL', 'one large round blue and cream bowl, drawn like a study in an old craftsman\'s book, broken into exactly two halves by one crooked line. Around it, small, the stages: clay, wheel, kiln, painted bowl, the fall. Between the halves a hand-wide empty space.'),
 ('OLD_4', 'THE SKY', 'an old star chart: a great dark blue circle with golden rings, moon phases around the edge, thin golden lines between stars. Among them two star pictures, each shaped like one half of the broken bowl, far apart at the left and right, and dotted golden paths on which they travel toward each other.'),
 ('OLD_5', 'THE WAITING CLOCK', 'an old engineer\'s drawing of a wondrous water clock: basins, pipes, wheels, floats, a small bird on top, water that drips from a left and from a right vessel into one common basin that is still almost empty. No numbers, no dial, no hands.'),
 ('OLD_6', 'THE GOLDEN PLANT', 'a page from an old herbal: one strange beautiful plant with root, stem, leaves, flower and seed, growing out of a crack in the stone. From its cut stem run drops of golden sap. At the side, small: a jar of sap, a golden thread wound on a spindle, a needle.'),
 ('OLD_7', 'THE MENDED BOWL', 'the blue and cream bowl whole again, large, the crooked line now a shining seam of gold, filled with water in which one star is reflected. Below it, small, the city from OLD_1: over the chasm hangs a bridge woven from golden thread, and the potter and the weaver stand on it, small, side by side.')]
T = """ORDER OLD - SEVEN OLD MANUSCRIPTS AND A NEW MAP (9 PICTURES, 1 TEXT)

NO SPOILERS: the player discovers these pages piece by piece. Never show or describe the manuscripts or the text in the chat. Write only the code and DONE.

HOW TO WORK
1. Open the named files from this folder with your real image tool as input pictures. Never from memory.
2. One picture at a time in the order of the list. Save the DIRECT result, full size, untouched, as CODE.png in the subfolder OUT. No cutting, pasting or masking.
3. Do not wait between them. After a limit write the last finished code; after GO continue with the first missing file in OUT.

LIST: OLD_1, OLD_2, OLD_3, OLD_4, OLD_5, OLD_6, OLD_7, MAP2_DAY, MAP2_NIGHT, OLD_TEXT.txt

============================================================
THE SEVEN MANUSCRIPTS   ->   OUT/OLD_1.png ... OUT/OLD_7.png
============================================================
Input for all: ALBUM_PAGE.png (paper and ink of the game). From OLD_2 on also your own OUT/OLD_1.png, so that all seven come from ONE old book. For OLD_7 also OUT/OLD_3.png (the same bowl) and OUT/OLD_1.png (the same city).
One leaf of a book that is many centuries old, painted by one master, in the spirit of old illuminated scientific and tale books of the East: flat painting, mineral colours (lapis blue, malachite, madder red, ochre), real gold leaf, very fine brown pen lines.
- Portrait 2:3. The parchment fills the picture to all four edges. Do NOT draw tears, holes or missing pieces: the game tears the page itself. Quiet stains, worn corners, a few fine wrinkles only.
- A narrow painted border with leaves and gold runs around the page, the same border on all seven pages, 4% to 8% from the edge.
- The picture lies between 9% and 77% of the height, large and clear, readable on a phone.
- Between 80% and 92% of the height lies one long EMPTY field of bare parchment with a fine gold frame. The game writes there. Leave it completely empty.
- No writing at all: no letters, no numbers, no imitated script, no signs that look like script.
"""
for c, n, t in PG: T += f"\n{c}   {n}\n{t}\n"
T += """
============================================================
THE NEW MAP   ->   OUT/MAP2_DAY.png, then OUT/MAP2_NIGHT.png
============================================================
The story now begins at the top of the map. The same painted map as MAP_DAY.png, but its four landscapes in reversed order from top to bottom.
MAP2_DAY. Inputs: MAP2_GUIDE.png (base: place and size of the road and of all 21 circles are FINAL, move nothing), MAP_DAY.png (style, line, colours, landscapes).
- Road: black with a cream line inside, exactly as in MAP_DAY.png. 21 round cream circles with a black rim, EMPTY, no numbers.
- Zone 1, top, 6% to 37% of the height: the old stone house with roof, flowers, windows, door and the golden crack.
- Zone 2, 37% to 60%: the dark manor with stairs, tape recorder, mirror, scales, red thread.
- Zone 3, 60% to 82%: the rainy evening street with canal, awning, umbrella, table with cups, open window.
- Zone 4, 82% to 97%: the harbour in the first light: sea, sailing ship, lighthouse, low sun on the horizon.
- The zones flow into each other like in MAP_DAY.png. The coloured bands of the guide are only a hint and disappear. Upper 6% and lowest 3% bare paper.
- Portrait 2:3, no letters, no numbers, no people.
MAP2_NIGHT. Inputs: your own OUT/MAP2_DAY.png (base, NOTHING MOVES), MAP_NIGHT.png (night colours only). The same picture at night, circles stay cream and empty.

============================================================
THE TEXT   ->   OUT/OLD_TEXT.txt   (UTF-8, Arabic)
============================================================
The seven pages tell one short old tale. You are the writer. Facts, in this order:
1 A city was split by a chasm in one night. Nobody remembered who quarrelled first.
2 A potter woman on one side, a weaver on the other. They saw each other every evening and could not hear each other.
3 She threw him a bowl over the chasm. It broke in the air into two halves; each side kept one.
4 The old people said: the two halves stand in the sky, and once in a long time they meet.
5 They built a clock that does not count hours, only waiting. It fills when both pour water at the same time.
6 In the crack itself grew a plant with golden sap. What had split the city gave the thread that mends it.
7 The bowl was mended. The seam stayed visible, and people said it was the most beautiful part.
Rules: simple noble literary Arabic, the voice of an old storyteller, no rhyme, no moral at the end, no mention of the game, its two people or its events. Each page: a title of 1 to 3 words and a text of 10 to 18 words. Correct spelling, sparing vowel signs. One line per page, exactly in this form:
1 | العنوان | النص
"""
open(O + '/ORDER_OLD.txt', 'w').write(T); print(len(T))
