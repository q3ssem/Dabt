# MINDLAB VI — SACRED TITAN OMEGA R04.0 — CRITICAL RECOVERY & CHECKPOINT
16-12-2026 (الرياض) · ملحق ذاكرة + نقطة استئناف. لا main، لا Production.

## نقاط Git (q3ssem/Dabt)
- أساس: `integration/mindlab-vi-sacred-titan-r03` @ 9285a1f (تحقق: HEAD مطابق).
- نقطة استعادة الأساس: `restore/titan-r03-head-161220260706` → 9285a1f.
- فرع R04: `omega/r04-titan-recovery-161220260706`.
- Commit الإصلاح: d8ad5ed (WebKit offline harness). CI: run 49716699701 — WebKit success وChromium success (تنزيل كامل 1,270 عقل + 2,095 مكتبة، إعادة فتح دون شبكة، تركيب 3 ألغاز). نقطة استعادة خضراء: `restore/r04-0-webkit-green-161220260722` → d8ad5ed.

## WEBKIT — السبب الجذري (بالأدلة)
1. إعادة إنتاج محلية بنفس متصفح CI (playwright-core 1.55.0 → WebKit 26.0 build 2203): `registrations: []`، حاويات فارغة، لا سيطرة — مطابق لـ CI.
2. تتبع داخل الـworker (نسخة تشخيص منفصلة): التقييم والتثبيت يمران حتى `write-indexes`، ثم `package-index-write-verification`: `verified.put(PIN)` يُحل بنجاح لكن `match` = MISS و`keys()` = 0؛ وكذلك كل الحاويات (normal/control). لا توجد عمليات حذف.
3. اختبار أدنى بلا تطبيق: في ملف شخصي دائم (launchPersistentContext) على build 2203: `cache.put` ثم `keys()` = 0 من الصفحة ومن الـworker. في سياق مؤقت = 1. على build 2359 (WebKit 26.6) دائم = 1.
- **الخلاصة:** عيب في متصفح Playwright WebKit 2203 مع الملفات الدائمة، وليس في sw.js ولا المحرك المركزي. الـworker تصرف صحيحًا: فشل مغلقًا عند التحقق بعد الكتابة، فرفض المتصفح التسجيل.
4. عائق ثانٍ ظهر بعد الترقية: محاكاة offline في WebKit تُسقط التنقل داخل المتصفح («WebKit encountered an internal error») قبل أن يجيب الـworker.

## الإصلاح (محدود وآمن، بلا تعطيل تحقق)
- `.github/workflows/omega-r02-reopen.yml`: playwright-core 1.63.0 (WebKit 26.6 build 2359)، وتمرير `OMEGA_SERVER_PID`، وتشغيل على فروع `omega/r04-**`.
- `09_PREVIEW_QA/omega/offline-r02.cjs`: فحص مسبق لرحلة Cache Storage (`BROWSER_CACHE_STORAGE_BROKEN`)، وعلى WebKit إعادة الفتح بانقطاع شبكة حقيقي (إيقاف الخادم والتأكد بمقبس TCP) بدل المحاكاة؛ Chromium بلا تغيير.
- لا تغيير في sw.js أو generation-client أو البصمات.
- تحقق محلي (WebKit 2359، OMEGA_FOCUS): السيطرة، 4 مخازن سليمة، الرئيسية بلا تمرير على 375/430/390، إعادة فتح دون شبكة، تركيب pz_untangle/pz_stroke/pz_pipe، Range صوتي 206، فهرس العقل مع الحجزين → PASS.

## المتبقي من WebKit (للجلسة التالية)
- نتيجة CI الكاملة (تنزيل 2,095 + 1,270 ملفًا) على WebKit.
- اختبار التحديث المنقطع واستعادة الإصدار السليم على WebKit، وتنزيل العوالم وتشغيلها.
- iPhone الحقيقي ما زال مطلوبًا؛ WebKit المكتبي ليس بديلًا.

## الجلسة التالية
التوجيه التنفيذي المعتمد كاملًا: «R04 — FINAL GRAND UNIFICATION» (P0–P8، البنود 01–19) — لم يُلغَ أي بند. يبدأ من هذا الفرع بعد قراءة هذا الملحق ونتيجة run 49716699701.
