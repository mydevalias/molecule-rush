// The game's data: elements, molecules, levels and lessons. Each check is a mistake that would
// otherwise only show up when someone plays that level.
const test = require('node:test');
const assert = require('node:assert/strict');
const { Rules, ELEMENTS, LOOK, MOLECULES, LEVELS, LESSONS, LessonArt, sorted } = require('./load');

const countAtoms = key => MOLECULES[key].atoms.reduce((c, [el]) => (c[el] = (c[el] || 0) + 1, c), {});
const countSide = side => Object.entries(side).reduce((c, [key, n]) => { for (const [el, k] of Object.entries(countAtoms(key))) c[el] = (c[el] || 0) + k * n; return c; }, {});
const parseFormula = f => [...f.matchAll(/([A-Z][a-z]?)(\d*)/g)].reduce((c, [, el, n]) => (c[el] = (c[el] || 0) + (+n || 1), c), {});
const bondKey = (m, [i, j, n]) => [m.atoms[i][0], m.atoms[j][0]].sort().join('-') + n;

test('elements: the first 18, in order, each once, and every game element has a look and a size', () => {
  assert.equal(ELEMENTS.length, 18);
  assert.equal(new Set(ELEMENTS.map(([s]) => s)).size, 18);
  assert.deepEqual([ELEMENTS[0][0], ELEMENTS[5][0], ELEMENTS[16][0]], ['H', 'C', 'Cl']);
  for (const el of Object.keys(Rules.HANDS)) {
    assert.ok(ELEMENTS.some(([s]) => s === el), el);
    assert.ok(LOOK[el] && Rules.RADIUS[el], `${el} has no colour or size`);
  }
});

for (const [key, m] of Object.entries(MOLECULES)) {
  test(`molecule ${key}: real, complete and drawn right`, () => {
    assert.ok(m.name && m.fact, 'needs a name and a fact');
    assert.equal(sorted(parseFormula(m.formula)), sorted(countAtoms(key)), 'formula does not match its atoms');
    const used = m.atoms.map(() => 0), pairs = new Set();
    for (const [i, j, n] of m.bonds) {
      assert.ok(m.atoms[i] && m.atoms[j] && i !== j, `bad bond ${i}-${j}`);
      assert.ok(n >= 1 && n <= 3, `bond of ${n}`);
      assert.ok(!pairs.has(Math.min(i, j) + '-' + Math.max(i, j)), 'two bonds between the same atoms');
      pairs.add(Math.min(i, j) + '-' + Math.max(i, j));
      used[i] += n; used[j] += n;
    }
    m.atoms.forEach(([el], i) => assert.equal(used[i], Rules.HANDS[el], `${el} (atom ${i}) uses ${used[i]} of ${Rules.HANDS[el]} hands`));
    // The game recognises molecules as trees: one fewer bond than atoms, all joined up.
    assert.equal(m.bonds.length, m.atoms.length - 1, 'not a tree');
    const s = { atoms: m.atoms.map(([el], id) => ({ id, el })), bonds: m.bonds.map(([a, b, n]) => ({ a, b, n })) };
    assert.equal(Rules.groupOf(s, 0).size, m.atoms.length, 'not all joined up');
    assert.equal(Rules.KNOWN[Rules.signature(s.atoms, s.bonds)], key, 'another molecule has the same structure');
  });
}

LEVELS.forEach((L, i) => {
  test(`level ${i + 1} "${L.title}": can be played as written`, () => {
    for (const f of ['part', 'title', 'idea', 'how', 'tip', 'learned']) assert.ok(L[f], `missing ${f}`);
    assert.ok(L.art === 'table' || MOLECULES[L.show] || L.show in Rules.HANDS, `show ${L.show} is not a molecule or an element`);
    const goal = L.reaction ? L.reaction.to : L.goal;
    for (const key of Object.keys(goal)) assert.ok(MOLECULES[key], `goal ${key} is not a molecule`);
    const needsMulti = Object.keys(goal).some(key => MOLECULES[key].bonds.some(([, , n]) => n > 1));
    if (needsMulti) assert.ok(L.multi, 'a goal has a double or triple bond, so the level needs multi');
    for (const t of L.tools || []) assert.ok(['spark', 'tube', 'flame'].includes(t), `unknown tool ${t}`);
    if (L.reaction) {
      const { from, to } = L.reaction;
      for (const key of [...Object.keys(from), ...Object.keys(to), ...Object.keys(L.start || {})]) assert.ok(MOLECULES[key], key);
      assert.equal(sorted(countSide(from)), sorted(countSide(to)), 'atoms are not conserved: the equation does not balance');
      for (const key of [...Object.keys(from), ...Object.keys(to)])
        for (const b of MOLECULES[key].bonds) assert.ok(bondKey(MOLECULES[key], b) in Rules.BOND_ENERGY, `no energy for ${bondKey(MOLECULES[key], b)} in ${key}`);
      assert.ok(Number.isFinite(Rules.sideEnergy(from)) && Number.isFinite(Rules.sideEnergy(to)));
      if (L.start) for (const [key, n] of Object.entries(from)) assert.ok((L.start[key] || 0) >= n, `start has too few ${key}`);
      if (L.tube) assert.deepEqual(L.tools, ['tube', 'spark', 'flame']);
    } else {
      assert.ok(!L.tube && !L.fizzle, 'only reactions use the tube');
      for (const key of Object.keys(goal))
        for (const [el, n] of Object.entries(countAtoms(key))) assert.ok((L.atoms[el] || 0) >= n, `${key} needs ${n} ${el}, the pool has ${L.atoms[el] || 0}`);
    }
    for (const x of L.families || []) assert.ok(x >= 0 && x < 8, `family column ${x}`);
  });
});

test('levels: each part is one run of levels, so chapters come out in order', () => {
  const parts = LEVELS.map(L => L.part).filter((p, i, all) => p !== all[i - 1]);
  assert.equal(new Set(parts).size, parts.length, `a part comes back after another one: ${parts}`);
});

test('levels: no two levels share a title', () => {
  const titles = LEVELS.map(L => L.title);
  assert.equal(new Set(titles).size, titles.length, 'two levels have the same title');
});

test('lessons: each sits before a real level, with pages of the right length and pictures that exist', () => {
  assert.equal(new Set(LESSONS.map(L => L.id)).size, LESSONS.length, 'two lessons share an id');
  for (const L of LESSONS) {
    assert.ok(Number.isInteger(L.before) && L.before >= 0 && L.before < LEVELS.length, `${L.id}: before ${L.before}`);
    assert.ok(L.title && L.pages.length >= 1 && L.pages.length <= 4, `${L.id}: 1 to 4 pages`);
    const icon = LessonArt.icon(L.icon);
    assert.ok(icon.startsWith('<svg') && !icon.includes('NaN'), `${L.id}: icon ${L.icon}`);
    for (const p of L.pages) {
      assert.ok(p.title, `${L.id}: a page without a title`);
      for (const t of [p.text, p.more, p.try || '']) assert.equal((t.match(/\*\*/g) || []).length % 2, 0, `${L.id} "${p.title}": a ** is not closed`);
      const length = t => (t || '').replace(/\*\*/g, '').length;
      assert.ok(LessonArt.has(p.art), `${L.id}: no picture called ${p.art}`);
      assert.ok(p.text && length(p.text) <= 220, `${L.id} "${p.title}": the main text is ${length(p.text)} characters, keep it under 220`);
      assert.ok(p.more && length(p.more) <= 420, `${L.id} "${p.title}": the explanation is ${length(p.more)} characters, keep it between 1 and 420`);
      if (p.try) assert.ok(length(p.try) <= 100, `${L.id} "${p.title}": "try this" is ${length(p.try)} characters, keep it under 100`);
    }
  }
});

test('lessons: every level has a presentation just before it', () => {
  LEVELS.forEach((L, i) => assert.ok(LESSONS.some(x => x.before === i), `level ${i + 1} "${L.title}" has no lesson before it`));
});

test('levels: every ** in the level texts is closed', () => {
  for (const L of LEVELS) for (const f of ['idea', 'how', 'learned']) assert.equal((L[f].match(/\*\*/g) || []).length % 2, 0, `${L.title}: a ** in ${f} is not closed`);
});

test('lessons: no lesson or lesson page has the same title as a level', () => {
  const levels = new Set(LEVELS.map(L => L.title));
  for (const L of LESSONS) for (const t of [L.title, ...L.pages.map(p => p.title)]) assert.ok(!levels.has(t), `lesson ${L.id}: "${t}" is also a level's title`);
});

