// Trivia: everyone answers the same question on their phone; the TV shows the question.
// Four kinds of question: multiple choice (and "who wrote it?"), closest number, and order.

import * as CLASSIC from '../questions.js';
import * as CHRISTMAS from '../questions-christmas.js';
import * as GENERAL from '../questions-general.js';

const qKey = x => [x.q, x.quote || '', x.items ? x.items.map(i => i[0]).join('/') : ''].join('|');
const isSpecial = x => x.type !== 'choice' || Boolean(x.quote); // number, order, and quote questions

export function createTrivia(ctx) {
  const { game, players, used, markUsed, broadcast, connectedPlayerIds, shuffle, finish, showStandings, clock } = ctx;

  // How long the answer stays up before the game moves on by itself. Number and order
  // questions have more to read (everyone's guesses, the right order with its details).
  const REVEAL_SECONDS = { choice: 6, number: 8, order: 8 };

  // The question bank for the current edition (classic or Christmas).
  const BANKS = { classic: CLASSIC, general: GENERAL, christmas: CHRISTMAS };
  const B = () => BANKS[ed()];
  // Settings are kept per edition, since each has its own categories. With weighted on,
  // each category gets its weight × perCategory questions (more of the bigger categories).
  const fresh = bank => ({ categories: [...bank.CATEGORIES], perCategory: 4, seconds: 20, weighted: true });
  const settingsBy = { classic: fresh(CLASSIC), general: fresh(GENERAL), christmas: fresh(CHRISTMAS) };
  function ed() { return BANKS[game.theme] ? game.theme : 'classic'; }
  const t = {
    get settings() { return settingsBy[ed()]; },
    set settings(v) { settingsBy[ed()] = v; },
    deck: [],
    index: -1,
    current: null, // { type, c, q, quote, options, correct | answer, scale, unit | dir, details, correctOrder }
    startedAt: 0,
    deadline: 0,
    timer: null,
    qSeconds: 20, // this question's time limit
    revealUntil: 0, // when the answer screen moves on
    counts: [0, 0, 0, 0],
  };

  // How many questions a category gets this round.
  function countFor(cat, settings = t.settings) {
    return settings.weighted ? Math.max(1, Math.round(settings.perCategory * (B().WEIGHTS[cat] || 1))) : settings.perCategory;
  }

  function buildDeck() {
    const { categories } = t.settings;
    const piles = categories.map(cat => {
      const n = countFor(cat);
      let pool = B().QUESTIONS.filter(q => q.c === cat && !used.has(qKey(q)));
      if (pool.length < n) { // running out: top up with played questions, only as many as needed
        const seen = shuffle(B().QUESTIONS.filter(q => q.c === cat && used.has(qKey(q))));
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

  function startQuestion() {
    clock.cancel(t.timer);
    t.index += 1;
    if (t.index >= t.deck.length) return finish();
    const src = t.deck[t.index];
    markUsed(qKey(src));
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
    t.current = cur;
    t.counts = [0, 0, 0, 0];
    for (const p of players.values()) { p.answer = null; p.lastGain = 0; p.lastCorrect = false; p.result = null; }
    game.phase = 'question';
    t.qSeconds = t.settings.seconds + (cur.type === 'choice' ? 0 : 10); // typing and ordering take longer
    t.startedAt = clock.now();
    t.deadline = t.startedAt + t.qSeconds * 1000;
    t.timer = clock.later(reveal, t.qSeconds * 1000 + 300);
    broadcast();
    scheduleBots();
  }

  // Test-mode bots answer on their own.
  function scheduleBots() {
    const index = t.index;
    const limit = t.qSeconds * 1000;
    for (const p of players.values()) {
      if (!p.bot) continue;
      const cur = t.current;
      const delay = (cur.type === 'choice' ? 1200 : 3000) + Math.random() * limit * 0.6;
      clock.later(() => {
        if (game.phase !== 'question' || t.index !== index || !players.has(p.id) || p.answer) return;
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
    const type = t.current.type;
    if (type === 'choice') return [0, 1, 2, 3].includes(raw) ? raw : undefined;
    if (type === 'number') {
      const n = Number(String(raw ?? '').replace(/[,\s]/g, ''));
      return String(raw ?? '').trim() !== '' && Number.isFinite(n) && Math.abs(n) < 1e9 ? n : undefined;
    }
    if (type === 'order') {
      const ok = Array.isArray(raw) && raw.length === 4 && [0, 1, 2, 3].every(i => raw.includes(i));
      return ok ? raw.map(Number) : undefined;
    }
  }

  function recordAnswer(pl, value) {
    pl.answer = { value, ms: clock.now() - t.startedAt };
    if (t.current.type === 'choice') t.counts[value] += 1;
    broadcast();
    maybeRevealEarly();
  }

  // Points for one player on the current question.
  //   choice: 500 for right, up to +500 more for speed
  //   number: up to 1,000 the closer you are (zero at `scale` away); exact = 1,250; closest guess +200
  //   order:  250 for each item in the right place (1,000 for perfect)
  function scoreFor(p, limit) {
    const cur = t.current, a = p.answer;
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
    clock.cancel(t.timer);
    const limit = t.qSeconds * 1000;
    const results = new Map([...players.values()].map(p => [p.id, scoreFor(p, limit)]));
    if (t.current.type === 'number') {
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
      p.streak = r.correct ? (p.streak || 0) + 1 : 0;
      p.score += r.gain;
    }
    game.phase = 'reveal';
    const secs = REVEAL_SECONDS[t.current.type] || 6;
    t.revealUntil = clock.now() + secs * 1000;
    t.timer = clock.later(afterReveal, secs * 1000);
    broadcast();
  }

  // After each answer, a quick look at the standings; after the last, straight to the final page.
  function afterReveal() {
    if (game.phase !== 'reveal') return;
    clock.cancel(t.timer);
    if (t.index + 1 >= t.deck.length) return finish();
    showStandings({ after: 'question', no: t.index + 1, total: t.deck.length, seconds: 6, then: startQuestion });
  }

  function maybeRevealEarly() {
    if (game.phase !== 'question') return;
    const online = connectedPlayerIds();
    const everyone = [...players.values()].filter(p => online.has(p.id));
    if (everyone.length && everyone.every(p => p.answer)) {
      clock.cancel(t.timer);
      t.timer = clock.later(reveal, 700); // short beat so the last tap registers on screen
    }
  }

  function questionView(includeAnswer) {
    if (!t.current) return null;
    const cur = t.current;
    const v = {
      index: t.index + 1,
      total: t.deck.length,
      category: cur.c,
      type: cur.type,
      text: cur.q,
      quote: cur.quote,
      options: cur.options,
      dir: cur.dir,
      unit: cur.unit,
      seconds: t.qSeconds,
      remainingMs: Math.max(0, t.deadline - clock.now()),
    };
    if (includeAnswer) {
      if (cur.type === 'choice') v.correct = cur.correct;
      if (cur.type === 'number') v.answer = cur.answer;
      if (cur.type === 'order') { v.correctOrder = cur.correctOrder; v.details = cur.details; }
    }
    return v;
  }

  // Size and rough length of the next round, for the lobby.
  // Per question: answering time, the reveal (6s; 8s for number/order, which also get +10s to
  // answer), and 6s of standings, plus a beat.
  function roundPlan() {
    const { categories, seconds } = t.settings;
    const sizes = categories.map(c => countFor(c));
    const total = sizes.reduce((a, b) => a + b, 0);
    const special = sizes.reduce((a, n) => a + Math.ceil(n / 3), 0);
    const secs = (total - special) * (seconds + 13) + special * (seconds + 10 + 15);
    return { total, counts: Object.fromEntries(categories.map((c, i) => [c, sizes[i]])), minutes: Math.round(secs / 60) + 3 };
  }

  return {
    id: 'trivia',
    title: 'Trivia',

    setSettings(body) {
      const s = t.settings;
      const cats = Array.isArray(body.categories) ? body.categories.filter(c => B().CATEGORIES.includes(c)) : s.categories;
      const per = Math.min(10, Math.max(1, Number(body.perCategory) || s.perCategory));
      const secs = Math.min(60, Math.max(5, Number(body.seconds) || s.seconds));
      const weighted = typeof body.weighted === 'boolean' ? body.weighted : s.weighted;
      t.settings = { categories: cats.length ? cats : s.categories, perCategory: per, seconds: secs, weighted };
    },

    start() {
      t.deck = buildDeck();
      t.index = -1;
      for (const p of players.values()) p.streak = 0;
      startQuestion();
    },
    advance() { reveal(); }, // host pressed Space while a question is open
    next() { afterReveal(); }, // host skipped ahead
    stop() { clock.cancel(t.timer); t.deck = []; t.index = -1; t.current = null; },
    onPlayersChanged() { maybeRevealEarly(); },

    hostView() {
      const showAnswer = game.phase === 'reveal';
      return {
        categories: B().CATEGORIES,
        available: Object.fromEntries(B().CATEGORIES.map(c => [c, B().QUESTIONS.filter(q => q.c === c && !used.has(qKey(q))).length])),
        settings: t.settings,
        round: roundPlan(),
        question: game.phase === 'question' || showAnswer ? questionView(showAnswer) : null,
        counts: showAnswer ? t.counts : undefined,
        answeredCount: [...players.values()].filter(p => p.answer).length,
        auto: showAnswer ? { seconds: REVEAL_SECONDS[t.current.type] || 6, remainingMs: Math.max(0, t.revealUntil - clock.now()) } : undefined,
      };
    },
    playerExtras(p) {
      const showAnswer = game.phase === 'reveal';
      return {
        answered: Boolean(p.answer), gain: p.lastGain || 0, correct: Boolean(p.lastCorrect), streak: p.streak || 0,
        result: showAnswer ? p.result : undefined,
      };
    },
    playerView(me) {
      if (game.phase === 'question') return { question: questionView(false), myAnswer: me.answer ? me.answer.value : null };
      if (game.phase === 'reveal') {
        return { question: questionView(true), myAnswer: me.answer ? me.answer.value : null, result: me.result || { correct: false, gain: 0 } };
      }
      return {};
    },

    // Phone actions. Returns [status, body].
    act(action, pl, body) {
      if (action !== 'answer') return [404, { error: 'Unknown action' }];
      if (game.phase !== 'question') return [409, { error: 'Too late' }];
      if (pl.answer) return [409, { error: 'Already answered' }];
      const value = parseAnswer(body.answer ?? body.choice);
      if (value === undefined) return [400, { error: t.current.type === 'number' ? 'Please enter a number' : 'Bad answer' }];
      if (clock.now() - t.startedAt > t.qSeconds * 1000 + 250) return [409, { error: 'Too late' }];
      recordAnswer(pl, value);
      return [200, { ok: true }];
    },
  };
}
