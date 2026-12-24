"""الدفعة ج: عشر لوحات حوار للافتتاحية والانتقالات والخاتمة، ولوحتا حبر.  python3 order_c.py OUT مجلد_INK_A REF_STREET.jpg"""
import sys, os, shutil
from PIL import Image, ImageDraw, ImageFont
OUT, INA, STREET = sys.argv[1:4]; H0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H0); ns = {}; keep = sys.argv; sys.argv = ['x', OUT, 'a', 'b', 'c']
src = open(H0 + '/ink_batch.py').read(); exec(compile(src[:src.index('TWO =')].replace('__file__', repr(H0 + '/ink_batch.py')), 'head', 'exec'), ns); sys.argv = keep; head = ns['head']
for c, hs in (('LAST', [('layan', 'laugh', 415, 440, 118, 0, 3), ('fadi', 'soft', 612, 430, 122, 1, 5)]), ('SECRET', [('layan', 'calm', 330, 800, 178, 1, 0), ('fadi', 'calm', 700, 785, 185, 0, 0)])):
    o = Image.new('RGB', (1024, 1536), (241, 233, 214))
    for h in hs: i, q = head(*h); o.paste(i, q, i)
    d = ImageDraw.Draw(o); d.rectangle((0, 1472, 1024, 1536), fill=(40, 34, 30)); d.text((512, 1504), c, font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40), fill=(255, 215, 130), anchor='mm'); o.save(f'{OUT}/{c}_HEADS.png')
for f in ('REF_TWO.jpg', 'STYLE_BLACK.jpg', 'STYLE_COLOUR.jpg'): shutil.copy(f'{INA}/{f}', OUT)
shutil.copy(STREET, OUT + '/REF_STREET.jpg')
for f in os.listdir(OUT):
    if f.endswith('_heads.png'): os.replace(f'{OUT}/{f}', f'{OUT}/{f[:-10].upper()}_HEADS.png')
TH, TB, FL = 'Both stand and are cut off by the bottom edge at the thighs.', 'Both sit at a table and are seen from the head to the waist.', 'Both sit on the floor, seen from the head to the knees.'
TWO = "exactly as in REF_TWO.jpg. Layan: teal shawl with cream embroidery and tassels, long cream dress. Fadi: navy coat, rust-red scarf, white buttoned shirt, brown trousers."
IN = "exactly as in REF_TWO.jpg, but Fadi has taken off his coat: rust-red scarf, white buttoned shirt with rolled-up sleeves, brown trousers. Layan: teal shawl, long cream dress."
MOR = "Layan as in REF_STREET.jpg: long mustard-yellow coat with small red embroidered flowers over a cream dress, and a brown leather shoulder bag. Fadi as in REF_TWO.jpg: navy coat, rust-red scarf, white shirt."
W2 = "TWO WORLDS side by side. Left half: Layan's warm orange world. Right half: Fadi's cold blue world. The colours change on a straight vertical line in the exact middle; keep a calm strip 7% wide around it. "
ONE = "ONE single house, NOT split and no line in the middle. Things from two years live in it together: warm ones (brass, orange cloth, pink flowers) and cool ones (blue enamel, grey stone, olive wood) stand mixed side by side. "
P = [
('E0', 'REF_TWO.jpg', TWO, TB, W2 + "Left: a warm kitchen at evening with a lantern and pink flowers at the top. Right: a cold blue kitchen of broken stone, a window with the moon and an olive branch at the top.",
 "each of them sits alone at a small wooden table set for two. Layan puts a clean empty plate down at the place opposite her; Fadi straightens an empty plate at the place opposite him. The two empty plates stand near the middle, at the same height, 58% of the height, one on each side of the calm strip.",
 "through the wall in the exact middle runs the first hair-thin crack, no wider than a thread, and golden light shines out of it. It falls on the two empty plates and makes both of them glow, as if they were one plate. Neither person has looked up yet."),
('EA', 'REF_TWO.jpg', TWO, TH, W2 + "Left: a warm room at dusk, almost dark. Right: a cold blue room at night, a window with the moon at the top.",
 "after a quarrel. Layan has turned her back to the middle, looks away to the left, arms crossed. On his side Fadi has come back: he stands close to the middle, one palm raised toward the light of the crack without touching it, and carries under the other arm an old round wooden wall clock, of which we see only the closed wooden BACK with a small key in it.",
 "the glowing crack throws his long shadow on her side of the floor, and the shadow of his raised hand lies exactly on her shoulder. She does not know it, but her head has already turned a little."),
('EB', 'REF_TWO.jpg', TWO, TH, "ONE single place, NOT split. A last small island of wooden floor in a wide golden-grey morning mist. The ruins of the two worlds are only pale shapes far away.",
 "they stand close together and hold each other by the hand at 57% of the height, and the first rain falls. They look at each other and remember something. A few steps behind them an old teal umbrella with one bent rib lies open on the floor.",
 "the wet floor is a mirror, and in it one does not see the ruins but another evening: the reflection of a rainy harbour street, a lit bakery window and a red and white awning. The reflection starts at their feet and fills the space between 62% and 74% of the height."),
('EC', 'REF_TWO.jpg', TWO, TH, "ONE single place. The front of one old stone house at first light, seen straight. The left stones are warm sand, the right stones are cool grey-blue. Where the crack used to be runs one thin uneven golden seam, closed and quiet, like a mended bowl. In the middle, behind the two, a dark open doorway with one step.",
 "Layan and Fadi stand in front of the doorway, side by side, turned a little toward each other. Her right hand and his left hand are still holding each other between them at 58% of the height. His free hand points shyly at the door.",
 "the first sun comes from inside the house, not from the street: warm light flows out of the doorway over the step and over their joined hands, as if the house had waited with the lamp on."),
('E19B', 'REF_TWO.jpg', IN, TH, ONE + "A narrow corridor between kitchen and room, shelves on both sides.",
 "they have almost bumped into each other in the middle of the corridor, both with full arms: Layan laughs and holds two blue cups, one of them without a handle. Fadi leans back, startled, and holds two aprons, one folded, one crumpled, on his arm. Things roll and slide on the floor.",
 "everything in this corridor exists twice and stands in pairs: two round wall clocks with plain faces and NO hands, two lamps, two brooms, two coats on two hooks, one warm and one cool each time. Only the two people exist once. The two lamps throw their two shadows, and in the middle the shadows are already one."),
('E19A', 'REF_TWO.jpg', IN, TB, ONE + "The kitchen in the evening, one hanging lamp above the table, shelves in the shadow.",
 "they sit opposite each other at the wooden table. Layan leans forward and speaks, angry and open, one hand flat on the table, the other in the middle of a gesture. Fadi sits still and listens, head bowed, both hands lying open and empty on his knees or on the table edge. Between them, at 60% of the height, a whole round sesame loaf that nobody touches and one small screwdriver that he has laid down.",
 "all his tools hang on the wall behind him in the dark, for once not one of them is in his hand. The lamp makes one circle of light; she sits fully in it, and only his open hands reach into it. The empty chair of the last year is gone."),
('E20B', 'REF_TWO.jpg', IN, TH, ONE + "His workshop, a cool quiet morning, a window with an olive branch.",
 "a huge strange machine of brass rings, wheels, wire and glass, taller than a door, half taken apart, fills the background. In front, between the two, stands its open heart. Out of it Layan lifts with two fingers one very small smooth brass box with one round window, as big as a matchbox, and holds it next to the open little pocket of her brown leather bag: it has exactly the size of the pocket. Fadi holds the heavy lid of the machine up with both arms and looks at her.",
 "in the whole giant dark machine only this tiny piece glows, warm like a coal. All wheels, wires and rings of the monster turn around the small empty place where it lay, like a city that was built around one sentence nobody said."),
('E20A', 'REF_TWO.jpg', IN, TB, ONE + "The kitchen at night, two candles, a window with stars.",
 "an old reel-to-reel tape recorder stands on the table between them at 60% of the height. The tape has run out: its loose end has left the full reel and flutters. Layan hums, eyes soft, one hand on her throat. Fadi has pulled both his hands back from the machine and holds them together at his chest: he does NOT stop the reel and does not touch it.",
 "the loose end of the brown tape stands in the candle light and points to her mouth, and where the tape ends, the thin smoke of a candle goes on in the same curve: the melody continues without the machine. The second candle flame leans toward her."),
('E21B', 'REF_STREET.jpg and REF_TWO.jpg', MOR, TH, "ONE single place. The same stone street near the harbour as in REF_STREET.jpg, a rainy early morning, the bakery just opened. A street corner behind them: the left street goes on in rain, the right street leads back home.",
 "they have reached the corner and stand close under one open teal umbrella with one bent rib. She laughs. Her hand and his hand are both on the wooden handle at 55% of the height: hers has just taken it, his is letting go. A small brass box looks out of the little pocket of her bag.",
 "until now the umbrella covered both. Now it already leans toward her, and the rain falls on his shoulder, and he smiles about it. On the street that she will walk alone the clouds open and one beam of sun lies on the wet stones."),
('E21A', 'REF_STREET.jpg and REF_TWO.jpg', MOR.replace("navy coat, rust-red scarf, white shirt", "rust-red scarf, white shirt with rolled-up sleeves, a cream kitchen towel over his shoulder, no coat"), TH, "ONE single place. The front door of the old stone house at dusk, seen from the side so that one sees outside and inside at once. LEFT: the blue rainy evening street. RIGHT: the warm kitchen with a lit stove, a table set for two, two plates, a cream cup and a blue cup with a mended handle, a comb and a key beside them.",
 "Layan stands outside on the doorstep, laughing, wet hair, one hand still raised from knocking, the closed teal umbrella and her bag in the other hand. Fadi stands inside and has just opened the heavy wooden door; he has already taken his hand off it.",
 "the door stands wide open and stays open all by itself, straight on new brass hinges. On the floor beneath its lower corner one sees a clean pale square in the old dust, where something used to stand and is no longer needed. The warm light runs out over the threshold and reaches her."),
]
STY = "exactly as REF_TWO.jpg: hand-drawn cartoon ink, dark BROWN outline of even thickness, flat colours with ONE hard-edged shadow tone, light paper grain. No skin gradients, no glossy hair, no 3D, no photographic light, no rim light."
def one(k, ref, cl, body, place, sc, dr): return f"""Inputs: {k}_HEADS.png (base) and {ref} (clothes and drawing style only: ignore scene and poses).
1. THE HEADS ARE FINAL: same faces, expressions, hair, beard, size, tilt, place and direction. No glasses. Necks join without a seam. The dark bar with {k} is only a label: remove it.
2. DO NOT ZOOM OUT. Each head with its hair stays about one quarter of the picture width. What does not fit is cut off by the edges.
3. CLOTHES: {cl}
4. TALL SLIM ADULTS, 7.5 heads high, long neck, torso, arms. {body}
5. DRAWING STYLE {STY}
6. PLACE: {place}
7. SCENE: {sc}
8. THE DRAMA: {dr}
9. Vertical 3:4, highest resolution. Hands and key objects between 8% and 67% of the height. The bottom 28% is dark and calm.
10. Exactly two people. Correct hands with five fingers. No text, letters, numbers, signature or frame. No clock with numbers or hands."""
INKR = """RULES FOR LAST AND SECRET
CODE_B = black pen-and-ink drawing. Inputs: CODE_HEADS.png (base), STYLE_BLACK.jpg (technique only), the clothes file: REF_TWO.jpg for LAST, REF_STREET.jpg for SECRET (clothes only).
CODE_C = the same drawing in coloured ink. Inputs: your own OUT/CODE_B.png (base), STYLE_COLOUR.jpg (technique only), the same clothes file (colours only). NOTHING MOVES between B and C.
- Heads final in place, size, direction and expression, drawn by the image tool in one piece with the picture. No hatching on faces. Tall slim adults, correct hands. Remove the label bar.
- Real dip-pen work: swelling lines, hatching that follows the form, solid blacks, empty warm paper, loose torn edges at the top and bottom. B only black, no grey wash.
- THE SECOND PICTURE appears only from light and dark, never outlined, readable at small size at the second look.
- One single unbroken ink line enters at the left edge at 82% of the height and leaves at the right edge at 82% of the height.
- Vertical 2:3. Everything important between 12% and 88% of the width. No text, numbers or frame."""
LAST = """SCENE: night after the rain, the front of the old stone house seen straight, dark and dense. High in the wall one large round window, its centre at 29% of the height, about 46% of the picture width, full of light. Behind it, small, Layan and Fadi sit at their table for two and laugh, seen from the chest up; two cups stand between them. Below the window, a narrow tall doorway stands wide open, and the light falls out of it straight down over the wet street toward us in one long narrow bright strip, about 11% of the width, down to 80% of the height. Near its lower end the light catches two short stone steps on the right side of the strip, one longer, one shorter, like two bright teeth. Clothes: Layan cream dress and teal shawl, Fadi white shirt and red scarf.
THE SECOND PICTURE: A KEY, standing upright: the round window is its bow, the doorway with the strip of light is its long shaft, the two bright steps are its bit. The first drawing of this game hid a keyhole; the last one hides the key. All other light is subdued, so that only the key shines.
COLOURS of LAST_C: the key in deep honey gold, the house and night in indigo, violet and blue-green, tiny gold sparks in the puddles."""
SEC = """SCENE: the same stone harbour street as in REF_STREET.jpg, one day BEFORE the first rain, dry and windy, early evening. Two strangers have just passed each other and walk on: Layan to the left, in her mustard-yellow coat, embroidery samples under her arm; Fadi to the right, in his brown jacket and cream shirt, a bag of bread in his arm. They are seen from the head to the knees, back to back, about a third of the picture width apart. Neither has noticed the other. Between them on the stones lies one sesame crumb and a tiny bird that has seen both. On both sides of the street stands one old bare tree.
THE SECOND PICTURE: TWO HANDS. High above the two, between 8% and 40% of the height, the bare branches of the left tree and of the right tree reach toward each other over the street exactly like two open hands: arm, wrist, palm and five fingers of twigs each, drawn as black branches on the bright empty sky. The two longest fingers almost touch in the exact middle. The people do not know yet; the street does.
COLOURS of SECRET_C: sky in pale gold and rose, stones grey-blue, the coat warm yellow, the branches dark brown-black, first grey clouds at the upper edge."""
bar = '=' * 60
X = f"""ORDER C - 10 STORY PAINTINGS AND 2 INK PICTURES (14 FILES)

NO SPOILERS: the owner must not learn the story and must not see these pictures before the game shows them. Never describe, summarise, translate, hint at or show any picture or any part of this text in the chat. Write only the code and DONE.

HOW TO WORK
1. Open the named input files from this folder with your real image tool as input pictures. Never work from memory.
2. One picture at a time in the order of the list. Save the DIRECT result of the image tool, full size, untouched, as CODE.png in the subfolder OUT. No cutting, pasting, masking or retouching.
3. Do all of them without waiting. If you stop because of a limit, write the last finished code; after GO look into OUT and continue with the first missing file.
4. If a head moved, became smaller or has another expression, generate the picture again.
5. If a file cannot be opened or saved, write only CANNOT OPEN or CANNOT SAVE and the code.

LIST: {', '.join(p[0] for p in P)}, LAST_B, LAST_C, SECRET_B, SECRET_C
"""
for p in P: X += f"\n\n{bar}\n{p[0]}   ->   OUT/{p[0]}.png\n{bar}\n{one(*p)}\n"
X += f"\n\n{bar}\n{INKR}\n\n{bar}\nLAST   ->   OUT/LAST_B.png, then OUT/LAST_C.png\n{bar}\n{LAST}\n\n{bar}\nSECRET   ->   OUT/SECRET_B.png, then OUT/SECRET_C.png\n{bar}\n{SEC}\n"
open(OUT + '/ORDER_C.txt', 'w').write(X); print(len(X), sorted(os.listdir(OUT)))
