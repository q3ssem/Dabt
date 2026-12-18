# MINDLAB VI · UNIFIED R01 · تسليم النسخة الموحّدة للمراجعة

- الفرع: `review/mindlab-vi-claude-unified-r01` (محلي، **لم يُدفع**)
- الأساس: `690faacdfd8eac4da9c251840be8b32736024438`
- الـcommit النهائي قبل هذا الملف: `f7aca122ff1aa0c88213be10e9fcf7037d413131`
- لا دمج، لا نشر، لا تعديل على main أو GOLDEN أو أي فرع محمي، ولا تغيير في إعدادات Vercel.

## الـcommits
```
629e88ec unified(1/3): library grid from design a1f1f73 ported onto the host library
93f0c4cd unified(2/3): 133 ledger matched against host catalog/routes (no engine or catalog change)
f7aca122 unified(3/3): acceptance of the unified build + 133 ledger
```

## البطاقات والاختبار
- البطاقات الظاهرة في المكتبة: **131** = 13 ألغاز مراحل + 64 لغز مرحلة واحدة + 54 لعبة عقل.
- المختبرة فعليًا: **130**. الاستثناء: **P06 «المنارة الأخيرة» pz_alight**، لأنه OWNER_PROTECTED، واستبعده المالك من اختبار اللعب والحفظ (18-12).
- البطاقات المختبرة لكنها **غير محسوبة PASS** (4): P73 طبقات الزمن، P75 مفترقات التيار، P76 أرشيف الآثار الأولى، P77 قلب أَثْرَان. السبب أنها OWNER_REVIEW_HOLD في سجل الحماية ومفعّلة في GOLDEN، وهذا تعارض غير محسوم. فنيًا: فتحت وأعيد فتحها أونلاين وأوفلاين على المحركين.
- خارج البطاقات: NG21 وNG23 (محمية وغير مربوطة)، وP05 (مسار مراجعة مستقل).

## مستوى الاختبار لكل مجموعة (Chromium + WebKit)
- حركات محفوظة: 53
- review: 1
- protected: 3
- فتح وإعادة فتح فقط: 2
- فوز+حفظ+إعادة فتح: 16
- conflict: 4
- جولة NG محفوظة: 14
- كلاسيكي: فتح وإعادة فتح: 40

## نتائج القبول
- 130/130 بطاقة تفتح اللعبة الصحيحة من المكتبة بلا تكرار، و130/130 تُعاد فتحها أونلاين وأوفلاين بعد تنزيل الموارد كاملة (library 2555/2555، brain 1324/1324)، وبدون أخطاء صفحة.
- عدد المراحل في البطاقة = المراحل المفعّلة في STAGE_CONFIG، وظهر في شاشة المراحل للأسر الـ13.
- 3 أعمدة على 430 وعمودان على 375، بلا قص ولا تجاوز ولا صور مكسورة.
- أيقونات الشبكة (131): شفافية أصلية بلا مربع أبيض. الحواف نظيفة على WebKit بدقة DPR3.
- «تابع»: يقرأ المرحلة من الحفظ القائم. في pz_lock فزت بالمرحلة 1 ثم أدخلت جزءًا من المرحلة 2، فظهرت «تابع · 2» وأتممت 1 من 19، وبقيت بعد الإغلاق، وفتحت المرحلة 2 بإدخالها المحفوظ. نجح على المحركين.
- 16 لغزًا: فوز ثم حفظ ثم إعادة فتح أونلاين وأوفلاين على المحركين (P42 وP74 وP49 وP50 وP44 وW02 الـ11).
- Neurogenesis: 14/14 على كل محرك. P74: تشغيل وكتم وإيقاف عند الرجوع على كل محرك.
- ضغط Chromium: 30.0 دقيقة متصلة، 56 جولة، 280/280 فوزًا، الشبكة 56/56، الصفحات 167/167، 0 أخطاء. heap من 3.9 إلى 37MB في الحلقة المختلطة، وكانت الألغاز وحدها مستقرة في القياس السابق.

## غير منفّذ (NOT_EXECUTED)
- قبول آيفون فعلي لهذا البناء، والسماع البشري لـP74 في هذا البناء. (نجاح آيفون كان على 690faacd فقط.)
- الفوز في 53 لغزًا و40 لعبة كلاسيكية (اختُبر الفتح وإعادة الفتح، والحفظ حيث سُجّلت حركة).
- pz_rush وpz_avsong: لم تُسجّل حركة بالنقر العام، ولا اختبار حفظ لهما في هذه الجولة.
- دفع الفرع ومعاينة Vercel: بانتظار موافقة المالك.

## ملفات التطبيق المتغيرة منذ 690faacd
| الحالة | المسار | SHA-256 (أول 16) |
|---|---|---|
| M | `03_APPLICATION/app.js` | `4c606ab2acd3930d` |
| M | `03_APPLICATION/content/WORLD_OFFLINE_MANIFEST.json` | `411e5f571e42e031` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG03.webp` | `d00c2a6e88383c2b` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG04.webp` | `7d077088144560b5` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG06.webp` | `a5cf33b7d90bc395` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG07.webp` | `c38a0a99c594a7c2` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG08.webp` | `970df87367cd3059` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG09.webp` | `2ad3b9d59eb24892` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG10.webp` | `688eaf0a496c25e1` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG13.webp` | `551fabe9a67919be` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG15.webp` | `b5bd74628a7df143` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG16.webp` | `799491cc65b43e3a` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG17.webp` | `d9eaf2ec8e35cf4d` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG22.webp` | `b269efd8ef3ed683` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG24.webp` | `ba646100e0cb0bdd` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/NG25.webp` | `347b3d0e9a07af58` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/brake.webp` | `ec1d90babdf56195` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/cards.webp` | `bdc8bead7fb005d7` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/compass.webp` | `a4b71e2750c44526` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/conf.webp` | `613a6ec4d24d53f0` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/crash.webp` | `59fb4a2ab19318c1` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dd.webp` | `b2b4249c02924dca` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/deduce.webp` | `23875d67570b06c5` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dual.webp` | `c121b94806acaefc` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_balance.webp` | `c0856a02560c05a3` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_cargo.webp` | `7cb9ec669f8e6a76` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_memory.webp` | `85f027a0a100c090` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_order.webp` | `b8b8ee36ff30143b` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_pack.webp` | `c340d97767338685` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_route.webp` | `0bc5e49b2e182a55` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_search.webp` | `8fad7e405c903fa7` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_signal.webp` | `6e56ac1d32421660` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_sort.webp` | `7e1ba8333a8c248b` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/dx_turn.webp` | `96e7c6ce7090b25b` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/faces.webp` | `82a9908a4ad32f35` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/fold.webp` | `1ff28967bcd803dc` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/glance.webp` | `78ac628b114bf495` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/hawk.webp` | `c94b82069dff9beb` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/juggle.webp` | `3129d10001edba92` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/loci.webp` | `987f39712419e684` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/matrix.webp` | `a88cf4b1ab05ef9a` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/mmap.webp` | `1b95a4d5a3206f17` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/mot.webp` | `b724165e654628d7` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/mylist.webp` | `e71a89275f5849d2` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/nav.webp` | `ad1b867b05c3644c` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/piano.webp` | `1293edc75dc8cd0d` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/pm.webp` | `20972e16d1683f1c` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/racer.webp` | `9c428654ea177f0a` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/radar.webp` | `4b23e2716e0eda70` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/revspan.webp` | `931074e65e050e9c` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/scene.webp` | `ee0d06c54f9a914c` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/series.webp` | `977120a640d69970` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/steps.webp` | `1c21bc855bb82ce2` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/sw.webp` | `29403b00f412790c` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/symspan.webp` | `b337878e3b965900` |
| A | `03_APPLICATION/ui/art/grid-r01/menu/xw.webp` | `140c702e689c26c6` |
| M | `03_APPLICATION/ui/omega-ui.css` | `7f01272e420e635f` |
| M | `GENERATION_MANIFEST.json` | `e856fae76e6bed2d` |
| M | `sw.js` | `0d6c15a80cbb973a` |

## ملفات المراجعة والأدلة
| الحالة | المسار | SHA-256 (أول 16) |
|---|---|---|
| A | `09_PREVIEW_QA/absolute_master_r01/accept_all.sh` | `dbee3b65cd8496c4` |
| A | `09_PREVIEW_QA/absolute_master_r01/iconscan.py` | `ba1bb4a31b2bad15` |
| A | `09_PREVIEW_QA/absolute_master_r01/ledger133.py` | `a51f6727b347c151` |
| A | `09_PREVIEW_QA/absolute_master_r01/libshots.py` | `76ff1ca7936b65a6` |
| A | `09_PREVIEW_QA/absolute_master_r01/locktest.py` | `e2b33dc611954c65` |
| A | `09_PREVIEW_QA/absolute_master_r01/resumetest.py` | `6012634841bf26bd` |
| M | `09_PREVIEW_QA/absolute_master_r01/stress.py` | `d91883c9b7fe759c` |
| A | `09_PREVIEW_QA/absolute_master_r01/sweep.py` | `034f480bdcc4827d` |
| A | `09_QA/UNIFIED_R01/GRID_SOURCE_PINS.txt` | `d4837774d3aa41eb` |
| A | `09_QA/UNIFIED_R01/ICON_TRANSPARENCY_SCAN.json` | `cdd6ffdc5af51c96` |
| A | `09_QA/UNIFIED_R01/LEDGER_133.csv` | `7639e477cccdca06` |
| A | `09_QA/UNIFIED_R01/LEDGER_133.json` | `d1a72ef41aaf8823` |
| A | `09_QA/UNIFIED_R01/LEDGER_133_BASE.json` | `1a978e910b776fa0` |
| A | `09_QA/UNIFIED_R01/NG14_CHROMIUM.json` | `ed70f6d71a3fdaba` |
| A | `09_QA/UNIFIED_R01/NG14_WEBKIT.json` | `68022fc68f9b00be` |
| A | `09_QA/UNIFIED_R01/P74_AUDIO_CHROMIUM.json` | `9c04c637ae2885e8` |
| A | `09_QA/UNIFIED_R01/P74_AUDIO_WEBKIT.json` | `41dc49a935eabf58` |
| A | `09_QA/UNIFIED_R01/RESUME_STAGE2_CHROMIUM.json` | `146288057d4875ac` |
| A | `09_QA/UNIFIED_R01/RESUME_STAGE2_WEBKIT.json` | `5cea1d94604f901e` |
| A | `09_QA/UNIFIED_R01/STRESS_30MIN_CHROMIUM.jsonl` | `cf403a1aa4576a8d` |
| A | `09_QA/UNIFIED_R01/SWEEP_131_CHROMIUM.json` | `5fada5828dde183c` |
| A | `09_QA/UNIFIED_R01/SWEEP_131_WEBKIT.json` | `bfa00e4e11203227` |
| A | `09_QA/UNIFIED_R01/WIN_SAVE_REOPEN_16.json` | `96cbdf3ca8a8d760` |
| A | `09_QA/UNIFIED_R01/cards_dpr3_webkit.png` | `abbc8dafc11799a2` |
| A | `09_QA/UNIFIED_R01/lock_chromium_card.png` | `4e558c2f9fe06e9c` |
| A | `09_QA/UNIFIED_R01/lock_webkit_resumed.png` | `26ef1bdabc0897b6` |
| A | `09_QA/UNIFIED_R01/sheet1.png` | `098680ae9bffe9e4` |
| A | `09_QA/UNIFIED_R01/sheet375.png` | `4d48d0464503784f` |

## الرجوع بدون مسح حفظ اللاعبين
1. لا شيء مدموج أو مدفوع. الرجوع الكامل: لا تدمج الفرع، أو أعد نسخة الفرع إلى `restore/unified-r01-start-181220261830` (= 690faacd).
2. رجوع جزئي: `git revert` للـcommit المطلوب، ثم إعادة توليد المانيفستات بأدوات المشروع مع `--check`.
3. الحفظ: لم يتغير أي مفتاح أو مخطط تخزين. المكتبة تقرأ الحفظ للعرض فقط (projectStage) ولا تكتب، وزر «تابع» يستخدم شاشة المراحل في المضيف كما هي. التراجع لا يمس `mindlab6:*`.
4. لا تستخدم «مسح بيانات الموقع» كوسيلة رجوع.
