// Ledger's little line icons, drawn in code: on the phones' clue cards, and on the TV's
// keepsake row. Ink lines with gold, holly red and evergreen. The TV's rooms are in
// ledger-scenes.js. Loaded by host.html and play.html.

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
