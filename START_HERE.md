# PROJECT ZERO
اقرأ AGENTS.md والدستور و01_HANDOFF/PROJECT_STATE.json و01_HANDOFF/CURRENT_TASK.md.

هذا الفرع مرشح تكامل DragonWar1 V15، ويضم الألغاز 001–015 داخل المضيف المركزي. توقف التنفيذ عند 015 بطلب المالك؛ لا تتابع 016 تلقائيًا.

ابدأ بملف 01_HANDOFF/DRAGONWAR1_INTEGRATION_HANDOFF.md للاستئناف ونقل سجل Git إلى حساب آخر. سجل الألغاز في 04_PUZZLES/PUZZLE_REGISTRY.json، والتقرير العربي ومصفوفة الاختبارات والأدلة في 09_QA/DRAGONWAR1_REPORT_AR.md و09_QA/DRAGONWAR1_INTEGRATION_MATRIX.json و09_QA/dragonwar1-evidence.

نجح 50 اختبار Node، ووصلت الألغاز الخمسة عشر إلى الفوز من واجهة التطبيق في Chromium واستعادت تقدمها الجزئي بعد إعادة التحميل. بقية الاختبارات غير المنفذة مذكورة صراحة في المصفوفة. هذا ليس اعتمادًا نهائيًا، ولم يُرفع الفرع إلى GitHub أو يُفتح PR بعد بسبب تعذر المصادقة. لا دمج ولا نشر.

للتحقق شغّل npm run test:all، ثم قدّم جذر المشروع عبر HTTP وافتح 03_APPLICATION/index.html.
