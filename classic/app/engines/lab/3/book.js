// lab/3: what a long story keeps. One save; every kind of play has its own number, so a kind that is made anew loses its own stages and nothing else.
//   const b = book(init.save, { slide: 1, dial: 2 }, { 'p01.0': 'slide', 'p01.1': 'dial', … })
// The kept mark of a stage is its name and the number of its kind: 'p01.1@2'. The names never change once players have them.
export function book(save, kinds, stages) {
  const d = save || {}, all = Object.keys(stages), name = at => `${at}@${kinds[stages[at]]}`; d.done ||= {}; d.half ||= {}; d.story ||= {};
  /* marks of an older number go; those of a stage or a number this copy does not know yet stay as they are */
  for (const box of [d.done, d.half]) for (const k of Object.keys(box)) { const [at, n] = k.split('@'); if (stages[at] && +n < kinds[stages[at]]) delete box[k]; }
  const count = () => all.filter(at => name(at) in d.done).length, put = () => { const n = count(); self.door.save(d, n ? `${n} من ${all.length}` : ''); };
  return {
    /** the story's own things: what was read, what was found. Change it, then call put() */
    story: d.story, put, get count() { return count(); }, get of() { return all.length; },
    /** the fewest moves this player has solved it in, or nothing */
    done: at => d.done[name(at)],
    win(at, moves) { const k = name(at); d.done[k] = Math.min(d.done[k] ?? 9999, moves); delete d.half[k]; put(); },
    /** a stage left in the middle. Only the last one is kept */
    half: at => d.half[name(at)] || null, keep(at, h) { for (const k of Object.keys(d.half)) delete d.half[k]; if (h) d.half[name(at)] = h; put(); }
  };
}
