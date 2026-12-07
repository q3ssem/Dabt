export const stages = [
  {
    "id": "VALVE-01",
    "start": [
      4,
      4,
      7,
      8
    ],
    "maxRate": 6,
    "tankCapacity": 10,
    "relations": [
      [
        0,
        1,
        -6
      ],
      [
        2,
        3,
        3
      ],
      [
        1,
        3,
        1
      ]
    ],
    "totalFlow": 9,
    "legacyOriginal": false,
    "minimumDialTurns": 6
  },
  {
    "id": "VALVE-R02-01",
    "title": "ميزان الضفتين",
    "start": [
      3,
      6,
      4,
      3
    ],
    "maxRate": 6,
    "tankCapacity": 10,
    "constraintSchema": "linear-v2",
    "constraints": [
      {
        "domain": "level",
        "coefficients": [
          1,
          1,
          0,
          0
        ],
        "equals": 3
      },
      {
        "domain": "level",
        "coefficients": [
          0,
          1,
          -1,
          0
        ],
        "equals": -6
      },
      {
        "domain": "rate",
        "coefficients": [
          1,
          -1,
          0,
          0
        ],
        "equals": -6
      },
      {
        "domain": "rate",
        "coefficients": [
          0,
          0,
          1,
          1
        ],
        "equals": 4
      }
    ],
    "legacyOriginal": false,
    "minimumDialTurns": 4,
    "clueText": [
      "مجموع منسوبي الخزانين أ وب يساوي ٣.",
      "منسوب الخزان ج يزيد على ب بمقدار ٦.",
      "تدفق الصمام ب يزيد على تدفق الصمام أ بمقدار ٦.",
      "مجموع تدفقي الصمامين ج ود يساوي ٤."
    ]
  },
  {
    "id": "VALVE-R02-03",
    "title": "ممر الضغط",
    "start": [
      3,
      4,
      7,
      2
    ],
    "maxRate": 6,
    "tankCapacity": 10,
    "constraintSchema": "linear-v2",
    "constraints": [
      {
        "domain": "level",
        "coefficients": [
          1,
          0,
          -1,
          0
        ],
        "equals": -7
      },
      {
        "domain": "level",
        "coefficients": [
          0,
          1,
          0,
          -1
        ],
        "equals": 1
      },
      {
        "domain": "rate",
        "coefficients": [
          1,
          0,
          1,
          0
        ],
        "equals": 3
      },
      {
        "domain": "rate",
        "coefficients": [
          0,
          1,
          0,
          1
        ],
        "equals": 2
      }
    ],
    "legacyOriginal": false,
    "minimumDialTurns": 5,
    "clueText": [
      "منسوب الخزان ج يزيد على أ بمقدار ٧.",
      "منسوب الخزان ب يزيد على د بمقدار ١.",
      "مجموع تدفقي الصمامين أ وج يساوي ٣.",
      "مجموع تدفقي الصمامين ب ود يساوي ٢."
    ]
  },
  {
    "id": "VALVE-R02-02",
    "title": "نبض المضخة",
    "start": [
      6,
      3,
      8,
      7
    ],
    "maxRate": 6,
    "tankCapacity": 10,
    "constraintSchema": "linear-v2",
    "constraints": [
      {
        "domain": "level",
        "coefficients": [
          1,
          0,
          0,
          0
        ],
        "equals": 6
      },
      {
        "domain": "level",
        "coefficients": [
          0,
          0,
          0,
          1
        ],
        "equals": 6
      },
      {
        "domain": "rate",
        "coefficients": [
          1,
          1,
          1,
          1
        ],
        "equals": 11
      },
      {
        "domain": "rate",
        "coefficients": [
          0,
          1,
          0,
          -2
        ],
        "equals": -8
      }
    ],
    "legacyOriginal": false,
    "minimumDialTurns": 9,
    "clueText": [
      "منسوب الخزان أ يساوي ٦.",
      "منسوب الخزان د يساوي ٦.",
      "مجموع تدفقات الصمامات الأربعة يساوي ١١.",
      "ضعف تدفق الصمام د يزيد على تدفق الصمام ب بمقدار ٨."
    ]
  },
  {
    "id": "VALVE-10",
    "start": [
      4,
      9,
      3,
      6
    ],
    "maxRate": 6,
    "tankCapacity": 10,
    "relations": [
      [
        0,
        1,
        2
      ],
      [
        2,
        3,
        2
      ],
      [
        1,
        3,
        1
      ]
    ],
    "totalFlow": 12,
    "legacyOriginal": true,
    "minimumDialTurns": 8
  }
];
