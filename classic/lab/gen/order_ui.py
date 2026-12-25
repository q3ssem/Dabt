"""أمر الواجهة النهائي من الورقة المعتمدة.  python3 order_ui.py الورقة OUT"""
import sys, os, numpy as np, cv2
from PIL import Image, ImageDraw
S = Image.open(sys.argv[1]).convert('RGB'); O = sys.argv[2]; os.makedirs(O, exist_ok=True); assert S.size == (1536, 1024), S.size; S.save(O + '/APPROVED_UI.png')
a = cv2.cvtColor(np.array(S), cv2.COLOR_RGB2BGR); m = np.zeros((1026, 1538), np.uint8); cv2.floodFill(a.copy(), m, (3, 3), 0, (9,) * 3, (9,) * 3, 4 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8)); al = cv2.erode(255 - m[1:-1, 1:-1], np.ones((3, 3), np.uint8)); R = S.convert('RGBA'); R.putalpha(Image.fromarray(al))
MG = (255, 0, 255)
def put(sh, box, cx, cy, w): c = R.crop(box); c = c.resize((round(w), round(c.height * w / c.width)), Image.LANCZOS); sh.paste(c, (round(cx - c.width / 2), round(cy - c.height / 2)), c)
def sheet(n, size, f): s = Image.new('RGB', size, MG); f(s); s.save(f'{O}/{n}_BASE.png'); return s
sheet('FRAME', (1536, 1024), lambda s: put(s, (168, 22, 934, 386), 768, 512, 1420))
sheet('CARD', (1024, 1536), lambda s: put(s, (1138, 12, 1490, 517), 512, 768, 940))
def parts(s):
    for i, b in enumerate(((62, 385, 328, 511), (344, 385, 604, 511), (612, 410, 862, 510), (867, 410, 1110, 510))): put(s, b, 384 + i % 2 * 768, 190 + i // 2 * 290, 560)
    c = R.crop((612, 410, 862, 510)); d = ImageDraw.Draw(s); d.rounded_rectangle((130, 700, 1000, 930), 60, fill=(92, 56, 34), outline=(196, 150, 60), width=14); put(s, (1335, 738, 1400, 812), 1268, 815, 170)
sheet('PARTS', (1536, 1024), parts)
def ring(s, cx, cy, r, src, q, fill):  # حلقة معتمدة وداخلها فارغ
    x, y, rr = src; b = R.crop((x - rr, y - rr, x + rr, y + rr)).resize((2 * r, 2 * r), Image.LANCZOS); s.paste(b, (cx - r, cy - r), b); ImageDraw.Draw(s).ellipse((cx - r * q, cy - r * q, cx + r * q, cy + r * q), fill=fill)
TEAL, RED, DARK, WOOD = (31, 68, 74), (122, 44, 34), (52, 40, 40), (84, 48, 32)
for k, n in enumerate(('MED_1', 'MED_2', 'MED_3')):
    def f(s):
        for i in range(8 if k < 2 else 6): c = k * 8 + i + 1; ring(s, (192 + i % 4 * 384) if k < 2 else (256 + i % 3 * 512), 256 + i // 4 * 512 if k < 2 else 256 + i // 3 * 512, 166, (163, 659, 117), .885, DARK if c == 22 else TEAL if c % 2 else RED)
    sheet(n, (1536, 1024), f)
def tools(s):
    P = [(246, 913, 92), (505, 913, 92), (762, 913, 92), (1019, 913, 92), (1273, 911, 83)]
    for i in range(12):
        x, y = 192 + i % 4 * 384, 171 + i // 4 * 341; q = P[i] if i < 5 else P[0]; b = R.crop((q[0] - q[2], q[1] - q[2], q[0] + q[2], q[1] + q[2])).resize((272, 272), Image.LANCZOS)
        if i < 5: s.paste(b, (x - 136, y - 136), b)
        else: ring(s, x, y, 136, P[0], .87, WOOD)
sheet('TOOLS', (1536, 1024), tools)
open(O + '/ORDER_UI_FINAL.txt', 'w').write("""ORDER UI - STEP 2: THE FINAL PARTS (7 PICTURES)

The owner has chosen design A, the sheet APPROVED_UI.png. Now make the real parts for the game in exactly this design.

SECRECY: the medallion sheets MED_1, MED_2, MED_3 hint at later chapters. Never show or describe them in the chat. Write only the code and DONE.

HOW TO WORK
1. Open the named files with your real image tool as input pictures, always together with APPROVED_UI.png (style, colours, line). Never from memory.
2. One picture at a time in the order of the list. Save the DIRECT result, full size, untouched, as CODE.png in the subfolder OUT. No cutting, pasting or masking.
3. The base file fixes the PLACE, SIZE and OUTLINE of every part. Do not move, turn, resize, add or leave out a part.
4. After a limit write the last finished code; after GO continue with the first missing file in OUT.

RULES FOR ALL
- Background one flat pure magenta #FF00FF. No shadow, glow or light on the background. No magenta, pink or purple inside the parts.
- Everything clean, sharp and larger in detail than the approved sheet: walnut, aged brass, teal and rust-red embroidery, dark brown outline of even thickness.
- No letters, words, numbers or people. Empty fields stay really empty and calm.
- Used on a phone: large shapes, strong contrast.

LIST: FRAME, CARD, PARTS, TOOLS, MED_1, MED_2, MED_3

============================================================
1. FRAME -> OUT/FRAME.png        Input: FRAME_BASE.png
The dialogue box alone. The same box, but the border is only TWO THIRDS as wide as in the base, brass corners accordingly smaller; the outer edge stays where it is. The border between corner and middle flower is one even repeating leaf pattern, so that it can be stretched. Middle: very dark warm brown-red, almost even, no pattern, no light spot.

============================================================
2. CARD -> OUT/CARD.png          Input: CARD_BASE.png (portrait)
The chapter card alone, exactly as in the base. The round place at the top is empty dark. The cream field is fine warm paper with a very quiet deckled edge.

============================================================
3. PARTS -> OUT/PARTS.png        Input: PARTS_BASE.png
1 name plate amber, 2 name plate teal, 3 golden button, 4 quiet grey-beige button, each empty, as in the base.
5 (lower left) a long low plate of dark walnut with a thin brass border, empty and calm: here stands light text.
6 (lower right) a small bow of red thread, two loose ends, alone, without ring.

============================================================
4. TOOLS -> OUT/TOOLS.png        Input: TOOLS_BASE.png (4 columns x 3 rows, 12 round buttons)
All walnut with brass rim and one cream symbol, same thickness and size of symbols everywhere.
Row 1: undo arrow, restart arrow, light bulb, play triangle (as in the base).
Row 2: house (as in the base), musical note, the same musical note crossed out by one thick slanted bar, crescent moon.
Row 3: sun with short rays, open book with a picture frame on the page, folded map with one winding path, arrow pointing to the RIGHT.

============================================================
5. MED_1 -> OUT/MED_1.png        Input: MED_1_BASE.png (4 x 2 medallions, chapters 1 to 8)
Each medallion: brass rim as in the base, embroidered cloth ground in the colour of the base, one small cream leaf ornament at the top and bottom as in the approved sheet, and ONE large object that fills the round:
1 wooden chest with brass bands | 2 brass door knocker with ring | 3 tape recorder with two reels and one musical note | 4 round hand mirror that throws back one beam of light
5 opened folded letter with a few large ink dots | 6 brass scales with two pans | 7 round table clock without numbers between a fork and a spoon | 8 one large open eye, shining out of the dark

============================================================
6. MED_2 -> OUT/MED_2.png        Input: MED_2_BASE.png (4 x 2 medallions, chapters 9 to 16)
Same rules.
9 spool with red thread and one knot | 10 one wooden chair | 11 a photograph torn into two halves, only sky and house on it | 12 sun rising behind a cracked stone step
13 open teal umbrella in the rain | 14 long wooden dining table with embroidered runner | 15 lit hand lantern | 16 steaming rust-red pot

============================================================
7. MED_3 -> OUT/MED_3.png        Input: MED_3_BASE.png (3 x 2 medallions)
Same rules.
17 two closed doors side by side, one warm, one cool | 18 old camera on a tripod | 19 two blue cups, one without handle
20 small brass box with a round glowing window | 21 old house door standing wide open, warm light coming out | LAST (dark grey-brown ground): only one large brass padlock with keyhole, no leaf ornament, dimmer than all others: this is the locked state.
""")
v = Image.new('RGB', (1540, 760))
for i, n in enumerate(('FRAME', 'PARTS', 'TOOLS', 'MED_1', 'MED_3', 'CARD')): t = Image.open(f'{O}/{n}_BASE.png'); t.thumbnail((505, 370)); v.paste(t, (i % 3 * 513, i // 3 * 380))
v.save('/tmp/uf.jpg', quality=88)
