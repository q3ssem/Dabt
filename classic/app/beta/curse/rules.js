// The bones of the story: the kinds of play with their numbers, the doors with their stages, and the name of every stage. Raising a kind's number begins its stages again.
export const KINDS = { steps: 1 };
export const DOORS = [{ id: 'p01', stages: ['steps'] }];
export const STAGES = Object.fromEntries(DOORS.flatMap(d => d.stages.map((k, n) => [`${d.id}.${n}`, k])));
