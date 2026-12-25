"""الأمر الموحّد: الخشب المنحوت، وأثاث البيتين، وتصحيح المخطوطتين.  python3 order_all.py مجلد_الخشب"""
import sys, os, re
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; L = os.path.dirname(os.path.abspath(__file__)) + '/../'; F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 54)
BOX = [(50 + i % 4 * 232, 40 + i // 4 * 268, 200, 232) for i in range(8)] + [(50, 620, 400, 232), (514, 620, 400, 232), (1010, 40, 200, 432), (1270, 40, 200, 432), (1010, 560, 460, 292)]
i = Image.new('RGB', (1536, 1024), (255, 0, 255)); d = ImageDraw.Draw(i)
for k, (x, y, w, h) in enumerate(BOX): d.rectangle((x, y, x + w, y + h), outline=(255, 255, 255), width=4); d.line((x, y + h, x + w, y + h), fill=(30, 10, 10), width=10); d.text((x + w / 2, y + h / 2), str(k + 1), font=F, fill=(255, 255, 255), anchor='mm')
i.save(O + '/FURN_GRID.png')
def cut(f, m, ns):
    im = Image.open(L + f).convert('RGBA'); Q = {n: [int(float(k)) for k in q.split(',')] for n, q in re.findall(r'"?([a-zA-Z_0-9]+)"?:\s*\[([\d., ]+)\]', open(L + m).read())}; return [im.crop((Q[n][0], Q[n][1], Q[n][0] + Q[n][2], Q[n][1] + Q[n][3])) for n in ns]
C = cut('meet/art/pieces.webp', 'meet/art/pieces.mjs', [f'wall_{r}{k}' for r in 'ab' for k in (1, 2, 3, 4)]) if 'wall_a1' in open(L + 'meet/art/pieces.mjs').read() else cut('meet/art/things.webp', 'meet/art/things.mjs', [f'wall_{r}{k}' for r in 'ab' for k in (1, 2, 3, 4)])
C += cut('before/art/board.webp', 'before/art/board.mjs', [f'home_{k}' for k in range(1, 6)]); s = Image.new('RGB', (1500, 700), (196, 160, 118))
for k, c in enumerate(C): z = 260 / max(c.size); c = c.resize((round(c.width * z), round(c.height * z)), Image.LANCZOS); x, y = k % 7 * 212 + 10, 40 + k // 7 * 330; c.thumbnail((200, 280)); s.paste(c, (x, y + 260 - c.height), c)
s.save(O + '/NOW_FURNITURE.jpg', quality=92); wood = open(O + '/ORDER_WOOD.txt').read(); w = wood[wood.index('THE IDEA:'):wood.index('HOW TO WORK')]; r = wood[wood.index('RULES FOR ALL'):]; bar = '=' * 60
open(O + '/ORDER_ALL.txt', 'w').write(f"""ORDER ALL - EVERYTHING THAT IS STILL OPEN, IN ONE ORDER (7 PICTURES)

This order replaces ORDER_WOOD.txt and FIX_OLD.txt. If a file of the list already exists in OUT, skip it.

HOW TO WORK
1. Open the named files from this folder with your real image tool as input pictures. Never from memory.
2. One picture at a time in the order of the list. Save the DIRECT result, full size, untouched, as CODE.png in the subfolder OUT. No cutting, pasting or masking.
3. Do not wait between them. After a limit write the last finished code; after GO continue with the first missing file in OUT.
4. HEADER, FOOTER, EXTRA, FURN_A, FURN_B may be shown to the owner in the chat. OLD_3_2 and OLD_7_2 are SECRET: never show or describe them, write only the code and DONE.

LIST: HEADER, FOOTER, EXTRA, FURN_A, FURN_B, OLD_3_2, OLD_7_2

{bar}
PART 1: THE CARVED WOOD (always together with APPROVED_UI.png; NOW_1.jpg and NOW_2.jpg show the present state)
{bar}
The owner says: the wooden plates are nice, but they look as if someone had just taken and pasted them. He wants them elegant, polished, arranged, a work of art. You are the master carver.

{w}
{r}

{bar}
PART 2: THE FURNITURE OF THE TWO HOUSES
{bar}
NOW_FURNITURE.jpg shows the present obstacles on the game board: small boxes that repeat. The owner wants beautiful real furniture. In the game, two neighbouring obstacles will melt into ONE large piece, therefore we need small, wide and tall pieces.

RULES FOR FURN_A AND FURN_B
- Inputs: FURN_GRID.png (base, 13 white boxes), APPROVED_UI.png (wood, brass, embroidery, line), NOW_FURNITURE.jpg (viewing angle only).
- One piece in each box. It fills the box in WIDTH from edge to edge and stands with its feet exactly on the thick lower line. It may be lower than the box, never outside of it.
- Viewing angle for all: exactly from the front, slightly from above, so that one sees the front and a narrow strip of the top. No side walls, no diagonal perspective.
- Every piece is a closed, solid, clearly readable shape: on the phone a small one is only 8 mm wide. Large forms, few details, strong contrast to a floor of the same house.
- Polished, noble, loved: satin wood, brass, embroidery, painted panels. Dark brown outline of even thickness, light from the upper left.
- No loose small things that a player would want to pick up: no cups, keys, letters, books lying around, lamps that glow. No people, letters, numbers, clocks.
- Background one flat pure magenta #FF00FF. No shadow, no floor, no white boxes, no numbers. No magenta, pink or purple in the pieces.

FURN_A -> OUT/FURN_A.png     LAYAN'S WARM HOUSE: honey walnut, amber, rust red, teal, cream embroidery
1 chest of drawers with an embroidered runner | 2 domed linen chest with brass bands | 3 low bookcase with closed rows of books | 4 upholstered armchair, teal with leaves | 5 round side table with a long embroidered cloth | 6 sewing cabinet with small painted drawers | 7 large woven basket with folded cloths | 8 big terracotta pot with a low flowering bush
9 WIDE: long sideboard with four painted doors | 10 WIDE: rust-red sofa with embroidered cushions | 11 TALL: wardrobe with painted flower doors | 12 TALL: glass cabinet with plates | 13 LARGE: an oval rug seen exactly from above, rust red and cream, filling the box

FURN_B -> OUT/FURN_B.png     FADI'S COLD HOUSE: blue-grey stone, grey-blue painted olive wood, iron, copper, night blue
1 carved stone block with leaf relief | 2 small workbench with drawers | 3 low grey bookcase with closed rows of books | 4 iron stove with copper door, no fire | 5 two stacked wooden crates with rope | 6 stone trough with a small olive tree | 7 upholstered stool, night blue with silver leaves | 8 short stone column with a carved moon
9 WIDE: long workbench with a vice and closed drawers | 10 WIDE: carved stone bench with blue cushions | 11 TALL: grey-blue wardrobe with moon and star doors | 12 TALL: tool cabinet with small copper-framed doors | 13 LARGE: an oval rug seen exactly from above, night blue and silver-grey, filling the box

{bar}
PART 3: TWO CORRECTIONS IN THE MANUSCRIPTS (SECRET)
{bar}
The three input pictures lie in this other folder, in its subfolder OUT: https://drive.google.com/drive/folders/1nquWbrFmkBAHBaQqQaNVDSzY4eWu_0bt
Save the results in the OUT folder of THIS order.

OLD_3_2. Inputs: OLD_3.png (base) and OLD_2.png (the woman). Everything stays exactly as in OLD_3. Only the small potter in the upper row, working at the wheel, is wrong: the potter is the old WOMAN from OLD_2: grey hair, cream headscarf, madder red robe over a blue dress. Same size, place and pose. No writing anywhere.

OLD_7_2. Inputs: OLD_7.png (base) and OLD_2.png (the two people). Everything stays exactly where it is: page, border, bowl, golden seam, city, bridge, sea, empty field. Only the two people on the bridge are wrong. LEFT: the old woman from OLD_2 (grey hair, cream headscarf, madder red robe over a blue dress) holds a small clay bowl with both hands. RIGHT: the old man from OLD_2 (grey beard, cream turban, blue robe with golden pattern) holds a golden woven cloth over his arm. Same size and place as before, looking at each other, correct hands. No writing anywhere.
""")
