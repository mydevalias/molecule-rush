// Molecule Rush: drawing, input and menus. It reads the state from rules.js and changes it only through Rules.command.
{
const $ = id => document.getElementById(id);
const INK = '#1d1926';
const LOOK = globalThis.LOOK;  // from elements.js
const NAMES = Object.fromEntries(globalThis.ELEMENTS.map(([symbol, name]) => [symbol, name]));
// Tools the player can use in some levels. The text is shown on the level's idea sheet.
const TOOLS = {
  spark: { name: 'The spark', text: 'A spark is a quick kick of energy. Breaking a bond always takes energy. The push a reaction needs to get started is called its activation energy.' },
  tube: { name: 'The test tube', text: 'Drag whole molecules into the tube, and out again if you change your mind. Inside, the atoms rearrange by themselves once there is enough energy.' },
  flame: { name: 'The flame', text: 'A flame gives steady heat for as long as it is on. Some reactions keep themselves going once started. Others run only while they are kept hot.' },
};
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- things remembered in this browser ----------
const store = {
  get(key, fallback) { try { return JSON.parse(localStorage.getItem('molecule-rush-' + key)) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem('molecule-rush-' + key, JSON.stringify(value)); } catch {} },
};
let finished = store.get('finished', []);     // numbers of the levels already completed
Sound.on = store.get('sound', true);
let read = store.get('read', []);             // ids of the lessons already read
const unlocked = i => i === 0 || finished.includes(i - 1) || finished.includes(i);

// ---------- the course: lessons and levels in order, in chapters ----------
// Each lesson sits just before the level it prepares for. A chapter is one part of LEVELS.
const COURSE = LEVELS.flatMap((L, i) => [...LESSONS.filter(x => x.before === i).map(lesson => ({ lesson })), { level: i }]);
const partOf = item => LEVELS[item.level ?? item.lesson.before].part;
const CHAPTERS = [...new Set(LEVELS.map(L => L.part))].map(part => ({ part, items: COURSE.filter(item => partOf(item) === part) }));
const isDone = item => item.lesson ? read.includes(item.lesson.id) : finished.includes(item.level);
const isOpen = item => item.lesson ? unlocked(item.lesson.before) || isDone(item) : unlocked(item.level);
const chapterOf = item => CHAPTERS.findIndex(c => c.part === partOf(item));
const where = item => COURSE.findIndex(x => item.lesson ? x.lesson === item.lesson : x.level === item.level);
const after = item => COURSE[where(item) + 1] || null;
const titleOf = item => item.lesson ? `Lesson: ${item.lesson.title}` : `Level ${item.level + 1}: ${LEVELS[item.level].title}`;
// What to do next: the first level not yet finished, or the unread lessons just before it.
function nextItem(items = COURSE) {
  let i = items.findIndex(x => x.level !== undefined && !finished.includes(x.level));
  if (i < 0) return items === COURSE ? COURSE.at(-1) : null;
  while (i > 0 && items[i - 1].lesson && !isDone(items[i - 1])) i--;
  return items[i];
}
const openItem = item => item.lesson ? showLesson(item.lesson) : startLevel(item.level);

// ---------- what is on screen ----------
let game = null;               // the level being played, or null
let level = 0;                 // its number in LEVELS
let demo = null;               // atoms drifting behind the title
let open = 'title';            // the sheet on top, or null while building
let started = false;           // the player has closed this level's idea sheet at least once
let start = null;              // the seed and arena size the current level was created with
let scale = 1, dpr = 1, tipUntil = 0, doneAt = 0;
let press = null;              // { id, x, y, at, moved }
let effects = [];              // short-lived things: rings, flying molecules, words
const arms = new Map();        // smoothed arm angles per atom, view only
const canvas = $('arena'), ctx = canvas.getContext('2d');
const shown = () => game || demo;

// ---------- pictures of molecules for cards and sheets ----------
function picture(key) {
  const m = Rules.MOLECULES[key] || { name: NAMES[key], formula: key, atoms: [[key, 0, 0]], bonds: [] };
  const K = 40, R = { H: 14, O: 18, N: 18, C: 19, He: 16, F: 16, Cl: 20, S: 20 };
  const at = m.atoms.map(([el, x, y]) => ({ el, x: x * K, y: y * K }));
  const xs = at.map(a => a.x), ys = at.map(a => a.y), pad = 24;
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(...xs) + pad - x0, h = Math.max(...ys) + pad - y0;
  const lines = m.bonds.flatMap(([a, b, n]) => {
    const A = at[a], B = at[b], d = Math.hypot(B.x - A.x, B.y - A.y), nx = -(B.y - A.y) / d, ny = (B.x - A.x) / d;
    return offsets(n, 9).map(o => `<line x1="${A.x + nx * o}" y1="${A.y + ny * o}" x2="${B.x + nx * o}" y2="${B.y + ny * o}" stroke="${INK}" stroke-width="5"/>`);
  });
  const balls = at.map(a => `<circle cx="${a.x}" cy="${a.y}" r="${R[a.el]}" fill="${LOOK[a.el][0]}" stroke="${INK}" stroke-width="3"/><text x="${a.x}" y="${a.y + 6}" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="900" font-size="${a.el.length > 1 ? 15 : 17}" fill="${LOOK[a.el][2]}">${a.el}</text>`);
  return `<svg viewBox="${x0} ${y0} ${w} ${h}" role="img" aria-label="${m.name}, ${m.formula}">${lines.join('')}${balls.join('')}</svg>`;
}
const offsets = (n, gap) => n === 1 ? [0] : n === 2 ? [-gap / 2, gap / 2] : [-gap, 0, gap];
const pretty = formula => formula.replace(/\d+/g, n => `<sub>${n}</sub>`);
const subscript = formula => formula.replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);   // for plain text such as tips
// A reaction as text, such as CH₄ + 2 O₂ → CO₂ + 2 H₂O, and as pictures for the level sheets.
const side = list => Object.entries(list).map(([key, n]) => (n > 1 ? n + ' ' : '') + pretty(Rules.MOLECULES[key].formula)).join(' + ');
const equation = r => `${side(r.from)} → ${side(r.to)}`;
const sidePictures = list => Object.entries(list).map(([key, n]) => `${n > 1 ? `<b>${n}</b>` : ''}${picture(key)}`).join('<i>+</i>');
const levelArt = L => L.art === 'table' ? LessonArt.table({ outline: L.families || [] }) : L.reaction ? `<div class="reaction"><span>${sidePictures(L.reaction.from)}</span><span><i>→</i>${sidePictures(L.reaction.to)}</span></div>` : picture(L.show);

// ---------- arena drawing ----------
let paper = null;
function fit() {
  const box = $('stage').getBoundingClientRect();
  if (box.width < 10 || box.height < 10) return;
  dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = box.width * dpr; canvas.height = box.height * dpr;
  // About the same amount of room on every screen. Big screens get up to half as much again, so atoms look
  // smaller there; phones keep the smallest room, so atoms stay big enough to drag with a finger.
  const area = box.width * box.height, room = 480000 * Math.min(1.5, Math.max(1, area / 500000));
  scale = Math.sqrt(area / room);
  for (const s of [game, demo]) if (s) Rules.resize(s, box.width / scale, box.height / scale);
  // on a wide screen, keep tips in the open space left of the test tube
  const side = game && game.tube && game.h <= game.w * 1.2;
  $('stage').classList.toggle('lab', !!side);
  if (side) $('stage').style.setProperty('--lab', (game.w - Rules.tubeRect(game).x + 60) * scale + 'px');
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
  let angles = arms.get(a.id); const goal = freeAngles(taken, free, a.id);
  if (!angles || angles.length !== goal.length) angles = goal; else angles = angles.map((v, i) => v + Math.atan2(Math.sin(goal[i] - v), Math.cos(goal[i] - v)) * .15);
  arms.set(a.id, angles);
  for (const g of angles) {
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
// True when a molecule still to be built has a stronger bond between these two elements than this one.
function wantsMore(s, A, B, n) {
  const pair = [A.el, B.el].sort().join();
  return Object.entries(s.goal).some(([key, count]) => (s.made[key] || 0) < count &&
    Rules.MOLECULES[key].bonds.some(([i, j, m]) => m > n && [i, j].map(q => Rules.MOLECULES[key].atoms[q][0]).sort().join() === pair));
}
function draw(now) {
  const s = shown(); if (!s || !paper) return;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(paper, 0, 0);
  const k = dpr * scale; ctx.setTransform(k, 0, 0, k, 0, 0);
  const hold = game ? game.hold : null, mine = hold !== null ? Rules.groupOf(s, hold) : new Set();
  ctx.fillStyle = 'rgb(160 90 0/.28)';
  for (const a of s.atoms) { const r = Rules.RADIUS[a.el], up = mine.has(a.id) ? 16 : 6; ctx.beginPath(); ctx.ellipse(a.x + up * .6, a.y + up + 2, r + 2, r + 1, 0, 0, 7); ctx.fill(); }
  if (s.tube) drawLab(s, now, false);
  const part = inGroup => drawGroup(s.atoms.filter(a => mine.has(a.id) === inGroup), s.bonds.filter(b => mine.has(b.a) === inGroup), now, hold);
  part(false);
  const pair = hold !== null && Rules.findPartner(s);
  if (pair) {                    // show who would join if you let go now
    const b = pair.b; ctx.setLineDash([9, 8]); ctx.lineWidth = 5; ctx.strokeStyle = '#fff';
    ctx.beginPath(); ctx.arc(b.x, b.y, Rules.RADIUS[b.el] + 12, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pair.a.x, pair.a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  }
  if (s.tube) drawLab(s, now, true);
  part(true);
  if (game) for (const b of s.bonds) if (Rules.canTighten(s, b)) {      // a plus where another hand is needed
    const A = Rules.atomById(s, b.a), B = Rules.atomById(s, b.b), x = (A.x + B.x) / 2, y = (A.y + B.y) / 2;
    if (!wantsMore(s, A, B, b.n)) continue;
    mitten(x, y, calm ? 11 : 11 + Math.sin(now / 150), '#fff');
    ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 5); ctx.stroke();
  }
  if (press && hold !== null && !press.moved && !game.tools.includes('spark') && s.bonds.some(b => b.a === hold || b.b === hold)) {    // ring that fills up before letting go
    const a = Rules.atomById(s, hold), f = (now - press.at - 180) / 420;
    if (a && f > 0) { ctx.lineWidth = 7; ctx.strokeStyle = '#e5007d'; ctx.beginPath(); ctx.arc(a.x, a.y, Rules.RADIUS[a.el] + 14, -1.57, -1.57 + Math.min(1, f) * 6.283); ctx.stroke(); }
  }
  if (spark && spark.carried) {              // the spark being dragged, and the bond it would break
    const b = sparkTarget(spark);
    if (b) markBond(b, '#e5007d', 1, 32);
    drawSpark(spark.x, spark.y, now);
  }
  if (game && press && press.bond && !press.moved) {       // ring that fills up before a hand comes off
    const f = (now - press.at - 180) / 420, m = middle(press.bond);
    if (m && f > 0) { ctx.lineWidth = 7; ctx.strokeStyle = '#e5007d'; ctx.beginPath(); ctx.arc(m.x, m.y, 20, -1.57, -1.57 + Math.min(1, f) * 6.283); ctx.stroke(); }
  } else if (game && hover && !press && !spark && open === null) {   // show which bond the mouse is over
    const t = targetAt(hover, false);
    if (t && t.bond) markBond(t.bond, '#fff', .8);
  }
  drawEffects(now);
}
// The test tube with the spark above it, the flame below it and the energy bar beside it.
// Drawn twice: the back (glass, glow, tools) before the atoms, the outline of the glass after them.
let energyShown = 0;
const labTools = s => { const T = Rules.tubeRect(s), cx = T.x + T.w / 2; return { T, spark: { x: cx, y: T.y - 54 }, flame: { x: cx, y: T.y + T.h + 60 } }; };
function drawLab(s, now, front) {
  const { T, spark: sp, flame: fl } = labTools(s), R = 40;
  const glass = () => { ctx.beginPath(); ctx.roundRect(T.x, T.y, T.w, T.h, [0, 0, R, R]); };
  if (front) {
    glass(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineCap = 'round'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(T.x - 10, T.y); ctx.lineTo(T.x + T.w + 10, T.y); ctx.stroke();
    ctx.strokeStyle = 'rgb(255 255 255/.7)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(T.x + 16, T.y + 22); ctx.lineTo(T.x + 16, T.y + T.h - R - 10); ctx.stroke();
    return;
  }
  const flicker = calm ? 1 : .85 + Math.sin(now / 70) * .08 + Math.sin(now / 37) * .07;
  glass(); ctx.fillStyle = 'rgb(255 255 255/.45)'; ctx.fill();
  const hot = s.round || s.burning ? 1 : s.flame ? .55 : 0;
  if (hot) {                                 // the tube glows while it is hot
    ctx.save(); glass(); ctx.clip();
    const g = ctx.createLinearGradient(0, T.y + T.h, 0, T.y);
    g.addColorStop(0, `rgb(255 110 20/${.55 * hot * flicker})`); g.addColorStop(1, 'rgb(255 180 40/0)');
    ctx.fillStyle = g; ctx.fillRect(T.x, T.y, T.w, T.h); ctx.restore();
  }
  // the spark button
  ctx.beginPath(); ctx.arc(sp.x, sp.y, 34, 0, 7); ctx.fillStyle = '#fff5d6'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  drawSpark(sp.x, sp.y, calm ? 0 : now / 3);
  label('Spark', sp.x - 46, sp.y, 'right');
  // the burner, and its flame when it is on
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.roundRect(fl.x - 13, fl.y - 8, 26, 34, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(fl.x - 38, fl.y + 24, 76, 12, 6); ctx.fill();
  if (s.flame) {
    const tall = 42 * flicker;
    const tongue = (w, h, color) => { ctx.beginPath(); ctx.moveTo(fl.x - w, fl.y - 10); ctx.quadraticCurveTo(fl.x - w, fl.y - 10 - h * .6, fl.x, fl.y - 10 - h); ctx.quadraticCurveTo(fl.x + w, fl.y - 10 - h * .6, fl.x + w, fl.y - 10); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); };
    tongue(17, tall, '#ff8a1f'); tongue(10, tall * .62, '#3d7dff');
  } else { ctx.beginPath(); ctx.arc(fl.x, fl.y - 14, 5, 0, 7); ctx.fillStyle = '#8a8296'; ctx.fill(); }
  label(s.flame ? 'Flame on' : 'Flame off', fl.x - 48, fl.y + 6, 'right');
  // the energy bar: down while bonds break, up while new ones form
  const r = s.reaction, full = Math.max(Rules.sideEnergy(r.from), Rules.sideEnergy(r.to)) * 1.05;
  energyShown += (s.energy - energyShown) * (calm ? 1 : .08);
  const bx = T.x - 34, mid = T.y + T.h / 2, half = T.h / 2, v = Math.max(-1, Math.min(1, energyShown / full)) * half;
  ctx.fillStyle = 'rgb(255 255 255/.55)'; ctx.beginPath(); ctx.roundRect(bx, T.y, 18, T.h, 9); ctx.fill();
  ctx.fillStyle = v < 0 ? '#e5007d' : '#ff7a00'; ctx.fillRect(bx, Math.min(mid, mid - v), 18, Math.abs(v));
  ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.beginPath(); ctx.roundRect(bx, T.y, 18, T.h, 9); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 5, mid); ctx.lineTo(bx + 23, mid); ctx.stroke();
  const e = Math.round(energyShown);
  label((e > 0 ? '+' : e < 0 ? '−' : '') + Math.abs(e) + ' kJ', bx + 9, T.y - 16, 'center');
  label('energy', bx + 9, T.y + T.h + 16, 'center');
}
function label(text, x, y, align = 'left') {
  ctx.font = '800 17px Rubik, sans-serif'; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(text, x, y);
}
const middle = bond => { const A = Rules.atomById(game, bond.a), B = Rules.atomById(game, bond.b); return A && B ? { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 } : null; };
function markBond(bond, color, alpha, r = 18) {
  const m = middle(bond); if (!m) return;
  ctx.globalAlpha = alpha; ctx.setLineDash([7, 6]); ctx.lineWidth = 4; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
}
function drawSpark(x, y, now) {
  const spin = calm ? 0 : now / 120;
  ctx.beginPath();
  for (let i = 0; i < 14; i++) { const r = i % 2 ? 9 : 21; ctx.lineTo(x + Math.cos(spin + i * .449) * r, y + Math.sin(spin + i * .449) * r); }
  ctx.closePath(); ctx.fillStyle = '#e5007d'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill();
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
    if (e.kind === 'fly') {       // a finished molecule hops, then flies to its goal card or fades away
      const g = Math.max(0, (f - .3) / .7) ** 2, size = (1 + Math.sin(Math.min(f / .3, 1) * Math.PI) * .2) * (1 - g * .75);
      ctx.save(); ctx.translate(e.x + (e.tx - e.x) * g, e.y + (e.ty - e.y) * g); ctx.scale(size, size); ctx.translate(-e.x, -e.y);
      if (!e.counted) ctx.globalAlpha = 1 - g;
      drawGroup(e.atoms, e.bonds, now, null); ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
}

// ---------- reacting to what happened in the rules ----------
const plainSide = list => Object.entries(list).map(([k, n]) => (n > 1 ? n + ' ' : '') + subscript(Rules.MOLECULES[k].formula)).join(' + ');
function tip(text, seconds = 5) { $('tip').textContent = text; tipUntil = performance.now() + seconds * 1000; }
function add(kind, e, more) { effects.push({ kind, x: e.x, y: e.y, at: performance.now(), length: 500, size: 50, color: '#fff', ...more }); }

function handle(events) {
  if (events.some(e => ['join', 'tighten', 'loosen', 'letgo', 'spark', 'break', 'form', 'in', 'out'].includes(e.t))) drawEquation();
  for (const e of events) {
    if (e.t === 'grab') Sound.play('grab');
    if (e.t === 'join') { Sound.play('join'); add('ring', e); afterJoin(e.bond); }
    if (e.t === 'tighten') { Sound.play('tighten', e.n); add('ring', e, { size: 70 }); }
    if (e.t === 'letgo') { Sound.play('letgo'); add('bits', e, { color: '#e5007d', size: 60 }); }
    if (e.t === 'noble') { Sound.play('miss'); tip('Helium has no hands to hold. Its outer shell is already full.'); }
    if (e.t === 'full') tip(sparkLevel() ? 'No free hands there. Use the spark to break a bond first.' : 'No free hands there. Press and hold the joined hands of a bond to take one away.');
    if (e.t === 'loosen') { Sound.play('letgo'); add('bits', e, { color: '#e5007d', size: 40 }); }
    if (e.t === 'spark') {
      Sound.play('spark'); add('bits', e, { color: '#e5007d', size: 110, length: 600 }); add('ring', e, { color: '#e5007d', size: 120, length: 500 });
      tip(`The spark broke the ${e.els[0]}${['', '–', '=', '≡'][e.n]}${e.els[1]} bond.` + (e.n > 1 ? ` That was ${e.n === 2 ? 'a double' : 'a triple'} bond: every pair of hands let go at once.` : ''));
    }
    if (e.t === 'made') made(e);
    if (e.t === 'in') Sound.play('join');
    if (e.t === 'kick') { const p = labTools(game).spark; Sound.play('spark'); add('bits', p, { color: '#e5007d', size: 70 }); add('ring', p, { color: '#e5007d', size: 80 }); }
    if (e.t === 'flame') Sound.play(e.on ? 'flame' : 'letgo');
    if (e.t === 'lit') tip(e.by === 'spark' ? 'It caught! Each reaction gives out heat that breaks the next molecules, so one spark is enough.'
      : 'The flame lit it. Burning gives out enough heat to keep itself going: you could turn the flame off now.', 7);
    if (e.t === 'fizzle') { Sound.play('miss'); tip(LEVELS[level].fizzle || 'Nothing happens: a quick kick is not enough for this reaction. It needs steady heat.', 8); }
    if (e.t === 'notready') { Sound.play('miss'); tip(Object.keys(e.has).length ? `Not ready: the equation needs ${plainSide(LEVELS[level].reaction.from)}. The tube has ${plainSide(e.has)}.` : 'The tube is empty. Drag molecules into it first.', 7); }
    if (e.t === 'break') { Sound.play('spark'); add('bits', e, { color: '#e5007d', size: 120, length: 700 }); add('text', e, { text: `−${e.energy} kJ`, size: 30, color: '#e5007d', length: 1100 }); }
    if (e.t === 'form') { Sound.play('tighten', 2); add('ring', e, { color: '#ff7a00', size: 140, length: 600 }); add('text', { x: e.x, y: e.y - 40 }, { text: `+${e.energy} kJ`, size: 30, color: '#d35400', length: 1100 }); }
    if (e.t === 'stopped' && Object.keys(e.left).length) {
      const n = Object.values(e.left).reduce((t, v) => t + v, 0);
      tip(`The reaction has stopped. ${plainSide(e.left)} ${n > 1 ? 'were' : 'was'} left over, with nothing to react with. Drag ${n > 1 ? 'them' : 'it'} out of the tube.`, 12);
    }
    if (e.t === 'done') doneAt = performance.now() + (calm ? 400 : 1100);
  }
}
// After a first join in a level with double bonds, point at the tap that adds a hand.
function afterJoin(bond) {
  const A = Rules.atomById(game, bond.a), B = Rules.atomById(game, bond.b);
  if (A && B && Rules.canTighten(game, bond) && wantsMore(game, A, B, bond.n)) tip('Both atoms still have a free hand. Tap one of them to hold on with another.');
}
function made(e) {
  const n = e.atoms.length, x = e.atoms.reduce((t, a) => t + a.x, 0) / n, y = e.atoms.reduce((t, a) => t + a.y, 0) / n;
  const card = e.counted && document.querySelector(`[data-goal="${e.key}"]`), box = canvas.getBoundingClientRect();
  let tx = x, ty = y - 60;
  if (card) { const c = card.getBoundingClientRect(); tx = (c.left + c.width / 2 - box.left) / scale; ty = -30; }
  const m = e.key && Rules.MOLECULES[e.key];
  if (!e.kept) add('fly', { x, y }, { tx, ty, counted: e.counted, atoms: e.atoms, bonds: e.bonds, length: calm ? 300 : 700 });
  add('ring', { x, y }, { size: 130, length: 600 });
  const label = Math.min(Math.max(x, 130), game.w - 130);   // keep the name on screen near the edges
  add('text', { x: label, y: Math.max(y - 46, 60) }, { text: m ? m.name : subscript(e.formula), size: e.counted ? 38 : 26, color: e.counted ? '#c41a22' : INK, length: 1200 });
  Sound.play(e.counted ? 'goal' : 'made');
  if (e.counted) tip(`${m.name}, ${subscript(m.formula)}. ${m.fact}`);
  else if (e.kept) tip(`${m ? m.name : subscript(e.formula)} is not one of the products. Press and hold one of its atoms to break it up again.`);
  else if (m && game.goal[e.key]) tip(`You already have enough ${m.name.toLowerCase()}. Look at the cards at the top.`);
  else if (m) tip(`That is ${m.name.toLowerCase()}, ${subscript(m.formula)}. A real molecule, but not one this level asks for.`);
  else tip(`${subscript(e.formula)}: every hand is held, but this level does not ask for it.`);
  drawGoals(e.counted ? e.key : null);
}

// ---------- the goal cards ----------
function drawGoals(bump) {
  $('goals').innerHTML = Object.entries(game.goal).map(([key, count]) => {
    const m = Rules.MOLECULES[key], got = Math.min(count, game.made[key] || 0);
    const dots = Array.from({ length: count }, (_, i) => `<i class="${i < got ? 'on' : ''}"></i>`).join('');
    return `<article class="goal${got >= count ? ' full' : ''}${key === bump ? ' bump' : ''}" data-goal="${key}" aria-label="${m.name}: ${got} of ${count}">${picture(key)}<div><h3${m.name.length > 14 ? ' class="long"' : ''}>${m.name}</h3><p>${pretty(m.formula)}</p><p class="dots">${dots}</p></div></article>`;
  }).join('');
  if (LEVELS[level].reaction) { $('goals').insertAdjacentHTML('afterbegin', '<article class="goal equation" id="equation"></article>'); drawEquation(); }
  const task = document.createElement('article');        // shown only in the side column of a wide screen
  task.className = 'goal task-card'; task.innerHTML = '<small>Your task</small><p></p>';
  words(task.querySelector('p'), LEVELS[level].how);
  $('goals').prepend(task);
}

// The reaction card: a starting molecule fades once none of it is left whole, a product turns
// green once enough is built, and the atom count underneath shows nothing is created or lost.
function drawEquation() {
  const card = $('equation'), r = LEVELS[level].reaction;
  if (!card || !r) return;
  const whole = Rules.census(game), atoms = Rules.tally(game);
  const term = (key, n, cls) => `<span class="${cls}">${n > 1 ? n + ' ' : ''}${pretty(Rules.MOLECULES[key].formula)}</span>`;
  const from = Object.entries(r.from).map(([k, n]) => term(k, n, whole[k] ? '' : 'used')).join(' + ');
  const to = Object.entries(r.to).map(([k, n]) => term(k, n, (game.made[k] || 0) >= n ? 'built' : '')).join(' + ');
  const count = Object.entries(atoms).map(([el, n]) => `<i>${n} ${el}</i>`).join(' · ');
  card.innerHTML = `<small>The reaction</small><b>${from} → ${to}</b><small class="atoms">Atoms: ${count}<em>, always the same</em></small>`;
}

// ---------- pointer ----------
const at = ev => { const b = canvas.getBoundingClientRect(); return { x: (ev.clientX - b.left) / scale, y: (ev.clientY - b.top) / scale }; };
const send = c => handle(Rules.command(game, c));
const live = () => game && open === null && game.phase === 'play';
// What is under a point: an atom's body wins, then the arms of a bond, then an atom's edge.
function atomAt(q, slack) {
  let hit = null, near = slack;
  for (const a of game.atoms) { const d = Math.hypot(a.x - q.x, a.y - q.y) - Rules.RADIUS[a.el]; if (d < near) { near = d; hit = a; } }
  return hit;
}
function bondAt(q, reach) {
  let best = null, near = reach;
  for (const b of game.bonds) {
    const A = Rules.atomById(game, b.a), B = Rules.atomById(game, b.b), dx = B.x - A.x, dy = B.y - A.y;
    const t = Math.max(0, Math.min(1, ((q.x - A.x) * dx + (q.y - A.y) * dy) / (dx * dx + dy * dy || 1)));
    const d = Math.hypot(A.x + dx * t - q.x, A.y + dy * t - q.y);
    if (d < near) { near = d; best = b; }
  }
  return best;
}
function targetAt(q, touch) {
  const body = atomAt(q, -6);
  if (body) return { atom: body };
  const bond = !game.tube && bondAt(q, touch ? 24 : 16);
  if (bond) return { bond };
  const edge = atomAt(q, touch ? 16 : 6);
  return edge ? { atom: edge } : null;
}
const sparkLevel = () => game.tools.includes('spark');
const sparkOnly = () => tip(game.tube ? 'Here the bonds break inside the tube. Drag molecules in, then add energy.' : 'In this level, bonds break only with the spark.');
// The spark and the flame beside the tube.
function labToolAt(q) {
  if (!game.tube) return null;
  const { spark: sp, flame: fl } = labTools(game);
  if (Math.hypot(q.x - sp.x, q.y - sp.y) < 44) return 'spark';
  if (Math.hypot(q.x - fl.x, q.y - fl.y - 5) < 52) return 'flame';
  return null;
}
// Take one hand off a bond, or pull an atom free: the same for press and hold, right-click and Delete.
function breakAt(t) {
  if (!t) return;
  if (sparkLevel()) { sparkOnly(); return; }
  if (t.bond) send({ t: 'loosen', a: t.bond.a, b: t.bond.b });
  else if (Rules.bondsOf(game, t.atom.id).length) send({ t: 'letgo', id: t.atom.id });
}
let hover = null;              // where the mouse is, for Delete and for highlighting the bond under it
canvas.addEventListener('contextmenu', ev => ev.preventDefault());
canvas.addEventListener('pointerdown', ev => {
  if (!live() || press) return;
  const q = at(ev), touch = ev.pointerType !== 'mouse';
  if (ev.button === 2) { breakAt(targetAt(q, touch)); return; }
  if (ev.button) return;
  if (spark && spark.armed) { useSpark(q); return; }
  const tool = labToolAt(q);
  if (tool) { send({ t: tool }); return; }
  const t = targetAt(q, touch);
  if (!t) return;
  try { canvas.setPointerCapture(ev.pointerId); } catch {}
  if (t.bond) {                // tap the joined hands to add a hand, hold them to take one away
    press = { bond: t.bond, pointer: ev.pointerId, x: ev.clientX, y: ev.clientY, at: performance.now(), moved: false };
    return;
  }
  const hit = t.atom;
  // keep the spot where the atom was gripped, so it does not jump
  press = { id: hit.id, pointer: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: hit.x - q.x, dy: hit.y - q.y, at: performance.now(), moved: false };
  canvas.classList.add('hold');
  send({ t: 'grab', id: hit.id, x: hit.x, y: hit.y });
});
canvas.addEventListener('pointermove', ev => {
  if (ev.pointerType === 'mouse') { hover = at(ev); canvas.style.cursor = game && labToolAt(hover) ? 'pointer' : ''; }
  if (!press || ev.pointerId !== press.pointer || !game) return;
  if (Math.hypot(ev.clientX - press.x, ev.clientY - press.y) > 8) press.moved = true;
  if (press.bond) { if (press.moved) press = null; return; }      // sliding off a bond cancels it
  if (press.moved) { const q = at(ev); send({ t: 'move', x: Math.max(0, Math.min(game.w, q.x + press.dx)), y: Math.max(0, Math.min(game.h, q.y + press.dy)) }); }
});
canvas.addEventListener('pointerleave', () => { hover = null; });
function lift(ev, cancelled) {
  if (!press || ev.pointerId !== press.pointer) return;
  const p = press; press = null; canvas.classList.remove('hold');
  if (!game) return;
  if (p.bond) { if (!cancelled && live()) send({ t: 'tighten', id: p.bond.a, with: p.bond.b }); return; }
  const before = game.bonds.length;
  send({ t: 'drop', join: p.moved && !cancelled });
  if (!p.moved && !cancelled && live()) send({ t: 'tighten', id: p.id });
  else if (p.moved && game.bonds.length === before) Sound.play('miss');
}
canvas.addEventListener('pointerup', ev => lift(ev, false));
canvas.addEventListener('pointercancel', ev => lift(ev, true));
function checkLongPress(now) {                      // press and hold: take a hand off a bond, or pull an atom free
  if (!press || press.moved || now - press.at < 600 || !game) return;
  const p = press;
  if (p.bond) { press = null; breakAt({ bond: p.bond }); return; }
  if (!Rules.bondsOf(game, p.id).length) return;
  if (sparkLevel()) { if (!p.told) { p.told = true; sparkOnly(); } return; }
  press = null; canvas.classList.remove('hold');
  send({ t: 'drop', join: false }); send({ t: 'letgo', id: p.id });
}
addEventListener('keydown', ev => {
  if ((ev.key === 'Delete' || ev.key === 'Backspace') && live() && hover && !press) { ev.preventDefault(); breakAt(targetAt(hover, false)); }
  if (live() && game.tube && !ev.metaKey && !ev.ctrlKey && (ev.key === 's' || ev.key === 'f')) send({ t: ev.key === 's' ? 'spark' : 'flame' });
});

// ---------- the spark tool ----------
// Drag it from its button onto a bond, or tap the button and then tap the bond.
let spark = null;              // { carried, armed, pointer, x, y } in arena units
function setSpark(v) { spark = v; $('sparkTool').classList.toggle('armed', !!(v && v.armed)); }
const sparkTarget = q => bondAt(q, 34);          // the bond the spark would break
function useSpark(q) {
  setSpark(null);
  const b = sparkTarget(q);
  if (b) send({ t: 'spark', a: b.a, b: b.b }); else { Sound.play('miss'); tip('Drop the spark on a bond: the arms between two atoms.'); }
}
const sparkBtn = $('sparkTool');
sparkBtn.addEventListener('pointerdown', ev => {
  if (!live() || ev.button) return;
  ev.preventDefault();
  try { sparkBtn.setPointerCapture(ev.pointerId); } catch {}
  setSpark({ carried: false, armed: false, pointer: ev.pointerId, sx: ev.clientX, sy: ev.clientY, ...at(ev) });
});
sparkBtn.addEventListener('pointermove', ev => {
  if (!spark || spark.pointer !== ev.pointerId) return;
  if (Math.hypot(ev.clientX - spark.sx, ev.clientY - spark.sy) > 8) spark.carried = true;
  Object.assign(spark, at(ev));
});
sparkBtn.addEventListener('pointerup', ev => {
  if (!spark || spark.pointer !== ev.pointerId) return;
  if (spark.carried) useSpark(spark);
  else { setSpark({ armed: true }); tip('Now tap a bond to spark it.'); }
});
sparkBtn.addEventListener('pointercancel', () => setSpark(null));
sparkBtn.addEventListener('keydown', ev => { if ((ev.key === 'Enter' || ev.key === ' ') && live()) { ev.preventDefault(); setSpark({ armed: true }); tip('Now tap a bond to spark it.'); } });

// ---------- sheets ----------
function show(id) {
  if (press && game) { press = null; canvas.classList.remove('hold'); send({ t: 'drop', join: false }); }
  open = id; setSpark(null);
  stopArt();
  for (const q of ['title', 'chapter', 'lesson', 'intro', 'done']) $(q).hidden = q !== id;
  document.body.classList.toggle('home', !game);
  Sound.music(id === null);
  if (id) { const b = $(id).querySelector('.main'); b && b.focus({ preventScroll: true }); }
}
const card = (art, small, name, done, can, data) =>
  `<li><button ${data} class="${done ? 'done' : ''}" ${can ? '' : 'disabled'} aria-label="${small}: ${name}${done ? ', completed' : can ? '' : ', locked'}">${art}<small>${small}</small><span>${name}</span></button></li>`;
function showTitle() {
  $('chapters').innerHTML = CHAPTERS.map((c, n) => {
    const done = c.items.filter(isDone).length, first = c.items.find(x => x.level !== undefined);
    return card(picture(LEVELS[first.level].show), `Chapter ${n + 1} · ${done} of ${c.items.length} done`, c.part, done === c.items.length, c.items.some(isOpen), `data-chapter="${n}"`);
  }).join('');
  const playing = game && game.phase === 'play', next = nextItem();
  $('playBtn').textContent = playing ? `Back to level ${level + 1}` : finished.length || read.length ? `Continue: ${titleOf(next)}` : 'Start learning';
  show('title');
}
let chapter = 0;               // the chapter last opened
function showChapter(n) {
  chapter = n;
  const c = CHAPTERS[n];
  $('chapterNum').textContent = `Chapter ${n + 1} of ${CHAPTERS.length}`;
  $('chapterTitle').textContent = c.part;
  $('items').innerHTML = c.items.map(item => item.lesson
    ? card(LessonArt.icon(item.lesson.icon), 'Lesson', item.lesson.title, isDone(item), isOpen(item), `data-lesson="${item.lesson.id}"`)
    : card(picture(LEVELS[item.level].show), `Level ${item.level + 1}`, LEVELS[item.level].title, isDone(item), isOpen(item), `data-level="${item.level}"`)).join('');
  const next = nextItem(c.items);
  $('chapterPlay').hidden = !next || !isOpen(next);
  if (next) $('chapterPlay').textContent = `Play: ${titleOf(next)}`;
  show('chapter');
}

// ---------- text with **key words** in bold ----------
// Bond names such as O–H never break across lines, and **word** is shown in bold. Built from text nodes, never as HTML.
function pieces(t) {
  return t.replace(/([A-Z][a-z]?)([–=≡])([A-Z])/g, '$1\u2060$2\u2060$3').split(/\*\*(.+?)\*\*/).map((part, i) => {
    if (!(i % 2)) return document.createTextNode(part);
    const b = document.createElement('b'); b.textContent = part; return b;
  });
}
const words = (el, t) => el.replaceChildren(...pieces(t));
const plain = t => t.replace(/\*\*/g, '');

// ---------- a lesson: a few pages, each a picture and a short text beside it ----------
let lesson = null, page = 0, stopArt = () => {};
function showLesson(L, at = 0) {
  lesson = L; page = at;
  show('lesson');
  const p = L.pages[page], last = page === L.pages.length - 1, next = after({ lesson: L });
  $('lessonNum').textContent = `Lesson · ${L.title} · ${page + 1} of ${L.pages.length}`;
  $('lessonTitle').textContent = p.title;
  words($('lessonText'), p.text);
  words($('lessonMore'), p.more || '');
  const tip = document.createElement('b'); tip.textContent = 'Try this:';
  $('lessonTry').replaceChildren(...(p.try ? [tip, ' ', ...pieces(p.try)] : []));
  $('lessonTry').hidden = !p.try;
  stopArt = LessonArt.show(p.art, $('lessonArt'));
  $('lessonNext').textContent = !last ? 'Next' : next ? `Next: ${titleOf(next)}` : 'All chapters';
  $('lessonBack').textContent = page ? 'Back' : 'Chapter';
  $('lessonNext').focus({ preventScroll: true });
}
$('lessonNext').onclick = () => {
  Sound.start();
  if (page < lesson.pages.length - 1) { showLesson(lesson, page + 1); return; }
  if (!read.includes(lesson.id)) { read.push(lesson.id); store.set('read', read); }
  const next = after({ lesson });
  if (next) openItem(next); else showTitle();
};
$('lessonBack').onclick = () => page ? showLesson(lesson, page - 1) : showChapter(chapterOf({ lesson }));
addEventListener('keydown', ev => {
  if (open !== 'lesson' || ev.target.matches('input')) return;
  if (ev.key === 'ArrowRight') $('lessonNext').click();
  if (ev.key === 'ArrowLeft' && page) $('lessonBack').click();
});
const finePointer = matchMedia('(pointer: fine)').matches;
function controlsFor(L) {
  if (L.tube)
    return 'Drag molecules into the test tube, and out again to change your mind. Tap the spark above the tube or the flame below it to add energy.' + (finePointer ? ' Keys: S for the spark, F for the flame.' : '');
  if (L.tools?.includes('spark'))
    return 'Drag an atom onto another to join them.' + (L.multi ? ' Tap the joined hands to add a hand.' : '') + ' Drag the spark onto a bond, or tap the spark and then the bond, to break it.';
  return 'Drag an atom onto another to join them.' + (L.multi ? ' Tap the joined hands to add a hand.' : '') +
    ' Press and hold the joined hands to take one away, or hold an atom to pull it free.' +
    (finePointer ? ' With a mouse, right-click or press Delete instead of holding.' : '');
}
function startLevel(i, again = false) {
  const L = LEVELS[i], s = shown();
  level = i; started = again; doneAt = 0;
  if (!again) start = { seed: Date.now() | 0, w: s.w, h: s.h };   // a restart reuses these, so the level starts exactly as before
  game = Rules.create(L, start);
  arms.clear(); effects = []; tip('', 0);
  $('tools').hidden = !L.tools?.includes('spark') || !!L.tube;
  energyShown = 0;
  $('levelNum').textContent = `Level ${i + 1} of ${LEVELS.length}`;
  $('levelTitle').textContent = L.title;
  drawGoals(null);
  if (again) { show(null); tip('Level restarted: every atom is back where it began.', 3); } else showIntro();
  fit();
}
function showIntro() {
  const L = LEVELS[level];
  $('introNum').textContent = `Level ${level + 1} of ${LEVELS.length}`;
  $('introTitle').textContent = L.title;
  $('introArt').innerHTML = levelArt(L);
  words($('introIdea'), L.idea);
  words($('introHow'), L.how);
  $('introControls').textContent = controlsFor(L);
  const tools = (L.tools || []).map(t => TOOLS[t]);
  $('introTool').hidden = !tools.length;
  $('introTool').innerHTML = tools.map(t => `<b>Tool: ${t.name.toLowerCase()}</b><span>${t.text}</span>`).join('');
  $('startBtn').textContent = started ? 'Back to building' : 'Start building';
  show('intro');
}
function finishLevel() {
  doneAt = 0;
  if (!finished.includes(level)) { finished.push(level); store.set('finished', finished); }
  const L = LEVELS[level], last = !after({ level });
  $('doneTitle').textContent = L.title;
  $('doneArt').innerHTML = levelArt(L);
  const net = game.given - game.taken;
  const balance = net > 0 ? `${net} kJ more came out than went in` : net < 0 ? `${-net} kJ more went in than came out` : 'exactly as much came out as went in';
  const heat = game.tube ? ` In the tube, breaking the old bonds took in ${game.taken} kJ and making the new ones gave out ${game.given} kJ: ${balance}.` : '';
  words($('doneText'), L.learned + heat + (last ? ' That is every level for now.' : ''));
  const next = after({ level });
  $('nextBtn').textContent = next ? `Next: ${titleOf(next)}` : 'All chapters';
  tip('', 0);
  Sound.play('done');
  show('done');
}

$('chapters').addEventListener('click', ev => { const b = ev.target.closest('button[data-chapter]'); if (b && !b.disabled) { Sound.start(); showChapter(+b.dataset.chapter); } });
$('items').addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b || b.disabled) return;
  Sound.start();
  if (b.dataset.lesson) showLesson(LESSONS.find(x => x.id === b.dataset.lesson)); else startLevel(+b.dataset.level);
});
$('playBtn').onclick = () => { Sound.start(); if (game && game.phase === 'play') show(started ? null : 'intro'); else openItem(nextItem()); };
$('chapterPlay').onclick = () => { Sound.start(); const next = nextItem(CHAPTERS[chapter].items); if (next) openItem(next); };
$('chaptersBtn').onclick = showTitle;
$('startBtn').onclick = () => { Sound.start(); show(null); if (!started) tip(LEVELS[level].tip, 12); started = true; };
$('ideaBtn').onclick = showIntro;
$('restartBtn').onclick = () => { if (game && game.phase === 'play') startLevel(level, true); };
$('levelsBtn').onclick = () => showChapter(chapterOf({ level }));
$('nextBtn').onclick = () => { const next = after({ level }); if (next) openItem(next); else showTitle(); };
$('allBtn').onclick = () => showChapter(chapterOf({ level }));
function soundLabel() { $('soundBtn').textContent = Sound.on ? 'Sound on' : 'Sound off'; $('soundBtn').setAttribute('aria-pressed', Sound.on); }
$('soundBtn').onclick = () => { Sound.on = !Sound.on; store.set('sound', Sound.on); soundLabel(); };
addEventListener('keydown', ev => { if (ev.key === 'm' && !ev.metaKey && !ev.ctrlKey) $('soundBtn').click(); });
new ResizeObserver(fit).observe($('stage'));

// ---------- the loop: fixed ticks for the rules, one drawing per frame ----------
let last = 0, owed = 0;
function frame(now) {
  requestAnimationFrame(frame);
  owed = Math.min(owed + (now - last) / 1000, .1); last = now;
  checkLongPress(now);
  while (owed >= Rules.TICK) { owed -= Rules.TICK; const s = shown(); if (s) { const ev = Rules.step(s); if (s === game && ev.length) handle(ev); } }
  if (doneAt && now > doneAt) finishLevel();
  draw(now);
  if (now > tipUntil && $('tip').textContent) $('tip').textContent = '';
}
demo = Rules.create(LEVELS[2], { seed: 11, w: 900, h: 560 });
fit(); soundLabel(); showTitle();
document.fonts?.ready.then(fit);
requestAnimationFrame(t => { last = t; frame(t); });
}
