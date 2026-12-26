// games/rift/rules.js
var PARTS = { meet: { n: 12, set: 1205, redo: 8 }, before: { n: 18, set: 1801, redo: 3 }, end: { n: 6, set: 601, redo: 1 } };
var ALL = 36;
var partOf = (k) => k.match(/^lab-story-(\w+):v1$/)?.[1];
var give = (d, k) => {
  const p = partOf(k);
  if (!p) return d.story;
  const done = Object.fromEntries(Object.entries(d.done || {}).filter(([i]) => i.startsWith(p + ".")).map(([i, v]) => [i.slice(p.length + 1), v]));
  return d[p] || Object.keys(done).length ? { set: PARTS[p].set, redo: PARTS[p].redo, ...d[p], done } : void 0;
};
var put = (d, k, v) => {
  const p = partOf(k);
  if (!p) {
    d.story = v;
    return [];
  }
  const { done = {}, ...rest } = v, was = d.done || {}, now = Object.fromEntries(Object.entries(was).filter(([i]) => !i.startsWith(p + ".")));
  for (const [i, n] of Object.entries(done)) now[`${p}.${i}`] = n;
  d[p] = rest;
  d.done = now;
  return Object.keys(now).filter((i) => !(i in was));
};

// games/rift/look-modern.js
var door = self.door;
var root = document.documentElement;
async function open() {
  const { save } = await door.init, D = save || {}, safe = door.settings.safe || [0, 0], hour = () => {
    root.dataset.theme = door.settings.theme === "dark" ? "dark" : "light";
  };
  hour();
  for (const [i, p] of ["top", "bottom"].entries()) root.style.setProperty(`--s${p}`, `max(env(safe-area-inset-${p}),${safe[i]}px)`);
  const [{ run }, { box }] = await door.after(Promise.all([import("./parts/story/app.mjs"), import("./parts/meet/box.mjs")]));
  await document.fonts?.load("700 17px T", "ا").catch(() => {
  });
  box.use((k) => give(D, k), (k, v) => {
    const l = put(D, k, v), n = Object.keys(D.done || {}).length;
    door.save(D, n ? `${n} من ${ALL}` : "");
    for (const i of l) door.result({ stage: i, moves: D.done[i] });
  });
  const ears = /* @__PURE__ */ new Set(), pref = {
    get theme() {
      return door.settings.theme === "dark" ? "night" : "day";
    },
    set theme(v) {
      door.set("theme", v === "night" ? "dark" : "light");
    },
    get mute() {
      return door.settings.muted === true;
    },
    set mute(v) {
      door.set("muted", v);
    },
    get loud() {
      return Math.min(2.4, ((door.settings.fx ?? 0.5) / 0.5) ** 1.6);
    },
    watch(f) {
      ears.add(f);
      return () => ears.delete(f);
    }
  };
  door.on("settings", () => {
    hour();
    for (const f of ears) f();
  });
  const stop = run({ ear: door.hand ? { ctx: null, wake: () => null } : door.ear, pref, home: () => door.exit() });
  door.on("close", stop);
  door.ready();
  self.__game = { play(k) {
    const s = self.__story;
    s.sv.all = 1;
    s.enter(k);
  }, get story() {
    return self.__story;
  }, D };
}

// games/rift/main.js
open();
