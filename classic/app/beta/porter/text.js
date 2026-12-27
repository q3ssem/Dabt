// Every word of this game, apart from its card.
const shows = n => n === 1 ? 'عرض واحد' : n === 2 ? 'عرضين' : n < 11 ? `${n} عروض` : `${n} عرضًا`;
export default {
  help: ['تذكّر آخر حمولة نزلت على كل عربة، واسحبها إليها، ثم شدّ الحبل.'],
  ask: 'أعد آخر حمولة', fill: 'ضع حمولة على كل عربة أولًا', pull: 'شدّ',
  age: n => n ? `قبل ${shows(n)}` : 'آخر عرض'
};
