// Molecule Rush: the game rules.
// No drawing, no input, no clock of its own. The whole game is one plain JSON object that changes only through
//   Rules.step(state)               one tick of 1/60 s
//   Rules.command(state, who, cmd)  something a player did
// Both are deterministic (the random seed lives in the state), so for network play a server can run
// this same file, take commands from several players and send the state back.
{
const TICK = 1 / 60;
const HANDS = { H: 1, O: 2, N: 3, C: 4, He: 0 };
const RADIUS = { H: 22, O: 29, N: 29, C: 30, He: 25 };
const ORDER_SLOTS = 3;
const JOIN_REACH = 36;     // extra distance at which a dropped atom still finds a partner
const MAX_COMBO = 3;

// Each molecule: atoms [element, x, y] and bonds [from, to, hands]. x and y only lay out the picture.
const MOLECULES = {
  H2:    { name: 'Hydrogen', formula: 'H2', fact: 'The lightest gas there is.', atoms: [['H',-.5,0],['H',.5,0]], bonds: [[0,1,1]] },
  H2O:   { name: 'Water', formula: 'H2O', fact: 'Covers about 71% of Earth.', atoms: [['O',0,-.3],['H',-.85,.35],['H',.85,.35]], bonds: [[0,1,1],[0,2,1]] },
  NH3:   { name: 'Ammonia', formula: 'NH3', fact: 'Made into fertiliser that helps feed the world.', atoms: [['N',0,-.2],['H',-.95,.2],['H',0,.85],['H',.95,.2]], bonds: [[0,1,1],[0,2,1],[0,3,1]] },
  CH4:   { name: 'Methane', formula: 'CH4', fact: 'The main part of natural gas.', atoms: [['C',0,0],['H',-.75,-.75],['H',.75,-.75],['H',-.75,.75],['H',.75,.75]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1]] },
  O2:    { name: 'Oxygen', formula: 'O2', fact: 'About a fifth of the air you breathe.', atoms: [['O',-.6,0],['O',.6,0]], bonds: [[0,1,2]] },
  CO2:   { name: 'Carbon dioxide', formula: 'CO2', fact: 'The bubbles in fizzy drinks.', atoms: [['C',0,0],['O',-1.15,0],['O',1.15,0]], bonds: [[0,1,2],[0,2,2]] },
  H2O2:  { name: 'Peroxide', formula: 'H2O2', fact: 'Hydrogen peroxide is used to bleach hair.', atoms: [['O',-.5,0],['O',.5,0],['H',-1.05,-.8],['H',1.05,.8]], bonds: [[0,1,1],[0,2,1],[1,3,1]] },
  CH2O:  { name: 'Formaldehyde', formula: 'CH2O', fact: 'Used to preserve museum specimens.', atoms: [['C',0,0],['O',0,-1.1],['H',-.85,.6],['H',.85,.6]], bonds: [[0,1,2],[0,2,1],[0,3,1]] },
  N2:    { name: 'Nitrogen', formula: 'N2', fact: 'Makes up about 78% of the air.', atoms: [['N',-.65,0],['N',.65,0]], bonds: [[0,1,3]] },
  HCN:   { name: 'Cyanide', formula: 'HCN', fact: 'Hydrogen cyanide smells of bitter almonds and is very poisonous.', atoms: [['C',0,0],['N',1.2,0],['H',-1,0]], bonds: [[0,1,3],[0,2,1]] },
  C2H2:  { name: 'Acetylene', formula: 'C2H2', fact: 'Burns hot enough to weld steel.', atoms: [['C',-.6,0],['C',.6,0],['H',-1.6,0],['H',1.6,0]], bonds: [[0,1,3],[0,2,1],[1,3,1]] },
  C2H6:  { name: 'Ethane', formula: 'C2H6', fact: 'A part of natural gas, turned into plastics.', atoms: [['C',-.5,0],['C',.5,0],['H',-.5,-1],['H',-1.5,0],['H',-.5,1],['H',.5,-1],['H',1.5,0],['H',.5,1]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1],[1,7,1]] },
  C2H4:  { name: 'Ethylene', formula: 'C2H4', fact: 'The gas that tells fruit to ripen.', atoms: [['C',-.6,0],['C',.6,0],['H',-1.2,-.8],['H',-1.2,.8],['H',1.2,-.8],['H',1.2,.8]], bonds: [[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]] },
  CH4O:  { name: 'Methanol', formula: 'CH4O', fact: 'Used as racing fuel. Poisonous to drink.', atoms: [['C',-.5,0],['O',.55,0],['H',-.5,-1],['H',-1.5,0],['H',-.5,1],['H',1.2,.75]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1]] },
  CH5N:  { name: 'Methylamine', formula: 'CH5N', fact: 'Smells strongly of fish.', atoms: [['C',-.5,0],['N',.55,0],['H',-.5,-1],['H',-1.5,0],['H',-.5,1],['H',1.2,-.75],['H',1.2,.75]], bonds: [[0,1,1],[0,2,1],[0,3,1],[0,4,1],[1,5,1],[1,6,1]] },
  C2H6O: { name: 'Ethanol', formula: 'C2H6O', fact: 'The alcohol in hand gel, wine and beer.', atoms: [['C',-1,0],['C',0,0],['O',1.05,0],['H',-1,-1],['H',-2,0],['H',-1,1],['H',0,-1],['H',0,1],['H',1.7,.75]], bonds: [[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1],[1,6,1],[1,7,1],[2,8,1]] },
  N2H4:  { name: 'Hydrazine', formula: 'N2H4', fact: 'Fuel for the small thrusters on satellites.', atoms: [['N',-.5,0],['N',.5,0],['H',-1.1,-.8],['H',-1.1,.8],['H',1.1,-.8],['H',1.1,.8]], bonds: [[0,1,1],[0,2,1],[0,3,1],[1,4,1],[1,5,1]] },
  C2H4O2:{ name: 'Vinegar acid', formula: 'C2H4O2', fact: 'Acetic acid gives vinegar its sour bite.', atoms: [['C',-.7,0],['C',.35,0],['O',.8,-1],['O',1.1,.75],['H',-.7,-1],['H',-1.7,0],['H',-.7,1],['H',2,.5]], bonds: [[0,1,1],[1,2,2],[1,3,1],[0,4,1],[0,5,1],[0,6,1],[3,7,1]] },
  CH4N2O:{ name: 'Urea', formula: 'CH4N2O', fact: 'How your body gets rid of spare nitrogen.', atoms: [['C',0,0],['O',0,-1.1],['N',-.95,.45],['N',.95,.45],['H',-1.85,0],['H',-.95,1.4],['H',1.85,0],['H',.95,1.4]], bonds: [[0,1,2],[0,2,1],[0,3,1],[2,4,1],[2,5,1],[3,6,1],[3,7,1]] },
  C3H8:  { name: 'Propane', formula: 'C3H8', fact: 'The bottled gas behind many barbecues.', atoms: [['C',-1,0],['C',0,0],['C',1,0],['H',-1,-1],['H',-2,0],['H',-1,1],['H',0,-1],['H',0,1],['H',1,-1],['H',2,0],['H',1,1]], bonds: [[0,1,1],[1,2,1],[0,3,1],[0,4,1],[0,5,1],[1,6,1],[1,7,1],[2,8,1],[2,9,1],[2,10,1]] },
};

const ROUNDS = [
  { title: 'One hand each', orders: ['H2O','NH3','CH4','H2'], first: ['H2O','NH3','CH4'], atoms: 20, speed: 26, helium: 0, sparkEvery: 0 },
  { title: 'Double hands', orders: ['O2','CO2','H2O2','CH2O','H2O'], first: ['O2','CO2','H2O'], atoms: 21, speed: 32, helium: 1, sparkEvery: 0 },
  { title: 'Triple hands', orders: ['N2','HCN','C2H2','CO2','NH3'], first: ['N2','HCN','NH3'], atoms: 22, speed: 38, helium: 1, sparkEvery: 15 },
  { title: 'Carbon chains', orders: ['C2H6','C2H4','CH4O','CH5N','C2H2'], first: ['C2H4','CH4O','C2H2'], atoms: 25, speed: 40, helium: 2, sparkEvery: 13 },
  { title: 'Grand mix', orders: ['C2H6O','N2H4','C2H4O2','CH4N2O','C3H8','CO2','CH4'], first: ['N2H4','C2H4O2','CO2'], atoms: 27, speed: 46, helium: 2, sparkEvery: 10 },
];
// Score for 1, 2 and 3 stars in a full three minute round. Shorter rounds scale down.
const STARS = [[1000, 3000, 6000], [1300, 3800, 7500], [1200, 3500, 7000], [800, 2500, 6000], [800, 2500, 6000]];

// ---------- small helpers ----------
function random(s) {            // mulberry32, its state kept in s.seed
  s.seed = (s.seed + 0x6D2B79F5) | 0;
  let t = Math.imul(s.seed ^ (s.seed >>> 15), 1 | s.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const pick = (s, list) => list[Math.floor(random(s) * list.length)];
const atomById = (s, id) => s.atoms.find(a => a.id === id);
const bondsOf = (s, id) => s.bonds.filter(b => b.a === id || b.b === id);
const freeHands = (s, atom) => bondsOf(s, atom.id).reduce((n, b) => n - b.n, HANDS[atom.el]);
const isHeld = (s, ids) => Object.values(s.players).some(p => p.hold !== null && ids.has(p.hold));
const canTighten = (s, b) => b.n < 3 && freeHands(s, atomById(s, b.a)) > 0 && freeHands(s, atomById(s, b.b)) > 0;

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
function orderValue(key) {      // worth more per move the longer the molecule is
  const moves = MOLECULES[key].bonds.reduce((n, b) => n + b[2], 0);
  return Math.round((20 + moves * 20 + moves * moves * 3) / 5) * 5;
}
function orderSeconds(key) { return 45 + MOLECULES[key].atoms.length * 9; }

// ---------- setting up ----------
function create({ seed = 1, players = ['me'], roundSeconds = 180, w = 900, h = 560 } = {}) {
  const s = { v: 1, seed, w, h, roundSeconds, round: 0, phase: 'play', time: 0, tick: 0, nextId: 1,
    atoms: [], bonds: [], orders: [], sparks: [], players: {}, queue: [], orderWait: 0, spawnWait: 0, sparkWait: 0 };
  for (const id of players) s.players[id] = { hold: null, x: 0, y: 0, score: 0, roundScore: 0, combo: 0, bestCombo: 0, filled: 0, made: {}, rounds: [] };
  startRound(s);
  return s;
}
function startRound(s) {
  const r = ROUNDS[s.round];
  s.phase = 'play'; s.time = s.roundSeconds;
  s.atoms = []; s.bonds = []; s.orders = []; s.sparks = [];
  s.queue = [...r.first]; s.orderWait = 0; s.spawnWait = 0; s.sparkWait = r.sparkEvery;
  for (const p of Object.values(s.players)) { p.hold = null; p.roundScore = 0; p.combo = 0; }
  while (s.orders.length < ORDER_SLOTS) addOrder(s);
  for (let i = 0; i < r.atoms; i++) addAtom(s, neededElement(s), true);
  for (let i = 0; i < r.helium; i++) addAtom(s, 'He', true);
}
function resize(s, w, h) {
  const fx = w / s.w, fy = h / s.h;
  s.w = w; s.h = h;
  for (const a of s.atoms) { a.x *= fx; a.y *= fy; }
}
function addOrder(s) {
  const open = s.orders.map(o => o.key);
  const choices = ROUNDS[s.round].orders.filter(k => !open.includes(k) && k !== s.lastOrder);
  const key = s.queue.shift() || pick(s, choices);
  s.lastOrder = key;
  const seconds = orderSeconds(key);
  s.orders.push({ id: s.nextId++, key, left: seconds, seconds, value: orderValue(key) });
}
function shortage(s) {          // element -> how many more the open orders need than float around
  const need = { H: 0, O: 0, N: 0, C: 0 };
  for (const o of s.orders) for (const [el] of MOLECULES[o.key].atoms) need[el]++;
  for (const a of s.atoms) if (a.el in need) need[a.el]--;
  return need;
}
function neededElement(s) {
  const need = Object.entries(shortage(s)).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  if (need.length) return need[0][0];
  const key = pick(s, ROUNDS[s.round].orders);
  return pick(s, MOLECULES[key].atoms)[0];
}
function addAtom(s, el, anywhere) {
  const r = RADIUS[el], angle = random(s) * 6.283, speed = ROUNDS[s.round].speed;
  let best = null;
  for (let i = 0; i < 12; i++) {   // the emptiest of a few random spots
    let x = r + random(s) * (s.w - 2 * r), y = r + random(s) * (s.h - 2 * r);
    if (!anywhere) { if (random(s) < .5) x = random(s) < .5 ? r : s.w - r; else y = random(s) < .5 ? r : s.h - r; }
    const room = Math.min(...s.atoms.map(a => Math.hypot(a.x - x, a.y - y)), 1e4);
    if (!best || room > best.room) best = { x, y, room };
  }
  s.atoms.push({ id: s.nextId++, el, x: best.x, y: best.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, born: s.tick });
}

// ---------- what players do ----------
// { t:'grab', id, x, y }  { t:'move', x, y }  { t:'drop', join }  { t:'tighten', id, with }  { t:'letgo', id }  { t:'pop', id }  { t:'next' }
function command(s, who, c) {
  const p = s.players[who], events = [];
  if (!p) return events;
  if (c.t === 'next') {
    if (s.phase === 'break') { s.round++; startRound(s); events.push({ t: 'round', round: s.round }); }
    return events;
  }
  if (s.phase !== 'play') return events;
  if (c.t === 'grab') {
    if (atomById(s, c.id) && !isHeld(s, groupOf(s, c.id))) { p.hold = c.id; p.x = c.x; p.y = c.y; events.push({ t: 'grab', who, id: c.id }); }
  } else if (c.t === 'move') {
    p.x = c.x; p.y = c.y;
  } else if (c.t === 'drop') {
    const join = c.join && findPartner(s, who);
    p.hold = null;
    if (join) {
      s.bonds.push({ a: join.a.id, b: join.b.id, n: 1 });
      events.push({ t: 'join', who, x: (join.a.x + join.b.x) / 2, y: (join.a.y + join.b.y) / 2 });
      finishIfFull(s, who, join.a.id, events);
    }
  } else if (c.t === 'tighten') {
    const b = bondsOf(s, c.id).find(b => (c.with === undefined || b.a === c.with || b.b === c.with) && canTighten(s, b));
    if (b && !heldByOther(s, who, c.id)) {
      b.n++;
      const A = atomById(s, b.a), B = atomById(s, b.b);
      events.push({ t: 'tighten', who, n: b.n, x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 });
      finishIfFull(s, who, c.id, events);
    }
  } else if (c.t === 'letgo') {
    const a = atomById(s, c.id);
    if (a && bondsOf(s, c.id).length && !heldByOther(s, who, c.id)) {
      s.bonds = s.bonds.filter(b => b.a !== c.id && b.b !== c.id);
      events.push({ t: 'letgo', who, x: a.x, y: a.y });
    }
  } else if (c.t === 'pop') {
    const k = s.sparks.find(k => k.id === c.id);
    if (k) { s.sparks = s.sparks.filter(q => q !== k); addScore(p, 10); events.push({ t: 'pop', who, x: k.x, y: k.y, points: 10 }); }
  }
  return events;
}
function heldByOther(s, who, id) {
  const group = groupOf(s, id);
  return Object.entries(s.players).some(([k, p]) => k !== who && group.has(p.hold));
}
// The pair of atoms that would join hands if this player let go right now, or null.
function findPartner(s, who) {
  const hold = s.players[who].hold;
  if (hold === null || !atomById(s, hold)) return null;
  const mine = groupOf(s, hold);
  const open = s.atoms.filter(a => freeHands(s, a) > 0);
  let best = null;
  for (const a of open) if (mine.has(a.id)) for (const b of open) if (!mine.has(b.id)) {
    const d = Math.hypot(a.x - b.x, a.y - b.y) - RADIUS[a.el] - RADIUS[b.el];
    const rank = d - (a.id === hold ? 25 : 0);
    if (d < JOIN_REACH && (!best || rank < best.rank) && !heldByOther(s, who, b.id)) best = { a, b, rank };
  }
  return best;
}
function addScore(p, n) { p.score += n; p.roundScore += n; }

function finishIfFull(s, who, id, events) {
  const ids = groupOf(s, id), atoms = s.atoms.filter(a => ids.has(a.id));
  if (atoms.some(a => freeHands(s, a) > 0)) return;
  const bonds = s.bonds.filter(b => ids.has(b.a)), p = s.players[who];
  const key = KNOWN[signature(atoms, bonds)] || null;
  const order = s.orders.filter(o => o.key === key).sort((a, b) => a.left - b.left)[0];
  let points = atoms.length * 5;
  if (order) {
    p.combo++; p.bestCombo = Math.max(p.bestCombo, p.combo); p.filled++;
    const fast = Math.round(order.value * .5 * order.left / order.seconds);
    points = Math.round((order.value + fast) * multiplier(p.combo) / 5) * 5;
    s.orders = s.orders.filter(o => o !== order);
    s.orderWait = Math.max(s.orderWait, .8);
  }
  const first = !!key && !p.made[key];
  if (key) p.made[key] = (p.made[key] || 0) + 1;
  addScore(p, points);
  s.atoms = s.atoms.filter(a => !ids.has(a.id));
  s.bonds = s.bonds.filter(b => !ids.has(b.a));
  for (const q of Object.values(s.players)) if (ids.has(q.hold)) q.hold = null;
  events.push({ t: 'made', who, key, first, formula: key ? MOLECULES[key].formula : formulaOf(atoms), order: order ? order.id : null, points,
    combo: order ? p.combo : 0, atoms: atoms.map(a => ({ id: a.id, el: a.el, x: a.x, y: a.y })), bonds: bonds.map(b => ({ ...b })) });
}
const multiplier = combo => Math.min(MAX_COMBO, 1 + Math.max(0, combo - 1) * .25);

// ---------- one tick ----------
function step(s) {
  const events = [];
  if (s.phase !== 'play') return events;
  s.tick++; s.time -= TICK;
  if (s.time <= 0) { endRound(s, events); return events; }
  updateOrders(s, events);
  updateSupply(s);
  updateSparks(s, events);
  moveAtoms(s);
  return events;
}
function endRound(s, events) {
  s.time = 0;
  for (const p of Object.values(s.players)) {
    p.hold = null;
    p.rounds.push({ score: p.roundScore, stars: starsFor(s, s.round, p.roundScore) });
  }
  s.phase = s.round === ROUNDS.length - 1 ? 'over' : 'break';
  events.push({ t: s.phase, round: s.round });
}
const starGoals = (s, round) => STARS[round].map(n => Math.round(n * s.roundSeconds / 180 / 10) * 10);
const starsFor = (s, round, score) => starGoals(s, round).filter(n => score >= n).length;

function updateOrders(s, events) {
  for (const o of s.orders) o.left -= TICK;
  const late = s.orders.filter(o => o.left <= 0);
  if (late.length) {
    s.orders = s.orders.filter(o => o.left > 0);
    for (const p of Object.values(s.players)) p.combo = 0;
    for (const o of late) events.push({ t: 'expired', order: o.id, key: o.key });
  }
  s.orderWait -= TICK;
  if (s.orders.length < ORDER_SLOTS && s.orderWait <= 0) { addOrder(s); s.orderWait = .8; events.push({ t: 'order' }); }
}
// Keeps the arena filled, and makes sure the atoms for the open orders are always in it.
function updateSupply(s) {
  s.spawnWait -= TICK;
  if (s.spawnWait > 0) return;
  s.spawnWait = .35;
  const r = ROUNDS[s.round], need = shortage(s), missing = Object.values(need).some(n => n > 0);
  const count = s.atoms.length, target = r.atoms + r.helium;
  if (count < target || (missing && count < target + 8)) { addAtom(s, neededElement(s), false); return; }
  if (count > target || missing) {   // crowded: quietly remove the oldest loose atom that no order needs
    const spare = s.atoms.find(a => need[a.el] < 0 && s.tick - a.born > 300 && !bondsOf(s, a.id).length && !isHeld(s, new Set([a.id])));
    if (spare) s.atoms = s.atoms.filter(a => a !== spare);
  }
}
function updateSparks(s, events) {
  const r = ROUNDS[s.round];
  if (r.sparkEvery) {
    s.sparkWait -= TICK;
    if (s.sparkWait <= 0) {
      s.sparkWait = r.sparkEvery * (.7 + random(s) * .6);
      const left = random(s) < .5, y = s.h * (.15 + random(s) * .7), angle = (random(s) - .5) * .8;
      s.sparks.push({ id: s.nextId++, x: left ? -20 : s.w + 20, y, vx: (left ? 1 : -1) * Math.cos(angle) * 95, vy: Math.sin(angle) * 95 });
      events.push({ t: 'spark' });
    }
  }
  s.sparks = s.sparks.filter(k => {
    k.x += k.vx * TICK; k.y += k.vy * TICK;
    if (k.y < 15 || k.y > s.h - 15) k.vy = -k.vy;
    const hit = s.atoms.find(a => Math.hypot(a.x - k.x, a.y - k.y) < RADIUS[a.el] + 12 && bondsOf(s, a.id).length && !isHeld(s, groupOf(s, a.id)));
    if (hit) {
      const broken = bondsOf(s, hit.id)[0];
      s.bonds = s.bonds.filter(b => b !== broken);
      events.push({ t: 'zap', x: k.x, y: k.y });
    }
    return !hit && k.x > -40 && k.x < s.w + 40;
  });
}
function moveAtoms(s) {
  const speed = ROUNDS[s.round].speed, held = new Set(), anchor = new Map(), group = new Map();
  for (const p of Object.values(s.players)) if (p.hold !== null) { anchor.set(p.hold, p); for (const id of groupOf(s, p.hold)) held.add(id); }
  for (const a of s.atoms) if (!group.has(a.id)) for (const id of groupOf(s, a.id)) group.set(id, a.id);

  const before = s.atoms.map(a => [a.x, a.y]);
  for (const a of s.atoms) {
    const p = anchor.get(a.id);
    if (p) { a.x += (p.x - a.x) * .45; a.y += (p.y - a.y) * .45; }
    else { a.x += a.vx * TICK; a.y += a.vy * TICK; }
  }
  // Push or pull a pair towards a distance. An atom in a player's grip does not give way.
  const settle = (a, b, want, strength) => {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01;
    const fa = anchor.has(a.id) ? 0 : 1, fb = anchor.has(b.id) ? 0 : 1;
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
    a.vx += (random(s) - .5) * 6; a.vy += (random(s) - .5) * 6;
    const v = Math.hypot(a.vx, a.vy) || .01, want = Math.min(v + (speed - v) * .06, 420);   // settle back to a calm drift
    a.vx *= want / v; a.vy *= want / v;
  });
}

globalThis.Rules = { TICK, HANDS, RADIUS, MOLECULES, ROUNDS, STARS, create, step, command, resize, findPartner, freeHands, canTighten, groupOf, bondsOf, atomById, multiplier, starGoals, signature, KNOWN };
}
