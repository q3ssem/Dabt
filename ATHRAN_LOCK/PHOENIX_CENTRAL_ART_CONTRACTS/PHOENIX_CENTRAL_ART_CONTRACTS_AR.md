# عقود فنية إلى PHOENIX CENTRAL — أسرار أثران

التاريخ: 2026-12-06 · الفرع: integration/athran-regenesis-rc5 · المرجع التفصيلي: PHOENIX_CENTRAL_ART_CONTRACTS.json

## متطلبات عامة لكل ملف
- الأسلوب: ألوان مائية وحبر مرسومة يدويًا بلوحة الرق الدافئة، وبنفس اتجاه الضوء في المرشحات المقبولة.
- PNG RGBA بشفافية حقيقية، وأقصر ضلع لا يقل عن 1024 بكسل دون تكبير، وهامش لا يقل عن 24 بكسل حول الجسم المرئي.
- ممنوع: النصوص والحروف والأرقام داخل الرسم، والشخصيات والوجوه، والظلال خارج الجسم، والألواح المجمعة (جسم واحد لكل ملف)، ونسخ رسوم expedition10 القديمة.
- يسلَّم كل ملف باسمه في output_path مع بصمة sha256 وملف provenance.
- القبول: فحص الشفافية، ووضوح القراءة بحجم الخانة المقاسة على 375 و430 بكثافة 3، ثم مراجعة المالك البصرية. لا يُعد أي أصل معتمدًا قبل هذه المراجعة.

## أصول مربوطة في العقود الهندسية تحتاج إنتاجًا أو صقلًا

| المحطة | الأصل | الحالة | المطلوب | ملاحظة |
|---|---|---|---|---|
| ml10_07 | ml10_07/resource_ruler | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_11 | ml10_11/channel | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_13 | ml10_13/scale_piece | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_13 | ml10_13/icon | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_14 | ml10_14/projection_frame | محجوبة | إنتاج من مواصفة معتمدة | frame for 3x3 (top) and 3x2 (front/side) projection panels; inner window transparent so the live cells show through; one frame scales to both by 9-slice |
| ml10_14 | ml10_14/layer_base | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_14 | ml10_14/icon | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_16 | ml10_16/icon | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_19 | ml10_19/icon | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_20 | ml10_20/icon | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_20 | ml10_20/verify_R02_character_transfer | محجوبة | إنتاج من مواصفة معتمدة | character transfer blocked: use only the verified original poses; supply a transfer only if the owner asks for it |
| ml10_21 | ml10_21/icon | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_21 | ml10_21/verify_R02_character_transfer | محجوبة | إنتاج من مواصفة معتمدة | character transfer blocked: use only the verified original poses; supply a transfer only if the owner asks for it |
| ml10_22 | ml10_22/icon | تحتاج صقلًا | صقل المرشح الحالي وفق ملاحظات مراجعته |  |
| ml10_22 | ml10_22/verify_R02_character_transfer | محجوبة | إنتاج من مواصفة معتمدة | character transfer blocked: use only the verified original poses; supply a transfer only if the owner asks for it |
| ml10_23 | ml10_23/icon | محجوبة | إنتاج من مواصفة معتمدة |  |
| ml10_23 | ml10_23/board_and_pieces | محجوبة | إنتاج من مواصفة معتمدة | split into the separate pieces listed under production_pieces; no single composite image |
| ml10_24 | ml10_24/icon | محجوبة | إنتاج من مواصفة معتمدة |  |
| ml10_24 | ml10_24/board_and_pieces | محجوبة | إنتاج من مواصفة معتمدة | split into the separate pieces listed under production_pieces; no single composite image |
| ml10_25 | ml10_25/icon | محجوبة | إنتاج من مواصفة معتمدة | HOLD: station 25 evidence matrix not settled — do not produce |
| ml10_25 | ml10_25/board_and_pieces | محجوبة | إنتاج من مواصفة معتمدة | split into the separate pieces listed under production_pieces; no single composite image |

## قطع واجهات الإنتاج الجديدة (13 و14 و23 و24)

| المحطة | القطعة | الوصف | حجم الخانة (CSS px عند 375/430) | الأولوية |
|---|---|---|---|---|
| ml10_13 | ml10_13/scale_piece | single stone scale token shown inside each dish count | 105×105 / 120×120 | P1 |
| ml10_14 | ml10_14/layer_base | 3x3 stone layer plate behind each layer grid (two plates on screen) | 158×158 / 185×185 | P1 |
| ml10_23 | ml10_23/tower | one library tower with two shelf niches (used 5 times) | 62×146 / 73×115 | P0 |
| ml10_23 | ml10_23/tablet_star | clay tablet — نجمة motif (no letters) | 55×59 / 55×59 | P0 |
| ml10_23 | ml10_23/tablet_crescent | clay tablet — هلال motif | 55×59 / 55×59 | P0 |
| ml10_23 | ml10_23/tablet_wave | clay tablet — موج motif | 55×59 / 55×59 | P0 |
| ml10_23 | ml10_23/tablet_branch | clay tablet — غصن motif | 55×59 / 55×59 | P0 |
| ml10_23 | ml10_23/tablet_shell | clay tablet — صدفة motif | 55×59 / 55×59 | P0 |
| ml10_23 | ml10_23/library_marker | small library emblem for the five library list (used 5 times) | تُحدد مع اللوح | P0 |
| ml10_24 | ml10_24/mechanism_frame | writing-arm mechanism frame with four pivot points, empty sockets | تُحدد مع اللوح | P0 |
| ml10_24 | ml10_24/collar | one collar ring, attached and detached states as two files | 178×44 / 178×44 | P0 |
| ml10_24 | ml10_24/bridge | one bridge link, attached and detached states as two files | تُحدد مع اللوح | P0 |
| ml10_24 | ml10_24/brace_long | double brace bar | 135×44 / 135×44 | P0 |
| ml10_24 | ml10_24/brace_short | single brace bar | 135×44 / 135×44 | P0 |
| ml10_24 | ml10_24/pivot | pivot point, supported and unsupported states as two files | 79×34 / 92×34 | P0 |

## المحطة 25
أصولها (الأيقونة واللوح والقطع) معلقة HOLD. لا تُنتج حتى تثبيت مصفوفة الأدلة من مصدرين مستقلين.

## مربوط حاليًا في المعاينة (مرشحات مقبولة، لم تُعتمد بصريًا نهائيًا بعد)
- ml10_13: dish ← SACRED_ALPHA_B05_R01/ACCEPTED_CANDIDATE/new/ml10_13/ml10_13_stone_dish_R02.png
- ml10_14: block ← SACRED_ALPHA_B05_R01/ACCEPTED_CANDIDATE/new/ml10_14/ml10_14_relief_block_R02.png
- ml10_16: cargo_card ← SACRED_ALPHA_B05_R01/ACCEPTED_CANDIDATE/prior/ml10_16/ml10_16_shipping_card_original.jpg
- ml10_16: warehouse ← SACRED_ALPHA_B05_R01/ACCEPTED_CANDIDATE/new/ml10_16/ml10_16_dock_R02.png
- ml10_16: stamp ← SACRED_ALPHA_B05_R01/ACCEPTED_CANDIDATE/new/ml10_16/ml10_16_stamp_R01.png
