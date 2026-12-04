// Hand drawn illustrations of the lookout radio site, as inline SVG. They
// paint with classes (la-*) whose colors come from CSS variables, so one
// drawing follows the light and the dark theme. See scripts/site/DESIGN.md.

const r1 = (n) => Math.round(n * 10) / 10;

/** A seeded random generator, so the build is stable. */
function rng(seed) {
  let s = seed >>> 0;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}

/** A pine as three stacked triangles, base centered on x, y. */
function pine(x, y, h, cls) {
  const w = h * 0.42;
  const tiers = [0, 0.3, 0.55].map((t, i) => {
    const top = y - h + h * t;
    const bw = w * (1 - i * 0.22);
    const bot = top + h * 0.5;
    return `M${r1(x)} ${r1(top)}L${r1(x + bw)} ${r1(bot)}H${r1(x - bw)}Z`;
  });
  return `<path class="${cls}" d="${tiers.join('')}M${r1(x - h * 0.04)} ${r1(y - h * 0.08)}h${r1(h * 0.08)}v${r1(h * 0.1)}h${r1(-h * 0.08)}Z"/>`;
}

/** A row of pines along a curve y(x). */
function pines(from, to, step, yOf, hMin, hMax, cls, seed) {
  const r = rng(seed);
  let out = '';
  for (let x = from; x <= to; x += step * (0.6 + r() * 0.8)) out += pine(x, yOf(x), hMin + r() * (hMax - hMin), cls);
  return out;
}

/** The fire lookout tower: legs, braces, catwalk, cab, roof and mast. */
function tower({ x = 320, base = 520, top = 250, legW = 140, cabW = 116, wolf = true } = {}) {
  const lx0 = x - legW / 2;
  const rx0 = x + legW / 2;
  const lean = legW * 0.25;
  const legX = (side, y) => (side < 0 ? lx0 + ((base - y) / (base - top)) * lean : rx0 - ((base - y) / (base - top)) * lean);
  const levels = [base, base - (base - top) * 0.28, base - (base - top) * 0.54, base - (base - top) * 0.78, top];
  let braces = '';
  for (let i = 0; i < levels.length - 1; i++) {
    const [ya, yb] = [levels[i], levels[i + 1]];
    braces += `M${r1(legX(-1, ya))} ${r1(ya)}L${r1(legX(1, yb))} ${r1(yb)}M${r1(legX(1, ya))} ${r1(ya)}L${r1(legX(-1, yb))} ${r1(yb)}M${r1(legX(-1, yb))} ${r1(yb)}H${r1(legX(1, yb))}`;
  }
  const cx = x - cabW / 2;
  const cabTop = top - 70;
  const rails = Array.from({ length: Math.floor((cabW + 36) / 12) + 1 }, (_, i) => `M${r1(cx - 18 + i * 12)} ${top - 14}v14`).join('');
  const pane = (cabW - 24) / 3;
  const wins = [0, 1, 2].map((i) => `<rect class="la-win" x="${r1(cx + 8 + i * (pane + 4))}" y="${cabTop + 12}" width="${r1(pane)}" height="40" rx="2"/>`).join('');
  const wolfArt = wolf
    ? `<g class="la-wolf" transform="translate(${r1(x - 18)} ${cabTop + 16})"><path d="M6 36 L8 18 L3 4 L13 11 L20 9 L27 1 L28 14 L37 20 L43 26 L35 29 L28 30 L24 36 Z"/><path class="la-headset" d="M7 17 Q17 3 30 12" fill="none"/><path class="la-headset" d="M8 19 L4 27 Q10 33 22 31" fill="none"/></g>`
    : '';
  return `<g class="la-tower">
<path class="la-legs" d="M${lx0} ${base}L${r1(legX(-1, top))} ${top}M${rx0} ${base}L${r1(legX(1, top))} ${top}${braces}"/>
<rect class="la-deck" x="${cx - 20}" y="${top - 2}" width="${cabW + 40}" height="7" rx="1"/>
<path class="la-rail" d="M${cx - 20} ${top - 14}H${cx + cabW + 20}${rails}"/>
<rect class="la-cab" x="${cx}" y="${cabTop}" width="${cabW}" height="${top - cabTop - 2}" rx="3"/>
${wins}${wolfArt}
<path class="la-roof" d="M${cx - 14} ${cabTop + 2}L${x} ${cabTop - 34}L${cx + cabW + 14} ${cabTop + 2}Z"/>
<path class="la-mast" d="M${x} ${cabTop - 34}V${cabTop - 112}M${x - 26} ${cabTop - 92}H${x + 26}M${x - 20} ${cabTop - 78}H${x + 20}M${x - 14} ${cabTop - 64}H${x + 14}M${x - 30} ${cabTop - 106}H${x + 30}"/>
<circle class="la-tip" cx="${x}" cy="${cabTop - 114}" r="4"/>
</g>`;
}

/** Radio rings that pulse out of the mast. */
function rings(x, y, n = 3, max = 150) {
  return Array.from({ length: n }, (_, i) => `<circle class="la-ring" cx="${x}" cy="${y}" r="${max}" style="--d:${r1((i * 3.6) / n)}s"/>`).join('');
}

function stars(w, h, n, seed) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) out += `<circle class="la-star" cx="${Math.round(r() * w)}" cy="${Math.round(r() * h)}" r="${r1(0.7 + r() * 1.5)}"/>`;
  return out;
}

/** The hero: the lookout tower on its ridge, sky, sun or moon, pines. */
export function lookoutScene(label) {
  const ridge3 = (x) => 520 - 26 * Math.exp(-(((x - 320) / 150) ** 2)) + 6 * Math.sin(x / 40);
  const ridge2 = (x) => 452 + 18 * Math.sin(x / 70 + 1) + 10 * Math.sin(x / 23);
  return `<svg class="lk-scene" viewBox="0 0 640 600" role="img" aria-label="${label}">
<defs>
<linearGradient id="la-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="la-s1"/><stop offset=".62" class="la-s2"/><stop offset="1" class="la-s3"/></linearGradient>
<radialGradient id="la-halo"><stop offset="0" class="la-h1"/><stop offset="1" class="la-h2"/></radialGradient>
<clipPath id="la-clip"><rect width="640" height="600" rx="10"/></clipPath>
</defs>
<g clip-path="url(#la-clip)">
<rect class="la-sky" width="640" height="600"/>
<g class="la-stars">${stars(640, 330, 64, 7)}</g>
<circle class="la-halo" cx="486" cy="128" r="120" fill="url(#la-halo)"/>
<circle class="la-orb" cx="486" cy="128" r="48"/>
<circle class="la-crater" cx="470" cy="112" r="9"/><circle class="la-crater" cx="502" cy="146" r="6"/><circle class="la-crater" cx="500" cy="110" r="4"/>
<path class="la-cloud" d="M60 168c10-18 34-20 44-6 8-12 30-10 34 6 14 0 20 14 10 20H54c-12-4-8-20 6-20Z"/>
<path class="la-cloud" d="M520 262c8-12 26-14 34-4 6-8 22-6 24 4 10 0 14 10 6 14H514c-8-2-6-14 6-14Z"/>
<path class="la-r1" d="M0 392 C60 352 120 340 180 362 C240 330 300 318 370 346 C440 310 520 318 640 356 V600 H0Z"/>
${pines(-10, 650, 22, (x) => 372 + 14 * Math.sin(x / 55), 18, 30, 'la-p1', 3)}
<path class="la-r2" d="M0 ${r1(ridge2(0))} ${Array.from({ length: 33 }, (_, i) => `L${i * 20} ${r1(ridge2(i * 20))}`).join(' ')} V600 H0Z"/>
${pines(-10, 650, 26, (x) => ridge2(x) + 4, 30, 52, 'la-p2', 11)}
<g class="la-waves">${rings(320, 66, 3, 170)}</g>
${tower({})}
<path class="la-r3" d="M0 ${r1(ridge3(0))} ${Array.from({ length: 33 }, (_, i) => `L${i * 20} ${r1(ridge3(i * 20))}`).join(' ')} V600 H0Z"/>
${pines(-20, 200, 30, (x) => ridge3(x) + 8, 56, 96, 'la-p3', 19)}
${pines(450, 660, 30, (x) => ridge3(x) + 8, 56, 96, 'la-p3', 23)}
<path class="la-trail" d="M320 600 C300 580 350 560 330 540 C318 530 322 524 320 518"/>
<g class="la-fire"><path class="la-flame" d="M168 566c-10-10-4-22 4-30 0 8 6 10 8 4 6 8 8 18-2 26Z"/><path class="la-log" d="M150 572l40-8M154 564l36 10"/></g>
</g>
</svg>`;
}

/** The mesh: five towers on five hills, every one linked to every other. */
export function meshScene(label) {
  const pts = [
    [70, 236],
    [180, 150],
    [290, 214],
    [400, 132],
    [496, 222],
  ];
  let beams = '';
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) beams += `<path class="la-beam" d="M${pts[i][0]} ${pts[i][1] - 58}L${pts[j][0]} ${pts[j][1] - 58}" style="--d:${r1((i + j) * 0.35)}s"/>`;
  const hills = pts.map(([x, y], i) => `<path class="${i % 2 ? 'la-r2' : 'la-r1'}" d="M${x - 120} 340 C${x - 60} ${y + 10} ${x - 30} ${y} ${x} ${y} C${x + 30} ${y} ${x + 60} ${y + 10} ${x + 120} 340Z"/>`).join('');
  const towers = pts.map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.26) translate(-320 -520)">${tower({ wolf: false })}</g>`).join('');
  const tips = pts.map(([x, y]) => `<circle class="la-node" cx="${x}" cy="${y - 58}" r="5"/>`).join('');
  return `<svg class="lk-mesh" viewBox="0 0 560 340" role="img" aria-label="${label}">
<rect class="la-sky-flat" width="560" height="340" rx="10"/>
<g class="la-stars">${stars(560, 160, 30, 41)}</g>
${hills}${beams}${towers}${tips}
</svg>`;
}

/** The closing ridge: a wide night (or dusk) skyline with the tower. */
export function ridgeScene() {
  const y3 = (x) => 210 - 20 * Math.exp(-(((x - 600) / 130) ** 2)) + 5 * Math.sin(x / 37);
  return `<svg class="lk-ridge" viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
<g class="la-stars">${stars(1200, 120, 50, 77)}</g>
<path class="la-r1" d="M0 170 C150 130 300 140 450 156 C600 120 760 130 900 150 C1020 128 1120 136 1200 146 V260 H0Z"/>
${pines(0, 1200, 34, (x) => 160 + 8 * Math.sin(x / 60), 16, 30, 'la-p1', 5)}
<g class="la-waves">${rings(600, 46, 3, 120)}</g>
<g transform="translate(600 212) scale(.33) translate(-320 -520)">${tower({})}</g>
<path class="la-r3" d="M0 ${r1(y3(0))} ${Array.from({ length: 61 }, (_, i) => `L${i * 20} ${r1(y3(i * 20))}`).join(' ')} V260 H0Z"/>
${pines(0, 480, 40, (x) => y3(x) + 6, 40, 70, 'la-p3', 9)}
${pines(720, 1200, 40, (x) => y3(x) + 6, 40, 70, 'la-p3', 13)}
</svg>`;
}

/** A VU meter: a scale, a red zone and a needle that CSS moves. */
export function vuMeter() {
  const ticks = Array.from({ length: 11 }, (_, i) => {
    const a = (-50 + i * 10) * (Math.PI / 180);
    const [x1, y1] = [60 + Math.sin(a) * 44, 64 - Math.cos(a) * 44];
    const [x2, y2] = [60 + Math.sin(a) * (i % 5 ? 38 : 34), 64 - Math.cos(a) * (i % 5 ? 38 : 34)];
    return `M${r1(x1)} ${r1(y1)}L${r1(x2)} ${r1(y2)}`;
  }).join('');
  return `<svg class="lk-vu" viewBox="0 0 120 74" aria-hidden="true" focusable="false"><rect class="la-vu-face" x="2" y="2" width="116" height="70" rx="6"/><path class="la-vu-arc" d="M26.3 35.7A44 44 0 0 1 93.7 35.7"/><path class="la-vu-red" d="M88 30A44 44 0 0 1 97.7 41.4"/><path class="la-vu-ticks" d="${ticks}"/><g class="lk-needle"><path class="la-vu-needle" d="M60 64L60 18"/></g><circle class="la-vu-hub" cx="60" cy="64" r="5"/></svg>`;
}

/** A radio dial with no station, for the 404 page. */
export function noSignal(label) {
  const r = rng(404);
  let noise = '';
  for (let i = 0; i < 70; i++) noise += `<rect class="la-noise" x="${Math.round(60 + r() * 400)}" y="${Math.round(70 + r() * 90)}" width="${Math.round(4 + r() * 26)}" height="2"/>`;
  const ticks = Array.from({ length: 41 }, (_, i) => `M${70 + i * 9.5} 196v${i % 5 ? 8 : 16}`).join('');
  const grille = Array.from({ length: 6 }, (_, row) => Array.from({ length: 9 }, (_, c) => `<circle class="la-grille" cx="${118 + c * 34}" cy="${266 + row * 20}" r="6"/>`).join('')).join('');
  return `<svg class="lk-nosignal" viewBox="0 0 520 400" role="img" aria-label="${label}">
<rect class="la-cabinet" x="20" y="20" width="480" height="360" rx="28"/>
<rect class="la-glass" x="50" y="50" width="420" height="180" rx="12"/>
${noise}
<path class="la-dial-ticks" d="${ticks}"/>
<path class="la-dial-needle" d="M104 60V222"/>
${grille}
<circle class="la-knob" cx="70" cy="330" r="22"/><circle class="la-knob" cx="450" cy="330" r="22"/>
<path class="la-knob-mark" d="M70 330l10-14M450 330l-12-12"/>
</svg>`;
}

/** Fixed colors for the drawings where the site's CSS is not loaded: the README banner and the social cards. */
const SCENE_PAL = {
  light: { s1: '#a9d6d9', s2: '#f4dfac', s3: '#f5ecd3', orb: '#f0a13c', halo: 'rgba(240,161,60,.55)', star: 0, crater: 0, cloud: 'rgba(255,250,236,.95)', r1: '#b9c9a2', r2: '#6f9a76', r3: '#1f5c45', p1: '#93b087', p2: '#3e7656', p3: '#123f2e', timber: '#3a2618', cab: '#a33a24', roof: '#14201b', win: '#f8dc8e', ring: '#a33a24', trail: '#caa767', flame: '#e08a2c', accent: '#a33a24' },
  dark: { s1: '#04090a', s2: '#0b1d1b', s3: '#15302a', orb: '#f6e7bd', halo: 'rgba(246,231,189,.3)', star: 0.9, crater: 0.32, cloud: 'rgba(246,231,189,.06)', r1: '#132a23', r2: '#0d2019', r3: '#07120e', p1: '#183429', p2: '#0e251c', p3: '#040b08', timber: '#34463d', cab: '#4a2218', roof: '#1b2a23', win: '#ffcf6e', ring: '#4dffa0', trail: '#1d332a', flame: '#ff8a5b', accent: '#ff8a5b' },
};

export function sceneStyle(theme = 'light') {
  const c = SCENE_PAL[theme];
  return `.la-s1{stop-color:${c.s1}}.la-s2{stop-color:${c.s2}}.la-s3{stop-color:${c.s3}}.la-h1{stop-color:${c.halo}}.la-h2{stop-color:${c.halo};stop-opacity:0}.la-sky{fill:url(#la-sky)}.la-star{fill:${c.orb};opacity:${c.star}}.la-orb{fill:${c.orb}}.la-crater{fill:#b8a77a;opacity:${c.crater}}.la-cloud{fill:${c.cloud}}.la-r1{fill:${c.r1}}.la-r2{fill:${c.r2}}.la-r3{fill:${c.r3}}.la-p1{fill:${c.p1}}.la-p2{fill:${c.p2}}.la-p3{fill:${c.p3}}.la-legs{fill:none;stroke:${c.timber};stroke-width:4;stroke-linecap:round}.la-deck{fill:${c.timber}}.la-rail{fill:none;stroke:${c.timber};stroke-width:2.5}.la-cab{fill:${c.cab};stroke:${c.timber};stroke-width:3}.la-roof,.la-wolf{fill:${c.roof}}.la-win{fill:${c.win}}.la-headset{fill:none;stroke:${c.accent};stroke-width:2.4;stroke-linecap:round}.la-mast{fill:none;stroke:${c.timber};stroke-width:3;stroke-linecap:round}.la-tip{fill:${c.ring}}.la-ring,.la-waves{fill:none;stroke:${c.ring};stroke-width:2;opacity:.45}.la-trail{fill:none;stroke:${c.trail};stroke-width:6;stroke-linecap:round;stroke-dasharray:2 10}.la-flame{fill:${c.flame}}.la-log{stroke:${c.timber};stroke-width:5;stroke-linecap:round}`;
}
