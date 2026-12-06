# 05 — حجم الحزمة وتدقيق الأصول

**النطاق:** البناء الكامل (build-rc2) بكل ملفاته، وليس قائمة Vercel.

| المقياس | قبل (d34358f) | بعد |
|---|---|---|
| الإجمالي | 356,049,351 بايت (339.56 MiB) | 356,063,468 بايت (339.57 MiB) |
| عدد الملفات | 2435 | 2438 |
| image | 320.5 MiB / 1138 | 320.5 MiB / 1138 |
| audio | 14.6 MiB / 180 | 14.6 MiB / 180 |
| code | 3.4 MiB / 835 | 3.4 MiB / 837 |
| data | 0.9 MiB / 280 | 0.9 MiB / 281 |
| font | 0.0 MiB / 2 | 0.0 MiB / 2 |

**حسب العالم (قبل):** 04_PUZZLES 224.0 MiB، ATHRAN_LOCK 64.8 MiB، ATHRAN 20.5 MiB، NEUROGENESIS 15.2 MiB، SEVEN_SEAS 14.7 MiB، 03_APPLICATION 0.1 MiB، (root) 0.1 MiB، 02_CORE 0.1 MiB

**الصور:** PNG ‏278 MiB في 443 ملفًا، وWebP ‏37 MiB، وJPG ‏5 MiB.
**الصوت:** WAV ‏14.6 MiB في 168 ملفًا.
**الخطوط:** ملفان WOFF2 بحجم 18 KB (Tajawal)؛ النسخة الجديدة في 02_CORE مطابقة البايتات لـ 003، والبناء يزيل التكرار.

## أكبر 20 ملفًا (قبل)
- 3.69 MiB · 04_PUZZLES/dragonwar1/011/assets/mineral-red.png
- 3.66 MiB · 04_PUZZLES/dragonwar1/033/assets/ceramic-astra2.png
- 3.5 MiB · 04_PUZZLES/dragonwar1/011/assets/mineral-blue.png
- 3.4 MiB · 04_PUZZLES/dragonwar1/011/assets/mineral-gold.png
- 3.37 MiB · 04_PUZZLES/dragonwar1/047/assets/gate-astra2.png
- 3.32 MiB · 04_PUZZLES/dragonwar1/086/assets/ocean-temple-astra2.png
- 3.15 MiB · 04_PUZZLES/dragonwar1/028/assets/seals-atlas.png
- 3.14 MiB · 04_PUZZLES/dragonwar1/012/assets/lens.png
- 3.09 MiB · ATHRAN_LOCK/workshops/B01/05_SEPARATED_ASSETS/ml10_02/raft_dry.png
- 3.07 MiB · 04_PUZZLES/dragonwar1/021/assets/shells-light.png
- 3.07 MiB · 04_PUZZLES/dragonwar1/050/assets/chart-full-v15.png
- 3.05 MiB · 04_PUZZLES/dragonwar1/054/assets/coin-astra2.png
- 2.94 MiB · 04_PUZZLES/dragonwar1/070/assets/chest-astra2.png
- 2.94 MiB · 04_PUZZLES/dragonwar1/010/assets/giant.png
- 2.9 MiB · 04_PUZZLES/dragonwar1/013/assets/ledger-page.png
- 2.89 MiB · 04_PUZZLES/dragonwar1/017/assets/records.png
- 2.88 MiB · 04_PUZZLES/dragonwar1/022/assets/lake.png
- 2.88 MiB · 04_PUZZLES/dragonwar1/016/assets/floor.png
- 2.83 MiB · ATHRAN_LOCK/workshops/B01/05_SEPARATED_ASSETS/ml10_02/raft.png
- 2.81 MiB · ATHRAN_LOCK/workshops/B01/05_SEPARATED_ASSETS/ml10_02/cargo_message.png

## أكبر مجموعات الأصول
- 20.1 MiB · 28 ملفًا · ATHRAN_LOCK/workshops/B01
- 19.6 MiB · 27 ملفًا · ATHRAN_LOCK/workshops/B02
- 16.3 MiB · 8 ملفًا · 04_PUZZLES/dragonwar1/015
- 15.7 MiB · 10 ملفًا · 04_PUZZLES/dragonwar1/011
- 13.8 MiB · 8 ملفًا · 04_PUZZLES/dragonwar1/014
- 13.3 MiB · 115 ملفًا · SEVEN_SEAS/07_LAB/seven-seas-host
- 12.7 MiB · 22 ملفًا · ATHRAN_LOCK/workshops/B03
- 9.5 MiB · 42 ملفًا · ATHRAN/regenesis/art
- 8.4 MiB · 24 ملفًا · ATHRAN_LOCK/workshops/B04
- 8.3 MiB · 4 ملفًا · 04_PUZZLES/dragonwar1/016
- 7.0 MiB · 4 ملفًا · 04_PUZZLES/dragonwar1/009
- 6.1 MiB · 5 ملفًا · 04_PUZZLES/dragonwar1/007

## التكرار والملفات غير المستخدمة
- **التكرار بالـ SHA-256:** 34 مجموعة، و116,235 بايت زائدة.
- **ملفات لا يرد اسمها في الشيفرة:** 49 ملفًا (12.3 MiB).
  - ثلاث أيقونات منها تبيّن أنها **مستخدمة**، فلم يُحذف شيء.
  - التفاصيل في 08.

## التنزيل عند الفتح والتخزين المؤقت
| الشاشة | قبل MB | بعد MB |
|---|---|---|
| hub | 0.01 | 0.19 |
| library | 0.53 | 0.55 |
| puzzle pz_yhold | 1.1 | 1.12 |
| puzzle pz_pipe | 4.68 | 4.71 |
| seven seas | 0.04 | 0.06 |
| brain games | 0.22 | 0.24 |
| athran map | 0.04 | 0.05 |
| athran ml10_20 | 0.24 | 0.26 |

- **بعد جلسة قصيرة:** التخزين المؤقت 1.5 → 1.5 MiB، و82 → 85 عنصرًا. الزيادة سببها الخط وأصول الأبواب.
- **الخلاصة:** حجم الحزمة (340 MiB) غير حجم التنزيل. التنزيل يحدث حسب ما يُفتح، ويصل إلى 4.7 MB للغز واحد ثقيل (pz_pipe).

## حجم الصور مقارنة بمساحة العرض
- **الأداة والقيم:** image_fit، وقيمه في `EVIDENCE/baseline/image_fit_baseline.json`.
- **مثال:** صور معادن 011 بحجم 3.5–3.7 MiB لكل ملف PNG.
- **التوصية (O-1):** نسخ WebP للعرض بمقاس 3× حجم العرض في البناء فقط، مع حفظ الأصل ومراجعة بصرية. لم تُنفذ في هذه الدورة.
