// Plays every level from start to finish, the way a player does: carry an atom around its partner until
// the game shows that pair, then let go. Several seeds, so a lucky layout cannot hide a problem.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Rules, MOLECULES, LEVELS, run, sorted } = require('./load');

const SEEDS = [1, 2, 3, 4];

function player(s) {
  const events = [];
  const send = c => events.push(...Rules.command(s, c));
  const tick = n => { for (let i = 0; i < n; i++) events.push(...Rules.step(s)); };
  const isPair = (p, a, b) => p && ((p.a.id === a && p.b.id === b) || (p.a.id === b && p.b.id === a));
  // Circle round atom b with atom a until the game would join exactly these two.
  const join = (a, b) => {
    send({ t: 'grab', id: a, x: Rules.atomById(s, a).x, y: Rules.atomById(s, a).y });
    let right = false;
    for (let turn = 0; turn < 16 && !right; turn++) {
      for (let i = 0; i < 12; i++) {
        const A = Rules.atomById(s, a), B = Rules.atomById(s, b);
        const gap = (Rules.RADIUS[A.el] + Rules.RADIUS[B.el]) * .8, angle = turn * Math.PI / 8;
        send({ t: 'move', x: B.x + Math.cos(angle) * gap, y: B.y + Math.sin(angle) * gap }); tick(1);
      }
      right = isPair(Rules.findPartner(s), a, b);
    }
    send({ t: 'drop', join: right });
    return right;
  };
  const breakAll = () => { for (const b of [...s.bonds]) send(s.tools.includes('spark') ? { t: 'spark', a: b.a, b: b.b } : { t: 'letgo', id: b.a }); };
  // Build one molecule of this key from loose atoms. False if the atoms are not there yet.
  const build = key => {
    const m = MOLECULES[key], used = new Set(), ids = [];
    for (const [el] of m.atoms) {
      const a = s.atoms.find(q => q.el === el && !used.has(q.id) && !Rules.bondsOf(s, q.id).length);
      if (!a) return false;
      used.add(a.id); ids.push(a.id);
    }
    for (const [i, j, n] of m.bonds) {
      if (!Rules.atomById(s, ids[i]) || !join(ids[j], ids[i])) return false;
      for (let k = 1; k < n; k++) send({ t: 'tighten', id: ids[i], with: ids[j] });
      tick(5);
    }
    return true;
  };
  return { events, send, tick, build, breakAll };
}

LEVELS.forEach((L, i) => {
  if (L.tube) return;
  test(`level ${i + 1} "${L.title}" can be finished`, () => {
    for (const seed of SEEDS) {
      const s = Rules.create(L, { seed: seed * 31 + i });
      const start = sorted(Rules.tally(s));
      const p = player(s);
      if (s.fixed) { p.breakAll(); assert.equal(s.bonds.length, 0); p.tick(60); }
      for (let tries = 0; s.phase === 'play' && tries < 40; tries++) {
        p.breakAll();                                           // clear a failed try
        const key = Object.keys(s.goal).find(k => (s.made[k] || 0) < s.goal[k]);
        if (!p.build(key)) p.tick(60);
        p.tick(30);
      }
      assert.equal(s.phase, 'done', `seed ${seed}: made ${JSON.stringify(s.made)}`);
      assert.deepEqual(s.made, s.goal);
      if (s.fixed) assert.equal(sorted(Rules.tally(s)), start, `seed ${seed}: atoms not conserved`);
      if (L.atoms && L.atoms.He) assert.ok(!s.atoms.some(a => a.el === 'He' && Rules.bondsOf(s, a.id).length), 'helium bonded');
    }
  });
});

// Carry whole molecules into the tube or out of it, like a player.
function carry(s, key, into) {
  const T = Rules.tubeRect(s), seen = new Set();
  const pick = s.atoms.find(a => {
    if (seen.has(a.id) || !!a.tube === into) return false;
    const ids = Rules.groupOf(s, a.id); ids.forEach(q => seen.add(q));
    return Rules.census({ ...s, atoms: s.atoms.filter(q => ids.has(q.id)) })[key];
  });
  assert.ok(pick, `no ${key} to carry ${into ? 'in' : 'out'}`);
  Rules.command(s, { t: 'grab', id: pick.id, x: pick.x, y: pick.y });
  const x = into ? T.x + T.w / 2 : 150, y = into ? T.y + 80 + 60 * (s.atoms.filter(a => a.tube).length % 4) : 200;
  for (let i = 0; i < 40; i++) { Rules.command(s, { t: 'move', x, y }); Rules.step(s); }
  Rules.command(s, { t: 'drop', join: false });
  run(s, 1);
}

LEVELS.forEach((L, i) => {
  if (!L.tube) return;
  test(`level ${i + 1} "${L.title}" can be finished in the tube`, () => {
    for (const seed of SEEDS) for (const [w, h] of [[866, 554], [390, 700]]) {   // a laptop and a phone
      const s = Rules.create(L, { seed, w, h });
      const start = sorted(Rules.tally(s));
      for (const [key, n] of Object.entries(L.reaction.from)) for (let k = 0; k < n; k++) carry(s, key, true);
      const extra = Object.fromEntries(Object.entries(L.start || {}).map(([key, n]) => [key, n - L.reaction.from[key]]));
      for (const [key, n] of Object.entries(extra)) for (let k = 0; k < n; k++) carry(s, key, true);   // put the spares in too
      Rules.command(s, L.reaction.keepsGoing ? { t: 'spark' } : { t: 'flame' });
      const ev = run(s, 10);
      assert.deepEqual(s.made, s.goal, `seed ${seed} ${w}x${h}`);
      const stop = ev.find(e => e.t === 'stopped');
      const spare = Object.fromEntries(Object.entries(extra).filter(([, n]) => n));
      if (Object.keys(spare).length) {
        assert.deepEqual(stop.left, spare, 'the spares are left over');
        assert.equal(s.phase, 'play');
        for (const [key, n] of Object.entries(spare)) for (let k = 0; k < n; k++) carry(s, key, false);
      }
      assert.equal(s.phase, 'done', `seed ${seed} ${w}x${h}`);
      assert.equal(s.energy, Rules.sideEnergy(L.reaction.to) - Rules.sideEnergy(L.reaction.from));
      assert.equal(sorted(Rules.tally(s)), start, 'atoms not conserved');
    }
  });
});
