// Molecule Rush: the game rules for one level.
// No drawing, no input, no clock of its own. A level is one plain object that changes only through
//   Rules.step(state)          one tick of 1/60 s: atoms drift and the arena is topped up
//   Rules.command(state, cmd)  something the player did; returns a list of events for the screen
// Both are deterministic: the random seed lives in the state.
{
const TICK = 1 / 60;
// Hands: the bonds an atom makes. Atoms in the same column of the periodic table have the same number.
const HANDS = { H: 1, O: 2, N: 3, C: 4, He: 0, F: 1, Cl: 1, S: 2 };
const RADIUS = { H: 22, O: 29, N: 29, C: 30, He: 25, F: 26, Cl: 32, S: 32 };
const JOIN_REACH = 36;     // extra distance at which a dropped atom still finds a partner
const SPEED = 24;          // how fast loose atoms drift

const MOLECULES = globalThis.MOLECULES;   // from molecules.js

// ---------- small helpers ----------
function random(s) {            // mulberry32, its state kept in s.seed
  s.seed = (s.seed + 0x6D2B79F5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const atomById = (s, id) => s.atoms.find(a => a.id === id);
const bondsOf = (s, id) => s.bonds.filter(b => b.a === id || b.b === id);
const freeHands = (s, atom) => bondsOf(s, atom.id).reduce((n, b) => n - b.n, HANDS[atom.el]);
const canTighten = (s, b) => s.multi && b.n < 3 && freeHands(s, atomById(s, b.a)) > 0 && freeHands(s, atomById(s, b.b)) > 0;

function groupOf(s, id) {       // ids of every atom joined to this one
  const seen = new Set([id]);
  for (const at of seen) for (const b of s.bonds) {
    if (b.a === at) seen.add(b.b);
    if (b.b === at) seen.add(b.a);
  }
  return seen;
}

// A text that is equal for two molecules exactly when they have the same structure. Groups are always trees.
function signature(atoms, bonds) {
  const links = new Map(atoms.map(a => [a.id, []]));
  for (const b of bonds) { links.get(b.a).push([b.b, b.n]); links.get(b.b).push([b.a, b.n]); }
  const el = new Map(atoms.map(a => [a.id, a.el]));
  const walk = (id, from) => el.get(id) + '(' + links.get(id).filter(([to]) => to !== from).map(([to, n]) => n + walk(to, id)).sort().join('') + ')';
  return atoms.map(a => walk(a.id, null)).sort()[0];
}
const KNOWN = {};
for (const [key, m] of Object.entries(MOLECULES))
  KNOWN[signature(m.atoms.map(([el], id) => ({ id, el })), m.bonds.map(([a, b, n]) => ({ a, b, n })))] = key;

function formulaOf(atoms) {     // carbon first, then hydrogen, then the rest in alphabetical order
  const count = {};
  for (const a of atoms) count[a.el] = (count[a.el] || 0) + 1;
  const order = ['C', 'H', ...Object.keys(count).filter(e => e !== 'C' && e !== 'H').sort()];
  return order.filter(e => count[e]).map(e => e + (count[e] > 1 ? count[e] : '')).join('');
}
// Whole known molecules floating in the arena right now, such as { CH4: 1, O2: 2 }.
function census(s) {
  const seen = new Set(), count = {};
  for (const a of s.atoms) if (!seen.has(a.id)) {
    const ids = groupOf(s, a.id); ids.forEach(id => seen.add(id));
    const atoms = s.atoms.filter(q => ids.has(q.id));
    if (atoms.some(q => freeHands(s, q) > 0)) continue;
    const key = KNOWN[signature(atoms, s.bonds.filter(b => ids.has(b.a)))];
    if (key) count[key] = (count[key] || 0) + 1;
  }
  return count;
}
// Every atom in the level, in the arena or in finished products: in a reaction this never changes.
function tally(s) {
  const count = {};
  for (const a of s.atoms) count[a.el] = (count[a.el] || 0) + 1;
  for (const [key, n] of Object.entries(s.made)) for (const [el] of MOLECULES[key].atoms) count[el] = (count[el] || 0) + n;
  return count;
}
// In a tube level the tube must also be empty at the end: anything left over means the amounts were wrong.
const goalMet = s => Object.entries(s.goal).every(([key, n]) => (s.made[key] || 0) >= n) && !(s.tube && s.atoms.some(a => a.tube));

// ---------- the test tube ----------
// In a tube level (level.tube) the player drags whole molecules into a test tube on the right and adds
// energy: the spark is a quick kick, the flame is steady heat for as long as it is on. A reaction marked
// keepsGoing (burning) needs only the kick, because the heat of each reaction breaks the next molecules.
// Any other reaction runs only while the flame is on. The atoms rearrange by themselves.
// Average bond energies in kJ per mole, from standard tables: breaking a bond takes this much in,
// making it gives the same amount out.
const BOND_ENERGY = { 'H-H1': 436, 'O-O1': 146, 'O-O2': 498, 'H-O1': 463, 'C-H1': 413, 'C-C1': 348, 'C-C2': 614, 'C-C3': 839,
  'C-O1': 358, 'C-O2': 799, 'N-N1': 163, 'N-N2': 418, 'N-N3': 945, 'H-N1': 391, 'C-N1': 293,
  'Cl-H1': 431, 'F-H1': 567, 'Cl-Cl1': 242, 'F-F1': 158, 'C-Cl1': 339, 'C-F1': 485, 'H-S1': 363,
  'C-N2': 615, 'C-N3': 887, 'C-S1': 272 };   // no C=S: the tables used here do not list one, so no reaction may use it
const bondEnergy = key => MOLECULES[key].bonds.reduce((t, [i, j, n]) => t + BOND_ENERGY[[MOLECULES[key].atoms[i][0], MOLECULES[key].atoms[j][0]].sort().join('-') + n], 0);
const sideEnergy = list => Object.entries(list).reduce((t, [key, n]) => t + n * bondEnergy(key), 0);
// On a tall screen (a phone) the tube is shorter, so the tip below it does not cover the flame.
function tubeRect(s) { const w = Math.max(200, Math.min(250, s.w * .27)), top = 110, below = s.h > s.w * 1.2 ? 330 : 125; return { x: s.w - w - 24, y: top, w, h: s.h - top - below }; }
// Whole known molecules in the tube, as { key: [an atom id of each] }.
function inTube(s) {
  const seen = new Set(), found = {};
  for (const a of s.atoms) if (a.tube && !seen.has(a.id)) {
    const ids = groupOf(s, a.id); ids.forEach(id => seen.add(id));
    const atoms = s.atoms.filter(q => ids.has(q.id));
    if (atoms.some(q => freeHands(s, q) > 0)) continue;
    const key = KNOWN[signature(atoms, s.bonds.filter(b => ids.has(b.a)))];
    if (key) (found[key] = found[key] || []).push(a.id);
  }
  return found;
}
const ready = s => Object.entries(s.reaction.from).every(([key, n]) => (inTube(s)[key] || []).length >= n);
const tubeCount = s => Object.fromEntries(Object.entries(inTube(s)).map(([k, ids]) => [k, ids.length]));
// One round of the reaction: the starting molecules break apart (energy in), then the same atoms join
// up as the products (energy out), then the products are counted.
function startRound(s, events) {
  const found = inTube(s), ids = new Set();
  for (const [key, n] of Object.entries(s.reaction.from)) for (const id of found[key].slice(0, n)) groupOf(s, id).forEach(q => ids.add(q));
  s.bonds = s.bonds.filter(b => !ids.has(b.a));
  const atoms = s.atoms.filter(a => ids.has(a.id)), cx = atoms.reduce((t, a) => t + a.x, 0) / atoms.length, cy = atoms.reduce((t, a) => t + a.y, 0) / atoms.length;
  for (const a of atoms) { const d = Math.hypot(a.x - cx, a.y - cy) || 1; a.vx = (a.x - cx) / d * 160; a.vy = (a.y - cy) / d * 160; }
  const energy = sideEnergy(s.reaction.from);
  s.energy -= energy; s.taken += energy;
  s.round = { t: 0, stage: 'break', ids: [...ids] };
  events.push({ t: 'break', energy, x: cx, y: cy });
}
function formProducts(s, events) {
  const free = s.atoms.filter(a => s.round.ids.includes(a.id)), roots = [];
  for (const [key, n] of Object.entries(s.reaction.to)) for (let k = 0; k < n; k++) {
    const m = MOLECULES[key], links = m.atoms.map((_, i) => m.bonds.filter(([a, b]) => a === i || b === i).length);
    const centre = links.indexOf(Math.max(...links)), picked = [];
    const take = (el, near) => {              // the free atom of this element closest to a point
      let best = null;
      for (const a of free) if (a.el === el && (!best || Math.hypot(a.x - near.x, a.y - near.y) < Math.hypot(best.x - near.x, best.y - near.y))) best = a;
      free.splice(free.indexOf(best), 1); return best;
    };
    picked[centre] = take(m.atoms[centre][0], free[0]);
    m.atoms.forEach(([el], i) => { if (i !== centre) picked[i] = take(el, picked[centre]); });
    for (const [a, b, n] of m.bonds) s.bonds.push({ a: picked[a].id, b: picked[b].id, n });
    roots.push(picked[centre].id);
  }
  const energy = sideEnergy(s.reaction.to);
  s.energy += energy; s.given += energy;
  s.round.stage = 'form'; s.round.t = 0; s.round.roots = roots;
  const A = atomById(s, roots[0]);
  events.push({ t: 'form', energy, x: A.x, y: A.y });
}
function react(s, events) {
  if (s.round) {
    s.round.t += TICK;
    if (s.round.stage === 'break' && s.round.t >= .8) formProducts(s, events);
    else if (s.round.stage === 'form' && s.round.t >= .9) {      // count the products one by one
      s.round.t = .55;
      const id = s.round.roots.shift();
      if (atomById(s, id)) finishIfFull(s, id, events);
      if (!s.round.roots.length) { s.round = null; s.wait = s.keepsGoing ? .3 : 1; }
    }
    return;
  }
  if (s.wait > 0) { s.wait -= TICK; return; }
  const hot = s.keepsGoing ? s.burning : s.flame;
  if (!hot) { s.warm = 0; return; }
  if (ready(s)) {
    s.warm += TICK;                           // steady heat takes a moment to warm the tube
    if (s.keepsGoing || s.warm > 1.2) { s.warm = 0; s.reacted = true; startRound(s, events); }
  } else if (s.reacted || s.burning) {       // nothing more can react
    s.reacted = false; s.burning = false;
    const left = tubeCount(s);
    events.push({ t: 'stopped', left, burning: s.keepsGoing });
    if (goalMet(s)) finish(s, events);
  }
}
function finish(s, events) { if (s.phase === 'play') { s.phase = 'done'; s.hold = null; events.push({ t: 'done' }); } }

// ---------- setting up ----------
// A building level has a goal and a pool of loose atoms that is kept topped up. A reaction level
// (level.reaction = { from, to }) starts with whole molecules and a fixed set of atoms: nothing is
// added or taken away, so the player has to break the molecules apart and rebuild the same atoms.
function create(level, { seed = 1, w = 900, h = 560 } = {}) {
  const r = level.reaction;
  const s = { seed, w, h, tick: 0, nextId: 1, phase: 'play', atoms: [], bonds: [], hold: null, x: 0, y: 0,
    goal: { ...(r ? r.to : level.goal) }, made: {}, pool: r ? {} : { ...level.atoms }, fixed: !!r, multi: !!level.multi, tools: [...(level.tools || [])], spawnWait: 0,
    tube: !!level.tube, reaction: r || null, keepsGoing: !!(r && r.keepsGoing), flame: false, burning: false, round: null, wait: 0, warm: 0, reacted: false,
    energy: 0, taken: 0, given: 0 };
  if (r) { for (const [key, n] of Object.entries(level.start || r.from)) for (let i = 0; i < n; i++) addMolecule(s, key); }
  for (const [el, n] of Object.entries(s.pool)) for (let i = 0; i < n; i++) addAtom(s, el, true);
  return s;
}
function resize(s, w, h) {
  const fx = w / s.w, fy = h / s.h;
  s.w = w; s.h = h;
  for (const a of s.atoms) { a.x *= fx; a.y *= fy; }
}
function addAtom(s, el, anywhere) {
  const r = RADIUS[el], angle = random(s) * 6.283;
  let best = null;
  for (let i = 0; i < 12; i++) {   // the emptiest of a few random spots
    let x = r + random(s) * (s.w - 2 * r), y = r + random(s) * (s.h - 2 * r);
    if (!anywhere) { if (random(s) < .5) x = random(s) < .5 ? r : s.w - r; else y = random(s) < .5 ? r : s.h - r; }
    const room = Math.min(...s.atoms.map(a => Math.hypot(a.x - x, a.y - y)), 1e4);
    if (!best || room > best.room) best = { x, y, room };
  }
  s.atoms.push({ id: s.nextId++, el, x: best.x, y: best.y, vx: Math.cos(angle) * SPEED, vy: Math.sin(angle) * SPEED });
}
function addMolecule(s, key) {   // a whole molecule, laid out as in its picture, in the emptiest of a few spots
  const m = MOLECULES[key], K = 62, pad = 110, angle = random(s) * 6.283, right = s.tube ? tubeRect(s).x - 50 : s.w;
  let best = null;
  for (let i = 0; i < 12; i++) {
    const x = pad + random(s) * Math.max(0, right - 2 * pad), y = pad + random(s) * (s.h - 2 * pad);
    const room = Math.min(...s.atoms.map(a => Math.hypot(a.x - x, a.y - y)), 1e4);
    if (!best || room > best.room) best = { x, y, room };
  }
  const ids = m.atoms.map(([el, x, y]) => {
    s.atoms.push({ id: s.nextId, el, x: best.x + x * K, y: best.y + y * K, vx: Math.cos(angle) * SPEED, vy: Math.sin(angle) * SPEED });
    return s.nextId++;
  });
  for (const [a, b, n] of m.bonds) s.bonds.push({ a: ids[a], b: ids[b], n });
}

// ---------- what the player does ----------
// { t:'grab', id, x, y }  { t:'move', x, y }  { t:'drop', join }  { t:'tighten', id, with }
// { t:'loosen', a, b }  take one hand off the bond between atoms a and b
// { t:'letgo', id }      pull an atom free of all its bonds
// { t:'spark', a, b }    break the whole bond between atoms a and b
// In a level with the spark tool, bonds break only with the spark: loosen and letgo do nothing there.
// In a tube level: { t:'spark' } gives the tube a quick kick of energy, { t:'flame' } turns the flame on or off.
function command(s, c) {
  const events = [];
  if (s.phase !== 'play') return events;
  if (c.t === 'grab') {
    if (atomById(s, c.id) && !(s.round && s.round.ids.includes(c.id))) { s.hold = c.id; s.x = c.x; s.y = c.y; events.push({ t: 'grab' }); }
  } else if (c.t === 'move') {
    s.x = c.x; s.y = c.y;
  } else if (c.t === 'drop') {
    const held = s.hold, join = c.join && findPartner(s);
    s.hold = null;
    if (s.tube && held !== null && atomById(s, held)) {       // dropped in the tube or outside it
      const ids = groupOf(s, held), atoms = s.atoms.filter(a => ids.has(a.id)), T = tubeRect(s);
      const inside = s.x > T.x - 10;      // where the player let go
      const was = atoms[0].tube;
      for (const a of atoms) a.tube = inside;
      if (was !== inside) events.push({ t: inside ? 'in' : 'out' });
      if (!inside && goalMet(s)) finish(s, events);
    }
    if (join) {
      const bond = { a: join.a.id, b: join.b.id, n: 1 };
      s.bonds.push(bond);
      events.push({ t: 'join', bond, x: (join.a.x + join.b.x) / 2, y: (join.a.y + join.b.y) / 2 });
      finishIfFull(s, join.a.id, events);
    } else if (c.join && held !== null && !s.tube) {       // dropped next to an atom but could not join: say why
      const n = nearestOther(s, held);
      if (n && HANDS[n.el] === 0) events.push({ t: 'noble' });
      else if (n) events.push({ t: 'full' });
    }
  } else if (c.t === 'tighten') {
    const b = bondsOf(s, c.id).find(b => (c.with === undefined || b.a === c.with || b.b === c.with) && canTighten(s, b));
    if (b) {
      b.n++;
      const A = atomById(s, b.a), B = atomById(s, b.b);
      events.push({ t: 'tighten', n: b.n, x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
      finishIfFull(s, c.id, events);
    }
  } else if (c.t === 'letgo' && !s.tools.includes('spark')) {
    const a = atomById(s, c.id);
    if (a && bondsOf(s, c.id).length) {
      s.bonds = s.bonds.filter(b => b.a !== c.id && b.b !== c.id);
      events.push({ t: 'letgo', x: a.x, y: a.y });
    }
  } else if (c.t === 'loosen' && !s.tools.includes('spark')) {
    const b = bondBetween(s, c.a, c.b);
    if (b) {
      b.n--;
      if (!b.n) { s.bonds = s.bonds.filter(q => q !== b); pushApart(s, b, 60); }
      const A = atomById(s, b.a), B = atomById(s, b.b);
      events.push({ t: 'loosen', n: b.n, x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
    }
  } else if (c.t === 'spark' && s.tube) {                    // a quick kick of energy for the tube
    events.push({ t: 'kick' });
    if (s.round || s.burning) { /* already reacting */ }
    else if (!ready(s)) events.push({ t: 'notready', has: tubeCount(s) });
    else if (s.keepsGoing) { s.burning = true; events.push({ t: 'lit', by: 'spark' }); }
    else events.push({ t: 'fizzle' });
  } else if (c.t === 'flame' && s.tube) {                    // steady heat, on or off
    s.flame = !s.flame;
    events.push({ t: 'flame', on: s.flame });
    if (s.flame && !s.round && !s.burning) {
      if (!ready(s)) events.push({ t: 'notready', has: tubeCount(s) });
      else if (s.keepsGoing) { s.burning = true; events.push({ t: 'lit', by: 'flame' }); }
    }
  } else if (c.t === 'spark' && s.tools.includes('spark')) {   // energy in: the bond breaks
    const b = bondBetween(s, c.a, c.b);
    if (b) {
      s.bonds = s.bonds.filter(q => q !== b);
      pushApart(s, b, 200);
      const A = atomById(s, b.a), B = atomById(s, b.b);
      events.push({ t: 'spark', n: b.n, els: [A.el, B.el], x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
    }
  }
  return events;
}
// The pair of atoms that would join hands if the player let go right now, or null.
function findPartner(s) {
  if (s.hold === null || !atomById(s, s.hold)) return null;
  const mine = groupOf(s, s.hold);
  const open = s.atoms.filter(a => freeHands(s, a) > 0);
  let best = null;
  for (const a of open) if (mine.has(a.id)) for (const b of open) if (!mine.has(b.id)) {
    const d = Math.hypot(a.x - b.x, a.y - b.y) - RADIUS[a.el] - RADIUS[b.el];
    const rank = d - (a.id === s.hold ? 25 : 0);
    if (d < JOIN_REACH && (!best || rank < best.rank)) best = { a, b, rank };
  }
  return best;
}
const bondBetween = (s, a, b) => s.bonds.find(q => (q.a === a && q.b === b) || (q.a === b && q.b === a));
// After a bond breaks, the two pieces drift away from each other so the break is easy to see.
function pushApart(s, bond, speed) {
  const A = atomById(s, bond.a), B = atomById(s, bond.b), d = Math.hypot(A.x - B.x, A.y - B.y) || 1;
  const ux = (A.x - B.x) / d, uy = (A.y - B.y) / d, sideA = groupOf(s, A.id), sideB = groupOf(s, B.id);
  if (sideA.has(B.id)) return;             // still joined some other way: nothing splits
  for (const a of s.atoms) {
    if (sideA.has(a.id)) { a.vx = ux * speed; a.vy = uy * speed; }
    if (sideB.has(a.id)) { a.vx = -ux * speed; a.vy = -uy * speed; }
  }
}
// The closest atom outside the carried group, if one is within joining reach, or null.
function nearestOther(s, id) {
  const group = groupOf(s, id), mine = s.atoms.filter(a => group.has(a.id));
  let best = null, gap = JOIN_REACH;
  for (const n of s.atoms) if (!group.has(n.id)) for (const a of mine) {
    const d = Math.hypot(a.x - n.x, a.y - n.y) - RADIUS[a.el] - RADIUS[n.el];
    if (d < gap) { gap = d; best = n; }
  }
  return best;
}
function finishIfFull(s, id, events) {
  const ids = groupOf(s, id), atoms = s.atoms.filter(a => ids.has(a.id));
  if (atoms.some(a => freeHands(s, a) > 0)) return;
  const bonds = s.bonds.filter(b => ids.has(b.a));
  const key = KNOWN[signature(atoms, bonds)] || null;
  const counted = !!key && (s.made[key] || 0) < (s.goal[key] || 0);
  const kept = s.fixed && !counted;      // in a reaction the atoms are all there is, so a wrong molecule stays
  if (counted) s.made[key] = (s.made[key] || 0) + 1;
  if (!kept) {
    s.atoms = s.atoms.filter(a => !ids.has(a.id));
    s.bonds = s.bonds.filter(b => !ids.has(b.a));
    if (ids.has(s.hold)) s.hold = null;
  }
  events.push({ t: 'made', key, counted, kept, formula: key ? MOLECULES[key].formula : formulaOf(atoms),
    atoms: atoms.map(a => ({ id: a.id, el: a.el, x: a.x, y: a.y })), bonds: bonds.map(b => ({ ...b })) });
  if (goalMet(s)) finish(s, events);
}

// ---------- one tick ----------
function step(s) {
  const events = [];
  s.tick++;
  if (s.phase === 'play') { topUp(s); if (s.tube) react(s, events); }
  moveAtoms(s);
  return events;
}
// Brings back atoms used up in finished molecules, one at a time, from the edges. If every atom of an
// element is stuck in an unfinished molecule, a spare one comes in (at most two) so the player is never stuck.
function topUp(s) {
  s.spawnWait -= TICK;
  if (s.spawnWait > 0) return;
  s.spawnWait = .35;
  for (const [el, n] of Object.entries(s.pool)) {
    const all = s.atoms.filter(a => a.el === el), loose = all.filter(a => !bondsOf(s, a.id).length);
    if (all.length < n || (!loose.length && all.length < n + 2)) { addAtom(s, el, false); return; }
  }
}
function moveAtoms(s) {
  const held = new Set(s.hold === null ? [] : groupOf(s, s.hold)), group = new Map();
  for (const a of s.atoms) if (!group.has(a.id)) for (const id of groupOf(s, a.id)) group.set(id, a.id);
  const members = new Map();             // atoms per group: joined atoms drift slower, so a half-built molecule stays put
  for (const root of group.values()) members.set(root, (members.get(root) || 0) + 1);

  const before = s.atoms.map(a => [a.x, a.y]);
  for (const a of s.atoms) {
    if (a.id === s.hold) { a.x += (s.x - a.x) * .45; a.y += (s.y - a.y) * .45; }
    else { a.x += a.vx * TICK; a.y += a.vy * TICK; }
  }
  // Push or pull a pair towards a distance. The atom in the player's grip does not give way.
  const settle = (a, b, want, strength) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01;
    const fa = a.id === s.hold ? 0 : 1, fb = b.id === s.hold ? 0 : 1;
    if (!(fa + fb)) return;
    const k = (d - want) / d * strength / (fa + fb);
    a.x += dx * k * fa; a.y += dy * k * fa; b.x -= dx * k * fb; b.y -= dy * k * fb;
  };
  const byId = new Map(s.atoms.map(a => [a.id, a])), near = new Map(s.atoms.map(a => [a.id, []]));
  for (const b of s.bonds) { near.get(b.a).push(byId.get(b.b)); near.get(b.b).push(byId.get(b.a)); }
  const length = (a, b) => RADIUS[a.el] + RADIUS[b.el] + 14;
  for (let pass = 0; pass < 3; pass++) {
    for (const b of s.bonds) { const A = byId.get(b.a), B = byId.get(b.b); settle(A, B, length(A, B), .35); }
    for (const c of s.atoms) {           // spread the neighbours of an atom around it
      const list = near.get(c.id), wide = c.el === 'C' && list.length === 2 ? 1 : .85;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++)
        settle(list[i], list[j], (length(c, list[i]) + length(c, list[j])) * wide, .06);
    }
    for (let i = 0; i < s.atoms.length; i++) for (let j = i + 1; j < s.atoms.length; j++) {
      const a = s.atoms[i], b = s.atoms[j], same = group.get(a.id) === group.get(b.id);
      if (!same && (held.has(a.id) || held.has(b.id))) continue;   // what you carry passes over the rest
      const min = RADIUS[a.el] + RADIUS[b.el] + (same ? 4 : 8);
      if (Math.abs(a.x - b.x) < min && Math.hypot(a.x - b.x, a.y - b.y) < min) settle(a, b, min, .2);
    }
  }
  s.atoms.forEach((a, i) => {
    a.vx = (a.x - before[i][0]) / TICK; a.vy = (a.y - before[i][1]) / TICK;
    const r = RADIUS[a.el];
    if (a.x < r) { a.x = r; a.vx = Math.abs(a.vx); } else if (a.x > s.w - r) { a.x = s.w - r; a.vx = -Math.abs(a.vx); }
    if (a.y < r) { a.y = r; a.vy = Math.abs(a.vy); } else if (a.y > s.h - r) { a.y = s.h - r; a.vy = -Math.abs(a.vy); }
    if (s.tube && !held.has(a.id)) {          // the tube's glass: atoms inside stay in, the rest stay out
      const T = tubeRect(s);
      if (a.tube) {
        if (a.x < T.x + r + 4) { a.x = T.x + r + 4; a.vx = Math.abs(a.vx); } else if (a.x > T.x + T.w - r - 4) { a.x = T.x + T.w - r - 4; a.vx = -Math.abs(a.vx); }
        if (a.y < T.y + r + 4) { a.y = T.y + r + 4; a.vy = Math.abs(a.vy); } else if (a.y > T.y + T.h - r - 4) { a.y = T.y + T.h - r - 4; a.vy = -Math.abs(a.vy); }
      } else if (a.x > T.x - 44 - r) { a.x = T.x - 44 - r; a.vx = -Math.abs(a.vx); }
    }
    const hot = a.tube && (s.round || s.burning || s.flame), joined = members.get(group.get(a.id)) > 1;
    const drift = hot ? SPEED * 3 : joined ? SPEED * .3 : SPEED, jitter = hot ? 14 : joined ? 2 : 6;
    a.vx += (random(s) - .5) * jitter; a.vy += (random(s) - .5) * jitter;
    const v = Math.hypot(a.vx, a.vy) || .01, want = Math.min(v + (drift - v) * .06, 420);   // settle back to a calm drift
    a.vx *= want / v; a.vy *= want / v;
  });
}

globalThis.Rules = { TICK, HANDS, RADIUS, MOLECULES, BOND_ENERGY, KNOWN, signature, formulaOf, create, step, command, resize, findPartner, freeHands, canTighten, groupOf, atomById, bondsOf, census, tally, tubeRect, inTube, sideEnergy };
}
