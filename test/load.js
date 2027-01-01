// Loads the game's data and rules into this Node process, in the same order as index.html, without a browser.
// None of these files touches the page when it loads, so they run here unchanged.
const path = require('node:path');
for (const f of ['elements.js', 'molecules.js', 'levels.js', 'lessons.js', 'rules.js', 'lessonart.js']) require(path.join(__dirname, '..', f));

const { Rules } = globalThis;

// Each atom on its own spot of a wide grid, far from every other, so a test decides exactly who meets whom.
function spread(s) {
  s.atoms.forEach((a, i) => { a.x = 100 + (i % 4) * 220; a.y = 100 + Math.floor(i / 4) * 200; a.vx = a.vy = 0; });
}
// Pick atom a up, put it down just touching atom b, and let go, as a drag with the pointer does.
// It lands on a side of b that b's bonds do not use yet: right, left, below, above.
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
function dropNext(s, a, b, join = true) {
  const A = Rules.atomById(s, a), B = Rules.atomById(s, b), gap = Rules.RADIUS[A.el] + Rules.RADIUS[B.el] + 4;
  const [dx, dy] = SIDES[Rules.bondsOf(s, b).length % 4];
  Rules.command(s, { t: 'grab', id: a, x: A.x, y: A.y });
  A.x = B.x + dx * gap; A.y = B.y + dy * gap;
  Rules.command(s, { t: 'move', x: A.x, y: A.y });
  return Rules.command(s, { t: 'drop', join });
}
// Build one molecule of the given key from loose atoms, bond by bond. Returns every event.
function build(s, key) {
  const m = Rules.MOLECULES[key], used = new Set(), ids = [], events = [];
  for (const [el] of m.atoms) {
    const a = s.atoms.find(q => q.el === el && !used.has(q.id) && !Rules.bondsOf(s, q.id).length);
    if (!a) throw new Error(`no loose ${el} for ${key}`);
    used.add(a.id); ids.push(a.id);
  }
  for (const [i, j, n] of m.bonds) {
    events.push(...dropNext(s, ids[j], ids[i]));
    for (let k = 1; k < n; k++) events.push(...Rules.command(s, { t: 'tighten', id: ids[i], with: ids[j] }));
  }
  return events;
}
const run = (s, seconds) => { const all = []; for (let i = 0; i < seconds * 60; i++) all.push(...Rules.step(s)); return all; };
// Every atom of the level, counted by element.
const sorted = o => JSON.stringify(Object.entries(o).filter(([, n]) => n).sort());

module.exports = { ...globalThis, spread, dropNext, build, run, sorted };
