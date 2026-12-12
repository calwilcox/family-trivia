// Ledger's pictures, drawn in code: the little icons on the phones' clue cards, and the
// scenes on the TV. Ink lines on cream, with gold, holly red and evergreen.
// Loaded by host.html and play.html.

const LG_GOLD = '#c9962b', LG_RED = '#b3263a', LG_GREEN = '#1b5e3f', LG_BROWN = '#7a4a2a', LG_ORANGE = '#d7642a';

const LG_ICONS = {
  // Marley's chain (lock I)
  cashbox: `<path d="M12 26 L16 16 H48 L52 26"/><rect x="10" y="26" width="44" height="26" rx="2" fill="${LG_BROWN}" fill-opacity=".18"/><circle cx="32" cy="37" r="3.5" fill="${LG_GOLD}" stroke="none"/><path d="M32 40 V46"/>`,
  key: `<circle cx="18" cy="32" r="9" fill="${LG_GOLD}" fill-opacity=".3"/><circle cx="18" cy="32" r="3"/><path d="M27 32 H55 M47 32 V41 M53 32 V39"/>`,
  padlock: `<path d="M22 30 V21 a10 10 0 0 1 20 0 V30"/><rect x="15" y="30" width="34" height="24" rx="3" fill="${LG_GOLD}" fill-opacity=".3"/><circle cx="32" cy="40" r="3"/><path d="M32 43 V48"/>`,
  ledger: `<rect x="15" y="9" width="34" height="46" rx="2" fill="${LG_RED}" fill-opacity=".2"/><path d="M21 9 V55"/><path d="M27 22 H43 M27 28 H43 M27 34 H37"/>`,
  deed: `<path d="M17 12 H45 V48 a4 4 0 0 1 -4 4 H17 Z" fill="#fff"/><path d="M23 21 H39 M23 27 H39 M23 33 H33"/><circle cx="38" cy="44" r="5.5" fill="${LG_RED}" stroke="none"/>`,
  purse: `<path d="M20 26 C10 40 14 54 32 54 C50 54 54 40 44 26 Z" fill="${LG_GOLD}" fill-opacity=".3"/><path d="M19 26 H45"/><path d="M24 26 L19 14 M32 26 V11 M40 26 L45 14"/>`,
  // The silent ghost's signs (lock IV)
  grave: `<path d="M18 54 V26 a14 14 0 0 1 28 0 V54" fill="currentColor" fill-opacity=".1"/><path d="M8 54 H56"/><path d="M32 27 V45 M25 33 H39"/>`,
  bed: `<path d="M12 56 V12 M52 56 V12 M9 12 H55"/><path d="M14 14 C23 26 19 38 16 45" stroke="${LG_RED}"/><path d="M50 14 C41 26 45 38 48 45" stroke="${LG_RED}"/><rect x="12" y="43" width="40" height="8" rx="2" fill="currentColor" fill-opacity=".12"/>`,
  coins: `<ellipse cx="32" cy="48" rx="15" ry="5" fill="${LG_GOLD}" fill-opacity=".35"/><path d="M17 48 V42 M47 48 V42"/><ellipse cx="32" cy="42" rx="15" ry="5" fill="#f3e2b8"/><path d="M17 42 V36 M47 42 V36"/><ellipse cx="32" cy="36" rx="15" ry="5" fill="#f3e2b8"/><circle cx="45" cy="20" r="8" fill="#f3e2b8"/>`,
  clock: `<circle cx="32" cy="35" r="19" fill="#fff"/><circle cx="32" cy="12" r="3"/><path d="M32 35 V23 M32 35 L41 40"/><path d="M32 19 V21 M48 35 H46 M32 51 V49 M16 35 H18"/>`,
  crutch: `<path d="M21 9 H39"/><path d="M24 9 L30 33 M36 9 L32 33"/><path d="M31 33 V56"/><path d="M26 37 H36"/><path d="M27 56 H35"/>`,
  candle: `<path d="M32 8 C38 15 37 21 32 24 C27 21 26 15 32 8 Z" fill="#e2a523" stroke="${LG_GOLD}" stroke-width="2"/><rect x="26" y="26" width="12" height="24" rx="1" fill="#fff"/><path d="M14 51 H50"/><path d="M18 51 a14 5 0 0 0 28 0"/>`,
  // Keepsakes (lock V)
  link: `<rect x="6" y="22" width="30" height="20" rx="10" stroke-width="5"/><rect x="28" y="22" width="30" height="20" rx="10" stroke-width="5"/>`,
  locket: `<path d="M20 8 L32 24 L44 8"/><circle cx="32" cy="38" r="14" fill="${LG_GOLD}" fill-opacity=".35"/><circle cx="32" cy="38" r="7"/>`,
  holly: `<path d="M32 34 C26 28 18 30 11 24 C14 30 10 34 14 39 C20 36 26 38 32 34 Z" fill="${LG_GREEN}" stroke="${LG_GREEN}"/><path d="M32 34 C38 28 46 30 53 24 C50 30 54 34 50 39 C44 36 38 38 32 34 Z" fill="${LG_GREEN}" stroke="${LG_GREEN}"/><circle cx="27" cy="41" r="5" fill="${LG_RED}" stroke="none"/><circle cx="37" cy="41" r="5" fill="${LG_RED}" stroke="none"/><circle cx="32" cy="48" r="5" fill="${LG_RED}" stroke="none"/>`,
  stone: `<path d="M12 46 C10 34 22 24 34 26 C46 26 54 36 50 46 C46 52 18 52 12 46 Z" fill="currentColor" fill-opacity=".14"/><path d="M24 36 C28 33 34 33 38 35" opacity=".5"/>`,
  // The Cratchits' table (lock III)
  stars: `<path d="M32 9 L37.5 25.5 L55 26 L41 36.5 L46 53.5 L32 43.5 L18 53.5 L23 36.5 L9 26 L26.5 25.5 Z" fill="#e2a523" stroke="${LG_GOLD}" stroke-width="2"/>`,
  candles: '', // the candle icon, below
  chestnuts: `<path d="M32 14 C46 14 52 28 50 40 C48 50 40 54 32 54 C24 54 16 50 14 40 C12 28 18 14 32 14 Z" fill="${LG_BROWN}" stroke="#5a3418"/><path d="M18 43 C26 47 38 47 46 43" stroke="#e8d2b0" stroke-width="2"/>`,
  apples: `<path d="M32 22 C24 14 10 20 12 34 C14 48 24 56 32 52 C40 56 50 48 52 34 C54 20 40 14 32 22 Z" fill="${LG_RED}" stroke="#8a1c2c"/><path d="M32 22 C32 16 34 12 37 9" stroke="#5a3418"/><path d="M35 16 C40 10 46 12 47 12 C44 18 39 18 35 16 Z" fill="${LG_GREEN}" stroke="none"/>`,
  oranges: `<circle cx="32" cy="35" r="19" fill="${LG_ORANGE}" stroke="#a8461a"/><path d="M32 16 L35 11" stroke="${LG_GREEN}"/>`,
  plates: `<ellipse cx="32" cy="34" rx="25" ry="12" fill="#fff"/><ellipse cx="32" cy="34" rx="15" ry="6.5" stroke="#234f9e" stroke-width="2"/>`,
};
LG_ICONS.candles = LG_ICONS.candle;

const LG_ICON_NAMES = { cashbox: 'cash-box', key: 'key', padlock: 'padlock', ledger: 'ledger', deed: 'deed', purse: 'purse',
  grave: 'gravestone', bed: 'bed-curtains', coins: 'coins', clock: 'clock', crutch: 'crutch', candle: 'candle' };

function lgIcon(id, cls = '') {
  return `<svg class="lg-ic ${cls}" viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${LG_ICONS[id] || ''}</svg>`;
}

// ── Scenes for the TV ─────────────────────────────────────────
// Every scene is 800 × 520, drawn to fill its frame.
const lgSvg = (body, cls = '') => `<svg class="lg-scene ${cls}" viewBox="0 0 800 520" preserveAspectRatio="xMidYMid meet" fill="none" stroke="#17161a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
const lgPlace = (id, x, y, size, extra = '') => `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 64})" ${extra}>${LG_ICONS[id]}</g>`;
const lgStar = (x, y, r) => {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; pts.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`); }
  return `<polygon points="${pts.join(' ')}" fill="#f2c94c" stroke="none"/>`;
};

// I. Marley's chain: four links hanging from a long chain, in no particular order.
function lgChainScene(links) {
  const xs = [118, 306, 494, 682];
  let chain = '';
  for (let x = 20; x < 790; x += 38) chain += `<rect x="${x}" y="58" width="44" height="22" rx="11" stroke-width="5" stroke="#4a4550"/>`;
  return lgSvg(`
    <rect x="0" y="0" width="800" height="520" fill="#f6f0e2" stroke="none"/>
    <path d="M0 440 H800" stroke="#d9ccb2"/>
    ${chain}
    ${links.map((id, i) => `
      <path d="M${xs[i]} 80 V150" stroke="#4a4550" stroke-width="5" stroke-dasharray="14 8"/>
      <circle cx="${xs[i]}" cy="240" r="84" fill="#fff" stroke="#4a4550" stroke-width="4"/>
      ${lgPlace(id, xs[i], 240, 116)}
      <text x="${xs[i]}" y="376" text-anchor="middle" stroke="none" fill="#34313a" font-family="EB Garamond, Georgia, serif" font-style="italic" font-size="30">the ${LG_ICON_NAMES[id]}</text>`).join('')}
  `);
}

// II. Belle's letter, torn into strips: the strips show as blank, wobbly lines.
function lgLetterScene(strips) {
  let body = '';
  const h = 300 / strips;
  for (let i = 0; i < strips; i++) {
    const y = 110 + i * (h + 8), rot = ((i * 37) % 7) - 3, dx = ((i * 53) % 30) - 15;
    let edge = `M${180 + dx} ${y}`;
    for (let x = 180; x <= 620; x += 20) edge += ` L${x + dx} ${y + ((x / 20 + i) % 2 ? 3 : -3)}`;
    edge += ` L${620 + dx} ${y + h}`;
    for (let x = 620; x >= 180; x -= 20) edge += ` L${x + dx} ${y + h + ((x / 20 + i) % 2 ? -3 : 3)}`;
    body += `<g transform="rotate(${rot} 400 ${y + h / 2})"><path d="${edge} Z" fill="#fffdf6" stroke="#cbbfa6" stroke-width="2"/>
      <path d="M${215 + dx} ${y + h / 2} q20 -6 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#9a8f7c" stroke-width="2.5" opacity=".7"/></g>`;
  }
  return lgSvg(`<rect x="0" y="0" width="800" height="520" fill="#f6f0e2" stroke="none"/>
    <text x="400" y="70" text-anchor="middle" stroke="none" fill="#625e69" font-family="EB Garamond, Georgia, serif" font-style="italic" font-size="30">Belle’s letter, in ${strips} strips</text>
    ${body}
    <circle cx="610" cy="452" r="26" fill="${LG_RED}" stroke="none"/><circle cx="610" cy="452" r="15" stroke="#f3c7cd" stroke-width="2.5"/>
    <text x="610" y="461" text-anchor="middle" stroke="none" fill="#f3c7cd" font-family="Cormorant Garamond, Georgia, serif" font-style="italic" font-weight="700" font-size="24">B</text>`);
}

// III. The Cratchits' kitchen. Everything countable is drawn from the room's counts:
// stars in the window, candles on the mantel (some unlit), chestnuts by the fire, apples in
// the bowl, oranges on the cloth, plates on the table.
function lgTableScene(sc) {
  const c = sc.counts;
  const STAR_SPOTS = [[86, 78], [208, 70], [118, 124], [226, 168], [84, 176], [176, 104], [104, 210], [210, 214], [132, 176]];
  const CHESTNUT_SPOTS = [[618, 454], [638, 448], [658, 446], [678, 448], [698, 454], [628, 466], [648, 463], [668, 463], [688, 466]];
  const APPLE_SPOTS = [[250, 252], [268, 254], [286, 252], [259, 241], [277, 241], [268, 230]];
  const ORANGE_SPOTS = [[236, 300], [304, 304], [332, 296], [418, 304], [452, 298], [516, 302]];
  const PLATE_SPOTS = [372, 338, 406, 304, 440, 270, 474, 236].map(x => [x, 226]);
  const stars = STAR_SPOTS.slice(0, c.stars).map(([x, y]) => lgStar(x, y, 11)).join('');
  const n = sc.candles.length;
  const candles = sc.candles.map((lit, i) => {
    const x = 538 + ((i + 0.5) * 224) / n;
    return `<rect x="${x - 6}" y="116" width="12" height="36" fill="#fffdf6" stroke-width="2.5"/>
      <path d="M${x - 11} 152 h22" stroke-width="3"/>
      ${lit ? `<path class="lg-flame" d="M${x} 94 C${x + 7} 103 ${x + 6} 110 ${x} 113 C${x - 6} 110 ${x - 7} 103 ${x} 94 Z" fill="#f2c94c" stroke="${LG_ORANGE}" stroke-width="1.5"/>`
        : `<path d="M${x} 116 v-6" stroke-width="2"/>`}`;
  }).join('');
  const chestnuts = CHESTNUT_SPOTS.slice(0, c.chestnuts).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="7.5" fill="${LG_BROWN}" stroke="#4a2a14" stroke-width="2"/>`).join('');
  const apples = APPLE_SPOTS.slice(0, c.apples).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8.5" fill="${LG_RED}" stroke="#7a1626" stroke-width="2"/>`).join('');
  const oranges = ORANGE_SPOTS.slice(0, c.oranges).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${LG_ORANGE}" stroke="#9a3e14" stroke-width="2"/>`).join('');
  const plates = PLATE_SPOTS.slice(0, c.plates).sort((a, b) => a[0] - b[0]).map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="15" ry="5.5" fill="#fff" stroke-width="2"/><ellipse cx="${x}" cy="${y}" rx="9" ry="3" stroke="#234f9e" stroke-width="1.5"/>`).join('');
  return lgSvg(`
    <rect x="0" y="0" width="800" height="430" fill="#fbf6ea" stroke="none"/>
    <rect x="0" y="430" width="800" height="90" fill="#eadfc8" stroke="none"/>
    <path d="M0 430 H800 M0 470 H800 M140 430 L120 520 M380 430 L376 520 M620 430 L640 520" stroke="#d6c7a8" stroke-width="2"/>
    <!-- window -->
    <rect x="50" y="40" width="200" height="200" fill="#1d2742"/>
    ${stars}
    <path d="M150 40 V240 M50 140 H250" stroke="#5a3418" stroke-width="6"/>
    <rect x="50" y="40" width="200" height="200" stroke="#5a3418" stroke-width="7"/>
    <rect x="38" y="240" width="224" height="12" fill="#7a4a2a" stroke="#5a3418" stroke-width="2"/>
    <path d="M44 240 q20 -9 40 0 q20 -9 40 0 q20 -9 40 0 q20 -9 40 0 q20 -9 40 0" fill="#fff" stroke="#c9c2b4" stroke-width="2"/>
    <!-- wreath -->
    <circle cx="395" cy="105" r="38" stroke="${LG_GREEN}" stroke-width="16"/>
    <circle cx="395" cy="105" r="38" stroke="#2e7a54" stroke-width="4" stroke-dasharray="6 10"/>
    <path d="M383 140 l12 -8 l12 8 M395 132 l-10 22 M395 132 l10 22" stroke="${LG_RED}" stroke-width="5"/>
    <!-- fireplace -->
    <rect x="540" y="166" width="220" height="264" fill="#e9dcc4" stroke-width="3"/>
    <path d="M592 430 V310 a58 58 0 0 1 116 0 V430 Z" fill="#2a2320"/>
    <path class="lg-fire" d="M618 430 C606 400 628 384 624 360 C640 378 646 352 650 336 C660 362 676 370 670 392 C684 384 690 400 684 430 Z" fill="${LG_ORANGE}" stroke="none"/>
    <path class="lg-fire" d="M632 430 C626 410 642 400 642 384 C652 398 664 404 660 430 Z" fill="#f2c94c" stroke="none"/>
    <path d="M600 418 H700" stroke="#4a4550" stroke-width="5"/>
    <rect x="520" y="152" width="260" height="16" fill="#7a4a2a" stroke="#5a3418" stroke-width="2"/>
    ${candles}
    <path d="M528 160 q16 12 32 0 q16 12 32 0 q16 12 32 0 q16 12 32 0 q16 12 32 0 q16 12 32 0 q16 12 32 0 q16 12 32 0" stroke="${LG_GREEN}" stroke-width="5"/>
    <!-- hearth and chestnut pan -->
    <rect x="560" y="430" width="180" height="12" fill="#cbbba0" stroke-width="2"/>
    <path d="M714 456 L788 432" stroke="#3a3330" stroke-width="6"/>
    <ellipse cx="658" cy="460" rx="58" ry="17" fill="#3a3330" stroke="#211c1a"/>
    ${chestnuts}
    <!-- Tiny Tim's crutch, leaning on the wall below the window -->
    <g transform="translate(92 338) rotate(-7) scale(1.75)">${LG_ICONS.crutch}</g>
    <!-- table -->
    <path d="M226 400 V478 M514 400 V478" stroke="#5a3418" stroke-width="8"/>
    <path d="M248 214 H492 L538 316 H202 Z" fill="#fffdf6" stroke-width="3"/>
    <path d="M202 316 H538 V384 C440 398 300 398 202 384 Z" fill="#fffdf6" stroke-width="3"/>
    <path d="M206 372 C300 386 440 386 534 372" stroke="${LG_RED}" stroke-width="4"/>
    ${plates}
    <!-- bowl of apples -->
    ${apples}
    <path d="M238 256 Q268 288 298 256 Z" fill="#234f9e" stroke="#17305e" stroke-width="2.5"/>
    <!-- the goose -->
    <ellipse cx="372" cy="270" rx="58" ry="17" fill="#f3efe6" stroke-width="2.5"/>
    <path d="M330 266 C330 238 360 232 380 240 C398 232 414 246 412 262 C406 276 346 280 330 266 Z" fill="#c98a3e" stroke="#8a5a24" stroke-width="2.5"/>
    <path d="M404 248 l14 -8 M406 256 l15 -3" stroke="#8a5a24" stroke-width="4"/>
    <!-- the pudding -->
    <path d="M444 272 C440 238 500 238 496 272 Z" fill="#4a2a1e" stroke="#2a160e" stroke-width="2.5"/>
    <path d="M448 252 C456 240 486 240 492 252 C484 258 476 250 470 258 C464 250 456 258 448 252 Z" fill="#fffdf6" stroke="none"/>
    <g transform="translate(456 222) scale(.45)">${LG_ICONS.holly}</g>
    <ellipse cx="470" cy="274" rx="34" ry="8" fill="#f3efe6" stroke-width="2"/>
    ${oranges}
  `, 'lg-table');
}

// IV. The last ghost, pointing to its signs. The host lights a sign by adding .lit to it.
function lgGhostScene(signs) {
  const pos = signs.map((_, i) => [338 + (i % 3) * 172, 150 + Math.floor(i / 3) * 204]);
  return lgSvg(`
    <rect x="0" y="0" width="800" height="520" fill="#ece7df" stroke="none"/>
    <path d="M0 470 H800" stroke="#cfc6b6"/>
    <g class="lg-ghost">
      <path d="M40 480 C52 360 60 250 70 190 C76 120 112 86 132 86 C160 86 184 124 186 190 C190 260 196 360 208 480 Z" fill="#17161a" stroke="none"/>
      <path d="M108 150 C112 128 150 126 156 150 C154 176 112 178 108 150 Z" fill="#000" stroke="none"/>
      <path d="M170 210 C200 200 230 196 252 198" stroke="#17161a" stroke-width="22"/>
      <path class="lg-arm" d="M250 198 l26 -4" stroke="#d8d0c0" stroke-width="5"/>
    </g>
    ${signs.map((id, i) => `
      <g class="lg-sign" data-sign="${id}" transform="translate(${pos[i][0]} ${pos[i][1]})">
        <circle r="74" class="lg-halo" fill="#fff" stroke="#bdb3a3" stroke-width="3"/>
        <g transform="translate(-50 -50) scale(1.5625)">${LG_ICONS[id]}</g>
        <text class="lg-num" y="-84" text-anchor="middle" stroke="none" fill="${LG_GOLD}" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="40"></text>
      </g>`).join('')}
  `, 'lg-ghostscene');
}

// V. The front door on Christmas morning, with a brass plate for the word and the keepsakes by it.
function lgDoorScene(sc, revealed = []) {
  const n = sc.length, w = Math.min(46, 300 / n);
  const x0 = 400 - (n * w) / 2;
  return lgSvg(`
    <rect x="0" y="0" width="800" height="520" fill="#f6f0e2" stroke="none"/>
    <path d="M0 470 H800" stroke="#d9ccb2"/>
    <rect x="250" y="40" width="300" height="430" fill="${LG_GREEN}" stroke="#123f2a" stroke-width="5"/>
    <rect x="280" y="70" width="110" height="140" stroke="#2e7a54" stroke-width="4"/>
    <rect x="410" y="70" width="110" height="140" stroke="#2e7a54" stroke-width="4"/>
    <rect x="280" y="330" width="110" height="120" stroke="#2e7a54" stroke-width="4"/>
    <rect x="410" y="330" width="110" height="120" stroke="#2e7a54" stroke-width="4"/>
    <circle cx="400" cy="140" r="22" stroke="${LG_GOLD}" stroke-width="6"/>
    <circle cx="400" cy="112" r="9" fill="${LG_GOLD}" stroke="none"/>
    <circle cx="520" cy="290" r="9" fill="${LG_GOLD}" stroke="none"/>
    <rect x="${x0 - 14}" y="240" width="${n * w + 28}" height="66" rx="4" fill="#e8c062" stroke="#9c6b00" stroke-width="3"/>
    ${Array.from({ length: n }, (_, k) => `<path d="M${x0 + k * w + 8} 292 h${w - 16}" stroke="#7a5200" stroke-width="3"/>
      ${revealed[k] ? `<text x="${x0 + k * w + w / 2}" y="286" text-anchor="middle" stroke="none" fill="#5a3c00" font-family="Cormorant Garamond, Georgia, serif" font-weight="700" font-size="40">${revealed[k]}</text>` : ''}`).join('')}
    <rect x="20" y="300" width="214" height="10" fill="#7a4a2a" stroke="none"/>
    ${sc.keepsakes.map((id, i) => lgPlace(id, 48 + i * 53, 272, 50)).join('')}
    <g transform="translate(600 200) scale(2.2)">${LG_ICONS.holly}</g>
    <path d="M590 470 C600 430 650 420 700 430 C740 436 760 460 770 470 Z" fill="#fff" stroke="#d9d2c4" stroke-width="2"/>
  `);
}

// A tall candle for the TV: the wax shortens as the half hour burns, then a fresh one is lit.
function lgCandle(fraction) {
  const h = Math.max(6, 150 * (1 - fraction));
  return `<svg class="lg-candle" viewBox="0 0 60 220" aria-hidden="true">
    <path class="lg-flame" d="M30 ${190 - h - 40} C40 ${190 - h - 26} 39 ${190 - h - 14} 30 ${190 - h - 8} C21 ${190 - h - 14} 20 ${190 - h - 26} 30 ${190 - h - 40} Z" fill="#f2c94c" stroke="${LG_ORANGE}" stroke-width="2"/>
    <path d="M30 ${190 - h - 8} V${190 - h}" stroke="#17161a" stroke-width="2"/>
    <rect x="18" y="${190 - h}" width="24" height="${h}" fill="#fffdf6" stroke="#17161a" stroke-width="2.5"/>
    <path d="M4 192 H56 M10 192 a20 7 0 0 0 40 0" fill="none" stroke="#17161a" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}
