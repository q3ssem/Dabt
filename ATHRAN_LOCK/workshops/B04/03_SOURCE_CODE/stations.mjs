export default {
  "ml10_10": {
    "stationId": "ml10_10",
    "title": "بوابة القراءة المنفصلة",
    "character": "noha",
    "dialogue": {
      "START": "هذا ليس قلب المدينة. إنه باب القراءة، وله وظيفة مختلفة.",
      "INTERACT": "إن استطاع مفتاح واحد أن يكتب، فقد أعدنا الخطأ نفسه.",
      "ERROR": "افحص الشرط المخالف قبل تثبيت الجسر.",
      "HINT": "اختبر حق القراءة بمفتاح مستقل.",
      "SUCCESS": "فصلنا القراءة عن السيطرة."
    },
    "discovery": "مخطط صلاحيات الورش، لا فتح قلب الحملة.",
    "transition": "مخطط الأذونات يبيّن أن الورشتين تحتاجان ماءً من مسارين منفصلين؛ تتجه نهى إلى القنوات.",
    "dialogueProvenance": {
      "START": "GENESIS",
      "INTERACT": "GENESIS",
      "SUCCESS": "GENESIS",
      "ERROR": "B04 proposed generic fallback; use actual constraint from engine",
      "HINT": "B04 proposed generic fallback; use actual state hint from engine"
    }
  },
  "ml10_11": {
    "stationId": "ml10_11",
    "title": "قنوات الورشتين",
    "character": "noha",
    "dialogue": {
      "START": "لو وصل الماء إلى المخزن، محونا ما نحاول حفظه.",
      "INTERACT": "كمية الماء ثابتة؛ كل زيادة هنا تعني نقصًا هناك.",
      "ERROR": "راجع السعة أو التدفق المخالف.",
      "HINT": "احسب الماء المتبقي بعد الورشة.",
      "SUCCESS": "عادت الورشتان، وبقي السجل جافًا."
    },
    "discovery": "سجل صيانة يشير إلى كهف الجليد.",
    "transition": "يخرج سجل الصيانة من موضع جاف؛ تحمله رواء إلى الممر الجليدي بحذر.",
    "dialogueProvenance": {
      "START": "GENESIS",
      "INTERACT": "GENESIS",
      "SUCCESS": "GENESIS",
      "ERROR": "B04 proposed generic fallback; use actual constraint from engine",
      "HINT": "B04 proposed generic fallback; use actual state hint from engine"
    }
  },
  "ml10_12": {
    "stationId": "ml10_12",
    "title": "طريق السجل الهش",
    "character": "roaa",
    "dialogue": {
      "START": "لا يجوز أن يصبح السجل سببًا في سقوط من يحمله.",
      "INTERACT": "الجليد يتذكر كل مرور. راقبوا الشقوق.",
      "ERROR": "راجع الحمل المتبقي للخلية قبل العبور.",
      "HINT": "احسب طريق العودة مع السجل.",
      "SUCCESS": "نجت الشهادة، وبان ما وقع في الورشة."
    },
    "discovery": "عهد التصحيح وورقة تدريب الحراس.",
    "transition": "تكشف الورقة الناجية تدريبًا قديمًا للحراس؛ تتوقف ورد أمام الحراشف وتقرأ القواعد.",
    "dialogueProvenance": {
      "START": "GENESIS",
      "INTERACT": "GENESIS",
      "SUCCESS": "GENESIS",
      "ERROR": "B04 proposed generic fallback; use actual constraint from engine",
      "HINT": "B04 proposed generic fallback; use actual state hint from engine"
    }
  }
};
