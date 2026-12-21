// Fixed legal draws from the native R07 generator; see tests/mini-river-source.mjs.
export const stages = [
 {
  "id": "RIVER-C01",
  "title": "المعبر الأول",
  "items": [
   "wolf",
   "sheep",
   "grass"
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
  "optimal": 7
 },
 {
  "id": "RIVER-C02",
  "title": "بين ضفتين",
  "items": [
   "mouse",
   "fox",
   "hen",
   "dog"
  ],
  "capacity": 2,
  "conflicts": [
   [
    1,
    2
   ],
   [
    1,
    0
   ],
   [
    3,
    2
   ]
  ],
  "optimal": 3
 },
 {
  "id": "RIVER-C03",
  "title": "المقعد الوحيد",
  "items": [
   "dog",
   "wolf",
   "mouse",
   "hen"
  ],
  "capacity": 1,
  "conflicts": [
   [
    1,
    3
   ],
   [
    0,
    3
   ]
  ],
  "optimal": 9
 },
 {
  "id": "RIVER-C04",
  "title": "رحلة المرعى",
  "items": [
   "hen",
   "dog",
   "wolf",
   "grass",
   "sheep"
  ],
  "capacity": 2,
  "conflicts": [
   [
    2,
    4
   ],
   [
    4,
    3
   ],
   [
    2,
    0
   ],
   [
    1,
    0
   ]
  ],
  "optimal": 7
 },
 {
  "id": "RIVER-C05",
  "title": "عند القصب",
  "items": [
   "mouse",
   "hen",
   "cat",
   "cheese",
   "dog"
  ],
  "capacity": 2,
  "conflicts": [
   [
    2,
    0
   ],
   [
    0,
    3
   ],
   [
    4,
    2
   ],
   [
    4,
    1
   ]
  ],
  "optimal": 7
 },
 {
  "id": "RIVER-C06",
  "title": "ركّاب المساء",
  "items": [
   "wolf",
   "mouse",
   "fox",
   "hen",
   "cheese",
   "dog"
  ],
  "capacity": 2,
  "conflicts": [
   [
    1,
    4
   ],
   [
    2,
    3
   ],
   [
    0,
    3
   ],
   [
    2,
    1
   ],
   [
    5,
    3
   ]
  ],
  "optimal": 7
 },
 {
  "id": "RIVER-C07",
  "title": "ربّانة النهر",
  "items": [
   "hen",
   "fox",
   "cat",
   "wolf",
   "dog",
   "corn"
  ],
  "capacity": 2,
  "conflicts": [
   [
    4,
    2
   ],
   [
    0,
    5
   ],
   [
    1,
    0
   ],
   [
    3,
    0
   ],
   [
    4,
    0
   ]
  ],
  "optimal": 7
 }
];
