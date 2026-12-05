# NEUROGENESIS FINAL — تقرير الورشة 01
2026-12-06 · الفرع `integration/neurogenesis-final-rc5` من RC4 `fcd3d77` · RC4 نقطة استعادة.
لم يُعدَّل main، ولا نشر رسمي، ولا تغيير للرابط الدائم، ولا حذف لأصول، ولا تغيير لقواعد القياس. الرحلة الجانبية والبحار السبعة لم تُمس. ولا اعتماد باسم المالك.

## الخلاصة
- **قطع اللعب:** صارت مربوطة بمعرّفات المحرك في الألعاب الست عشرة، بعد أن كانت في خمس فقط. NG15 جزئيًا، لأن إشاراته تنتظر قرارك.
- **التحقق من الربط:** كل لعبة لُعبت حتى شاشة النتيجة بنقرات حقيقية في Chromium (390×844 و430×932) وWebKit (375×667). النتيجة 16/16 في الثلاثة، بلا أخطاء وبلا طلبات فاشلة. الربط يُثبت بما طلبه المتصفح فعلًا أثناء اللعب، لا بوجود الملف في المجلد.
- **الحالات:** 15 لعبة QA_PASSED، وNG15 INTEGRATION_IN_PROGRESS (قرار الإشارات). لا شيء في READY_FOR_OWNER_REVIEW قبل وصول الأغلفة والأيقونات والصوت، ولا شيء في OWNER_APPROVED.
- **تصحيح لتقرير RC4:** لا توجد أغلفة أصلًا. أصلا «cover» في NG04 وNG07 طبقتا حجب، وربطتهما بمرحلة الحجب.

## مصفوفة الألعاب
| اللعبة | الاسم | الأصول المربوطة | الحالة | الناقص |
|---|---|---|---|---|
| NG03 | متحف الذاكرة | 17/29 | QA_PASSED | cover، icon، sound events |
| NG04 | قصر الذاكرة | 30/38 | QA_PASSED | cover، icon، sound events |
| NG06 | لا تنسَ! | 5/18 | QA_PASSED | cover، icon، sound events |
| NG07 | الخريطة المقلوبة | 19/20 | QA_PASSED | cover، icon، sound events |
| NG08 | المدينة الدوارة | 21/28 | QA_PASSED | cover، icon، sound events |
| NG09 | طي الورق | 5/17 | QA_PASSED | cover، icon، sound events |
| NG10 | محقق الأنماط | 17/27 | QA_PASSED | cover، icon، sound events |
| NG13 | أوركسترا الذاكرة | 13/13 | QA_PASSED | cover، icon، sound events |
| NG15 | السائق اليقظ | 5/19 | INTEGRATION_IN_PROGRESS | cover، icon، sound events + قرار المالك |
| NG16 | الرادار | 12/12 | QA_PASSED | cover، icon، sound events |
| NG17 | ساحة التحويل | 5/19 | QA_PASSED | cover، icon، sound events |
| NG21 | سرب الفراشات | 9/10 | QA_PASSED | cover، icon، sound events |
| NG22 | مختبر السببية | 7/18 | QA_PASSED | cover، icon، sound events |
| NG23 | ثمن المعلومة | 9/11 | QA_PASSED | cover، icon، sound events |
| NG24 | عين التقدير | 8/8 | QA_PASSED | cover، icon، sound events |
| NG25 | محطة الأولويات | 15/26 | QA_PASSED | cover، icon، sound events |

«المربوطة» تشمل ما ظهر أثناء اللعب وما يربطه الكود بمعرّف نموذج لم يظهر في الجولات المأخوذة. الباقي محجوز بحسب MANIFEST، أو بلا حالة مقابلة في المحرك، أو ينتظر قرارًا. التفصيل لكل أصل مع بصمتيه الأصلية والمشتقة في `ASSET_AUDIT.json`.

## الاختبارات (`QA_MATRIX.json`)
- **نجحت في المتصفحين:**
  - browser، brain_resume، ng_art، ng_final، ng_motion
  - a11y، screen_reader، visual_audit، offline
  - update على بناء RC5
- **بوابة البناء:** 6/6 مقابل RC4، و6 ملفات معدّلة.
- **الذاكرة (Chromium):** ثابتة. ألعاب العقل بين +0.01 و+0.05MB بعد الإحماء، بلا تراكم مستمعات.
- **لم يُختبر:**
  - الكتم: لا صوت مربوط.
  - «جولة جديدة» بعد النتيجة كخطوة مستقلة.
  - تدقيق قارئ الشاشة لصفحة كل مختبر.
  - الآيفون الفعلي.

## الأدلة
`NEUROGENESIS_FINAL/EVIDENCE/`: لكل لعبة صورة قبل (RC4)، وبعد، وأثناء اللعب، والنتيجة، وWebKit 375. واللوحة الشاملة `COMPARISON_BOARD_16.jpg`.

## الناقص (`MISSING_ASSETS.md` و`PRODUCTION_REQUESTS.json`، إلى PHOENIX III)
- 16 غلافًا.
- 16 أيقونة.
- 6 مؤثرات صوتية.
- 3 قرارات للمالك: إشارات NG15، ولوحات NG17، ورسائل NG06.

## عيوب معروفة
- WebKit يطلق أحيانًا «Service Worker context closed» أثناء تبديل العامل (1 من 4 تشغيلات). مفلتر في الاختبار وموثق.
- NG09 الثقوب صغيرة على 375px. يحتاج مراجعة بصرية على الآيفون.
