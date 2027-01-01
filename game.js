// Molecule Rush: drawing, input and menus. It reads the state from rules.js and changes it only through Rules.command.
{
const ME = 'me';
const $ = id => document.getElementById(id);
const INK = '#1d1926';
const LOOK = {                 // body colour, shaded side, letter colour
  H: ['#ffffff', '#d9dbe8', INK], O: ['#e3262e', '#b3141f', '#fff'], N: ['#2464d8', '#1747a3', '#fff'],
  C: ['#46404f', '#2c2733', '#fff'], He: ['#7fe0dc', '#4fbdb9', INK],
};
const NEW_IN_ROUND = [
  null,
  { key: 'CO2', text: 'Oxygen and carbon can now hold two hands. Join them, then tap one of the joined atoms to add the second hand.' },
  { key: 'N2', text: 'Nitrogen holds three hands. Tap twice. Pink sparks now fly through and break molecules you have not finished, so tap a spark to pop it.' },
  { key: 'CH4O', text: 'Carbon atoms hold each other in chains. Join the big atoms first, then add the hydrogens.' },
  { key: 'C2H4O2', text: 'Everything at once, with the biggest molecules and the biggest points.' },
];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- things remembered in this browser ----------
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('molecule-rush-' + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('molecule-rush-' + key, JSON.stringify(value)); } catch {} },
};
let found = store.get('found', {}), best = store.get('best', {});
Sound.on = store.get('sound', true);

// ---------- what is on screen ----------
let game = null;               // the match being played, or null
let demo = null;               // atoms drifting behind the title
let paused = true, scale = 1, left = 0, lastSave = 0, tipUntil = 0, lastSecond = 0;
let press = null;              // { id, x, y, at, moved }
let effects = [];              // short-lived things: pops, flying molecules, points
const arms = new Map();        // smoothed arm angles per atom, view only
const canvas = $('arena'), ctx = canvas.getContext('2d');
const shown = () => game || demo;
const me = () => game.players[ME];

// ---------- pictures of molecules for cards and the book ----------
function picture(key) {
  const m = Rules.MOLECULES[key], K = 40, R = { H: 14, O: 18, N: 18, C: 19 };
  const at = m.atoms.map(([el, x, y]) => ({ el, x: x * K, y: y * K }));
  const xs = at.map(a => a.x), ys = at.map(a => a.y), pad = 21;
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) + pad - x0, h = Math.max(...ys) + pad - y0;
  const lines = m.bonds.flatMap(([a, b, n]) => {
    const A = at[a], B = at[b], d = Math.hypot(B.x - A.x, B.y - A.y), nx = -(B.y - A.y) / d, ny = (B.x - A.x) / d;
    return offsets(n, 9).map(o => `<line x1="${A.x + nx * o}" y1="${A.y + ny * o}" x2="${B.x + nx * o}" y2="${B.y + ny * o}" stroke="${INK}" stroke-width="5"/>`);
  });
  const balls = at.map(a => `<circle cx="${a.x}" cy="${a.y}" r="${R[a.el]}" fill="${LOOK[a.el][0]}" stroke="${INK}" stroke-width="3"/><text x="${a.x}" y="${a.y + 6}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="900" font-size="17" fill="${LOOK[a.el][2]}">${a.el}</text>`);
  return `<svg viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="${m.name}, ${m.formula}">${lines.join('')}${balls.join('')}</svg>`;
}
const offsets = (n, gap) => n === 1 ? [0] : n === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap];
const pretty = formula => formula.replace(/\d+/g, n => `<sub>${n}</sub>`);
const star = full => `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z" fill="${full ? '#ffc51f' : '#e5e1ec'}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;

// ---------- arena drawing ----------
let paper = null;
function fit() {
  const box = $('stage').getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  if (box.width < 10 || box.height < 10) return;
  canvas.width = box.width * dpr; canvas.height = box.height * dpr;
  scale = Math.sqrt(box.width * box.height / 480000);      // the same amount of room on every screen
  left = dpr;
  for (const s of [game, demo]) if (s) Rules.resize(s, box.width / scale, box.height / scale);
  paper = document.createElement('canvas'); paper.width = canvas.width; paper.height = canvas.height;
  const p = paper.getContext('2d'); p.scale(dpr * scale, dpr * scale);
  const W = box.width / scale, H = box.height / scale;
  const sky = p.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#ffd44d'); sky.addColorStop(1, '#ffb911');
  p.fillStyle = sky; p.fillRect(0, 0, W, H);
  p.lineJoin = 'round';
  const hexagon = (x, y, r) => { p.beginPath(); for (let i = 0; i < 6; i++) p.lineTo(x + r * Math.cos(i * Math.PI / 3 + .52), y + r * Math.sin(i * Math.PI / 3 + .52)); p.closePath(); };
  p.strokeStyle = 'rgb(255 255 255/.3)'; p.lineWidth = 16;
  const R = 150, dx = R * 1.732;
  for (const [i, j] of [[0, 0], [1, 0], [3, 0], [0, 1], [2, 1], [3, 1], [1, 2], [2, 2], [0, 3], [3, 3], [1, 4]]) { hexagon(i * dx + (j % 2 ? dx / 2 : 0) + 40, j * R * 1.5 + 30, R); p.stroke(); }
  p.fillStyle = 'rgb(255 255 255/.25)'; hexagon(W * .82, H * .3, 96); p.fill(); hexagon(W * .12, H * .85, 70); p.fill();
}

// Directions for the free hands: each goes into the widest gap between the hands already in use.
function freeAngles(taken, n, id) {
  const out = [];
  if (!taken.length) { for (let i = 0; i < n; i++) out.push(id * 1.7 + i * Math.PI * 2 / n); return out; }
  const all = [...taken];
  while (out.length < n) {
    all.sort((a, b) => a - b);
    let gap = -1, mid = 0;
    all.forEach((a, i) => { const next = i + 1 < all.length ? all[i + 1] : all[0] + Math.PI * 2; if (next - a > gap + 1e-6) { gap = next - a; mid = a + gap / 2; } });
    mid = Math.atan2(Math.sin(mid), Math.cos(mid));
    out.push(mid); all.push(mid);
  }
  return out;
}
function arm(x1, y1, x2, y2) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}
function mitten(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }

function drawBond(A, B, n) {
  const d = Math.hypot(B.x - A.x, B.y - A.y) || 1, nx = -(B.y - A.y) / d, ny = (B.x - A.x) / d;
  const ra = Rules.RADIUS[A.el], f = (ra + (d - ra - Rules.RADIUS[B.el]) / 2) / d;
  for (const o of offsets(n, 17)) {
    arm(A.x + nx * o, A.y + ny * o, B.x + nx * o, B.y + ny * o);
    const x = A.x + (B.x - A.x) * f + nx * o, y = A.y + (B.y - A.y) * f + ny * o, ux = (B.x - A.x) / d * 4, uy = (B.y - A.y) / d * 4;
    mitten(x - ux, y - uy, 6.5, LOOK[A.el][0]); mitten(x + ux, y + uy, 6.5, LOOK[B.el][0]);
  }
}
function drawAtom(a, free, taken, now, held) {
  const r = Rules.RADIUS[a.el], [body, shade, letter] = LOOK[a.el];
  const wave = calm ? 0 : Math.sin(now / 260 + a.id) * .12;
  let now_ = arms.get(a.id); const goal = freeAngles(taken, free, a.id);
  if (!now_ || now_.length !== goal.length) now_ = goal; else now_ = now_.map((v, i) => v + Math.atan2(Math.sin(goal[i] - v), Math.cos(goal[i] - v)) * .15);
  arms.set(a.id, now_);
  for (const g of now_) {
    const t = g + wave, x = a.x + Math.cos(t) * (r + 11), y = a.y + Math.sin(t) * (r + 11);
    arm(a.x, a.y, x, y); mitten(x, y, 7.5, body);
  }
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(a.x, a.y, r + 2, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(a.x, a.y, r - 1.5, 0, 7); ctx.clip();
  ctx.fillStyle = shade; ctx.fillRect(a.x - r, a.y - r, r * 2, r * 2);
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(a.x - r * .16, a.y - r * .2, r * .98, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgb(255 255 255/.4)'; ctx.beginPath(); ctx.ellipse(a.x - r * .5, a.y - r * .62, r * .26, r * .13, -.7, 0, 7); ctx.fill();
  ctx.restore();
  // eyes look where the atom is going
  const v = Math.hypot(a.vx || 0, a.vy || 0) || 1, lx = (a.vx || 0) / v * 2, ly = (a.vy || 0) / v * 2;
  const blink = !calm && (now / 1000 + a.id * 1.37) % 4.2 < .13, e = r * (held ? .27 : .22);
  for (const side of [-1, 1]) {
    const x = a.x + side * r * .34, y = a.y - r * .3;
    if (blink) { ctx.lineWidth = 2.5; ctx.strokeStyle = letter; ctx.beginPath(); ctx.moveTo(x - e, y); ctx.lineTo(x + e, y); ctx.stroke(); continue; }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, e, 0, 7); ctx.fill();
    if (body === '#ffffff') { ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke(); }
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + lx, y + ly, e * .55, 0, 7); ctx.fill();
  }
  ctx.fillStyle = letter; ctx.font = `900 ${r * .82}px Rubik, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(a.el, a.x, a.y + r * .42);
}
function drawGroup(atoms, bonds, now, heldId) {
  const at = new Map(atoms.map(a => [a.id, a])), use = new Map(atoms.map(a => [a.id, { n: 0, taken: [] }]));
  for (const b of bonds) {
    const A = at.get(b.a), B = at.get(b.b); drawBond(A, B, b.n);
    use.get(b.a).n += b.n; use.get(b.b).n += b.n;
    use.get(b.a).taken.push(Math.atan2(B.y - A.y, B.x - A.x)); use.get(b.b).taken.push(Math.atan2(A.y - B.y, A.x - B.x));
  }
  for (const a of atoms) { const u = use.get(a.id); drawAtom(a, Rules.HANDS[a.el] - u.n, u.taken, now, a.id === heldId); }
}
function drawSpark(k, now) {
  const spin = calm ? 0 : now / 120;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) { const r = i % 2 ? 9 : 21; ctx.lineTo(k.x + Math.cos(spin + i * .449) * r, k.y + Math.sin(spin + i * .449) * r); }
  ctx.closePath(); ctx.fillStyle = '#e5007d'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(k.x, k.y, 6, 0, 7); ctx.fill();
}
function draw(now) {
  const s = shown(); if (!s || !paper) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(paper, 0, 0);
  const k = left * scale; ctx.setTransform(k, 0, 0, k, 0, 0);
  const hold = game && me().hold, mine = hold ? Rules.groupOf(s, hold) : new Set();
  ctx.fillStyle = 'rgb(160 90 0/.28)';
  for (const a of s.atoms) { const r = Rules.RADIUS[a.el], up = mine.has(a.id) ? 16 : 6; ctx.beginPath(); ctx.ellipse(a.x + up * .6, a.y + up + 2, r + 2, r + 1, 0, 0, 7); ctx.fill(); }
  const part = inGroup => drawGroup(s.atoms.filter(a => mine.has(a.id) === inGroup), s.bonds.filter(b => mine.has(b.a) === inGroup), now, hold);
  part(false);
  const pair = hold && Rules.findPartner(s, ME);
  if (pair) {
    const b = pair.b; ctx.setLineDash([9, 8]); ctx.lineWidth = 5; ctx.strokeStyle = '#fff';
    ctx.beginPath(); ctx.arc(b.x, b.y, Rules.RADIUS[b.el] + 12, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pair.a.x, pair.a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  }
  part(true);
  for (const q of s.sparks) drawSpark(q, now);
  if (game) for (const b of s.bonds) if (Rules.canTighten(s, b)) {      // both still have a free hand: show a plus
    const A = Rules.atomById(s, b.a), B = Rules.atomById(s, b.b), x = (A.x + B.x) / 2, y = (A.y + B.y) / 2;
    const want = s.round > 0 && s.orders.some(o => Rules.MOLECULES[o.key].bonds.some(([i, j, n]) => n > b.n && [i, j].map(q => Rules.MOLECULES[o.key].atoms[q][0]).sort().join() === [A.el, B.el].sort().join()));
    if (want) { const g = calm ? 11 : 11 + Math.sin(now / 150); mitten(x, y, g, '#fff'); ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke(); }
  }
  if (press && hold && !press.moved && s.bonds.some(b => b.a === hold || b.b === hold)) {    // ring that fills up before letting go
    const a = Rules.atomById(s, hold), f = (now - press.at - 180) / 420;
    if (a && f > 0) { ctx.lineWidth = 7; ctx.strokeStyle = '#e5007d'; ctx.beginPath(); ctx.arc(a.x, a.y, Rules.RADIUS[a.el] + 14, -1.57, -1.57 + Math.min(1, f) * 6.283); ctx.stroke(); }
  }
  drawEffects(now);
}
function drawEffects(now) {
  effects = effects.filter(e => now - e.at < e.length);
  for (const e of effects) {
    const f = Math.max(0, (now - e.at) / e.length);
    if (e.kind === 'ring') { ctx.globalAlpha = 1 - f; ctx.lineWidth = 7 * (1 - f) + 1; ctx.strokeStyle = e.color; ctx.beginPath(); ctx.arc(e.x, e.y, e.size * (.3 + f * .7), 0, 7); ctx.stroke(); }
    if (e.kind === 'bits') { ctx.fillStyle = e.color; for (let i = 0; i < 10; i++) { const d = e.size * (1 - (1 - f) ** 2); ctx.beginPath(); ctx.arc(e.x + Math.cos(i * .628 + e.at) * d, e.y + Math.sin(i * .628 + e.at) * d, 6 * (1 - f), 0, 7); ctx.fill(); } }
    if (e.kind === 'text') {
      ctx.globalAlpha = Math.min(1, (1 - f) * 3); ctx.font = `900 ${e.size}px Rubik, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const y = e.y - (calm ? 0 : f * 46); ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; ctx.strokeText(e.text, e.x, y); ctx.fillStyle = e.color; ctx.fillText(e.text, e.x, y);
    }
    if (e.kind === 'fly') {       // a finished molecule hops, then flies to its order card
      const g = Math.max(0, (f - .3) / .7) ** 2, size = (1 + Math.sin(Math.min(f / .3, 1) * Math.PI) * .2) * (1 - g * .75);
      ctx.save(); ctx.translate(e.x + (e.tx - e.x) * g, e.y + (e.ty - e.y) * g); ctx.scale(size, size); ctx.translate(-e.x, -e.y);
      if (!e.order) ctx.globalAlpha = 1 - g;
      drawGroup(e.atoms, e.bonds, now, null); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

// ---------- reacting to what happened in the rules ----------
function tip(text, seconds = 4) { $('tip').textContent = text; tipUntil = performance.now() + seconds * 1000; }
function add(kind, e, more) { effects.push({ kind, x: e.x, y: e.y, at: performance.now(), length: 500, size: 50, color: '#fff', ...more }); }

function handle(events) {
  for (const e of events) {
    if (e.t === 'grab') Sound.play('grab');
    if (e.t === 'join') { Sound.play('join'); add('ring', e); coach('join'); }
    if (e.t === 'tighten') { Sound.play('tighten', e.n); add('ring', e, { size: 70 }); }
    if (e.t === 'letgo') { Sound.play('letgo'); add('bits', e, { color: '#e5007d', size: 60 }); }
    if (e.t === 'zap') { Sound.play('zap'); add('bits', e, { color: '#e5007d', size: 90 }); tip('A spark broke a bond. Tap sparks to pop them.'); }
    if (e.t === 'pop') { Sound.play('pop'); add('bits', e, { color: '#e5007d', size: 70 }); add('text', e, { text: '+10', size: 26, color: '#b00060', length: 800 }); }
    if (e.t === 'expired') { Sound.play('expired'); tip(Rules.MOLECULES[e.key].name + ' ran out of time. Your streak starts again.'); }
    if (e.t === 'made') made(e);
    if (e.t === 'break' || e.t === 'over') { Sound.play('end'); showResult(e.t === 'over'); }
  }
  if (events.some(e => ['made', 'expired', 'order', 'round'].includes(e.t))) drawOrders();
}
function made(e) {
  const n = e.atoms.length, x = e.atoms.reduce((t, a) => t + a.x, 0) / n, y = e.atoms.reduce((t, a) => t + a.y, 0) / n;
  const card = e.order && document.querySelector(`[data-order="${e.order}"]`), box = canvas.getBoundingClientRect();
  let tx = x, ty = y - 60;
  if (card) { const c = card.getBoundingClientRect(); tx = (c.left + c.width / 2 - box.left) / scale; ty = -30; }
  add('fly', { x, y }, { tx, ty, order: e.order, atoms: e.atoms, bonds: e.bonds, length: calm ? 300 : 700 });
  add('ring', { x, y }, { size: 130, length: 600 }); add('bits', { x, y }, { size: 120, length: 700 });
  add('text', { x, y: Math.max(y - 46, 60) }, { text: '+' + e.points, size: e.order ? 42 : 28, color: e.order ? '#c41a22' : INK, length: 1200 });
  Sound.play(e.order ? 'order' : 'made', e.combo);
  const m = e.key && Rules.MOLECULES[e.key];
  if (m) {
    if (!found[e.key]) { found[e.key] = 1; store.set('found', found); }
    tip(`${m.name}! ${m.fact}`, 5);
  } else tip(`${e.formula} is a valid molecule, but it is not on a card, so it earns few points.`, 5);
  if (!e.order && m) tip(`${m.name}, but no card asks for it right now. Cards pay far more.`, 4);
  coach('made');
}
// First-game hints, shown one after another.
let lesson = 0;
function coach(what) {
  if (what === 'start') {
    const r = game.round;
    lesson = 0;
    if (r === 0 && game.time > game.roundSeconds - 1) { lesson = 1; tip('Drag a white H onto a red O and let go. They join hands.', 600); }
    else tip(r ? ['', 'Join O and O, then tap one of them to hold two hands.', 'Join N and N, then tap twice for three hands.', 'Build the big atoms first, then add the white H atoms.', 'Last round. Long molecules pay the most.'][r] : 'Fill the cards at the top.', 8);
  }
  if (what === 'join' && lesson === 1 && game.bonds.some(b => [b.a, b.b].map(id => Rules.atomById(game, id).el).sort().join('') === 'HO')) { lesson = 2; tip('Good. The card at the top shows water: O needs one more H to fill both hands.', 600); }
  if (what === 'made' && lesson) { lesson = 0; }
}

// ---------- the bars around the arena ----------
function drawOrders() {
  const cards = game.orders.map(o => {
    const m = Rules.MOLECULES[o.key];
    return `<article class="order${drawn.includes(o.id) ? '' : ' new'}" data-order="${o.id}">${picture(o.key)}<div><h3>${m.name}</h3><p>${o.value} points</p></div><div class="bar"><i></i></div></article>`;
  });
  while (cards.length < 3) cards.push('<article class="order empty"></article>');
  $('orders').innerHTML = cards.join('');
  drawn = game.orders.map(o => o.id);
}
let drawn = [];
const text = (id, value) => { if ($(id).textContent !== value) $(id).textContent = value; };
function drawBars(now) {
  if (game) {
    const t = Math.ceil(game.time), p = me();
    text('clock', `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
    text('score', p.score.toLocaleString('en')); text('combo', 'x' + Rules.multiplier(p.combo + 1));
    text('roundName', `Round ${game.round + 1} of ${Rules.ROUNDS.length}`);
    $('clock').classList.toggle('low', t <= 20);
    if (t <= 10 && t !== lastSecond && !paused && game.phase === 'play') Sound.play('tick');
    lastSecond = t;
    for (const o of game.orders) {
      const card = document.querySelector(`[data-order="${o.id}"]`); if (!card) continue;
      card.querySelector('i').style.transform = `scaleX(${Math.max(0, o.left / o.seconds)})`;
      card.classList.toggle('late', o.left < 15);
    }
  }
  if (now > tipUntil) text('tip', '');
}

// ---------- pointer ----------
const where = ev => { const b = canvas.getBoundingClientRect(); return { x: (ev.clientX - b.left) / scale, y: (ev.clientY - b.top) / scale }; };
const send = c => handle(Rules.command(game, ME, c));
const live = () => game && !paused && game.phase === 'play';
canvas.addEventListener('pointerdown', ev => {
  if (!live() || press || ev.button) return;
  const q = where(ev), touch = ev.pointerType === 'mouse' ? 6 : 16;
  const spark = game.sparks.find(k => Math.hypot(k.x - q.x, k.y - q.y) < 28 + touch);
  if (spark) { send({ t: 'pop', id: spark.id }); return; }
  let hit = null, near = 1e9;
  for (const a of game.atoms) { const d = Math.hypot(a.x - q.x, a.y - q.y) - Rules.RADIUS[a.el]; if (d < touch && d < near) { near = d; hit = a; } }
  for (const b of game.bonds) {                      // tapping right on the joined hands adds a hand there
    const A = Rules.atomById(game, b.a), B = Rules.atomById(game, b.b), d = Math.hypot((A.x + B.x) / 2 - q.x, (A.y + B.y) / 2 - q.y);
    if (d < 13 && Rules.canTighten(game, b)) { send({ t: 'tighten', id: b.a, with: b.b }); return; }
  }
  if (!hit) return;
  try { canvas.setPointerCapture(ev.pointerId); } catch {}
  // keep the spot where the atom was gripped, so it does not jump
  press = { id: hit.id, pointer: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: hit.x - q.x, dy: hit.y - q.y, at: performance.now(), moved: false };
  canvas.classList.add('hold');
  send({ t: 'grab', id: hit.id, x: hit.x, y: hit.y });
});
canvas.addEventListener('pointermove', ev => {
  if (!press || ev.pointerId !== press.pointer || !game) return;
  if (Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 8) press.moved = true;
  if (press.moved) { const q = where(ev); send({ t: 'move', x: Math.max(0, Math.min(game.w, q.x + press.dx)), y: Math.max(0, Math.min(game.h, q.y + press.dy)) }); }
});
function lift(ev, cancelled) {
  if (!press || ev.pointerId !== press.pointer) return;
  const p = press; press = null; canvas.classList.remove('hold');
  if (!game) return;
  const before = game.bonds.length, full = game.atoms.length;
  send({ t: 'drop', join: p.moved && !cancelled });
  if (!p.moved && !cancelled && live()) send({ t: 'tighten', id: p.id });
  else if (game.bonds.length === before && game.atoms.length === full) Sound.play('miss');
}
canvas.addEventListener('pointerup', ev => lift(ev, false));
canvas.addEventListener('pointercancel', ev => lift(ev, true));
function checkLongPress(now) {
  if (!press || press.moved || now - press.at < 600 || !game) return;
  const id = press.id; press = null; canvas.classList.remove('hold');
  send({ t: 'drop', join: false }); send({ t: 'letgo', id });
}

// ---------- menus ----------
function show(id) { for (const q of ['title', 'pause', 'result', 'book']) $(q).hidden = q !== id; paused = id !== null; document.body.classList.toggle('home', !game); Sound.music(!paused, false); if (id) { const b = $(id).querySelector('.main'); b && b.focus({ preventScroll: true }); } }
function startGame(roundSeconds) {
  Sound.start();
  game = Rules.create({ seed: Date.now() | 0, players: [ME], roundSeconds, w: shown().w, h: shown().h });
  enter();
}
function enter() {
  arms.clear(); effects = []; drawOrders(); show(null); fit(); coach('start'); save();
}
function goHome() { game = null; press = null; $('orders').innerHTML = ''; tip('', 0); showTitle(); }
function showTitle() {
  const old = savedGame(); $('resumeBtn').hidden = !old;
  if (old) $('resumeBtn').textContent = `Continue round ${old.round + 1}`;
  const known = Object.keys(found).length, all = Object.keys(Rules.MOLECULES).length;
  $('best').textContent = best.score ? `Best score ${best.score.toLocaleString('en')}. ${known} of ${all} molecules found.` : '';
  show('title');
}
const savedGame = () => { const s = store.get('game', null); return s && s.v === 1 ? s : null; };
function save() { if (game) store.set('game', game.phase === 'over' ? null : game); lastSave = performance.now(); }
function resume(s) { game = s; for (const p of Object.values(s.players)) p.hold = null; fit(); drawOrders(); if (s.phase === 'break') showResult(false); else show('pause'); }

function showResult(over) {
  press = null; canvas.classList.remove('hold');
  const p = me(), last = p.rounds[game.round], goals = Rules.starGoals(game, game.round);
  tip('', 0);
  if (!over) {
    const next = NEW_IN_ROUND[game.round + 1];
    $('resultTitle').textContent = `${Rules.ROUNDS[game.round].title}: done`;
    $('stars').innerHTML = [1, 2, 3].map(n => star(last.stars >= n)).join('');
    $('resultText').textContent = `You scored ${last.score.toLocaleString('en')} this round.` + (last.stars < 3 ? ` The next star was at ${goals[last.stars].toLocaleString('en')}.` : ' That is all three stars.');
    $('resultBody').innerHTML = `<div class="next">${picture(next.key)}<div><b>Next: ${Rules.ROUNDS[game.round + 1].title.toLowerCase()}</b><br>${next.text}</div></div>`;
    $('nextBtn').textContent = `Start round ${game.round + 2}`; $('homeBtn').hidden = true;
  } else {
    const total = p.rounds.reduce((n, r) => n + r.stars, 0), record = p.score > (best.score || 0) && game.roundSeconds === 180;
    if (record) { best = { score: p.score }; store.set('best', best); }
    const rank = total >= 14 ? 'Nobel material' : total >= 10 ? 'Lab leader' : total >= 5 ? 'Chemist' : 'Lab assistant';
    $('resultTitle').textContent = `${p.score.toLocaleString('en')} points`;
    $('stars').innerHTML = [1, 2, 3].map(n => star(total >= [5, 10, 14][n - 1])).join('');
    $('resultText').textContent = `${rank}, with ${total} of 15 stars. You filled ${p.filled} ${p.filled === 1 ? 'card' : 'cards'}, and your longest streak was ${p.bestCombo}.` + (record ? ' That is your best score so far.' : '');
    const top = Math.max(1, ...p.rounds.map(r => r.score));
    $('resultBody').innerHTML = '<div class="rounds">' + p.rounds.map((r, i) => `<div><span>${Rules.ROUNDS[i].title}</span><i style="width:${r.score / top * 100}%"></i><b>${r.score.toLocaleString('en')}</b></div>`).join('') + '</div>';
    $('nextBtn').textContent = 'Play again'; $('homeBtn').hidden = false;
  }
  show('result'); save();
}
let bookFrom = 'title';
function openBook(from) {
  bookFrom = from;
  const keys = Object.keys(Rules.MOLECULES);
  $('bookText').textContent = `You have made ${Object.keys(found).length} of ${keys.length}. Grey ones are still waiting for you.`;
  $('bookList').innerHTML = keys.map(k => { const m = Rules.MOLECULES[k], got = found[k]; return `<div class="${got ? '' : 'todo'}">${picture(k)}<b>${m.name}</b><span>${pretty(m.formula)}</span>${got ? `<span>${m.fact}</span>` : ''}</div>`; }).join('');
  show('book'); $('book').scrollTop = 0;
}
function soundLabel() { $('soundBtn').textContent = Sound.on ? 'Sound on' : 'Sound off'; $('soundBtn').setAttribute('aria-pressed', Sound.on); }
function pause() { if (live()) { if (press) { press = null; canvas.classList.remove('hold'); send({ t: 'drop', join: false }); } save(); show('pause'); } }

$('playBtn').onclick = () => startGame(180);
$('quickBtn').onclick = () => startGame(60);
$('resumeBtn').onclick = () => { Sound.start(); resume(savedGame()); if (game.phase === 'play') show(null); };
$('bookBtn').onclick = () => openBook('title');
$('bookBtn2').onclick = () => openBook('pause');
$('closeBook').onclick = () => show(bookFrom);
$('pauseBtn').onclick = pause;
$('goBtn').onclick = () => { Sound.start(); show(null); };
$('quitBtn').onclick = () => { save(); goHome(); };
$('homeBtn').onclick = goHome;
$('nextBtn').onclick = () => { Sound.start(); if (game.phase === 'over') startGame(game.roundSeconds); else { send({ t: 'next' }); enter(); } };
$('soundBtn').onclick = () => { Sound.on = !Sound.on; store.set('sound', Sound.on); soundLabel(); };
addEventListener('keydown', ev => {
  if (ev.key === 'p' || ev.key === 'Escape') { if (live()) pause(); else if (!$('pause').hidden) show(null); }
  if (ev.key === 'm') $('soundBtn').click();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
new ResizeObserver(fit).observe($('stage'));

$('how').innerHTML = [['H2O', 'Drag atoms together. H has one hand, O two, N three and C four.'], ['CO2', 'Tap a joined atom to hold on with one more hand.'], ['CH4', 'When no hand is empty, the molecule is done. Match the cards for points.']]
  .map(([k, t]) => `<li>${picture(k)}<span>${t}</span></li>`).join('');

// ---------- the loop: fixed ticks for the rules, one drawing per frame ----------
let last = 0, owed = 0;
function frame(now) {
  requestAnimationFrame(frame);
  owed = Math.min(owed + (now - last) / 1000, .1); last = now;
  checkLongPress(now);
  while (owed >= Rules.TICK) {
    owed -= Rules.TICK;
    if (live()) handle(Rules.step(game));
    else if (!game && demo) { demo.time = 100; demo.orders.forEach(o => { o.left = 50; }); Rules.step(demo); }
  }
  if (live()) Sound.music(true, game.time < 30);
  if (live() && now - lastSave > 4000) save();
  draw(now); drawBars(now);
}
function boot(data) {
  demo = Rules.create({ seed: 11, w: 900, h: 560 }); demo.orders = []; demo.sparks = [];
  fit(); soundLabel();
  if (data && data.game) resume(data.game); else showTitle();
  document.fonts?.ready.then(fit);
  requestAnimationFrame(t => { last = t; frame(t); });
}
const hot = globalThis.claude?.hot;
hot?.snapshot?.(() => ({ game: game && game.phase !== 'over' ? game : null }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
}
