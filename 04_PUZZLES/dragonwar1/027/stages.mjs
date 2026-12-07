export default [
  {
    "stageId": "pz_door-01",
    "original": false,
    "derivedFromOriginal": false,
    "difficultyBand": 1,
    "definition": {
      "rules": [
        [
          "ref",
          1
        ],
        [
          "door",
          3
        ],
        [
          "door",
          2
        ]
      ],
      "inscriptions": [
        "النقش ٢ صادق",
        "الكنز خلف الباب ٣",
        "الكنز خلف الباب ٢"
      ],
      "requiredTrue": 1,
      "doors": 3
    },
    "displayOrder": 1
  },
  {
    "stageId": "pz_door-02",
    "original": false,
    "derivedFromOriginal": false,
    "difficultyBand": 1,
    "definition": {
      "rules": [
        [
          "not",
          [
            "door",
            2
          ]
        ],
        [
          "door",
          1
        ],
        [
          "ref",
          1
        ]
      ],
      "inscriptions": [
        "ليس صحيحًا أن (الكنز خلف الباب ٢)",
        "الكنز خلف الباب ١",
        "النقش ٢ صادق"
      ],
      "requiredTrue": 1,
      "doors": 3
    },
    "displayOrder": 2
  },
  {
    "stageId": "pz_door-06",
    "original": false,
    "derivedFromOriginal": false,
    "difficultyBand": 2,
    "definition": {
      "rules": [
        [
          "eq",
          [
            "ref",
            1
          ],
          [
            "door",
            2
          ]
        ],
        [
          "door",
          2
        ],
        [
          "door",
          1
        ]
      ],
      "inscriptions": [
        "العبارتان (النقش ٢ صادق) و(الكنز خلف الباب ٢) لهما الصدق نفسه",
        "الكنز خلف الباب ٢",
        "الكنز خلف الباب ١"
      ],
      "requiredTrue": 1,
      "doors": 3
    },
    "displayOrder": 3
  },
  {
    "stageId": "pz_door-11",
    "original": false,
    "derivedFromOriginal": false,
    "difficultyBand": 3,
    "definition": {
      "rules": [
        [
          "not",
          [
            "ref",
            1
          ]
        ],
        [
          "and",
          [
            "ref",
            2
          ],
          [
            "door",
            3
          ]
        ],
        [
          "eq",
          [
            "eq",
            [
              "door",
              2
            ],
            [
              "ref",
              1
            ]
          ],
          [
            "door",
            1
          ]
        ]
      ],
      "inscriptions": [
        "ليس صحيحًا أن (النقش ٢ صادق)",
        "(النقش ٣ صادق) و(الكنز خلف الباب ٣) معًا",
        "العبارتان (العبارتان (الكنز خلف الباب ٢) و(النقش ٢ صادق) لهما الصدق نفسه) و(الكنز خلف الباب ١) لهما الصدق نفسه"
      ],
      "requiredTrue": 1,
      "doors": 3
    },
    "displayOrder": 4
  },
  {
    "stageId": "pz_door:R02:12",
    "original": false,
    "derivedFromOriginal": false,
    "difficultyBand": 3,
    "definition": {
      "rules": [
        [
          "not",
          [
            "ref",
            2
          ]
        ],
        [
          "not",
          [
            "door",
            2
          ]
        ],
        [
          "and",
          [
            "door",
            3
          ],
          [
            "ref",
            0
          ]
        ]
      ],
      "inscriptions": [
        "النقش الثالث كاذب.",
        "الكنز ليس خلف الباب الثاني.",
        "الكنز خلف الباب الثالث، والنقش الأول صادق."
      ],
      "requiredTrue": 1,
      "doors": 3
    },
    "supersedes": "pz_door-12",
    "displayOrder": 5
  },
  {
    "stageId": "pz_door:R02:13",
    "original": false,
    "derivedFromOriginal": false,
    "difficultyBand": 4,
    "definition": {
      "rules": [
        [
          "not",
          [
            "and",
            [
              "ref",
              1
            ],
            [
              "door",
              3
            ]
          ]
        ],
        [
          "not",
          [
            "door",
            2
          ]
        ],
        [
          "not",
          [
            "ref",
            0
          ]
        ]
      ],
      "inscriptions": [
        "لا يمكن أن يكون النقش الثاني صادقًا والكنز خلف الباب الثالث في الوقت نفسه.",
        "الكنز ليس خلف الباب الثاني.",
        "النقش الأول كاذب."
      ],
      "requiredTrue": 1,
      "doors": 3
    },
    "supersedes": "pz_door-13",
    "displayOrder": 6
  },
  {
    "stageId": "pz_door-20",
    "original": true,
    "derivedFromOriginal": false,
    "difficultyBand": 5,
    "definition": {
      "rules": [
        [
          "xor",
          [
            "door",
            1
          ],
          [
            "ref",
            1
          ]
        ],
        [
          "and",
          [
            "not",
            [
              "door",
              3
            ]
          ],
          [
            "ref",
            2
          ]
        ],
        [
          "and",
          [
            "eq",
            [
              "ref",
              0
            ],
            [
              "ref",
              1
            ]
          ],
          [
            "not",
            [
              "door",
              3
            ]
          ]
        ]
      ],
      "inscriptions": [
        "واحد فقط صحيح: الكنز خلف الباب ١، أو النقش الثاني صادق.",
        "الكنز ليس خلف الباب ٣، والنقش الثالث صادق.",
        "النقشان الأول والثاني لهما الصدق نفسه، والكنز ليس خلف الباب ٣."
      ],
      "requiredTrue": 1,
      "doors": 3
    },
    "displayOrder": 7
  }
];
