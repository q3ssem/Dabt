"""الدفعة أ: إحدى عشرة لوحة حبر، سوداء ثم ملوّنة، والرأسان المعتمدان بالحبر في موضعهما.
python3 ink_batch.py OUT INK_SAMPLE.png INK_COLOUR.png مجلد_فيه_REF_TWO_وREF_CLOTHES"""
import sys, os, shutil, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
OUT, SB, SC, REF = sys.argv[1:5]; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guide import CUT, A
W, H = 1024, 1536; PAPER = np.array([241, 233, 214], np.float32); INK = np.array([24, 20, 18], np.float32)
def head(who, mood, cx, cy, h, flip, rot):
    """مركز الرأس وارتفاعه من الشعر إلى الذقن، والدوران عكس الساعة"""
    t = np.asarray(Image.open(A + f'{who}_{mood}.webp').convert('RGBA')).astype(np.float32); a = t[..., 3] / 255 * CUT[who]; ys, xs = np.where(a > .3); chin = {'layan': 462, 'fadi': 440}[who]; s = 4 * h / (chin - ys.min()); mid = (ys.min() + chin) / 2
    y0, x0, x1, y1 = ys.min() - 4, xs.min() - 4, xs.max() + 4, ys.max() + 4; t = cv2.resize(t[y0:y1, x0:x1, :3], None, fx=s, fy=s, interpolation=cv2.INTER_CUBIC); a = cv2.resize(a[y0:y1, x0:x1], (t.shape[1], t.shape[0])); my = (mid - y0) * s
    if flip: t, a = t[:, ::-1].copy(), a[:, ::-1].copy()
    k = h / 200; g = cv2.GaussianBlur(t, (0, 0), 1.5).mean(2); hh, ww = g.shape; yy, xx = np.mgrid[:hh, :ww]; line = 1 / (1 + np.exp((g - 74) / 5)); p1, p2 = 15 * max(1, k * .8), 11 * max(1, k * .8)
    hat = lambda p, q, w: 1 / (1 + np.exp((np.abs(((xx * q + yy) / p) % 1 - .5) - w) * p * .9)); skin = (t[..., 0] > 190) & (g > 135); mid_ = cv2.GaussianBlur(((g < 135) & ~skin).astype(np.float32), (0, 0), 2); dark = cv2.GaussianBlur((g < 92).astype(np.float32), (0, 0), 2)
    ink = np.maximum(line, np.maximum(mid_ * hat(p1, .75, .2), dark * hat(p2, -.6, .27))); o = PAPER * (1 - ink[..., None]) + INK * ink[..., None]; R = int(max(hh, ww) * 1.5) // 2 * 2; big = np.zeros((R, R, 4), np.float32); big[..., :3] = PAPER; oy, ox = int(R / 2 - my), (R - ww) // 2
    big[oy:oy + hh, ox:ox + ww] = np.dstack([o, a * 255]); im = Image.fromarray(big.clip(0, 255).astype(np.uint8), 'RGBA').convert('RGBa').resize((R // 4, R // 4), Image.LANCZOS).rotate(rot, Image.BICUBIC).convert('RGBA'); return im, (round(cx - R / 8), round(cy - R / 8))
TWO = 'Layan: teal shawl with cream embroidery and tassels over a long cream dress. Fadi: navy coat, rust-red scarf, white shirt, brown trousers.'
YF = ' Fadi: brown jacket, open, cream buttoned shirt, dark brown trousers. No scarf, no glasses.'
C2, C3, C4 = 'Layan: long sage-green dress with a round collar, sleeves rolled up, cream apron.' + YF, 'Layan: long plum-coloured knitted cardigan, open, over a pale cream long dress.' + YF, 'Layan: long brick-red dress with long sleeves and a cream embroidered yoke at the neck.' + YF
L, F = 'layan', 'fadi'
# الرمز: مرجع الملابس، الرأسان، الملابس، المشهد، الصورة المخبّاة، الألوان
P = [
('P2', 'REF_CLOTHES_2', [(L, 'laugh', 370, 850, 195, 0, 4), (F, 'soft', 665, 835, 203, 1, 5)], C2,
 "The first evening in an empty old house. They sit on the bare floor UNDER their big wooden dining table, like two children in a hut, knees drawn up, shoulders close, and share one candle that stands between them. He holds a dark cup, she holds a light cup, the cups touch. Around them in the dark: moving crates, straw, a crooked old door held open by a small wooden chest with a rounded lid.",
 "a LITTLE HOUSE. The only bright area is the space under the table: the two table legs are its walls, the tilted table top and a leaning plank above it make a pointed roof, a thin line of candle smoke rises like chimney smoke. At first one sees a couple under a table; then one sees a small glowing house with two people inside. Do not draw an outline around it, it appears only from light and dark.",
 "candle gold and honey yellow inside the little house, deep indigo and dusty violet in the empty room around it."),
('P3', 'REF_CLOTHES_3', [(L, 'soft', 340, 985, 190, 0, 6), (F, 'soft', 690, 975, 198, 1, 12)], C3,
 "Night in the kitchen. They sit at a small table with an old reel-to-reel tape recorder between them and one oil lamp beside it. She hums with a tiny smile, one hand near her throat. He leans in and listens, one fingertip on the turning reel. The brown tape has jumped off the reel and rises in long thin free loops high above their heads into the dark upper half of the picture.",
 "a MOTHER'S FACE. The loops of the loose tape in the upper half (between 8% and 48% of the height, about 50% of the width) draw, with one single flowing line, the calm profile of an older woman with a headscarf and closed eyes who sings softly. It is only a line of tape, no shading, not a ghost, not a third body. At first one sees tangled tape; then one sees her.",
 "lamp amber on the two people and the table; the tape shines in copper brown and gold; the night around it in plum and deep blue."),
('P4', 'REF_CLOTHES_4', [(L, 'sad', 330, 960, 215, 0, -10), (F, 'tired', 760, 640, 118, 0, -8)], C4,
 "Dinner has gone cold. She sits large in front on the left at the kitchen table, chin on her hand, looking across a full plate that nobody touched and an empty chair. Far behind on the right, small, he stands in the bright doorway of his workshop, turned away to the right, bent over a strange half-built machine of wheels and glass, a tool in his hand. A long dark floor lies between them. From the pot and the plate on the table steam rises in the middle of the picture.",
 "THE DANCE. The white steam in the middle (between 15% and 58% of the height) has, only by its soft edges, the shape of a man and a woman dancing close together, the way these two used to laugh. Pale empty paper against the dark wall, no faces, no lines inside. At first one sees steam; then one sees the dance.",
 "cold blue-grey kitchen, hard pale blue light in the workshop door; only the steam and the candle on the table keep a little rose and gold; her dress is the strongest red in the picture."),
('P5', 'REF_TWO', [(L, 'sad', 322, 600, 165, 1, 10), (F, 'sad', 704, 592, 172, 0, -10)], TWO,
 "The front of an old stone house at night in heavy rain, seen straight from the front, filling the picture. It has exactly two large arched windows side by side, both with light inside, and between them one thick wall. In the left window stands Layan, seen from the waist up, washing a cup, turned to the left. In the right window stands Fadi, seen from the waist up, a small screwdriver in his fingers, turned to the right. They are back to back with the wall between them. Below the wall a closed low wide door with a rounded top and two worn steps.",
 "A CRYING FACE. The house itself looks at us: the two lit windows are its eyes, with drooping shutters and roof tiles as sad eyebrows, the thick wall with a small rain pipe is its nose, the low wide door is its closed mouth. From the lower edge of each window one long wet stain runs down the wall like a tear. At first one sees a house with two lonely people; then the house is crying.",
 "warm dull yellow only in the two windows; walls in slate blue, grey green and violet; the two tears a little lighter blue."),
('P6', 'REF_TWO', [(L, 'shock', 315, 660, 190, 0, 3), (F, 'shock', 712, 648, 198, 1, 4)], TWO,
 "The house breaks apart in one second. They stand on both sides of a crack in the wooden floor and lean far toward each other. In the exact middle, at 53% of the height, their hands have caught each other and hold tight, fingers around fingers. Around them broken floor boards, door panels and window frames fly in a big ring. A red thread unrolls in the air.",
 "A CAMERA SHUTTER. The flying boards are arranged like the six curved blades of a camera diaphragm that is just closing: they overlap in a spiral around one bright six-sided opening of empty paper, about 60% of the picture width, and the two people with their joined hands are inside this opening. At first one sees a catastrophe; then one sees the lens that keeps this moment.",
 "white-gold light in the opening, orange shadow on her side and cold blue shadow on his side, dark brown and black boards; the thread is pure red."),
('A02', 'REF_TWO', [(L, 'sad', 300, 430, 190, 0, -14), (F, 'sad', 724, 1106, 197, 0, 166)], TWO,
 "Composed like a playing card, the line of still water at 50% of the height is the middle. UPPER half: Layan kneels on the left, turned to the middle, at a plain round-topped stone without any writing and lays one flower before it. LOWER half, the same turned by 180 degrees like the other half of a playing card: Fadi kneels upside down on the right at another plain round-topped stone and lays down a folded apron. Both stones are in the middle of the picture. His head in the HEADS picture is already upside down, keep it so. Each of them mourns for the other. Quiet, tender, dignified; grass, a few flowers, an olive tree in the upper half, bare stones in the lower half.",
 "ONE LOCKET. The upper stone and the lower stone touch at the water line with their flat bottoms and together make one large bright oval, like an open old locket with a small hinge at the side, and a thin chain of grass and ripples runs up and down from it. The heads of the two are the two portraits at its edge. At first one sees two graves; then one sees a locket with two people in it.",
 "upper half in warm evening peach, olive green and gold; lower half in cold blue, grey and violet; the flower and the oval stay the lightest."),
('A04', 'REF_TWO', [(L, 'sad', 262, 690, 330, 0, 0), (F, 'sad', 764, 672, 344, 1, 0)], TWO,
 "A big close picture. Their two large faces look at each other from the left and from the right edge, seen down to the shoulders, very near and still apart. The hair may be cut off by the side edges. Behind her head the dark pattern of an old wallpaper, behind his head dark broken stone. At the lower left her fingers hold one torn half of an old photograph, at the lower right his fingers hold the other half; the photograph shows nothing but blank paper.",
 "A VASE. The empty bright paper between the two faces is a tall flower vase: their foreheads, noses, lips and chins are its curved left and right side, their necks its slim foot, their collars its base at 78% of the height. Only at the top, above their foreheads, a few flowers with thin stems stand in it. No outline around the vase, no line crosses the bright area. At first one sees two people; then one sees one vase that needs both of them to exist.",
 "her side in warm orange and terracotta, his side in cold blue; the vase stays bare cream paper; the flowers are pink."),
('A06', 'REF_TWO', [(L, 'angry', 372, 700, 215, 1, 0), (F, 'sad', 660, 692, 223, 0, -12)], TWO,
 "They stand BACK TO BACK, seen from the head to the thighs, almost touching and turned away from each other. She looks to the left, arms crossed hard over an old closed notebook. He looks down to the right, empty hands hanging open. Behind them is one huge perfectly round window, about 78% of the picture width, its centre at 38% of the height, bright empty sky in it. Around its stone frame sit twelve small plain studs without any numbers.",
 "THE CLOCK. Outside, in front of the bright sky, two dark branches start at the exact centre of the round window: a long thin olive branch points up to the right, to the second stud after the top; a short thick branch points straight to the right, to the third stud. Together with the twelve studs the window is a giant clock that stands at ten past three. No numbers, no real clock hands. At first one sees a window with branches; then one sees the time.",
 "the left half of the window glows in evening orange, the right half in night blue, with a soft border in the middle; the people in their own colours, the frame dark brown."),
('A08', 'REF_TWO', [(L, 'soft', 300, 985, 200, 0, 4), (F, 'sad', 726, 975, 207, 1, 6)], TWO,
 "Deep darkness. One thin old wall stands between them in the exact middle, seen from its end, only 4% wide; its upper end is at 52% of the height. She stands on the left, he on the right, close to it, and each of them has raised one arm and one open hand with spread fingers over the upper end of the wall; the two hands, at 47% of the height, cross at the thumbs, wrist to wrist, and do not hold each other. A small oil lamp stands low in front of the wall and lights everything from below.",
 "THE BIRD. The lamp throws the shadow of the two crossed hands on the large bright wall behind and above them: a great flying bird with two spread wings, the fingers are its feathers, about 65% of the picture width, between 9% and 40% of the height. One wing is her hand, one wing is his hand. At first one sees two hands in the dark; then one sees that together they can fly.",
 "lamp gold on the wall around the bird, fading into deep blue and black-violet; warm skin on the hands; the bird in dark blue ink."),
('A10', 'REF_TWO', [(L, 'shock', 285, 850, 180, 0, 2), (F, 'soft', 742, 842, 187, 1, 8)], TWO,
 "A small old wooden chest with brass bands and a rounded bottom stands in the middle on the floor, about 60% of the picture width, between 66% and 78% of the height. They sit on the floor behind it, one at each end, and lay their hands on it. An old wooden door leans crooked over the chest, its lower corner stands on the lid, exactly on a small crescent-shaped scratch. A white cloth hangs from the door to the right. The floor boards around the chest are drawn in long wavy lines with old dust.",
 "THE SAILING BOAT. The chest is the hull, the leaning door is the mast with the big sail together with the hanging cloth, the wavy floor boards are the sea, the round lamp behind is the moon over the water. They sit in it like two sailors. At first one sees a room with an old chest; then one sees the boat that carries them. Do not draw a real boat or real water.",
 "warm brown wood and gold on the left, sea blue and silver on the right; the sail is pale cream, the moon light yellow."),
('A12', 'REF_TWO', [(L, 'soft', 395, 600, 195, 0, 5), (F, 'soft', 638, 580, 203, 1, 6)], TWO,
 "The great moment. They stand face to face in the middle on the last whole piece of floor, seen from the head to the knees, and hold each other firmly by both hands at 56% of the height, foreheads almost together. Both worlds fall down behind them: on the left warm walls, tiles, flowers and an arch, on the right cold stones, glass and an olive tree. Far below a small old chest falls into the depth with an open lid, and white letters without writing fly out of it.",
 "TWO WINGS. Everything that breaks and flies up behind them, the stones, tiles, boards, branches and letters, is arranged like the feathers of two huge open wings that grow from their shoulders to the upper corners of the picture: the left wing from her world, the right wing from his world. At first one sees two worlds falling; then one sees that both of them are rising.",
 "the left wing in orange, rose and gold, the right wing in blue, teal and silver; where they meet in the middle the light is warm white; the whole picture is the brightest and richest of all."),
]
F_ = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40); NAMES = {}
for c, ref, hs, *_ in P:
    o = Image.new('RGB', (W, H), tuple(int(v) for v in PAPER))
    for h in hs: i, q = head(*h); o.paste(i, q, i)
    d = ImageDraw.Draw(o); d.rectangle((0, H - 64, W, H), fill=(40, 34, 30)); d.text((W // 2, H - 32), c, font=F_, fill=(255, 215, 130), anchor='mm'); o.save(f'{OUT}/{c}_HEADS.png')
Image.open(SB).convert('RGB').save(OUT + '/STYLE_BLACK.jpg', quality=94); Image.open(SC).convert('RGB').save(OUT + '/STYLE_COLOUR.jpg', quality=94)
for r in ('REF_TWO', 'REF_CLOTHES_2', 'REF_CLOTHES_3', 'REF_CLOTHES_4'): shutil.copy(f'{REF}/{r}.jpg', OUT)
bar = '=' * 60
X = f"""ORDER INK A - {len(P)} INK PICTURES, EACH IN BLACK AND IN COLOUR ({len(P) * 2} FILES)

NO SPOILERS: the owner must not learn the story and must not see these pictures before the game shows them. Never describe, summarise, translate, hint at or show any picture or any part of this text in the chat. Write only the code and DONE, for example: P2_B DONE.

HOW TO WORK
1. All input files are in the same folder as this text. Open them with your real image tool as input pictures. Never work from memory.
2. For each code make two pictures, one after the other:
   CODE_B.png = the black ink drawing. Inputs: CODE_HEADS.png (base), STYLE_BLACK.jpg (technique only), and the clothes file named in the order.
   CODE_C.png = the same drawing in coloured ink. Inputs: your own OUT/CODE_B.png (base), STYLE_COLOUR.jpg (colour technique only), and the same clothes file (colours only).
3. Save the DIRECT result of the image tool, full size, untouched, in the subfolder OUT. No cutting, pasting, masking, resizing or retouching.
4. START WITH P2_B AND P2_C, then STOP and wait. When the person writes GO, do all the others in the order of the list without waiting between them.
5. If you stop because of a limit, write the last finished code. After GO look into OUT and continue with the first missing file.
6. If a file cannot be opened or saved, write only CANNOT OPEN or CANNOT SAVE and the code.

LIST: {', '.join(p[0] for p in P)} (each _B, then _C)

RULES FOR EVERY BLACK DRAWING (CODE_B)
a. TWO PEOPLE: the woman is Layan, the man is Fadi. The two inked heads in CODE_HEADS.png are final in place, size, tilt, direction, features, hair, beard and expression. Let the image tool draw the whole picture in one piece with the heads exactly like that. No wrinkles and NO hatching on the skin of the faces: clean paper with a few sure lines, young faces. Remove the dark label bar at the bottom.
b. BODIES: tall slim adults, 7.5 heads high, never short or childlike. Correct hands with five fingers.
c. TECHNIQUE as in STYLE_BLACK.jpg: real dip-pen drawing in black ink on warm cream paper, swelling and tapering lines, bold contours, hatching and cross-hatching that follow the form, solid black shadows, small splashes, dry brush at the edges. Clear groups of black, hatching and empty paper. Take ONLY the technique from it, not its scene, umbrella, street or keyhole.
d. THE SECOND PICTURE is the heart of every drawing. It must be readable at small size, but only at the second look. Never outline it, never explain it.
e. ONLY BLACK INK in CODE_B. No colour and no grey wash.
f. THE LINE: one single unbroken ink line enters at the left edge at 82% of the height and leaves at the right edge at 82% of the height. In between it may be the edge of a floor, a crack, a thread, a ripple or a root, but it never breaks.
g. FORMAT: vertical 2:3, highest resolution. The ink fades into empty paper with a loose torn edge at the top and bottom. Everything important is between 12% and 88% of the width and between 6% and 86% of the height.
h. No text, letters, numbers, signature or frame. No clock with numbers.

RULES FOR EVERY COLOUR DRAWING (CODE_C)
a. NOTHING MOVES: every line, face, hand and object of CODE_B stays at the same place, size and framing. The colour flows into the black drawing in the game, so both must fit on each other exactly.
b. Coloured ink by hand as in STYLE_COLOUR.jpg: transparent washes over the pen lines, paper shining through, small pools, darker drying edges, a few bare places. All black lines and hatching stay visible. Not digital flat colour, not opaque, not airbrush, not glossy.
c. Clothes, hair and skin in the colours of the clothes file. Skin with one light warm wash, faces clean and young.
d. The second picture must be at least as readable as in black.

CHECK BEFORE SAVING: right code, heads unchanged and young, tall bodies, second picture readable, line from edge to edge, correct hands, no text. For CODE_C also: lay it over CODE_B, the lines must match.
"""
for c, ref, hs, cl, sc, hid, col in P: X += f"\n\n{bar}\n{c}\n{bar}\nInputs for {c}_B: {c}_HEADS.png, STYLE_BLACK.jpg, {ref}.jpg (clothes only: ignore its scene, poses and objects)\nCLOTHES: {cl}\nSCENE: {sc}\nTHE SECOND PICTURE: {hid}\n\n{c}_C, inputs: OUT/{c}_B.png, STYLE_COLOUR.jpg, {ref}.jpg\nCOLOURS: {col}\n"
open(OUT + '/ORDER_INK_A.txt', 'w').write(X); print(len(P), len(X), sorted(os.listdir(OUT)))
