// The month's tulips, drawn as SVG. Every day you show up adds something: leaves
// first, a bud on day 10, the first open flower on day 14. They only ever grow.
const BUD = 10, BLOOM = 14, BUTTERFLY = 20, FULL = 26;

// Petal and vein colours, January to December.
const FLOWERS = [
  ['#9b6cf0', '#ffe08a'], ['#ee3f78', '#ffd34d'], ['#ffd02e', '#e8892b'], ['#ff94c2', '#ffe08a'],
  ['#cf62dc', '#ffe08a'], ['#ffa47a', '#c9562b'], ['#ffb01f', '#a8581a'], ['#ff6448', '#ffd34d'],
  ['#8a3fb0', '#ffd34d'], ['#f27a1e', '#7a3a10'], ['#e64fa0', '#ffe08a'], ['#e5333a', '#ffd34d'],
];

// ── drawing helpers ──────────────────────────────────────────────────────────
// Everything grows from (0, 0) at the soil, with y going up as it gets smaller.
const f1 = (v) => v.toFixed(1);

// Point and direction on a cubic curve [x0, y0, x1, y1, x2, y2, x3, y3].
function at(c, t) {
  const u = 1 - t;
  const p = (k) => u * u * u * c[k] + 3 * u * u * t * c[k + 2] + 3 * u * t * t * c[k + 4] + t * t * t * c[k + 6];
  const d = (k) => u * u * (c[k + 2] - c[k]) + 2 * u * t * (c[k + 4] - c[k + 2]) + t * t * (c[k + 6] - c[k + 4]);
  return { x: p(0), y: p(1), a: Math.atan2(d(1), d(0)) };
}

// A stem that follows the curve up to `end` and thins out towards its tip.
function ribbon(c, w0, w1, end = 1, cls = 'p-stemfill') {
  const left = [], right = [];
  for (let i = 0; i <= 16; i++) {
    const q = at(c, (i / 16) * end), w = (w0 + (w1 - w0) * (i / 16)) / 2;
    const nx = -Math.sin(q.a) * w, ny = Math.cos(q.a) * w;
    left.push(`${f1(q.x + nx)} ${f1(q.y + ny)}`);
    right.unshift(`${f1(q.x - nx)} ${f1(q.y - ny)}`);
  }
  return `<path class="${cls}" d="M${left.join('L')}L${right.join('L')}Z"/>`;
}

const put = (x, y, inner, turn = 0, size = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(turn)}) scale(${size.toFixed(2)})">${inner}</g>`;
const moving = (cls, delay, inner) => `<g class="${cls}" style="animation-delay:-${f1(delay)}s">${inner}</g>`;

// ── the tulips ───────────────────────────────────────────────────────────────
const TULIPS = [   // tip x, tip y, bend: in the order they come up
  [4, -168, -14], [-40, -142, -4], [44, -146, 6], [-20, -186, -16], [26, -194, 14], [-70, -112, -6], [74, -116, 8], [-54, -176, -14], [58, -182, 14],
];
const BLADES = [[-34, -84], [36, -90], [-60, -58], [62, -62], [-14, -100], [18, -106], [-76, -30], [78, -34], [-46, -100]];
function tulips(n, [petal, mid]) {
  const blade = ([x, y], i) => {
    const g = Math.min(1, 0.45 + (n - i) * 0.14), X = x * g, Y = y * g, b = x * 0.1;
    return moving('p-bough', i * 0.6, `<path class="p-leaf ${i % 3 === 0 ? 'lo' : ''}" d="M${f1(b - 5)} 0C${f1(b - 9)} ${f1(Y * 0.55)} ${f1(X * 0.45 - 4)} ${f1(Y * 1.04)} ${f1(X)} ${f1(Y)}C${f1(X * 0.72 + 5)} ${f1(Y * 0.76)} ${f1(b + 9)} ${f1(Y * 0.4)} ${f1(b + 5)} 0Z"/>`);
  };
  const open = `<path d="M-13-8C-17-22-12-32-9-36C-4-31 4-31 9-36C12-32 17-22 13-8C9 3-9 3-13-8Z" fill="${petal}"/>
    <path d="M-13-8C-17-22-12-32-9-36C-2-28 0-12-2 1C-8 1-11-3-13-8Z" fill="#000" opacity=".1"/><path d="M13-8C17-22 12-32 9-36C2-28 0-12 2 1C8 1 11-3 13-8Z" fill="#fff" opacity=".16"/><path d="M0-34C-8-22-7-6 0 1C7-6 8-22 0-34Z" fill="${petal}"/><path d="M0-30C-3-20-3-8 0-3" stroke="${mid}" stroke-width="1.300" fill="none" opacity=".6"/>`;
  const shut = `<path d="M-6-2C-10-14-4-25 0-28C4-25 10-14 6-2C3 1-3 1-6-2Z" fill="${petal}"/><path class="p-leaf" d="M-6 0C-10-9-7-16-4-20C-2-12-1-5 0 1Z"/>`;
  const total = n < BUD ? 0 : Math.min(TULIPS.length, n < BLOOM ? n - 9 : 4 + Math.floor((n - 13) / 2));
  const opened = n < BLOOM ? 0 : n <= 23 ? Math.ceil((n - 13) / 2) : n - 18;
  const stems = TULIPS.slice(0, total).map(([x, y, bend], i) => {
    const g = i < opened ? 1 : 0.86, X = x * g, Y = y * g, c = [x * 0.14, 0, x * 0.1 - bend * 0.6, Y * 0.4, X - bend, Y * 0.72, X, Y];
    return moving('p-bough', i * 0.8, ribbon(c, 4.6, 3.2) + put(X, Y, i < opened ? open : shut, at(c, 1).a * 57.3 + 90, 0.92));
  });
  const blades = BLADES.slice(0, n).map(blade);
  return blades.slice(4).join('') + stems.reverse().join('') + blades.slice(0, 4).join('');
}

const cloud = (x, y, s, t) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="p-cloud" style="animation-duration:${t}s"><ellipse rx="26" ry="10"/><circle cx="-8" cy="-7" r="10"/><circle cx="8" cy="-9" r="13"/></g></g>`;
const star = ([x, y, r]) => `<circle class="p-star" cx="${x}" cy="${y}" r="${r}"/>`;

const SCENE_BACK = `
  <defs><linearGradient id="p-sky" x1="0" y1="0" x2="0" y2="1"><stop class="p-sky-a" offset="0"/><stop class="p-sky-b" offset="1"/></linearGradient></defs>
  <rect width="300" height="340" fill="url(#p-sky)"/>
  ${[[40, 90, 1.5], [90, 34, 1.2], [140, 70, 1], [180, 26, 1.6], [205, 110, 1.1], [275, 130, 1.4], [22, 150, 1]].map(star).join('')}
  <circle class="p-sun" cx="246" cy="54" r="24"/>
  ${cloud(66, 62, 1, 13)}${cloud(196, 100, 0.7, 17)}
  <path class="p-hill far" d="M0 250C60 210 120 226 170 240C220 252 260 222 300 230V340H0Z"/>
  <path class="p-hill" d="M0 284C80 262 200 262 300 286V340H0Z"/>`;

const BUTTERFLY_ART = `<g class="p-fly"><g class="p-wing"><path d="M0 0C-16-16-20 2-2 4Z"/><path d="M0 0C-12 14-6 16 0 5Z"/></g><g class="p-wing r"><path d="M0 0C16-16 20 2 2 4Z"/><path d="M0 0C12 14 6 16 0 5Z"/></g><path class="p-body" d="M0-5V7"/></g>`;

// n: days shown up in the month. month: 1 to 12. `scene` adds the sky and motion.
export function plantSVG(n, month, { scene = false, label = '' } = {}) {
  const colours = FLOWERS[month - 1];
  return `<svg class="plant ${scene ? 'live' : ''}" viewBox="${scene ? '0 0 300 340' : '50 28 200 300'}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>
    ${scene ? SCENE_BACK : ''}
    <path class="p-pot" d="M112 268H188L179 318Q178 324 171 324H129Q122 324 121 318Z"/>
    <rect class="p-rim" x="106" y="256" width="88" height="16" rx="6"/>
    <ellipse class="p-soil" cx="150" cy="258" rx="38" ry="6"/>
    ${n ? `<g transform="translate(150 259)"><g class="p-grow"><g class="p-bend">${tulips(n, colours)}</g></g></g>` : '<ellipse class="p-seed" cx="150" cy="254" rx="7" ry="5"/>'}
    ${scene && n >= BUTTERFLY ? `<g transform="translate(30 112)">${BUTTERFLY_ART}</g>` : ''}
    ${scene && n >= FULL ? `<g transform="translate(226 176) scale(.8)">${BUTTERFLY_ART}</g>` : ''}
  </svg>`;
}

// Key in EMOJI for the small version on Today.
export const plantStage = (n) => (n >= BLOOM ? 'plantBloom' : n >= 5 ? 'plantLeafy' : 'showedUp');

// The next thing to look forward to: [days still needed, what].
export function nextMilestone(n) {
  const next = [[1, 'a sprout'], [BUD, 'a flower bud'], [BLOOM, 'the first flower'], [BUTTERFLY, 'a butterfly'], [FULL, 'a second butterfly']].find(([at]) => at > n);
  return next ? [next[0] - n, next[1]] : null;
}
