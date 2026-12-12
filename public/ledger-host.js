// Ledger on the TV: the room for each lock, the candle, the hint and the tries, the pause
// after each lock opens, and the credits at the end.
// The rooms themselves are painted by ledger-scenes.js and sit behind the whole screen.
// Loaded by host.html, and uses its helpers (esc, roman, act, sfx, tone, $), ledger-art.js
// and ledger-scenes.js.

const lg = { view: '', t0: 0, paused: false, minute: null, tries: 0, hint: false, ghostT0: 0, lit: null, tapAt: null, wrongMs: null, stave: 0, roomKey: '', point: null, pointUntil: 0, arm: null };
const LG_SIGN_NOTES = { grave: 392, bed: 440, coins: 523, clock: 587, crutch: 659, candle: 784 };
const lgSounds = {
  wrong: () => { tone(147, .5, .14); tone(110, .7, .1, .06); },
  bell: () => { tone(196, 2.4, .12); tone(392, 1.6, .05); tone(588, 1.2, .03); },
  hint: () => { tone(784, .5, .08); tone(1047, .7, .06, .1); },
  sign: id => tone(LG_SIGN_NOTES[id] || 523, .6, .1),
};

const lgMinutes = ms => {
  const m = Math.floor(ms / 60000);
  return m < 1 ? 'under a minute' : `${roman(m)} ${m === 1 ? 'minute' : 'minutes'}`;
};
const lgMinutesShort = ms => { const m = Math.max(1, Math.round(ms / 60000)); return `${roman(m)} min.`; };

function ledgerSettings(s) {
  const n = s.players.length;
  return {
    ready: n > 0,
    summary: n ? 'Five locks, about half an hour, all together' : 'Someone needs to join on a phone.',
    opts: `<div class="it muted">Locked in Scrooge’s counting house on Christmas Eve: five locks, one for each stave of
      <i>A Christmas Carol</i>. Every phone holds different clues, so talk it out. There are no points and no losing;
      a candle burns while you work.${s.ledgerBest ? ` The best time so far: ${lgMinutes(s.ledgerBest * 1000)}.` : ''}</div>`,
  };
}

// The room behind the screen: painted once for each lock, dimmed between locks, and the
// front door standing open (or shut) behind the credits. host.html calls this on every render.
function lgRoomSync(s) {
  const on = s.mode === 'ledger' && !!s.lg && s.phase !== 'lobby';
  document.body.classList.toggle('lg-night', on);
  let room = document.getElementById('lgRoom');
  if (!on) {
    if (room) room.remove();
    lg.roomKey = '';
    return;
  }
  if (!room) {
    room = document.createElement('div');
    room.id = 'lgRoom';
    room.setAttribute('aria-hidden', 'true');
    document.body.prepend(room);
  }
  const v = s.lg;
  let key, paint;
  if (s.phase === 'final') {
    const f = v.final || {};
    key = `final:${!!f.escaped}:${f.word || ''}`;
    paint = () => lgsScene({ kind: 'word', scene: { length: (f.word || '').length || 8 } }, { word: f.word || '', open: !!f.escaped });
  } else {
    key = `lock:${v.stave}:${JSON.stringify(v.scene)}`;
    paint = () => lgsScene(v);
  }
  if (lg.roomKey !== key) {
    lg.roomKey = key;
    lg.arm = null;
    room.innerHTML = paint();
  }
  room.classList.toggle('dim', s.phase !== 'lock');
  room.classList.toggle('final', s.phase === 'final');
}

// What the lock wants, shown beside the scene: empty slots, dials, or the ghost's progress.
function lgLockStatus(v) {
  if (v.kind === 'chain') {
    return `<div class="sc muted">Four links, in order</div>
      <div class="lg-slots">${[1, 2, 3, 4].map(i => `<span class="lg-slot wide"><b>${roman(i)}</b></span>`).join('')}</div>`;
  }
  if (v.kind === 'dial') {
    return `<div class="sc muted">A lock of four numbers</div>
      <div class="lg-slots">${[1, 2, 3, 4].map(i => `<span class="lg-slot dial"><b>${roman(i)}</b></span>`).join('')}</div>`;
  }
  if (v.kind === 'ghost') {
    const g = v.ghost;
    return `<div class="sc muted">${g.showing ? 'Watch' : g.wait ? '&nbsp;' : 'Now tap it back'}</div>
      <div class="lg-pips">${Array.from({ length: g.len }, (_, k) => `<span class="${k < g.step ? 'on' : ''}"></span>`).join('')}</div>
      <div class="lg-round it muted">${roman(g.round)} of ${roman(g.rounds)}</div>`;
  }
  return `<div class="sc muted">${esc(v.input.label)}, ${v.input.length} letters</div>
    <div class="lg-slots letters">${Array.from({ length: v.input.length }, () => '<span class="lg-slot"></span>').join('')}</div>`;
}

function lgDynamic(v) {
  const h = v.hint;
  const hint = h.given
    ? `<div class="lg-hint open"><span class="sc">A hint</span> ${esc(h.text)}</div>`
    : h.ask
      ? `<div class="lg-hint asking"><span class="sc">A hint?</span> ${esc(h.ask.by)} asks for one. <b>${h.ask.yes} of ${h.ask.need}</b> agree. Agree on your phone.</div>`
      : '<div class="lg-hint quiet it">Stuck? Anyone can ask for the hint on their phone.</div>';
  const tries = v.feed.slice(-3).reverse().map((f, i) => `<li class="${i === 0 ? 'new' : ''}"><span class="nm">${esc(f.name)}</span> tried <i>${esc(f.text)}</i>.
    <span class="muted">The lock holds.</span></li>`).join('');
  const said = v.said && v.said.length ? `<div class="lg-said"><div class="sc muted">Read aloud</div><ul>${v.said.slice(-4).map(x =>
    `<li><span class="nm">${esc(x.name)}:</span> <i>${esc(x.text)}</i></li>`).join('')}</ul></div>` : '';
  return `${hint}${tries ? `<ul class="lg-tries">${tries}</ul>` : ''}${said}`;
}

function lgClockHtml(v) {
  const candleNo = Math.floor(v.elapsedMs / v.candleMs) + 1;
  return `${lgsClockCandle((v.elapsedMs % v.candleMs) / v.candleMs)}
    <div class="lg-time"><span class="it" id="lgTime">${lgMinutes(v.elapsedMs)}</span>
    ${candleNo > 1 ? `<span class="sc muted">Candle ${roman(candleNo)}</span>` : ''}</div>`;
}

function renderLedger(s, main) {
  const v = s.lg;
  main.style.setProperty('--cat', 'var(--evergreen)');
  if (s.phase === 'final') return lgFinal(s, main);
  lg.paused = s.paused;
  if (v.elapsedMs != null) lg.t0 = performance.now() - v.elapsedMs;
  if (s.phase === 'opened') return lgOpened(s, main);

  const key = `lg:lock:${v.stave}`;
  if (main.dataset.view !== key) {
    main.dataset.view = key;
    lg.tries = v.tries; lg.hint = v.hint.given; lg.tapAt = null; lg.wrongMs = null; lg.lit = null;
    if (lg.stave !== v.stave) { lg.stave = v.stave; sfx.start(); }
    main.innerHTML = `
      <div class="q-meta"><span class="sc">Stave</span><span class="num">${roman(v.stave)}</span><span class="sc muted">of ${roman(v.staves)}</span>
        <span class="tag-cat">${esc(v.title)}</span><span style="flex:1"></span>
        ${v.keepsakes.length ? `<span class="lg-keeps" title="Keepsakes">${v.keepsakes.map(k => lgIcon(k.icon)).join('')}</span>` : ''}</div>
      <section class="lg-stage">
        <div class="lg-view" aria-hidden="true"></div>
        <aside class="lg-side">
          <div class="lg-head">
            <div><h1 class="lg-title">${esc(v.lock)}</h1><p class="lg-intro">${esc(v.intro)}</p></div>
            <div class="lg-clock" id="lgClock">${lgClockHtml(v)}</div>
          </div>
          <div class="lg-lock" id="lgLock">${lgLockStatus(v)}</div>
          <div class="lg-dyn" id="lgDyn">${lgDynamic(v)}</div>
          <div class="next-row">
            ${v.hint.given ? '' : '<button class="textbtn" id="lgHintBtn" title="Open this lock’s hint now">Give the hint</button>'}
            <button class="textbtn" id="lgSkip" title="Open this lock and move on">Skip this lock</button>
          </div>
        </aside>
      </section>`;
    $('#lgSkip').onclick = () => { if (confirm('Skip this lock? It opens, and the room keeps its keepsake.')) act('skip'); };
    const hb = $('#lgHintBtn');
    if (hb) hb.onclick = () => act('hint');
  } else {
    $('#lgLock').innerHTML = lgLockStatus(v);
    $('#lgDyn').innerHTML = lgDynamic(v);
    $('#lgClock').innerHTML = lgClockHtml(v);
    if (v.hint.given && $('#lgHintBtn')) $('#lgHintBtn').remove();
  }

  // A wrong try: the room shakes.
  if (v.tries > lg.tries && v.kind !== 'ghost') {
    lgSounds.wrong();
    const art = document.querySelector('#lgRoom .lg-scenewrap');
    if (art) { art.classList.remove('shake'); void art.offsetWidth; art.classList.add('shake'); }
  }
  lg.tries = v.tries;
  if (v.hint.given && !lg.hint) lgSounds.hint();
  lg.hint = v.hint.given;
  if (v.kind === 'ghost') lgGhostUpdate(v);
}

// The silent ghost: light each sign in turn during the show (timed here, from the server's
// clock), flash a sign when someone taps it, and turn away after a wrong one.
function lgGhostUpdate(v) {
  const g = v.ghost;
  lg.ghost = g;
  lg.ghostT0 = performance.now() - g.playMs;
  document.querySelectorAll('.lg-sign .lg-num').forEach(t => {
    const id = t.closest('.lg-sign').dataset.sign;
    t.textContent = g.seq && !g.showing ? g.seq.map((x, k) => (x === id ? roman(k + 1) : '')).filter(Boolean).join(' · ') : '';
  });
  if (g.lastTap && g.lastTap.at !== lg.tapAt) {
    lg.tapAt = g.lastTap.at;
    const el = document.querySelector(`.lg-sign[data-sign="${g.lastTap.sign}"]`);
    if (el && g.lastTap.ago < 1500) {
      el.classList.remove('tapped', 'missed'); void el.getBoundingClientRect();
      el.classList.add(g.lastTap.ok ? 'tapped' : 'missed');
      if (g.lastTap.ok) lgSounds.sign(g.lastTap.sign); else lgSounds.wrong();
      if (g.lastTap.ok) { lg.point = g.lastTap.sign; lg.pointUntil = performance.now() + 900; }
    }
  }
  const scene = document.querySelector('.lg-ghostscene');
  if (scene) scene.classList.toggle('turned', g.wrongMs != null && g.wrongMs < 2400 && g.wait);
}

function lgOpened(s, main) {
  const v = s.lg, o = v.opened;
  const key = `lg:opened:${v.stave}`;
  if (main.dataset.view === key) return;
  main.dataset.view = key;
  sfx.fanfare();
  const credit = o.skipped ? 'Skipped. The keepsake is yours anyway.'
    : `Opened by ${esc(o.by)} in ${lgMinutes(o.ms)}${o.hint ? ', with the hint' : ''}.`;
  main.innerHTML = `
    <div class="q-meta"><span class="sc">Stave</span><span class="num">${roman(v.stave)}</span><span class="sc muted">of ${roman(v.staves)}</span>
      <span class="tag-cat">${esc(v.title)}</span><div class="timer-track auto"><div class="timer-fill" id="tfill"></div></div></div>
    <section class="lg-opened">
      <div class="kicker sc">The lock is open</div>
      <h1>${esc(v.lock)}</h1>
      <div class="lg-keep">${lgsKeepsakeImg(o.keepsake.icon) || lgIcon(o.keepsake.icon, 'big')}<p class="it">You take ${esc(o.keepsake.name)}.<br><span class="muted">Keep it: the door will want it.</span></p></div>
      <blockquote class="lg-quote"><span>${esc(o.quote)}</span><cite class="sc">${esc(o.quoteBy)}</cite></blockquote>
      <div class="lg-credit it">${credit}</div>
      <div class="next-row"><span class="hint">The next stave in a moment. Space to go on</span><button class="btn accent" id="next">Next stave</button></div>
    </section>`;
  $('#next').onclick = () => act('next');
}

function lgFinal(s, main) {
  const f = s.lg.final;
  const key = 'lg:final';
  if (main.dataset.view === key) return;
  main.dataset.view = key; // host.html plays the fanfare
  if (f.escaped) setTimeout(lgSounds.bell, 900);
  const rows = f.credits.map((c, i) => `
    <li style="animation-delay:${i * 140}ms">
      <span class="rk">${roman(c.stave)}</span>
      <span class="nm">${esc(c.title)}</span><span class="it muted lk">${esc(c.lock)}</span>
      <span class="leader"></span>
      ${c.stave === undefined || c.open === false ? '<span class="it muted">still locked</span>'
        : c.skipped ? '<span class="it muted">skipped</span>'
        : `<span class="who">${esc(c.by)}</span>${c.hint ? '<span class="tag-cat lg-tag">hint</span>' : ''}<span class="sc muted">${lgMinutesShort(c.ms)}</span>`}
    </li>`).join('');
  const total = Math.max(1, Math.round(f.ms / 60000));
  const best = !f.escaped ? '' : f.newBest ? '<div class="lg-best">A new best time.</div>'
    : f.best ? `<div class="lg-best muted">The best so far: ${lgMinutes(f.best * 1000)}.</div>` : '';
  main.innerHTML = `
    <section class="final lg-final">
      <div class="kicker">${f.escaped ? 'Christmas morning' : 'Fin.'}</div>
      <h1>${f.escaped ? 'The door is open.' : 'The door stayed shut.'}</h1>
      <p class="lg-sub it">${f.escaped ? `The brass reads <b>${esc(f.word)}</b>. “What’s to-day, my fine fellow?” “To-day? Why, Christmas Day.”` : 'Another night, perhaps. The counting house will keep.'}</p>
      ${f.escaped ? `<div class="lg-total"><span class="sc muted">Out in</span><strong>${roman(total)}</strong><span class="it">${total === 1 ? 'minute' : 'minutes'}</span></div>${best}` : ''}
      <ol class="toc lg-credits">${rows}</ol>
      <button class="btn accent" id="again">Another night, new locks</button>
    </section>`;
  $('#again').onclick = () => act('lobby');
}

// Ticks between updates: the clock and candle, the quarter-hour bell, and the ghost's show.
function ledgerFrame() {
  const s = state;
  if (s && s.mode === 'ledger' && s.phase === 'lock' && s.lg) {
    const ms = lg.paused ? s.lg.elapsedMs : performance.now() - lg.t0;
    const minute = Math.floor(ms / 60000);
    if (lg.minute !== null && minute > lg.minute && minute % 15 === 0) lgSounds.bell();
    if (minute !== lg.minute) {
      lg.minute = minute;
      const box = $('#lgClock');
      if (box) box.innerHTML = lgClockHtml({ ...s.lg, elapsedMs: ms });
    }
    const g = lg.ghost;
    if (s.lg.kind === 'ghost' && g) {
      let lit = null;
      if (g.showing && g.seq && !lg.paused) {
        const t = performance.now() - lg.ghostT0, k = Math.floor(t / g.stepMs);
        if (k < g.len && t % g.stepMs < g.stepMs - g.gapMs) lit = g.seq[k] + ':' + k;
      }
      if (lit !== lg.lit) {
        lg.lit = lit;
        document.querySelectorAll('.lg-sign').forEach(el => el.classList.toggle('lit', !!lit && el.dataset.sign === lit.split(':')[0]));
        if (lit) lgSounds.sign(lit.split(':')[0]);
      }
      // The ghost points at the sign it lights, and at each sign tapped back to it.
      const at = lit ? lit.split(':')[0] : performance.now() < lg.pointUntil ? lg.point : null;
      const arm = document.getElementById('lgArm');
      if (arm && at !== lg.arm) {
        lg.arm = at;
        arm.style.transform = `rotate(${at ? lgsArmAngle(at) : 8}deg)`;
      }
    }
  } else lg.minute = null;
  requestAnimationFrame(ledgerFrame);
}
requestAnimationFrame(ledgerFrame);
