// Every word of the story outside its doors. What is said in a door stands in the door's own folder.
export default {
  title: 'نموذج القصة', out: 'خروج', shut: 'مغلق', book: 'الدفتر', close: 'أغلق', page: n => `في الدفتر ${n} صفحات`,
  name: (door, i) => `${door} · ${i + 1}`,
  kinds: { flip: { help: 'المس خانة فتنقلب هي وجاراتها', unit: 'اللمسات' }, twins: { help: 'اسحب القطعة فتتحرك توأمها', unit: 'السحبات' } }
};
