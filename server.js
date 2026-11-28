// Family Trivia server: one host screen (/host), players join from phones (/).
// Live updates go out over Server-Sent Events; players post answers to a tiny JSON API.

import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { QUESTIONS, CATEGORIES, WEIGHTS } from './questions.js';

const PORT = Number(process.env.PORT) || 3030;
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
const NOSLEEP = path.join(ROOT, 'node_modules', 'nosleep.js', 'dist', 'NoSleep.min.js'); // keeps phone screens awake
const HOST_KEY = crypto.randomBytes(3).toString('hex');
const TEST_MODE = process.argv.includes('--test');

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

// ── Game state ───────────────────────────────────────────────
const players = new Map(); // id -> { id, name, score, answer, lastGain, lastCorrect, streak }
const clients = new Set(); // { res, role: 'host'|'player', id }
const qKey = x => [x.q, x.quote || '', x.items ? x.items.map(i => i[0]).join('/') : ''].join('|');

// Questions already played, kept on disk so they never come back, even after a restart.
// Games with simulated players (testing) are not recorded. PLAYED_FILE overrides the path.
const PLAYED_FILE = process.env.PLAYED_FILE || path.join(ROOT, 'played.json');
function loadPlayed() {
  try { return new Set(JSON.parse(fs.readFileSync(PLAYED_FILE, 'utf8'))); } catch { return new Set(); }
}
const played = loadPlayed();
const usedQuestions = new Set(played); // played for real, plus anything seen this session
function markUsed(src) {
  const key = qKey(src);
  usedQuestions.add(key);
  if ([...players.values()].some(p => p.bot) || played.has(key)) return;
  played.add(key);
  fs.writeFileSync(PLAYED_FILE, JSON.stringify([...played], null, 1));
}
const isSpecial = x => x.type !== 'choice' || Boolean(x.quote); // number, order, and quote questions

const game = {
  phase: 'lobby', // lobby | question | reveal | final
  // weighted: categories get WEIGHTS[c] × perCategory questions (more literature, film, pop culture).
  settings: { categories: [...CATEGORIES], perCategory: 4, seconds: 20, weighted: true },
  deck: [],
  index: -1,
  current: null, // { type, c, q, quote, options, correct | answer, scale, unit | dir, details, correctOrder }
  startedAt: 0,
  deadline: 0,
  timer: null,
  qSeconds: 20, // this question's time limit
  counts: [0, 0, 0, 0],
};

const shuffle = arr => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// How many questions a category gets this round.
function countFor(cat, settings = game.settings) {
  return settings.weighted ? Math.max(1, Math.round(settings.perCategory * (WEIGHTS[cat] || 1))) : settings.perCategory;
}

function buildDeck() {
  const { categories } = game.settings;
  const piles = categories.map(cat => {
    const n = countFor(cat);
    let pool = QUESTIONS.filter(q => q.c === cat && !usedQuestions.has(qKey(q)));
    if (pool.length < n) { // running out: top up with played questions, only as many as needed
      const seen = shuffle(QUESTIONS.filter(q => q.c === cat && usedQuestions.has(qKey(q))));
      pool = [...pool, ...seen.slice(0, n - pool.length)];
    }
    // Mix in the new question types: about a third of each category's questions.
    // Rotate through the kinds (quote, number, order) so a round gets a variety, not three of one.
    const kindOf = x => (x.quote ? 'quote' : x.type);
    const byKind = shuffle(['quote', 'number', 'order']).map(k => shuffle(pool.filter(x => isSpecial(x) && kindOf(x) === k)));
    const special = [];
    for (let i = 0; byKind.some(list => list[i]); i++) for (const list of byKind) if (list[i]) special.push(list[i]);
    const plain = shuffle(pool.filter(q => !isSpecial(q)));
    const want = Math.min(special.length, Math.ceil(n / 3));
    const picked = [...special.slice(0, want), ...plain.slice(0, n - want)];
    if (picked.length < n) picked.push(...special.slice(want, want + n - picked.length));
    return shuffle(picked);
  });
  // Spread each category evenly across the game: the k-th of n questions lands near
  // position (k + ½)/n, with a little jitter. A bigger category simply appears more often.
  const deck = piles
    .flatMap(pile => pile.map((q, k) => ({ q, key: (k + 0.5 + (Math.random() - 0.5) * 0.6) / pile.length })))
    .sort((a, b) => a.key - b.key)
    .map(x => x.q);
  // Avoid the same category twice in a row where possible.
  for (let i = 1; i < deck.length; i++) {
    if (deck[i].c !== deck[i - 1].c) continue;
    const j = deck.findIndex((x, k) => k > i && x.c !== deck[i - 1].c);
    if (j > i) [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

function ranked() {
  return [...players.values()].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}
function rankOf(id) {
  const list = ranked();
  const me = players.get(id);
  if (!me) return null;
  return 1 + list.filter(p => p.score > me.score).length; // ties share a rank
}
function connectedPlayerIds() {
  const ids = new Set();
  for (const p of players.values()) if (p.bot) ids.add(p.id); // bots are always "online"
  for (const c of clients) if (c.role === 'player' && players.has(c.id)) ids.add(c.id);
  return ids;
}

function startQuestion() {
  clearTimeout(game.timer);
  game.index += 1;
  if (game.index >= game.deck.length) return finish();
  const src = game.deck[game.index];
  markUsed(src);
  const cur = { type: src.type, c: src.c, q: src.q, quote: src.quote || null };
  if (src.type === 'choice') {
    cur.options = shuffle([src.a, ...src.w]);
    cur.correct = cur.options.indexOf(src.a);
  } else if (src.type === 'number') {
    Object.assign(cur, { answer: src.a, scale: src.scale, unit: src.unit || '' });
  } else if (src.type === 'order') {
    const ranked = src.items.map((it, rank) => ({ label: it[0], detail: it[1], rank }));
    let shown;
    do { shown = shuffle(ranked); } while (shown.every((x, i) => x.rank === i)); // never show it already solved
    cur.dir = src.dir;
    cur.options = shown.map(x => x.label);
    cur.details = shown.map(x => x.detail);
    cur.correctOrder = [...shown.keys()].sort((a, b) => shown[a].rank - shown[b].rank); // option indexes, first to last
  }
  game.current = cur;
  game.counts = [0, 0, 0, 0];
  for (const p of players.values()) { p.answer = null; p.lastGain = 0; p.lastCorrect = false; p.result = null; }
  game.phase = 'question';
  game.qSeconds = game.settings.seconds + (cur.type === 'choice' ? 0 : 10); // typing and ordering take longer
  game.startedAt = Date.now();
  game.deadline = game.startedAt + game.qSeconds * 1000;
  game.timer = setTimeout(reveal, game.qSeconds * 1000 + 300);
  broadcast();
  scheduleBots();
}

// ── Test-mode bots: simulated players that answer on their own ──
const BOT_NAMES = ['Austen', 'Brontë', 'Melville', 'Twain', 'Woolf', 'Orwell', 'Eliot', 'Hardy', 'Wilde', 'Poe', 'Alcott', 'Thoreau'];

function addBots(count) {
  let made = 0;
  for (const name of BOT_NAMES) {
    if (made >= count) break;
    const id = 'bot-' + name;
    if (players.has(id) || [...players.values()].some(p => p.name.toLowerCase() === name.toLowerCase())) continue;
    players.set(id, { id, name, score: 0, answer: null, lastGain: 0, lastCorrect: false, streak: 0, bot: true, skill: 0.35 + Math.random() * 0.45 });
    made += 1;
  }
  broadcast();
}

function removeBots() {
  for (const [id, p] of players) if (p.bot) players.delete(id);
  broadcast();
  maybeRevealEarly();
}

function scheduleBots() {
  const index = game.index;
  const limit = game.qSeconds * 1000;
  for (const p of players.values()) {
    if (!p.bot) continue;
    const cur = game.current;
    const delay = (cur.type === 'choice' ? 1200 : 3000) + Math.random() * limit * 0.6;
    setTimeout(() => {
      if (game.phase !== 'question' || game.index !== index || !players.has(p.id) || p.answer) return;
      let value;
      if (cur.type === 'choice') {
        const wrong = [0, 1, 2, 3].filter(i => i !== cur.correct);
        value = Math.random() < p.skill ? cur.correct : wrong[Math.floor(Math.random() * 3)];
      } else if (cur.type === 'number') {
        const noise = (Math.random() + Math.random() - 1) * cur.scale * (1.15 - p.skill);
        value = Math.round(cur.answer + noise);
      } else {
        value = [...cur.correctOrder];
        const swaps = Math.random() < p.skill ? 0 : 1 + Math.floor(Math.random() * 2);
        for (let k = 0; k < swaps; k++) { const i = Math.floor(Math.random() * 3); [value[i], value[i + 1]] = [value[i + 1], value[i]]; }
      }
      recordAnswer(p, value);
    }, delay);
  }
}

// Check a submitted answer against the current question type. Returns undefined if invalid.
function parseAnswer(raw) {
  const t = game.current.type;
  if (t === 'choice') return [0, 1, 2, 3].includes(raw) ? raw : undefined;
  if (t === 'number') {
    const n = Number(String(raw ?? '').replace(/[,\s]/g, ''));
    return String(raw ?? '').trim() !== '' && Number.isFinite(n) && Math.abs(n) < 1e9 ? n : undefined;
  }
  if (t === 'order') {
    const ok = Array.isArray(raw) && raw.length === 4 && [0, 1, 2, 3].every(i => raw.includes(i));
    return ok ? raw.map(Number) : undefined;
  }
}

function recordAnswer(pl, value) {
  pl.answer = { value, ms: Date.now() - game.startedAt };
  if (game.current.type === 'choice') game.counts[value] += 1;
  broadcast();
  maybeRevealEarly();
}

// Points for one player on the current question.
//   choice: 500 for right, up to +500 more for speed
//   number: up to 1,000 the closer you are (zero at `scale` away); exact = 1,250; closest guess +200
//   order:  250 for each item in the right place (1,000 for perfect)
function scoreFor(p, limit) {
  const cur = game.current, a = p.answer;
  if (!a) return { gain: 0, correct: false };
  if (cur.type === 'choice') {
    const ok = a.value === cur.correct;
    return { gain: ok ? 500 + Math.round(500 * Math.max(0, 1 - a.ms / limit)) : 0, correct: ok };
  }
  if (cur.type === 'number') {
    const err = Math.abs(a.value - cur.answer);
    const gain = err === 0 ? 1250 : Math.round(1000 * Math.max(0, 1 - err / cur.scale));
    return { gain, correct: err <= cur.scale * 0.1, err, guess: a.value };
  }
  const inPlace = a.value.filter((opt, pos) => cur.correctOrder[pos] === opt).length;
  return { gain: inPlace * 250, correct: inPlace === 4, inPlace };
}

function reveal() {
  if (game.phase !== 'question') return;
  clearTimeout(game.timer);
  const limit = game.qSeconds * 1000;
  const results = new Map([...players.values()].map(p => [p.id, scoreFor(p, limit)]));
  if (game.current.type === 'number') {
    // Closest guess (or guesses, if tied) earns a bonus, as long as it scored at all.
    const scored = [...results.values()].filter(r => r.err !== undefined && r.gain > 0);
    const best = Math.min(...scored.map(r => r.err));
    for (const r of scored) if (r.err === best) { r.closest = true; r.gain += 200; }
  }
  for (const p of players.values()) {
    const r = results.get(p.id);
    p.result = r;
    p.lastGain = r.gain;
    p.lastCorrect = r.correct;
    p.streak = r.correct ? p.streak + 1 : 0;
    p.score += r.gain;
  }
  game.phase = 'reveal';
  broadcast();
}

function finish() {
  clearTimeout(game.timer);
  game.phase = 'final';
  game.current = null;
  broadcast();
}

function toLobby() {
  clearTimeout(game.timer);
  game.phase = 'lobby';
  game.deck = [];
  game.index = -1;
  game.current = null;
  for (const p of players.values()) { p.score = 0; p.answer = null; p.lastGain = 0; p.lastCorrect = false; p.streak = 0; }
  broadcast();
}

function maybeRevealEarly() {
  if (game.phase !== 'question') return;
  const online = connectedPlayerIds();
  const everyone = [...players.values()].filter(p => online.has(p.id));
  if (everyone.length && everyone.every(p => p.answer)) {
    clearTimeout(game.timer);
    game.timer = setTimeout(reveal, 700); // short beat so the last tap registers on screen
  }
}

// ── Views ────────────────────────────────────────────────────
function questionView(includeAnswer) {
  if (!game.current) return null;
  const cur = game.current;
  const v = {
    index: game.index + 1,
    total: game.deck.length,
    category: cur.c,
    type: cur.type,
    text: cur.q,
    quote: cur.quote,
    options: cur.options,
    dir: cur.dir,
    unit: cur.unit,
    seconds: game.qSeconds,
    remainingMs: Math.max(0, game.deadline - Date.now()),
  };
  if (includeAnswer) {
    if (cur.type === 'choice') v.correct = cur.correct;
    if (cur.type === 'number') v.answer = cur.answer;
    if (cur.type === 'order') { v.correctOrder = cur.correctOrder; v.details = cur.details; }
  }
  return v;
}

// Size and rough length of the next round, for the lobby.
// Per question: answering time plus ~25s at the reveal (~30s for number/order, which also get +10s).
function roundPlan() {
  const { categories, seconds } = game.settings;
  const sizes = categories.map(c => countFor(c));
  const total = sizes.reduce((a, b) => a + b, 0);
  const special = sizes.reduce((a, n) => a + Math.ceil(n / 3), 0);
  const secs = (total - special) * (seconds + 25) + special * (seconds + 10 + 30);
  return { total, counts: Object.fromEntries(categories.map((c, i) => [c, sizes[i]])), minutes: Math.round(secs / 60) + 3 };
}

function hostView() {
  const online = connectedPlayerIds();
  const showAnswer = game.phase === 'reveal';
  return {
    role: 'host',
    phase: game.phase,
    joinUrl: JOIN_URL,
    qr: JOIN_QR,
    categories: CATEGORIES,
    available: Object.fromEntries(CATEGORIES.map(c => [c, QUESTIONS.filter(q => q.c === c && !usedQuestions.has(qKey(q))).length])),
    settings: game.settings,
    round: roundPlan(),
    question: questionView(showAnswer),
    counts: showAnswer ? game.counts : undefined,
    answeredCount: [...players.values()].filter(p => p.answer).length,
    players: ranked().map(p => ({
      id: p.id, name: p.name, score: p.score, online: online.has(p.id), bot: Boolean(p.bot),
      answered: Boolean(p.answer), gain: p.lastGain, correct: p.lastCorrect, streak: p.streak,
      rank: rankOf(p.id), result: showAnswer ? p.result : undefined,
    })),
  };
}

function playerView(id) {
  const me = players.get(id);
  const base = { role: 'player', phase: game.phase, playerCount: players.size };
  if (!me) return { ...base, joined: false };
  const view = {
    ...base,
    joined: true,
    me: { name: me.name, score: me.score, rank: rankOf(id), streak: me.streak },
  };
  if (game.phase === 'question') {
    view.question = questionView(false);
    view.myAnswer = me.answer ? me.answer.value : null;
  }
  if (game.phase === 'reveal') {
    view.question = questionView(true);
    view.myAnswer = me.answer ? me.answer.value : null;
    view.result = me.result || { correct: false, gain: 0 };
  }
  if (game.phase === 'final') {
    view.podium = ranked().slice(0, 3).map(p => ({ name: p.name, score: p.score }));
  }
  return view;
}

function send(client) {
  const data = client.role === 'host' ? hostView() : playerView(client.id);
  client.res.write(`data: ${JSON.stringify(data)}\n\n`);
}
function broadcast() {
  for (const c of clients) send(c);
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
    req.on('data', chunk => { body += chunk; if (body.length > 10000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(body || '{}')); } catch { resolve({}); } });
  });
}

function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(obj));
}

function isHost(req, url) {
  const ip = req.socket.remoteAddress || '';
  const local = ip === '127.0.0.1' || ip === '::1' || ip === '::ffff:127.0.0.1';
  return local || url.searchParams.get('key') === HOST_KEY || req.headers['x-host-key'] === HOST_KEY;
}

function cleanName(raw) {
  let name = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 18);
  return name;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const p = url.pathname;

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
    let clean = cleanName(name);
    if (!clean) return json(res, 400, { error: 'Please enter a name' });
    const taken = [...players.values()].some(pl => pl.id !== id && pl.name.toLowerCase() === clean.toLowerCase());
    if (taken) return json(res, 409, { error: `"${clean}" is taken. Try another name.` });
    const existing = players.get(id);
    if (existing) existing.name = clean;
    else players.set(id, { id, name: clean, score: 0, answer: null, lastGain: 0, lastCorrect: false, streak: 0 });
    broadcast();
    return json(res, 200, { ok: true });
  }

  if (req.method === 'POST' && p === '/api/answer') {
    const body = await readJson(req);
    const id = body.id;
    const pl = players.get(id);
    if (!pl) return json(res, 404, { error: 'Not in the game' });
    if (game.phase !== 'question') return json(res, 409, { error: 'Too late' });
    if (pl.answer) return json(res, 409, { error: 'Already answered' });
    const value = parseAnswer(body.answer ?? body.choice);
    if (value === undefined) return json(res, 400, { error: game.current.type === 'number' ? 'Please enter a number' : 'Bad answer' });
    const ms = Date.now() - game.startedAt;
    if (ms > game.qSeconds * 1000 + 250) return json(res, 409, { error: 'Too late' });
    recordAnswer(pl, value);
    return json(res, 200, { ok: true });
  }

  // Host API
  if (req.method === 'POST' && p.startsWith('/api/host/')) {
    if (!isHost(req, url)) return json(res, 403, { error: 'Host only' });
    const action = p.slice('/api/host/'.length);
    const body = await readJson(req);

    if (action === 'settings' && game.phase === 'lobby') {
      const cats = Array.isArray(body.categories) ? body.categories.filter(c => CATEGORIES.includes(c)) : game.settings.categories;
      const per = Math.min(10, Math.max(1, Number(body.perCategory) || game.settings.perCategory));
      const secs = Math.min(60, Math.max(5, Number(body.seconds) || game.settings.seconds));
      const weighted = typeof body.weighted === 'boolean' ? body.weighted : game.settings.weighted;
      game.settings = { categories: cats.length ? cats : game.settings.categories, perCategory: per, seconds: secs, weighted };
      broadcast();
      return json(res, 200, { ok: true });
    }
    if (action === 'start' && game.phase === 'lobby') {
      game.deck = buildDeck();
      game.index = -1;
      for (const pl of players.values()) { pl.score = 0; pl.streak = 0; }
      startQuestion();
      return json(res, 200, { ok: true });
    }
    if (action === 'reveal') { reveal(); return json(res, 200, { ok: true }); }
    if (action === 'next' && game.phase === 'reveal') { startQuestion(); return json(res, 200, { ok: true }); }
    if (action === 'end') { finish(); return json(res, 200, { ok: true }); }
    if (action === 'lobby') { toLobby(); return json(res, 200, { ok: true }); }
    if (action === 'bots') { addBots(Math.min(12, Math.max(1, Number(body.count) || 5))); return json(res, 200, { ok: true }); }
    if (action === 'clear-bots') { removeBots(); return json(res, 200, { ok: true }); }
    if (action === 'reset') {
      // Test-mode reset: everyone out; forget questions seen while testing (never the real played list).
      clearTimeout(game.timer);
      players.clear();
      usedQuestions.clear();
      for (const key of played) usedQuestions.add(key);
      toLobby();
      return json(res, 200, { ok: true });
    }
    if (action === 'kick') {
      players.delete(body.id);
      broadcast();
      return json(res, 200, { ok: true });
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
    import('node:child_process').then(({ exec }) => exec(`open http://localhost:${PORT}/test`));
  }
});
