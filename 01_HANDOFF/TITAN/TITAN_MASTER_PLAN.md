# TITAN — الخطة الهندسية الرئيسية
الفرع: `titan/r04-complete-engineering` (متفرع من `project-zero-v6` عند 5d9e790). لا تعديل لـmain ولا للرابط التجريبي الدائم ولا لفرع R03.

## مبدأ الحالات
وجود الكود ≠ نجاح معزول ≠ ربط فعلي ≠ اختبار محتوى حقيقي ≠ اعتماد المالك. الحالات المستخدمة: PLANNED، IN_PROGRESS، IMPLEMENTED، CI_PASS_ISOLATED، INTEGRATED، INTEGRATION_QA_PASS، BLOCKED، READY_FOR_OWNER_REVIEW، OWNER_APPROVED (للمالك فقط)، DEFERRED_OWNER.
- IMPLEMENTED: كود + اختبارات ناجحة محليًا، CI لم يُقرأ بعد.
- CI_PASS_ISOLATED: نجاح GitHub Actions مثبت برقم run.

## ترتيب التنفيذ
1. R04.10 الاستبدال النظيف — **IMPLEMENTED** (هذه الدفعة).
2. R04.11 Asset Tracker بماسح مراجع حقيقي (JS imports، CSS url، بيانات المراحل) — يفك قيد `referenceScan: NOT_EXECUTED` في أداة التغليف.
3. R04.12 Package Manager: سجل الاعتماد، مفاتيح الميزات، مصفوفة التوافق فوق package-slot.
4. R04.13 عزل CSS والأعطال → R04.14 offline → R04.15–18 بوابات الجودة.
5. الحزم 7–10 (اللغات، المكونات، الإعدادات، التلميحات، النسخ الاحتياطي، التوافق، الأجهزة). R04.31 مؤجلة رسميًا.
6. الحزم 11–13 (Engine SDK، Story SDK، Creation Studio) مع تجربتي القبول الإلزاميتين.
7. أول ربط فعلي بمحتوى حقيقي: تغليف محرك مرشح واحد (الأنابيب أو مواقف السيارات حسب السياسة) كحزمة manifest، وتشغيل الاستبدال عليه في المتصفحين. هذا شرط INTEGRATED لـR04.10.

## سجلات TITAN
TITAN_PROGRESS.json، TITAN_ENVIRONMENT_AUDIT.md، TITAN_TEST_MATRIX.json، TITAN_DEFECT_REGISTER.json، TITAN_COMPATIBILITY_MATRIX.json موجودة. TITAN_ASSET_REGISTRY.json يُنشأ مع R04.11، وTITAN_RELEASE_READINESS.md وTITAN_FINAL_HANDOVER.md عند اكتمال المراحل.
