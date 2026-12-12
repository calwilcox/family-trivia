// Ledger's rooms on the TV, painted in code: dark, candle-lit period rooms with each lock's
// puzzle set inside them. Loaded by host.html, after ledger-art.js.
//
// Each room is two layers of the same 1600 × 900 picture, drawn to fill the screen:
//   · the painting: walls, furniture, the puzzle's objects, textures and darkness. It is
//     drawn once into an <img>, so the TV never repaints it.
//   · a live layer on top: candle flames and firelight that flicker, the ghost, and any
//     words (an <img> can't use the page's fonts).
// The lock's details sit on a dark panel at the right, so the puzzle stays left of x ≈ 1080.

const LGS_W = 1600, LGS_H = 900;
const r1 = n => Math.round(n * 10) / 10;

// A small seeded random, so a room looks the same every time it is drawn.
function lgsRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A texture: fractal noise tinted one colour, kept inside the shape it is put on.
// The noise's brightness (about 0.5 ± 0.2) is turned into opacity by amp and bias.
const lgsTex = (id, fx, fy, oct, seed, rgb, amp, bias, type = 'fractalNoise') =>
  `<filter id="${id}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feTurbulence type="${type}" baseFrequency="${fx} ${fy}" numOctaves="${oct}" seed="${seed}"/>
    <feColorMatrix values="0 0 0 0 ${rgb[0]}  0 0 0 0 ${rgb[1]}  0 0 0 0 ${rgb[2]}  ${amp} 0 0 0 ${bias}"/>
    <feComposite in2="SourceGraphic" operator="in"/></filter>`;

const lgsLin = (id, stops, x2 = 0, y2 = 1, extra = '') => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}" ${extra}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const lgsRad = (id, stops, extra = '') => `<radialGradient id="${id}" ${extra}>${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;

// What every painting can use.
function lgsDefs() {
  const blurs = [1, 2, 3, 5, 8, 12, 20, 32, 50].map(b => `<filter id="b${b}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('');
  return `
    ${blurs}
    <filter id="grain" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/>
      <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 .72"/>
      <feComposite in2="SourceGraphic" operator="in"/></filter>
    ${lgsTex('woodh', '.0035', '.16', 4, 3, [.08, .045, .02], 2.4, -.95)}
    ${lgsTex('woodh2', '.006', '.32', 3, 11, [.06, .03, .01], 2.2, -.9)}
    ${lgsTex('woodv', '.18', '.004', 4, 5, [.08, .045, .02], 2.4, -.95)}
    ${lgsTex('woodv2', '.3', '.007', 3, 9, [.05, .03, .01], 2.2, -.9)}
    ${lgsTex('plaster', '.012', '.012', 5, 2, [.04, .035, .02], .9, -.3)}
    ${lgsTex('plasterfine', '.08', '.08', 3, 4, [.02, .02, .015], 1, -.35)}
    ${lgsTex('stain', '.004', '.006', 3, 8, [.03, .025, .01], 2.6, -1.15)}
    ${lgsTex('stone', '.02', '.025', 5, 6, [.05, .045, .04], 1.8, -.6)}
    ${lgsTex('cloth', '.5', '.5', 2, 12, [.1, .08, .06], 1.2, -.45)}
    ${lgsTex('paper', '.04', '.04', 4, 13, [.35, .25, .12], 1.4, -.55)}
    ${lgsTex('rust', '.06', '.06', 4, 14, [.25, .12, .05], 2.2, -.95)}
    ${lgsTex('leather', '.09', '.09', 4, 15, [.08, .02, .01], 1.8, -.7)}
    ${lgsLin('iron', [[0, '#5b5853'], [.35, '#34322f'], [1, '#121110']])}
    ${lgsLin('ironlt', [[0, '#8a857c'], [.4, '#5a5650'], [1, '#26241f']])}
    ${lgsLin('ironx', [[0, '#151413'], [.45, '#4d4a45'], [.6, '#5e5a54'], [1, '#141312']], 1, 0)}
    ${lgsLin('brass', [[0, '#5a3c10'], [.25, '#c99a45'], [.45, '#f2d891'], [.6, '#b0802f'], [1, '#4a300c']])}
    ${lgsLin('brassx', [[0, '#4a300c'], [.3, '#b0802f'], [.5, '#f2d891'], [.7, '#a87628'], [1, '#3d280a']], 1, 0)}
    ${lgsLin('wax', [[0, '#8f7f66'], [.25, '#e6dcc6'], [.45, '#fff8ea'], [.7, '#e4d8bf'], [1, '#7a6b54']], 1, 0)}
    ${lgsRad('hole', [[0, '#000', 1], [.35, '#000', .85], [.7, '#000', .35], [1, '#000', 0]])}
    ${lgsRad('warm', [[0, '#ffb35c', .5], [.4, '#e0762a', .18], [1, '#8a3a10', 0]])}
    ${lgsRad('warmhot', [[0, '#fff1c8', .9], [.2, '#ffc56a', .45], [.55, '#e0762a', .12], [1, '#8a3a10', 0]])}
    ${lgsRad('cold', [[0, '#9fb4c8', .45], [.5, '#5d7186', .15], [1, '#2a3440', 0]])}
    ${lgsRad('shadow', [[0, '#000', .75], [.6, '#000', .35], [1, '#000', 0]])}
    ${lgsRad('vig', [[0, '#000', 0], [.55, '#000', 0], [.85, '#000', .45], [1, '#000', .8]], 'gradientUnits="userSpaceOnUse" cx="560" cy="520" r="1150"')}
    ${lgsLin('topdark', [[0, '#000', .85], [.22, '#000', .35], [.4, '#000', 0]])}
  `;
}

// The dark: a black sheet with soft holes where the light falls. holes: [x, y, r, strength].
function lgsDark(holes, op = .86, color = '#050302') {
  return `<mask id="dk" maskUnits="userSpaceOnUse" x="0" y="0" width="${LGS_W}" height="${LGS_H}">
      <rect width="${LGS_W}" height="${LGS_H}" fill="#fff"/>
      ${holes.map(([x, y, r, k = 1, ry]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry || r}" fill="url(#hole)" opacity="${k}"/>`).join('')}
    </mask>
    <rect width="${LGS_W}" height="${LGS_H}" fill="${color}" opacity="${op}" mask="url(#dk)"/>`;
}

// Warm light added on top of the dark (screen blend), and the film's grain and vignette.
const lgsWarm = (x, y, r, k = 1, grad = 'warm', ry) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry || r}" fill="url(#${grad})" opacity="${k}" style="mix-blend-mode:screen"/>`;
const lgsFinish = (grain = .5) => `
  <rect width="${LGS_W}" height="${LGS_H}" fill="url(#vig)"/>
  <rect width="${LGS_W}" height="${LGS_H}" fill="url(#topdark)"/>
  <rect width="${LGS_W}" height="${LGS_H}" fill="#000" filter="url(#grain)" opacity="${grain}"/>`;

// A soft shadow on the floor.
const lgsShadow = (x, y, rx, ry, k = .8) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#shadow)" opacity="${k}"/>`;

// A Catmull-Rom spline through points, as a path and as samples along it.
function lgsSpline(pts, step = 4) {
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  const out = [];
  for (let i = 1; i < P.length - 2; i++) {
    const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
    const len = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const n = Math.max(2, Math.round(len / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  out.push(pts[pts.length - 1]);
  const d = 'M' + out.map(p => `${r1(p[0])} ${r1(p[1])}`).join(' L');
  return { d, pts: out };
}

// Pseudo-handwriting: words of joined loops and strokes, slanted, read as script from afar.
function lgsScript(x, y, w, rnd, size = 9, stroke = '#2b2014', sw = 1.6, op = .8) {
  let d = '', cx = x;
  while (cx < x + w - size * 2) {
    const letters = 2 + Math.floor(rnd() * 6);
    d += ` M${r1(cx)} ${r1(y)}`;
    for (let k = 0; k < letters; k++) {
      const a = size * (0.42 + rnd() * 0.3), r = rnd();
      if (r < 0.16) { // a tall loop: l, b, h
        const h = size * (1.5 + rnd() * .5);
        d += ` c${r1(a * .5)} ${r1(-h * .5)} ${r1(a * .9)} ${r1(-h)} ${r1(a * .4)} ${r1(-h)} c${r1(-a * .4)} 0 ${r1(-a * .3)} ${r1(h * .7)} ${r1(a * .1)} ${r1(h)}`;
      } else if (r < 0.24) { // a descender: g, y
        const h = size * (1 + rnd() * .4);
        d += ` c${r1(a * .4)} ${r1(-size * .5)} ${r1(a * .7)} ${r1(-size * .5)} ${r1(a * .5)} 0 c${r1(-a * .1)} ${r1(h * .6)} ${r1(-a * .7)} ${r1(h)} ${r1(-a * .3)} ${r1(h * .4)} c${r1(a * .2)} ${r1(-h * .3)} ${r1(a * .5)} ${r1(-h * .4)} ${r1(a * .6)} ${r1(-h * .4)}`;
      } else { // a small letter: n, m, e, o
        const h = size * (0.45 + rnd() * 0.25);
        d += ` c${r1(a * .15)} ${r1(-h)} ${r1(a * .55)} ${r1(-h)} ${r1(a * .5)} 0 c${r1(a * .05)} ${r1(-h * .4)} ${r1(a * .3)} ${r1(-h * .3)} ${r1(a * .5)} ${r1(rnd() * 1.4 - .7)}`;
      }
      cx += a;
    }
    cx += size * (0.7 + rnd() * 0.7);
  }
  return `<path d="${d}" transform="translate(${r1(x)} ${r1(y)}) skewX(-16) translate(${r1(-x)} ${r1(-y)})" fill="none" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
}

// A candle on a brass chamberstick, standing on y. Returns its drawing and the wick's tip.
function lgsCandle(x, y, { h = 80, w = 18, dish = 34, lit = true, stub = false } = {}) {
  const top = y - 10 - h;
  const drip = lit ? `<path d="M${x - w / 2} ${top + 4} q3 14 1 26 q-2 6 2 6 q3 -2 2 -12 q0 -10 3 -18 Z" fill="#f6eedc" opacity=".85"/>
    <path d="M${x + w / 2} ${top + 3} q-2 9 -1 16 q1 4 -2 3 q-2 -6 -1 -16 Z" fill="#e9dfc8" opacity=".8"/>` : '';
  const svg = `
    ${lgsShadow(x + 6, y + 2, dish * 1.5, dish * .34, .7)}
    <ellipse cx="${x}" cy="${y}" rx="${dish}" ry="${dish * .3}" fill="#3d280a"/>
    <ellipse cx="${x}" cy="${y - 3}" rx="${dish}" ry="${dish * .3}" fill="url(#brassx)"/>
    <ellipse cx="${x}" cy="${y - 5}" rx="${dish * .78}" ry="${dish * .22}" fill="#6b4a17" opacity=".55"/>
    <path d="M${x + dish * .9} ${y - 6} c${dish * .55} -2 ${dish * .6} -16 ${dish * .1} -18" fill="none" stroke="url(#brass)" stroke-width="4" stroke-linecap="round"/>
    <rect x="${x - w * .72}" y="${y - 14}" width="${w * 1.44}" height="10" rx="3" fill="url(#brassx)"/>
    <rect x="${x - w / 2}" y="${top}" width="${w}" height="${h}" fill="url(#wax)"/>
    <ellipse cx="${x}" cy="${top}" rx="${w / 2}" ry="${w * .16}" fill="${lit ? '#fff6dc' : '#d9ccb2'}"/>
    ${drip}
    <path d="M${x} ${top} v${stub ? -5 : -9}" stroke="#1a120a" stroke-width="2.2" stroke-linecap="round"/>`;
  return { svg, tip: [x, top - (stub ? 5 : 8)] };
}

// ── The live layer ───────────────────────────────────────────
const LGO_DEFS = `
  ${lgsLin('lgo-flame', [[0, '#ff7a1a', 0], [.12, '#ffb347', .9], [.45, '#ffe7a3'], [.8, '#fffaf0'], [.93, '#9fb7ff', .7], [1, '#3a5cff', .2]])}
  ${lgsRad('lgo-glow', [[0, '#fff0c0', .55], [.25, '#ffb04a', .22], [.6, '#c2551a', .07], [1, '#7a2a08', 0]])}
  ${lgsRad('lgo-fire', [[0, '#ffd58a', .5], [.35, '#ff8a2a', .2], [1, '#a03a08', 0]])}
  ${lgsRad('lgo-spect', [[0, '#f2fcff', .75], [.45, '#a8e2f4', .4], [1, '#3a7a9a', 0]])}
  ${lgsLin('lgo-tongue', [[0, '#ff3a00', 0], [.25, '#ff6a10', .7], [.6, '#ffa030', .95], [.88, '#ffd27a'], [1, '#ff8a20', .9]])}
  ${lgsRad('lgo-ember', [[0, '#fff1b0'], [.4, '#ff9a2a'], [1, '#c2300a', 0]])}
  <filter id="lgo-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.2"/></filter>
  <filter id="lgo-fireblur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
  <filter id="lgo-blur6" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="6"/></filter>
  <filter id="lgo-blur14" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="14"/></filter>`;

// A candle flame with its halo, tip at the wick (x, y). s scales it.
function lgoFlame(x, y, s = 1, glow = 1, delay = 0) {
  const d = `style="animation-delay:-${delay}s"`;
  return `<g transform="translate(${r1(x)} ${r1(y)}) scale(${s})">
    <circle r="${150 * glow}" cy="-14" fill="url(#lgo-glow)" class="lg-glow" ${d} style="mix-blend-mode:screen;animation-delay:-${delay}s"/>
    <g class="lg-flame" ${d}>
      <path d="M0 -40 C5 -28 10 -16 8 -6 C6 3 -6 3 -8 -6 C-10 -16 -5 -28 0 -40 Z" fill="url(#lgo-flame)" filter="url(#lgo-soft)"/>
      <path d="M0 -22 C3 -15 4 -9 3 -4 C2 0 -2 0 -3 -4 C-4 -9 -3 -15 0 -22 Z" fill="#fffef6" opacity=".9" filter="url(#lgo-soft)"/>
      <path d="M0 -2 C2 -1 2 1 0 2 C-2 1 -2 -1 0 -2 Z" fill="#7aa0ff" opacity=".6"/>
    </g></g>`;
}

// A low coal fire: tongues of flame over a bed of embers, centred on x, its bed at y.
function lgoFire(x, y, w = 120, h = 70, seed = 1) {
  const rnd = lgsRng(seed);
  let tongues = '';
  const n = Math.round(w / 18);
  for (let i = 0; i < n; i++) {
    const tx = x - w / 2 + (i + .5) * (w / n) + (rnd() - .5) * 8;
    const th = h * (0.45 + rnd() * 0.6) * (1 - Math.abs(i - (n - 1) / 2) / n);
    const tw = 9 + rnd() * 9;
    tongues += `<path class="lg-fire" style="animation-delay:-${r1(rnd() * 2)}s;animation-duration:${r1(1.2 + rnd() * 1.2)}s" d="M${r1(tx)} ${r1(y - th)} C${r1(tx + tw * .5)} ${r1(y - th * .6)} ${r1(tx + tw)} ${r1(y - th * .3)} ${r1(tx + tw * .8)} ${y} L${r1(tx - tw * .8)} ${y} C${r1(tx - tw)} ${r1(y - th * .3)} ${r1(tx - tw * .4)} ${r1(y - th * .6)} ${r1(tx)} ${r1(y - th)} Z" fill="url(#lgo-tongue)" opacity="${r1(.7 + rnd() * .3)}"/>`;
  }
  let embers = '';
  for (let i = 0; i < n * 2; i++) {
    const ex = x - w / 2 + rnd() * w, ey = y - 4 + rnd() * 12;
    embers += `<circle class="lg-ember" style="animation-delay:-${r1(rnd() * 3)}s" cx="${r1(ex)}" cy="${r1(ey)}" r="${r1(4 + rnd() * 6)}" fill="url(#lgo-ember)"/>`;
  }
  return `<g>
    <ellipse cx="${x}" cy="${y - h * .3}" rx="${w * 3.2}" ry="${w * 2.6}" fill="url(#lgo-fire)" class="lg-glow slow" style="mix-blend-mode:screen"/>
    ${embers}
    <g filter="url(#lgo-fireblur)" style="mix-blend-mode:screen">${tongues}</g></g>`;
}

// Put a room on the page: the painting as an image, the live layer on top.
function lgsWrap(sc, cls = '') {
  const base = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LGS_W} ${LGS_H}" width="${LGS_W}" height="${LGS_H}"><defs>${lgsDefs()}${sc.defs || ''}</defs>${sc.base}</svg>`;
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(base.replace(/\s{2,}/g, ' '));
  return `<div class="lg-scenewrap ${cls}">
    <img class="lg-base" alt="" src="${src}">
    <svg class="lg-over" viewBox="0 0 ${LGS_W} ${LGS_H}" preserveAspectRatio="none" aria-hidden="true"><defs>${LGO_DEFS}${sc.odefs || ''}</defs>${sc.over || ''}</svg>
  </div>`;
}

// Floorboards running across the room, narrowing toward the back wall (y0) down to y1.
function lgsFloor(y0, y1, { color = '#3a2716', n = 15, vp = [560, 360], seed = 4, tex = 'woodh' } = {}) {
  const rnd = lgsRng(seed);
  let s = `<rect x="0" y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="${color}"/>
    <rect x="0" y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="#000" filter="url(#${tex})" opacity=".9"/>
    <rect x="0" y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="#000" filter="url(#woodh2)" opacity=".5"/>`;
  let prev = y0;
  for (let k = 1; k <= n; k++) {
    const y = y0 + (y1 - y0) * Math.pow(k / n, 1.55);
    const hgt = y - prev;
    // Each board a slightly different shade.
    s += `<rect x="0" y="${r1(prev)}" width="${LGS_W}" height="${r1(hgt)}" fill="${rnd() < .5 ? '#000' : '#7a5230'}" opacity="${r1(.04 + rnd() * .1)}"/>`;
    s += `<path d="M0 ${r1(y)} H${LGS_W}" stroke="#0d0704" stroke-width="${r1(1 + hgt * .06)}" opacity=".85"/>`;
    s += `<path d="M0 ${r1(y + 1.5 + hgt * .03)} H${LGS_W}" stroke="#8a6440" stroke-width="${r1(.6 + hgt * .02)}" opacity=".18"/>`;
    // End joints, which run toward the vanishing point.
    let x = -rnd() * 400;
    while (x < LGS_W) {
      x += 260 + rnd() * 380;
      const xm = x, k0 = (prev - vp[1]) / (y - vp[1]);
      const xt = vp[0] + (xm - vp[0]) * k0;
      s += `<path d="M${r1(xt)} ${r1(prev)} L${r1(xm)} ${r1(y)}" stroke="#0d0704" stroke-width="${r1(1 + hgt * .04)}" opacity=".7"/>`;
      // nail heads
      if (rnd() < .6) s += `<circle cx="${r1((xt + xm) / 2 + 6)}" cy="${r1((prev + y) / 2)}" r="${r1(1 + hgt * .03)}" fill="#0a0604" opacity=".7"/>`;
    }
    prev = y;
  }
  return s;
}

// ── I. Marley's chain, across the floor of Scrooge's counting house ─────────────
// The four links' objects lie along the chain, each with a paper tag; the tags' words are
// in the live layer.
const LGS_CHAIN_AT = [[196, 726], [444, 808], [690, 738], [926, 812]];

const LGS_THINGS = {
  // A strong-box, iron-bound, seen from above and to one side.
  cashbox: () => `
    ${lgsShadow(10, 46, 110, 24)}
    <path d="M-72 -18 L-42 -40 L82 -40 L52 -18 Z" fill="#3a3326"/>
    <path d="M-72 -18 L-42 -40 L82 -40 L52 -18 Z" fill="#000" filter="url(#woodh)" opacity=".8"/>
    <path d="M52 -18 L82 -40 L82 24 L52 46 Z" fill="#1b1712"/>
    <path d="M52 -18 L82 -40 L82 24 L52 46 Z" fill="#000" filter="url(#woodv)" opacity=".7"/>
    <rect x="-72" y="-18" width="124" height="64" fill="#2c261c"/>
    <rect x="-72" y="-18" width="124" height="64" fill="#000" filter="url(#woodh)" opacity=".85"/>
    <path d="M-72 -4 H52 L82 -26" stroke="#0b0907" stroke-width="2.5" fill="none"/>
    <path d="M-72 -18 H52 L82 -40" stroke="#6d6250" stroke-width="1.5" fill="none" opacity=".8"/>
    ${[-50, 28].map(x => `<path d="M${x} 46 V-18 L${x + 30} -40" stroke="url(#ironx)" stroke-width="10" fill="none"/>
      <path d="M${x} 46 V-18 L${x + 30} -40" stroke="#000" filter="url(#rust)" stroke-width="10" fill="none" opacity=".7"/>
      ${[-10, 8, 26, 40].map(y => `<circle cx="${x}" cy="${y}" r="2" fill="#7d776c"/>`).join('')}`).join('')}
    <path d="M-72 40 H52 L82 18" stroke="url(#ironx)" stroke-width="8" fill="none"/>
    <rect x="-22" y="4" width="28" height="30" rx="3" fill="url(#brassx)"/>
    <path d="M-8 12 a4 4 0 1 1 .1 0 l3 12 h-6 Z" fill="#120c04"/>
    <path d="M58 6 c10 -6 18 -12 18 -2 c0 8 -8 12 -18 16" stroke="url(#iron)" stroke-width="4" fill="none"/>`,

  // A big iron key, lying on the boards.
  key: () => `
    ${lgsShadow(6, 18, 130, 24)}
    <g transform="scale(1.2 .74) rotate(-8)">
      <g transform="translate(0 6)" opacity=".9">
        <circle cx="-62" cy="0" r="27" stroke="#0a0908" stroke-width="13" fill="none"/>
        <path d="M-35 0 H66" stroke="#0a0908" stroke-width="13"/>
        <path d="M44 0 V30 H70 V0" fill="#0a0908"/>
      </g>
      <circle cx="-62" cy="0" r="27" stroke="url(#ironlt)" stroke-width="12" fill="none"/>
      <circle cx="-62" cy="0" r="27" stroke="#000" filter="url(#rust)" stroke-width="12" fill="none" opacity=".6"/>
      <path d="M-62 -14 C-52 -14 -50 -4 -54 0 C-50 4 -52 14 -62 14 C-72 14 -74 4 -70 0 C-74 -4 -72 -14 -62 -14 Z" stroke="#3c3934" stroke-width="3" fill="none"/>
      <path d="M-36 0 H66" stroke="url(#ironlt)" stroke-width="11"/>
      <rect x="-36" y="-9" width="10" height="18" rx="2" fill="url(#ironlt)"/>
      <rect x="-22" y="-8" width="6" height="16" rx="2" fill="url(#ironlt)"/>
      <path d="M42 0 V30 H50 V20 H56 V30 H70 V0 Z" fill="url(#ironlt)"/>
      <path d="M42 0 V30 H50 V20 H56 V30 H70 V0 Z" fill="#000" filter="url(#rust)" opacity=".5"/>
      <path d="M-86 -12 A27 27 0 0 1 -52 -25 M-30 -4 H64" stroke="#a8a196" stroke-width="2.5" fill="none" opacity=".7" stroke-linecap="round"/>
    </g>`,

  // A heavy padlock, standing.
  padlock: () => `
    ${lgsShadow(8, 50, 84, 18)}
    <path d="M-30 -8 V-44 A30 30 0 0 1 30 -44 V-8" stroke="#0a0908" stroke-width="17" fill="none" transform="translate(3 3)"/>
    <path d="M-30 -8 V-44 A30 30 0 0 1 30 -44 V-8" stroke="url(#ironx)" stroke-width="15" fill="none"/>
    <path d="M-34 -10 V-44 A34 34 0 0 1 -6 -77" stroke="#b6afa3" stroke-width="2.5" fill="none" opacity=".6"/>
    <path d="M-48 -12 H48 V20 C48 52 -48 52 -48 20 Z" fill="url(#iron)"/>
    <path d="M-48 -12 H48 V20 C48 52 -48 52 -48 20 Z" fill="#000" filter="url(#rust)" opacity=".55"/>
    <path d="M-48 -12 H48 V20 C48 52 -48 52 -48 20 Z" fill="url(#ironx)" opacity=".5"/>
    <path d="M-48 -12 H48" stroke="#9a9488" stroke-width="2" opacity=".7"/>
    <ellipse cx="0" cy="12" rx="13" ry="16" fill="url(#brassx)"/>
    <path d="M0 4 a4.5 4.5 0 1 1 .1 0 l3.5 13 h-7 Z" fill="#120c04"/>
    ${[[-38, -2], [38, -2], [-34, 32], [34, 32]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#77716a"/>`).join('')}`,

  // The ledger itself, shut, thick as a brick.
  ledger: () => `
    ${lgsShadow(10, 30, 120, 24)}
    <path d="M-84 6 L-34 -30 L86 -30 L36 6 Z" fill="#3d0f0c"/>
    <path d="M-80 6 V30 H38 L88 -6 V-28 L38 8 Z" fill="#e6d8b8"/>
    ${Array.from({ length: 9 }, (_, k) => `<path d="M-80 ${9 + k * 2.4} H38 L88 ${-25 + k * 2.4}" stroke="#a8946c" stroke-width=".8" fill="none" opacity=".7"/>`).join('')}
    <path d="M-80 6 V30 H38 L88 -6 V-28 L38 8 Z" fill="#000" filter="url(#paper)" opacity=".5"/>
    <path d="M-86 4 L-34 -34 L90 -34 L38 4 Z" fill="#6a1a14"/>
    <path d="M-86 4 L-34 -34 L90 -34 L38 4 Z" fill="#000" filter="url(#leather)" opacity=".9"/>
    <path d="M-86 4 H38 L90 -34" stroke="#2a0806" stroke-width="3" fill="none"/>
    <path d="M-86 32 H40 L90 -4" stroke="#3d0f0c" stroke-width="4" fill="none"/>
    <path d="M-60 -2 L-30 -24 L40 -24 L10 -2 Z" fill="none" stroke="#c9a24a" stroke-width="1.5" opacity=".7"/>
    <path d="M-28 -10 L-16 -18 L18 -18 L6 -10 Z" fill="#1d0604" opacity=".7"/>
    <path d="M-24 -13 h24" stroke="#d8b35a" stroke-width="1.6" opacity=".8"/>
    <path d="M-86 4 l14 -10 l3 6 Z M90 -34 l-16 0 l4 8 Z" fill="url(#brassx)"/>
    <path d="M-34 -34 H90" stroke="#b05048" stroke-width="1.5" opacity=".5"/>`,

  // A deed, rolled and tied, with a seal on a ribbon.
  deed: () => `
    ${lgsShadow(8, 28, 112, 20)}
    <path d="M-74 -6 C-60 18 40 26 80 12 L82 24 C40 38 -60 30 -76 6 Z" fill="#cdb98e"/>
    <path d="M-74 -6 C-60 18 40 26 80 12 L82 24 C40 38 -60 30 -76 6 Z" fill="#000" filter="url(#paper)" opacity=".6"/>
    ${lgsScript(-40, 22, 90, lgsRng(31), 5, '#4a3418', 1, .6)}
    <rect x="-80" y="-26" width="150" height="40" rx="4" fill="#d9c69c"/>
    <rect x="-80" y="-26" width="150" height="40" rx="4" fill="url(#lgsroll)"/>
    <rect x="-80" y="-26" width="150" height="40" rx="4" fill="#000" filter="url(#paper)" opacity=".55"/>
    <ellipse cx="70" cy="-6" rx="9" ry="20" fill="#b9a47a"/>
    <path d="M70 -6 m0 -12 a6 12 0 1 1 -.1 0 m.1 5 a3 7 0 1 0 .1 0" stroke="#7a6440" stroke-width="1.5" fill="none"/>
    <ellipse cx="-80" cy="-6" rx="7" ry="20" fill="#a8946a"/>
    <path d="M-12 -26 v40 M-4 -26 v40" stroke="#8d1a1a" stroke-width="5"/>
    <path d="M-8 14 C-14 28 -22 36 -30 44 M-8 14 C-2 30 4 36 14 42" stroke="#8d1a1a" stroke-width="4" fill="none"/>
    <circle cx="-8" cy="20" r="13" fill="#7a1010"/>
    <circle cx="-8" cy="20" r="9" fill="none" stroke="#5a0808" stroke-width="2"/>
    <path d="M-14 16 a8 8 0 0 1 9 -4" stroke="#d4605a" stroke-width="2" fill="none" opacity=".7"/>`,

  // A heavy purse of coins, its mouth drawn tight, a few coins spilled.
  purse: () => `
    ${lgsShadow(8, 44, 100, 20)}
    ${[[52, 40, 0], [70, 36, 1], [64, 46, 2], [-60, 42, 3]].map(([x, y, i]) => `<g transform="translate(${x} ${y})"><ellipse rx="12" ry="5" fill="#5a3c10"/><ellipse cy="-2" rx="12" ry="5" fill="url(#brassx)"/><ellipse cy="-2" rx="7" ry="2.6" fill="none" stroke="#7a5418" stroke-width="1"/></g>`).join('')}
    <path d="M-12 -40 C-50 -30 -62 0 -56 22 C-50 46 50 46 56 22 C62 0 50 -30 12 -40 Z" fill="#4a2c16"/>
    <path d="M-12 -40 C-50 -30 -62 0 -56 22 C-50 46 50 46 56 22 C62 0 50 -30 12 -40 Z" fill="#000" filter="url(#leather)" opacity=".8"/>
    <path d="M-12 -40 C-50 -30 -62 0 -56 22 C-50 46 50 46 56 22 C62 0 50 -30 12 -40 Z" fill="url(#lgspurse)"/>
    <path d="M-30 -20 C-36 0 -30 20 -20 30 M8 -26 C14 0 12 20 6 34 M30 -18 C40 0 40 16 34 28" stroke="#1d0f06" stroke-width="2" fill="none" opacity=".6"/>
    <path d="M-14 -40 C-22 -52 -18 -62 -8 -56 L0 -46 L8 -56 C18 -62 22 -52 14 -40 Z" fill="#5a3820"/>
    <path d="M-16 -40 C-6 -36 6 -36 16 -40" stroke="#c9a46a" stroke-width="3" fill="none"/>
    <path d="M14 -39 C26 -36 30 -24 24 -14" stroke="#c9a46a" stroke-width="2.5" fill="none"/>
    <circle cx="24" cy="-12" r="3" fill="#c9a46a"/>
    <path d="M-40 -14 C-44 0 -42 12 -36 20" stroke="#a67a52" stroke-width="3" fill="none" opacity=".45"/>`,
};

function lgsChainScene(links) {
  const rnd = lgsRng(17);
  const at = LGS_CHAIN_AT;
  // The chain runs from the shadows behind the desk, past each object, and away under the panel.
  const route = [[-40, 664], [90, 690], at[0], [330, 790], at[1], [580, 790], at[2], [830, 760], at[3], [1060, 846], [1120, 940]];
  const sp = lgsSpline(route, 2);
  // Links alternate: one seen flat as a ring, the next edge-on.
  let chainShadow = '', chain = '';
  let acc = 0, k = 0;
  for (let i = 1; i < sp.pts.length; i++) {
    const [x0, y0] = sp.pts[i - 1], [x1, y1] = sp.pts[i];
    acc += Math.hypot(x1 - x0, y1 - y0);
    const sz = .7 + (y1 - 620) / 600; // nearer, bigger
    const step = 26 * sz;
    if (acc < step) continue;
    acc = 0; k++;
    const a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI;
    const L = 19 * sz, Wd = 10 * sz;
    const tf = `translate(${r1(x1)} ${r1(y1)}) rotate(${r1(a)})`;
    chainShadow += `<ellipse transform="translate(${r1(x1 + 4)} ${r1(y1 + 6 * sz)}) rotate(${r1(a)})" rx="${r1(L)}" ry="${r1(Wd * .7)}" fill="#000" opacity=".55"/>`;
    if (k % 2) {
      chain += `<g transform="${tf}"><ellipse rx="${r1(L)}" ry="${r1(Wd)}" fill="none" stroke="#0b0a09" stroke-width="${r1(6.5 * sz)}"/>
        <ellipse rx="${r1(L)}" ry="${r1(Wd)}" fill="none" stroke="url(#iron)" stroke-width="${r1(5 * sz)}"/>
        <path d="M${r1(-L * .7)} ${r1(-Wd * .8)} Q0 ${r1(-Wd * 1.25)} ${r1(L * .7)} ${r1(-Wd * .8)}" stroke="#a49d91" stroke-width="${r1(1.6 * sz)}" fill="none" opacity="${r1(.35 + rnd() * .35)}"/></g>`;
    } else {
      chain += `<g transform="${tf}"><rect x="${r1(-L)}" y="${r1(-3.6 * sz)}" width="${r1(L * 2)}" height="${r1(7.2 * sz)}" rx="${r1(3.6 * sz)}" fill="url(#iron)" stroke="#0b0a09" stroke-width="1.5"/>
        <path d="M${r1(-L * .8)} ${r1(-2 * sz)} H${r1(L * .8)}" stroke="#9a9388" stroke-width="${r1(1.4 * sz)}" opacity=".5"/></g>`;
    }
  }

  // The four objects, scaled for their distance, each with a paper tag on a string.
  const things = links.map((id, i) => {
    const [x, y] = at[i], s = .95 + (y - 720) / 500;
    return `<g transform="translate(${x} ${y}) scale(${r1(s * 1.05)})">${LGS_THINGS[id]()}</g>`;
  }).join('');
  const tagW = id => 40 + 12.6 * ('the ' + LG_ICON_NAMES[id]).length;
  const tags = links.map((id, i) => {
    const [x, y] = at[i], ty = y - 128, hw = tagW(id) / 2;
    return `<path d="M${x - 4} ${y - 40} C${x - 10} ${y - 70} ${x + 14} ${y - 84} ${x + 2} ${ty + 22}" stroke="#b39a6a" stroke-width="2" fill="none"/>
      <g transform="translate(${x} ${ty}) rotate(${[-4, 3, -2, 4][i]})">
        ${lgsShadow(6, 30, 90, 14, .5)}
        <path d="M${-hw} -22 H${hw} L${hw + 16} 0 L${hw} 22 H${-hw} Z" fill="#d9c79e"/>
        <path d="M${-hw} -22 H${hw} L${hw + 16} 0 L${hw} 22 H${-hw} Z" fill="#000" filter="url(#paper)" opacity=".55"/>
        <path d="M${-hw} -22 H${hw} L${hw + 16} 0 L${hw} 22 H${-hw} Z" fill="none" stroke="#8a7248" stroke-width="1.2"/>
        <circle cx="${hw + 2}" cy="0" r="5" fill="#2a1d10"/><circle cx="${hw + 2}" cy="0" r="7.5" fill="none" stroke="#a88f60" stroke-width="2"/>
      </g>`;
  }).join('');

  // Room
  const wall = `
    <rect width="${LGS_W}" height="600" fill="#2f3227"/>
    <rect width="${LGS_W}" height="600" fill="#000" filter="url(#plaster)" opacity=".9"/>
    <rect width="${LGS_W}" height="600" fill="#000" filter="url(#plasterfine)" opacity=".6"/>
    <rect width="${LGS_W}" height="600" fill="#000" filter="url(#stain)" opacity=".8"/>
    <!-- picture rail and a crack or two -->
    <rect y="96" width="${LGS_W}" height="8" fill="#2a2016"/><rect y="96" width="${LGS_W}" height="2" fill="#6a5a40" opacity=".5"/>
    <path d="M1180 140 l12 40 l-6 30 l14 50 M260 120 l-8 30 l10 26" stroke="#141510" stroke-width="1.5" fill="none" opacity=".7"/>
    <!-- chair rail and wainscot -->
    <rect y="412" width="${LGS_W}" height="16" fill="#2b1c10"/>
    <rect y="412" width="${LGS_W}" height="16" fill="#000" filter="url(#woodh)" opacity=".7"/>
    <rect y="412" width="${LGS_W}" height="3" fill="#7a5a3a" opacity=".55"/>
    <rect y="428" width="${LGS_W}" height="148" fill="#24170d"/>
    <rect y="428" width="${LGS_W}" height="148" fill="#000" filter="url(#woodv)" opacity=".8"/>
    ${Array.from({ length: 9 }, (_, i) => {
      const x = 20 + i * 180;
      return `<rect x="${x}" y="446" width="150" height="112" fill="#1d1209" stroke="#0e0804" stroke-width="3"/>
        <path d="M${x} 558 V446 H${x + 150}" stroke="#5a3e24" stroke-width="2" fill="none" opacity=".6"/>`;
    }).join('')}
    <rect y="576" width="${LGS_W}" height="26" fill="#150c06"/>
    <rect y="576" width="${LGS_W}" height="3" fill="#5a3e24" opacity=".5"/>`;

  // The window onto the foggy street, a gas lamp blurred beyond the glass.
  const win = `
    <rect x="318" y="118" width="276" height="300" fill="#140d07"/>
    <rect x="336" y="132" width="240" height="268" fill="#4d5753"/>
    <rect x="336" y="132" width="240" height="268" fill="url(#lgsfog)"/>
    <path d="M336 262 L380 250 L380 210 L420 210 L420 150 L470 150 L470 240 L520 236 L520 190 L576 196 V400 H336 Z" fill="#2c3431" opacity=".75" filter="url(#b3)"/>
    <circle cx="498" cy="248" r="70" fill="#d9c27a" opacity=".35" filter="url(#b20)"/>
    <circle cx="498" cy="248" r="16" fill="#fff0b8" opacity=".9" filter="url(#b5)"/>
    <path d="M498 266 V400" stroke="#1d2220" stroke-width="5" filter="url(#b2)" opacity=".8"/>
    <rect x="336" y="132" width="240" height="268" fill="#a9b4ad" opacity=".22" filter="url(#b8)"/>
    <path d="M340 388 q30 -16 60 -6 q30 -14 60 -4 q40 -12 70 -2 q26 -10 46 0 V400 H340 Z" fill="#c9d2cc" opacity=".55" filter="url(#b3)"/>
    <path d="M456 132 V400 M336 222 H576 M336 312 H576" stroke="#120b06" stroke-width="9"/>
    <path d="M458 132 V400 M336 224 H576 M336 314 H576" stroke="#4a3624" stroke-width="2" opacity=".5"/>
    <rect x="336" y="132" width="240" height="268" fill="none" stroke="#1d130a" stroke-width="8"/>
    <rect x="306" y="406" width="300" height="18" fill="#2b1c10"/><rect x="306" y="406" width="300" height="3" fill="#7a5a3a" opacity=".6"/>`;

  // The fireplace, faced with Dutch tiles; Scrooge's fire is a very small one.
  const tiles = (() => {
    let t = '';
    const tile = (x, y) => `<rect x="${x}" y="${y}" width="20" height="20" fill="#8f8a78"/><rect x="${x}" y="${y}" width="20" height="20" fill="none" stroke="#4a463c" stroke-width="1.2"/>
      <path d="M${x + 5} ${y + 15} q5 -12 10 0 M${x + 10} ${y + 4} v4" stroke="#2a3a5a" stroke-width="1.4" fill="none" opacity=".7"/>`;
    for (let y = 380; y < 576; y += 20) { t += tile(748, y) + tile(768, y) + tile(932, y) + tile(952, y); }
    for (let x = 788; x < 932; x += 20) { t += tile(x, 360) + tile(x, 380); }
    return t;
  })();
  const hearth = `
    <rect x="690" y="298" width="340" height="280" fill="#2a2620"/>
    <rect x="690" y="298" width="340" height="280" fill="#000" filter="url(#stone)" opacity=".8"/>
    <rect x="740" y="352" width="240" height="226" fill="#191510"/>
    ${tiles}
    <rect x="748" y="360" width="224" height="216" fill="#000" filter="url(#stone)" opacity=".9"/>
    <rect x="748" y="360" width="224" height="216" fill="url(#lgstilesoot)"/>
    <rect x="788" y="400" width="144" height="176" fill="#0b0806"/>
    <path d="M788 400 H932 V576 H788 Z" fill="url(#lgssoot)"/>
    <rect x="672" y="284" width="376" height="18" fill="#1c140c"/>
    <rect x="672" y="284" width="376" height="18" fill="#000" filter="url(#stone)" opacity=".6"/>
    <rect x="672" y="284" width="376" height="3" fill="#8a7a60" opacity=".5"/>
    <rect x="664" y="578" width="392" height="22" fill="#24201a"/>
    <rect x="664" y="578" width="392" height="22" fill="#000" filter="url(#stone)" opacity=".8"/>
    <!-- grate -->
    <path d="M812 556 h96 l-6 20 h-84 Z" fill="#100c09"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${818 + i * 17} 540 v34" stroke="#2e2a26" stroke-width="3"/>`).join('')}
    <path d="M810 540 H910" stroke="#3a3530" stroke-width="4"/>
    ${Array.from({ length: 14 }, () => `<circle cx="${r1(826 + rnd() * 70)}" cy="${r1(548 + rnd() * 8)}" r="${r1(5 + rnd() * 6)}" fill="#1a1410"/>`).join('')}
    <!-- fender -->
    <path d="M770 596 H950" stroke="url(#brass)" stroke-width="5" opacity=".7"/>
    <!-- on the mantel: an unlit candlestick, a tin cash-tray -->
    ${lgsCandle(712, 284, { h: 46, w: 14, dish: 20, lit: false, stub: true }).svg}
    <rect x="960" y="262" width="58" height="22" fill="#2a2a26"/><rect x="960" y="262" width="58" height="4" fill="#6a6a60" opacity=".5"/>`;

  // The tall clerk's desk, with the open ledger, inkwell, quill and the candle.
  const pages = (() => {
    const rr = lgsRng(5);
    let s = '';
    for (let k = 0; k < 9; k++) {
      s += `<path d="M${-108} ${-48 + k * 11} H-6 M6 ${-48 + k * 11} H108" stroke="#8a7a5a" stroke-width=".8" opacity=".6"/>`;
      s += lgsScript(-102, -50 + k * 11, 60 + rr() * 30, rr, 5, '#2a1d10', 1.1, .75);
      s += lgsScript(12, -50 + k * 11, 50 + rr() * 30, rr, 5, '#2a1d10', 1.1, .75);
    }
    s += `<path d="M-30 -56 V52 M80 -56 V52" stroke="#a03a30" stroke-width="1" opacity=".6"/>`;
    return s;
  })();
  const candle = lgsCandle(250, 330, { h: 74, w: 18, dish: 30 });
  const desk = `
    <!-- legs -->
    ${[[52, 450, 46, 700], [300, 450, 312, 700], [92, 440, 96, 660], [262, 440, 262, 660]].map(([x0, y0, x1, y1], i) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="${i > 1 ? '#140c06' : '#2a1a0e'}" stroke-width="${i > 1 ? 12 : 16}" stroke-linecap="square"/>`).join('')}
    <path d="M52 640 H306" stroke="#1d1209" stroke-width="10"/>
    ${lgsShadow(180, 700, 200, 26, .9)}
    <!-- the cabinet under the slope -->
    <path d="M36 376 H332 V452 H36 Z" fill="#2e1d10"/>
    <path d="M36 376 H332 V452 H36 Z" fill="#000" filter="url(#woodh)" opacity=".8"/>
    <rect x="60" y="392" width="248" height="46" fill="none" stroke="#120a05" stroke-width="3"/>
    <circle cx="184" cy="415" r="4" fill="url(#brassx)"/>
    <!-- back ledge and slope -->
    <rect x="30" y="318" width="308" height="16" fill="#3a2414"/>
    <path d="M24 334 L344 334 L356 378 L12 378 Z" fill="#4a2e18"/>
    <path d="M24 334 L344 334 L356 378 L12 378 Z" fill="#000" filter="url(#woodh)" opacity=".75"/>
    <path d="M12 378 H356" stroke="#120a05" stroke-width="4"/>
    <path d="M14 376 H354" stroke="#8a5e38" stroke-width="1.5" opacity=".5"/>
    <!-- the open ledger on the slope -->
    <g transform="translate(176 356) scale(1 .38) skewX(-6)">
      <path d="M-118 -62 Q-60 -70 0 -58 Q60 -70 118 -62 V62 Q60 54 0 64 Q-60 54 -118 62 Z" fill="#e2d3b0"/>
      <path d="M-118 -62 Q-60 -70 0 -58 Q60 -70 118 -62 V62 Q60 54 0 64 Q-60 54 -118 62 Z" fill="#000" filter="url(#paper)" opacity=".5"/>
      ${pages}
      <path d="M0 -58 V64" stroke="#8a7550" stroke-width="3"/>
      <path d="M-118 62 Q-60 54 0 64 Q60 54 118 62 V70 Q60 62 0 72 Q-60 62 -118 70 Z" fill="#5a1a14"/>
    </g>
    <!-- inkwell and quill -->
    <ellipse cx="312" cy="320" rx="16" ry="5" fill="#0a0806"/>
    <path d="M298 320 V306 Q312 298 326 306 V320 Z" fill="#141a1c"/>
    <path d="M300 318 V308" stroke="#5a7078" stroke-width="2" opacity=".6"/>
    <rect x="306" y="298" width="12" height="6" fill="url(#brassx)"/>
    <path d="M312 300 C326 270 344 238 372 214" stroke="#d8ccb4" stroke-width="2" fill="none"/>
    <path d="M318 286 C330 258 352 228 376 208 C366 230 350 254 332 280 Z" fill="#e8dfcc" opacity=".85"/>
    <path d="M318 286 C330 258 352 228 376 208" stroke="#9a8e78" stroke-width="1" fill="none"/>
    <!-- a pile of letters on the ledge -->
    <path d="M44 318 L110 312 L114 318 L48 322 Z" fill="#cbbb96"/><path d="M50 314 L112 308 L116 314 L54 318 Z" fill="#d9caa6"/>
    ${candle.svg}
    <!-- the stool -->
    <path d="M396 520 L382 690 M470 520 L486 690 M410 520 L414 660 M456 520 L452 660" stroke="#1d1209" stroke-width="9"/>
    <path d="M388 610 H480" stroke="#1d1209" stroke-width="7"/>
    <ellipse cx="434" cy="518" rx="54" ry="14" fill="#3a2414"/><ellipse cx="434" cy="514" rx="54" ry="14" fill="#4f321c"/>
    <ellipse cx="434" cy="514" rx="54" ry="14" fill="#000" filter="url(#woodh)" opacity=".7"/>
    ${lgsShadow(436, 692, 90, 14, .7)}`;

  // Shelves of old ledgers and an iron safe at the right, mostly lost in the dark.
  const shelves = (() => {
    let s = `<rect x="1110" y="150" width="420" height="440" fill="#1a110a"/><rect x="1110" y="150" width="420" height="440" fill="#000" filter="url(#woodv)" opacity=".7"/>`;
    const rr = lgsRng(23);
    [190, 300, 410].forEach(y => {
      let x = 1124;
      while (x < 1510) {
        const w = 18 + rr() * 16, h = 70 + rr() * 26;
        const col = ['#3d1410', '#2a2016', '#1d2418', '#3a2a14'][Math.floor(rr() * 4)];
        s += `<rect x="${r1(x)}" y="${r1(y + 96 - h)}" width="${r1(w)}" height="${r1(h)}" fill="${col}"/>
          <path d="M${r1(x + 3)} ${r1(y + 110 - h)} h${r1(w - 6)} M${r1(x + 3)} ${r1(y + 86)} h${r1(w - 6)}" stroke="#a08040" stroke-width="1.4" opacity=".5"/>`;
        x += w + 2;
      }
      s += `<rect x="1110" y="${y + 96}" width="420" height="12" fill="#2a1a0e"/>`;
    });
    s += `<rect x="1150" y="520" width="190" height="150" fill="#1c1d1b"/><rect x="1150" y="520" width="190" height="150" fill="url(#ironx)" opacity=".5"/>
      <circle cx="1245" cy="590" r="24" fill="none" stroke="url(#brassx)" stroke-width="5" opacity=".6"/>`;
    return s;
  })();

  const base = `
    ${wall}${win}${hearth}${shelves}
    ${lgsFloor(600, 900, { color: '#3a2615', vp: [560, 380] })}
    ${lgsShadow(860, 610, 260, 18, .6)}
    ${desk}
    <g>${chainShadow}</g>
    <g>${chain}</g>
    ${things}
    ${tags}
    ${lgsDark([[250, 250, 640, 1, 560], [860, 520, 420, .9], [456, 260, 240, .55], ...at.map(([x, y]) => [x, y - 30, 230, .7, 180]), [560, 760, 520, .55, 220]], .9)}
    ${lgsWarm(250, 256, 640, .9, 'warm', 520)}
    ${lgsWarm(250, 250, 160, .8, 'warmhot')}
    ${lgsWarm(860, 540, 360, .8)}
    <ellipse cx="456" cy="300" rx="260" ry="320" fill="url(#cold)" opacity=".5" style="mix-blend-mode:screen"/>
    ${lgsFinish()}`;

  const defs = `
    ${lgsLin('lgsfog', [[0, '#7d8985', .2], [.6, '#9aa39a', .35], [1, '#c8cfc6', .55]])}
    ${lgsLin('lgssoot', [[0, '#000', .9], [.7, '#2a160a', .4], [1, '#5a2a0a', .5]])}
    ${lgsRad('lgstilesoot', [[0, '#000', .7], [.6, '#000', .25], [1, '#000', .55]], 'cx=".5" cy=".75" r=".7"')}
    ${lgsLin('lgsroll', [[0, '#000', .45], [.3, '#fff', .12], [.5, '#fff', .2], [.85, '#000', .25], [1, '#000', .5]])}
    ${lgsRad('lgspurse', [[0, '#c08a5a', .45], [.5, '#6a3a1a', .1], [1, '#000', .5]], 'cx=".38" cy=".35" r=".7"')}`;

  // The live layer: the candle, the fire, the chain's faint ghost-light, and the tags' words.
  const over = `
    <path d="${sp.d}" stroke="#bfe8ff" stroke-width="26" fill="none" opacity=".16" filter="url(#lgo-blur14)" class="lg-spectre" style="mix-blend-mode:screen"/>
    ${lgoFire(860, 556, 92, 54, 3)}
    ${lgoFlame(candle.tip[0], candle.tip[1], 1.05, 1.6)}
    ${links.map((id, i) => {
      const [x, y] = at[i];
      return `<text class="lg-tagtext" x="${x}" y="${y - 120}" transform="rotate(${[-4, 3, -2, 4][i]} ${x} ${y - 128})" text-anchor="middle">the ${LG_ICON_NAMES[id]}</text>`;
    }).join('')}`;
  return { base, over, defs };
}

// ── II. Belle's letter, torn in strips, on a writing table at dusk ─────────────
// Velvet curtains, snow on the roofs outside, her silhouette on the wall. The strips lie
// on the green leather; their words are on the phones.
function lgsLetterScene(strips) {
  const rnd = lgsRng(29);

  // Wallpaper: a dark red damask.
  const motif = `<g fill="#5a1a1e"><path d="M40 6 C46 18 56 22 56 34 C56 44 48 48 44 44 C50 40 48 32 40 30 C32 32 30 40 36 44 C32 48 24 44 24 34 C24 22 34 18 40 6 Z"/>
    <path d="M40 44 C44 56 54 60 60 70 C52 68 46 66 42 60 L42 84 H38 L38 60 C34 66 28 68 20 70 C26 60 36 56 40 44 Z"/>
    <path d="M30 88 C34 96 46 96 50 88 C48 100 44 104 40 112 C36 104 32 100 30 88 Z"/>
    <circle cx="0" cy="60" r="5"/><circle cx="80" cy="60" r="5"/><path d="M0 0 C6 6 6 14 0 20 C-6 14 -6 6 0 0 Z M80 0 C86 6 86 14 80 20 C74 14 74 6 80 0 Z M0 100 C6 106 6 114 0 120 C-6 114 -6 106 0 100 Z M80 100 C86 106 86 114 80 120 C74 114 74 106 80 100 Z"/></g>`;
  const wall = `
    <rect width="${LGS_W}" height="560" fill="#3a1014"/>
    <rect width="${LGS_W}" height="560" fill="url(#lgsdamask)" opacity=".55"/>
    <rect width="${LGS_W}" height="560" fill="#000" filter="url(#plaster)" opacity=".6"/>
    <rect width="${LGS_W}" height="560" fill="#000" filter="url(#stain)" opacity=".6"/>
    <rect y="60" width="${LGS_W}" height="10" fill="#2a1a0c"/><rect y="60" width="${LGS_W}" height="2" fill="#a08040" opacity=".4"/>`;

  // Belle, in silhouette, in an oval gilt frame.
  const portrait = `
    ${lgsShadow(312, 258, 120, 150, .7)}
    <ellipse cx="300" cy="240" rx="98" ry="124" fill="url(#brassx)"/>
    <ellipse cx="300" cy="240" rx="98" ry="124" fill="#000" filter="url(#rust)" opacity=".35"/>
    <ellipse cx="300" cy="240" rx="86" ry="112" fill="none" stroke="#3d280a" stroke-width="3"/>
    <ellipse cx="300" cy="240" rx="80" ry="105" fill="#e4d6b4"/>
    <ellipse cx="300" cy="240" rx="80" ry="105" fill="#000" filter="url(#paper)" opacity=".4"/>
    <path d="M318 330 C326 312 318 300 306 296 C312 286 310 278 304 274 C312 270 316 262 312 256 C318 254 318 248 314 246 L320 238 L312 232 C316 218 312 196 296 186 C282 176 262 180 254 194 C240 186 228 196 232 210 C224 220 232 232 244 232 C246 250 254 262 262 270 C258 290 240 302 222 314 C212 322 206 332 204 345 H330 C326 340 320 336 318 330 Z" fill="#17100c"/>
    <circle cx="252" cy="200" r="20" fill="#17100c"/>
    <path d="M238 214 c-4 10 -2 22 6 30" stroke="#17100c" stroke-width="5" fill="none"/>
    <path d="M300 128 l-10 -18 h20 Z" fill="url(#brass)"/>`;

  // The window, curtained in green velvet, with snowy roofs under a dusk sky.
  const roofs = (() => {
    let d = 'M640 470 V360';
    const pts = [[640, 350], [690, 330], [690, 312], [752, 312], [770, 340], [810, 322], [850, 330], [850, 300], [900, 300], [900, 340], [940, 350]];
    pts.forEach(([x, y]) => { d += ` L${x} ${y}`; });
    d += ' V470 Z';
    return `<path d="${d}" fill="#0f131c"/>
      <path d="M640 350 L690 330 M752 312 L770 340 L810 322 L850 330 M900 340 L940 350" stroke="#c4d0e2" stroke-width="5" fill="none" opacity=".7" filter="url(#b1)"/>
      <path d="M690 312 H752 M850 300 H900" stroke="#c4d0e2" stroke-width="4" opacity=".7"/>
      ${[[706, 296], [722, 300], [866, 284], [882, 288]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="${312 - y + (x > 800 ? -12 : 0)}" fill="#0f131c"/>`).join('')}
      ${[[700, 380], [726, 380], [860, 370], [870, 410], [780, 400]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="16" fill="#f0b85a" opacity=".85"/><rect x="${x - 8}" y="${y - 8}" width="28" height="32" fill="#f0b85a" opacity=".2" filter="url(#b5)"/>`).join('')}
      <path d="M716 296 C712 260 730 240 720 200 M876 284 C880 250 866 230 878 190" stroke="#8a90a0" stroke-width="10" fill="none" opacity=".18" filter="url(#b8)"/>`;
  })();
  const win = `
    <rect x="620" y="96" width="340" height="394" fill="#160e08"/>
    <rect x="640" y="112" width="300" height="358" fill="url(#lgsdusk)"/>
    <circle cx="880" cy="170" r="16" fill="#f4ecd4" opacity=".9" filter="url(#b1)"/>
    <circle cx="874" cy="166" r="15" fill="url(#lgsdusk)"/>
    <circle cx="880" cy="170" r="60" fill="#c8d4f0" opacity=".12" filter="url(#b12)"/>
    ${Array.from({ length: 16 }, () => `<circle cx="${r1(650 + rnd() * 280)}" cy="${r1(120 + rnd() * 130)}" r="${r1(.6 + rnd() * 1.2)}" fill="#fff" opacity="${r1(.3 + rnd() * .5)}"/>`).join('')}
    ${roofs}
    <path d="M640 450 q40 -12 80 -4 q50 -10 100 -2 q60 -10 120 -2 V470 H640 Z" fill="#dfe6ee" opacity=".75" filter="url(#b2)"/>
    <path d="M790 112 V470 M640 232 H940 M640 352 H940" stroke="#160e08" stroke-width="8"/>
    <rect x="640" y="112" width="300" height="358" fill="none" stroke="#24160a" stroke-width="8"/>
    <rect x="600" y="476" width="380" height="20" fill="#2a1a0c"/><rect x="600" y="476" width="380" height="3" fill="#9a6a40" opacity=".5"/>`;
  const curtain = (x0, x1, flip) => {
    const w = x1 - x0;
    let folds = '';
    for (let i = 0; i < 7; i++) {
      const fx = x0 + (i + .5) * w / 7;
      folds += `<path d="M${r1(fx)} 70 C${r1(fx + (flip ? 6 : -6))} 260 ${r1(fx + (flip ? -10 : 10) - (flip ? -1 : 1) * i * 2)} 360 ${r1(fx + (flip ? 1 : -1) * (12 + i * 5))} 560" stroke="#000" stroke-width="${r1(8 + rnd() * 10)}" fill="none" opacity=".45" filter="url(#b5)"/>
        <path d="M${r1(fx + 9)} 70 C${r1(fx + 9)} 260 ${r1(fx + 4)} 360 ${r1(fx + (flip ? 1 : -1) * (6 + i * 5))} 560" stroke="#4a7a52" stroke-width="3" fill="none" opacity=".35" filter="url(#b3)"/>`;
    }
    return `<path d="M${x0} 70 H${x1} C${x1 - (flip ? 0 : 30)} 300 ${x1 - (flip ? -10 : 40)} 330 ${flip ? x1 + 20 : x1 - 50} 360 C${flip ? x1 + 10 : x1 - 40} 420 ${x1 - (flip ? -6 : 20)} 500 ${x1} 560 H${x0} Z" fill="#183a24"/>
      <path d="M${x0} 70 H${x1} C${x1 - (flip ? 0 : 30)} 300 ${x1 - (flip ? -10 : 40)} 330 ${flip ? x1 + 20 : x1 - 50} 360 C${flip ? x1 + 10 : x1 - 40} 420 ${x1 - (flip ? -6 : 20)} 500 ${x1} 560 H${x0} Z" fill="#000" filter="url(#cloth)" opacity=".5"/>
      ${folds}`;
  };
  const drapes = `
    ${curtain(560, 668, false)}
    ${curtain(912, 1020, true).replace(/M912 70 H1020/g, 'M912 70 H1020')}
    ${[[560, 600, 664, 356], [1020, 980, 916, 356]].map(([xa, xb, xc, y]) => `<path d="M${xa} ${y + 4} C${xb} ${y - 14} ${xc} ${y - 4} ${xc} ${y + 4}" stroke="#a8823a" stroke-width="5" fill="none"/>
      <path d="M${xc} ${y + 4} v14" stroke="#a8823a" stroke-width="2.5"/><circle cx="${xc}" cy="${y + 20}" r="4" fill="#8a6a2a"/><path d="M${xc - 4} ${y + 22} C${xc - 6} ${y + 32} ${xc - 5} ${y + 40} ${xc - 7} ${y + 46} M${xc} ${y + 23} v24 M${xc + 4} ${y + 22} C${xc + 6} ${y + 32} ${xc + 5} ${y + 40} ${xc + 7} ${y + 46}" stroke="#7a5a22" stroke-width="3" fill="none"/>`).join('')}
    <rect x="540" y="62" width="500" height="14" rx="7" fill="url(#brass)"/>
    <circle cx="540" cy="69" r="12" fill="url(#brassx)"/><circle cx="1040" cy="69" r="12" fill="url(#brassx)"/>
    <path d="M556 76 h468 v40 C1000 130 970 104 940 120 C910 134 880 108 850 122 C820 136 790 110 760 124 C730 136 700 110 670 122 C640 134 600 112 556 124 Z" fill="#1e4a2c"/>
    <path d="M556 76 h468 v40 C1000 130 970 104 940 120 C910 134 880 108 850 122 C820 136 790 110 760 124 C730 136 700 110 670 122 C640 134 600 112 556 124 Z" fill="#000" filter="url(#cloth)" opacity=".5"/>
    <path d="M556 118 C600 108 640 134 670 122 C700 110 730 136 760 124 C790 110 820 136 850 122 C880 108 910 134 940 120 C970 104 1000 130 1024 116" stroke="#c9a24a" stroke-width="3" fill="none" opacity=".7"/>`;

  // A bookcase at the right, under the panel.
  const books = (() => {
    let s = `<rect x="1120" y="80" width="420" height="480" fill="#1e120a"/><rect x="1120" y="80" width="420" height="480" fill="#000" filter="url(#woodv)" opacity=".6"/>`;
    const rr = lgsRng(41);
    [110, 230, 350].forEach(y => {
      let x = 1136;
      while (x < 1520) {
        const w = 14 + rr() * 18, h = 70 + rr() * 34;
        const col = ['#4a1a14', '#1d2a1e', '#3a2a14', '#2a1a2a', '#5a3a1a'][Math.floor(rr() * 5)];
        s += `<rect x="${r1(x)}" y="${r1(y + 106 - h)}" width="${r1(w)}" height="${r1(h)}" fill="${col}"/>
          <path d="M${r1(x + 2)} ${r1(y + 116 - h)} h${r1(w - 4)} M${r1(x + 2)} ${r1(y + 96)} h${r1(w - 4)}" stroke="#c09850" stroke-width="1.2" opacity=".5"/>`;
        x += w + 1.5;
      }
      s += `<rect x="1120" y="${y + 106}" width="420" height="12" fill="#2e1c0e"/>`;
    });
    return s;
  })();

  // The writing table: mahogany, with a green leather top, seen from just above.
  const table = `
    <rect y="540" width="${LGS_W}" height="40" fill="#1c0f08"/>
    <path d="M-40 560 H1640 L1700 900 H-100 Z" fill="#3e1a0e"/>
    <path d="M-40 560 H1640 L1700 900 H-100 Z" fill="#000" filter="url(#woodh)" opacity=".85"/>
    <path d="M-40 560 H1640" stroke="#a0684a" stroke-width="2" opacity=".5"/>
    <path d="M30 590 H1570 L1620 900 H-30 Z" fill="#1d3a26"/>
    <path d="M30 590 H1570 L1620 900 H-30 Z" fill="#000" filter="url(#leather)" opacity=".7"/>
    <path d="M30 590 H1570 L1620 900 H-30 Z" fill="url(#lgsleather)"/>
    <path d="M48 600 H1552 L1600 900 M-12 900 L48 600" stroke="#c9a24a" stroke-width="2" fill="none" opacity=".55"/>
    <path d="M60 608 H1540 L1586 900 M2 900 L60 608" stroke="#c9a24a" stroke-width="1" fill="none" opacity=".4"/>`;

  // The strips, two columns, slightly askew, each with a line of her hand.
  const n = strips, rows = Math.ceil(n / 2);
  const stripsSvg = Array.from({ length: n }, (_, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const rr = lgsRng(100 + i);
    const y = rows > 1 ? 628 + row * (176 / (rows - 1)) : 700;
    const sx = 1 + (y - 640) / 900;
    const x = (col ? 590 : 110) + (rr() - .5) * 30;
    const w = 430 * sx, h = 64 * sx, rot = (rr() - .5) * 5;
    let top = `M0 0`, bot = '';
    for (let u = 0; u <= w; u += 14) top += ` L${r1(u)} ${r1((rr() - .5) * 5)}`;
    top += ` L${r1(w + 4)} ${r1(h * .5)}`;
    for (let u = w; u >= 0; u -= 14) bot += ` L${r1(u)} ${r1(h + (rr() - .5) * 6)}`;
    const shape = `${top}${bot} L-4 ${r1(h * .5)} Z`;
    return `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(rot)} ${r1(w / 2)} ${r1(h / 2)})">
      <path d="${shape}" fill="#000" opacity=".55" transform="translate(7 9)" filter="url(#b5)"/>
      <path d="${shape}" fill="#e4d8bc"/>
      <path d="${shape}" fill="#000" filter="url(#paper)" opacity=".45"/>
      <path d="${shape}" fill="url(#lgsstrip)"/>
      <path d="M8 ${r1(h * .72)} H${r1(w - 8)}" stroke="#9aa4b4" stroke-width="1" opacity=".5"/>
      ${lgsScript(24 + rr() * 10, h * .6, w - 60 - rr() * 90, rr, 11 * sx, '#33231a', 1.7 * sx, .85)}
    </g>`;
  }).join('');

  // On the table: the candlestick, inkwell and quill, the sealing wax, the opened envelope, a rose.
  const candle = (() => {
    const x = 140, y = 600;
    return {
      tip: [x, 330],
      svg: `${lgsShadow(150, 606, 90, 16, .8)}
        <path d="M${x - 44} ${y} C${x - 40} ${y - 16} ${x - 14} ${y - 20} ${x - 10} ${y - 34} L${x - 8} ${y - 200} C${x - 18} ${y - 206} ${x - 18} ${y - 216} ${x - 6} ${y - 220} H${x + 6} C${x + 18} ${y - 216} ${x + 18} ${y - 206} ${x + 8} ${y - 200} L${x + 10} ${y - 34} C${x + 14} ${y - 20} ${x + 40} ${y - 16} ${x + 44} ${y} Z" fill="url(#brassx)"/>
        <ellipse cx="${x}" cy="${y - 120}" rx="14" ry="6" fill="url(#brassx)"/><ellipse cx="${x}" cy="${y - 60}" rx="12" ry="5" fill="url(#brassx)"/>
        <ellipse cx="${x}" cy="${y - 220}" rx="26" ry="6" fill="url(#brassx)"/>
        <rect x="${x - 10}" y="${y - 266}" width="20" height="48" fill="url(#wax)"/>
        <ellipse cx="${x}" cy="${y - 266}" rx="10" ry="3" fill="#fff6dc"/>
        <path d="M${x - 10} ${y - 262} q3 14 1 26 q-1 5 2 5 q3 -2 2 -12 q0 -10 3 -18 Z" fill="#f6eedc" opacity=".9"/>
        <path d="M${x} ${y - 266} v-8" stroke="#1a120a" stroke-width="2.2" stroke-linecap="round"/>`,
    };
  })();
  const things = `
    ${candle.svg}
    <g transform="translate(-80 0)">
    <!-- inkwell, quill and a pounce pot -->
    ${lgsShadow(1006, 612, 70, 14, .8)}
    <path d="M960 606 h90 l-6 -10 h-78 Z" fill="url(#brassx)"/>
    <path d="M972 596 V570 Q988 556 1004 570 V596 Z" fill="#101820"/>
    <path d="M976 590 V574" stroke="#6a8aa0" stroke-width="2" opacity=".6"/>
    <rect x="980" y="556" width="16" height="8" fill="url(#brassx)"/>
    <path d="M1016 596 V578 h24 V596 Z" fill="#2a2420"/><ellipse cx="1028" cy="578" rx="12" ry="4" fill="#5a5048"/>
    <path d="M988 560 C1004 520 1030 470 1080 420" stroke="#e4dccb" stroke-width="2.5" fill="none"/>
    <path d="M996 538 C1010 500 1040 454 1084 414 C1076 446 1052 480 1020 520 Z" fill="#f0eadc" opacity=".9"/>
    <path d="M996 538 C1010 500 1040 454 1084 414" stroke="#9a907e" stroke-width="1" fill="none"/>
    </g>
    <!-- the envelope, opened, with its broken seal -->
    <g transform="translate(400 600) rotate(-7)">
      ${lgsShadow(110, 62, 140, 24, .7)}
      <rect width="220" height="120" fill="#d4c6a4" transform="scale(1 .5)"/>
      <g transform="scale(1 .5)">
        <rect width="220" height="120" fill="#000" filter="url(#paper)" opacity=".4"/>
        <path d="M0 0 L110 70 L220 0" fill="none" stroke="#a8977a" stroke-width="2"/>
        <circle cx="110" cy="70" r="18" fill="#8a1414"/>
        <path d="M96 64 l10 -6 l4 12 l10 -8" stroke="#5a0808" stroke-width="2" fill="none"/>
        ${lgsScript(30, 100, 120, lgsRng(7), 8, '#3a2a2a', 1.6, .6)}
      </g>
    </g>
    <!-- sealing wax and a brass seal -->
    <g transform="translate(250 590) rotate(12)">
      <rect x="0" y="-5" width="70" height="10" rx="2" fill="#9a1a1a"/><rect x="0" y="-5" width="70" height="3" fill="#d0504a" opacity=".6"/>
      <path d="M70 -5 l8 2 v6 l-8 2 Z" fill="#2a1a10"/>
    </g>
    <!-- a dried rose and its ribbon -->
    <g transform="translate(830 590) rotate(-14)">
      <path d="M0 0 C40 4 90 2 140 -6" stroke="#3a4a24" stroke-width="3.5" fill="none"/>
      <path d="M50 2 l10 -10 l4 8 Z M96 -2 l12 6 l-10 4 Z" fill="#3a4a24"/>
      <path d="M140 -6 c6 -14 24 -16 30 -4 c8 4 6 18 -6 20 c-10 6 -24 0 -24 -16 Z" fill="#5a1418"/>
      <path d="M146 -6 c6 -8 16 -8 18 0 c-4 6 -12 8 -18 0 Z" fill="#7a2228"/>
      <path d="M40 2 c-10 10 -30 14 -40 30 M40 2 c-4 12 -2 26 10 34" stroke="#a8232f" stroke-width="5" fill="none"/>
    </g>`;

  const base = `
    ${wall}${portrait}${books}${win}${drapes}${table}${things}${stripsSvg}
    ${lgsDark([[candle.tip[0], candle.tip[1], 720, 1, 640], [790, 300, 300, .8, 260], [560, 740, 640, .8, 240], [300, 240, 200, .6], [940, 560, 200, .5]], .9)}
    ${lgsWarm(candle.tip[0], candle.tip[1] + 20, 760, .95, 'warm', 640)}
    ${lgsWarm(candle.tip[0], candle.tip[1], 180, .8, 'warmhot')}
    <ellipse cx="790" cy="480" rx="420" ry="260" fill="url(#cold)" opacity=".45" style="mix-blend-mode:screen"/>
    ${lgsFinish()}`;

  const defs = `
    <pattern id="lgsdamask" width="80" height="120" patternUnits="userSpaceOnUse">${motif}</pattern>
    ${lgsLin('lgsdusk', [[0, '#151d33'], [.5, '#3a4a6e'], [.8, '#8a7a8e'], [1, '#c49a7a']])}
    ${lgsRad('lgsleather', [[0, '#5a8a60', .25], [.6, '#000', 0], [1, '#000', .5]], 'cx=".2" cy=".2" r="1"')}
    ${lgsLin('lgsstrip', [[0, '#000', .25], [.08, '#fff', .08], [.5, '#fff', 0], [.92, '#000', .05], [1, '#000', .3]], 1, 0)}`;

  // Snow drifting past the window, in the live layer.
  const snow = Array.from({ length: 26 }, (_, i) => `<circle class="lg-snow" cx="${r1(640 + rnd() * 300)}" cy="100" r="${r1(1.2 + rnd() * 2)}" fill="#e8eef6" style="animation-delay:-${r1(rnd() * 9)}s;animation-duration:${r1(7 + rnd() * 5)}s" opacity="${r1(.5 + rnd() * .5)}"/>`).join('');
  const over = `
    <clipPath id="lgo-win"><rect x="640" y="112" width="300" height="358"/></clipPath>
    <g clip-path="url(#lgo-win)" opacity=".8">${snow}</g>
    ${lgoFlame(candle.tip[0], candle.tip[1], 1.05, 1.7)}`;
  return { base, over, defs };
}

// ── III. The Cratchits' kitchen on Christmas Day ──────────────
// Everything to count is drawn from the room's counts and nothing else in the room looks
// like it: stars in the window (no snow, no moon), lit candles on the mantelpiece (the
// unlit ones have bare wicks), chestnuts in the pan, apples in the bowl, oranges on the
// cloth, plates on the table. Stars and flames are in the live layer so they shine.
const LGS_STARS = [[88, 290], [214, 286], [138, 318], [258, 322], [110, 394], [236, 400], [150, 424], [200, 340], [92, 336]];
const LGS_PLATES = [[400, 514], [590, 514], [380, 650], [640, 650], [300, 514], [690, 514], [250, 650], [760, 650]];
const LGS_APPLES = [[276, 582], [306, 580], [336, 582], [291, 557], [321, 557], [306, 533]];
const LGS_ORANGES = [[408, 600], [592, 614], [472, 664], [530, 670], [770, 628], [218, 632]];
const LGS_CHESTNUTS = [[920, 746], [950, 746], [980, 746], [935, 727], [965, 727], [890, 746], [1010, 746], [905, 727], [995, 727]];
const lgsCandleX = (i, n) => 790 + ((i + .5) * 280) / n;
const LGS_MANTEL = 386; // the mantelpiece's top, where the candles stand

function lgsTableScene(sc) {
  const c = sc.counts, rnd = lgsRng(51);

  // Limewashed walls under dark beams, and flagstones.
  const room = `
    <rect width="${LGS_W}" height="660" fill="#8a7a5e"/>
    <rect width="${LGS_W}" height="660" fill="#000" filter="url(#plaster)" opacity=".4"/>
    <rect width="${LGS_W}" height="660" fill="#000" filter="url(#stain)" opacity=".45"/>
    <rect width="${LGS_W}" height="660" fill="url(#lgswallshade)"/>
    <rect width="${LGS_W}" height="660" fill="#000" filter="url(#plasterfine)" opacity=".5"/>
    <rect width="${LGS_W}" height="96" fill="#1e140c"/>
    <rect width="${LGS_W}" height="96" fill="#000" filter="url(#woodh)" opacity=".8"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-60 + i * 300} 96 L${-20 + i * 300} 0" stroke="#120b06" stroke-width="44"/>`).join('')}
    <rect y="90" width="${LGS_W}" height="24" fill="#2a1a0e"/><rect y="90" width="${LGS_W}" height="24" fill="#000" filter="url(#woodh)" opacity=".7"/>
    <rect y="112" width="${LGS_W}" height="4" fill="#000" opacity=".5"/>
    ${lgsStones(660, 900)}`;

  // The window: a clear night, with only stars in it.
  const win = `
    <rect x="36" y="240" width="268" height="238" fill="#3a2c1c"/>
    <rect x="54" y="258" width="232" height="202" fill="url(#lgsnight)"/>
    <path d="M54 446 q30 -10 56 -4 q30 -8 60 -2 q40 -10 70 -2 q26 -6 46 0 V460 H54 Z" fill="#cfd8e4" opacity=".6" filter="url(#b2)"/>
    <path d="M170 258 V460 M54 360 H286" stroke="#2a1d10" stroke-width="8"/>
    <path d="M172 258 V460 M54 362 H286" stroke="#7a6040" stroke-width="1.5" opacity=".5"/>
    <rect x="54" y="258" width="232" height="202" fill="none" stroke="#2a1d10" stroke-width="7"/>
    <rect x="26" y="470" width="288" height="20" fill="#4a3420"/><rect x="26" y="470" width="288" height="3" fill="#a08060" opacity=".5"/>
    <!-- holly over the window -->
    ${lgsHolly(170, 232, 1.1, 3)}`;

  // A shelf of jugs and crocks, and copper pans hanging below it.
  const shelf = `
    <rect x="346" y="222" width="360" height="14" fill="#3a2614"/><rect x="346" y="222" width="360" height="3" fill="#8a6440" opacity=".5"/>
    <path d="M370 236 l20 26 M680 236 l-20 26" stroke="#2a1a0e" stroke-width="6"/>
    ${[[380, 52, 30, '#6a5a44'], [430, 64, 26, '#8a7a5a'], [520, 48, 34, '#4a3a2c'], [588, 58, 24, '#7a6a52'], [650, 44, 28, '#5a4a38']].map(([x, h, w, col]) => `
      <path d="M${x - w / 2} 222 C${x - w / 2 - 4} ${222 - h * .6} ${x - w / 3} ${222 - h} ${x} ${222 - h} C${x + w / 3} ${222 - h} ${x + w / 2 + 4} ${222 - h * .6} ${x + w / 2} 222 Z" fill="${col}"/>
      <path d="M${x - w / 4} ${222 - h + 4} C${x - w / 4} ${222 - h * .5} ${x - w / 3} ${222 - h * .3} ${x - w / 3} 220" stroke="#fff" stroke-width="2" opacity=".18" fill="none"/>
      <ellipse cx="${x}" cy="${222 - h}" rx="${w / 3.4}" ry="3" fill="#1a120a"/>`).join('')}
    ${[[420, 300, 38], [520, 310, 46], [622, 296, 34]].map(([x, y, r]) => `
      <path d="M${x} 250 V${y - r}" stroke="#2a1a0e" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="url(#lgscopper)"/>
      <circle cx="${x}" cy="${y}" r="${r - 6}" fill="none" stroke="#5a2a10" stroke-width="2" opacity=".6"/>
      <ellipse cx="${x - r * .3}" cy="${y - r * .35}" rx="${r * .35}" ry="${r * .18}" fill="#ffd0a0" opacity=".35" filter="url(#b3)"/>
      <path d="M${x} ${y + r} v${r * 1.4}" stroke="url(#lgscopperh)" stroke-width="7" stroke-linecap="round"/>`).join('')}`;

  // The chimney breast in brick, the mantelpiece with its candles and holly, the fire, the hearth.
  const n = sc.candles.length;
  const candles = sc.candles.map((lit, i) => {
    const x = lgsCandleX(i, n), h = 46 + ((i * 7) % 3) * 6;
    return lgsCandle(x, LGS_MANTEL, { h, w: 13, dish: 17, lit }).svg;
  }).join('');
  const chimney = `
    <rect x="760" y="116" width="330" height="544" fill="#5a3022"/>
    <rect x="760" y="116" width="330" height="544" fill="url(#lgsbrick)"/>
    <rect x="760" y="116" width="330" height="544" fill="#000" filter="url(#stone)" opacity=".6"/>
    <rect x="760" y="116" width="330" height="544" fill="url(#lgschimshade)"/>
    <!-- the opening and fire-back -->
    <path d="M840 660 V510 Q920 466 1000 510 V660 Z" fill="#0c0806"/>
    <path d="M840 660 V510 Q920 466 1000 510 V660 Z" fill="url(#lgssoot2)"/>
    <path d="M840 510 Q920 466 1000 510" stroke="#2a1610" stroke-width="10" fill="none"/>
    <!-- a crane and kettle over the fire -->
    <path d="M852 516 V610 M852 526 H950 M852 566 L940 526" stroke="#14100c" stroke-width="5" fill="none"/>
    <path d="M946 526 V548" stroke="#14100c" stroke-width="3"/>
    <path d="M916 574 C916 548 976 548 976 574 C976 598 916 598 916 574 Z" fill="#17130f"/>
    <path d="M920 566 C930 556 950 554 962 558" stroke="#6a5a48" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M976 568 l18 -10" stroke="#17130f" stroke-width="6"/>
    <path d="M928 554 C928 538 964 538 964 554" stroke="#17130f" stroke-width="3" fill="none"/>
    <!-- grate and coals -->
    <path d="M862 640 h116 l-8 20 h-100 Z" fill="#100c09"/>
    ${Array.from({ length: 16 }, () => `<circle cx="${r1(872 + rnd() * 96)}" cy="${r1(636 + rnd() * 10)}" r="${r1(6 + rnd() * 6)}" fill="#1c1410"/>`).join('')}
    <!-- the mantel -->
    <rect x="740" y="386" width="370" height="20" fill="#3a2414"/>
    <rect x="740" y="386" width="370" height="20" fill="#000" filter="url(#woodh)" opacity=".7"/>
    <rect x="740" y="386" width="370" height="3" fill="#a07850" opacity=".6"/>
    <path d="M752 406 h346 l-8 12 h-330 Z" fill="#24160c"/>
    ${candles}
    <path d="M744 412 C790 428 830 410 870 424 C910 436 950 412 990 424 C1030 436 1070 414 1106 422" stroke="#1e3a1e" stroke-width="12" fill="none"/>
    ${[780, 850, 930, 1010, 1080].map((x, i) => lgsHolly(x, 420 + (i % 2) * 4, .55, 2 + (i % 2), false)).join('')}
    <!-- hearth -->
    <path d="M790 660 H1060 L1110 800 H740 Z" fill="#4a443c"/>
    <path d="M790 660 H1060 L1110 800 H740 Z" fill="#000" filter="url(#stone)" opacity=".7"/>
    <path d="M790 660 H1060" stroke="#8a8070" stroke-width="2" opacity=".5"/>`;

  // The chestnut pan before the fire.
  const nuts = LGS_CHESTNUTS.slice(0, c.chestnuts).sort((a, b) => a[1] - b[1]).map(([x, y]) => `
    <ellipse cx="${x + 1}" cy="${y + 4}" rx="13" ry="7" fill="#000" opacity=".6" filter="url(#b1)"/>
    <path d="M${x - 13} ${y + 2} C${x - 14} ${y - 8} ${x - 4} ${y - 12} ${x + 2} ${y - 11} C${x + 10} ${y - 10} ${x + 14} ${y - 4} ${x + 13} ${y + 2} C${x + 10} ${y + 7} ${x - 10} ${y + 7} ${x - 13} ${y + 2} Z" fill="url(#lgsnut)"/>
    <path d="M${x - 9} ${y + 3} C${x - 4} ${y + 6} ${x + 5} ${y + 6} ${x + 9} ${y + 3}" stroke="#a07a50" stroke-width="2.4" fill="none" opacity=".6"/>
    <path d="M${x - 4} ${y - 8} C${x - 1} ${y - 4} ${x + 1} ${y - 4} ${x + 4} ${y - 8}" stroke="#f0d8a8" stroke-width="2" fill="none" opacity=".75"/>
    <path d="M${x - 1} ${y - 4} q2 -5 5 -6" stroke="#f0d8a8" stroke-width="1.4" fill="none" opacity=".6"/>
    <ellipse cx="${x - 6}" cy="${y - 5}" rx="3.5" ry="1.8" fill="#fff" opacity=".4"/>`).join('');
  const pan = `
    <path d="M1036 738 L1130 704" stroke="#17130f" stroke-width="9" stroke-linecap="round"/>
    ${lgsShadow(952, 760, 140, 26, .9)}
    <ellipse cx="950" cy="742" rx="104" ry="32" fill="#14110e"/>
    <ellipse cx="950" cy="737" rx="100" ry="29" fill="#2a2520"/>
    <ellipse cx="950" cy="739" rx="90" ry="24" fill="#0e0c0a"/>
    ${Array.from({ length: 22 }, () => `<circle cx="${r1(880 + rnd() * 140)}" cy="${r1(730 + rnd() * 18)}" r="1.6" fill="#ff8a30" opacity=".35"/>`).join('')}
    <path d="M852 732 A100 29 0 0 1 1048 732" stroke="#5a5048" stroke-width="2" fill="none" opacity=".6"/>
    ${nuts}`;

  // The table, under a white cloth, set for dinner.
  const plates = LGS_PLATES.slice(0, c.plates).sort((a, b) => a[1] - b[1]).map(([x, y]) => `
    <ellipse cx="${x + 3}" cy="${y + 6}" rx="40" ry="12" fill="#000" opacity=".25" filter="url(#b3)"/>
    <ellipse cx="${x}" cy="${y}" rx="40" ry="13" fill="#e8e4da"/>
    <ellipse cx="${x}" cy="${y}" rx="40" ry="13" fill="none" stroke="#2c4f8a" stroke-width="3"/>
    <ellipse cx="${x}" cy="${y + 1}" rx="25" ry="7.5" fill="#d8d2c4" stroke="#6a86b4" stroke-width="1.4"/>
    <path d="M${x - 30} ${y - 6} A40 13 0 0 1 ${x + 18} ${y - 12}" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>
    <path d="M${x + 48} ${y - 6} l4 18 M${x - 48} ${y - 6} l-4 18" stroke="#b8b0a0" stroke-width="2.5" stroke-linecap="round"/>`).join('');
  const apples = LGS_APPLES.slice(0, c.apples).sort((a, b) => a[1] - b[1]).map(([x, y]) => `
    <circle cx="${x}" cy="${y}" r="13.5" fill="url(#lgsapple)"/>
    <path d="M${x} ${y - 11} c0 -5 2 -8 4 -9" stroke="#3a2a14" stroke-width="2" fill="none"/>
    <ellipse cx="${x - 5}" cy="${y - 5}" rx="4" ry="2.6" fill="#fff" opacity=".5"/>`).join('');
  const oranges = LGS_ORANGES.slice(0, c.oranges).sort((a, b) => a[1] - b[1]).map(([x, y]) => `
    <ellipse cx="${x + 2}" cy="${y + 12}" rx="17" ry="5" fill="#000" opacity=".35" filter="url(#b2)"/>
    <circle cx="${x}" cy="${y}" r="15" fill="url(#lgsorange)"/>
    <circle cx="${x}" cy="${y}" r="15" fill="#000" filter="url(#cloth)" opacity=".25"/>
    <circle cx="${x + 3}" cy="${y - 13}" r="2" fill="#3a4a1a"/>
    <ellipse cx="${x - 5}" cy="${y - 6}" rx="4.5" ry="3" fill="#fff" opacity=".45"/>`).join('');
  const chairs = [[380, 360], [660, 360]].map(([x, y]) => `
    <path d="M${x - 50} 500 V${y} M${x + 50} 500 V${y}" stroke="#2a1a0e" stroke-width="9"/>
    <path d="M${x - 52} ${y} Q${x} ${y - 16} ${x + 52} ${y}" stroke="#2a1a0e" stroke-width="14" fill="none"/>
    ${[-24, 0, 24].map(dx => `<path d="M${x + dx} ${y + 4} V500" stroke="#24160c" stroke-width="6"/>`).join('')}
    <path d="M${x - 48} ${y + 50} H${x + 48}" stroke="#24160c" stroke-width="6"/>`).join('');
  const table = `
    ${chairs}
    ${lgsShadow(490, 850, 420, 40, .9)}
    <path d="M190 740 L180 860 M800 740 L810 860" stroke="#1d1209" stroke-width="16"/>
    <!-- the cloth: top, and its drop with folds -->
    <path d="M220 490 H760 L822 676 H158 Z" fill="#e6e0d2"/>
    <path d="M220 490 H760 L822 676 H158 Z" fill="#000" filter="url(#cloth)" opacity=".35"/>
    <path d="M220 490 H760 L822 676 H158 Z" fill="url(#lgsclothtop)"/>
    <path d="M158 676 H822 L828 760 C760 770 700 756 640 768 C580 778 520 760 460 770 C400 780 340 760 280 770 C230 776 190 764 152 762 Z" fill="#d8d0be"/>
    <path d="M158 676 H822 L828 760 C760 770 700 756 640 768 C580 778 520 760 460 770 C400 780 340 760 280 770 C230 776 190 764 152 762 Z" fill="url(#lgsclothdrop)"/>
    ${[230, 320, 410, 500, 590, 680, 770].map(x => `<path d="M${x} 680 C${x - 4} 710 ${x + 6} 740 ${x} 768" stroke="#8a8270" stroke-width="5" fill="none" opacity=".35" filter="url(#b3)"/>`).join('')}
    <path d="M158 676 H822" stroke="#fff" stroke-width="2" opacity=".5"/>
    ${plates}
    <!-- the bowl of apples -->
    ${apples}
    <path d="M246 584 C252 618 360 618 366 584 Z" fill="url(#lgsbowl)"/>
    <ellipse cx="306" cy="584" rx="60" ry="9" fill="none" stroke="#8a6a40" stroke-width="2.5"/>
    <path d="M286 616 h40 l4 8 h-48 Z" fill="#4a3018"/>
    <!-- the goose on its platter -->
    <ellipse cx="503" cy="596" rx="92" ry="26" fill="#000" opacity=".25" filter="url(#b3)"/>
    <ellipse cx="500" cy="588" rx="92" ry="26" fill="#ece6d8"/>
    <ellipse cx="500" cy="588" rx="92" ry="26" fill="none" stroke="#2c4f8a" stroke-width="3"/>
    <path d="M438 584 C434 548 470 536 500 542 C528 534 566 546 564 578 C560 600 444 604 438 584 Z" fill="url(#lgsgoose)"/>
    <path d="M454 560 C470 548 500 546 520 552" stroke="#f8d8a0" stroke-width="4" fill="none" opacity=".55" filter="url(#b1)"/>
    <path d="M556 562 l22 -10 M558 572 l24 -2" stroke="#7a4a1a" stroke-width="7" stroke-linecap="round"/>
    <path d="M576 552 l6 -3 M580 570 l6 0" stroke="#f0e8d8" stroke-width="5" stroke-linecap="round"/>
    <!-- the pudding, with its holly -->
    <ellipse cx="684" cy="600" rx="54" ry="15" fill="#e6e0d4"/>
    <ellipse cx="684" cy="600" rx="54" ry="15" fill="none" stroke="#2c4f8a" stroke-width="2.5"/>
    <path d="M644 598 C640 556 728 556 724 598 C712 606 656 606 644 598 Z" fill="url(#lgspudding)"/>
    <path d="M650 576 C660 560 708 558 718 576 C710 584 700 576 692 586 C686 576 676 586 670 578 C662 588 656 580 650 576 Z" fill="#f2ead8"/>
    ${lgsHolly(684, 560, .55, 3, false)}
    ${oranges}`;

  // Tiny Tim's crutch, leaning on the chimney breast.
  const crutch = `
    ${lgsShadow(744, 744, 30, 6, .7)}
    <g transform="rotate(-6 740 742)">
      <path d="M728 470 h28" stroke="#5a3a1e" stroke-width="9" stroke-linecap="round"/>
      <path d="M732 472 L738 600 M752 472 L744 600" stroke="#6a4424" stroke-width="6"/>
      <path d="M736 600 h10 L742 742" stroke="#6a4424" stroke-width="8" stroke-linejoin="round"/>
      <path d="M734 540 h16" stroke="#5a3a1e" stroke-width="6"/>
      <path d="M735 474 L739 598" stroke="#c09060" stroke-width="1.5" opacity=".5"/>
      <rect x="737" y="736" width="10" height="8" fill="#1a120a"/>
    </g>`;

  const base = `
    ${room}${win}${shelf}${chimney}${pan}${crutch}${table}
    ${lgsDark([[920, 560, 560, 1, 460], [925, 320, 360, .95, 160], [490, 600, 560, .95, 260], [170, 360, 220, .6], [950, 740, 220, .8, 110]], .8)}
    ${lgsWarm(920, 580, 620, .95, 'warm', 480)}
    ${lgsWarm(920, 320, 420, .6, 'warm', 180)}
    ${lgsWarm(500, 600, 520, .5, 'warm', 260)}
    ${lgsFinish()}`;

  const defs = `
    <pattern id="lgsbrick" width="60" height="28" patternUnits="userSpaceOnUse">
      <rect width="60" height="28" fill="#2a160e"/>
      <rect x="1" y="1" width="56" height="12" fill="#6a3a28"/><rect x="-29" y="15" width="56" height="12" fill="#5e3222"/><rect x="31" y="15" width="56" height="12" fill="#734030"/>
    </pattern>
    ${lgsLin('lgswallshade', [[0, '#000', .35], [.5, '#000', 0], [.9, '#000', .1], [1, '#000', .45]])}
    ${lgsLin('lgsnight', [[0, '#060a18'], [.7, '#101a34'], [1, '#1e2a48']])}
    ${lgsLin('lgschimshade', [[0, '#000', .5], [.15, '#000', .1], [.85, '#000', .15], [1, '#000', .6]], 1, 0)}
    ${lgsLin('lgssoot2', [[0, '#000', .9], [.6, '#2a120a', .3], [1, '#8a3a10', .5]])}
    ${lgsRad('lgscopper', [[0, '#f0a070'], [.5, '#b0582a'], [.85, '#6a2a10'], [1, '#3a1608']], 'cx=".4" cy=".35" r=".7"')}
    ${lgsLin('lgscopperh', [[0, '#3a1608'], [.5, '#c06a3a'], [1, '#3a1608']], 1, 0)}
    ${lgsRad('lgsnut', [[0, '#9a5026'], [.5, '#5a260e'], [1, '#200c06']], 'cx=".4" cy=".3" r=".75"')}
    ${lgsRad('lgsapple', [[0, '#e8503a'], [.45, '#b0202a'], [.85, '#6a0e16'], [1, '#3a060a']], 'cx=".38" cy=".35" r=".7"')}
    ${lgsRad('lgsorange', [[0, '#ffc060'], [.45, '#f08a20'], [.85, '#b04a0a'], [1, '#6a2806']], 'cx=".38" cy=".35" r=".7"')}
    ${lgsRad('lgsgoose', [[0, '#e8a860'], [.45, '#a8602a'], [.85, '#5a2a0e'], [1, '#2a1206']], 'cx=".4" cy=".3" r=".75"')}
    ${lgsRad('lgspudding', [[0, '#6a3a22'], [.5, '#3a1a0e'], [1, '#160804']], 'cx=".4" cy=".35" r=".75"')}
    ${lgsLin('lgsbowl', [[0, '#5a8ab8'], [.5, '#2c4f8a'], [1, '#14284a']])}
    ${lgsLin('lgsclothtop', [[0, '#000', .25], [.4, '#fff', 0], [1, '#000', .05]])}
    ${lgsLin('lgsclothdrop', [[0, '#000', .05], [1, '#000', .35]])}`;

  // Live: the stars (each twinkles but never goes out), the candle flames, the fire.
  const stars = LGS_STARS.slice(0, c.stars).map(([x, y], i) => `<g transform="translate(${x} ${y})">
      <circle r="16" fill="#cfe0ff" opacity=".25" filter="url(#lgo-blur6)"/>
      <g class="lg-twinkle" style="animation-delay:-${r1(i * .7)}s"><path d="M0 -11 L1.6 -1.6 L11 0 L1.6 1.6 L0 11 L-1.6 1.6 L-11 0 L-1.6 -1.6 Z" fill="#fffef4"/></g>
      <circle r="3" fill="#fff"/></g>`).join('');
  const flames = sc.candles.map((lit, i) => {
    if (!lit) return '';
    const x = lgsCandleX(i, n), h = 46 + ((i * 7) % 3) * 6;
    return lgoFlame(x, LGS_MANTEL - 10 - h - 8, .62, .55, i * .37);
  }).join('');
  const over = `${stars}${lgoFire(920, 640, 110, 80, 5)}${flames}`;
  return { base, over, defs };
}

// A sprig of holly: leaves and berries.
function lgsHolly(x, y, s = 1, berries = 3, wide = true) {
  const leaf = (a, flip) => `<path transform="rotate(${a}) scale(${flip ? -1 : 1} 1)" d="M0 0 C6 -4 10 -2 14 -6 C15 -2 19 -1 22 -4 C22 0 26 2 30 0 C26 6 22 10 14 10 C10 8 4 6 0 0 Z" fill="#1a3a1c" stroke="#0c200e" stroke-width="1"/>
    <path transform="rotate(${a}) scale(${flip ? -1 : 1} 1)" d="M2 1 C10 3 18 4 26 2" stroke="#4a7a4a" stroke-width="1" fill="none" opacity=".6"/>`;
  const angles = wide ? [[-160, 0], [-110, 0], [-20, 0], [-70, 1], [10, 1], [200, 1]] : [[-150, 0], [-30, 0], [-90, 1]];
  return `<g transform="translate(${x} ${y}) scale(${s})">${angles.map(([a, f]) => leaf(a, f)).join('')}
    ${[[-5, 2], [5, 3], [0, -5]].slice(0, berries).map(([bx, by]) => `<circle cx="${bx}" cy="${by}" r="5" fill="#b0141e"/><circle cx="${bx - 1.5}" cy="${by - 1.5}" r="1.5" fill="#ff9a9a" opacity=".7"/>`).join('')}</g>`;
}

// Flagstones from y0 down to y1, in perspective toward the vanishing point vp.
function lgsStones(y0, y1, color = '#4a4238', seed = 61, vp = [560, 380]) {
  const rnd = lgsRng(seed);
  const f = y => (y - vp[1]) / (y0 - vp[1]);
  const sx = (u, y) => vp[0] + (u - vp[0]) * f(y);
  let s = `<rect y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="${color}"/><rect y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="#000" filter="url(#stone)" opacity=".9"/>`;
  let prev = y0;
  for (let k = 1; k <= 5; k++) {
    const y = y0 + (y1 - y0) * Math.pow(k / 5, 1.4);
    let u = -400 - rnd() * 150;
    while (sx(u, prev) < LGS_W + 50) {
      const w = 150 + rnd() * 110;
      const pts = [[sx(u, prev), prev], [sx(u + w, prev), prev], [sx(u + w, y), y], [sx(u, y), y]];
      s += `<path d="M${pts.map(p => `${r1(p[0])} ${r1(p[1])}`).join(' L')} Z" fill="${rnd() < .5 ? '#000' : '#9a8a74'}" opacity="${r1(.05 + rnd() * .14)}"/>`;
      s += `<path d="M${r1(pts[0][0])} ${r1(prev)} L${r1(pts[3][0])} ${r1(y)}" stroke="#16120c" stroke-width="${r1(1.5 + (y - prev) * .04)}"/>`;
      u += w;
    }
    s += `<path d="M0 ${r1(y)} H${LGS_W}" stroke="#16120c" stroke-width="${r1(2 + (y - prev) * .04)}"/><path d="M0 ${r1(y + 2)} H${LGS_W}" stroke="#9a8a74" stroke-width="1" opacity=".2"/>`;
    prev = y;
  }
  return s;
}

// ── IV. Scrooge's bedchamber, and the last ghost ─────────────
// The ghost stands at the left; its arm turns to point at each sign as the TV lights it.
// The six signs sit about the room: the bed, the candle on the nightstand, a grave seen
// through the window, the clock on the mantel, Tiny Tim's crutch, and coins on a table.
// Each sign's halo and number are in the live layer (.lg-sign[data-sign] > .lg-halo, .lg-num).
const LGS_SHOULDER = [250, 392];
const LGS_SIGNS = {
  bed: { at: [512, 420], halo: [170, 240], num: [512, 272] },
  candle: { at: [716, 470], halo: [70, 80], num: [646, 478] },
  grave: { at: [780, 356], halo: [78, 84], num: [780, 292] },
  clock: { at: [1000, 380], halo: [72, 78], num: [916, 396] },
  crutch: { at: [888, 600], halo: [58, 150], num: [888, 430] },
  coins: { at: [650, 768], halo: [120, 60], num: [650, 690] },
};
// The arm's angle, in degrees, to point from the shoulder at a sign.
const lgsArmAngle = id => {
  const t = LGS_SIGNS[id];
  if (!t) return 8;
  return Math.atan2(t.at[1] - LGS_SHOULDER[1], t.at[0] - LGS_SHOULDER[0]) * 180 / Math.PI;
};

function lgsGhostScene(signs) {
  const rnd = lgsRng(71);
  const walls = `
    <rect width="${LGS_W}" height="660" fill="#24180f"/>
    <rect width="${LGS_W}" height="660" fill="#000" filter="url(#woodv)" opacity=".7"/>
    ${Array.from({ length: 10 }, (_, i) => {
      const x = 10 + i * 170;
      return `<rect x="${x}" y="120" width="150" height="300" fill="#1c120a" stroke="#0c0704" stroke-width="4"/>
        <path d="M${x} 420 V120 H${x + 150}" stroke="#5a3e24" stroke-width="2" fill="none" opacity=".45"/>
        <rect x="${x}" y="450" width="150" height="170" fill="#1c120a" stroke="#0c0704" stroke-width="4"/>
        <path d="M${x} 620 V450 H${x + 150}" stroke="#5a3e24" stroke-width="2" fill="none" opacity=".45"/>`;
    }).join('')}
    <rect y="428" width="${LGS_W}" height="14" fill="#2e1e10"/><rect y="428" width="${LGS_W}" height="3" fill="#7a5a3a" opacity=".5"/>
    <rect y="96" width="${LGS_W}" height="16" fill="#2e1e10"/>
    <rect y="636" width="${LGS_W}" height="24" fill="#120a05"/>
    ${lgsFloor(660, 900, { color: '#2a1c10', vp: [560, 400], seed: 9 })}`;

  // The window onto the churchyard, the grave lit by the moon.
  const win = `<g transform="translate(0 50)">
    <rect x="676" y="128" width="208" height="290" fill="#120c06"/>
    <rect x="690" y="140" width="180" height="264" fill="url(#lgsmoon)"/>
    <circle cx="830" cy="176" r="20" fill="#eef2f8" filter="url(#b1)"/>
    <circle cx="830" cy="176" r="80" fill="#a8bcd8" opacity=".18" filter="url(#b12)"/>
    <path d="M700 240 C706 210 716 196 712 170 M712 200 C724 190 730 186 744 186 M708 222 C696 214 692 206 694 196" stroke="#0a0e16" stroke-width="4" fill="none"/>
    <path d="M690 360 C740 350 800 352 870 346 V404 H690 Z" fill="#0c111a"/>
    <path d="M690 360 C740 350 800 352 870 346" stroke="#c8d4e6" stroke-width="4" fill="none" opacity=".6"/>
    <path d="M756 360 V290 Q780 266 804 290 V360 Z" fill="#5a6474"/>
    <path d="M756 360 V290 Q780 266 804 290 V360 Z" fill="#000" filter="url(#stone)" opacity=".8"/>
    <path d="M758 292 Q780 270 802 292" stroke="#d8e2f0" stroke-width="3" fill="none" opacity=".7"/>
    <path d="M780 296 V336 M768 308 H792" stroke="#20262e" stroke-width="4"/>
    <path d="M740 362 C760 356 800 356 822 362" stroke="#d8e2f0" stroke-width="5" opacity=".7"/>
    ${[700, 716, 836, 852, 866].map(x => `<path d="M${x} 404 V368 l-3 -6 l3 -4 l3 4 l-3 6" stroke="#0a0e16" stroke-width="2.5" fill="none"/>`).join('')}
    <path d="M690 376 H870" stroke="#0a0e16" stroke-width="2"/>
    <path d="M780 140 V404 M690 272 H870" stroke="#120c06" stroke-width="7"/>
    <rect x="690" y="140" width="180" height="264" fill="none" stroke="#1c120a" stroke-width="7"/>
    <rect x="666" y="410" width="228" height="16" fill="#2e1e10"/></g>`;

  // The four-poster, its curtains drawn back.
  const bed = `
    ${lgsShadow(520, 660, 260, 30, .9)}
    <!-- back posts -->
    <rect x="404" y="150" width="12" height="470" fill="#140c06"/><rect x="616" y="150" width="12" height="470" fill="#140c06"/>
    <!-- headboard -->
    <path d="M404 470 V300 Q516 270 628 300 V470 Z" fill="#2a1a0c"/>
    <path d="M404 470 V300 Q516 270 628 300 V470 Z" fill="#000" filter="url(#woodv)" opacity=".7"/>
    <path d="M420 460 V314 Q516 290 612 314 V460" stroke="#5a3e24" stroke-width="2" fill="none" opacity=".5"/>
    <!-- mattress, pillows, coverlet -->
    <path d="M380 500 H650 V560 H380 Z" fill="#d8d0c0"/>
    <path d="M414 470 C410 446 470 440 490 452 C494 472 470 486 420 484 Z" fill="#e8e2d6"/>
    <path d="M492 466 C490 444 554 440 572 452 C576 472 550 484 500 482 Z" fill="#e4ddd0"/>
    <path d="M378 496 C420 482 600 478 654 492 L660 600 C600 612 440 612 372 600 Z" fill="#4a0e12"/>
    <path d="M378 496 C420 482 600 478 654 492 L660 600 C600 612 440 612 372 600 Z" fill="#000" filter="url(#cloth)" opacity=".5"/>
    <path d="M378 496 C420 482 600 478 654 492 L660 600 C600 612 440 612 372 600 Z" fill="url(#lgscover)"/>
    <path d="M378 496 C420 482 600 478 654 492 L655 508 C600 496 420 498 377 512 Z" fill="#ddd4c2"/>
    <path d="M377 512 C420 498 600 496 655 508" stroke="#8a7a66" stroke-width="2" fill="none" opacity=".6"/>
    ${[430, 490, 550, 610].map(x => `<path d="M${x} 508 C${x - 6} 540 ${x + 6} 570 ${x - 2} 604" stroke="#000" stroke-width="7" fill="none" opacity=".35" filter="url(#b3)"/>`).join('')}
    <!-- front posts, canopy and curtains -->
    <rect x="366" y="140" width="18" height="500" fill="url(#lgspost)"/><rect x="646" y="140" width="18" height="500" fill="url(#lgspost)"/>
    <ellipse cx="375" cy="540" rx="14" ry="8" fill="url(#lgspost)"/><ellipse cx="655" cy="540" rx="14" ry="8" fill="url(#lgspost)"/>
    <path d="M352 140 H678 V186 C640 196 600 180 560 194 C520 206 480 180 440 194 C410 204 380 190 352 196 Z" fill="#4a1012"/>
    <path d="M352 140 H678 V186 C640 196 600 180 560 194 C520 206 480 180 440 194 C410 204 380 190 352 196 Z" fill="#000" filter="url(#cloth)" opacity=".5"/>
    <path d="M352 186 C380 190 410 204 440 194 C480 180 520 206 560 194 C600 180 640 196 678 186" stroke="#b08a40" stroke-width="3" fill="none" opacity=".6"/>
    <rect x="344" y="126" width="342" height="16" fill="#2a1a0c"/>
    ${[[352, 1], [678, -1]].map(([x, d]) => `
      <path d="M${x} 196 C${x + d * 40} 300 ${x + d * 20} 360 ${x + d * 6} 420 C${x + d * 30} 470 ${x + d * 20} 560 ${x + d * 34} 630 L${x - d * 6} 630 L${x - d * 6} 196 Z" fill="#4a1214"/>
      <path d="M${x} 196 C${x + d * 40} 300 ${x + d * 20} 360 ${x + d * 6} 420 C${x + d * 30} 470 ${x + d * 20} 560 ${x + d * 34} 630 L${x - d * 6} 630 L${x - d * 6} 196 Z" fill="#000" filter="url(#cloth)" opacity=".5"/>
      <path d="M${x + d * 8} 200 C${x + d * 26} 300 ${x + d * 12} 360 ${x + d * 4} 420" stroke="#000" stroke-width="6" fill="none" opacity=".4" filter="url(#b3)"/>
      <path d="M${x + d * 2} 420 h${d * 14}" stroke="#b08a40" stroke-width="5"/>`).join('')}`;

  // The nightstand and its candle (lit: its flame is live).
  const candle = lgsCandle(716, 560, { h: 52, w: 16, dish: 24 });
  const stand = `
    ${lgsShadow(716, 680, 80, 12, .8)}
    <rect x="672" y="560" width="88" height="110" fill="#24160a"/>
    <rect x="672" y="560" width="88" height="110" fill="#000" filter="url(#woodv)" opacity=".7"/>
    <rect x="666" y="552" width="100" height="12" fill="#3a2414"/>
    <rect x="684" y="580" width="64" height="30" fill="none" stroke="#0c0704" stroke-width="2.5"/><circle cx="716" cy="595" r="3" fill="url(#brassx)"/>
    ${candle.svg}`;

  // The chimney corner: the cold grate, the mantel and its clock; the crutch by the wall.
  const fire = `
    <rect x="924" y="300" width="176" height="360" fill="#2a2420"/>
    <rect x="924" y="300" width="176" height="360" fill="#000" filter="url(#stone)" opacity=".8"/>
    <path d="M960 660 V500 Q1012 470 1064 500 V660 Z" fill="#0a0806"/>
    <path d="M970 640 h84 l-6 18 h-72 Z" fill="#100c09"/>
    ${Array.from({ length: 10 }, () => `<circle cx="${r1(980 + rnd() * 64)}" cy="${r1(638 + rnd() * 8)}" r="${r1(4 + rnd() * 5)}" fill="#1a1410"/>`).join('')}
    <rect x="910" y="420" width="204" height="18" fill="#2e2a24"/><rect x="910" y="420" width="204" height="3" fill="#8a8070" opacity=".5"/>
    <!-- the bracket clock -->
    ${lgsShadow(1004, 422, 50, 6, .7)}
    <path d="M964 420 V352 Q1000 322 1036 352 V420 Z" fill="#2a160c"/>
    <path d="M964 420 V352 Q1000 322 1036 352 V420 Z" fill="#000" filter="url(#woodv)" opacity=".6"/>
    <circle cx="1000" cy="378" r="25" fill="url(#brassx)"/>
    <circle cx="1000" cy="378" r="21" fill="#e8e0cc"/>
    ${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<path d="M${r1(1000 + 17 * Math.sin(a))} ${r1(378 - 17 * Math.cos(a))} L${r1(1000 + 20 * Math.sin(a))} ${r1(378 - 20 * Math.cos(a))}" stroke="#1a120a" stroke-width="1.6"/>`; }).join('')}
    <path d="M1000 378 L1000 362 M1000 378 L1010 383" stroke="#1a120a" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M992 332 Q1000 320 1008 332" stroke="url(#brass)" stroke-width="4" fill="none"/>
    <rect x="960" y="414" width="80" height="8" fill="url(#brassx)"/>`;
  const crutch = `
    ${lgsShadow(892, 726, 34, 7, .8)}
    <g transform="rotate(5 888 726)">
      <path d="M872 462 h32" stroke="#5a3a1e" stroke-width="10" stroke-linecap="round"/>
      <path d="M877 464 L884 610 M899 464 L890 610" stroke="#6a4424" stroke-width="7"/>
      <path d="M882 610 h12 L889 724" stroke="#6a4424" stroke-width="9" stroke-linejoin="round"/>
      <path d="M880 540 h18" stroke="#5a3a1e" stroke-width="7"/>
      <path d="M879 466 L885 606" stroke="#c09060" stroke-width="1.5" opacity=".5"/>
      <rect x="884" y="718" width="11" height="9" fill="#1a120a"/>
    </g>`;

  // A small round table in front, with coins.
  const coins = `
    ${lgsShadow(652, 860, 150, 22, .9)}
    <path d="M640 790 V870 M600 870 H690" stroke="#1d1209" stroke-width="12" stroke-linecap="round"/>
    <ellipse cx="650" cy="790" rx="130" ry="34" fill="#1c1008"/>
    <ellipse cx="650" cy="782" rx="130" ry="34" fill="#3a2212"/>
    <ellipse cx="650" cy="782" rx="130" ry="34" fill="#000" filter="url(#woodh)" opacity=".7"/>
    <ellipse cx="650" cy="782" rx="130" ry="34" fill="none" stroke="#7a5030" stroke-width="1.5" opacity=".5"/>
    ${[0, 1, 2, 3, 4, 5].map(k => `<ellipse cx="626" cy="${778 - k * 5}" rx="16" ry="6" fill="#5a3c10"/><ellipse cx="626" cy="${776 - k * 5}" rx="16" ry="6" fill="url(#brassx)"/>`).join('')}
    ${[[662, 786], [690, 776], [676, 796], [598, 794], [712, 792]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 2}" rx="13" ry="5" fill="#3d280a"/><ellipse cx="${x}" cy="${y}" rx="13" ry="5" fill="url(#brassx)"/><ellipse cx="${x}" cy="${y}" rx="8" ry="2.8" fill="none" stroke="#7a5418" stroke-width="1"/>`).join('')}
    <path d="M700 770 C720 760 740 768 744 778 C730 784 712 782 700 770 Z" fill="#3a2a1a"/>`;

  const base = `
    ${walls}${win}${fire}${bed}${stand}${crutch}${coins}
    ${lgsDark([[780, 330, 260, .9], [716, 480, 280, .95, 240], [512, 430, 300, .8, 320], [1000, 380, 150, .8], [888, 600, 150, .75, 200], [650, 780, 220, .85, 120], [230, 520, 320, .4, 420]], .9, '#020306')}
    <path d="M690 454 L870 454 L1000 900 L420 900 Z" fill="#8aa0c0" opacity=".08" filter="url(#b20)" style="mix-blend-mode:screen"/>
    ${lgsWarm(716, 476, 300, .85, 'warm', 260)}
    ${lgsWarm(716, 470, 90, .7, 'warmhot')}
    <ellipse cx="780" cy="350" rx="240" ry="260" fill="url(#cold)" opacity=".6" style="mix-blend-mode:screen"/>
    ${lgsFinish()}`;

  const defs = `
    ${lgsLin('lgsmoon', [[0, '#0a1222'], [.6, '#1e2c48'], [1, '#34466a']])}
    ${lgsLin('lgspost', [[0, '#0e0804'], [.4, '#4a2e18'], [.55, '#6a4424'], [1, '#0e0804']], 1, 0)}
    ${lgsLin('lgscover', [[0, '#000', .1], [.25, '#000', .35], [1, '#000', .7]])}`;

  // The live layer: the ghost and its arm, mist, the candle flame, and the signs' halos.
  const [sx, sy] = LGS_SHOULDER;
  const GH = 'M200 166 C150 168 120 216 118 276 C116 330 90 386 80 470 C66 590 46 720 26 890 H372 C352 720 326 600 312 480 C300 400 282 320 274 264 C266 206 244 166 200 166 Z';
  const ghost = `
    <g class="lg-ghost">
      <g class="lg-mist"><ellipse cx="200" cy="880" rx="260" ry="40" fill="#8a9aa8" opacity=".1" filter="url(#lgo-blur14)"/></g>
      <g mask="url(#lgo-fade)">
        <path d="${GH}" fill="#06080b"/>
        <path d="${GH}" fill="url(#lgo-shroud)"/>
        ${[[150, 360, 120, 880, 26], [200, 330, 206, 880, 20], [250, 360, 290, 880, 24], [110, 480, 70, 880, 18]].map(([x0, y0, x1, y1, w]) => `<path d="M${x0} ${y0} C${x0 - 8} ${(y0 + y1) / 2} ${x1 + 8} ${(y0 + y1) / 2} ${x1} ${y1}" stroke="#2a323e" stroke-width="${w}" fill="none" opacity=".5" filter="url(#lgo-blur6)"/>
          <path d="M${x0 + w * .6} ${y0} C${x0 + w * .6 - 8} ${(y0 + y1) / 2} ${x1 + w * .6 + 8} ${(y0 + y1) / 2} ${x1 + w * .6} ${y1}" stroke="#000" stroke-width="${w * .5}" fill="none" opacity=".6" filter="url(#lgo-blur6)"/>`).join('')}
        <path d="${GH.replace(/ H372 C.*/, '')}" fill="none" stroke="#9ab0c8" stroke-width="5" opacity=".22" filter="url(#lgo-blur6)"/>
        <path d="M262 250 C276 320 292 400 300 480 C310 600 318 720 330 870" stroke="#ffb870" stroke-width="5" fill="none" opacity=".2" filter="url(#lgo-blur6)"/>
      </g>
      <!-- the cowl: an inner fold, and the dark where a face should be -->
      <path d="M150 300 C140 250 160 204 204 198 C248 196 266 240 258 290 C252 320 232 334 206 334 C178 334 156 322 150 300 Z" fill="#000"/>
      <path d="M152 292 C146 248 166 208 204 202 C244 200 262 238 256 284" stroke="#3a4656" stroke-width="7" fill="none" opacity=".5" filter="url(#lgo-soft)"/>
      <path d="M170 300 C168 268 184 240 206 238 C230 238 242 262 240 294 C232 316 186 318 170 300 Z" fill="#000" filter="url(#lgo-blur6)"/>
      <g class="lg-mist slow"><ellipse cx="190" cy="874" rx="190" ry="30" fill="#c8d4e0" opacity=".07" filter="url(#lgo-blur14)"/></g>
    </g>
    <g class="lg-arm" id="lgArm" style="transform-origin:${sx}px ${sy}px;transform:rotate(8deg)">
      <path d="M${sx - 40} ${sy - 28} C${sx + 30} ${sy - 36} ${sx + 100} ${sy - 24} ${sx + 150} ${sy - 14} L${sx + 156} ${sy + 12} C${sx + 120} ${sy + 20} ${sx + 96} ${sy + 34} ${sx + 70} ${sy + 64} C${sx + 40} ${sy + 84} ${sx} ${sy + 70} ${sx - 40} ${sy + 50} Z" fill="url(#lgo-sleeve)"/>
      <path d="M${sx + 10} ${sy + 4} C${sx + 50} ${sy + 8} ${sx + 90} ${sy + 4} ${sx + 140} ${sy}" stroke="#2a323e" stroke-width="10" fill="none" opacity=".6" filter="url(#lgo-blur6)"/>
      <path d="M${sx + 30} ${sy + 50} C${sx + 60} ${sy + 40} ${sx + 90} ${sy + 22} ${sx + 120} ${sy + 14}" stroke="#000" stroke-width="8" fill="none" opacity=".6" filter="url(#lgo-blur6)"/>
      <path d="M${sx - 30} ${sy - 28} C${sx + 30} ${sy - 36} ${sx + 100} ${sy - 24} ${sx + 150} ${sy - 14}" stroke="#9ab0c8" stroke-width="3" fill="none" opacity=".3" filter="url(#lgo-soft)"/>
      <path d="M${sx + 138} ${sy - 16} C${sx + 152} ${sy - 4} ${sx + 160} ${sy + 18} ${sx + 146} ${sy + 16} Z" fill="#020304"/>
      <g fill="#c4bfae" stroke="#3a3830" stroke-width="1">
        <path d="M${sx + 152} ${sy - 7} C${sx + 162} ${sy - 10} ${sx + 172} ${sy - 8} ${sx + 178} ${sy - 4} L${sx + 178} ${sy + 8} C${sx + 170} ${sy + 12} ${sx + 160} ${sy + 12} ${sx + 152} ${sy + 8} Z"/>
        <path d="M${sx + 176} ${sy - 3} L${sx + 200} ${sy - 4.5} L${sx + 202} ${sy - .5} L${sx + 178} ${sy + 3} Z"/>
        <path d="M${sx + 200} ${sy - 4.5} L${sx + 226} ${sy - 6} L${sx + 227} ${sy - 2} L${sx + 202} ${sy - .5} Z"/>
        <path d="M${sx + 176} ${sy + 3} C${sx + 188} ${sy + 4} ${sx + 194} ${sy + 10} ${sx + 190} ${sy + 15} C${sx + 184} ${sy + 16} ${sx + 180} ${sy + 12} ${sx + 176} ${sy + 10} Z"/>
        <path d="M${sx + 172} ${sy + 8} C${sx + 182} ${sy + 12} ${sx + 186} ${sy + 18} ${sx + 182} ${sy + 22} C${sx + 176} ${sy + 21} ${sx + 172} ${sy + 16} ${sx + 168} ${sy + 12} Z"/>
        <path d="M${sx + 166} ${sy + 10} C${sx + 174} ${sy + 16} ${sx + 176} ${sy + 22} ${sx + 172} ${sy + 25} C${sx + 166} ${sy + 24} ${sx + 164} ${sy + 18} ${sx + 160} ${sy + 12} Z"/>
      </g>
      <circle cx="${sx + 200}" cy="${sy - 2.5}" r="2.6" fill="#a8a290"/>
      <path d="M${sx + 182} ${sy - 4} L${sx + 224} ${sy - 6}" stroke="#f4f0e2" stroke-width="1" opacity=".6"/>
      <g class="lg-glow"><circle cx="${sx + 230}" cy="${sy - 4}" r="18" fill="#d8f3ff" opacity=".22" filter="url(#lgo-blur6)"/></g>
    </g>`;
  const signsSvg = signs.map(id => {
    const g = LGS_SIGNS[id];
    if (!g) return '';
    const [x, y] = g.at, [rx, ry] = g.halo;
    return `<g class="lg-sign" data-sign="${id}">
      <g class="lg-halo"><ellipse cx="${x}" cy="${y}" rx="${rx * 1.25}" ry="${ry * 1.25}" fill="url(#lgo-spect)"/>
        <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#lgo-spect)"/>
        <ellipse cx="${x}" cy="${y}" rx="${rx * .95}" ry="${ry * .95}" fill="none" stroke="#e8fbff" stroke-width="3" opacity=".7" filter="url(#lgo-soft)"/></g>
      <ellipse class="lg-halo2" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#lgo-miss)"/>
      <text class="lg-num" x="${g.num[0]}" y="${g.num[1]}" text-anchor="middle"></text></g>`;
  }).join('');
  const over = `
    ${lgoFlame(candle.tip[0], candle.tip[1], .85, 1.1)}
    ${lgoFire(1012, 642, 60, 22, 8)}
    ${signsSvg}
    ${ghost}`;
  const odefs = `
    ${lgsLin('lgo-shroud', [[0, '#000', .6], [.3, '#1a2028', .35], [.55, '#121820', .2], [.8, '#1a2028', .3], [1, '#000', .7]], 1, 0)}
    ${lgsLin('lgo-sleeve', [[0, '#141a22'], [.45, '#0c1016'], [1, '#040506']], 0, 1)}
    ${lgsLin('lgo-fadeG', [[0, '#fff'], [.75, '#fff'], [1, '#000']])}
    <mask id="lgo-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="${LGS_W}" height="${LGS_H}"><rect x="0" y="150" width="420" height="750" fill="url(#lgo-fadeG)"/></mask>
    ${lgsRad('lgo-miss', [[0, '#ff6a5a', .6], [.5, '#c0202a', .25], [1, '#6a0a10', 0]])}`;
  return { base, over, defs, odefs };
}

// ── V. The front hall on Christmas morning ───────────────────
// Sun through the window, the four keepsakes on the hall table, and the green front door
// with a brass plate: one slot for each letter of the word. With open set (the escape),
// the door stands open on the snowy street, and the word is set in the brass.
const LGS_PLATE = { x0: 786, x1: 994, y: 524 };

const LGS_KEEPSAKES = {
  // A link of Marley's chain.
  link: () => `${lgsShadow(4, 12, 54, 12, .6)}
    <ellipse cx="0" cy="0" rx="36" ry="15" fill="none" stroke="#14120f" stroke-width="13"/>
    <ellipse cx="0" cy="-2" rx="36" ry="15" fill="none" stroke="url(#ironlt)" stroke-width="10"/>
    <path d="M-28 -12 Q0 -22 28 -12" stroke="#d0c8b8" stroke-width="2" fill="none" opacity=".6"/>`,
  // Belle's locket on its chain.
  locket: () => `${lgsShadow(4, 14, 50, 12, .6)}
    <path d="M-6 -22 C-30 -30 -44 -10 -36 4 C-30 14 -14 14 -4 8" stroke="#c9a24a" stroke-width="2.4" fill="none" stroke-dasharray="3 1.5"/>
    <path d="M6 -22 C26 -34 46 -18 40 0 C36 12 20 16 10 10" stroke="#b08a3a" stroke-width="2.4" fill="none" stroke-dasharray="3 1.5"/>
    <ellipse cx="0" cy="0" rx="20" ry="15" fill="#5a3c10"/>
    <ellipse cx="0" cy="-2" rx="20" ry="15" fill="url(#brassx)"/>
    <ellipse cx="0" cy="-2" rx="14" ry="10" fill="none" stroke="#7a5418" stroke-width="1.5"/>
    <path d="M-6 -6 q6 -6 12 0 q-6 8 -12 0 Z" fill="#8a6020" opacity=".6"/>
    <ellipse cx="-7" cy="-8" rx="5" ry="2.5" fill="#fff8e0" opacity=".7"/>
    <circle cx="0" cy="-18" r="3.5" fill="none" stroke="#c9a24a" stroke-width="2"/>`,
  // A sprig of holly from the Cratchits' pudding.
  holly: () => `${lgsShadow(2, 14, 50, 12, .5)}${lgsHolly(0, 0, 1.4, 3)}`,
  // A chip of stone from the grave.
  stone: () => `${lgsShadow(4, 14, 46, 11, .6)}
    <path d="M-30 8 C-34 -6 -20 -18 -2 -18 C16 -20 32 -10 32 2 C32 12 18 16 0 16 C-16 16 -28 16 -30 8 Z" fill="#6a6a66"/>
    <path d="M-30 8 C-34 -6 -20 -18 -2 -18 C16 -20 32 -10 32 2 C32 12 18 16 0 16 C-16 16 -28 16 -30 8 Z" fill="#000" filter="url(#stone)" opacity=".7"/>
    <path d="M-30 8 C-34 -6 -20 -18 -2 -18 C16 -20 32 -10 32 2 C32 12 18 16 0 16 C-16 16 -28 16 -30 8 Z" fill="url(#lgspebble)"/>
    <path d="M-8 -6 l6 8 l10 -2" stroke="#2a2a28" stroke-width="1.5" fill="none" opacity=".6"/>`,
};

function lgsDoorScene(sc, word = '', open = false) {
  const rnd = lgsRng(81);
  const n = sc.length;
  const room = `
    <rect width="${LGS_W}" height="700" fill="#c4b48c"/>
    <rect width="${LGS_W}" height="700" fill="#000" filter="url(#plaster)" opacity=".18"/>
    <rect width="${LGS_W}" height="700" fill="#000" filter="url(#plasterfine)" opacity=".1"/>
    <rect width="${LGS_W}" height="700" fill="url(#lgshallwall)"/>
    <rect y="80" width="${LGS_W}" height="14" fill="#e8dcc0"/><rect y="92" width="${LGS_W}" height="3" fill="#000" opacity=".2"/>
    <rect y="470" width="${LGS_W}" height="14" fill="#e8e0cc"/><rect y="482" width="${LGS_W}" height="3" fill="#000" opacity=".2"/>
    <rect y="484" width="${LGS_W}" height="196" fill="#a8946a"/>
    <rect y="484" width="${LGS_W}" height="196" fill="#000" filter="url(#plasterfine)" opacity=".3"/>
    ${Array.from({ length: 9 }, (_, i) => `<rect x="${30 + i * 180}" y="510" width="150" height="140" fill="none" stroke="#6a5a3e" stroke-width="3" opacity=".6"/><path d="M${30 + i * 180} 650 V510 H${180 + i * 180}" stroke="#e8dcc0" stroke-width="2" fill="none" opacity=".5"/>`).join('')}
    <rect y="680" width="${LGS_W}" height="24" fill="#3a2a18"/>
    ${lgsTiles(700, 900)}`;

  // The window: a bright winter morning.
  const win = `
    <rect x="46" y="106" width="268" height="350" fill="#efe6d2"/>
    <rect x="62" y="122" width="236" height="318" fill="url(#lgsmorn)"/>
    <circle cx="250" cy="170" r="110" fill="#fff4d0" opacity=".6" filter="url(#b20)"/>
    <path d="M62 330 L110 300 L110 270 L170 270 L190 300 L240 286 L298 300 V440 H62 Z" fill="#9aa4b4"/>
    <path d="M62 330 L110 300 M170 270 L190 300 L240 286 L298 300" stroke="#fff" stroke-width="7" fill="none"/>
    <path d="M110 270 H170" stroke="#fff" stroke-width="6"/>
    ${[[124, 250], [150, 254]].map(([x, y]) => `<rect x="${x}" y="${y}" width="10" height="20" fill="#7a8494"/><rect x="${x - 2}" y="${y - 4}" width="14" height="5" fill="#fff"/>`).join('')}
    <path d="M62 410 q50 -16 100 -4 q60 -12 136 -2 V440 H62 Z" fill="#fff"/>
    <path d="M62 122 l40 0 c-14 10 -26 24 -40 40 Z M298 122 l-46 0 c18 12 30 26 46 44 Z" fill="#fff" opacity=".55" filter="url(#b3)"/>
    <path d="M180 122 V440 M62 228 H298 M62 334 H298" stroke="#e8dcc0" stroke-width="8"/>
    <rect x="62" y="122" width="236" height="318" fill="none" stroke="#d8ccb0" stroke-width="8"/>
    <rect x="36" y="448" width="288" height="18" fill="#e8dcc0"/><rect x="36" y="462" width="288" height="4" fill="#000" opacity=".2"/>`;

  // The hall table, the keepsakes on it, and a top hat.
  const ks = sc.keepsakes || ['link', 'locket', 'holly', 'stone'];
  const table = `
    ${lgsShadow(520, 720, 260, 22, .5)}
    <path d="M356 580 L350 706 M680 580 L686 706 M380 580 L384 680 M656 580 L652 680" stroke="#3a2010" stroke-width="10" stroke-linecap="round"/>
    <path d="M340 560 H696 V590 H340 Z" fill="#4a2410"/>
    <path d="M340 560 H696 V590 H340 Z" fill="#000" filter="url(#woodh)" opacity=".6"/>
    <path d="M352 540 H684 L700 560 H336 Z" fill="#6a3418"/>
    <path d="M352 540 H684 L700 560 H336 Z" fill="#000" filter="url(#woodh)" opacity=".5"/>
    <path d="M336 560 H700" stroke="#c08a5a" stroke-width="2" opacity=".6"/>
    ${ks.map((id, i) => `<g transform="translate(${394 + i * 82} ${548})">${(LGS_KEEPSAKES[id] || (() => ''))()}</g>`).join('')}
    <!-- a row of coat pegs with a top hat -->
    <rect x="380" y="290" width="280" height="22" fill="#5a2c14"/><rect x="380" y="290" width="280" height="3" fill="#c08a5a" opacity=".5"/>
    ${[420, 500, 580, 640].map(x => `<path d="M${x} 300 l6 16" stroke="#3a2010" stroke-width="7" stroke-linecap="round"/>`).join('')}
    <g transform="translate(500 278)">
      <ellipse cx="0" cy="40" rx="46" ry="10" fill="#0e0c0a"/>
      <path d="M-28 40 V-12 C-28 -18 28 -18 28 -12 V40 Z" fill="url(#lgshat)"/>
      <rect x="-28" y="26" width="56" height="10" fill="#2a1a12"/>
      <ellipse cx="0" cy="-12" rx="28" ry="6" fill="#1e1a18"/>
    </g>
`;

  // The door, its fanlight, wreath and knocker, and the brass plate.
  const { x0, x1, y: py } = LGS_PLATE;
  const slotW = (x1 - x0) / n;
  const panels = [[762, 236, 120, 120], [898, 236, 120, 120], [762, 380, 120, 100], [898, 380, 120, 100], [762, 560, 120, 110], [898, 560, 120, 110]];
  const leaf = `
    <rect x="744" y="220" width="292" height="470" fill="#1e3a28"/>
    <rect x="744" y="220" width="292" height="470" fill="#000" filter="url(#woodv)" opacity=".45"/>
    ${panels.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#183222"/>
      <path d="M${x} ${y + h} V${y} H${x + w}" stroke="#0c1a10" stroke-width="5" fill="none"/>
      <path d="M${x + w} ${y} V${y + h} H${x}" stroke="#4a6a50" stroke-width="3" fill="none" opacity=".6"/>`).join('')}
    <!-- the brass plate -->
    <rect x="${x0 - 14}" y="${py - 30}" width="${x1 - x0 + 28}" height="56" rx="4" fill="#000" opacity=".4" filter="url(#b2)"/>
    <rect x="${x0 - 14}" y="${py - 34}" width="${x1 - x0 + 28}" height="56" rx="4" fill="url(#brass)"/>
    <rect x="${x0 - 14}" y="${py - 34}" width="${x1 - x0 + 28}" height="56" rx="4" fill="#000" filter="url(#rust)" opacity=".2"/>
    <rect x="${x0 - 8}" y="${py - 28}" width="${x1 - x0 + 16}" height="44" rx="3" fill="none" stroke="#7a5418" stroke-width="1.5"/>
    ${[x0 - 3, x1 + 3].map(x => `<circle cx="${x}" cy="${py - 6}" r="2.6" fill="#5a3c10"/>`).join('')}
    ${word ? '' : Array.from({ length: n }, (_, k) => `<path d="M${r1(x0 + k * slotW + slotW * .18)} ${py + 10} h${r1(slotW * .64)}" stroke="#5a3c0a" stroke-width="3"/>`).join('')}
    <!-- knob, letterbox and knocker -->
    <circle cx="1004" cy="452" r="12" fill="url(#brassx)"/><circle cx="1004" cy="452" r="12" fill="none" stroke="#5a3c10" stroke-width="1.5"/>
    <rect x="850" y="620" width="80" height="16" rx="3" fill="url(#brassx)"/>
    <g transform="translate(890 430)">
      <ellipse cx="2" cy="4" rx="13" ry="16" fill="#000" opacity=".35" filter="url(#b2)"/>
      <ellipse rx="11" ry="14" fill="url(#brassx)"/>
      <circle cy="-4" r="4" fill="#5a3c10"/>
      <circle cx="2" cy="30" r="24" fill="none" stroke="#000" stroke-width="7" opacity=".35" filter="url(#b2)"/>
      <circle cy="26" r="24" fill="none" stroke="url(#brass)" stroke-width="6"/>
      <path d="M-18 12 a24 24 0 0 1 20 -10" stroke="#fff4c8" stroke-width="1.6" fill="none" opacity=".7"/>
    </g>
    <!-- the wreath -->
    ${lgsWreath(890, 320, 56)}`;
  const door = open ? `
    <rect x="744" y="220" width="292" height="470" fill="url(#lgsstreet)"/>
    <path d="M744 600 q80 -20 150 -4 q80 -12 142 -6 V690 H744 Z" fill="#fff"/>
    <path d="M744 470 L800 440 L840 456 L900 420 L960 444 L1036 430 V560 H744 Z" fill="#a8b0bc" opacity=".8"/>
    <path d="M744 470 L800 440 L840 456 L900 420 L960 444 L1036 430" stroke="#fff" stroke-width="5" fill="none"/>
    <circle cx="960" cy="300" r="120" fill="#fff6d8" opacity=".7" filter="url(#b20)"/>
    <path d="M744 220 L700 200 L700 720 L744 690 Z" fill="#183222"/>
    <path d="M744 220 L700 200 L700 720 L744 690 Z" fill="#000" filter="url(#woodv)" opacity=".4"/>
    <path d="M744 690 L1036 690 L1200 900 L600 900 Z" fill="#fff6d8" opacity=".35" filter="url(#b12)"/>`
    : leaf;
  const frame = `
    <rect x="720" y="40" width="340" height="660" fill="#e8dcc0"/>
    <rect x="720" y="40" width="340" height="660" fill="#000" filter="url(#plasterfine)" opacity=".25"/>
    <path d="M720 700 V40 H1060" stroke="#fff" stroke-width="3" fill="none" opacity=".5"/>
    <path d="M1060 40 V700" stroke="#000" stroke-width="4" opacity=".2"/>
    <!-- the fanlight -->
    <path d="M744 214 A146 146 0 0 1 1036 214 Z" fill="#f4f0e0"/>
    <path d="M756 210 A134 134 0 0 1 1024 210 Z" fill="url(#lgsfan)"/>
    ${[-70, -45, -20, 0, 20, 45, 70].map(a => { const r = Math.PI * a / 180; return `<path d="M890 210 L${r1(890 + 134 * Math.sin(r))} ${r1(210 - 134 * Math.cos(r))}" stroke="#e8dcc0" stroke-width="4"/>`; }).join('')}
    <path d="M820 210 A70 70 0 0 1 960 210" stroke="#e8dcc0" stroke-width="5" fill="none"/>
    <rect x="740" y="210" width="300" height="12" fill="#e8dcc0"/>
    ${door}`;

  // Sunbeams and their light on the floor.
  const beams = `
    <path d="M62 122 L298 122 L980 900 L300 900 Z" fill="#fff2c8" opacity=".16" filter="url(#b20)" style="mix-blend-mode:screen"/>
    <path d="M140 122 L240 122 L760 900 L460 900 Z" fill="#fff6d8" opacity=".14" filter="url(#b12)" style="mix-blend-mode:screen"/>`;

  const base = `
    ${room}${win}${frame}${table}
    ${lgsDark([[180, 300, 520, 1, 460], [560, 560, 420, .9, 260], [890, 420, 420, .9, 420], [500, 800, 600, .7, 160]], .42, '#0a0604')}
    ${beams}
    ${lgsWarm(180, 300, 520, .35, 'warm', 420)}
    ${lgsFinish(.35)}`;

  const defs = `
    ${lgsLin('lgstilegloss', [[0, '#000', .35], [.5, '#fff', .06], [1, '#000', .2]])}
    ${lgsLin('lgshallwall', [[0, '#000', .3], [.4, '#000', 0], [1, '#000', .2]])}
    ${lgsLin('lgsmorn', [[0, '#b8d0e8'], [.6, '#e8eef4'], [1, '#fff8e8']])}
    ${lgsLin('lgsstreet', [[0, '#c8dcf0'], [.5, '#eef2f6'], [1, '#fff8e8']])}
    ${lgsLin('lgsfan', [[0, '#d8e6f4'], [1, '#fff4dc']])}
    ${lgsLin('lgshat', [[0, '#0a0908'], [.35, '#2e2a26'], [.5, '#3a3530'], [1, '#0a0908']], 1, 0)}
    ${lgsRad('lgspebble', [[0, '#fff', .3], [.6, '#fff', 0], [1, '#000', .4]], 'cx=".35" cy=".3" r=".8"')}`;

  // The live layer: dust in the sunbeams, and the word, if it's out.
  const motes = Array.from({ length: 34 }, () => {
    const t = rnd(), x = 120 + t * 600 + rnd() * 180, y = 160 + t * 600;
    return `<circle class="lg-mote" cx="${r1(x)}" cy="${r1(y)}" r="${r1(1 + rnd() * 1.6)}" fill="#fff8e0" style="animation-delay:-${r1(rnd() * 12)}s;animation-duration:${r1(10 + rnd() * 8)}s" opacity="${r1(.3 + rnd() * .5)}"/>`;
  }).join('');
  const letters = word && !open ? [...word].map((ch, k) => `<text class="lg-brass" x="${r1(x0 + (k + .5) * slotW)}" y="${py + 6}" text-anchor="middle" style="font-size:${Math.min(40, slotW * 1.25)}px">${ch}</text>`).join('') : '';
  const over = `<g style="mix-blend-mode:screen">${motes}</g>${letters}`;
  return { base, over, defs };
}

// A holly wreath with a red bow.
function lgsWreath(x, y, r) {
  const rnd = lgsRng(91);
  let leaves = '';
  for (let i = 0; i < 34; i++) {
    const a = (i / 34) * Math.PI * 2 + rnd() * .2, rr = r + (rnd() - .5) * 18;
    const lx = x + rr * Math.cos(a), ly = y + rr * Math.sin(a);
    leaves += `<path transform="translate(${r1(lx)} ${r1(ly)}) rotate(${r1(a * 180 / Math.PI + 90 + (rnd() - .5) * 70)})" d="M0 -14 C6 -10 8 -4 6 0 C9 4 6 10 0 14 C-6 10 -9 4 -6 0 C-8 -4 -6 -10 0 -14 Z" fill="${['#1a3a1c', '#22482a', '#163018'][i % 3]}" stroke="#0a1a0c" stroke-width="1"/>`;
  }
  let berries = '';
  for (let i = 0; i < 12; i++) {
    const a = rnd() * Math.PI * 2, rr = r + (rnd() - .5) * 12;
    berries += `<circle cx="${r1(x + rr * Math.cos(a))}" cy="${r1(y + rr * Math.sin(a))}" r="4.5" fill="#b0141e"/>`;
  }
  return `${lgsShadow(x + 6, y + 10, r + 30, r + 26, .5)}
    <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#0e2410" stroke-width="26"/>
    ${leaves}${berries}
    <path d="M${x - 22} ${y + r + 4} l22 -10 l22 10 l-22 10 Z" fill="#a8141c"/>
    <path d="M${x} ${y + r} l-14 34 M${x} ${y + r} l14 34" stroke="#a8141c" stroke-width="7"/>
    <circle cx="${x}" cy="${y + r - 6 + 10}" r="6" fill="#7a0c12"/>`;
}

// Black and white marble tiles, set on the diagonal, in true perspective.
function lgsTiles(y0, y1, vp = [600, 380]) {
  const K = y1 - vp[1], KX = 640;
  const P = (X, Z) => [vp[0] + (X * KX) / Z, vp[1] + K / Z];
  const zFar = K / (y0 - vp[1]);
  const d = .1;
  let s = `<rect y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="#d6d0c2"/>`;
  for (let j = Math.floor(.7 / d); j * d < zFar + d; j++) {
    for (let i = -40; i <= 40; i++) {
      if ((i + j) % 2 || i % 2) continue;
      const X = i * d, Z = j * d;
      const pts = [P(X, Z - d), P(X + d, Z), P(X, Z + d), P(X - d, Z)];
      if (Z - d <= 0) continue;
      if (pts.every(p => p[0] < -50) || pts.every(p => p[0] > LGS_W + 50)) continue;
      s += `<path d="M${pts.map(p => `${r1(p[0])} ${r1(Math.max(p[1], y0))}`).join(' L')} Z" fill="#17140f"/>`;
    }
  }
  s += `<rect y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="#000" filter="url(#stone)" opacity=".3"/>`;
  s += `<rect y="${y0}" width="${LGS_W}" height="${y1 - y0}" fill="url(#lgstilegloss)"/>`;
  return s;
}

// ── For the side panel and the screens between locks ──────────

// The room for a lock, as page markup. For the door, word and open draw the escape.
function lgsScene(v, { word = '', open = false } = {}) {
  const sc = v.scene;
  if (v.kind === 'chain') return lgsWrap(lgsChainScene(sc.links), 'chain');
  if (v.kind === 'dial') return lgsWrap(lgsTableScene(sc), 'table');
  if (v.kind === 'ghost') return lgsWrap(lgsGhostScene(sc.signs), 'ghost lg-ghostscene');
  if (sc.strips) return lgsWrap(lgsLetterScene(sc.strips), 'letter');
  return lgsWrap(lgsDoorScene(sc, word, open), open ? 'door open' : 'door');
}

// A keepsake, painted, for the screen after a lock opens.
function lgsKeepsakeImg(id, cls = '') {
  const draw = LGS_KEEPSAKES[id];
  if (!draw) return '';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -44 128 88" width="256" height="176"><defs>${lgsDefs()}</defs>
    <g transform="scale(1.15)">${draw()}</g></svg>`;
  return `<img class="lg-keepimg ${cls}" alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.replace(/\s{2,}/g, ' '))}">`;
}

// The candle that keeps the time: it burns down over the half hour, then a fresh one is lit.
function lgsClockCandle(fraction) {
  const h = Math.max(8, 150 * (1 - fraction)), top = 196 - h;
  return `<svg class="lg-candle" viewBox="0 0 80 240" aria-hidden="true">
    <defs>
      ${lgsLin('lgc-wax', [[0, '#8f7f66'], [.25, '#e6dcc6'], [.45, '#fff8ea'], [.7, '#e4d8bf'], [1, '#7a6b54']], 1, 0)}
      ${lgsLin('lgc-brass', [[0, '#4a300c'], [.3, '#b0802f'], [.5, '#f2d891'], [.7, '#a87628'], [1, '#3d280a']], 1, 0)}
      ${lgsLin('lgc-flame', [[0, '#ff7a1a', 0], [.12, '#ffb347', .9], [.45, '#ffe7a3'], [.8, '#fffaf0'], [.93, '#9fb7ff', .7], [1, '#3a5cff', .2]])}
      ${lgsRad('lgc-glow', [[0, '#fff0c0', .6], [.3, '#ffb04a', .22], [1, '#7a2a08', 0]])}
    </defs>
    <circle cx="40" cy="${top - 20}" r="40" fill="url(#lgc-glow)" class="lg-glow"/>
    <rect x="29" y="${top}" width="22" height="${h}" fill="url(#lgc-wax)"/>
    <ellipse cx="40" cy="${top}" rx="11" ry="3" fill="#fff4d8"/>
    <path d="M29 ${top + 2} q3 14 1 24 q-1 5 2 5 q3 -2 2 -12 q0 -9 3 -16 Z" fill="#f6eedc" opacity=".9"/>
    <path d="M40 ${top} v-7" stroke="#1a120a" stroke-width="2" stroke-linecap="round"/>
    <g class="lg-flame"><path d="M40 ${top - 40} C45 ${top - 28} 50 ${top - 16} 48 ${top - 8} C46 ${top + 1} 34 ${top + 1} 32 ${top - 8} C30 ${top - 16} 35 ${top - 28} 40 ${top - 40} Z" fill="url(#lgc-flame)"/>
      <path d="M40 ${top - 22} C43 ${top - 15} 44 ${top - 10} 43 ${top - 6} C42 ${top - 3} 38 ${top - 3} 37 ${top - 6} C36 ${top - 10} 37 ${top - 15} 40 ${top - 22} Z" fill="#fffef6" opacity=".9"/></g>
    <rect x="25" y="192" width="30" height="10" rx="3" fill="url(#lgc-brass)"/>
    <ellipse cx="40" cy="206" rx="36" ry="10" fill="#3d280a"/>
    <ellipse cx="40" cy="203" rx="36" ry="10" fill="url(#lgc-brass)"/>
    <path d="M74 202 c12 -2 12 -18 2 -20" fill="none" stroke="url(#lgc-brass)" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}
