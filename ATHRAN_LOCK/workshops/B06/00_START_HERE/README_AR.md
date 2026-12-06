# B06 — حزمة مراجعة التصميم والمنطق (ليست R01 النهائية)
التاريخ المرجعي 2026-12-04. نطاق المحطات التسلسلية 16–18 = ml10_17/18/19. مرشح تصميم أولي، لا اعتماد مالك أو محكمة، ولا لعبة تشغيلية. ابدأ ببطاقات 01_DESIGN_CARDS. لا تعرض ملفات الشاهد للاعب.

تشغيل إثبات المنطق: `node 02_LOGIC_AND_LEVELS/verify.mjs` من جذر الحزمة. Node 22.16.0. التقرير الناتج في 09_TEST_REPORTS/LEVEL_PROOF.json. هذا الحصر والبحث ليس محرك createDriver ولا اختبار متصفح، ولا يكفي لاعتماد D8.

## المرجع الموثق
- [B06](https://drive.google.com/file/d/18n-0WcX3njPdspH-tV13s9sI6y8eUIcK/view) — قُرئ كاملًا.
- [GENESIS قصة](https://drive.google.com/file/d/1Rx_AS5PJhvBQeJFU72cflZ9KQJk7jciX/view) — استرجع نصها؛ لم يتم تدقيق كل فصل مستقلاً.
- [الحوارات](https://drive.google.com/file/d/1BjWZ4TT2SCguq9CPMlQ3CtADNhfMrdav/view) — استرجعت نصوص المحطات الثلاث.
- [دليل الفن](https://drive.google.com/file/d/1WFjl7h2TicY62GL_LeF9nR1oieCtqbSw/view)، [الشخصيات](https://drive.google.com/file/d/1EYx1swKcpX1DQPgDe9-Nakq3ahY6zZnM/view) — قُرئت؛ لم تُسترجع ملفات الصور الثنائية.
- [الهوية التاريخية](https://github.com/q3ssem/Dabt/blob/7327fdc6c6f36deaf63a2b20a7b6db9a315ad446/expedition10/stages.csv) — مطابقة المعرفات والمواقع.
- [Host](https://github.com/q3ssem/Dabt/blob/project-zero-v6/02_CORE/host.js) blob 3575ec7522aa3239c0703721954889942980ae53، [Registry](https://github.com/q3ssem/Dabt/blob/project-zero-v6/02_CORE/registry.js) blob defdb6eb05c21440e39faf61315585abb336bac9.
- [سجل المسارات](https://github.com/q3ssem/Dabt/blob/project-zero-v6/03_APPLICATION/content/routes.json)، [تدقيق البحار](https://github.com/q3ssem/Dabt/blob/project-zero-v6/09_QA/SEVEN_SEAS_R03_INDEPENDENT_AUDIT.json).

## نقاط القرار والحدود
- فهرس المشروع يحمل القائدة التاريخية رواء في ml10_19؛ GENESIS الأحدث يحدد نهى. لا تغيير للفهرس في هذه الدفعة.
- Registry JSON لا يسجل أيًا من المحطات الثلاث فعليًا. معرفات pz_ml10_17/18/19 مقترحة فقط. Host.dispatch هو المسار المسؤول عن checkpoint؛ لا خدمة action في services حاليًا، وأحداث DOM لا يشترك بها المضيف تلقائيًا. fixture يتصل صراحة بـ host.dispatch. يلزم تصميم adapter في staging بالتنسيق مع الإدارة؛ لا تعديل للنواة دون إذن.
- معاينة أسماء الآليات في فهرس PROJECT ZERO وتقارير البحار تمت؛ المقارنة مع كل ملف لعب من الـ86 غير مكتملة. أقرب التشابه: برج الساعات/اختبار مهندس الساعات/ساعة الظل، قصاصات الساحل/طبقات الزمن/صفحات اليوميات، موازين المعايرة/الحجر الأثقل/تعشيق التروس. لا ادعاء تفرد شامل.
- التوسعة المقترحة: قرائن الساعات المزدوجة وشهادة مستقلة، أربعة أعمدة للرقيم بدل المثال المصغر، وسكة رافعة وقيود تثبيت. هذه مرشحات تصميم لا تغييرات معتمدة.
- تم توليد تصور بصري أولي للساعات RGB 1074×1464. ليس واجهة ولا لقطة تشغيل ولا أيقونة؛ يلزم أصول منفصلة وأرقام وظيفية. محاولتان لاحقتان أعادتا صورًا مجمعة خاطئة ووجوهًا جديدة وادعاءات إنجاز؛ رُفضتا ولم تُدرجا.
- لم تُنتج المحركات النهائية، الأيقونات الثلاث، الصوتيات أو الواجهات. لا اختبار Chromium أو WebKit أو iPhone للمحطات. Node وChromium وPlaywright متاحون في البيئة؛ WebKit غير مثبت؛ لم يُشغَّل المتصفح لهذا المرشح.
- لم يتم رفع أو دمج أو نشر أي كود أو تغيير الحملة. بوابة اعتماد التصميم قائمة كما طلب المالك. لا R01 نهائية قبل أدلة اللعب والأصول والتكامل.
