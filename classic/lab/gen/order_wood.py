"""أمر اللوحات الخشبية المنحوتة: لافتة علوية معلّقة ومنضدة سفلية وزخارف.  python3 order_wood.py OUT لقطة1 لقطة2"""
import sys, os, shutil
from PIL import Image, ImageDraw
O, A, B = sys.argv[1:4]; os.makedirs(O, exist_ok=True); L = os.path.dirname(os.path.abspath(__file__)) + '/../'
W, R, DK, RD = (104, 60, 34), (206, 156, 66), (48, 24, 14), (150, 44, 34)
def base(): return Image.new('RGB', (1536, 1024), (255, 0, 255))
def rr(d, b, r, f=W, o=R, w=9): d.rounded_rectangle(b, r, fill=f, outline=o, width=w)
def hole(d, x, y, r=94): d.ellipse((x - r - 26, y - r - 26, x + r + 26, y + r + 26), fill=W, outline=R, width=9); d.ellipse((x - r, y - r, x + r, y + r), fill=DK, outline=R, width=6)
i = base(); d = ImageDraw.Draw(i); d.polygon([(560, 372), (768, 300), (976, 372)], fill=W, outline=R, width=9); rr(d, (150, 420, 1386, 560), 40); rr(d, (330, 356, 1206, 640), 70); rr(d, (366, 392, 1170, 604), 46, (74, 38, 22), R, 5); hole(d, 176, 500); hole(d, 1360, 500); i.save(O + '/HEADER_BASE.png')
i = base(); d = ImageDraw.Draw(i); rr(d, (60, 400, 1476, 720), 46); d.rectangle((60, 690, 1476, 760), fill=(70, 38, 22), outline=R, width=7); d.polygon([(560, 402), (768, 344), (976, 402)], fill=W, outline=R, width=9)
for x in (236, 590, 946, 1300): hole(d, x, 505); rr(d, (x - 138, 636, x + 138, 722), 22, (74, 38, 22), R, 5)
i.save(O + '/FOOTER_BASE.png')
i = base(); d = ImageDraw.Draw(i)
for y in range(60, 440, 76): d.ellipse((150, y, 210, y + 92), outline=R, width=16)
rr(d, (330, 130, 1476, 370), 60); rr(d, (372, 168, 1434, 332), 36, (74, 38, 22), R, 5); d.polygon([(90, 560), (430, 560), (430, 610), (150, 640), (140, 900), (90, 900)], fill=R, outline=DK, width=8); rr(d, (560, 650, 1000, 760), 40, R, DK, 8); d.ellipse((1160, 560, 1440, 840), fill=RD, outline=R, width=14); i.save(O + '/EXTRA_BASE.png')
shutil.copy('/home/claude/work/gem/uiF/APPROVED_UI.png', O)
for k, f in enumerate((A, B)): Image.open(f).convert('RGB').save(f'{O}/NOW_{k + 1}.jpg', quality=90)
open(O + '/ORDER_WOOD.txt', 'w').write("""ORDER WOOD - CARVED HEADER AND CONSOLE (3 PICTURES)

The owner says: the wooden plates are nice, but they look as if someone had just taken and pasted them. He wants them elegant, polished, arranged, a work of art. You are the master carver. NOW_1.jpg and NOW_2.jpg show the present state inside the game on his phone.

THE IDEA: no loose plates and buttons any more. At the top hangs ONE carved wooden piece on two brass chains: title in the middle, one round button socket at each end, everything grown together. At the bottom stands ONE carved console table with four round sockets, like a music stand or an old cabinet in the house of the story.

HOW TO WORK
1. Open the named files with your real image tool as input pictures, always together with APPROVED_UI.png (wood, brass, embroidery, line). Never from memory.
2. One picture at a time. Save the DIRECT result, full size, untouched, as CODE.png in the subfolder OUT. No cutting, pasting or masking.
3. You MAY show these three pictures in the chat. They contain nothing secret.

RULES FOR ALL
- The base file fixes PLACE and SIZE of every round socket and of every empty field: the game puts buttons and text exactly there. The outer silhouette between them is YOURS: curves, carving, crown, feet. It may grow up to 40 pixels beyond the base, never smaller.
- Sockets: round, flat, dark walnut, empty, brass rim. No symbols.
- Empty fields: dark calm walnut, even, nothing in them. Light text stands there.
- One material world: dark polished walnut with soft satin sheen, aged brass inlay, carved pomegranate leaves, narrow strips of teal and rust-red embroidery behind openwork carving. Left and right symmetrical. Noble and calm: few large forms, deep relief, no crowd of small ornaments.
- Dark brown outline of even thickness. Clear at 390 pixels screen width.
- Background one flat pure magenta #FF00FF, also in all openings. No shadow or glow on the background. No magenta, pink or purple in the parts.
- No letters, numbers, people, clocks.

============================================================
1. HEADER -> OUT/HEADER.png        Input: HEADER_BASE.png
The hanging piece. The middle cartouche flows in two swinging carved arms into the round sockets at the left and right. On top a low crown: a half-open pomegranate between two leaves, with one fine golden crack inlay. Two small brass eyelets on the upper edge at x = 420 and x = 1116 for the chains. Lower edge gently curved.

============================================================
2. FOOTER -> OUT/FOOTER.png        Input: FOOTER_BASE.png
The console. Four round sockets in one row, below each its own small empty name field. A profiled table edge, a low carved crown in the middle above (same pomegranate, smaller), openwork carving between the sockets with embroidery behind it, two turned corner columns. The lowest 60 pixels are a plain, straight, dark plinth over the whole width that stands on the floor.

============================================================
3. EXTRA -> OUT/EXTRA.png          Input: EXTRA_BASE.png
Five single parts, exactly in their places:
1 upper left: a vertical brass chain of round links, can be repeated upward
2 upper right: a long message plaque, same family as the header, empty field, small leaf ends
3 lower left: a carved brass corner fitting for the upper left corner of a game board (thin, elegant, leaf tendril on both arms)
4 lower middle: a horizontal brass ornament, symmetrical, a small pomegranate between two leaf tendrils
5 lower right: a round seal of rust-red wax with a pomegranate relief, for the victory window
""")
