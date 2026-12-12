// Family game night server: one host screen (/host), players join from phones (/).
// Live updates go out over Server-Sent Events; players post to a tiny JSON API.
// Each game lives in games/: trivia.js, sketch.js (drawing), repartee.js (funny answers) and ledger.js
// (the escape room). This file holds
// what they share: players, connections, the lobby, scores, and played-question history.

import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { createTrivia } from './games/trivia.js';
import { createSketch } from './games/sketch.js';
import { createRepartee } from './games/repartee.js';
import { createLedger } from './games/ledger.js';
import config from './config.js';

const PORT = Number(process.env.PORT) || 3030;
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const NOSLEEP = path.join(ROOT, 'node_modules', 'nosleep.js', 'dist', 'NoSleep.min.js'); // keeps phone screens awake
const HOST_KEY = crypto.randomBytes(6).toString('hex'); // 12 characters: too many to guess
const TEST_MODE = process.argv.includes('--test');
const MAX_PLAYERS = 30; // the screens are laid out for up to 20; this stops anyone flooding the lobby

// ── Network address for phones ───────────────────────────────
function lanAddress() {
  const candidates = [];
  for (const [name, addrs] of Object.entries(os.networkInterfaces())) {
    for (const a of addrs || []) {
      if (a.family === 'IPv4' && !a.internal) candidates.push({ name, address: a.address });
    }
  }
  const pref = candidates.find(c => c.name === 'en0') ||
    candidates.find(c => /^(192\.168|10\.|172\.(1[6-9]|2\d|3[01]))/.test(c.address)) ||
    candidates[0];
  return pref ? pref.address : 'localhost';
}
const JOIN_URL = process.env.JOIN_URL || `http://${lanAddress()}:${PORT}`;
let JOIN_QR = '';
QRCode.toString(JOIN_URL, { type: 'svg', margin: 1, color: { dark: '#1e1b17', light: '#ffffff' } })
  .then(svg => { JOIN_QR = svg; broadcast(); });

// ── Shared state ─────────────────────────────────────────────
const players = new Map(); // id -> { id, name, score, bot?, skill?, …fields each game adds }
const clients = new Set(); // { res, role: 'host'|'player', id }

// Questions and words already played, kept on disk so they never come back, even after a
// restart. Games with simulated players (testing) are not recorded. PLAYED_FILE overrides the path.
const PLAYED_FILE = process.env.PLAYED_FILE || path.join(ROOT, 'played.json');
function loadPlayed() {
  try { return new Set(JSON.parse(fs.readFileSync(PLAYED_FILE, 'utf8'))); } catch { return new Set(); }
}
const played = loadPlayed();
const used = new Set(played); // played for real, plus anything seen this session
function markUsed(key) {
  used.add(key);
  if ([...players.values()].some(p => p.bot) || played.has(key)) return;
  played.add(key);
  fs.writeFileSync(PLAYED_FILE, JSON.stringify([...played], null, 1));
}

// phase: lobby | standings | final, or the current game's own phases
// (trivia: question | reveal; sketch: pick | draw | reveal; repartee: write | vote | result; ledger: lock | opened)
// theme: 'classic' (named in config.js), 'general' or 'christmas'; every game draws its questions, words or prompts from it.
const game = { mode: 'trivia', phase: 'lobby', theme: 'classic' };

// ── The game clock: every timer and countdown runs on it, so Pause can stop them all ──
// clock.now() is game time: it stands still while paused. clock.later() is a pausable
// setTimeout. On resume, every waiting timer picks up where it left off.
const clock = (() => {
  let pausedAt = 0, offset = 0;
  const jobs = new Set();
  const now = () => (pausedAt || Date.now()) - offset;
  const arm = job => { job.h = setTimeout(() => { jobs.delete(job); job.fn(); }, Math.max(0, job.due - now())); };
  return {
    now,
    later(fn, ms) { const job = { fn, due: now() + ms, h: null }; jobs.add(job); if (!pausedAt) arm(job); return job; },
    cancel(job) { if (!job) return; clearTimeout(job.h); jobs.delete(job); },
    pause() { if (pausedAt) return; pausedAt = Date.now(); for (const j of jobs) clearTimeout(j.h); },
    resume() { if (!pausedAt) return; offset += Date.now() - pausedAt; pausedAt = 0; for (const j of jobs) arm(j); },
    get paused() { return Boolean(pausedAt); },
  };
})();

const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

function ranked() {
  return [...players.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
function rankOf(id) {
  const me = players.get(id);
  if (!me) return null;
  return 1 + ranked().filter(p => p.score > me.score).length; // ties share a rank
}
function connectedPlayerIds() {
  const ids = new Set();
  for (const p of players.values()) if (p.bot) ids.add(p.id); // bots are always "online"
  for (const c of clients) if (c.role === 'player' && players.has(c.id)) ids.add(c.id);
  return ids;
}

// ── Standings: a beat between questions, turns and rounds ────
// Every game calls showStandings() when a stretch of scoring ends. The screen compares the
// board with the last time it was shown: who gained what, and who moved up or down.
const standings = {
  prev: new Map(), // id -> { score, rank } when standings were last shown (or the game began)
  shown: 0, // times shown this game; the first has no earlier order to compare with
  info: null, // { after: 'question' | 'turn' | 'round', no, total, final? }
  seconds: 0, // 0: wait for the host
  until: 0,
  then: null,
  timer: null,
};

function snapshotStandings() {
  standings.prev = new Map([...players.values()].map(p => [p.id, { score: p.score, rank: rankOf(p.id) }]));
}

function resetStandings() {
  clock.cancel(standings.timer);
  standings.then = null;
  standings.shown = 0;
  snapshotStandings();
}

function showStandings({ seconds = 0, then, ...info }) {
  clock.cancel(standings.timer);
  standings.info = info;
  standings.seconds = seconds;
  standings.until = clock.now() + seconds * 1000;
  standings.then = then;
  game.phase = 'standings';
  if (seconds) standings.timer = clock.later(leaveStandings, seconds * 1000);
  broadcast();
}

function leaveStandings() {
  if (game.phase !== 'standings') return;
  clock.cancel(standings.timer);
  standings.shown += 1;
  snapshotStandings();
  const then = standings.then;
  standings.then = null;
  then();
}

// No earlier order to compare with: the first standings of a game, or everyone was level last
// time (say, nobody scored in Round I). Places "lost" from a tie for first would mislead.
function noEarlierOrder() {
  const scores = [...standings.prev.values()].map(v => v.score);
  return standings.shown === 0 || scores.every(x => x === scores[0]);
}

// Everyone, best first, with what changed since standings were last shown.
function standingsRows() {
  const first = noEarlierOrder();
  const before = id => standings.prev.get(id);
  // The order last time; anyone who joined since starts at the bottom.
  const prevOrder = [...players.values()]
    .sort((a, b) => (before(b.id)?.score ?? -1) - (before(a.id)?.score ?? -1) || a.name.localeCompare(b.name))
    .map(p => p.id);
  return ranked().map(p => {
    const pv = before(p.id);
    const rank = rankOf(p.id);
    return {
      id: p.id, name: p.name, score: p.score, rank, streak: p.streak || 0,
      prevScore: pv ? pv.score : 0,
      gain: p.score - (pv ? pv.score : 0),
      prevRank: pv && !first ? pv.rank : null,
      move: pv && !first ? pv.rank - rank : null, // positive: climbed
      from: prevOrder.indexOf(p.id),
    };
  });
}

function standingsView() {
  return {
    ...standings.info,
    first: noEarlierOrder(),
    seconds: standings.seconds,
    remainingMs: Math.max(0, standings.until - clock.now()),
    rows: standingsRows(),
  };
}

// One player's view: their place, how it changed, and who's just ahead and behind.
function myStanding(id) {
  const rows = standingsRows();
  const i = rows.findIndex(r => r.id === id);
  if (i < 0) return null;
  const me = rows[i];
  const above = rows.slice(0, i).reverse().find(r => r.score > me.score);
  const second = rows.find(r => r.id !== id);
  return {
    ...standings.info,
    first: noEarlierOrder(),
    rank: me.rank, prevRank: me.prevRank, move: me.move, gain: me.gain, score: me.score, of: rows.length,
    chase: above ? { name: above.name, gap: above.score - me.score } : null,
    leadBy: me.rank === 1 && second && second.score < me.score ? me.score - second.score : null,
    near: rows.slice(Math.max(0, i - 1), i + 2).map(r => ({ name: r.name, score: r.score, rank: r.rank, me: r.id === id })),
  };
}

function finish() {
  mode().stop();
  clock.cancel(standings.timer);
  clock.resume();
  game.phase = 'final';
  broadcast();
}

function toLobby() {
  mode().stop();
  clock.cancel(standings.timer);
  clock.resume();
  game.phase = 'lobby';
  for (const p of players.values()) { p.score = 0; p.streak = 0; p.lastGain = 0; }
  broadcast();
}

const ctx = { game, players, used, markUsed, broadcast, sendToHosts, connectedPlayerIds, shuffle, finish, showStandings, clock };
const MODES = { trivia: createTrivia(ctx), sketch: createSketch(ctx), kids: createSketch(ctx, { kids: true }), repartee: createRepartee(ctx), ledger: createLedger(ctx) };
const mode = () => MODES[game.mode];

// ── Test-mode bots: simulated players that play on their own ──
const BOT_NAMES = ['Austen', 'Brontë', 'Melville', 'Twain', 'Woolf', 'Orwell', 'Eliot', 'Hardy', 'Wilde', 'Poe', 'Alcott', 'Thoreau',
  'Dickens', 'Tolkien', 'Hugo', 'Fitzgerald', 'Faulkner', 'Steinbeck', 'Shelley', 'Kipling'];

function addBots(count) {
  let made = 0;
  for (const name of BOT_NAMES) {
    if (made >= count) break;
    const id = 'bot-' + name;
    if (players.has(id) || [...players.values()].some(p => p.name.toLowerCase() === name.toLowerCase())) continue;
    players.set(id, { id, name, score: 0, streak: 0, bot: true, skill: 0.35 + Math.random() * 0.45 });
    made += 1;
  }
  broadcast();
}

function removeBots() {
  for (const [id, p] of players) if (p.bot) players.delete(id);
  broadcast();
  mode().onPlayersChanged();
}

// ── Views ────────────────────────────────────────────────────
function hostView() {
  const online = connectedPlayerIds();
  const m = mode();
  return {
    role: 'host',
    mode: game.mode,
    theme: game.theme,
    editionName: config.editionName || 'Family',
    modes: Object.values(MODES).map(x => ({ id: x.id, title: x.title, editions: x.editions || null })), // editions: null means all three
    phase: game.phase,
    paused: clock.paused,
    joinUrl: JOIN_URL,
    qr: JOIN_QR,
    ...m.hostView(),
    ...(game.phase === 'standings' ? { standings: standingsView() } : {}),
    players: ranked().map(p => ({
      id: p.id, name: p.name, score: p.score, online: online.has(p.id), bot: Boolean(p.bot), rank: rankOf(p.id),
      ...m.playerExtras(p),
    })),
  };
}

function playerView(id) {
  const me = players.get(id);
  const base = { role: 'player', mode: game.mode, theme: game.theme, phase: game.phase, paused: clock.paused, playerCount: players.size };
  if (!me) return { ...base, joined: false };
  const view = {
    ...base,
    joined: true,
    me: { name: me.name, score: me.score, rank: rankOf(id), streak: me.streak || 0 },
    ...mode().playerView(me),
  };
  if (game.phase === 'standings') view.standing = myStanding(id);
  if (game.phase === 'final') view.podium = ranked().slice(0, 3).map(p => ({ name: p.name, score: p.score }));
  return view;
}

function send(client) {
  const data = client.role === 'host' ? hostView() : playerView(client.id);
  client.res.write(`data: ${JSON.stringify(data)}\n\n`);
}
function broadcast() {
  for (const c of clients) send(c);
}
// A named event for host screens only, such as the strokes of a drawing as they arrive.
function sendToHosts(event, data) {
  const msg = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const c of clients) if (c.role === 'host') c.res.write(msg);
}

// Keep connections alive through phones' sleepy Wi-Fi and any proxies.
setInterval(() => { for (const c of clients) c.res.write('event: ping\ndata: 1\n\n'); }, 8000);

// ── HTTP ─────────────────────────────────────────────────────
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon' };

function serveFile(res, file) {
  const full = path.join(PUBLIC, file);
  if (!full.startsWith(PUBLIC)) { res.writeHead(403).end(); return; }
  fs.readFile(full, (err, buf) => {
    if (err) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(full)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(buf);
  });
}

function readJson(req) {
  return new Promise(resolve => {
    let body = '';
    req.on('data', chunk => { body += chunk; if (body.length > 100000) req.destroy(); }); // room for a batch of strokes
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { resolve({}); } });
  });
}

function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

// Addresses this server answers to. A request naming any other host (a website using a DNS
// trick to reach the game from the host computer's browser) gets no host powers.
const ME = os.hostname().toLowerCase().replace(/\.local$/, '');
const OWN_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', ME, ME + '.local', lanAddress(), new URL(JOIN_URL).hostname]);
const hostName = h => { try { return new URL(`http://${h}`).hostname; } catch { return ''; } };
const ownHost = req => OWN_HOSTS.has(hostName(req.headers.host || ''));
// A browser names the page that sent a request in its Origin header. Commands only count
// from the game's own pages, so another website open on the same computer can't send them.
function fromAnotherSite(req) {
  const origin = req.headers.origin;
  if (!origin) return false; // not sent by a web page (curl, the server's own tools)
  try { return new URL(origin).host !== req.headers.host; } catch { return true; }
}

function isHost(req, url) {
  if (!ownHost(req) || fromAnotherSite(req)) return false;
  const ip = req.socket.remoteAddress || '';
  const local = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  return local || url.searchParams.get('key') === HOST_KEY || req.headers['x-host-key'] === HOST_KEY;
}

function cleanName(raw) {
  return String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 18);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;
  if (req.method === 'POST' && fromAnotherSite(req)) return json(res, 403, { error: 'Requests must come from the game' });

  // Pages
  if (req.method === 'GET' && (p === '/' || p === '/play')) return serveFile(res, 'play.html');
  if (req.method === 'GET' && p === '/host') return serveFile(res, 'host.html');
  if (req.method === 'GET' && p === '/test') {
    if (!isHost(req, url)) return json(res, 403, { error: 'Test mode only works on the computer running the game' });
    return serveFile(res, 'test.html');
  }
  if (req.method === 'GET' && p === '/nosleep.js') {
    res.writeHead(200, { 'Content-Type': 'text/javascript', 'Cache-Control': 'max-age=3600' });
    return fs.createReadStream(NOSLEEP).on('error', () => res.end()).pipe(res);
  }
  if (req.method === 'GET' && /^\/[\w.-]+\.(css|js|svg|png|ico)$/.test(p)) return serveFile(res, p.slice(1));

  // Live stream
  if (req.method === 'GET' && p === '/events') {
    const role = url.searchParams.get('role') === 'host' ? 'host' : 'player';
    if (role === 'host' && !isHost(req, url)) return json(res, 403, { error: 'Host only' });
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    });
    res.write('retry: 1500\n\n');
    const client = { res, role, id: url.searchParams.get('id') || '' };
    clients.add(client);
    send(client);
    broadcast(); // host sees who's online
    req.on('close', () => { clients.delete(client); broadcast(); });
    return;
  }

  // Player API
  if (req.method === 'POST' && p === '/api/join') {
    const { id, name } = await readJson(req);
    if (!id || typeof id !== 'string' || id.length > 64) return json(res, 400, { error: 'Missing id' });
    const clean = cleanName(name);
    if (!clean) return json(res, 400, { error: 'Please enter a name' });
    const taken = [...players.values()].some(pl => pl.id !== id && pl.name.toLowerCase() === clean.toLowerCase());
    if (taken) return json(res, 409, { error: `"${clean}" is taken. Try another name.` });
    const existing = players.get(id);
    if (!existing && players.size >= MAX_PLAYERS) return json(res, 409, { error: 'The game is full.' });
    if (existing) existing.name = clean;
    else players.set(id, { id, name: clean, score: 0, streak: 0 });
    broadcast();
    return json(res, 200, { ok: true });
  }

  // Game actions from phones: /api/answer (trivia), /api/act/pick|draw|guess (sketch), /api/act/write|vote (repartee),
  // /api/act/try|tap|hint (ledger)
  const playAction = p === '/api/answer' ? 'answer' : p.startsWith('/api/act/') ? p.slice('/api/act/'.length) : null;
  if (req.method === 'POST' && playAction) {
    const body = await readJson(req);
    const pl = players.get(body.id);
    if (!pl) return json(res, 404, { error: 'Not in the game' });
    if (game.phase === 'lobby' || game.phase === 'final') return json(res, 409, { error: 'Too late' });
    if (clock.paused) return json(res, 409, { error: 'The game is paused' });
    const [status, out] = mode().act(playAction, pl, body);
    return json(res, status, out);
  }

  // Host API
  if (req.method === 'POST' && p.startsWith('/api/host/')) {
    if (!isHost(req, url)) return json(res, 403, { error: 'Host only' });
    const action = p.slice('/api/host/'.length);
    const body = await readJson(req);
    const ok = () => json(res, 200, { ok: true });

    if (action === 'mode' && game.phase === 'lobby' && MODES[body.mode]) {
      game.mode = body.mode;
      // A game made for only some editions (Ledger is Christmas only) switches to its first.
      const eds = MODES[body.mode].editions;
      if (eds && !eds.includes(game.theme)) game.theme = eds[0];
      broadcast();
      return ok();
    }
    if (action === 'theme' && game.phase === 'lobby' && ['classic', 'general', 'christmas'].includes(body.theme)
      && (!mode().editions || mode().editions.includes(body.theme))) {
      game.theme = body.theme;
      broadcast();
      return ok();
    }
    if (action === 'settings' && game.phase === 'lobby') {
      mode().setSettings(body);
      broadcast();
      return ok();
    }
    if (action === 'start' && game.phase === 'lobby') {
      for (const pl of players.values()) { pl.score = 0; pl.streak = 0; pl.lastGain = 0; }
      clock.resume();
      resetStandings();
      mode().start();
      return ok();
    }
    if (action === 'pause' && !['lobby', 'final'].includes(game.phase)) {
      if (body.paused === false || (body.paused === undefined && clock.paused)) clock.resume(); else clock.pause();
      broadcast();
      return ok();
    }
    // Moving the game along also lifts a pause, so the next screen's clock isn't left frozen.
    if (['reveal', 'next', 'skip'].includes(action)) clock.resume();
    if (action === 'reveal') { mode().advance(); return ok(); }
    if (action === 'next') { if (game.phase === 'standings') leaveStandings(); else mode().next(); return ok(); }
    if (action === 'skip' && mode().skip) { mode().skip(); return ok(); }
    if (action === 'end') { finish(); return ok(); }
    if (action === 'lobby') { toLobby(); return ok(); }
    if (action === 'bots') { addBots(Math.min(20, Math.max(1, Number(body.count) || 5))); return ok(); }
    if (action === 'clear-bots') { removeBots(); return ok(); }
    if (action === 'reset') {
      // Test-mode reset: everyone out; forget questions and words seen while testing (never the real played list).
      players.clear();
      used.clear();
      for (const key of played) used.add(key);
      toLobby();
      return ok();
    }
    if (mode().hostAction && mode().hostAction(action, body)) return ok(); // a game's own host controls (Ledger: hint)
    if (action === 'kick') {
      players.delete(body.id);
      broadcast();
      mode().onPlayersChanged();
      return ok();
    }
    return json(res, 409, { error: `Can't ${action} now` });
  }

  res.writeHead(404).end('Not found');
});

server.listen(PORT, '0.0.0.0', () => {
  console.log('\n  Family Trivia is running\n');
  console.log(`  TV / host screen:  http://localhost:${PORT}/host`);
  console.log(`  Phones join at:    ${JOIN_URL}`);
  console.log(`  Host from another device: ${JOIN_URL}/host?key=${HOST_KEY}`);
  console.log(`  Test mode (TV + phones on one screen): http://localhost:${PORT}/test\n`);
  if (TEST_MODE) {
    addBots(5);
    import('node:child_process').then(({ exec }) => exec(`${process.platform === 'win32' ? 'start ""' : process.platform === 'darwin' ? 'open' : 'xdg-open'} http://localhost:${PORT}/test`));
  }
});
