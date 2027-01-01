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
  el.innerHTML = svg(360, 192, tiles + text(348, 102, '…and about 70 more', 13, 700, SOFT, 'end') + text(12, 128, 'Your body, by weight', 13, 700, SOFT, 'start') + bar + text(348, 184, 'H 10%, N 3%, everything else 4%', 12, 700, SOFT, 'end'), 'Element tiles, and the elements in the human body');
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
    ball(232, 48 + i * 48, 9, c, INK, 2) + text(250, 46 + i * 48, n, 15, 900, INK, 'start') + text(250, 63 + i * 48, t, 12, 500, SOFT, 'start')).join('');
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
    let seats = `<path d="M142 200 A38 38 0 0 1 218 200 Z" fill="#ffe3a1" stroke="${INK}" stroke-width="3"/>` + text(180, 194, 'nucleus', 12, 700, SOFT);
    const from = Math.PI + .3, span = Math.PI - .6;              // each row is an arc of seats around the nucleus
    [[2, 62], [8, 112], [8, 160]].forEach(([cap, R], row) => {
      const filled = shells[row] || 0, outer = row === shells.length - 1;
      for (let k = 0; k < cap; k++) {
        const a = from + (k + .5) * span / cap, x = 180 + Math.cos(a) * R, y = 200 + Math.sin(a) * R;
        seats += k < filled ? ball(x, y, 9, ELECTRON, INK, 2) : ball(x, y, 9, '#fff', outer ? PINK : '#b9b1c7', 2.5);
      }
      const end = from + span + .12;
      seats += text(180 + Math.cos(end) * R + 4, 200 + Math.sin(end) * R + 14, `shell ${row + 1}`, 11, 700, SOFT, 'start');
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
  el.innerHTML = svg(520, 190, [[1, 50], [6, 155], [7, 260], [8, 365], [9, 470]].map(([z, x]) => {
    const shells = shellsOf(z), empty = CAPACITY[shells.length - 1] - shells.at(-1);
    return shellAtom(x, 82, z, { ring: 24, gap: 20, hands: true }) + text(x, 158, E[z - 1][1], 14, 900) + text(x, 180, `${empty} hand${empty > 1 ? 's' : ''}`, 15, 900, PINK);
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

// A small picture for a lesson's card in the chapter list.
function icon(name) {
  if (name === 'atoms') return svg(160, 80, atom(45, 40, 'C', 24) + atom(85, 40, 'O', 24) + atom(122, 40, 'H', 18), 'Atoms');
  if (name === 'table') return table({ colour: 'family' });
  return svg(120, 120, shellAtom(60, 60, +name, { ring: 24, gap: 17, core: 12 }), 'An atom');
}

globalThis.LessonArt = {
  show(name, el) { el.innerHTML = ''; return (ART[name] || (() => {}))(el) || (() => {}); },
  icon, table,
  has: name => name in ART,     // for the tests: is there a picture with this name?
};
}
