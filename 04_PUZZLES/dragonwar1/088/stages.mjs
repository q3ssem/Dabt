// From sealed ATLAS_R02; original pilot JSON bytes appear below unchanged.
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
}]);
