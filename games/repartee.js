// Repartee: everyone writes funny answers to prompts on their phone; answers face off on the
// TV and the room votes.
//
//   Rounds I and II: each player answers two prompts, and each prompt goes to two players.
//     Their answers meet head to head while everyone else votes. A matchup is worth 1,000
//     points (2,000 in round II), split by share of the vote; a clean sweep earns +250 (+500).
//   The Last Word: everyone answers the same prompt and votes for any answer but their own.
//     Each vote is worth 300 points, and the most-voted answer earns +500.

import { PROMPTS as CLASSIC_PROMPTS, CHRISTMAS_PROMPTS, BOT_ANSWERS } from '../prompts.js';

const VOTE_SECONDS = 20;
const RESULT_SECONDS = 7; // how long each result stays up before the next matchup
// The Last Word shows every answer at once, so its clocks grow with the number of answers:
// 4 answers get 24s to vote and 7s of results; 10 get 36s and 10s; 20 get 56s and 15s.
const lastWordVoteSeconds = n => Math.min(60, 16 + 2 * n);
const lastWordResultSeconds = n => Math.min(15, Math.round(5 + n / 2));
const BREAK_SECONDS = 15; // standings between rounds
const MAX_LEN = 80;
const promptKey = p => 'prompt:' + p;

export function createRepartee(ctx) {
  const { game, players, used, markUsed, broadcast, connectedPlayerIds, shuffle, finish, showStandings, clock } = ctx;

  // The General edition uses the classic prompts, less the ones about family.
  const GENERAL_PROMPTS = CLASSIC_PROMPTS.filter(p => !/family|grandpa|grandma|\bdad\b|dad's|\bmom\b|mom's|\bkids\b/i.test(p));
  const prompts = () => (game.theme === 'christmas' ? CHRISTMAS_PROMPTS : game.theme === 'general' ? GENERAL_PROMPTS : CLASSIC_PROMPTS); // this edition's prompts
  const r = {
    settings: { writeSeconds: 60 },
    round: 0, // 1, 2, or 3 (The Last Word)
    matchups: [], // rounds I–II: [{ prompt, ids: [a, b], texts: [a, b], votes: Map voterId -> 0|1, result }]
    final: null, // { prompt, ids: [], texts: Map id -> text, order: [ids shown], votes: Map voterId -> authorId, result }
    m: 0, // current matchup
    startedAt: 0,
    deadline: 0,
    limit: 0,
    timers: [],
  };

  const later = (fn, ms) => { r.timers.push(clock.later(fn, ms)); };
  const clearTimers = () => { r.timers.forEach(clock.cancel); r.timers = []; };
  const startClock = seconds => { r.limit = seconds * 1000; r.startedAt = clock.now(); r.deadline = r.startedAt + r.limit; };
  const present = () => { const on = connectedPlayerIds(); return [...players.values()].filter(p => on.has(p.id)); };
  const nameOf = id => (players.get(id) ? players.get(id).name : 'Someone');
  const isFinal = () => r.round === 3;

  function takePrompts(n) {
    const fresh = shuffle(prompts().filter(p => !used.has(promptKey(p))));
    const pool = fresh.length >= n ? fresh : [...fresh, ...shuffle(prompts().filter(p => !fresh.includes(p)))];
    const out = pool.slice(0, n);
    out.forEach(p => markUsed(promptKey(p)));
    return out;
  }

  // ── Writing ──
  function nextRound() {
    clearTimers();
    r.round += 1;
    if (r.round > 3) return finish();
    const ids = shuffle(present().map(p => p.id));
    if (ids.length < 2) return finish();
    if (isFinal()) {
      const [prompt] = takePrompts(1);
      r.final = { prompt, ids, texts: new Map(), order: [], votes: new Map(), result: null };
    } else {
      // Players sit in a circle; prompt i goes to the players in seats i and i + 1,
      // so everyone answers exactly two prompts and faces two different opponents.
      const prompts = takePrompts(ids.length);
      r.matchups = prompts.map((prompt, i) => ({ prompt, ids: [ids[i], ids[(i + 1) % ids.length]], texts: [null, null], votes: new Map(), result: null }));
    }
    for (const p of players.values()) p.lastGain = 0;
    game.phase = 'write';
    startClock(r.settings.writeSeconds);
    later(endWrite, r.limit + 400);
    broadcast();
    scheduleBotWriting();
  }

  // The prompts a player owes this round, in order: [{ slot, prompt, text }]
  function slotsFor(id) {
    if (isFinal()) return r.final.ids.includes(id) ? [{ slot: 0, prompt: r.final.prompt, text: r.final.texts.get(id) ?? null }] : [];
    const out = [];
    r.matchups.forEach(mu => mu.ids.forEach((pid, side) => { if (pid === id) out.push({ slot: out.length, prompt: mu.prompt, text: mu.texts[side], mu, side }); }));
    return out;
  }
  const doneWriting = id => slotsFor(id).every(s => s.text != null);

  function write(pl, slot, text) {
    const s = slotsFor(pl.id)[slot];
    if (!s || s.text != null) return false;
    if (isFinal()) r.final.texts.set(pl.id, text); else s.mu.texts[s.side] = text;
    broadcast();
    const writers = present().filter(p => slotsFor(p.id).length);
    if (writers.every(p => doneWriting(p.id))) { clearTimers(); later(endWrite, 800); }
    return true;
  }

  function endWrite() {
    if (game.phase !== 'write') return;
    clearTimers();
    if (isFinal()) {
      r.final.order = shuffle([...r.final.texts.keys()]);
      if (!r.final.order.length) return finish();
      startVote();
    } else {
      // Show each pair in random order, so A isn't always the same seat. Skip prompts nobody answered.
      r.matchups = r.matchups.filter(mu => mu.texts.some(t => t != null));
      for (const mu of r.matchups) if (Math.random() < 0.5) { mu.ids.reverse(); mu.texts.reverse(); }
      r.m = 0;
      if (!r.matchups.length) return roundOver();
      startVote();
    }
  }

  // ── Voting ──
  const voters = () => {
    if (isFinal()) return present();
    const mu = r.matchups[r.m];
    return present().filter(p => !mu.ids.includes(p.id));
  };
  const currentVotes = () => (isFinal() ? r.final.votes : r.matchups[r.m].votes);

  function startVote() {
    clearTimers();
    game.phase = 'vote';
    startClock(isFinal() ? lastWordVoteSeconds(r.final.order.length) : VOTE_SECONDS);
    later(showResult, r.limit + 300);
    broadcast();
    scheduleBotVoting();
    // Nobody can vote (only the two authors are here): go straight to the result.
    if (!voters().length) { clearTimers(); later(showResult, 4000); }
  }

  function vote(pl, choice) {
    if (isFinal()) {
      const author = r.final.order[choice];
      if (!author || author === pl.id) return false;
      r.final.votes.set(pl.id, author);
    } else {
      const mu = r.matchups[r.m];
      if (mu.ids.includes(pl.id) || ![0, 1].includes(choice) || mu.texts[choice] == null) return false;
      mu.votes.set(pl.id, choice);
    }
    broadcast();
    const v = voters();
    if (v.length && v.every(p => currentVotes().has(p.id))) { clearTimers(); later(showResult, 900); }
    return true;
  }

  function award(id, gain) {
    const p = players.get(id);
    if (!p || !gain) return;
    p.score += gain;
    p.lastGain = (p.lastGain || 0) + gain;
  }

  function showResult() {
    if (game.phase !== 'vote') return;
    clearTimers();
    for (const p of players.values()) p.lastGain = 0;
    if (isFinal()) {
      const f = r.final;
      const counts = new Map(f.order.map(id => [id, 0]));
      for (const a of f.votes.values()) counts.set(a, counts.get(a) + 1);
      const best = Math.max(...counts.values());
      const gains = new Map();
      for (const [id, n] of counts) gains.set(id, n * 300 + (best > 0 && n === best ? 500 : 0));
      gains.forEach((g, id) => award(id, g));
      f.result = { counts: Object.fromEntries(counts), gains: Object.fromEntries(gains), best };
    } else {
      const mu = r.matchups[r.m];
      const n = [0, 0];
      for (const c of mu.votes.values()) n[c] += 1;
      const total = n[0] + n[1];
      const base = 1000 * r.round;
      let gains;
      if (mu.texts[0] == null || mu.texts[1] == null) gains = mu.texts.map(t => (t == null ? 0 : base)); // walkover
      else if (!total) gains = [base / 2, base / 2];
      else gains = n.map(k => Math.round((base * k) / total / 10) * 10);
      let sweep = null;
      if (total >= 2 && mu.texts.every(t => t != null)) {
        if (n[1] === 0) sweep = 0;
        if (n[0] === 0) sweep = 1;
        if (sweep != null) gains[sweep] += 250 * r.round;
      }
      mu.ids.forEach((id, side) => award(id, gains[side]));
      mu.result = { votes: n, gains, sweep };
    }
    game.phase = 'result';
    broadcast();
    later(afterResult, (isFinal() ? lastWordResultSeconds(r.final.order.length) : RESULT_SECONDS) * 1000);
  }

  function afterResult() {
    if (game.phase !== 'result') return;
    clearTimers();
    if (isFinal()) return finish();
    r.m += 1;
    if (r.m < r.matchups.length) return startVote();
    roundOver();
  }

  function roundOver() {
    clearTimers();
    for (const p of players.values()) p.lastGain = 0;
    // Standings between rounds, then the next round starts by itself (Space starts it sooner).
    showStandings({ after: 'round', no: r.round, total: 3, seconds: BREAK_SECONDS, then: nextRound });
  }

  // ── Test-mode bots ──
  function scheduleBotWriting() {
    const round = r.round;
    for (const p of players.values()) {
      if (!p.bot) continue;
      slotsFor(p.id).forEach((s, i) => later(() => {
        if (game.phase !== 'write' || r.round !== round) return;
        write(p, s.slot, BOT_ANSWERS[Math.floor(Math.random() * BOT_ANSWERS.length)]);
      }, 3000 + i * 4000 + Math.random() * r.limit * 0.5));
    }
  }
  function scheduleBotVoting() {
    const key = r.round + ':' + r.m;
    for (const p of voters()) {
      if (!p.bot) continue;
      later(() => {
        if (game.phase !== 'vote' || r.round + ':' + r.m !== key) return;
        if (isFinal()) {
          const options = r.final.order.map((id, i) => [id, i]).filter(([id]) => id !== p.id);
          if (options.length) vote(p, options[Math.floor(Math.random() * options.length)][1]);
        } else {
          const mu = r.matchups[r.m];
          const choices = [0, 1].filter(i => mu.texts[i] != null);
          vote(p, choices[Math.floor(Math.random() * choices.length)]);
        }
      }, 2500 + Math.random() * r.limit * 0.6);
    }
  }

  // ── Views ──
  function stage(forId) {
    const base = { round: r.round, final: isFinal(), seconds: r.limit / 1000, remainingMs: Math.max(0, r.deadline - clock.now()) };
    if (game.phase === 'write') return base;
    const reveal = game.phase === 'result';
    const v = voters();
    if (isFinal()) {
      const f = r.final;
      return {
        ...base, prompt: f.prompt, voted: v.filter(p => f.votes.has(p.id)).length, voters: v.length,
        answers: f.order.map(id => ({
          text: f.texts.get(id), mine: id === forId,
          ...(reveal ? { name: nameOf(id), votes: f.result.counts[id], gain: f.result.gains[id], best: f.result.best > 0 && f.result.counts[id] === f.result.best } : {}),
        })),
        myVote: forId && f.votes.has(forId) ? f.order.indexOf(f.votes.get(forId)) : null,
      };
    }
    const mu = r.matchups[r.m];
    return {
      ...base, no: r.m + 1, of: r.matchups.length, prompt: mu.prompt,
      voted: v.filter(p => mu.votes.has(p.id)).length, voters: v.length, iWrote: mu.ids.includes(forId),
      answers: mu.texts.map((text, side) => ({
        text, mine: mu.ids[side] === forId,
        ...(reveal ? { name: nameOf(mu.ids[side]), votes: mu.result.votes[side], gain: mu.result.gains[side], sweep: mu.result.sweep === side } : {}),
      })),
      myVote: forId && mu.votes.has(forId) ? mu.votes.get(forId) : null,
    };
  }

  const active = () => ['write', 'vote', 'result'].includes(game.phase);

  return {
    id: 'repartee',
    title: 'Repartee',

    setSettings(body) {
      const w = Number(body.writeSeconds);
      if ([45, 60, 90].includes(w)) r.settings.writeSeconds = w;
    },
    start() { r.round = 0; nextRound(); },
    advance() { // host pressed Space: end writing or voting now
      if (game.phase === 'write') endWrite();
      else if (game.phase === 'vote') showResult();
    },
    next() { if (game.phase === 'result') afterResult(); },
    stop() { clearTimers(); r.round = 0; r.matchups = []; r.final = null; },
    onPlayersChanged() {},

    hostView() {
      const n = Math.max(3, players.size);
      const view = {
        settings: r.settings,
        promptsLeft: prompts().filter(p => !used.has(promptKey(p))).length,
        plan: { minutes: Math.round((2 * (r.settings.writeSeconds + n * 25) + r.settings.writeSeconds + lastWordVoteSeconds(n) + lastWordResultSeconds(n)) / 60) + 1 },
      };
      if (active()) view.rp = stage(null);
      return view;
    },
    playerExtras(p) {
      return { gain: p.lastGain || 0, written: game.phase === 'write' && slotsFor(p.id).length > 0 && doneWriting(p.id),
        writing: game.phase === 'write' && slotsFor(p.id).length > 0 };
    },
    playerView(me) {
      if (!active()) return {};
      const rp = stage(me.id);
      if (game.phase === 'write') rp.slots = slotsFor(me.id).map(s => ({ slot: s.slot, prompt: s.prompt, done: s.text != null }));
      return { rp, gain: me.lastGain || 0 };
    },

    act(action, pl, body) {
      if (action === 'write') {
        if (game.phase !== 'write') return [409, { error: 'Time is up' }];
        const text = String(body.text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_LEN);
        if (!text) return [400, { error: 'Write something first' }];
        return write(pl, Number(body.slot), text) ? [200, { ok: true }] : [409, { error: 'Already answered' }];
      }
      if (action === 'vote') {
        if (game.phase !== 'vote') return [409, { error: 'Voting is closed' }];
        return vote(pl, Number(body.choice)) ? [200, { ok: true }] : [409, { error: "You can't vote for that" }];
      }
      return [404, { error: 'Unknown action' }];
    },
  };
}
