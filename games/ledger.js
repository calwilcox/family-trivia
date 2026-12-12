// Ledger: an escape room for everyone at once. The family is locked in Scrooge's counting
// house on Christmas Eve, and five locks stand between them and Christmas morning.
//
//   The TV shows the room. Each phone holds different clues (a rule about Marley's chain, a
//   strip of Belle's letter, what to count at the Cratchits' table, a sign the silent ghost
//   points to, a keepsake's engraving), so nobody can open a lock alone: the room has to
//   talk. Anyone can try a lock from their phone.
//
//   There are no points and no losing. A candle burns on the TV while the room works; a
//   wrong try makes it drip (ten seconds on the clock), and when it burns down another is lit.
//   Each lock has one hint, which opens once half the room asks for it.
//
// The room's content (staves, the letters, the door words) is in counting-house.js.

import { STAVES, CHAIN_LINKS, BELLE_LETTERS, TABLE_THINGS, GHOST_SIGNS, DOOR_WORDS } from '../counting-house.js';

const OPENED_SECONDS = 9; // the pause after a lock opens, before the next stave
const PENALTY_MS = 10000; // a wrong try: the candle drips
const CANDLE_MS = 30 * 60000; // one candle burns for half an hour
const TRY_COOLDOWN_MS = 1500;
const HINT_ASK_MS = 45000; // a hint request lapses if the room doesn't agree
const GHOST_STEP_MS = 1100; // the silent ghost points to one sign every 1.1 seconds…
const GHOST_GAP_MS = 350; // …with a short dark beat between
const GHOST_ROUNDS = [3, 4, 5]; // the pattern grows each time it's played back right
const ORDINAL = ['first', 'second', 'third', 'fourth'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];

const cap = s => s[0].toUpperCase() + s.slice(1);
const lettersOf = s => String(s || '').toUpperCase().replace(/[^A-Z]/g, '');
const linkName = id => 'the ' + CHAIN_LINKS.find(l => l.id === id).name;
const rand = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));

function permutations(items) {
  if (items.length <= 1) return [items];
  return items.flatMap((x, i) => permutations([...items.slice(0, i), ...items.slice(i + 1)]).map(p => [x, ...p]));
}

// Check the letters once at start-up, so a typo in counting-house.js shows in the terminal.
for (const l of BELLE_LETTERS) {
  const acrostic = l.lines.map(x => lettersOf(x)[0]).join('');
  if (acrostic !== l.code) console.warn(`  counting-house.js: Belle's letter "${l.code}" spells "${acrostic}" down its lines.`);
}

export function createLedger(ctx) {
  const { game, players, used, markUsed, broadcast, connectedPlayerIds, shuffle, finish, clock } = ctx;

  const g = {
    locks: [], // one per stave, made as the room reaches it
    i: 0, // the current stave, 0–4
    startedAt: 0,
    penalty: 0,
    endMs: 0, // the time on the clock when the game ended
    escaped: false,
    credits: [], // one per opened lock: { stave, by, hint, skipped, ms, tries }
    best: null, // the best time before this game, in seconds
    newBest: false,
    autoUntil: 0,
    timers: [],
  };

  const later = (fn, ms) => { const t = clock.later(fn, ms); g.timers.push(t); return t; };
  const clearTimers = () => { g.timers.forEach(clock.cancel); g.timers = []; };
  const present = () => { const on = connectedPlayerIds(); return [...players.values()].filter(p => on.has(p.id)); };
  const nameOf = id => (players.get(id) ? players.get(id).name : 'Someone');
  const cur = () => g.locks[g.i];
  const elapsed = () => (g.endMs || clock.now() - g.startedAt + g.penalty);
  const realGame = () => ![...players.values()].some(p => p.bot);

  // Played history: Belle's letters and door words not yet used come first; best times are kept too.
  const pickFresh = (list, key) => {
    const fresh = list.filter(x => !used.has(key(x)));
    const choice = shuffle(fresh.length ? fresh : list)[0];
    markUsed(key(choice));
    return choice;
  };
  const bestSeconds = () => {
    const times = [...used].filter(k => k.startsWith('ledger:best:')).map(k => Number(k.slice(12))).filter(Number.isFinite);
    return times.length ? Math.min(...times) : null;
  };

  // ── The five locks ──────────────────────────────────────────

  // I. Marley's chain: four links in an order. Each phone gets a rule; together the rules
  // allow only one order. The fewest rules that do it, plus a few more if the room is big.
  function makeChain(people) {
    const order = shuffle(CHAIN_LINKS.map(l => l.id)).slice(0, 4);
    let shown;
    do shown = shuffle(order); while (shown.join() === order.join());
    const at = (p, id) => p.indexOf(id);
    const rules = [];
    for (const x of order) {
      for (let k = 0; k < 4; k++) {
        const where = k === 3 ? 'the last link' : `the ${ORDINAL[k]} link`;
        rules.push({ text: `${cap(linkName(x))} is ${where}.`, test: p => at(p, x) === k, icons: [x], direct: true });
        rules.push({ text: `${cap(linkName(x))} is not ${where}.`, test: p => at(p, x) !== k, icons: [x] });
      }
      for (const y of order) {
        if (x === y) continue;
        rules.push({ text: `${cap(linkName(x))} comes somewhere before ${linkName(y)}.`, test: p => at(p, x) < at(p, y), icons: [x, y] });
        rules.push({ text: `${cap(linkName(y))} comes right after ${linkName(x)}.`, test: p => at(p, y) === at(p, x) + 1, icons: [x, y] });
        if (x < y) {
          rules.push({ text: `${cap(linkName(x))} and ${linkName(y)} are side by side.`, test: p => Math.abs(at(p, x) - at(p, y)) === 1, icons: [x, y] });
          rules.push({ text: `${cap(linkName(x))} and ${linkName(y)} are not side by side.`, test: p => Math.abs(at(p, x) - at(p, y)) !== 1, icons: [x, y] });
        }
      }
    }
    const perms = permutations(order);
    const count = set => perms.filter(p => set.every(r => r.test(p))).length;
    const truths = rules.filter(r => r.test(order));
    const pool = [...shuffle(truths.filter(r => !r.direct)), ...shuffle(truths.filter(r => r.direct))]; // "X is first" gives too much away
    const chosen = [];
    for (const r of pool) {
      if (count(chosen) === 1) break;
      if (count([...chosen, r]) < count(chosen)) chosen.push(r);
    }
    for (const r of [...chosen]) { const rest = chosen.filter(x => x !== r); if (count(rest) === 1) chosen.splice(chosen.indexOf(r), 1); }
    // A bigger room gets extra true rules, so more people hold something.
    const target = Math.min(6, Math.max(chosen.length, people));
    for (const r of pool.filter(r => !r.direct && !chosen.includes(r))) { if (chosen.length >= target) break; chosen.push(r); }
    return {
      kind: 'chain',
      cards: shuffle(chosen).map(r => ({ text: r.text, icons: r.icons })),
      answer: order,
      hint: `The first link is ${linkName(order[0])}.`,
      scene: { links: shown },
      input: { links: shown.map(id => ({ id, name: CHAIN_LINKS.find(l => l.id === id).name })) },
      show: a => a.map(id => CHAIN_LINKS.find(l => l.id === id)?.name || '?').join(', '),
    };
  }

  // II. Belle's letter: one strip per line, dealt out of order. The first letters spell the code.
  function makeLetter() {
    const letter = pickFresh(BELLE_LETTERS, l => 'ledger:letter:' + l.code);
    return {
      kind: 'word',
      cards: shuffle(letter.lines.map(text => ({ text, strip: true }))),
      answer: letter.code,
      hint: 'Read the first letter of each line, from the top of the letter to the bottom.',
      scene: { strips: letter.lines.length, length: letter.code.length },
      input: { length: letter.code.length, label: 'The word the letter hides' },
      show: a => lettersOf(a),
    };
  }

  // III. The Cratchits' table: things to count in a drawn scene, a different number each time.
  function makeTable() {
    const counts = Object.fromEntries(TABLE_THINGS.map(t => [t.id, rand(t.min, t.max)]));
    const unlit = rand(1, 3); // candles that aren't lit, so "lit" matters
    const candles = shuffle([...Array(counts.candles).fill(true), ...Array(unlit).fill(false)]);
    const picks = shuffle(TABLE_THINGS).slice(0, 4);
    const answer = picks.map(t => counts[t.id]).join('');
    const k = rand(0, 3);
    return {
      kind: 'dial',
      cards: picks.map((t, i) => ({ text: `The ${ORDINAL[i]} number: ${t.ask}`, icons: [t.id], pos: i + 1 })),
      answer,
      hint: `The ${ORDINAL[k]} number is ${answer[k]}.`,
      scene: { counts, candles },
      input: { digits: 4 },
      show: a => String(a),
    };
  }

  // IV. The silent ghost: it points to signs in a pattern; whoever holds each sign taps it in turn.
  function makeGhost() {
    const seq = [];
    while (seq.length < GHOST_ROUNDS[GHOST_ROUNDS.length - 1]) {
      const s = GHOST_SIGNS[rand(0, GHOST_SIGNS.length - 1)].id;
      if (s !== seq[seq.length - 1]) seq.push(s);
    }
    return {
      kind: 'ghost',
      cards: GHOST_SIGNS.map(s => ({ text: `You hold ${s.name}.`, sign: s.id, icons: [s.id] })),
      seq,
      hint: 'The ghost’s pattern stays on the TV, numbered, while you tap it back.',
      scene: { signs: GHOST_SIGNS.map(s => s.id) },
      ghost: { round: 0, step: 0, showing: false, wait: true, showAt: 0, wrongAt: 0, lastTap: null },
    };
  }

  // V. The door: a word in brass. Its letters are shared out among the four keepsakes.
  function makeDoor() {
    const word = pickFresh(DOOR_WORDS, w => 'ledger:word:' + w);
    const spots = shuffle([...word].map((_, k) => k));
    const groups = [[], [], [], []];
    spots.forEach((k, j) => groups[j % 4].push(k));
    return {
      kind: 'word',
      cards: groups.map((grp, i) => {
        const ks = STAVES[i].keepsake;
        grp.sort((a, b) => a - b);
        const marks = grp.map(k => `${word[k]} in the ${ROMAN[k]} place`);
        return { text: `Engraved on ${ks.name}: ${marks.join(', ')}.`, icons: [ks.icon], keepsake: ks.short,
          letters: grp.map(k => ({ ch: word[k], pos: k + 1 })) };
      }),
      answer: word,
      hint: `The word on the door begins with ${word[0]}.`,
      scene: { length: word.length, keepsakes: STAVES.slice(0, 4).map(s => s.keepsake.icon) },
      input: { length: word.length, label: 'The word on the door' },
      show: a => lettersOf(a),
    };
  }

  const MAKERS = [makeChain, makeLetter, makeTable, makeGhost, makeDoor];

  // ── Dealing clues ───────────────────────────────────────────
  // Cards go round the room. With more people than cards, cards are shared; with fewer,
  // people hold several. Nobody's clue is ever stranded: if its holder drops off, the
  // person holding the fewest gets a copy, and anyone who joins gets a copy of one too.
  function deal(lk) {
    const ids = shuffle(present().map(p => p.id));
    lk.owners = lk.cards.map(() => new Set());
    const n = Math.max(lk.cards.length, ids.length);
    if (ids.length) for (let k = 0; k < n; k++) lk.owners[k % lk.cards.length].add(ids[k % ids.length]);
  }
  function sync(lk) {
    if (!lk || game.phase !== 'lock') return;
    const on = present().map(p => p.id);
    if (!on.length) return;
    const load = id => lk.owners.filter(set => set.has(id)).length;
    lk.owners.forEach(set => {
      if ([...set].some(id => on.includes(id))) return;
      set.add([...on].sort((a, b) => load(a) - load(b))[0]);
    });
    for (const id of on) {
      if (load(id)) continue;
      const k = lk.owners.map((set, k) => [k, [...set].filter(x => on.includes(x)).length]).sort((a, b) => a[1] - b[1])[0][0];
      lk.owners[k].add(id);
    }
  }
  const cardsOf = (lk, id) => lk.cards.filter((_, k) => lk.owners[k].has(id));

  // ── The flow of the game ────────────────────────────────────
  function startLock() {
    clearTimers();
    const lk = MAKERS[g.i](present().length);
    lk.startMs = elapsed();
    lk.feed = []; // tries: { name, text, ok }
    lk.said = []; // test mode: clues the simulated players "read aloud"
    lk.tries = 0;
    lk.tryAt = new Map();
    lk.hintState = { given: false, ask: null };
    g.locks[g.i] = lk;
    deal(lk);
    game.phase = 'lock';
    if (lk.kind === 'ghost') later(() => startGhostRound(lk), 3500);
    broadcast();
    scheduleBotReading(lk);
  }

  function openLock(byName) {
    const lk = cur();
    clearTimers();
    g.credits.push({ stave: g.i + 1, by: byName, skipped: byName == null, hint: lk.hintState.given, ms: elapsed() - lk.startMs, tries: lk.tries });
    if (g.i === STAVES.length - 1) return escape();
    game.phase = 'opened';
    g.autoUntil = clock.now() + OPENED_SECONDS * 1000;
    later(nextLock, OPENED_SECONDS * 1000);
    broadcast();
  }

  function nextLock() {
    if (game.phase !== 'opened') return;
    g.i += 1;
    startLock();
  }

  function escape() {
    g.escaped = true;
    g.endMs = elapsed();
    const seconds = Math.round(g.endMs / 1000);
    g.best = bestSeconds();
    g.newBest = realGame() && (g.best == null || seconds < g.best);
    if (realGame()) markUsed('ledger:best:' + seconds); // test-mode games don't count
    finish();
  }

  // ── Trying a lock ───────────────────────────────────────────
  function tryLock(pl, raw) {
    const lk = cur();
    const now = clock.now();
    if (now - (lk.tryAt.get(pl.id) || -1e9) < TRY_COOLDOWN_MS) return [429, { error: 'Steady. Try again in a moment.' }];
    let attempt, right;
    if (lk.kind === 'chain') {
      attempt = Array.isArray(raw) ? raw.map(String).slice(0, 4) : [];
      if (attempt.length !== 4 || new Set(attempt).size !== 4) return [400, { error: 'Put all four links in order first.' }];
      right = attempt.join() === lk.answer.join();
    } else if (lk.kind === 'dial') {
      attempt = String(raw ?? '').replace(/\D/g, '');
      if (attempt.length !== lk.input.digits) return [400, { error: `The lock has ${lk.input.digits} numbers.` }];
      right = attempt === lk.answer;
    } else if (lk.kind === 'word') {
      attempt = lettersOf(raw);
      if (!attempt) return [400, { error: 'Write a word first.' }];
      right = attempt === lk.answer;
    } else return [409, { error: 'This lock opens another way.' }];
    lk.tryAt.set(pl.id, now);
    lk.tries += 1;
    lk.feed.push({ name: pl.name, text: lk.show(attempt), ok: right });
    lk.feed = lk.feed.slice(-6);
    if (right) { openLock(pl.name); return [200, { ok: true, right: true }]; }
    g.penalty += PENALTY_MS; // the candle drips
    broadcast();
    return [200, { ok: true, right: false }];
  }

  // ── The silent ghost ───────────────────────────────────────
  function startGhostRound(lk) {
    if (cur() !== lk || game.phase !== 'lock') return;
    const gh = lk.ghost;
    gh.showing = true;
    gh.wait = false;
    gh.step = 0;
    gh.showAt = clock.now();
    gh.lastTap = null;
    later(() => endGhostShow(lk), GHOST_ROUNDS[gh.round] * GHOST_STEP_MS + 300);
    broadcast();
  }
  function endGhostShow(lk) {
    if (cur() !== lk || game.phase !== 'lock') return;
    lk.ghost.showing = false;
    broadcast();
    botTap(lk);
  }
  function tap(pl, sign) {
    const lk = cur(), gh = lk.ghost;
    if (gh.showing || gh.wait) return [409, { error: 'Watch the ghost.' }];
    if (!cardsOf(lk, pl.id).some(c => c.sign === sign)) return [409, { error: 'That sign isn’t yours.' }];
    const len = GHOST_ROUNDS[gh.round];
    const right = lk.seq[gh.step] === sign;
    gh.lastTap = { sign, ok: right, name: pl.name, at: clock.now() };
    if (!right) {
      // The ghost turns away, then shows the same pattern again. No penalty: this one's hard.
      gh.wait = true;
      gh.wrongAt = clock.now();
      lk.tries += 1;
      later(() => startGhostRound(lk), 2600);
      broadcast();
      return [200, { ok: true, right: false }];
    }
    gh.step += 1;
    if (gh.step === len) {
      gh.round += 1;
      if (gh.round === GHOST_ROUNDS.length) { openLock('the whole room'); return [200, { ok: true, right: true }]; }
      gh.wait = true;
      later(() => startGhostRound(lk), 1600);
    }
    broadcast();
    botTap(lk);
    return [200, { ok: true, right: true }];
  }

  // ── Hints ───────────────────────────────────────────────────
  const hintNeed = () => Math.max(1, Math.ceil(present().length / 2));
  function askHint(pl) {
    const lk = cur(), h = lk.hintState;
    if (h.given) return [409, { error: 'The hint is already open.' }];
    if (!h.ask) {
      h.ask = { by: pl.id, yes: new Set(), at: clock.now() };
      const ask = h.ask;
      later(() => { if (h.ask === ask && !h.given) { h.ask = null; broadcast(); } }, HINT_ASK_MS);
      scheduleBotHintVotes(lk);
    }
    h.ask.yes.add(pl.id);
    checkHint(lk);
    broadcast();
    return [200, { ok: true }];
  }
  function checkHint(lk) {
    const h = lk.hintState;
    if (!h.ask || h.given) return;
    const on = new Set(present().map(p => p.id));
    if ([...h.ask.yes].filter(id => on.has(id)).length >= hintNeed()) giveHint(lk);
  }
  function giveHint(lk) {
    lk.hintState.given = true;
    lk.hintState.ask = null;
    broadcast();
  }

  // ── Test-mode bots: they read their clues aloud (on the TV) and play their part ──
  function scheduleBotReading(lk) {
    for (const p of players.values()) {
      if (!p.bot) continue;
      cardsOf(lk, p.id).forEach((c, j) => later(() => {
        if (cur() !== lk || game.phase !== 'lock') return;
        lk.said.push({ name: p.name, text: c.text });
        lk.said = lk.said.slice(-8);
        broadcast();
      }, 2500 + Math.random() * 3000 + j * 4500));
    }
  }
  function scheduleBotHintVotes(lk) {
    for (const p of present()) {
      if (!p.bot) continue;
      later(() => { if (cur() === lk && lk.hintState.ask) { lk.hintState.ask.yes.add(p.id); checkHint(lk); broadcast(); } }, 1500 + Math.random() * 3000);
    }
  }
  // When the ghost's next sign is held only by simulated players, one of them taps it.
  function botTap(lk) {
    const gh = lk.ghost;
    if (!gh || gh.showing || gh.wait) return;
    const want = lk.seq[gh.step];
    const k = lk.cards.findIndex(c => c.sign === want);
    const on = connectedPlayerIds();
    const holders = [...lk.owners[k]].map(id => players.get(id)).filter(p => p && on.has(p.id));
    if (holders.some(p => !p.bot)) return;
    const bot = holders.find(p => p.bot);
    if (!bot) return;
    const key = `${gh.round}:${gh.step}:${gh.showAt}`;
    later(() => {
      if (cur() !== lk || game.phase !== 'lock' || `${gh.round}:${gh.step}:${gh.showAt}` !== key) return;
      tap(bot, want);
    }, 900 + Math.random() * 700);
  }

  // ── Views ───────────────────────────────────────────────────
  function ghostView(lk, host) {
    const gh = lk.ghost, len = GHOST_ROUNDS[Math.min(gh.round, GHOST_ROUNDS.length - 1)];
    return {
      round: Math.min(gh.round + 1, GHOST_ROUNDS.length), rounds: GHOST_ROUNDS.length, len, step: gh.step,
      showing: gh.showing, wait: gh.wait, stepMs: GHOST_STEP_MS, gapMs: GHOST_GAP_MS,
      playMs: gh.showing ? clock.now() - gh.showAt : 0, showAt: gh.showAt,
      wrongMs: gh.wrongAt ? clock.now() - gh.wrongAt : null,
      lastTap: gh.lastTap ? { ...gh.lastTap, ago: clock.now() - gh.lastTap.at } : null,
      seq: host && (gh.showing || lk.hintState.given) ? lk.seq.slice(0, len) : null,
    };
  }

  function hintView(lk, forId) {
    const h = lk.hintState;
    return {
      given: h.given, text: h.given ? lk.hint : null,
      ask: h.ask ? { by: nameOf(h.ask.by), yes: h.ask.yes.size, need: hintNeed(), mine: forId ? h.ask.yes.has(forId) : false } : null,
    };
  }

  function finalView() {
    return {
      escaped: g.escaped, ms: elapsed(), best: g.best, newBest: g.newBest,
      word: g.escaped ? g.locks[4].answer : null,
      credits: STAVES.map((st, i) => ({ stave: i + 1, title: st.title, lock: st.lock, ...(g.credits[i] || { open: false }) })),
    };
  }

  function stage(forId) {
    if (game.phase === 'final') return { final: finalView(), staves: STAVES.length };
    const lk = cur();
    sync(lk);
    const st = STAVES[g.i];
    const view = {
      stave: g.i + 1, staves: STAVES.length, title: st.title, lock: st.lock, intro: st.intro, kind: lk.kind,
      elapsedMs: elapsed(), candleMs: CANDLE_MS, penaltyMs: g.penalty, tries: lk.tries,
      feed: lk.feed, hint: hintView(lk, forId),
      keepsakes: g.credits.filter(c => c.stave <= 4).map(c => STAVES[c.stave - 1].keepsake),
    };
    if (game.phase === 'opened') {
      const c = g.credits[g.credits.length - 1];
      view.opened = { ...c, quote: st.quote, quoteBy: st.by, keepsake: st.keepsake };
      view.auto = { seconds: OPENED_SECONDS, remainingMs: Math.max(0, g.autoUntil - clock.now()) };
    }
    return view;
  }

  const active = () => ['lock', 'opened'].includes(game.phase) || (game.phase === 'final' && g.locks.length > 0);

  return {
    id: 'ledger',
    title: 'Ledger',
    editions: ['christmas'], // only the Christmas room exists so far

    setSettings() {},
    start() {
      clearTimers();
      Object.assign(g, { locks: [], i: 0, startedAt: clock.now(), penalty: 0, endMs: 0, escaped: false, credits: [], best: null, newBest: false });
      startLock();
    },
    advance() {},
    next() { if (game.phase === 'opened') nextLock(); },
    skip() { // the host's "Skip this lock": it opens, and its keepsake is still given
      if (game.phase === 'lock') openLock(null);
      else if (game.phase === 'opened') nextLock();
    },
    hostAction(action) {
      if (action === 'hint' && game.phase === 'lock') { giveHint(cur()); return true; }
      return false;
    },
    stop() {
      clearTimers();
      if (g.locks.length && !g.endMs) g.endMs = elapsed();
    },
    onPlayersChanged() {
      if (game.phase !== 'lock') return;
      sync(cur());
      checkHint(cur());
      broadcast();
    },

    hostView() {
      const view = { settings: {}, ledgerBest: bestSeconds() };
      if (!active()) return view;
      view.lg = stage(null);
      if (game.phase !== 'final') {
        const lk = cur();
        view.lg.scene = lk.scene;
        view.lg.said = lk.said;
        if (lk.kind === 'ghost') view.lg.ghost = ghostView(lk, true);
        if (lk.kind === 'word' || lk.kind === 'dial') view.lg.input = lk.input;
      }
      return view;
    },
    playerExtras() { return {}; },
    playerView(me) {
      if (!active()) return {};
      const lg = stage(me.id);
      if (game.phase === 'lock') {
        const lk = cur();
        lg.cards = cardsOf(lk, me.id).map(({ text, icons, pos, strip, sign, keepsake, letters }) => ({ text, icons, pos, strip, sign, keepsake, letters }));
        lg.input = lk.input || null;
        lg.lastTry = lk.feed[lk.feed.length - 1] || null;
        if (lk.kind === 'ghost') { const gv = ghostView(lk, false); lg.ghost = { ...gv, playMs: undefined, lastTap: gv.lastTap && gv.lastTap.ago < 2500 ? gv.lastTap : null }; }
      }
      if (game.phase === 'final') lg.final.mine = g.credits.filter(c => c.by === me.name).map(c => c.stave);
      return { lg };
    },

    act(action, pl, body) {
      if (game.phase !== 'lock') return [409, { error: 'Not now' }];
      if (action === 'try') return tryLock(pl, body.answer);
      if (action === 'tap') {
        if (cur().kind !== 'ghost') return [409, { error: 'Not now' }];
        return tap(pl, String(body.sign || ''));
      }
      if (action === 'hint') return askHint(pl);
      return [404, { error: 'Unknown action' }];
    },
  };
}
