// The rules engine (rules.js): one small, exact check per rule the player relies on.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Rules, MOLECULES, LEVELS, spread, dropNext, build, run, sorted } = require('./load');

const level = extra => ({ title: 'test', goal: {}, atoms: {}, ...extra });
const make = (extra, seed = 1) => { const s = Rules.create(level(extra), { seed }); spread(s); return s; };
const of = (s, el) => s.atoms.filter(a => a.el === el);

test('hands follow the periodic table: elements in one column have the same number', () => {
  assert.deepEqual(Rules.HANDS, { H: 1, O: 2, N: 3, C: 4, He: 0, F: 1, Cl: 1, S: 2 });
  assert.equal(Rules.HANDS.F, Rules.HANDS.Cl);     // halogens
  assert.equal(Rules.HANDS.O, Rules.HANDS.S);      // oxygen's column
});

test('a level starts with exactly its pool of atoms, and a reaction with its whole molecules', () => {
  const s = Rules.create(LEVELS[1], { seed: 3 });
  assert.equal(sorted(Rules.tally(s)), sorted(LEVELS[1].atoms));
  assert.equal(s.bonds.length, 0);
  const L = LEVELS.find(L => L.start);
  const r = Rules.create(L, { seed: 3 });
  assert.deepEqual(Rules.census(r), L.start);
  assert.equal(r.fixed, true);
});

test('the same seed and the same moves always give the same game', () => {
  const play = seed => {
    const s = Rules.create(LEVELS[6], { seed });
    const [c1, c2] = of(s, 'C');
    for (let i = 0; i < 200; i++) Rules.step(s);
    dropNext(s, c1.id, c2.id);
    for (let i = 0; i < 200; i++) Rules.step(s);
    return JSON.stringify(s);
  };
  assert.equal(play(5), play(5));
  assert.notEqual(play(5), play(6));
});

test('dropping an atom next to one with a free hand joins them with one bond', () => {
  const s = make({ goal: { H2: 1 }, atoms: { H: 2, O: 1 } });
  const [h1, h2] = of(s, 'H');
  const ev = dropNext(s, h1.id, h2.id);
  assert.ok(ev.some(e => e.t === 'join'));
  assert.deepEqual(ev.find(e => e.t === 'made') && ev.find(e => e.t === 'made').key, 'H2');
});

test('letting go away from every atom joins nothing', () => {
  const s = make({ goal: { H2: 1 }, atoms: { H: 2 } });
  const [h1] = of(s, 'H');
  Rules.command(s, { t: 'grab', id: h1.id, x: h1.x, y: h1.y });
  const ev = Rules.command(s, { t: 'drop', join: true });
  assert.equal(s.bonds.length, 0);
  assert.ok(!ev.some(e => e.t === 'join'));
});

test('an atom never takes more bonds than it has hands', () => {
  const s = make({ goal: { H2O: 1 }, atoms: { O: 1, H: 2 } });
  const [O] = of(s, 'O'), [h1, h2] = of(s, 'H');
  dropNext(s, h1.id, O.id);                      // O–H: the H is now full, the O has one hand left
  Rules.command(s, { t: 'grab', id: h2.id, x: h2.x, y: h2.y });
  h2.x = h1.x + 48; h2.y = h1.y;                 // touching the first H, on the side away from the O
  const ev = Rules.command(s, { t: 'drop', join: true });   // a second H cannot join the full first one
  assert.equal(Rules.bondsOf(s, h2.id).length, 0);
  assert.ok(ev.some(e => e.t === 'full'), 'the player is told the atom is full');
  assert.equal(Rules.findPartner(s), null);
});

test('helium has no hands: it refuses to join and the player is told why', () => {
  const s = make({ goal: { H2: 1 }, atoms: { H: 1, He: 1 } });
  const [H] = of(s, 'H'), [He] = of(s, 'He');
  const ev = dropNext(s, H.id, He.id);
  assert.equal(s.bonds.length, 0);
  assert.ok(ev.some(e => e.t === 'noble'));
});

test('an atom cannot bond to its own molecule, so molecules stay ring-free trees', () => {
  const s = make({ goal: { C3H8: 1 }, atoms: { C: 3 } });
  const [c1, c2, c3] = of(s, 'C');
  dropNext(s, c2.id, c1.id);
  dropNext(s, c3.id, c2.id);
  const ev = dropNext(s, c3.id, c1.id);      // closing the ring is refused
  assert.equal(s.bonds.length, 2);
  assert.ok(!ev.some(e => e.t === 'join'));
});

test('a molecule is recognised by its structure, whatever order it was built in', () => {
  for (const key of ['C2H6O', 'CH3OCH3', 'C3H8', 'CH4N2O', 'C2H4O2', 'CHCl3']) {
    const m = MOLECULES[key];
    const atoms = m.atoms.map(([el], id) => ({ id, el }));
    const bonds = m.bonds.map(([a, b, n]) => ({ a, b, n }));
    const shuffled = [...atoms].reverse(), turned = bonds.map(({ a, b, n }) => ({ a: b, b: a, n })).reverse();
    assert.equal(Rules.KNOWN[Rules.signature(shuffled, turned)], key);
  }
});

test('isomers have the same formula but are different molecules', () => {
  const sig = key => Rules.signature(MOLECULES[key].atoms.map(([el], id) => ({ id, el })), MOLECULES[key].bonds.map(([a, b, n]) => ({ a, b, n })));
  assert.equal(Rules.formulaOf(MOLECULES.C2H6O.atoms.map(([el]) => ({ el }))), Rules.formulaOf(MOLECULES.CH3OCH3.atoms.map(([el]) => ({ el }))));
  assert.notEqual(sig('C2H6O'), sig('CH3OCH3'));
});

test('formulas put carbon first, then hydrogen, then the rest in alphabetical order', () => {
  const f = els => Rules.formulaOf([...els].map(el => ({ el })));
  assert.equal(f(['O', 'H', 'H']), 'H2O');
  assert.equal(f(['Cl', 'H', 'C', 'Cl', 'Cl']), 'CHCl3');
  assert.equal(f(['S', 'H', 'C', 'H', 'H', 'H']), 'CH4S');
  assert.equal(f(['N', 'H', 'H', 'H']), 'H3N');
});

test('a finished molecule the level asks for is counted; one it does not ask for is not', () => {
  const s = make({ goal: { H2O: 1 }, atoms: { H: 4, O: 1 } });
  const ev = build(s, 'H2');
  const made = ev.find(e => e.t === 'made');
  assert.equal(made.key, 'H2');
  assert.equal(made.counted, false);
  assert.equal(s.made.H2, undefined);
  assert.equal(s.atoms.length, 3, 'a finished molecule leaves the arena');
});

test('a finished molecule the game does not know is named by its formula', () => {
  const s = make({ multi: true, goal: { CO2: 1 }, atoms: { O: 2 } });
  const [o1, o2] = of(s, 'O');
  dropNext(s, o1.id, o2.id);
  const ev = Rules.command(s, { t: 'tighten', id: o1.id });
  assert.equal(ev.find(e => e.t === 'made').key, 'O2');
  const t = make({ multi: true, goal: { CO2: 1 }, atoms: { C: 1, S: 1, O: 1 } });
  const [C] = of(t, 'C'), [S] = of(t, 'S'), [O] = of(t, 'O');
  dropNext(t, S.id, C.id); dropNext(t, O.id, C.id);
  Rules.command(t, { t: 'tighten', id: C.id, with: S.id });
  const last = Rules.command(t, { t: 'tighten', id: C.id, with: O.id }).find(e => e.t === 'made');
  assert.deepEqual([last.key, last.formula], [null, 'COS']);
});

test('the level ends when every goal is met, and then ignores the player', () => {
  const s = make({ goal: { H2: 2 }, atoms: { H: 4 } });
  build(s, 'H2');
  assert.equal(s.phase, 'play');
  const ev = build(s, 'H2');
  assert.equal(s.phase, 'done');
  assert.ok(ev.some(e => e.t === 'done'));
  const H = s.atoms[0];
  assert.deepEqual(H ? Rules.command(s, { t: 'grab', id: H.id, x: 0, y: 0 }) : [], []);
});

test('extra hands are added one at a time, only where the level allows, up to a triple bond', () => {
  const single = make({ goal: { N2: 1 }, atoms: { N: 2 } });
  const [a, b] = of(single, 'N');
  dropNext(single, a.id, b.id);
  assert.deepEqual(Rules.command(single, { t: 'tighten', id: a.id }), []);

  const s = make({ multi: true, goal: { N2: 1 }, atoms: { N: 2 } });
  const [n1, n2] = of(s, 'N');
  dropNext(s, n1.id, n2.id);
  assert.equal(Rules.command(s, { t: 'tighten', id: n1.id })[0].n, 2);
  const ev = Rules.command(s, { t: 'tighten', id: n1.id });
  assert.equal(ev[0].n, 3);
  assert.equal(s.made.N2, 1);

  const c = make({ multi: true, goal: { C2H2: 1 }, atoms: { C: 2 } });
  const [c1, c2] = of(c, 'C');
  dropNext(c, c1.id, c2.id);
  for (let i = 0; i < 3; i++) Rules.command(c, { t: 'tighten', id: c1.id });
  assert.equal(c.bonds[0].n, 3, 'no quadruple bonds, even though carbon has four hands');
});

test('loosen takes one hand off a bond; let go frees an atom from all its bonds', () => {
  const s = make({ multi: true, goal: { CO2: 1 }, atoms: { C: 1, H: 2, O: 1 } });
  const [C] = of(s, 'C'), [O] = of(s, 'O'), [h1, h2] = of(s, 'H');
  dropNext(s, O.id, C.id); Rules.command(s, { t: 'tighten', id: C.id, with: O.id });
  dropNext(s, h1.id, C.id);
  assert.equal(Rules.command(s, { t: 'loosen', a: C.id, b: O.id })[0].n, 1);
  assert.equal(Rules.command(s, { t: 'loosen', a: O.id, b: C.id })[0].n, 0);
  assert.equal(Rules.groupOf(s, C.id).has(O.id), false);
  dropNext(s, h2.id, C.id);
  const ev = Rules.command(s, { t: 'letgo', id: C.id });
  assert.equal(ev[0].t, 'letgo');
  assert.equal(s.bonds.length, 0);
  assert.deepEqual(Rules.command(s, { t: 'loosen', a: C.id, b: O.id }), [], 'no bond, nothing to loosen');
});

test('with the spark tool, only the spark breaks bonds, and it breaks the whole bond', () => {
  const L = LEVELS.find(L => L.tools && L.tools.includes('spark') && !L.tube);
  const s = Rules.create(L, { seed: 2 });
  const O2 = s.bonds.find(b => b.n === 2);
  assert.deepEqual(Rules.command(s, { t: 'letgo', id: O2.a }), []);
  assert.deepEqual(Rules.command(s, { t: 'loosen', a: O2.a, b: O2.b }), []);
  const ev = Rules.command(s, { t: 'spark', a: O2.a, b: O2.b });
  assert.deepEqual([ev[0].t, ev[0].n], ['spark', 2]);
  assert.ok(!s.bonds.includes(O2));
});

test('used atoms come back from the edges, and spares arrive if every atom is stuck', () => {
  const s = Rules.create(level({ goal: { H2: 5 }, atoms: { H: 2 } }), { seed: 4 });
  spread(s);
  build(s, 'H2');
  assert.equal(s.atoms.length, 0);
  run(s, 2);
  assert.equal(of(s, 'H').length, 2, 'topped back up to the pool');

  const t = Rules.create(level({ goal: { H2O: 1 }, atoms: { O: 1, H: 1 } }), { seed: 4 });
  spread(t);
  dropNext(t, of(t, 'H')[0].id, of(t, 'O')[0].id);     // the only H is stuck on the O
  run(t, 3);
  assert.equal(of(t, 'H').length, 2, 'one spare H, since it stays loose');
  run(t, 3);
  assert.equal(of(t, 'H').length, 2, 'and no more while it is loose');
});

test('in a reaction nothing is added or taken away, and a wrong molecule stays', () => {
  const L = LEVELS.find(L => L.reaction && !L.tube);
  const s = Rules.create(L, { seed: 6 });
  const before = sorted(Rules.tally(s));
  for (const b of [...s.bonds]) Rules.command(s, { t: 'spark', a: b.a, b: b.b });
  run(s, 3);
  spread(s);
  const ev = build(s, 'H2');                 // the atoms back as hydrogen: not what the reaction makes
  const made = ev.find(e => e.t === 'made');
  assert.deepEqual([made.key, made.kept, made.counted], ['H2', true, false]);
  run(s, 5);
  assert.equal(sorted(Rules.tally(s)), before);
  assert.equal(s.atoms.length, 6);
});

test('resizing the arena keeps every atom in the same place relative to it', () => {
  const s = Rules.create(LEVELS[0], { seed: 1, w: 900, h: 560 });
  const a = s.atoms[0], fx = a.x / 900, fy = a.y / 560;
  Rules.resize(s, 450, 800);
  assert.ok(Math.abs(a.x / 450 - fx) < 1e-9 && Math.abs(a.y / 800 - fy) < 1e-9);
});

test('atoms stay inside the arena', () => {
  const s = Rules.create(LEVELS[5], { seed: 8, w: 400, h: 700 });
  for (let i = 0; i < 1200; i++) {
    Rules.step(s);
    for (const a of s.atoms) {
      const r = Rules.RADIUS[a.el];
      assert.ok(a.x >= r - 1e-9 && a.x <= s.w - r + 1e-9 && a.y >= r - 1e-9 && a.y <= s.h - r + 1e-9, `atom ${a.id} at ${a.x},${a.y}`);
    }
  }
});

// ---------- energy and the test tube ----------

test('bond energies add up as in the book: methane burning takes in 2648 kJ', () => {
  assert.equal(Rules.sideEnergy({ CH4: 1, O2: 2 }), 4 * 413 + 2 * 498);
  assert.equal(Rules.sideEnergy({ CO2: 1, H2O: 2 }), 2 * 799 + 4 * 463);
  assert.equal(Rules.sideEnergy({ H2: 2 }), 2 * 436);
});

// Put whole molecules of these kinds into the tube, dropping each where the player would.
function fill(s, keys) {
  const T = Rules.tubeRect(s);
  for (const key of keys) {
    const seen = new Set();
    const pick = s.atoms.find(a => {
      if (a.tube || seen.has(a.id)) return false;
      const ids = Rules.groupOf(s, a.id); ids.forEach(i => seen.add(i));
      return Rules.census({ ...s, atoms: s.atoms.filter(q => ids.has(q.id)) })[key];
    });
    Rules.command(s, { t: 'grab', id: pick.id, x: pick.x, y: pick.y });
    Rules.command(s, { t: 'move', x: T.x + T.w / 2, y: T.y + T.h / 2 });
    Rules.command(s, { t: 'drop', join: false });
  }
}
const tubeLevel = keeps => LEVELS.find(L => L.tube && !!L.reaction.keepsGoing === keeps);

test('the tube: energy with nothing ready in it does nothing', () => {
  const s = Rules.create(tubeLevel(true), { seed: 1 });
  assert.ok(Rules.command(s, { t: 'spark' }).some(e => e.t === 'notready'));
  fill(s, ['CH4', 'O2']);
  const ev = Rules.command(s, { t: 'spark' });
  assert.deepEqual(ev.find(e => e.t === 'notready').has, { CH4: 1, O2: 1 });
  assert.equal(s.burning, false);
  const t = Rules.create(tubeLevel(false), { seed: 1 });
  assert.deepEqual(Rules.command(t, { t: 'flame' }).map(e => [e.t, e.on]), [['flame', true], ['notready', undefined]]);
  assert.deepEqual(Rules.command(t, { t: 'flame' }), [{ t: 'flame', on: false }]);
});

test('the tube: burning needs one spark and then keeps itself going', () => {
  const s = Rules.create(tubeLevel(true), { seed: 2 });
  fill(s, ['CH4', 'O2', 'O2']);
  assert.ok(Rules.command(s, { t: 'spark' }).some(e => e.t === 'lit'));
  const ev = run(s, 6);
  assert.deepEqual(s.made, { CO2: 1, H2O: 2 });
  assert.equal(s.phase, 'done');
  assert.deepEqual([s.taken, s.given, s.energy], [2648, 3450, 802]);
  assert.deepEqual(ev.filter(e => e.t === 'break' || e.t === 'form').map(e => e.t), ['break', 'form']);
});

test('the tube: a reaction that is not burning fizzles with a spark and needs the flame on', () => {
  const s = Rules.create(tubeLevel(false), { seed: 3 });
  fill(s, ['N2', 'H2', 'H2', 'H2']);
  assert.ok(Rules.command(s, { t: 'spark' }).some(e => e.t === 'fizzle'));
  run(s, 3);
  assert.equal(s.made.NH3, undefined);
  Rules.command(s, { t: 'flame' });
  run(s, 1);                            // the flame takes a moment to warm the tube
  assert.equal(s.round, null);
  run(s, 5);
  assert.equal(s.made.NH3, 2);
  assert.equal(s.taken, Rules.sideEnergy({ N2: 1, H2: 3 }));
  assert.equal(s.given, Rules.sideEnergy({ NH3: 2 }));
});

test('the tube: leftovers must come out before the level is done, and no atom is lost', () => {
  const s = Rules.create(tubeLevel(false), { seed: 4 });
  const before = sorted(Rules.tally(s));
  fill(s, ['N2', 'N2', 'H2', 'H2', 'H2', 'H2']);
  Rules.command(s, { t: 'flame' });
  const ev = run(s, 8);
  assert.deepEqual(ev.find(e => e.t === 'stopped').left, { N2: 1, H2: 1 });
  assert.equal(s.phase, 'play', 'one N2 and one H2 are still in the tube');
  for (const a of [...s.atoms]) if (a.tube && Rules.atomById(s, a.id) && a.tube) {
    Rules.command(s, { t: 'grab', id: a.id, x: a.x, y: a.y });
    Rules.command(s, { t: 'move', x: 60, y: 200 });
    Rules.command(s, { t: 'drop', join: false });
  }
  assert.equal(s.phase, 'done');
  assert.equal(sorted(Rules.tally(s)), before);
});

test('the tube: atoms that are reacting cannot be grabbed', () => {
  const s = Rules.create(tubeLevel(true), { seed: 5 });
  fill(s, ['CH4', 'O2', 'O2']);
  Rules.command(s, { t: 'spark' });
  Rules.step(s);
  assert.ok(s.round);
  const id = s.round.ids[0];
  assert.deepEqual(Rules.command(s, { t: 'grab', id, x: 0, y: 0 }), []);
});

// ---------- random play ----------
// Thousands of random moves on every level. After each one the game must still make sense.
function checkState(s, L, start) {
  const ids = new Set(s.atoms.map(a => a.id));
  const pairs = new Set();
  for (const b of s.bonds) {
    assert.ok(ids.has(b.a) && ids.has(b.b), 'a bond points at a missing atom');
    assert.ok(b.n >= 1 && b.n <= 3, `bond of ${b.n}`);
    const key = Math.min(b.a, b.b) + '-' + Math.max(b.a, b.b);
    assert.ok(!pairs.has(key), 'two bonds between the same atoms'); pairs.add(key);
  }
  for (const a of s.atoms) {
    assert.ok(Rules.freeHands(s, a) >= 0, `${a.el} has more bonds than hands`);
    assert.ok(Number.isFinite(a.x) && Number.isFinite(a.y), 'an atom lost its position');
    const group = Rules.groupOf(s, a.id);
    assert.equal(s.bonds.filter(b => group.has(b.a)).length, group.size - 1, 'a molecule is not a tree');
  }
  for (const [key, n] of Object.entries(s.made)) assert.ok(n <= (s.goal[key] || 0), `made more ${key} than asked`);
  if (s.fixed) assert.equal(sorted(Rules.tally(s)), start, 'atoms were made or lost in a reaction');
  assert.ok(Number.isFinite(s.energy));
}
function randomPlay(L, seed, moves) {
  const s = Rules.create(L, { seed, w: 900, h: 560 });
  let r = seed * 9973;
  const rand = n => { r = (r * 16807) % 2147483647; return Math.floor(r / 2147483647 * n); };
  const start = sorted(Rules.tally(s));
  for (let m = 0; m < moves && s.phase === 'play'; m++) {
    const a = s.atoms[rand(s.atoms.length)], b = s.atoms[rand(s.atoms.length)], bond = s.bonds[rand(s.bonds.length)];
    switch (rand(9)) {
      case 0: case 1: case 2:                 // drag one atom next to another
        if (a && b && a !== b) dropNext(s, a.id, b.id, rand(4) > 0);
        break;
      case 3: if (a) Rules.command(s, { t: 'tighten', id: a.id }); break;
      case 4: if (bond) Rules.command(s, { t: 'loosen', a: bond.a, b: bond.b }); break;
      case 5: if (a) Rules.command(s, { t: 'letgo', id: a.id }); break;
      case 6: Rules.command(s, bond && rand(2) ? { t: 'spark', a: bond.a, b: bond.b } : { t: 'spark' }); break;
      case 7: Rules.command(s, { t: 'flame' }); break;
      case 8: if (a) { const T = Rules.tubeRect(s); Rules.command(s, { t: 'grab', id: a.id, x: a.x, y: a.y }); Rules.command(s, { t: 'move', x: rand(2) ? T.x + 60 : 100, y: 250 }); Rules.command(s, { t: 'drop', join: false }); } break;
    }
    for (let i = rand(20); i >= 0; i--) Rules.step(s);
    checkState(s, L, start);
  }
  return JSON.stringify(s);
}

test('random play on every level never breaks the rules, and replays exactly', () => {
  LEVELS.forEach((L, i) => {
    for (const seed of [11, 12]) {
      const first = randomPlay(L, seed + i, 300);
      if (seed === 11) assert.equal(randomPlay(L, seed + i, 300), first, `level ${i + 1} did not replay the same`);
    }
  });
});
