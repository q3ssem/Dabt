export const STAGES = [
  {
    "id": "RIVER-01",
    "title": "الذئب والخروف والعشب",
    "items": [
      "wolf",
      "sheep",
      "grass"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب"
    ],
    "capacity": 1,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 1
  },
  {
    "id": "RIVER-02",
    "title": "رحلة 02 — 5 عناصر و4 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        3,
        4
      ],
      [
        0,
        4
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 2
  },
  {
    "id": "RIVER-03",
    "title": "رحلة 03 — 5 عناصر و4 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        4,
        1
      ],
      [
        1,
        3
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 3
  },
  {
    "id": "RIVER-04",
    "title": "رحلة 04 — 5 عناصر و5 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        4,
        1
      ],
      [
        3,
        4
      ],
      [
        0,
        4
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 4
  },
  {
    "id": "RIVER-05",
    "title": "رحلة 05 — 5 عناصر و5 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        4,
        1
      ],
      [
        3,
        4
      ],
      [
        3,
        0
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 5
  },
  {
    "id": "RIVER-06",
    "title": "رحلة 06 — 5 عناصر و5 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        4,
        1
      ],
      [
        0,
        4
      ],
      [
        1,
        3
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 6
  },
  {
    "id": "RIVER-07",
    "title": "رحلة 07 — 5 عناصر و6 محظورات",
    "items": [
      "wolf",
      "sheep",
      "dog",
      "hen",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "كلب",
      "دجاجة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        4,
        3
      ],
      [
        4,
        1
      ],
      [
        2,
        4
      ],
      [
        0,
        4
      ],
      [
        0,
        3
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 7
  },
  {
    "id": "RIVER-08",
    "title": "رحلة 08 — 5 عناصر و6 محظورات",
    "items": [
      "wolf",
      "sheep",
      "dog",
      "hen",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "كلب",
      "دجاجة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        4,
        3
      ],
      [
        4,
        1
      ],
      [
        2,
        4
      ],
      [
        0,
        3
      ],
      [
        2,
        0
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 8
  },
  {
    "id": "RIVER-09",
    "title": "رحلة 09 — 6 عناصر و4 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "corn"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ذرة"
    ],
    "capacity": 2,
    "conflicts": [
      [
        1,
        2
      ],
      [
        1,
        5
      ],
      [
        0,
        4
      ],
      [
        3,
        0
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 9
  },
  {
    "id": "RIVER-10",
    "title": "رحلة 10 — 6 عناصر و4 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        1,
        2
      ],
      [
        5,
        4
      ],
      [
        3,
        5
      ],
      [
        0,
        5
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 10
  },
  {
    "id": "RIVER-11",
    "title": "رحلة 11 — 6 عناصر و5 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        5,
        4
      ],
      [
        3,
        5
      ],
      [
        0,
        5
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 11
  },
  {
    "id": "RIVER-12",
    "title": "رحلة 12 — 6 عناصر و5 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        0,
        5
      ],
      [
        0,
        4
      ],
      [
        3,
        0
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 12
  },
  {
    "id": "RIVER-13",
    "title": "رحلة 13 — 6 عناصر و6 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        5,
        1
      ],
      [
        3,
        5
      ],
      [
        1,
        4
      ],
      [
        3,
        0
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 13
  },
  {
    "id": "RIVER-14",
    "title": "رحلة 14 — 6 عناصر و6 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "hen",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "دجاجة",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        5,
        3
      ],
      [
        5,
        1
      ],
      [
        3,
        4
      ],
      [
        0,
        3
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 14
  },
  {
    "id": "RIVER-15",
    "title": "رحلة 15 — 6 عناصر و7 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "hen",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "دجاجة",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        5,
        3
      ],
      [
        5,
        1
      ],
      [
        1,
        4
      ],
      [
        3,
        4
      ],
      [
        0,
        3
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 7,
    "displayOrder": 15
  },
  {
    "id": "RIVER-16",
    "title": "رحلة 16 — 6 عناصر و6 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        5,
        4
      ],
      [
        5,
        1
      ],
      [
        3,
        5
      ],
      [
        0,
        5
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 9,
    "displayOrder": 16
  },
  {
    "id": "RIVER-17",
    "title": "رحلة 17 — 7 عناصر و5 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        6,
        4
      ],
      [
        3,
        6
      ],
      [
        1,
        5
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 9,
    "displayOrder": 17
  },
  {
    "id": "RIVER-18",
    "title": "رحلة 18 — 7 عناصر و6 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        6,
        4
      ],
      [
        6,
        1
      ],
      [
        3,
        6
      ],
      [
        1,
        5
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 9,
    "displayOrder": 18
  },
  {
    "id": "RIVER-19",
    "title": "رحلة 19 — 7 عناصر و6 محظورات",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        6,
        4
      ],
      [
        3,
        6
      ],
      [
        0,
        6
      ],
      [
        1,
        5
      ]
    ],
    "legacyOriginal": false,
    "shortestTrips": 9,
    "displayOrder": 19
  },
  {
    "id": "RIVER-20",
    "title": "حكيم النهر — التحدي الأصلي",
    "items": [
      "wolf",
      "sheep",
      "grass",
      "dog",
      "hen",
      "corn",
      "fox"
    ],
    "labels": [
      "ذئب",
      "خروف",
      "عشب",
      "كلب",
      "دجاجة",
      "ذرة",
      "ثعلب"
    ],
    "capacity": 2,
    "conflicts": [
      [
        0,
        1
      ],
      [
        1,
        2
      ],
      [
        6,
        4
      ],
      [
        6,
        1
      ],
      [
        3,
        6
      ],
      [
        0,
        6
      ],
      [
        1,
        5
      ]
    ],
    "legacyOriginal": true,
    "shortestTrips": 11,
    "displayOrder": 20
  }
];
