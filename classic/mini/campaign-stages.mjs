const reservoir = {
  id: "PIPE-CAMPAIGN-01",
  title: "خزّان الحلقات السبع",
  brief: "إغلاق التسرب وحده لا يكفي. تأكد أن الحلقات الجانبية تتصل جميعها بخزّان الوسط.",
  layoutId: "PIPE-CAMPAIGN-01-v1",
  engineering: {"tone": 3, "label": "نحاس", "level": "خبير", "art": "pipe-x-03"},
  w: 7,
  h: 7,
  src: 24,
  initial: [
    4, 3, 1, 3, 7, 10, 4,
    12, 14, 14, 6, 14, 13, 3,
    2, 1, 9, 5, 15, 11, 10,
    9, 14, 8, 9, 15, 15, 14,
    8, 6, 6, 11, 14, 13, 11,
    8, 6, 10, 10, 9, 15, 7,
    1, 13, 7, 13, 1, 8, 4
  ],
};

const splitTower = {
  id: "WIND-CAMPAIGN-01",
  title: "سطوح البرج المنقسم",
  brief: "ارسم المسار في ذهنك قبل الإطلاق. الختمان على جناحين مختلفين، وباب البريد في أقصى السطح.",
  engineering: {"tone": 2, "label": "ورق", "level": "خبير", "art": "wind-x-02"},
  rows: 6,
  cols: 6,
  start: {"cell": [5, 0], "heading": "E"},
  windVanes: [
    {"id": "1", "cell": [5, 2], "initialHeading": "S"},
    {"id": "2", "cell": [3, 2], "initialHeading": "E"},
    {"id": "3", "cell": [3, 0], "initialHeading": "S"},
    {"id": "4", "cell": [1, 0], "initialHeading": "N"},
    {"id": "5", "cell": [1, 3], "initialHeading": "W"},
    {"id": "6", "cell": [4, 3], "initialHeading": "S"},
    {"id": "7", "cell": [4, 5], "initialHeading": "W"},
    {"id": "8", "cell": [2, 5], "initialHeading": "S"},
    {"id": "9", "cell": [2, 4], "initialHeading": "E"},
    {"id": "10", "cell": [0, 4], "initialHeading": "W"}
  ],
  obstacles: [
    {"cell": [5, 3], "art": "obstacle_a"},
    {"cell": [2, 2], "art": "obstacle_b"},
    {"cell": [0, 2], "art": "obstacle_a"},
    {"cell": [3, 4], "art": "obstacle_b"},
    {"cell": [5, 5], "art": "obstacle_a"},
    {"cell": [1, 5], "art": "obstacle_b"}
  ],
  stamps: [{"id": "sun", "cell": [3, 1]}, {"id": "moon", "cell": [4, 4]}],
  goal: {"cell": [0, 5], "requiredStamps": ["sun", "moon"]},
};

const opening = { pipes: reservoir, wind: splitTower };
const order = {
  pipes: [
    'PIPE-19', 'PIPE-20', 'PIPE-X-04', 'PIPE-17',
    'PIPE-16', 'PIPE-X-03', 'PIPE-12', 'PIPE-13',
    'PIPE-X-02', 'PIPE-10', 'PIPE-09', 'PIPE-08',
    'PIPE-X-01', 'PIPE-06', 'PIPE-05', 'PIPE-11',
    'PIPE-07', 'PIPE-02', 'PIPE-01', 'PIPE-03',
    'PIPE-04', 'PIPE-14', 'PIPE-15', 'PIPE-18'
  ],
  wind: [
    'WIND-EXPERT-R02-19', 'WIND-X-04', 'WIND-EXPERT-R02-17', 'WIND-EXPERT-R02-16',
    'WIND-X-03', 'WIND-EXPERT-R02-18', 'WIND-EXPERT-R02-15', 'WIND-EXPERT-R02-14',
    'WIND-X-02', 'WIND-EXPERT-R02-13', 'WIND-EXPERT-R02-06', 'WIND-EXPERT-R02-02',
    'WIND-EXPERT-R02-08', 'WIND-EXPERT-R02-03', 'WIND-X-01', 'WIND-EXPERT-R02-04',
    'WIND-EXPERT-R02-09', 'WIND-EXPERT-R02-10', 'WIND-EXPERT-R02-01', 'WIND-EXPERT-R02-07',
    'WIND-EXPERT-R02-05', 'WIND-EXPERT-R02-11', 'WIND-EXPERT-R02-12', 'WIND-EXPERT-R02-20'
  ],
};

export function hasCampaign(game) {
  return Object.hasOwn(opening, game);
}

export function campaignStages(game, regularStages, releasedStages) {
  if (!hasCampaign(game)) return regularStages;

  // The public definitions win when the host already includes released stages.
  // Keep all original IDs so saved stages and direct links survive a reorder.
  const stages = new Map(
    [opening[game], ...regularStages].map(stage => [stage.id, stage]),
  );
  for (const stage of releasedStages) {
    if (!stages.has(stage.id)) stages.set(stage.id, stage);
  }
  const ordered = [];
  for (const id of [opening[game].id, ...order[game]]) {
    if (stages.has(id)) {
      ordered.push(stages.get(id));
      stages.delete(id);
    }
  }
  return [...ordered, ...stages.values()];
}
