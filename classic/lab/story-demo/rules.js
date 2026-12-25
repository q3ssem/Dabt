// What the story is made of. A kind made anew gets the next number, and only its own stages begin again. The names of the stages never change.
export const KINDS = { flip: 1, twins: 1 };
export const DOORS = [
  { id: 'p01', stages: ['flip', 'twins'] },
  { id: 'p02', stages: ['twins', 'flip'] }
];
/** 'p01.0' → 'flip' */
export const STAGES = Object.fromEntries(DOORS.flatMap(d => d.stages.map((k, i) => [`${d.id}.${i}`, k])));
