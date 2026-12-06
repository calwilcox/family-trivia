// Sketchbook: one player draws on their phone, the drawing appears on the TV, and
// everyone else types guesses on their phones.
//
// A turn: the drawer picks one of three words (easy, medium, hard), then draws for
// `seconds`. Guessers earn 500 plus up to 500 for speed; the drawer earns 200 for each
// person who gets it, plus 200 more if everyone does. Harder words multiply both.

import { WORDS as CLASSIC_WORDS, CHRISTMAS_WORDS, LEVELS, MULTIPLIER } from '../words.js';

const PICK_SECONDS = 15; // time to choose a word before one is chosen for you
const REVEAL_SECONDS = 8; // how long the finished drawing stays up before the game moves on
const wordKey = w => 'word:' + w;

// ── Judging guesses ──────────────────────────────────────────
// "Writer's Block!" → "writers block"; "the yo-yo" → "yo yo"
function norm(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/&/g, ' and ').replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/^(a|an|the) /, '');
}
const compact = s => s.replace(/ /g, '');
const singular = s => s.replace(/(es|s)$/, '');

// Edits to turn a into b: a letter added, dropped, changed, or two swapped ("pengiun").
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

// 'correct', 'close' (a letter or so off), or 'wrong'.
export function judge(guess, word) {
  const g = norm(guess), w = norm(word);
  if (!g) return 'wrong';
  const gc = compact(g), wc = compact(w);
  if (gc === wc || singular(gc) === singular(wc)) return 'correct';
  // The word inside a short guess counts: "a big penguin" for "penguin".
  if (g.split(' ').length <= 4 && ` ${g} `.includes(` ${w} `)) return 'correct';
  if (wc.length > 3 && distance(gc, wc) <= (wc.length >= 8 ? 2 : 1)) return 'close';
  return 'wrong';
}

const round10 = n => Math.round(n / 10) * 10;

export function createSketch(ctx) {
  const { game, players, used, markUsed, broadcast, sendToHosts, connectedPlayerIds, shuffle, finish, showStandings, clock } = ctx;

  const words = () => (game.theme === 'christmas' ? CHRISTMAS_WORDS : CLASSIC_WORDS); // this edition's word bank
  const s = {
    settings: { turns: 1, seconds: 25 },
    order: [], // drawing order, player ids; late joiners are added to the end
    drawn: new Map(), // id -> turns drawn so far
    turnNo: 0,
    drawerId: null,
    choices: [], // [{ word, level }]
    word: null,
    level: null,
    startedAt: 0,
    deadline: 0,
    limit: 0, // ms for the current phase
    timers: [],
    strokes: [], // [{ c: color, w: width, p: [x, y, x, y, …] }], coordinates 0–1000
    drawSeq: 0,
    hintSlots: [], // letter positions, in the order they're revealed
    feed: [], // [{ kind: 'guess' | 'close' | 'got', name, text? }]
    result: null,
  };

  const later = (fn, ms) => { s.timers.push(clock.later(fn, ms)); };
  const clearTimers = () => { s.timers.forEach(clock.cancel); s.timers = []; };
  const drawer = () => players.get(s.drawerId);
  const humans = () => [...players.values()].filter(p => !p.bot);

  function wordsLeft() {
    return Object.fromEntries(LEVELS.map(l => [l, words()[l].filter(w => !used.has(wordKey(w))).length]));
  }

  function pickWord(level, avoid) {
    const fresh = words()[level].filter(w => !used.has(wordKey(w)) && !avoid.includes(w));
    const pool = fresh.length ? fresh : words()[level].filter(w => !avoid.includes(w)); // ran out: reuse
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // Next player to draw: rotate through the order, one turn each per pass. Simulated
  // players never draw, and anyone offline is passed over until they're back.
  function nextDrawer() {
    for (const p of players.values()) if (!s.order.includes(p.id)) s.order.push(p.id);
    const online = connectedPlayerIds();
    for (let pass = 1; pass <= s.settings.turns; pass++) {
      for (const id of s.order) {
        const p = players.get(id);
        if (!p || p.bot || !online.has(id)) continue;
        if ((s.drawn.get(id) || 0) < pass) return p;
      }
    }
    return null;
  }

  function totalTurns() {
    const remaining = humans().reduce((n, p) => n + Math.max(0, s.settings.turns - (s.drawn.get(p.id) || 0)), 0);
    return s.turnNo + remaining; // the current turn is already counted in turnNo
  }

  // ── Turn flow: pick → draw → reveal ──
  function startTurn() {
    clearTimers();
    const p = nextDrawer();
    if (!p) return finish();
    s.turnNo += 1;
    s.drawerId = p.id;
    s.drawn.set(p.id, (s.drawn.get(p.id) || 0) + 1);
    s.choices = [];
    for (const level of LEVELS) s.choices.push({ level, word: pickWord(level, s.choices.map(c => c.word)) });
    s.word = null;
    s.level = null;
    s.strokes = [];
    s.drawSeq = 0;
    s.feed = [];
    s.result = null;
    for (const pl of players.values()) { pl.got = null; pl.lastGain = 0; pl.guesses = []; pl.lastGuessAt = 0; }
    game.phase = 'pick';
    s.limit = PICK_SECONDS * 1000;
    s.startedAt = clock.now();
    s.deadline = s.startedAt + s.limit;
    later(() => choose(1), s.limit + 300); // nothing chosen: take the medium word
    broadcast();
  }

  function choose(i) {
    if (game.phase !== 'pick' || !s.choices[i]) return;
    clearTimers();
    s.word = s.choices[i].word;
    s.level = s.choices[i].level;
    markUsed(wordKey(s.word));
    const letters = [...s.word].map((ch, k) => (/[a-z0-9]/i.test(ch) ? k : -1)).filter(k => k >= 0);
    s.hintSlots = shuffle(letters);
    game.phase = 'draw';
    s.limit = s.settings.seconds * 1000;
    s.startedAt = clock.now();
    s.deadline = s.startedAt + s.limit;
    later(endTurn, s.limit + 300);
    // Hints: a letter at the halfway mark, a second at three quarters for longer words.
    later(broadcast, s.limit * 0.5);
    later(broadcast, s.limit * 0.75);
    broadcast();
    scheduleBots();
  }

  function hint() {
    const elapsed = clock.now() - s.startedAt;
    const n = s.hintSlots.length;
    let shown = 0;
    if (elapsed >= s.limit * 0.5 - 50 && n >= 4) shown = 1;
    if (elapsed >= s.limit * 0.75 - 50 && n >= 7) shown = 2;
    shown = Math.min(shown, Math.floor(n / 3));
    const open = new Set(s.hintSlots.slice(0, shown));
    return [...s.word].map((ch, k) => (/[a-z0-9]/i.test(ch) ? (open.has(k) ? ch : '') : ch));
  }

  const guessers = () => {
    const online = connectedPlayerIds();
    return [...players.values()].filter(p => p.id !== s.drawerId && (online.has(p.id) || p.got != null));
  };

  function maybeEndEarly() {
    if (game.phase !== 'draw') return;
    const g = guessers();
    if (g.length && g.every(p => p.got != null)) {
      clearTimers();
      later(endTurn, 1500); // a beat to enjoy the last ✓
    }
  }

  function endTurn() {
    if (game.phase !== 'draw') return;
    clearTimers();
    const mult = MULTIPLIER[s.level];
    const g = guessers();
    const got = g.filter(p => p.got != null).length;
    const everyone = got > 0 && got === g.length;
    const d = drawer();
    const gain = round10((200 * got + (everyone ? 200 : 0)) * mult);
    if (d) { d.score += gain; d.lastGain = gain; }
    s.result = { word: s.word, level: s.level, drawerGain: gain, got, of: g.length, everyone };
    game.phase = 'reveal';
    s.limit = REVEAL_SECONDS * 1000;
    s.startedAt = clock.now();
    s.deadline = s.startedAt + s.limit;
    later(afterReveal, s.limit);
    broadcast();
  }

  // After each drawing, the standings; after the last, straight to the final page.
  function afterReveal() {
    if (game.phase !== 'reveal') return;
    clearTimers();
    if (!nextDrawer()) return finish();
    showStandings({ after: 'turn', no: s.turnNo, total: totalTurns(), seconds: 9, then: startTurn });
  }

  // ── Guessing ──
  function guess(pl, text) {
    const verdict = judge(text, s.word);
    pl.guesses.push({ text, verdict });
    if (pl.guesses.length > 30) pl.guesses.shift();
    let gain = 0;
    if (verdict === 'correct') {
      const ms = clock.now() - s.startedAt;
      pl.got = ms;
      gain = round10((500 + 500 * Math.max(0, 1 - ms / s.limit)) * MULTIPLIER[s.level]);
      pl.lastGain = gain;
      pl.score += gain;
      s.feed.push({ kind: 'got', name: pl.name });
    } else if (verdict === 'close') {
      s.feed.push({ kind: 'close', name: pl.name }); // never the text: it would give the word away
    } else {
      s.feed.push({ kind: 'guess', name: pl.name, text });
    }
    if (s.feed.length > 40) s.feed.shift();
    broadcast();
    if (verdict === 'correct') maybeEndEarly();
    return { verdict, gain };
  }

  // Test-mode bots: a wrong guess or two, then usually the right one.
  function scheduleBots() {
    const turn = s.turnNo;
    const all = LEVELS.flatMap(l => words()[l]);
    for (const p of players.values()) {
      if (!p.bot) continue;
      const at = (ms, text) => later(() => {
        if (game.phase !== 'draw' || s.turnNo !== turn || !players.has(p.id) || p.got != null) return;
        guess(p, text);
      }, ms);
      const wrongs = Math.floor(Math.random() * 3);
      for (let k = 0; k < wrongs; k++) at(2000 + Math.random() * s.limit * 0.8, all[Math.floor(Math.random() * all.length)]);
      if (Math.random() < p.skill + 0.15) at(4000 + Math.random() * s.limit * 0.8, s.word);
    }
  }

  // ── Drawing ──
  // Ops from the drawer's phone, in order:
  //   ['b', color, size, x, y]  begin a stroke     ['m', x, y, x, y, …]  extend it
  //   ['u']                      undo last stroke  ['c']                  clear
  const coord = v => Math.max(0, Math.min(1000, Math.round(Number(v) || 0)));
  function applyOps(ops) {
    const clean = [];
    for (const op of ops.slice(0, 600)) {
      if (!Array.isArray(op)) continue;
      if (op[0] === 'b' && s.strokes.length < 3000) {
        const c = Math.max(0, Math.min(8, op[1] | 0)), w = Math.max(0, Math.min(2, op[2] | 0));
        const st = { c, w, p: [coord(op[3]), coord(op[4])] };
        s.strokes.push(st);
        clean.push(['b', c, w, ...st.p]);
      } else if (op[0] === 'm' && s.strokes.length) {
        const st = s.strokes[s.strokes.length - 1];
        const pts = op.slice(1, 801).map(coord);
        if (pts.length % 2) pts.pop();
        if (st.p.length + pts.length > 8000) continue;
        st.p.push(...pts);
        clean.push(['m', ...pts]);
      } else if (op[0] === 'u') {
        s.strokes.pop();
        clean.push(['u']);
      } else if (op[0] === 'c') {
        s.strokes = [];
        clean.push(['c']);
      }
    }
    if (!clean.length) return;
    s.drawSeq += 1;
    sendToHosts('draw', { turn: s.turnNo, seq: s.drawSeq, ops: clean });
  }

  function turnBase() {
    const d = drawer();
    return {
      no: s.turnNo,
      total: totalTurns(),
      drawerId: s.drawerId,
      drawerName: d ? d.name : 'Someone',
      seconds: s.limit / 1000,
      remainingMs: Math.max(0, s.deadline - clock.now()),
    };
  }

  return {
    id: 'sketch',
    title: 'Sketchbook',

    setSettings(body) {
      const turns = [1, 2, 3].includes(Number(body.turns)) ? Number(body.turns) : s.settings.turns;
      const seconds = Math.min(90, Math.max(10, Number(body.seconds) || s.settings.seconds));
      s.settings = { turns, seconds };
    },

    start() {
      s.order = shuffle(humans().map(p => p.id));
      s.drawn = new Map();
      s.turnNo = 0;
      startTurn();
    },
    advance() { endTurn(); }, // host ended the drawing early
    skip() { if (game.phase === 'pick') startTurn(); }, // drawer isn't there: move on
    next() { afterReveal(); }, // host skipped ahead
    stop() { clearTimers(); s.turnNo = 0; s.drawerId = null; s.word = null; s.strokes = []; s.feed = []; },
    onPlayersChanged() { maybeEndEarly(); },

    hostView() {
      const n = Math.max(1, humans().length);
      const view = {
        settings: s.settings,
        wordsLeft: wordsLeft(),
        plan: { turns: n * s.settings.turns, minutes: Math.round((n * s.settings.turns * (s.settings.seconds + 30)) / 60) + 2 },
      };
      if (['pick', 'draw', 'reveal'].includes(game.phase)) {
        const g = guessers();
        view.turn = {
          ...turnBase(),
          level: game.phase === 'pick' ? null : s.level,
          hint: game.phase === 'draw' ? hint() : null,
          strokes: game.phase === 'pick' ? [] : s.strokes,
          seq: s.drawSeq,
          feed: s.feed.slice(-14),
          gotCount: g.filter(p => p.got != null).length,
          guesserCount: g.length,
          result: game.phase === 'reveal' ? s.result : null,
        };
        if (game.phase === 'reveal') view.auto = { seconds: REVEAL_SECONDS, remainingMs: Math.max(0, s.deadline - clock.now()) };
      }
      return view;
    },
    playerExtras(p) {
      return { got: p.got != null, gain: p.lastGain || 0, drawing: p.id === s.drawerId };
    },
    playerView(me) {
      if (!['pick', 'draw', 'reveal'].includes(game.phase)) return {};
      const turn = turnBase();
      const iDraw = me.id === s.drawerId;
      if (game.phase === 'pick') return { turn: { ...turn, iDraw, choices: iDraw ? s.choices : null } };
      if (game.phase === 'draw') {
        const g = guessers();
        if (iDraw) {
          return { turn: { ...turn, iDraw, word: s.word, level: s.level, strokes: s.strokes,
            got: g.filter(p => p.got != null).map(p => p.name), guesserCount: g.length } };
        }
        return { turn: { ...turn, iDraw, level: s.level, hint: hint(), got: me.got != null, gain: me.lastGain || 0,
          word: me.got != null ? s.word : null, guesses: (me.guesses || []).slice(-6) } };
      }
      return { turn: { ...turn, iDraw, result: s.result, gain: me.lastGain || 0, got: me.got != null } };
    },

    // Phone actions. Returns [status, body].
    act(action, pl, body) {
      if (action === 'pick') {
        if (game.phase !== 'pick' || pl.id !== s.drawerId) return [409, { error: 'Not your turn to pick' }];
        const i = Number(body.choice);
        if (![0, 1, 2].includes(i)) return [400, { error: 'Bad choice' }];
        choose(i);
        return [200, { ok: true }];
      }
      if (action === 'draw') {
        if (game.phase !== 'draw' || pl.id !== s.drawerId || Number(body.turn) !== s.turnNo) return [409, { error: 'Not drawing now' }];
        if (Array.isArray(body.ops)) applyOps(body.ops);
        return [200, { ok: true }];
      }
      if (action === 'guess') {
        if (game.phase !== 'draw') return [409, { error: 'Not guessing now' }];
        if (pl.id === s.drawerId) return [409, { error: "You're drawing" }];
        if (pl.got != null) return [409, { error: 'You already got it' }];
        const text = String(body.text || '').replace(/\s+/g, ' ').trim().slice(0, 40);
        if (!text) return [400, { error: 'Type a guess' }];
        if (Date.now() - (pl.lastGuessAt || 0) < 400) return [429, { error: 'Slow down' }];
        pl.lastGuessAt = Date.now();
        return [200, { ok: true, ...guess(pl, text) }];
      }
      return [404, { error: 'Unknown action' }];
    },
  };
}
