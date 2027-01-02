// Molecule Rush: the pictures in the lessons. Each one is drawn into an element by LessonArt.show(name, el),
// which returns a function that stops any animation. Pictures are SVG, with plain HTML controls under them.
{
const INK = '#1d1926', SOFT = '#4b4558', PROTON = '#e3262e', NEUTRON = '#a9a2b6', ELECTRON = '#2464d8', PINK = '#e5007d';
const FONT = 'font-family="Rubik,sans-serif"';
const E = globalThis.ELEMENTS, LOOK = globalThis.LOOK;
const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${inner}</svg>`;
const text = (x, y, t, size = 14, weight = 700, fill = INK, anchor = 'middle') => `<text x="${x}" y="${y}" ${FONT} font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${t}</text>`;
const ball = (x, y, r, fill, stroke = INK, width = 2.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;

// electrons in each shell, inside out: 2, then 8, then 8
const shellsOf = z => [Math.min(z, 2), Math.min(Math.max(z - 2, 0), 8), Math.min(Math.max(z - 10, 0), 8)].filter(n => n > 0);
const CAPACITY = [2, 8, 8];

// A game atom: a coloured ball with its symbol.
function atom(x, y, el, r = 18) {
  const [fill, , ink] = LOOK[el] || ['#ece8f2', '', INK];
  return ball(x, y, r, fill, INK, 3) + text(x, y + r * .36, el, r * .95, 900, ink);
}
// A nucleus: protons and neutrons packed in a spiral, mixed evenly.
function nucleus(x, y, protons, neutrons, r = 5) {
  const all = protons + neutrons, parts = [];
  for (let k = 0; k < all; k++) {
    const isProton = Math.floor((k + 1) * protons / all) > Math.floor(k * protons / all);   // spread evenly
    const d = r * .95 * Math.sqrt(k), a = k * 2.39996;
    parts.push([x + Math.cos(a) * d, y + Math.sin(a) * d, isProton]);
  }
  return parts.reverse().map(([px, py, isP]) => ball(px, py, r, isP ? PROTON : NEUTRON, INK, 1.5)).join('');
}
// An atom as shells: soft rings (layers, not orbits), electrons as blue dots, and, if asked, the empty seats
// of the outer shell as pink hands.
function shellAtom(x, y, z, { ring = 22, gap = 20, hands = false, core = 13, label = true } = {}) {
  const shells = shellsOf(z), [el] = E[z - 1];
  let out = '';
  shells.forEach((n, i) => {
    const R = ring + i * gap, outer = i === shells.length - 1, cap = CAPACITY[i];
    out += `<circle cx="${x}" cy="${y}" r="${R}" fill="none" stroke="rgb(36 100 216/.18)" stroke-width="${gap * .55}"/>`;
    for (let k = 0; k < cap; k++) {
      const a = -Math.PI / 2 + k * 2 * Math.PI / cap + (cap === 8 ? Math.PI / 8 : 0), ex = x + Math.cos(a) * R, ey = y + Math.sin(a) * R;
      if (k < n) out += ball(ex, ey, 4.6, ELECTRON, INK, 1.2);
      else if (outer && hands) out += `<circle cx="${ex}" cy="${ey}" r="6" fill="#fff" stroke="${PINK}" stroke-width="2.5" stroke-dasharray="3 2"/>`;
    }
  });
  out += ball(x, y, core, '#ffe3a1', INK, 2) + (label ? text(x, y + 5, el, 13, 900) : '');
  return out;
}

// ---------- the pictures ----------
const ART = {};

// Keep breaking chocolate: a bar, a crumb, a speck, molecules, atoms.
ART.zoom = el => {
  const steps = [
    ['A bar of chocolate', 'about 10 cm', () => `<rect x="95" y="45" width="170" height="100" rx="10" fill="#6b3b22" stroke="${INK}" stroke-width="4"/>` +
      [0, 1, 2, 3].flatMap(i => [0, 1].map(j => `<rect x="${104 + i * 40}" y="${54 + j * 44}" width="32" height="37" rx="5" fill="#82492b"/>`)).join('')],
    ['A crumb', 'about 1 mm', () => `<path d="M140 70 L190 52 L232 80 L224 128 L176 146 L134 120Z" fill="#6b3b22" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`],
    ['A speck', 'about 0.01 mm', () => Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, d = 18 + (i * 37) % 48; const x = 180 + Math.cos(a) * d, y = 96 + Math.sin(a) * d * .7; return `<path d="M${x - 9} ${y} L${x} ${y - 8} L${x + 10} ${y - 2} L${x + 6} ${y + 8} L${x - 5} ${y + 7}Z" fill="#82492b" stroke="${INK}" stroke-width="2"/>`; }).join('')],
    ['Molecules', 'about a millionth of a millimetre', () => [[110, 70], [190, 60], [260, 95], [150, 130], [225, 140]].map(([x, y], i) =>
      `<line x1="${x - 22}" y1="${y}" x2="${x + 22}" y2="${y}" stroke="${INK}" stroke-width="4"/><line x1="${x}" y1="${y}" x2="${x + (i % 2 ? 10 : -10)}" y2="${y + 22}" stroke="${INK}" stroke-width="4"/>` +
      ball(x - 22, y, 9, LOOK.C[0]) + ball(x, y, 9, LOOK.O[0]) + ball(x + 22, y, 9, LOOK.C[0]) + ball(x + (i % 2 ? 10 : -10), y + 22, 7, '#fff')).join('')],
    ['Atoms', 'about a ten-millionth of a millimetre', () => atom(115, 95, 'C', 34) + atom(185, 95, 'O', 34) + atom(255, 95, 'H', 26)],
  ];
  let i = 0;
  const draw = () => {
    const [name, size, picture] = steps[i];
    el.innerHTML = svg(360, 190, picture() + text(180, 178, `${name} · ${size}`, 15, 700, SOFT), name) +
      `<p class="controls-row"><button class="main" data-do="zoom">${i < steps.length - 1 ? 'Zoom in' : 'Start again'}</button><span>${i + 1} of ${steps.length}</span></p>`;
    el.querySelector('[data-do=zoom]').onclick = () => { i = (i + 1) % steps.length; draw(); };
  };
  draw();
};

// About 90 kinds of atom, and the four your body is mostly made of.
ART.elements = el => {
  const tiles = E.map(([s], i) => { const x = 12 + (i % 9) * 38, y = 12 + Math.floor(i / 9) * 38, [fill, , ink] = LOOK[s] || ['#fff', '', INK];
    return `<rect x="${x}" y="${y}" width="33" height="33" rx="7" fill="${fill}" stroke="${INK}" stroke-width="2"/>` + text(x + 16.5, y + 22, s, 14, 900, ink); }).join('');
  const body = [['O', 65, LOOK.O[0], '#fff'], ['C', 18, LOOK.C[0], '#fff'], ['H', 10, '#fff', INK], ['N', 3, LOOK.N[0], '#fff'], ['', 4, '#d8d2e2', INK]];
  let x = 12, bar = '';
  for (const [s, pct, fill, ink] of body) { const w = pct * 3.36; bar += `<rect x="${x}" y="136" width="${w}" height="30" fill="${fill}" stroke="${INK}" stroke-width="2"/>` + (pct > 15 ? text(x + w / 2, 156, `${s} ${pct}%`, 13, 900, ink) : ''); x += w; }
  el.innerHTML = svg(360, 192, tiles + text(348, 102, '…and about 70 more', 13, 700, SOFT, 'end') + text(12, 128, 'Your body, by weight', 13, 700, SOFT, 'start') + bar + text(348, 184, 'H 10%, N 3%, everything else 4%', 13, 700, SOFT, 'end'), 'Element tiles, and the elements in the human body');
};

// A full stop, and the carbon atoms that would fit across it.
ART.fullstop = el => {
  const lattice = [];
  for (let i = -4; i <= 4; i++) for (let j = -2; j <= 2; j++) { const x = 255 + i * 15 + (j % 2 ? 7.5 : 0), y = 95 + j * 13; if (Math.hypot(x - 255, y - 95) < 62) lattice.push(ball(x, y, 6.5, LOOK.C[0], INK, 1.5)); }
  el.innerHTML = svg(360, 190, `<circle cx="80" cy="95" r="48" fill="${INK}"/>` + `<line x1="100" y1="60" x2="212" y2="42" stroke="${SOFT}" stroke-width="2" stroke-dasharray="5 4"/><line x1="100" y1="130" x2="212" y2="148" stroke="${SOFT}" stroke-width="2" stroke-dasharray="5 4"/>` +
    `<circle cx="255" cy="95" r="68" fill="#fff" stroke="${INK}" stroke-width="4"/>` + lattice.join('') +
    text(80, 172, 'a full stop, enlarged', 13, 700, SOFT) + text(255, 182, 'about 5 million atoms across', 13, 700, SOFT), 'A full stop and the carbon atoms across it');
};

// Atoms always moving: a slider from cold to hot.
ART.moving = el => {
  el.innerHTML = svg(360, 170, `<rect x="6" y="6" width="348" height="158" rx="14" fill="#fff8df" stroke="${INK}" stroke-width="3"/><g id="dots"></g>`, 'Atoms moving in a box') +
    `<p class="controls-row"><span>Cold</span><input type="range" min="0" max="100" value="35" aria-label="Temperature"><span>Hot</span></p>`;
  const g = el.querySelector('#dots'), slider = el.querySelector('input');
  const dots = Array.from({ length: 22 }, (_, i) => ({ x: 24 + (i % 11) * 31, y: 40 + Math.floor(i / 11) * 80, a: Math.random() * 6.283, turn: Math.random() * 6.283 }));
  g.innerHTML = dots.map(() => `<circle r="9" stroke="${INK}" stroke-width="2"/>`).join('');
  const circles = [...g.children];
  let last = performance.now(), frame = 0;
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000), t = +slider.value / 100; last = now;
    const speed = 15 + t * 260, fill = `rgb(${Math.round(60 + 195 * t)} ${Math.round(120 - 40 * t)} ${Math.round(230 - 190 * t)})`;
    dots.forEach((d, i) => {
      d.a += Math.sin(now / 400 + d.turn) * 3 * dt;
      d.x += Math.cos(d.a) * speed * dt; d.y += Math.sin(d.a) * speed * dt;
      if (d.x < 18 || d.x > 342) { d.a = Math.PI - d.a; d.x = Math.max(18, Math.min(342, d.x)); }
      if (d.y < 18 || d.y > 152) { d.a = -d.a; d.y = Math.max(18, Math.min(152, d.y)); }
      circles[i].setAttribute('cx', d.x.toFixed(1)); circles[i].setAttribute('cy', d.y.toFixed(1)); circles[i].setAttribute('fill', fill);
    });
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(frame);
};

// The three particles.
ART.particles = el => {
  const cloud = `<defs><radialGradient id="cloud"><stop offset="0" stop-color="rgb(255 255 255/.95)"/><stop offset=".6" stop-color="rgb(255 255 255/.55)"/><stop offset="1" stop-color="rgb(255 255 255/0)"/></radialGradient></defs><circle cx="115" cy="95" r="88" fill="url(#cloud)"/>`;
  const electrons = [[55, 60], [180, 70], [70, 150], [165, 140], [110, 22], [40, 105]].map(([x, y]) => ball(x, y, 5, ELECTRON, INK, 1.2)).join('');
  const key = [[PROTON, 'proton', 'charge +1'], [NEUTRON, 'neutron', 'no charge'], [ELECTRON, 'electron', 'charge −1']].map(([c, n, t], i) =>
    ball(232, 48 + i * 48, 9, c, INK, 2) + text(250, 46 + i * 48, n, 15, 900, INK, 'start') + text(250, 63 + i * 48, t, 13, 500, SOFT, 'start')).join('');
  el.innerHTML = svg(360, 190, cloud + nucleus(115, 95, 6, 6, 7) + electrons + key, 'An atom: a nucleus of protons and neutrons, with electrons around it');
};

// Protons decide the element: add or take away protons.
ART.builder = el => {
  let z = 6;
  const draw = () => {
    const [sym, name, neutrons] = E[z - 1];
    const shells = shellsOf(z);
    let rings = '';
    shells.forEach((n, i) => {
      const R = 46 + i * 24;
      rings += `<circle cx="110" cy="100" r="${R}" fill="none" stroke="rgb(36 100 216/.16)" stroke-width="15"/>`;
      for (let k = 0; k < n; k++) { const a = -Math.PI / 2 + k * 2 * Math.PI / CAPACITY[i]; rings += ball(110 + Math.cos(a) * R, 100 + Math.sin(a) * R, 4.5, ELECTRON, INK, 1.2); }
    });
    el.innerHTML = svg(360, 200, rings + nucleus(110, 100, z, neutrons, 4.6) +
      text(262, 70, z, 46, 900, PROTON) + text(262, 92, z === 1 ? 'proton' : 'protons', 14, 700, SOFT) + text(262, 132, name, 24, 900) + text(262, 156, sym, 20, 900, SOFT), `${name}: ${z} protons`) +
      `<p class="controls-row"><button data-do="less" aria-label="One proton fewer" ${z === 1 ? 'disabled' : ''}>− proton</button><button class="main" data-do="more" aria-label="One more proton" ${z === E.length ? 'disabled' : ''}>+ proton</button></p>`;
    el.querySelector('[data-do=less]').onclick = () => { z--; draw(); };
    el.querySelector('[data-do=more]').onclick = () => { z++; draw(); };
  };
  draw();
};

// Mostly empty space: a stadium with a pea on the centre spot.
ART.stadium = el => {
  el.innerHTML = svg(360, 236, text(180, 18, 'electrons: somewhere out in the stands', 13, 900) +
    `<ellipse cx="180" cy="118" rx="168" ry="86" fill="#cfc8da" stroke="${INK}" stroke-width="3"/>` +
    [0, 1, 2].map(i => `<ellipse cx="180" cy="118" rx="${156 - i * 12}" ry="${76 - i * 8}" fill="none" stroke="#b5acc4" stroke-width="5"/>`).join('') +
    `<rect x="66" y="62" width="228" height="112" rx="10" fill="#5fb85f" stroke="${INK}" stroke-width="3"/><line x1="180" y1="62" x2="180" y2="174" stroke="#fff" stroke-width="3"/><circle cx="180" cy="118" r="24" fill="none" stroke="#fff" stroke-width="3"/>` +
    [[40, 92], [322, 140], [70, 178], [298, 60]].map(([x, y]) => ball(x, y, 4.5, ELECTRON, INK, 1.2)).join('') +
    `<line x1="180" y1="122" x2="180" y2="214" stroke="${INK}" stroke-width="2"/>` + ball(180, 118, 3, '#2c7a2c', INK, 1) + text(180, 230, 'the nucleus: a pea on the centre spot', 13, 900), 'A stadium with a pea on the centre spot');
};

// Clouds, not planets.
ART.clouds = el => {
  const planets = `<ellipse cx="90" cy="92" rx="70" ry="26" fill="none" stroke="${INK}" stroke-width="2"/><ellipse cx="90" cy="92" rx="70" ry="26" fill="none" stroke="${INK}" stroke-width="2" transform="rotate(60 90 92)"/>` +
    ball(90, 92, 10, PROTON, INK, 2) + ball(160, 92, 5, ELECTRON, INK, 1.2) + ball(55, 32, 5, ELECTRON, INK, 1.2) +
    `<path d="M30 30 L150 154 M150 30 L30 154" stroke="${PINK}" stroke-width="8" stroke-linecap="round" opacity=".85"/>` + text(90, 182, 'Not little planets', 14, 900);
  const cloud = `<defs><radialGradient id="fuzz"><stop offset="0" stop-color="rgb(255 255 255/.95)"/><stop offset=".35" stop-color="rgb(255 255 255/.5)"/><stop offset=".5" stop-color="rgb(255 255 255/.25)"/><stop offset=".65" stop-color="rgb(255 255 255/.6)"/><stop offset="1" stop-color="rgb(255 255 255/0)"/></radialGradient></defs>` +
    `<circle cx="270" cy="92" r="80" fill="url(#fuzz)"/>` + ball(270, 92, 10, PROTON, INK, 2) + text(270, 182, 'A cloud, in layers', 14, 900);
  el.innerHTML = svg(360, 192, planets + cloud, 'Electrons are not planets on orbits but a cloud in layers');
};

// Electrons fill seats from the front: 2, then 8, then 8.
ART.seats = el => {
  el.innerHTML = `<div data-pic></div><p class="controls-row"><span>1</span><input type="range" min="1" max="18" value="11" aria-label="Electrons"><span>18</span></p><p class="caption" data-caption></p>`;
  const pic = el.querySelector('[data-pic]'), slider = el.querySelector('input'), caption = el.querySelector('[data-caption]');
  const draw = () => {
    const z = +slider.value, [sym, name] = E[z - 1], shells = shellsOf(z);
    let seats = `<path d="M142 200 A38 38 0 0 1 218 200 Z" fill="#ffe3a1" stroke="${INK}" stroke-width="3"/>` + text(180, 194, 'nucleus', 13, 700, SOFT);
    const from = Math.PI + .3, span = Math.PI - .6;              // each row is an arc of seats around the nucleus
    [[2, 62], [8, 112], [8, 160]].forEach(([cap, R], row) => {
      const filled = shells[row] || 0, outer = row === shells.length - 1;
      for (let k = 0; k < cap; k++) {
        const a = from + (k + .5) * span / cap, x = 180 + Math.cos(a) * R, y = 200 + Math.sin(a) * R;
        seats += k < filled ? ball(x, y, 9, ELECTRON, INK, 2) : ball(x, y, 9, '#fff', outer ? PINK : '#b9b1c7', 2.5);
      }
      const end = from + span + .12;
      seats += text(180 + Math.cos(end) * R + 4, 200 + Math.sin(end) * R + 14, `shell ${row + 1}`, 12.5, 700, SOFT, 'start');
    });
    pic.innerHTML = svg(380, 206, seats, `${name}: shells ${shells.join(', ')}`);
    const full = shells.at(-1) === CAPACITY[shells.length - 1];
    caption.innerHTML = `<b>${name} (${sym})</b>: ${z} electron${z > 1 ? 's' : ''}, in shells ${shells.join(', ')}. ${full ? 'The outer shell is full.' : `The outer shell has ${shells.at(-1)} of ${CAPACITY[shells.length - 1]}.`}`;
  };
  slider.oninput = draw; draw();
};

// Full outer shells: helium, neon and argon.
ART.noble = el => {
  el.innerHTML = svg(420, 190, [[2, 70], [10, 205], [18, 345]].map(([z, x]) => shellAtom(x, 88, z, { ring: 24, gap: 21 }) + text(x, 176, `${E[z - 1][1]}: ${shellsOf(z).join(', ')}`, 13, 900)).join(''), 'Helium, neon and argon with full outer shells');
};

// Hands are the empty seats of the outer shell.
ART.hands = el => {
  el.innerHTML = svg(520, 194, [[1, 50], [6, 155], [7, 260], [8, 365], [9, 470]].map(([z, x]) => {
    const shells = shellsOf(z), empty = CAPACITY[shells.length - 1] - shells.at(-1);
    return shellAtom(x, 82, z, { ring: 24, gap: 20, hands: true }) + text(x, 160, E[z - 1][1], 17, 900) + text(x, 184, `${empty} hand${empty > 1 ? 's' : ''}`, 18, 900, PINK);
  }).join(''), 'Hydrogen, carbon, nitrogen, oxygen and fluorine with their empty seats');
};

// ---------- the periodic table ----------
const GRID = [['H', '', '', '', '', '', '', 'He'], ['Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne'], ['Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar']];
const FAMILY = { Li: '#ffab5c', Na: '#ffab5c', F: '#a6df73', Cl: '#a6df73', He: '#8fe3df', Ne: '#8fe3df', Ar: '#8fe3df' };
// colour: 'game' (the game's atoms, with hands), 'family' (three families) or 'plain'. Returns SVG.
function table({ colour = 'game', outline = [], rows = false, pick = null } = {}) {
  const C = 54, left = rows ? 78 : 0;
  const cells = GRID.flatMap((row, y) => row.map((el, x) => {
    if (!el) return '';
    const z = E.findIndex(([s]) => s === el) + 1, game = colour === 'game' && el in Rules.HANDS;
    const fill = colour === 'family' ? FAMILY[el] || '#f1eef5' : game ? LOOK[el][0] : colour === 'plain' ? '#fff' : '#ece8f2';
    const ink = game ? LOOK[el][2] : colour === 'game' ? '#9a93a8' : INK, X = left + x * C, Y = y * C;
    return `<g data-z="${z}" style="cursor:${pick ? 'pointer' : 'default'}"><rect x="${X + 3}" y="${Y + 3}" width="${C - 6}" height="${C - 6}" rx="8" fill="${fill}" stroke="${pick === z ? PINK : game || colour !== 'game' ? INK : '#cfc8da'}" stroke-width="${pick === z ? 5 : game ? 2.5 : 1.5}"/>` +
      text(X + C / 2, Y + (game ? 27 : 33), el, 18, 900, ink) +
      (game ? text(X + C / 2, Y + 43, `${Rules.HANDS[el]} ${Rules.HANDS[el] === 1 ? 'hand' : 'hands'}`, 9.5, 700, ink) : '') + '</g>';
  }));
  const rings = outline.map(x => `<rect x="${left + x * C}" y="0" width="${C}" height="${C * 3}" rx="11" fill="none" stroke="${PINK}" stroke-width="3.5"/>`);
  const labels = rows ? [1, 2, 3].map(n => text(0, (n - 1) * C + 33, `${n} shell${n > 1 ? 's' : ''}`, 13, 700, SOFT, 'start')).join('') : '';
  return `<svg viewBox="-4 -4 ${left + C * 8 + 8} ${C * 3 + 8}" role="img" aria-label="The first three rows of the periodic table">${labels}${cells.join('')}${rings.join('')}</svg>`;
}
ART.map = el => { el.innerHTML = table({ colour: 'plain', rows: true, outline: [6] }) + `<p class="caption">Each row adds a shell. Each column is a family: here, the column of F and Cl.</p>`; };
ART.families = el => {
  el.innerHTML = table({ colour: 'family' }) + `<p class="legend"><i style="background:${FAMILY.Na}"></i>Alkali metals<i style="background:${FAMILY.F}"></i>Halogens<i style="background:${FAMILY.He}"></i>Noble gases</p>`;
};
ART.tap = el => {
  let z = 17;
  const draw = () => {
    const [sym, name] = E[z - 1], shells = shellsOf(z), outer = shells.at(-1), full = outer === CAPACITY[shells.length - 1];
    el.innerHTML = table({ colour: 'game', pick: z }) + `<div class="tapped">${svg(120, 120, shellAtom(60, 60, z, { ring: 24, gap: 17, core: 12 }), name)}<p><b>${name} (${sym})</b><br>${z} proton${z > 1 ? 's' : ''}. Shells: ${shells.join(', ')}.<br>${full ? 'Full outer shell.' : `${outer} outer electron${outer > 1 ? 's' : ''}.`}</p></div>`;
    el.querySelector('svg').onclick = ev => { const g = ev.target.closest('[data-z]'); if (g) { z = +g.dataset.z; draw(); } };
  };
  draw();
};

// A formula for SVG text: each number after a letter is drawn small and lowered, as in H₂O.
// (The font's own subscript characters sit badly in SVG, so they are not used there.)
const formula = f => f.replace(/([A-Za-z])(\d+)/g, '$1<tspan font-size="68%" dy=".32em">$2</tspan><tspan font-size="68%" dy="-.32em">\u200b</tspan>');

// ---------- carbon ----------
const SUB = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
// A straight chain of n carbons with all its hydrogens, fitted into a box of width w around (cx, cy).
function chain(n, cx, cy, w) {
  const dx = Math.min(60, w / (n + 1.2)), rc = dx * .32, rh = dx * .22, L = dx * .85, lw = Math.max(1, dx * .08);
  const x0 = cx - (n - 1) * dx / 2, zig = n > 1 ? dx * .22 : 0;
  const C = Array.from({ length: n }, (_, i) => [x0 + i * dx, cy + (i % 2 ? -zig : zig)]);
  const H = C.flatMap(([x, y], i) => [[x, y - L, x, y], [x, y + L, x, y]].concat(
    i === 0 ? [[x - L, y, x, y]] : [], i === n - 1 ? [[x + L, y, x, y]] : []));
  const line = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="${lw}"/>`;
  const label = (x, y, el, r) => r >= 11 ? text(x, y + r * .36, el, r * .95, 900, LOOK[el][2]) : '';
  return C.slice(1).map(([x, y], i) => line(C[i][0], C[i][1], x, y)).join('') + H.map(([x, y, fx, fy]) => line(fx, fy, x, y)).join('') +
    H.map(([x, y]) => ball(x, y, rh, LOOK.H[0], INK, lw) + label(x, y, 'H', rh)).join('') +
    C.map(([x, y]) => ball(x, y, rc, LOOK.C[0], INK, lw) + label(x, y, 'C', rc)).join('');
}
// Chains from methane to candle wax: a slider over real straight-chain hydrocarbons.
const CHAINS = [
  [1, 'Methane', 'a gas. The main part of natural gas.'],
  [2, 'Ethane', 'a gas, also found in natural gas.'],
  [3, 'Propane', 'a gas, burnt in camping stoves and barbecues.'],
  [4, 'Butane', 'a gas, burnt in lighters.'],
  [8, 'Octane', 'a liquid, found in petrol.'],
  [16, 'Hexadecane', 'a liquid, found in diesel.'],
  [30, 'Triacontane', 'a solid, like the chains in candle wax.'],
];
ART.chains = el => {
  el.innerHTML = `<div data-pic></div><p class="controls-row"><span>1 carbon</span><input type="range" min="0" max="${CHAINS.length - 1}" value="2" aria-label="Carbons in the chain"><span>30</span></p><p class="caption" data-caption></p>`;
  const pic = el.querySelector('[data-pic]'), slider = el.querySelector('input'), caption = el.querySelector('[data-caption]');
  const draw = () => {
    const [n, name, what] = CHAINS[+slider.value];
    pic.innerHTML = svg(360, 176, chain(n, 180, 88, 340), `${name}: a chain of ${n} carbon atoms`);
    caption.innerHTML = `<b>${name}, C${n > 1 ? SUB(n) : ''}H${SUB(2 * n + 2)}</b>: ${what}`;
  };
  slider.oninput = draw; draw();
};
// Diamond and graphite: pure carbon both, joined in two different ways.
ART.forms = el => {
  const web = () => {             // each atom joined to four others, in front of or behind it: a 3D web
    const pts = [];
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const back = (i + j) % 2; pts.push([52 + i * 42 + back * 12, 44 + j * 38 - back * 12, back]); }
    const at = (i, j) => pts[i * 4 + j];
    let out = '';
    for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) for (const [a, b] of [[i + 1, j], [i, j + 1]]) if (a < 7 && b < 4) {
      const [x1, y1] = at(i, j), [x2, y2] = at(a, b);
      out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="3"/>`;
    }
    const sorted = [...pts].sort((a, b) => b[2] - a[2]);          // the back layer first, so the front one covers it
    return out + sorted.map(([x, y, back]) => ball(x, y, back ? 8 : 11.5, back ? '#8a8494' : LOOK.C[0], INK, 2)).join('') +
      text(340, 186, 'small, pale atoms: further back', 12.5, 700, SOFT, 'end');
  };
  const sheets = () => {          // one sheet from above (hexagons), and the stack from the side
    const R = 17, pts = new Map(), edges = new Set();
    for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
      const cx = 40 + col * R * 1.732 + (row % 2) * R * .866, cy = 42 + row * R * 1.5;
      const v = [0, 1, 2, 3, 4, 5].map(q => { const a = Math.PI / 6 + q * Math.PI / 3; return [Math.round(cx + R * Math.cos(a)), Math.round(cy + R * Math.sin(a))]; });
      v.forEach((p, q) => { pts.set(p.join(), p); edges.add([p.join(), v[(q + 1) % 6].join()].sort().join('|')); });
    }
    let out = '';
    for (const e of edges) { const [a, b] = e.split('|').map(t => t.split(',')); out += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${INK}" stroke-width="2.5"/>`; }
    for (const [x, y] of pts.values()) out += ball(x, y, 5.5, LOOK.C[0], INK, 1.5);
    out += text(80, 178, 'one sheet, from above', 13, 700, SOFT);
    [0, 1, 2].forEach(k => {
      const y = 50 + k * 42;
      out += `<g data-sheet="${2 - k}"><line x1="212" y1="${y}" x2="332" y2="${y}" stroke="${INK}" stroke-width="3"/>` +
        Array.from({ length: 7 }, (_, i) => ball(212 + i * 20, y, 6, LOOK.C[0], INK, 1.5)).join('') + '</g>';
    });
    return out + text(272, 178, 'stacked, from the side', 13, 700, SOFT) + text(272, 28, 'the sheets slide', 13, 900, PINK);
  };
  const forms = {
    diamond: ['Diamond', 'Each carbon is joined to four others, in a 3D web. The hardest natural material.', web],
    graphite: ['Graphite (pencil lead)', 'Each carbon is joined to three others, in flat sheets. The sheets slide over each other, so it is soft and marks paper.', sheets],
  };
  let frame = 0;
  const draw = key => {
    cancelAnimationFrame(frame);
    const [name, what, picture] = forms[key];
    el.innerHTML = svg(360, 190, picture(), name) +
      `<p class="controls-row">${Object.entries(forms).map(([k, [n]]) => `<button data-form="${k}" class="${k === key ? 'main' : ''}">${n.split(' ')[0]}</button>`).join('')}</p><p class="caption"><b>${name}</b>: ${what}</p>`;
    el.querySelectorAll('[data-form]').forEach(b => { b.onclick = () => draw(b.dataset.form); });
    const top = el.querySelector('[data-sheet="2"]');
    if (top) { const slide = now => { top.setAttribute('transform', `translate(${(Math.sin(now / 700) * 14).toFixed(1)} 0)`); frame = requestAnimationFrame(slide); }; frame = requestAnimationFrame(slide); }
  };
  draw('diamond');
  return () => cancelAnimationFrame(frame);
};

// ---------- reactions ----------
// Move things smoothly: calls step(t) with t going from 0 to 1 over ms milliseconds. Returns a stop function.
function tween(ms, step) {
  let frame = 0; const start = performance.now();
  const go = now => { const t = Math.min(1, (now - start) / ms); step(t < .5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2); if (t < 1) frame = requestAnimationFrame(go); };
  frame = requestAnimationFrame(go);
  return () => cancelAnimationFrame(frame);
}
// 2 H₂ + O₂ → 2 H₂O: the same six atoms, with new partners.
ART.swap = el => {
  const atoms = [   // element, before, after
    ['H', [58, 52], [62, 122]], ['H', [104, 52], [138, 122]], ['H', [58, 140], [222, 122]], ['H', [104, 140], [298, 122]],
    ['O', [228, 96], [100, 92]], ['O', [284, 96], [260, 92]],
  ];
  const before = [[0, 1, 1], [2, 3, 1], [4, 5, 2]], after = [[4, 0, 1], [4, 1, 1], [5, 2, 1], [5, 3, 1]];
  const bondLines = (list, tag) => list.map(([a, b, n]) => `<g data-${tag}="${a}-${b}">` + (n === 2 ? [-5, 5] : [0]).map(o => `<line data-o="${o}" stroke="${INK}" stroke-width="4"/>`).join('') + '</g>').join('');
  el.innerHTML = svg(360, 200, bondLines(before, 'old') + bondLines(after, 'new') + atoms.map(([e], i) => `<g data-atom="${i}">${atom(0, 0, e, e === 'H' ? 15 : 19)}</g>`).join('') +
    text(180, 184, '', 14, 900, INK).replace('<text', '<text data-count'), 'Two hydrogen molecules and an oxygen molecule become two water molecules') +
    `<p class="controls-row"><button class="main" data-do="react">React</button></p><p class="caption" data-eq>2 H₂ + O₂ → 2 H₂O</p>`;
  const place = t => {
    const pos = atoms.map(([, a, b]) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    pos.forEach(([x, y], i) => el.querySelector(`[data-atom="${i}"]`).setAttribute('transform', `translate(${x} ${y})`));
    for (const [list, tag, show] of [[before, 'old', 1 - t * 3], [after, 'new', t * 3 - 2]]) for (const [a, b] of list) {
      const g = el.querySelector(`[data-${tag}="${a}-${b}"]`), [x1, y1] = pos[a], [x2, y2] = pos[b], d = Math.hypot(x2 - x1, y2 - y1) || 1;
      g.setAttribute('opacity', Math.max(0, Math.min(1, show)));
      g.querySelectorAll('line').forEach(l => { const o = +l.dataset.o, ox = -(y2 - y1) / d * o, oy = (x2 - x1) / d * o;
        l.setAttribute('x1', x1 + ox); l.setAttribute('y1', y1 + oy); l.setAttribute('x2', x2 + ox); l.setAttribute('y2', y2 + oy); });
    }
    el.querySelector('[data-count]').textContent = t === 0 ? 'Before: 4 H and 2 O' : t === 1 ? 'After: still 4 H and 2 O' : '';
  };
  let done = false, stop = () => {};
  el.querySelector('[data-do=react]').onclick = ev => {
    stop(); done = !done; ev.target.textContent = done ? 'Start again' : 'React';
    stop = tween(1400, t => place(done ? t : 1 - t));
  };
  place(0);
  return () => stop();
};
// A push over the hill: a ball only reaches the lower valley if the push is big enough.
ART.hill = el => {
  const ground = x => 112 + 48 / (1 + Math.exp(-(x - 235) / 16)) - 72 * Math.exp(-(((x - 160) / 34) ** 2));   // y of the ground at x
  const path = Array.from({ length: 81 }, (_, i) => { const x = 10 + i * 4.25; return `${i ? 'L' : 'M'}${x.toFixed(1)} ${ground(x).toFixed(1)}`; }).join(' ');
  el.innerHTML = svg(360, 200, `<path d="${path} L350 200 L10 200Z" fill="#ffe9a8"/><path d="${path}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` +
    text(50, 134, 'start', 13, 700, SOFT) + text(160, 22, 'the hump: some bonds must break first', 13, 700, SOFT) + text(300, 184, 'end: lower', 13, 700, SOFT) +
    `<g data-ball>${ball(0, 0, 11, PINK, INK, 2.5)}</g><text data-out x="300" y="136" ${FONT} font-size="15" font-weight="900" fill="${PROTON}" text-anchor="middle" opacity="0">energy out!</text>`, 'An energy hill with a ball at the start') +
    `<p class="controls-row"><button data-do="small">Small push</button><button class="main" data-do="big">Big push</button></p><p class="caption" data-caption>The ball is the reaction at the start. Give it a push.</p>`;
  const B = el.querySelector('[data-ball]'), out = el.querySelector('[data-out]'), caption = el.querySelector('[data-caption]');
  let x = 50, v = 0, frame = 0, last = 0, over = false;
  const put = () => B.setAttribute('transform', `translate(${x.toFixed(1)} ${(ground(x) - 12).toFixed(1)})`);
  const slope = x => (ground(x + .5) - ground(x - .5));
  const roll = now => {
    const dt = Math.min(.03, (now - last) / 1000); last = now;
    for (let k = 0; k < 4; k++) {
      const h = dt / 4; v += 900 * slope(x) * h / Math.sqrt(1 + slope(x) ** 2); v *= .996; x += v * h;
      if (x < 20) { x = 20; v = Math.abs(v) * .5; } if (x > 340) { x = 340; v = -Math.abs(v) * .5; }
    }
    if (!over && x > 185) { over = true; out.setAttribute('opacity', 1); caption.textContent = 'Over the hump! It rolls down to the lower end, and energy comes out.'; }
    put();
    if (Math.abs(v) > 3 || Math.abs(slope(x)) > .05) frame = requestAnimationFrame(roll);
    else if (!over) caption.textContent = 'Not enough: it rolls back to the start. Nothing happened.';
  };
  const push = speed => {
    cancelAnimationFrame(frame);
    if (over) { x = 50; over = false; out.setAttribute('opacity', 0); }
    v = speed; last = performance.now(); caption.textContent = '…';
    frame = requestAnimationFrame(roll);
  };
  el.querySelector('[data-do=small]').onclick = () => push(230);
  el.querySelector('[data-do=big]').onclick = () => push(440);
  put();
  return () => cancelAnimationFrame(frame);
};

// ---------- energy ----------
// Breaking a bond takes energy in; making it gives the same energy out.
ART.bond = el => {
  const kJ = Rules.BOND_ENERGY['H-H1'];
  el.innerHTML = svg(360, 170, `<g data-marks></g><line data-bond y1="80" y2="80" stroke="${INK}" stroke-width="6"/><g data-a>${atom(0, 0, 'H', 26)}</g><g data-b>${atom(0, 0, 'H', 26)}</g>` +
    `<text data-label x="180" y="160" ${FONT} font-size="15" font-weight="900" fill="${INK}" text-anchor="middle"></text>`, 'A hydrogen molecule') +
    `<p class="controls-row"><button class="main" data-do="go">Break it</button></p><p class="caption">The numbers are for a mole of H–H bonds, about 2 grams of hydrogen.</p>`;
  const A = el.querySelector('[data-a]'), Bm = el.querySelector('[data-b]'), line = el.querySelector('[data-bond]'), marks = el.querySelector('[data-marks]'), label = el.querySelector('[data-label]');
  const at = gap => { A.setAttribute('transform', `translate(${180 - gap} 80)`); Bm.setAttribute('transform', `translate(${180 + gap} 80)`); line.setAttribute('x1', 180 - gap); line.setAttribute('x2', 180 + gap); };
  const arrows = into => [-1, 1].flatMap(side => [-24, 0, 24].map(dy => { const x1 = 180 + side * (into ? 60 : 24), x2 = 180 + side * (into ? 24 : 60), y = 80 + dy;
    return `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${into ? PINK : '#f08c00'}" stroke-width="4" stroke-linecap="round" marker-end="url(#tip${into ? 'in' : 'out'})"/>`; })).join('');
  const defs = `<defs>${['in', 'out'].map(k => `<marker id="tip${k}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${k === 'in' ? PINK : '#f08c00'}"/></marker>`).join('')}</defs>`;
  let broken = false, stop = () => {};
  el.querySelector('[data-do=go]').onclick = ev => {
    stop(); broken = !broken; ev.target.textContent = broken ? 'Join them' : 'Break it';
    marks.innerHTML = defs + arrows(broken);
    label.textContent = broken ? `Breaking it takes ${kJ} kJ in` : `Joining gives ${kJ} kJ out`;
    label.setAttribute('fill', broken ? PINK : '#c46a00');
    line.setAttribute('opacity', broken ? 0 : 1);
    stop = tween(broken ? 900 : 350, t => at(broken ? 30 + t * 110 : 140 - t * 110));
  };
  at(30);
  return () => stop();
};
// The energy balance of burning methane, a step at a time, with the game's own bond energies.
ART.balance = el => {
  const from = { CH4: 1, O2: 2 }, to = { CO2: 1, H2O: 2 }, tin = Rules.sideEnergy(from), tout = Rules.sideEnergy(to), k = 300 / tout;
  el.innerHTML = svg(360, 196, `<g data-pic></g>`, 'Energy in and out when methane burns') + `<p class="controls-row"><button class="main" data-do="next"></button></p>`;
  const pic = el.querySelector('[data-pic]'), btn = el.querySelector('[data-do=next]');
  const labels = ['Break the old bonds', 'Make the new bonds', 'Start again'];
  let stage = 0, stop = () => {};
  const bar = (y, w, fill, title, sum) => `<rect x="30" y="${y}" width="${w}" height="30" rx="6" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    text(30, y - 8, title, 14, 900, INK, 'start') + text(30, y + 48, sum, 13, 700, SOFT, 'start');
  const draw = t => {
    let out = '';
    if (stage >= 1) out += bar(26, tin * k * (stage === 1 ? t : 1), PINK, `Breaking: ${tin} kJ in`, '4 C–H and 2 O=O bonds');
    if (stage >= 2) out += bar(110, tout * k * t, '#f5a524', `Making: ${tout} kJ out`, '2 C=O and 4 O–H bonds') +
      (t === 1 ? `<line x1="${30 + tin * k}" y1="20" x2="${30 + tin * k}" y2="146" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>` +
        `<rect x="${30 + tin * k}" y="110" width="${(tout - tin) * k}" height="30" fill="${PROTON}" stroke="${INK}" stroke-width="2.5"/>` + text(180, 186, `The extra ${tout - tin} kJ is the heat of the flame`, 14, 900, PROTON) : '');
    if (stage === 0) out = text(180, 100, formula('CH4 + 2 O2 → CO2 + 2 H2O'), 20, 900) + text(180, 130, 'Methane burning, for a mole (16 grams)', 13, 700, SOFT);
    pic.innerHTML = out;
  };
  btn.onclick = () => { stop(); stage = (stage + 1) % 3; btn.textContent = labels[stage]; stop = stage ? tween(900, draw) : (draw(1), () => {}); };
  btn.textContent = labels[0]; draw(1);
  return () => stop();
};

// ---------- molecules, drawn from their layouts in molecules.js ----------
// A molecule { atoms: [[el, x, y]], bonds: [[a, b, n]] } centred on (cx, cy), k pixels per layout unit.
// Bonds are lines, one per shared pair. ring: an atom index to circle in pink.
function mol(m, cx, cy, k, { ring = -1, pairs = false } = {}) {
  const at = m.atoms.map(([el, x, y]) => [el, cx + x * k, cy + y * k]);
  const size = el => (el === 'H' ? .3 : el === 'Cl' || el === 'S' ? .44 : .4) * k;
  let out = '';
  for (const [a, b, n] of m.bonds) {
    const [, x1, y1] = at[a], [, x2, y2] = at[b], d = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / d, ny = (x2 - x1) / d;
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * k * .16;
      out += `<line x1="${x1 + nx * o}" y1="${y1 + ny * o}" x2="${x2 + nx * o}" y2="${y2 + ny * o}" stroke="${INK}" stroke-width="${Math.max(2, k * .08)}"/>`;
      if (pairs) { const mx = (x1 + x2) / 2 + nx * o, my = (y1 + y2) / 2 + ny * o; out += [-1, 1].map(q => ball(mx + (x2 - x1) / d * q * 5, my + (y2 - y1) / d * q * 5, 3.6, ELECTRON, INK, 1)).join(''); }
    }
  }
  at.forEach(([el, x, y], i) => { if (i === ring) out += `<circle cx="${x}" cy="${y}" r="${size(el) + 7}" fill="none" stroke="${PINK}" stroke-width="4"/>`; out += atom(x, y, el, size(el)); });
  return out;
}
const MOL = key => globalThis.MOLECULES[key];
// Buttons that pick one of several options: returns the HTML; wire them with pick(el, draw).
const choices = (list, on) => `<p class="controls-row">${list.map(([k, label]) => `<button data-pick="${k}" class="${k === on ? 'main' : ''}">${label}</button>`).join('')}</p>`;
const pick = (el, draw) => el.querySelectorAll('[data-pick]').forEach(b => { b.onclick = () => draw(b.dataset.pick); });

// A formula is a recipe: tap one and see what it counts.
ART.formula = el => {
  const keys = ['H2O', 'CO2', 'CH4', 'NH3'];
  const draw = key => {
    const m = MOL(key), count = {};
    for (const [e] of m.atoms) count[e] = (count[e] || 0) + 1;
    const rows = Object.entries(count).map(([e, n], i) => { const y = 46 + i * 44, name = E.find(([s]) => s === e)[1].toLowerCase();
      return atom(214, y, e, 15) + text(238, y + 6, `${n} ${name}`, 17, 900, INK, 'start'); }).join('');
    el.innerHTML = svg(360, 200, text(100, 62, formula(m.formula), 44, 900) + mol(m, 100, 138, 30) + rows, `${m.name}, ${m.formula}`) +
      choices(keys.map(k => [k, MOL(k).formula.replace(/(\d+)/g, '<sub>$1</sub>')]), key) +
      `<p class="caption"><b>${m.name}</b>: ${Object.entries(count).map(([e, n]) => `${n} ${e}`).join(' and ')}. A small number counts the atom before it; no number means one.</p>`;
    pick(el, draw);
  };
  draw('H2O');
};

// Sharing more than one pair: two oxygens share one pair, then two.
ART.pairs = el => {
  const steps = [
    ['Share a pair', 'Two oxygen atoms, each with 2 hands: 2 empty seats in the outer shell.'],
    ['Share a second pair', 'One shared pair: a single bond. Each oxygen still has 1 hand free.'],
    ['Start again', 'Two shared pairs: a double bond, O=O. Both outer shells are full.'],
  ];
  let stage = 0;
  const draw = () => {
    const gap = [130, 92, 92][stage], xa = 180 - gap / 2 - 30, xb = 180 + gap / 2 + 30, y = 92;
    const hand = (x, y, dir, a) => { const hx = x + dir * Math.cos(a) * 44, hy = y + Math.sin(a) * 44;
      return `<line x1="${x + dir * Math.cos(a) * 28}" y1="${y + Math.sin(a) * 28}" x2="${hx}" y2="${hy}" stroke="${PINK}" stroke-width="4" stroke-linecap="round"/>` + `<circle cx="${hx}" cy="${hy}" r="7" fill="#fff" stroke="${PINK}" stroke-width="3" stroke-dasharray="3 2"/>`; };
    let out = '';
    const shared = stage;                          // pairs shared so far
    for (let i = 0; i < shared; i++) {
      const o = (i - (shared - 1) / 2) * 16;
      out += `<line x1="${xa}" y1="${y + o}" x2="${xb}" y2="${y + o}" stroke="${INK}" stroke-width="4"/>` + [-6, 6].map(q => ball(180 + q, y + o, 4.5, ELECTRON, INK, 1.2)).join('');
    }
    const free = [[-.55, .55], [.6], []][stage];
    for (const a of free) out += hand(xa, y, 1, a) + hand(xb, y, -1, a);
    out += atom(xa, y, 'O', 30) + atom(xb, y, 'O', 30);
    out += text(180, 178, stage === 2 ? 'O=O: both full' : `${free.length} free hand${free.length > 1 ? 's' : ''} each`, 16, 900, stage === 2 ? '#1f8a4c' : PINK);
    el.innerHTML = svg(360, 196, out, steps[stage][1]) + `<p class="controls-row"><button class="main" data-do="next">${steps[stage][0]}</button></p><p class="caption">${steps[stage][1]} Each blue pair is two shared electrons.</p>`;
    el.querySelector('[data-do=next]').onclick = () => { stage = (stage + 1) % 3; draw(); };
  };
  draw();
};

// Stronger with every pair: single, double and triple bond energies from the game's own table.
ART.strength = el => {
  const draw = e => {
    const rows = [1, 2, 3].map(n => [n, Rules.BOND_ENERGY[`${e}-${e}${n}`]]), top = Math.max(...rows.map(([, v]) => v));
    const out = rows.map(([n, v], i) => {
      const y = 40 + i * 52, lines = Array.from({ length: n }, (_, q) => { const o = (q - (n - 1) / 2) * 7; return `<line x1="40" y1="${y + o}" x2="86" y2="${y + o}" stroke="${INK}" stroke-width="3.5"/>`; }).join('');
      return lines + atom(36, y, e, 15) + atom(90, y, e, 15) + `<rect x="122" y="${y - 13}" width="${v / top * 170}" height="26" rx="6" fill="${[ELECTRON, '#f5a524', PINK][i]}" stroke="${INK}" stroke-width="2.5"/>` +
        text(128 + v / top * 170, y + 6, `${v} kJ`, 15, 900, INK, 'start');
    }).join('');
    el.innerHTML = svg(360, 176, out + text(180, 172, 'energy to break a mole of these bonds', 13, 700, SOFT), `Single, double and triple bonds between ${e} atoms`) + choices([['N', 'Nitrogen'], ['C', 'Carbon']], e);
    pick(el, draw);
  };
  draw('N');
};

// One formula, two molecules: ethanol and dimethyl ether, with a thermometer.
ART.isomers = el => {
  const info = {
    C2H6O: ['Ethanol', 78, 'a liquid'],
    CH3OCH3: ['Dimethyl ether', -24, 'a gas'],
  };
  const draw = key => {
    const [name, boils, state] = info[key], o = MOL(key).atoms.findIndex(([e]) => e === 'O'), y = t => 170 - (t + 40) / 140 * 150;
    const thermo = `<rect x="282" y="16" width="16" height="160" rx="8" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` +
      `<line x1="270" y1="${y(20)}" x2="310" y2="${y(20)}" stroke="${SOFT}" stroke-width="2" stroke-dasharray="4 3"/>` + text(314, y(20) + 4, 'room', 12.5, 700, SOFT, 'start') +
      `<rect x="286" y="${y(boils)}" width="8" height="${172 - y(boils)}" rx="4" fill="${PROTON}"/>` + text(276, y(boils) + 5, `boils at ${String(boils).replace('-', '−')} °C`, 13, 900, PROTON, 'end');
    el.innerHTML = svg(360, 190, mol(MOL(key), 116, 90, 40, { ring: o }) + thermo, `${name}, with its boiling point`) +
      choices(Object.entries(info).map(([k, [n]]) => [k, n]), key) +
      `<p class="caption"><b>${name}, C<sub>2</sub>H<sub>6</sub>O</b>: boils at ${String(boils).replace('-', '−')} °C, so at room temperature it is ${state}.</p>`;
    pick(el, draw);
  };
  draw('C2H6O');
};

// Bonds between carbons: each extra bond uses up two hands that held hydrogen.
ART.ccbonds = el => {
  const info = { C2H6: ['Single', 'Ethane', 'a single bond and 6 hydrogens'], C2H4: ['Double', 'Ethylene', 'a double bond and 4 hydrogens'], C2H2: ['Triple', 'Acetylene', 'a triple bond and only 2 hydrogens'] };
  const draw = key => {
    const [, name, what] = info[key];
    el.innerHTML = svg(360, 170, mol(MOL(key), 180, 85, 56), `${name}: ${what}`) + choices(Object.entries(info).map(([k, [b]]) => [k, b]), key) +
      `<p class="caption"><b>${name}, ${MOL(key).formula.replace(/(\d+)/g, '<sub>$1</sub>')}</b>: ${what}. Each carbon still uses all 4 hands.</p>`;
    pick(el, draw);
  };
  draw('C2H6');
};

// The atoms of life, and Wöhler's urea: made by a body and made in a lab, the same molecule.
ART.life = el => {
  const four = ['C', 'H', 'O', 'N'].map((e, i) => { const x = 60 + i * 80; return atom(x, 34, e, 19) + text(x, 72, E.find(([s]) => s === e)[1], 13, 900); }).join('');
  el.innerHTML = svg(360, 210, four + mol(MOL('CH4N2O'), 88, 140, 30) + mol(MOL('CH4N2O'), 272, 140, 30) + text(180, 150, '=', 34, 900) +
    text(88, 204, 'urea made by a body', 13, 700, SOFT) + text(272, 204, 'urea made in a lab, 1828', 13, 700, SOFT), 'Carbon, hydrogen, oxygen and nitrogen, and two identical urea molecules');
};

// Balancing an equation: change the big numbers until both sides have the same atoms.
ART.balancer = el => {
  const n = { N2: 1, H2: 1, NH3: 1 };
  const draw = () => {
    const left = { N: 2 * n.N2, H: 2 * n.H2 }, right = { N: n.NH3, H: 3 * n.NH3 }, ok = left.N === right.N && left.H === right.H;
    const big = k => `<tspan fill="${PINK}">${n[k]}</tspan>`;
    const eq = text(180, 44, `${big('N2')} ${formula('N2')} + ${big('H2')} ${formula('H2')} → ${big('NH3')} ${formula('NH3')}`, 26, 900);
    const tally = (x, side, title) => text(x, 88, title, 13, 700, SOFT) + ['N', 'H'].map((e, i) => {
      const same = left[e] === right[e];
      return text(x, 116 + i * 28, `${side[e]} ${e}`, 20, 900, same ? '#1f8a4c' : PROTON);
    }).join('');
    el.innerHTML = svg(360, 180, eq + tally(95, left, 'left side') + tally(265, right, 'right side') + text(180, 130, ok ? '=' : '≠', 30, 900, ok ? '#1f8a4c' : PROTON) +
      text(180, 174, ok ? 'Balanced: the same atoms on both sides.' : 'Not balanced yet.', 15, 900, ok ? '#1f8a4c' : INK), 'An equation to balance') +
      `<p class="controls-row stepper">${Object.keys(n).map(k => `<span><button data-k="${k}" data-d="-1" aria-label="One fewer ${k}" ${n[k] < 2 ? 'disabled' : ''}>−</button><b>${k.replace(/(\d+)/g, '<sub>$1</sub>')}</b><button data-k="${k}" data-d="1" aria-label="One more ${k}" ${n[k] > 5 ? 'disabled' : ''}>+</button></span>`).join('')}</p>`;
    el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { n[b.dataset.k] += +b.dataset.d; draw(); }; });
  };
  draw();
};

// Same column, same hands: oxygen and sulfur, and the look-alike molecules they make.
ART.siblings = el => {
  const side = (x, z, key, what) => shellAtom(x, 66, z, { ring: 22, gap: 17, hands: true, core: 12 }) +
    text(x, 142, `${E[z - 1][1]}: ${shellsOf(z).join(', ')}`, 14, 900) + mol(MOL(key), x, 180, 24) + text(x, 222, what, 13, 700, SOFT);
  el.innerHTML = svg(360, 232, side(95, 8, 'H2O', 'water: a liquid') + side(265, 16, 'H2S', 'hydrogen sulfide: a smelly gas'), 'Oxygen and sulfur, each with 6 outer electrons and 2 hands');
};

// Swapping a hand: chlorine takes hydrogen's place in methane, one at a time.
ART.replace = el => {
  const names = [['Methane', 'CH4'], ['Chloromethane', 'CH3Cl'], ['Dichloromethane', 'CH2Cl2'], ['Chloroform', 'CHCl3'], ['Tetrachloromethane', 'CCl4']];
  el.innerHTML = `<div data-pic></div><p class="controls-row"><span>0 Cl</span><input type="range" min="0" max="4" value="0" aria-label="Chlorines in place of hydrogens"><span>4 Cl</span></p><p class="caption" data-caption></p>`;
  const pic = el.querySelector('[data-pic]'), slider = el.querySelector('input'), caption = el.querySelector('[data-caption]'), order = [1, 4, 2, 3];
  const draw = () => {
    const k = +slider.value, m = { atoms: MOL('CH4').atoms.map(a => [...a]), bonds: MOL('CH4').bonds };
    for (const i of order.slice(0, k)) m.atoms[i][0] = 'Cl';
    const [name, f] = names[k];
    pic.innerHTML = svg(360, 170, mol(m, 180, 85, 64), `${name}, ${f}`);
    caption.innerHTML = `<b>${name}, ${f.replace(/(\d+)/g, '<sub>$1</sub>')}</b>: ${4 - k} hydrogen${4 - k === 1 ? '' : 's'} and ${k} chlorine${k === 1 ? '' : 's'}. Carbon still has 4 partners.`;
  };
  slider.oninput = draw; draw();
};

// The table gives the hands: tap a column.
ART.predict = el => {
  const say = (sym, x) => {
    if (sym === 'H') return '<b>Hydrogen</b>: 1 outer electron, and its only shell holds 2. So it needs 1 more: <b>1 hand</b>.';
    if (x === 0) return '<b>Lithium and sodium</b> are metals. They give their outer electron away instead of sharing it. That is for a later chapter.';
    if (x < 3) return '<b>These columns</b> do not follow the simple rule. Leave them for later.';
    if (x === 7) return '<b>Noble gases</b>: the outer shell is already full, so <b>0 hands</b>.';
    const outer = x + 1, hands = 8 - outer;
    return `<b>Column of ${GRID[1][x]} and ${GRID[2][x]}</b>: ${outer} outer electrons, so 8 − ${outer} = <b>${hands} hand${hands > 1 ? 's' : ''}</b>.`;
  };
  let z = 6;
  const draw = () => {
    const sym = E[z - 1][0], x = GRID.map(r => r.indexOf(sym)).find(i => i >= 0);
    el.innerHTML = table({ colour: 'plain', outline: [x], pick: z }) + `<p class="caption">${say(sym, x)}</p>`;
    el.querySelector('svg').onclick = ev => { const g = ev.target.closest('[data-z]'); if (g) { z = +g.dataset.z; draw(); } };
  };
  draw();
};

// A small picture for a lesson's card in the chapter list.
function icon(name) {
  if (name === 'atoms') return svg(160, 80, atom(45, 40, 'C', 24) + atom(85, 40, 'O', 24) + atom(122, 40, 'H', 18), 'Atoms');
  if (name === 'table') return table({ colour: 'family' });
  if (globalThis.MOLECULES[name]) {
    const m = MOL(name), xs = m.atoms.map(([, x]) => x), ys = m.atoms.map(([, , y]) => y), k = 34;
    const w = (Math.max(...xs) - Math.min(...xs) + 1.2) * k, h = (Math.max(...ys) - Math.min(...ys) + 1.2) * k;
    return svg(Math.max(w, 2 * h), h, mol(m, Math.max(w, 2 * h) / 2 - (Math.max(...xs) + Math.min(...xs)) / 2 * k, h / 2 - (Math.max(...ys) + Math.min(...ys)) / 2 * k, k), m.name);
  }
  if (name === 'chain') return svg(200, 120, chain(3, 100, 60, 150), 'A chain of carbon atoms');
  if (name === 'hill') return svg(160, 90, `<path d="M8 62 L40 62 C62 62 66 24 80 24 C96 24 100 80 124 80 L152 80" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` + ball(80, 13, 8, PINK, INK, 2.5), 'An energy hill');
  if (name === 'bond') return svg(160, 90, `<line x1="58" y1="45" x2="102" y2="45" stroke="${INK}" stroke-width="6"/>` + atom(52, 45, 'H', 22) + atom(108, 45, 'H', 22) +
    [[80, 10, 80, 20], [80, 70, 80, 80], [132, 20, 140, 12], [28, 70, 20, 78]].map(([a, b, c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="#f08c00" stroke-width="4" stroke-linecap="round"/>`).join(''), 'A bond');
  return svg(120, 120, shellAtom(60, 60, +name, { ring: 24, gap: 17, core: 12 }), 'An atom');
}

globalThis.LessonArt = {
  show(name, el) { el.innerHTML = ''; return (ART[name] || (() => {}))(el) || (() => {}); },
  icon, table,
  has: name => name in ART,     // for the tests: is there a picture with this name?
};
}
