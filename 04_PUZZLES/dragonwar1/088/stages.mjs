// Sealed ATLAS_R02 stage JSON payloads, original bytes unmodified.
export const stages=Object.freeze([{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "المنارة",
      "cell": [
        0,
        3
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "البئر",
      "cell": [
        5,
        3
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "قوس الصخر",
      "cell": [
        2,
        3
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "المرصد",
      "cell": [
        3,
        5
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        0,
        0
      ]
    }
  ],
  "clues": [
    {
      "type": "dist_at_least",
      "anchor": [
        0,
        0
      ],
      "anchorIndex": 4,
      "value": 4,
      "textAr": "المسافة إلى الرصيف بخطوات أفقية ورأسية لا تقل عن 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 26
    },
    {
      "type": "dist_at_most",
      "anchor": [
        0,
        3
      ],
      "anchorIndex": 0,
      "value": 4,
      "textAr": "المسافة إلى المنارة بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 21
    },
    {
      "type": "west",
      "anchor": [
        5,
        3
      ],
      "anchorIndex": 1,
      "value": null,
      "textAr": "الكنز يقع غرب البئر؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "candidateCountAlone": 18
    },
    {
      "type": "row_parity",
      "anchor": [
        2,
        3
      ],
      "anchorIndex": 2,
      "value": 0,
      "textAr": "رقم صف الكنز فردي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "candidateCountAlone": 18
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "المسافة إلى الرصيف بخطوات أفقية ورأسية لا تقل عن 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [],
      "action": "inspect",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "المسافة إلى المنارة بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "الكنز يقع غرب البئر؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_2"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "رقم صف الكنز فردي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        2,
        2
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    2,
    2
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 1
  },
  "id": "ATLAS_R01-DESIGN-01",
  "bankId": "ATLAS_R01",
  "titleAr": "جزيرة المنارة الصامتة",
  "order": 1,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "855b25da680621b3883b2b78c49a4d41f0ee8661177a71e3e62d74859e08d6a3"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "صدفة عملاقة",
      "cell": [
        3,
        2
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "عمود اللؤلؤ",
      "cell": [
        3,
        1
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "كهف المحار",
      "cell": [
        3,
        5
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "البئر",
      "cell": [
        4,
        0
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        5,
        5
      ]
    }
  ],
  "clues": [
    {
      "type": "north",
      "anchor": [
        3,
        5
      ],
      "anchorIndex": 2,
      "value": null,
      "textAr": "الكنز يقع شمال كهف المحار؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "candidateCountAlone": 18
    },
    {
      "type": "dist_at_least",
      "anchor": [
        3,
        1
      ],
      "anchorIndex": 1,
      "value": 3,
      "textAr": "المسافة إلى عمود اللؤلؤ بخطوات أفقية ورأسية لا تقل عن 3 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 24
    },
    {
      "type": "row_parity",
      "anchor": [
        3,
        5
      ],
      "anchorIndex": 2,
      "value": 0,
      "textAr": "رقم صف الكنز فردي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "candidateCountAlone": 18
    },
    {
      "type": "dist_at_most",
      "anchor": [
        4,
        0
      ],
      "anchorIndex": 3,
      "value": 4,
      "textAr": "المسافة إلى البئر بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 19
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "الكنز يقع شمال كهف المحار؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "المسافة إلى عمود اللؤلؤ بخطوات أفقية ورأسية لا تقل عن 3 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "رقم صف الكنز فردي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_2",
        "discover_3"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "المسافة إلى البئر بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        0,
        0
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    0,
    0
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 2
  },
  "id": "ATLAS_R01-DESIGN-02",
  "bankId": "ATLAS_R01",
  "titleAr": "خليج الأصداف",
  "order": 2,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "9bf5581d61c0f4575fdd51b6a88b77c49076806733d9b78bdce560512eca4d29"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "الطاحونة",
      "cell": [
        1,
        0
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "مخزن الحبوب",
      "cell": [
        2,
        1
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "البئر",
      "cell": [
        5,
        2
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "قوس الحجر",
      "cell": [
        3,
        0
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        1,
        2
      ]
    }
  ],
  "clues": [
    {
      "type": "nearer",
      "anchor": [
        5,
        2
      ],
      "anchorIndex": 2,
      "value": null,
      "other": [
        3,
        0
      ],
      "otherIndex": 3,
      "textAr": "الكنز أقرب إلى البئر منه إلى قوس الحجر، بعد عد الخطوات الأفقية والرأسية.",
      "candidateCountAlone": 9
    },
    {
      "type": "col_parity",
      "anchor": [
        1,
        2
      ],
      "anchorIndex": 4,
      "value": 1,
      "textAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "candidateCountAlone": 18
    },
    {
      "type": "row_parity",
      "anchor": [
        1,
        2
      ],
      "anchorIndex": 4,
      "value": 0,
      "textAr": "رقم صف الكنز فردي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "candidateCountAlone": 18
    },
    {
      "type": "dist_at_least",
      "anchor": [
        3,
        0
      ],
      "anchorIndex": 3,
      "value": 5,
      "textAr": "المسافة إلى قوس الحجر بخطوات أفقية ورأسية لا تقل عن 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 15
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "الكنز أقرب إلى البئر منه إلى قوس الحجر، بعد عد الخطوات الأفقية والرأسية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [],
      "action": "inspect",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [],
      "action": "inspect",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "رقم صف الكنز فردي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_1",
        "discover_2"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "المسافة إلى قوس الحجر بخطوات أفقية ورأسية لا تقل عن 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        4,
        5
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    4,
    5
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 3
  },
  "id": "ATLAS_R01-DESIGN-03",
  "bankId": "ATLAS_R01",
  "titleAr": "جزيرة طاحونة الريح",
  "order": 3,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "184200328ff8440b564669e7d089f5ad0a16bfba8b05fd24b1affeb38488b4df"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "فرن الخزف",
      "cell": [
        3,
        5
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "بئر الفخار",
      "cell": [
        5,
        0
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "الأعمدة",
      "cell": [
        1,
        4
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "قوس الفسيفساء",
      "cell": [
        3,
        2
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        1,
        3
      ]
    }
  ],
  "clues": [
    {
      "type": "dist_at_most",
      "anchor": [
        5,
        0
      ],
      "anchorIndex": 1,
      "value": 4,
      "textAr": "المسافة إلى بئر الفخار بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 15
    },
    {
      "type": "dist_at_most",
      "anchor": [
        1,
        4
      ],
      "anchorIndex": 2,
      "value": 4,
      "textAr": "المسافة إلى الأعمدة بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 24
    },
    {
      "type": "dist_at_least",
      "anchor": [
        3,
        2
      ],
      "anchorIndex": 3,
      "value": 4,
      "textAr": "المسافة إلى قوس الفسيفساء بخطوات أفقية ورأسية لا تقل عن 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 13
    },
    {
      "type": "nearer",
      "anchor": [
        3,
        2
      ],
      "anchorIndex": 3,
      "value": null,
      "other": [
        1,
        3
      ],
      "otherIndex": 4,
      "textAr": "الكنز أقرب إلى قوس الفسيفساء منه إلى الرصيف، بعد عد الخطوات الأفقية والرأسية.",
      "candidateCountAlone": 21
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "المسافة إلى بئر الفخار بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "المسافة إلى الأعمدة بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [],
      "action": "inspect",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "المسافة إلى قوس الفسيفساء بخطوات أفقية ورأسية لا تقل عن 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_2",
        "discover_3"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "الكنز أقرب إلى قوس الفسيفساء منه إلى الرصيف، بعد عد الخطوات الأفقية والرأسية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        5,
        4
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    5,
    4
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 4
  },
  "id": "ATLAS_R01-DESIGN-04",
  "bankId": "ATLAS_R01",
  "titleAr": "أطلال الفخارين",
  "order": 4,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "ba3431605d334ad65dcf69fbc41c95549ad19546709fb4cd8c11bee8d3256915"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "شجرة القرم",
      "cell": [
        5,
        5
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "الجسر الخشبي",
      "cell": [
        2,
        0
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "بئر الجذور",
      "cell": [
        0,
        5
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "الصخرة",
      "cell": [
        2,
        4
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        0,
        1
      ]
    }
  ],
  "clues": [
    {
      "type": "dist_at_most",
      "anchor": [
        0,
        5
      ],
      "anchorIndex": 2,
      "value": 5,
      "textAr": "المسافة إلى بئر الجذور بخطوات أفقية ورأسية لا تزيد على 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 21
    },
    {
      "type": "dist_at_most",
      "anchor": [
        2,
        0
      ],
      "anchorIndex": 1,
      "value": 3,
      "textAr": "المسافة إلى الجسر الخشبي بخطوات أفقية ورأسية لا تزيد على 3 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 15
    },
    {
      "type": "dist_at_least",
      "anchor": [
        0,
        5
      ],
      "anchorIndex": 2,
      "value": 5,
      "textAr": "المسافة إلى بئر الجذور بخطوات أفقية ورأسية لا تقل عن 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 21
    },
    {
      "type": "col_parity",
      "anchor": [
        0,
        5
      ],
      "anchorIndex": 2,
      "value": 1,
      "textAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "candidateCountAlone": 18
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "المسافة إلى بئر الجذور بخطوات أفقية ورأسية لا تزيد على 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "المسافة إلى الجسر الخشبي بخطوات أفقية ورأسية لا تزيد على 3 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [
        "discover_2"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "المسافة إلى بئر الجذور بخطوات أفقية ورأسية لا تقل عن 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [],
      "action": "inspect",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        1,
        1
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    1,
    1
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 5
  },
  "id": "ATLAS_R01-DESIGN-05",
  "bankId": "ATLAS_R01",
  "titleAr": "جزيرة القرم",
  "order": 5,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "a272242c5505dcde0645ab18acd1a84faf8ce325ad9f445640ef1025b11135dc"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "قبة المرصد",
      "cell": [
        3,
        2
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "المزولة",
      "cell": [
        5,
        1
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "البئر",
      "cell": [
        1,
        3
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "قوس النجوم",
      "cell": [
        0,
        5
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        3,
        0
      ]
    }
  ],
  "clues": [
    {
      "type": "dist_at_most",
      "anchor": [
        3,
        0
      ],
      "anchorIndex": 4,
      "value": 4,
      "textAr": "المسافة إلى الرصيف بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 21
    },
    {
      "type": "col_parity",
      "anchor": [
        3,
        0
      ],
      "anchorIndex": 4,
      "value": 1,
      "textAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "candidateCountAlone": 18
    },
    {
      "type": "dist_at_most",
      "anchor": [
        0,
        5
      ],
      "anchorIndex": 3,
      "value": 4,
      "textAr": "المسافة إلى قوس النجوم بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 15
    },
    {
      "type": "south",
      "anchor": [
        1,
        3
      ],
      "anchorIndex": 2,
      "value": null,
      "textAr": "الكنز يقع جنوب البئر؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "candidateCountAlone": 24
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "المسافة إلى الرصيف بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [],
      "action": "inspect",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [
        "discover_1",
        "discover_2"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "المسافة إلى قوس النجوم بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "الكنز يقع جنوب البئر؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        2,
        3
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    2,
    3
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 6
  },
  "id": "ATLAS_R01-DESIGN-06",
  "bankId": "ATLAS_R01",
  "titleAr": "مرصد النجوم الغارق",
  "order": 6,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "82d92a9a4731d7b7bc92244f71c3524a90bec2b1002e25afb0a0b8d93647fe8a"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "بلورة كبيرة",
      "cell": [
        3,
        4
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "كهف البلور",
      "cell": [
        0,
        5
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "البئر",
      "cell": [
        5,
        5
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "القوس",
      "cell": [
        5,
        1
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        1,
        2
      ]
    }
  ],
  "clues": [
    {
      "type": "col_parity",
      "anchor": [
        5,
        1
      ],
      "anchorIndex": 3,
      "value": 0,
      "textAr": "رقم عمود الكنز فردي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "candidateCountAlone": 18
    },
    {
      "type": "south",
      "anchor": [
        3,
        4
      ],
      "anchorIndex": 0,
      "value": null,
      "textAr": "الكنز يقع جنوب بلورة كبيرة؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "candidateCountAlone": 12
    },
    {
      "type": "row_parity",
      "anchor": [
        3,
        4
      ],
      "anchorIndex": 0,
      "value": 1,
      "textAr": "رقم صف الكنز زوجي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "candidateCountAlone": 18
    },
    {
      "type": "nearer",
      "anchor": [
        5,
        5
      ],
      "anchorIndex": 2,
      "value": null,
      "other": [
        5,
        1
      ],
      "otherIndex": 3,
      "textAr": "الكنز أقرب إلى البئر منه إلى القوس، بعد عد الخطوات الأفقية والرأسية.",
      "candidateCountAlone": 12
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "رقم عمود الكنز فردي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "الكنز يقع جنوب بلورة كبيرة؛ المقارنة تكون بين الصفوف للشمال والجنوب، وبين الأعمدة للشرق والغرب.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "رقم صف الكنز زوجي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_3"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "الكنز أقرب إلى البئر منه إلى القوس، بعد عد الخطوات الأفقية والرأسية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        5,
        4
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    5,
    4
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 7
  },
  "id": "ATLAS_R01-DESIGN-07",
  "bankId": "ATLAS_R01",
  "titleAr": "هضبة البلورات",
  "order": 7,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "62473731e4569777f8df371097d43974a4610b7c5b580cc744f376c068e8ccef"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "تمثال الحوت",
      "cell": [
        5,
        0
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "قوس الأضلاع",
      "cell": [
        0,
        5
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "البئر",
      "cell": [
        4,
        4
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "المنارة",
      "cell": [
        0,
        2
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        2,
        4
      ]
    }
  ],
  "clues": [
    {
      "type": "col_parity",
      "anchor": [
        4,
        4
      ],
      "anchorIndex": 2,
      "value": 1,
      "textAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "candidateCountAlone": 18
    },
    {
      "type": "dist_at_least",
      "anchor": [
        0,
        5
      ],
      "anchorIndex": 1,
      "value": 6,
      "textAr": "المسافة إلى قوس الأضلاع بخطوات أفقية ورأسية لا تقل عن 6 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 15
    },
    {
      "type": "dist_at_most",
      "anchor": [
        4,
        4
      ],
      "anchorIndex": 2,
      "value": 4,
      "textAr": "المسافة إلى البئر بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 24
    },
    {
      "type": "nearer",
      "anchor": [
        2,
        4
      ],
      "anchorIndex": 4,
      "value": null,
      "other": [
        5,
        0
      ],
      "otherIndex": 0,
      "textAr": "الكنز أقرب إلى الرصيف منه إلى تمثال الحوت، بعد عد الخطوات الأفقية والرأسية.",
      "candidateCountAlone": 24
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "رقم عمود الكنز زوجي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [],
      "action": "inspect",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "المسافة إلى قوس الأضلاع بخطوات أفقية ورأسية لا تقل عن 6 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [
        "discover_2"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "المسافة إلى البئر بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_1",
        "discover_3"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "الكنز أقرب إلى الرصيف منه إلى تمثال الحوت، بعد عد الخطوات الأفقية والرأسية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        4,
        3
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    4,
    3
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 8
  },
  "id": "ATLAS_R01-DESIGN-08",
  "bankId": "ATLAS_R01",
  "titleAr": "مرفأ الحوت الحجري",
  "order": 8,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "870cfa3342d9a17b2ecb12b11a0e05ccc85ed1ba26b5235690089af6be3f5fbf"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "برج الجرس",
      "cell": [
        1,
        2
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "قوس الأجراس",
      "cell": [
        3,
        4
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "البئر",
      "cell": [
        4,
        0
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "المخزن",
      "cell": [
        0,
        4
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        2,
        0
      ]
    }
  ],
  "clues": [
    {
      "type": "row_parity",
      "anchor": [
        2,
        0
      ],
      "anchorIndex": 4,
      "value": 1,
      "textAr": "رقم صف الكنز زوجي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "candidateCountAlone": 18
    },
    {
      "type": "col_parity",
      "anchor": [
        1,
        2
      ],
      "anchorIndex": 0,
      "value": 0,
      "textAr": "رقم عمود الكنز فردي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "candidateCountAlone": 18
    },
    {
      "type": "dist_at_least",
      "anchor": [
        1,
        2
      ],
      "anchorIndex": 0,
      "value": 5,
      "textAr": "المسافة إلى برج الجرس بخطوات أفقية ورأسية لا تقل عن 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 9
    },
    {
      "type": "nearer",
      "anchor": [
        0,
        4
      ],
      "anchorIndex": 3,
      "value": null,
      "other": [
        2,
        0
      ],
      "otherIndex": 4,
      "textAr": "الكنز أقرب إلى المخزن منه إلى الرصيف، بعد عد الخطوات الأفقية والرأسية.",
      "candidateCountAlone": 15
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "رقم صف الكنز زوجي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "رقم عمود الكنز فردي. ترقيم الأعمدة يبدأ من ١ عند الغرب.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [],
      "action": "inspect",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "المسافة إلى برج الجرس بخطوات أفقية ورأسية لا تقل عن 5 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "الكنز أقرب إلى المخزن منه إلى الرصيف، بعد عد الخطوات الأفقية والرأسية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        5,
        4
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    5,
    4
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 9
  },
  "id": "ATLAS_R01-DESIGN-09",
  "bankId": "ATLAS_R01",
  "titleAr": "جزيرة الأجراس",
  "order": 9,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "bdddb6db89b50a426cb6d94691b6c2d17be550f8de188f04f457f444fd85c879"
},
{
  "kind": "interactive_discovery_map",
  "board": {
    "rows": 6,
    "cols": 6,
    "north": "top",
    "west": "left",
    "liveLabels": "One-based display; zero-based data. RTL must not mirror geometry."
  },
  "landmarks": [
    {
      "id": "landmark_1",
      "nameAr": "قوس التاج",
      "cell": [
        0,
        3
      ]
    },
    {
      "id": "landmark_2",
      "nameAr": "مرصد التاج",
      "cell": [
        0,
        0
      ]
    },
    {
      "id": "landmark_3",
      "nameAr": "البئر",
      "cell": [
        2,
        5
      ]
    },
    {
      "id": "landmark_4",
      "nameAr": "الأعمدة الملكية",
      "cell": [
        1,
        1
      ]
    },
    {
      "id": "landmark_5",
      "nameAr": "الرصيف",
      "cell": [
        4,
        4
      ]
    }
  ],
  "clues": [
    {
      "type": "dist_at_most",
      "anchor": [
        0,
        0
      ],
      "anchorIndex": 1,
      "value": 4,
      "textAr": "المسافة إلى مرصد التاج بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 15
    },
    {
      "type": "dist_at_least",
      "anchor": [
        0,
        3
      ],
      "anchorIndex": 0,
      "value": 4,
      "textAr": "المسافة إلى قوس التاج بخطوات أفقية ورأسية لا تقل عن 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 21
    },
    {
      "type": "row_parity",
      "anchor": [
        0,
        3
      ],
      "anchorIndex": 0,
      "value": 1,
      "textAr": "رقم صف الكنز زوجي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "candidateCountAlone": 18
    },
    {
      "type": "dist_at_most",
      "anchor": [
        0,
        3
      ],
      "anchorIndex": 0,
      "value": 4,
      "textAr": "المسافة إلى قوس التاج بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "candidateCountAlone": 21
    }
  ],
  "discoveries": [
    {
      "id": "discover_1",
      "landmarkIndex": 0,
      "requires": [],
      "action": "inspect",
      "clueIndex": 0,
      "titleAr": "دفتر الساحل",
      "resultAr": "المسافة إلى مرصد التاج بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "افحص المعلم لقراءة القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_2",
      "landmarkIndex": 1,
      "requires": [
        "discover_1"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 1,
      "titleAr": "نقش الاتجاهات",
      "resultAr": "المسافة إلى قوس التاج بخطوات أفقية ورأسية لا تقل عن 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_3",
      "landmarkIndex": 2,
      "requires": [
        "discover_1",
        "discover_2"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 2,
      "titleAr": "شاهد المسافات",
      "resultAr": "رقم صف الكنز زوجي. ترقيم الصفوف يبدأ من ١ عند الشمال.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "discover_4",
      "landmarkIndex": 3,
      "requires": [
        "discover_1",
        "discover_3"
      ],
      "action": "apply_recorded_discovery",
      "clueIndex": 3,
      "titleAr": "سجل الموقع",
      "resultAr": "المسافة إلى قوس التاج بخطوات أفقية ورأسية لا تزيد على 4 خطوات؛ لا نحسب الخطوات القطرية.",
      "interactionAr": "قارن الاكتشاف المسجل بهذا المعلم لإظهار القرينة.",
      "reusableDiscovery": true
    },
    {
      "id": "assemble",
      "landmarkIndex": 4,
      "requires": [
        "discover_1",
        "discover_2",
        "discover_3",
        "discover_4"
      ],
      "action": "assemble_notebook",
      "titleAr": "مطابقة الاكتشافات",
      "resultAr": "أصبحت القرائن الأربع متاحة. حدد الخانة التي تحققها جميعًا."
    },
    {
      "id": "dig",
      "requires": [
        "assemble"
      ],
      "action": "choose_map_cell",
      "titleAr": "موضع الحفر",
      "successCell": [
        1,
        0
      ],
      "wrongCell": "لا تستهلك أداة ولا تمسح اكتشافًا؛ اعرض رسالة موضعية دون كشف الإجابة."
    }
  ],
  "startVisible": [
    "landmark_1",
    "landmark_2",
    "landmark_3",
    "landmark_4",
    "landmark_5"
  ],
  "treasureCell": [
    1,
    0
  ],
  "digRequires": [
    "assemble"
  ],
  "discoveryCountBeforeTreasure": 5,
  "inventoryPolicy": "Discoveries are persistent reusable evidence; no consumable keys, no hidden pixel hunting.",
  "difficulty": {
    "requiredClues": 4,
    "treasureCandidates": 1,
    "eachClueNecessary": true,
    "causalPattern": 10
  },
  "id": "ATLAS_R01-DESIGN-10",
  "bankId": "ATLAS_R01",
  "titleAr": "أرخبيل التاج المفقود",
  "order": 10,
  "timer": false,
  "catalogueEnabled": false,
  "productionApproved": false,
  "requiresCandidateImplementation": true,
  "verificationScope": "OFFLINE_DESIGN_MODEL_NOT_APPLICATION_ENGINE",
  "designSHA256": "ee1d2fe2fc72d4c3995056983f9165d9de303bfa8a79e177fd59d4a65c7db20b"
}]);
