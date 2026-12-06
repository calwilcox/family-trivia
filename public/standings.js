// Standings between questions, drawings and rounds: the TV board re-sorts itself, with each
// player's gain and how many places they moved, and each phone shows that player's own place.
// Loaded by host.html and play.html, and uses their helpers (esc, roman, ordinal, $; act, sfx, tone on the host).

// "After question VII of XXV", "After drawing III of VI", "After Round I"
function stAfter(st) {
  if (st.after === 'question') return `After question ${roman(st.no)} of ${roman(st.total)}`;
  if (st.after === 'turn') return `After drawing ${roman(st.no)} of ${roman(st.total)}`;
  return `After Round ${roman(st.no)}`;
}
const stGainLabel = st => ({ question: 'this question', turn: 'this drawing', round: 'this round' }[st.after]);
function stNextLabel(st) {
  if (st.after === 'question') return `Question ${roman(st.no + 1)}`;
  if (st.after === 'turn') return 'Next drawer';
  return st.no === 1 ? 'Round II: double points' : 'The Last Word';
}

// The board's headline: who leads, and the story underneath it.
function stHeadline(st) {
  const [a, b] = st.rows;
  if (!a) return { title: 'The standings', sub: '' };
  let title;
  if (st.rows.every(r => r.score === 0)) title = 'Nobody is on the board yet';
  else if (b && b.score === a.score) title = 'A tie at the top';
  else if (!st.first && a.prevRank !== 1) title = `${a.name} takes the lead`;
  else title = `${a.name} ${st.first ? 'leads' : 'holds the lead'}${b ? ` by ${(a.score - b.score).toLocaleString()}` : ''}`;
  const climber = st.rows.filter(r => r.move > 0).sort((x, y) => y.move - x.move || y.gain - x.gain)[0];
  const best = [...st.rows].sort((x, y) => y.gain - x.gain)[0];
  let sub = '';
  if (climber && climber !== a) sub = `${climber.name} climbs ${climber.move === 1 ? 'a place' : climber.move + ' places'}`;
  else if (best && best.gain > 0) sub = `Most points ${stGainLabel(st)}: ${best.name}, +${best.gain.toLocaleString()}`;
  return { title, sub };
}

const stMove = m => (m == null ? '' : m > 0 ? `▲ ${m}` : m < 0 ? `▼ ${-m}` : '–');
const stMoveClass = m => (m == null ? '' : m > 0 ? 'up' : m < 0 ? 'down' : 'same');
const stReduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function stCountUp(el, from, to, ms) {
  if (from === to || stReduce()) { el.textContent = to.toLocaleString(); return; }
  const t0 = performance.now();
  const step = now => {
    const k = Math.min(1, (now - t0) / ms);
    el.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))).toLocaleString();
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ── TV ──
// Rows start in last time's order with last time's scores. The gains appear, then the rows
// slide into the new order while the scores count up and the arrows show who moved.
let stSize = null;
function renderStandings(s, main) {
  const st = s.standings;
  const key = `standings:${st.after}:${st.no}`;
  if (main.dataset.view === key) return; // already on screen; the countdown runs in frame()
  main.dataset.view = key;
  main.style.setProperty('--cat', 'var(--accent)');
  const h = stHeadline(st);
  const rows = st.rows;
  const cols = rows.length > 12 ? 2 : 1;
  const perCol = Math.ceil(rows.length / cols);
  const spot = i => `--row:${i % perCol};--col:${Math.floor(i / perCol)}`;
  main.innerHTML = `
    <div class="q-meta">
      <span class="sc">Standings</span><span class="sc muted">${esc(stAfter(st))}</span>
      ${st.seconds ? '<div class="timer-track"><div class="timer-fill" id="tfill"></div></div>' : '<span style="flex:1"></span>'}
    </div>
    <section class="st">
      <header class="st-head">
        <h1 class="st-title">${esc(h.title)}</h1>
        ${h.sub ? `<p class="st-sub">${esc(h.sub)}</p>` : ''}
      </header>
      <ol class="st-list" id="stList" style="--cols:${cols}">${rows.map(r => `
        <li class="st-row" style="${spot(r.from)};animation-delay:${r.from * 40}ms">
          <span class="st-rk">${r.prevRank ?? ''}</span>
          <span class="st-nm">${esc(r.name)}${r.streak >= 3 ? ` <span class="ornament" title="${r.streak} in a row">✦</span>` : ''}</span>
          <span class="st-move sc"></span>
          <span class="leader"></span>
          <span class="st-gain ${r.gain ? '' : 'zero'}">${r.gain ? '+' + r.gain.toLocaleString() : '·'}</span>
          <span class="st-sc">${r.prevScore.toLocaleString()}</span>
        </li>`).join('')}
      </ol>
      <div class="next-row">
        <span class="hint">${st.seconds ? 'On to the next in a moment. Space to skip ahead' : 'Space or → to continue'}</span>
        <button class="btn accent" id="next">${esc(stNextLabel(st))}</button>
      </div>
    </section>`;
  $('#next').onclick = () => act('next');

  const list = $('#stList');
  const els = [...list.children];
  // Row height: share the space, but never taller than a comfortable line.
  stSize = () => {
    if (!document.body.contains(list)) return;
    list.style.height = '';
    const avail = list.getBoundingClientRect().height;
    const rowH = Math.min(avail / Math.max(perCol, 1), window.innerHeight * 0.085);
    list.style.setProperty('--h', rowH + 'px');
    list.style.height = rowH * perCol + 'px';
  };
  stSize();

  const fast = stReduce();
  setTimeout(() => els.forEach(el => el.classList.add('gained')), fast ? 0 : 650);
  setTimeout(() => {
    if (main.dataset.view !== key) return;
    els.forEach((el, i) => {
      const r = rows[i];
      el.style.setProperty('--row', i % perCol);
      el.style.setProperty('--col', Math.floor(i / perCol));
      el.querySelector('.st-rk').textContent = r.rank;
      const mv = el.querySelector('.st-move');
      mv.textContent = stMove(r.move);
      mv.classList.add(stMoveClass(r.move) || 'none', 'show');
      el.classList.toggle('lead', r.rank === 1 && r.score > 0);
      if (r.move > 0) el.classList.add('climb');
      if (r.move < 0) el.classList.add('fall');
      stCountUp(el.querySelector('.st-sc'), r.prevScore, r.score, 900);
    });
    if (rows.some(r => r.from !== rows.indexOf(r))) { tone(659, .35, .07); tone(784, .35, .07, .09); tone(988, .6, .07, .18); }
  }, fast ? 0 : 1300);
}
window.addEventListener('resize', () => { if (stSize) stSize(); });

// ── Phone ──
let stPhoneKey = '';
function renderStandingsPhone(s, bar) {
  const st = s.standing, app = $('#app');
  app.style.setProperty('--cat', 'var(--accent)');
  if (!st) { app.innerHTML = `${bar}<div class="center"><h1>Look up<br><em>at the TV.</em></h1></div>`; return; }
  const key = `${st.after}:${st.no}`;
  const fresh = key !== stPhoneKey;
  stPhoneKey = key;
  const where = st.leadBy ? `You lead by <strong>${st.leadBy.toLocaleString()}</strong>`
    : st.chase ? `<strong>${st.chase.gap.toLocaleString()}</strong> behind ${esc(st.chase.name)}`
    : st.rank === 1 && st.of > 1 ? 'Tied for the lead' : '';
  const move = st.move == null ? ''
    : `<div class="st-pill ${stMoveClass(st.move)}">${st.move > 0 ? `▲ Up ${st.move === 1 ? 'a place' : st.move + ' places'}`
      : st.move < 0 ? `▼ Down ${st.move === -1 ? 'a place' : -st.move + ' places'}` : 'Holding steady'}</div>`;
  const next = st.after === 'round' ? `<p class="lede">${st.no === 1 ? 'Next: Round II, where points double.' : 'Next: The Last Word. Everyone answers the same prompt.'}</p>` : '';
  const showPrev = fresh && st.prevRank != null && st.prevRank !== st.rank && !stReduce();
  app.innerHTML = `${bar}
    <div class="center st-phone">
      <div class="sc muted">${esc(stAfter(st))}</div>
      <div class="big st-place" id="stPlace">${ordinal(showPrev ? st.prevRank : st.rank)}</div>
      <div class="sc muted st-of">of ${st.of}</div>
      ${move}
      <div class="stat">
        <div><strong class="${st.gain ? 'st-pos' : ''}">+${st.gain.toLocaleString()}</strong><span class="sc">${stGainLabel(st)}</span></div>
        <div><strong>${st.score.toLocaleString()}</strong><span class="sc">points</span></div>
      </div>
      ${where ? `<p class="lede st-where">${where}</p>` : ''}
      <ol class="toc st-near">${st.near.map(r => `
        <li class="${r.me ? 'me' : ''}"><span class="rk">${r.rank}</span><span class="nm">${esc(r.name)}</span><span class="leader"></span><span class="sc">${r.score.toLocaleString()}</span></li>`).join('')}
      </ol>
      ${next}
    </div>`;
  if (showPrev) {
    setTimeout(() => {
      const el = $('#stPlace');
      if (!el || stPhoneKey !== key) return;
      el.textContent = ordinal(st.rank);
      el.classList.add('flip', st.move > 0 ? 'up' : 'down');
      if (navigator.vibrate && st.move > 0) navigator.vibrate([20, 40, 20]);
    }, 1100);
  }
}
