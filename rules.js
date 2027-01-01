// Molecule Rush: the game rules for one level.
// No drawing, no input, no clock of its own. A level is one plain object that changes only through
//   Rules.step(state)          one tick of 1/60 s: atoms drift and the arena is topped up
//   Rules.command(state, cmd)  something the player did; returns a list of events for the screen
// Both are deterministic: the random seed lives in the state.
{
const TICK = 1 / 60;
const HANDS = { H: 1, O: 2, N: 3, C: 4, He: 0 };
const RADIUS = { H: 22, O: 29, N: 29, C: 30, He: 25 };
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

function formulaOf(atoms) {     // carbon first, then hydrogen, then the rest
  const count = {};
  for (const a of atoms) count[a.el] = (count[a.el] || 0) + 1;
  return ['C', 'H', 'N', 'O'].filter(e => count[e]).map(e => e + (count[e] > 1 ? count[e] : '')).join('');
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
const goalMet = s => Object.entries(s.goal).every(([key, n]) => (s.made[key] || 0) >= n);

// ---------- setting up ----------
// A building level has a goal and a pool of loose atoms that is kept topped up. A reaction level
// (level.reaction = { from, to }) starts with whole molecules and a fixed set of atoms: nothing is
// added or taken away, so the player has to break the molecules apart and rebuild the same atoms.
function create(level, { seed = 1, w = 900, h = 560 } = {}) {
  const r = level.reaction;
  const s = { seed, w, h, tick: 0, nextId: 1, phase: 'play', atoms: [], bonds: [], hold: null, x: 0, y: 0,
    goal: { ...(r ? r.to : level.goal) }, made: {}, pool: r ? {} : { ...level.atoms }, fixed: !!r, multi: !!level.multi, tools: [...(level.tools || [])], spawnWait: 0 };
  if (r) { for (const [key, n] of Object.entries(r.from)) for (let i = 0; i < n; i++) addMolecule(s, key); }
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
  const m = MOLECULES[key], K = 62, pad = 110, angle = random(s) * 6.283;
  let best = null;
  for (let i = 0; i < 12; i++) {
    const x = pad + random(s) * (s.w - 2 * pad), y = pad + random(s) * (s.h - 2 * pad);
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
function command(s, c) {
  const events = [];
  if (s.phase !== 'play') return events;
  if (c.t === 'grab') {
    if (atomById(s, c.id)) { s.hold = c.id; s.x = c.x; s.y = c.y; events.push({ t: 'grab' }); }
  } else if (c.t === 'move') {
    s.x = c.x; s.y = c.y;
  } else if (c.t === 'drop') {
    const held = s.hold, join = c.join && findPartner(s);
    s.hold = null;
    if (join) {
      const bond = { a: join.a.id, b: join.b.id, n: 1 };
      s.bonds.push(bond);
      events.push({ t: 'join', bond, x: (join.a.x + join.b.x) / 2, y: (join.a.y + join.b.y) / 2 });
      finishIfFull(s, join.a.id, events);
    } else if (c.join && held !== null) {       // dropped next to an atom but could not join: say why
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
  } else if (c.t === 'spark' && s.tools.includes('spark')) {   // energy in: the bond breaks
    const b = bondBetween(s, c.a, c.b);
    if (b) {
      s.bonds = s.bonds.filter(q => q !== b);
      pushApart(s, b, 200);
      if (s.hold !== null && !groupOf(s, s.hold).size) s.hold = null;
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
  if (goalMet(s)) { s.phase = 'done'; s.hold = null; events.push({ t: 'done' }); }
}

// ---------- one tick ----------
function step(s) {
  s.tick++;
  if (s.phase === 'play') topUp(s);
  moveAtoms(s);
}
// Brings back atoms used up in finished molecules, one at a time, from the edges. If every atom of an
// element is stuck in an unfinished molecule, a couple of spare ones come in so the player is never stuck.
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
    const joined = members.get(group.get(a.id)) > 1, drift = joined ? SPEED * .3 : SPEED, jitter = joined ? 2 : 6;
    a.vx += (random(s) - .5) * jitter; a.vy += (random(s) - .5) * jitter;
    const v = Math.hypot(a.vx, a.vy) || .01, want = Math.min(v + (drift - v) * .06, 420);   // settle back to a calm drift
    a.vx *= want / v; a.vy *= want / v;
  });
}

globalThis.Rules = { TICK, HANDS, RADIUS, MOLECULES, create, step, command, resize, findPartner, freeHands, canTighten, groupOf, atomById, bondsOf, census, tally };
}
