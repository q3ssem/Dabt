// الخاتمة: ثلاثة فصول، لكل فصل مشهدان. الحوار من story/text.mjs، ولوحاته في story/direct.mjs. find ما يقوله الواحد حين يتمّ شيئًا
import { inkArt } from '../meet/ink.mjs'; import { perform } from '../meet/stage.mjs'; import { taste } from '../show/show.mjs'; import { DIRECT } from '../story/direct.mjs'; import { TEXT } from '../story/text.mjs'; import { NEW } from './sketch.mjs';
export const PARTS = 2, CHAPTERS = [
  { n: 19, name: 'لكل شيء اثنان', scenes: ['الممرّ', 'ما يبقى'], won: ['اتّسع الممرّ', 'صار لكل شيء مكان واحد'],
    tip: ['ليان تدفع الدافئ وفادي يدفع البارد. اجمعا كل اثنين ليصيرا واحدًا', 'اجمعا الاثنين، ثم ادفعا الواحد إلى علامته. يدفعه أيّ منكما'],
    find: [[['broken', 'هذا الذي غسلتُه اليوم بكلتا يدي.', 0], ['apron', 'هذه المرّة أعلّقه قرب قماشكِ.', 1]], [['wall_clock', 'العقرب يمشي. لا حاجة إلى البطارية.', 0], ['comb', 'عندي مثله. فأين نضع النظّارة؟', 1]]] },
  { n: 20, name: 'ما لم أقله', scenes: ['القطعة الأولى', 'طرفا الشريط'], won: ['عاد صغيرًا', 'اتصل اللحن'],
    tip: ['احملا الجهاز معًا. كل قطعة تمرّ فوق رفّ فارغ تبقى عليه، والرفّ الممتلئ يسدّ الطريق', 'اسحب كل طرف. النغمات بترتيبها: ليان من أولها وفادي من آخرها، والشريط لا يعبر نفسه'],
    find: [[['bag', 'نسيتُ وزنها حين تكون فيها عيناتي.'], ['lid', 'بقي منه ما يكفي للقطعة الصغيرة.']], [['piece', 'هذه يسعها جيب حقيبتي تمامًا.'], ['tape_end', 'لا أريد أن أقصّ منه شيئًا.']]] },
  { n: 21, name: 'الموعد', scenes: ['حتى الزاوية', 'قبل الغروب'], won: ['وصلت، وعاد ولم يبتلّ', 'كل شيء في مكانه'],
    tip: ['فادي لا يقف إلا تحت شرفة أو بجانب مظلّتها. أوصل ليان إلى الورشة وأعِد فادي إلى البيت', 'كل خطوة له في البيت خطوة لها في الطريق. ضع كل شيء في مكانه، ثم صِلا إلى الباب معًا'],
    find: [[['rib', 'بقي منحنيًا. ما زال يحجب المطر.'], ['bread', 'الخبز. أبقيتُ لها السمسم.']], [['nail', 'لا يميل الباب الآن حين أتركه.'], ['cup', 'جفّ المقبض. أغسله وأضعه هنا.'], ['key', 'مفتاحها. أضعه قرب المشط.']]] }
];
export const chap = i => CHAPTERS[i / PARTS | 0], part = i => i % PARTS;
const at = (i, end) => { const c = chap(i), p = part(i); return end ? p ? `${c.n}-after` : '' : p ? `${c.n}-mid` : `${c.n}-before`; }, near = (q, x, y, z) => { const h = w => w && { ...w, x: (w.x - x) / z, y: (w.y - y) / z, s: w.s / z }; return { ...q, cut: [x, y, z], L: h(q.L), F: h(q.F) }; };
/** الحوار القصير إطار أقرب من لوحة الفصل. وحوار 21 الأوسط لفادي وحده في البيت */
const dir = k => k in DIRECT ? DIRECT[k] : k === '19-mid' ? { paint: near(DIRECT['19-before'].paint, .05, .1, .9) } : k === '20-mid' ? { paint: near(DIRECT['20-before'].paint, .04, .1, .9) } : taste.old ? { place: ['place_kitchen_back'], solo: 'F' } : { paint: { id: 'e21m' } };
export const tell = async (host, i, end, snd, more) => {
  const c = chap(i), k = at(i, end); if (k) await perform(host, { title: c.name, sub: c.scenes[part(i)], lines: TEXT[k], dir: dir(k), snd, base: new URL('../meet/stage.mjs', import.meta.url), end: !!end, more, last: !!end && i === 5, extra: { ...NEW, big: { cup: 'cup_blue' } }, turn: snd?.turn });
  // لوحة واحدة ترتسم على الفصول الثلاثة: خطوطها، ثم حبرها، ثم لونها
  if (end && part(i) && host.isConnected) await inkArt(host, { url: new URL('../story/art/ink_last', import.meta.url).href, step: (i / PARTS | 0) + 1, snd });
};
