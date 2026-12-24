"""الدفعة د: عناصر لعب الخاتمة، أربع صور.  python3 order_d.py OUT لقطة_الجهاز لقطة_الأزواج"""
import sys, os, re
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; L = os.path.dirname(os.path.abspath(__file__)) + '/../'; os.makedirs(O, exist_ok=True); F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)
def cut(f, m):
    im = Image.open(L + f).convert('RGBA'); return {n: im.crop((v[0], v[1], v[0] + v[2], v[1] + v[3])) for n, v in ((n, [int(float(k)) for k in q.split(',')]) for n, q in re.findall(r'"?([a-zA-Z_0-9]+)"?:\s*\[([\d., ]+)\]', open(L + m).read()))}
A = {**cut('meet/art/things.webp', 'meet/art/things.mjs'), **cut('before/art/board.webp', 'before/art/board.mjs')}
s = Image.new('RGB', (1500, 900), (228, 216, 190))
for i, n in enumerate(('mem_cup_blue', 'mem_comb', 'mem_watch', 'mem_key', 'mem_tape', 'mem_bag', 'mem_chest', 'mem_pot', 'home_1', 'home_5', 'gate_clock_a', 'gate_clock_b', 'chest_a', 'mem_camera', 'mem_tools')):
    c = A[n]; k = 240 / max(c.size); c = c.resize((round(c.width * k), round(c.height * k)), Image.LANCZOS); s.paste(c, (i % 5 * 300 + (300 - c.width) // 2, i // 5 * 300 + (300 - c.height) // 2), c)
s.save(O + '/STYLE_PIECES.jpg', quality=92)
def guide(n, names, cols, rows):
    im = Image.new('RGB', (1536, 1024) if cols > rows else (1024, 1536), (255, 0, 255)); d = ImageDraw.Draw(im); w, h = im.width / cols, im.height / rows
    for i, t in enumerate(names):
        x, y = i % cols * w, i // cols * h; q = min(w, h) * .39; d.rectangle((x + w / 2 - q, y + h / 2 - q, x + w / 2 + q, y + h / 2 + q), outline=(255, 255, 255), width=3); d.text((x + w / 2, y + h / 2), str(i + 1), font=F(60), fill=(255, 255, 255), anchor='mm')
    im.save(f'{O}/{n}_GRID.png')
guide('ITEMS', range(8), 4, 2); guide('MACHINE', range(8), 4, 2)
a, b = [Image.open(f'{L}before/art/floor_{k}.webp').convert('RGB').resize((1056, 1358), Image.LANCZOS) for k in ('home', 'cold')]; import math
m = Image.new('L', a.size, 0); d = ImageDraw.Draw(m); z = [(528 + math.sin(y / 1358 * 22.5) * 27 + math.sin(y / 1358 * 58 + 1) * 15, y) for y in range(0, 1359, 4)]; d.polygon([(0, 0), *z, (0, 1358)], fill=255); a = Image.composite(a, b, m); ImageDraw.Draw(a).line(z, fill=(233, 184, 74), width=10, joint='curve'); a.save(O + '/FLOOR_BASE.png')
for n in ('newhome', 'kitchen'): Image.open(f'{L}before/art/bg_{n}.webp').convert('RGB').save(f'{O}/BG_REF_{n}.jpg', quality=93)
Image.open(sys.argv[2]).convert('RGB').save(O + '/HOW_IT_LOOKS_1.jpg', quality=90); Image.open(sys.argv[3]).convert('RGB').save(O + '/HOW_IT_LOOKS_2.jpg', quality=90)
open(O + '/ORDER_D.txt', 'w').write("""ORDER D - THE LAST PLAY PIECES (4 PICTURES)

NO SPOILERS: the owner must not learn what these are for. Never describe or show them in the chat. Write only the code and DONE.

HOW TO WORK
1. Open the named files with your real image tool as input pictures. Never from memory.
2. One picture at a time. Save the DIRECT result, full size, untouched, as CODE.png in the subfolder OUT. No cutting, pasting or masking.
3. Do not wait between them. After a limit write the last finished code; after GO continue with the first missing file in OUT.
4. HOW_IT_LOOKS_1.jpg and HOW_IT_LOOKS_2.jpg show the present temporary drawing inside the game. They explain size and purpose only. Draw everything far more beautiful.

STYLE OF 1 AND 2: exactly STYLE_PIECES.jpg: small painted game objects, dark brown outline of even thickness, rich warm colours, fine brass, wood and enamel detail, clear silhouette. Each object is seen on a phone only 7 mm wide: large simple shapes, strong contrast, nothing thin.
BACKGROUND OF 1 AND 2: one flat pure magenta #FF00FF everywhere, also inside holes. No cast shadow, no glow, no floor, no white squares, no numbers, no text. No magenta, pink or purple in the objects.
Keep the grid of the base file: one object in the middle of each cell, filling its white square, touching no neighbour.

LIST: ITEMS, MACHINE, FLOOR, BG

============================================================
1. ITEMS   ->   OUT/ITEMS.png
Inputs: ITEMS_GRID.png (base, 4 columns x 2 rows, landscape 3:2), STYLE_PIECES.jpg (style)
1 a blue enamel cup with white leaf pattern whose handle has broken off: two small pale stubs, seen from the side
2 a cream kitchen apron with red embroidered hem and two ties, hanging straight
3 a round wooden wall clock, plain cream face, twelve small dots instead of numbers, two dark hands at about ten past four
4 a small smooth BRASS BOX, as big as a matchbox, rounded corners, one round window that glows warm like a coal
5 a domed brass lid with a small round knob, a little dented
6 a small tape reel of grey metal with brown tape, the loose end hanging out in one curl
7 a WARM square tray seen exactly from above: rounded corners, amber wood, thin brass border, empty plain middle
8 a COOL square tray seen exactly from above: same size, straight corners, pale blue enamel, thin steel border, empty plain middle

============================================================
2. MACHINE   ->   OUT/MACHINE.png
Inputs: MACHINE_GRID.png (base, 4 columns x 2 rows, landscape 3:2), STYLE_PIECES.jpg (style)
Square parts of one home-made machine of dark wood, brass and red wire, all seen exactly from above, all the same square size with slightly rounded corners, so that they can stand edge to edge like tiles.
1 part with two meshing brass gears
2 part with three upright glass tubes: red, amber, blue
3 part with a thick coil of copper wire and one brass screw in the middle
4 part with a round pressure dial without numbers, one needle
5 part with a small crank handle and a wound red cable
6 THE HEART: the same small brass box as ITEMS 4, seen from above, round glowing window in the middle, two short carrying handles left and right
7 an EMPTY wooden wall shelf box seen from above: sturdy walnut border, dark empty inside, small brass corners
8 a golden square tray seen from above: same shape as ITEMS 7, warm gold with a fine leaf border, empty plain middle

============================================================
3. FLOOR   ->   OUT/FLOOR.png
Input: FLOOR_BASE.png (base, portrait 7:9, 1056 x 1358)
Paint the same floor anew, seen exactly from above, filling the picture to all four edges. LEFT warm honey-brown wooden boards, RIGHT cool blue-grey wooden boards, border line exactly where it is in the base. The line is a mended crack: a slightly raised, uneven seam of real gold as in a mended bowl, thin fine side veins of gold running a few centimetres into the boards on both sides. Along the seam a few warm splinters are set into the cold side and a few cool ones into the warm side, as if the boards had grown together.
Calm and even in brightness, low contrast, because small figures and furniture stand on it: no objects, no shadows, no grid, no carpet, no text.

============================================================
4. BG   ->   OUT/BG.png
Inputs: BG_REF_newhome.jpg and BG_REF_kitchen.jpg (style, blur and format only)
Portrait 9:16 background behind the board, softly out of focus like the references. ONE kitchen in early evening, made of both houses: left warm sand stone, a window with the last orange light, pink flowers; right cool grey-blue stone, a window with the first star, an olive branch. High in the middle a hanging lamp whose light belongs to both sides. In the lower part a wooden table with two chairs, one warm, one cool. One quiet thin golden seam runs down the wall behind the lamp.
The middle 60% of the height is covered by the board: keep it calm there. No people, no clock with numbers, no text.
""")
print(sorted(os.listdir(O)))
