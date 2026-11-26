// Family Trivia server: one host screen (/host), players join from phones (/).
// Live updates go out over Server-Sent Events; players post answers to a tiny JSON API.

import http from 'node:http';
import os from 'node:os';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import QRCode from 'qrcode';
import { QUESTIONS, CATEGORIES } from './questions.js';

const PORT = Number(process.env.PORT) || 3030;
const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.join(ROOT, 'public');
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
const usedQuestions = new Set(); // question text, so "play again" serves fresh questions

const game = {
  phase: 'lobby', // lobby | question | reveal | final
  settings: { categories: [...CATEGORIES], perCategory: 4, seconds: 20 },
  deck: [],
  index: -1,
  current: null, // { c, q, options, correct }
  startedAt: 0,
  deadline: 0,
  timer: null,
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

function buildDeck() {
  const { categories, perCategory } = game.settings;
  const piles = categories.map(cat => {
    let pool = QUESTIONS.filter(q => q.c === cat && !usedQuestions.has(q.q));
    if (pool.length < perCategory) pool = QUESTIONS.filter(q => q.c === cat); // recycle if exhausted
    return shuffle(pool).slice(0, perCategory);
  });
  // Deal round-robin from shuffled category order so categories alternate.
  const deck = [];
  for (let i = 0; i < perCategory; i++) {
    for (const pile of shuffle(piles)) if (pile[i]) deck.push(pile[i]);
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
  usedQuestions.add(src.q);
  const options = shuffle([src.a, ...src.w]);
  game.current = { c: src.c, q: src.q, options, correct: options.indexOf(src.a) };
  game.counts = [0, 0, 0, 0];
  for (const p of players.values()) { p.answer = null; p.lastGain = 0; p.lastCorrect = false; }
  game.phase = 'question';
  game.startedAt = Date.now();
  game.deadline = game.startedAt + game.settings.seconds * 1000;
  game.timer = setTimeout(reveal, game.settings.seconds * 1000 + 300);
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
  const limit = game.settings.seconds * 1000;
  for (const p of players.values()) {
    if (!p.bot) continue;
    const delay = 1200 + Math.random() * limit * 0.7;
    setTimeout(() => {
      if (game.phase !== 'question' || game.index !== index || !players.has(p.id) || p.answer) return;
      const right = Math.random() < p.skill;
      const wrong = [0, 1, 2, 3].filter(i => i !== game.current.correct);
      recordAnswer(p, right ? game.current.correct : wrong[Math.floor(Math.random() * 3)]);
    }, delay);
  }
}

function recordAnswer(pl, choice) {
  pl.answer = { choice, ms: Date.now() - game.startedAt };
  game.counts[choice] += 1;
  broadcast();
  maybeRevealEarly();
}

function reveal() {
  if (game.phase !== 'question') return;
  clearTimeout(game.timer);
  const limit = game.settings.seconds * 1000;
  for (const p of players.values()) {
    const correct = p.answer && p.answer.choice === game.current.correct;
    if (correct) {
      const frac = Math.max(0, 1 - p.answer.ms / limit);
      p.streak += 1;
      p.lastGain = 500 + Math.round(500 * frac);
    } else {
      p.streak = 0;
      p.lastGain = 0;
    }
    p.lastCorrect = Boolean(correct);
    p.score += p.lastGain;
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
  return {
    index: game.index + 1,
    total: game.deck.length,
    category: game.current.c,
    text: game.current.q,
    options: game.current.options,
    seconds: game.settings.seconds,
    remainingMs: Math.max(0, game.deadline - Date.now()),
    correct: includeAnswer ? game.current.correct : undefined,
  };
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
    available: Object.fromEntries(CATEGORIES.map(c => [c, QUESTIONS.filter(q => q.c === c && !usedQuestions.has(q.q)).length])),
    settings: game.settings,
    question: questionView(showAnswer),
    counts: showAnswer ? game.counts : undefined,
    answeredCount: [...players.values()].filter(p => p.answer).length,
    players: ranked().map(p => ({
      id: p.id, name: p.name, score: p.score, online: online.has(p.id), bot: Boolean(p.bot),
      answered: Boolean(p.answer), gain: p.lastGain, correct: p.lastCorrect, streak: p.streak,
      rank: rankOf(p.id),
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
    view.myAnswer = me.answer ? me.answer.choice : null;
  }
  if (game.phase === 'reveal') {
    view.question = questionView(true);
    view.myAnswer = me.answer ? me.answer.choice : null;
    view.result = { correct: me.lastCorrect, gain: me.lastGain };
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
    const { id, choice } = await readJson(req);
    const pl = players.get(id);
    if (!pl) return json(res, 404, { error: 'Not in the game' });
    if (game.phase !== 'question') return json(res, 409, { error: 'Too late' });
    if (pl.answer) return json(res, 409, { error: 'Already answered' });
    if (![0, 1, 2, 3].includes(choice)) return json(res, 400, { error: 'Bad choice' });
    const ms = Date.now() - game.startedAt;
    if (ms > game.settings.seconds * 1000 + 250) return json(res, 409, { error: 'Too late' });
    recordAnswer(pl, choice);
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
      game.settings = { categories: cats.length ? cats : game.settings.categories, perCategory: per, seconds: secs };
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
      // Test-mode reset: everyone out, fresh question pool.
      clearTimeout(game.timer);
      players.clear();
      usedQuestions.clear();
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
