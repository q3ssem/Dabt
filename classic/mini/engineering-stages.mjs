// Stage layouts only. Proofs and solutions are intentionally outside the runtime.
const stages = {
  "parking": [
    {
      "id": "PARK-X-01",
      "title": "رصيف الصيّادين",
      "titleAr": "رصيف الصيّادين",
      "brief": "افرغ الممر بتحريك العربات القصيرة حول الشاحنة عند البوابة.",
      "engineering": {
        "tone": 1,
        "label": "عنبر",
        "level": "تمهيدي"
      },
      "boardSize": 6,
      "cars": [
        [
          2,
          1,
          2,
          0,
          "red"
        ],
        [
          1,
          5,
          2,
          1,
          "gold"
        ],
        [
          1,
          4,
          2,
          1,
          "teal"
        ],
        [
          4,
          1,
          2,
          1,
          "gold"
        ],
        [
          0,
          3,
          2,
          0,
          "teal"
        ],
        [
          5,
          2,
          2,
          0,
          "purple"
        ],
        [
          2,
          3,
          3,
          1,
          "gold"
        ],
        [
          0,
          0,
          2,
          0,
          "gold"
        ]
      ]
    },
    {
      "id": "PARK-X-02",
      "title": "قافلة المؤن",
      "titleAr": "قافلة المؤن",
      "brief": "حرّك عربات المؤن أولًا لتفتح مسارًا للشاحنة التي تحجب المخرج.",
      "engineering": {
        "tone": 2,
        "label": "بحر",
        "level": "متوسط"
      },
      "boardSize": 6,
      "cars": [
        [
          2,
          0,
          2,
          0,
          "red"
        ],
        [
          1,
          5,
          2,
          1,
          "gold"
        ],
        [
          1,
          3,
          2,
          1,
          "teal"
        ],
        [
          1,
          4,
          3,
          1,
          "gold"
        ],
        [
          3,
          3,
          2,
          1,
          "teal"
        ],
        [
          0,
          2,
          3,
          0,
          "purple"
        ],
        [
          5,
          2,
          2,
          0,
          "teal"
        ],
        [
          5,
          4,
          2,
          0,
          "teal"
        ],
        [
          0,
          0,
          2,
          1,
          "purple"
        ],
        [
          4,
          0,
          2,
          1,
          "gold"
        ]
      ]
    },
    {
      "id": "PARK-X-03",
      "title": "أزقة الحاويات",
      "titleAr": "أزقة الحاويات",
      "brief": "هيّئ مساحة مؤقتة بين الشاحنات قبل تحرير الصف الأوسط.",
      "engineering": {
        "tone": 3,
        "label": "حجر",
        "level": "متقدم"
      },
      "boardSize": 6,
      "cars": [
        [
          2,
          1,
          2,
          0,
          "red"
        ],
        [
          1,
          5,
          3,
          1,
          "gold"
        ],
        [
          1,
          3,
          2,
          1,
          "gold"
        ],
        [
          1,
          4,
          2,
          1,
          "teal"
        ],
        [
          2,
          0,
          2,
          1,
          "teal"
        ],
        [
          4,
          2,
          2,
          1,
          "teal"
        ],
        [
          4,
          1,
          2,
          1,
          "gold"
        ],
        [
          0,
          3,
          2,
          0,
          "teal"
        ],
        [
          3,
          3,
          2,
          1,
          "gold"
        ],
        [
          4,
          4,
          2,
          0,
          "purple"
        ],
        [
          4,
          0,
          2,
          1,
          "purple"
        ]
      ]
    },
    {
      "id": "PARK-X-04",
      "title": "المرفأ عند الغروب",
      "titleAr": "المرفأ عند الغروب",
      "brief": "أعد ترتيب الساحة على دفعتين لتصل الحمراء إلى المخرج.",
      "engineering": {
        "tone": 4,
        "label": "غروب",
        "level": "خبير"
      },
      "boardSize": 6,
      "cars": [
        [
          2,
          0,
          2,
          0,
          "red"
        ],
        [
          1,
          4,
          2,
          1,
          "gold"
        ],
        [
          0,
          5,
          3,
          1,
          "purple"
        ],
        [
          2,
          3,
          2,
          1,
          "gold"
        ],
        [
          1,
          2,
          3,
          1,
          "gold"
        ],
        [
          5,
          2,
          2,
          0,
          "purple"
        ],
        [
          0,
          0,
          2,
          1,
          "purple"
        ],
        [
          4,
          2,
          3,
          0,
          "teal"
        ],
        [
          3,
          0,
          2,
          0,
          "gold"
        ],
        [
          5,
          0,
          2,
          0,
          "purple"
        ],
        [
          0,
          1,
          2,
          1,
          "teal"
        ],
        [
          0,
          2,
          2,
          0,
          "gold"
        ]
      ]
    }
  ],
  "pipes": [
    {
      "id": "PIPE-X-01",
      "title": "عين السرو",
      "titleAr": "عين السرو",
      "brief": "ابحث عن أطراف الأنابيب التي تواجه سور العين.",
      "engineering": {
        "tone": 1,
        "label": "سرو",
        "level": "تمهيدي"
      },
      "w": 5,
      "h": 5,
      "src": 12,
      "initial": [
        4,
        4,
        12,
        10,
        8,
        3,
        7,
        12,
        12,
        4,
        1,
        11,
        14,
        15,
        6,
        8,
        12,
        1,
        7,
        8,
        8,
        14,
        5,
        14,
        2
      ]
    },
    {
      "id": "PIPE-X-02",
      "title": "ساقيتا الحي",
      "titleAr": "ساقيتا الحي",
      "brief": "وصل ضفتي الورشة من خلال المعبر الوحيد في الوسط.",
      "engineering": {
        "tone": 2,
        "label": "طين",
        "level": "متوسط"
      },
      "w": 6,
      "h": 5,
      "src": 13,
      "initial": [
        8,
        6,
        2,
        4,
        7,
        8,
        6,
        7,
        1,
        4,
        9,
        3,
        12,
        15,
        13,
        11,
        5,
        7,
        4,
        5,
        8,
        1,
        6,
        12,
        1,
        13,
        10,
        5,
        11,
        4
      ]
    },
    {
      "id": "PIPE-X-03",
      "title": "مفارق النحاس",
      "titleAr": "مفارق النحاس",
      "brief": "وازن اتصال الفروع العليا والسفلى عند الوصلات المشتركة.",
      "engineering": {
        "tone": 3,
        "label": "نحاس",
        "level": "متقدم"
      },
      "w": 6,
      "h": 6,
      "src": 20,
      "initial": [
        6,
        12,
        4,
        5,
        6,
        8,
        8,
        5,
        12,
        2,
        7,
        6,
        8,
        11,
        15,
        5,
        14,
        4,
        9,
        12,
        5,
        1,
        6,
        2,
        10,
        3,
        15,
        5,
        6,
        10,
        4,
        4,
        7,
        5,
        5,
        3
      ]
    },
    {
      "id": "PIPE-X-04",
      "title": "حدائق السبع قنوات",
      "titleAr": "حدائق السبع قنوات",
      "brief": "ثبّت أطراف الحواف أولًا، ثم اختر حول المنبع الوصلات التي تُبقي الشبكة كلها متصلة.",
      "engineering": {
        "tone": 4,
        "label": "بلل",
        "level": "خبير"
      },
      "w": 7,
      "h": 7,
      "src": 24,
      "initial": [
        1,
        5,
        14,
        14,
        8,
        6,
        6,
        4,
        9,
        6,
        14,
        4,
        10,
        8,
        3,
        13,
        8,
        5,
        9,
        14,
        2,
        6,
        12,
        6,
        13,
        14,
        7,
        6,
        9,
        6,
        8,
        14,
        2,
        1,
        1,
        9,
        12,
        8,
        6,
        5,
        11,
        2,
        12,
        10,
        7,
        5,
        10,
        13,
        8
      ]
    }
  ],
  "wind": [
    {
      "id": "WIND-X-01",
      "title": "أشرعة الصباح",
      "titleAr": "أشرعة الصباح",
      "brief": "ابدأ باتباع الختم الأقرب ثم عدّل مسار الطائرة إلى باب البريد.",
      "engineering": {
        "tone": 1,
        "label": "صباح",
        "level": "تمهيدي"
      },
      "rows": 6,
      "cols": 6,
      "start": {
        "cell": [
          5,
          1
        ],
        "heading": "E"
      },
      "windVanes": [
        {
          "id": "1",
          "cell": [
            5,
            5
          ],
          "initialHeading": "W"
        },
        {
          "id": "2",
          "cell": [
            1,
            5
          ],
          "initialHeading": "E"
        },
        {
          "id": "3",
          "cell": [
            1,
            2
          ],
          "initialHeading": "W"
        }
      ],
      "obstacles": [
        {
          "cell": [
            3,
            1
          ],
          "art": "obstacle_a"
        },
        {
          "cell": [
            1,
            0
          ],
          "art": "obstacle_b"
        }
      ],
      "stamps": [
        {
          "id": "sun",
          "cell": [
            5,
            4
          ]
        },
        {
          "id": "moon",
          "cell": [
            1,
            3
          ]
        }
      ],
      "goal": {
        "cell": [
          0,
          2
        ],
        "requiredStamps": [
          "sun",
          "moon"
        ]
      }
    },
    {
      "id": "WIND-X-02",
      "title": "بريد دار الأختام",
      "titleAr": "بريد دار الأختام",
      "brief": "تتبّع رحلة البريد عبر انعطافات السطح لجمع الختمين.",
      "engineering": {
        "tone": 2,
        "label": "ورق",
        "level": "متوسط"
      },
      "rows": 6,
      "cols": 6,
      "start": {
        "cell": [
          5,
          4
        ],
        "heading": "W"
      },
      "windVanes": [
        {
          "id": "1",
          "cell": [
            5,
            2
          ],
          "initialHeading": "W"
        },
        {
          "id": "2",
          "cell": [
            2,
            2
          ],
          "initialHeading": "E"
        },
        {
          "id": "3",
          "cell": [
            2,
            0
          ],
          "initialHeading": "W"
        },
        {
          "id": "4",
          "cell": [
            1,
            0
          ],
          "initialHeading": "W"
        },
        {
          "id": "5",
          "cell": [
            1,
            4
          ],
          "initialHeading": "W"
        },
        {
          "id": "6",
          "cell": [
            4,
            1
          ],
          "initialHeading": "N"
        }
      ],
      "obstacles": [
        {
          "cell": [
            3,
            1
          ],
          "art": "obstacle_a"
        },
        {
          "cell": [
            1,
            5
          ],
          "art": "obstacle_b"
        },
        {
          "cell": [
            3,
            5
          ],
          "art": "obstacle_a"
        }
      ],
      "stamps": [
        {
          "id": "sun",
          "cell": [
            4,
            2
          ]
        },
        {
          "id": "moon",
          "cell": [
            1,
            1
          ]
        }
      ],
      "goal": {
        "cell": [
          0,
          4
        ],
        "requiredStamps": [
          "sun",
          "moon"
        ]
      }
    },
    {
      "id": "WIND-X-03",
      "title": "ظلال المداخن",
      "titleAr": "ظلال المداخن",
      "brief": "اختر ممرات الختمين التي تترك للطائرة طريقًا مفتوحًا إلى الباب.",
      "engineering": {
        "tone": 3,
        "label": "دخان",
        "level": "متقدم"
      },
      "rows": 6,
      "cols": 6,
      "start": {
        "cell": [
          5,
          2
        ],
        "heading": "N"
      },
      "windVanes": [
        {
          "id": "1",
          "cell": [
            4,
            2
          ],
          "initialHeading": "S"
        },
        {
          "id": "2",
          "cell": [
            4,
            0
          ],
          "initialHeading": "S"
        },
        {
          "id": "3",
          "cell": [
            2,
            0
          ],
          "initialHeading": "N"
        },
        {
          "id": "4",
          "cell": [
            2,
            2
          ],
          "initialHeading": "S"
        },
        {
          "id": "5",
          "cell": [
            1,
            2
          ],
          "initialHeading": "S"
        },
        {
          "id": "6",
          "cell": [
            1,
            1
          ],
          "initialHeading": "S"
        },
        {
          "id": "7",
          "cell": [
            3,
            3
          ],
          "initialHeading": "N"
        }
      ],
      "obstacles": [
        {
          "cell": [
            0,
            3
          ],
          "art": "obstacle_a"
        },
        {
          "cell": [
            0,
            4
          ],
          "art": "obstacle_b"
        },
        {
          "cell": [
            4,
            4
          ],
          "art": "obstacle_a"
        },
        {
          "cell": [
            3,
            1
          ],
          "art": "obstacle_b"
        }
      ],
      "stamps": [
        {
          "id": "sun",
          "cell": [
            4,
            1
          ]
        },
        {
          "id": "moon",
          "cell": [
            2,
            1
          ]
        }
      ],
      "goal": {
        "cell": [
          0,
          1
        ],
        "requiredStamps": [
          "sun",
          "moon"
        ]
      }
    },
    {
      "id": "WIND-X-04",
      "title": "الختم الأخير عند الغروب",
      "titleAr": "الختم الأخير عند الغروب",
      "brief": "اجمع الختمين بالترتيب الذي يترك مسار الوصول من الجنوب.",
      "engineering": {
        "tone": 4,
        "label": "بنفسج",
        "level": "خبير"
      },
      "rows": 6,
      "cols": 6,
      "start": {
        "cell": [
          5,
          0
        ],
        "heading": "E"
      },
      "windVanes": [
        {
          "id": "1",
          "cell": [
            5,
            1
          ],
          "initialHeading": "W"
        },
        {
          "id": "2",
          "cell": [
            4,
            1
          ],
          "initialHeading": "E"
        },
        {
          "id": "3",
          "cell": [
            4,
            0
          ],
          "initialHeading": "W"
        },
        {
          "id": "4",
          "cell": [
            2,
            0
          ],
          "initialHeading": "W"
        },
        {
          "id": "5",
          "cell": [
            2,
            2
          ],
          "initialHeading": "W"
        },
        {
          "id": "6",
          "cell": [
            1,
            2
          ],
          "initialHeading": "W"
        },
        {
          "id": "7",
          "cell": [
            1,
            3
          ],
          "initialHeading": "W"
        },
        {
          "id": "8",
          "cell": [
            0,
            0
          ],
          "initialHeading": "N"
        }
      ],
      "obstacles": [
        {
          "cell": [
            0,
            1
          ],
          "art": "obstacle_a"
        },
        {
          "cell": [
            4,
            3
          ],
          "art": "obstacle_b"
        },
        {
          "cell": [
            2,
            3
          ],
          "art": "obstacle_a"
        },
        {
          "cell": [
            5,
            2
          ],
          "art": "obstacle_b"
        },
        {
          "cell": [
            4,
            5
          ],
          "art": "obstacle_a"
        }
      ],
      "stamps": [
        {
          "id": "sun",
          "cell": [
            3,
            0
          ]
        },
        {
          "id": "moon",
          "cell": [
            2,
            1
          ]
        }
      ],
      "goal": {
        "cell": [
          0,
          3
        ],
        "requiredStamps": [
          "sun",
          "moon"
        ]
      }
    }
  ]
};

export function engineeringStages(game) {
 return Object.hasOwn(stages,game)?stages[game]:[];
}
export function addEngineeringProp(scene,stage,asset) {
 if(!stage.engineering)return;
 const prop=scene.ownerDocument.createElement('img');
 prop.className='mini-engineering-prop';
 prop.alt='';
 prop.draggable=false;
 const art=stage.engineering.art??stage.id.toLowerCase();
 prop.src=asset('stage-engineering/'+art+'.webp');
 scene.append(prop);
}
