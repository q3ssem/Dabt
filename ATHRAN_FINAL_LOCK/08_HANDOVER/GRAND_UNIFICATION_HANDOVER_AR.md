# تسليم التوحيد الكبير — أثران بعد DRAGON WAR VIII

## نقطة الاستلام
- **الفرع:** `integration/dragon-war-viii-athran-final-lock`، والأساس d441358.
- **الحالة:** LOCKED_WITH_EXPLICIT_HOLD.
- **ما يتضمنه الفرع:** كل ما في الفرع التجريبي الموحد، أي NEUROGENESIS وPHOENIX OMEGA والبحر السابع والألغاز الـ86، بلا تغيير، إضافة إلى:

| الملف | التغيير |
|---|---|
| `ATHRAN/regenesis/production/identity.mjs` | محوّل الهوية وترحيل 17–19 |
| `ATHRAN/regenesis/production/audio-adapter.mjs` | محوّل صوت B07 (صامت حتى تسجيل ملفات) |
| `ATHRAN/regenesis/production/phoenix4-contracts.mjs` | إحداثيات عقود 14 و24، مع قياسات الآبار المصححة |
| `ATHRAN/regenesis/production/view-b05.mjs` و`view-b08.mjs` و`production.css` | ربط PHOENIX IV في 14 و23 و24 |
| `ATHRAN/regenesis/art/phoenix4/` | 20 ملف WebP مطابقًا للبصمات |
| `ATHRAN/regenesis/app.mjs` و`index.html` | التسجيل بالهوية الجديدة، والصوت، وزر الصوت |
| `ATHRAN_SOURCE/PHOENIX_IV_R01/` و`SACRED_POLISH_III/` | عقود ومانيفست ومصفوفة؛ خارج البناء |
| `09_PREVIEW_QA/athran/` | اختبارات الهوية والصوت والقفل، والآن في CI |

## خطوات الدمج المقترحة (لا تُنفَّذ دون تفويض)
1. مراجعة المالك للأدلة البصرية في `06_EVIDENCE/phoenix4/`.
2. قرارات `CENTRAL_DECISIONS_REQUIRED_AR.md`.
3. عند وصول ملفات صوت B07: تُضاف إلى `AVAILABLE` بمسارها وبصمتها، ثم يُشغَّل `audio_lock_check.py`.
   - ملاحظة: سيتغير فحص «0 طلبات ‎.wav»، فيُحدَّث الفحص ليقبل الملفات المسجّلة فقط.
4. عند وصول A-01 وA-03: يُربطان عبر `phoenix4-contracts`، ثم يُعاد `real_tap` و`full_solve`.
5. الدمج إلى أي فرع إصدار، أو إلى main، بقرار المالك فقط.

## إعادة بناء السجل
```
python3 -I ATHRAN_FINAL_LOCK/tools/build_registry.py
```
