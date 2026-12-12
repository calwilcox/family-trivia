// Sketchbook on the TV: lobby settings, the drawing as it happens, the guess feed, and the reveal.
// Loaded by host.html, and uses its helpers (esc, roman, act, sfx, $).

const LEVEL_NAMES = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
const LEVEL_MULT = { easy: '', medium: '×1.25', hard: '×1.5' };
const LEVEL_COLORS = { easy: '#1a7a5a', medium: '#234f9e', hard: '#b3263a' };
let sk = { painter: null, turn: 0, seq: 0, gotCount: 0 };

function sketchSettings(s) {
  const st = s.settings, left = s.wordsLeft;
  const secs = s.kids ? [30, 45, 60, 90] : [20, 25, 30, 45, 60];
  const humans = s.players.filter(p => !p.bot).length;
  return {
    ready: humans > 0,
    summary: humans ? `${s.plan.turns} ${s.plan.turns === 1 ? 'turn' : 'turns'}, about ${s.plan.minutes} minutes` : 'Someone needs to join on a phone to draw.',
    opts: `
    <div class="row">
      <label>Turns each
        <select id="skTurns">${[1, 2, 3].map(v => `<option ${v === st.turns ? 'selected' : ''}>${v}</option>`).join('')}</select>
      </label>
      <label>Seconds to draw
        <select id="skSecs">${secs.map(v => `<option ${v === st.seconds ? 'selected' : ''}>${v}</option>`).join('')}</select>
      </label>
    </div>
    <div class="it muted">${s.kids
      ? `Words left: ${left.kids}. Every word has a picture, so nobody needs to read. Guessers tap one of six pictures; a wrong tap costs a few points and makes them wait two seconds.`
      : `Words left: ${left.easy} easy, ${left.medium} medium, ${left.hard} hard. The drawer picks one of three: harder words score more.`}</div>`,
  };
}

function wireSketchSettings(s) {
  const turns = $('#skTurns'), secs = $('#skSecs');
  if (turns) turns.onchange = () => act('settings', { ...s.settings, turns: Number(turns.value) });
  if (secs) secs.onchange = () => act('settings', { ...s.settings, seconds: Number(secs.value) });
}

// withTimer: true for the drawing clock (with seconds), 'auto' for a quiet line counting down to the next screen.
function sketchMeta(t, withTimer) {
  const lvl = t.level || (t.result && t.result.level);
  return `<div class="q-meta">
    <span class="sc">Turn</span><span class="num">${roman(t.no)}</span><span class="sc muted">of ${roman(t.total)}</span>
    ${lvl ? `<span class="tag-cat" style="--cat:${LEVEL_COLORS[lvl]}">${LEVEL_NAMES[lvl]} ${LEVEL_MULT[lvl]}</span>` : ''}
    ${withTimer === 'auto' ? '<div class="timer-track auto"><div class="timer-fill" id="tfill"></div></div>'
      : withTimer ? `<div class="timer-track"><div class="timer-fill" id="tfill"></div></div><span class="secs" id="secs"></span>` : ''}
  </div>`;
}

function hintHtml(hint) {
  return `<div class="sk-hint">${hint.map(ch => ch === ' ' ? '<span class="gap"></span>'
    : /[a-z0-9]/i.test(ch) || ch === '' ? `<span class="slot">${esc(ch)}</span>` : `<span class="punct">${esc(ch)}</span>`).join('')}</div>`;
}

// Kids: the six pictures the phones are tapping from. The hints fade wrong ones away.
function optionsHtml(options) {
  return `<div class="sk-opts">${options.map(o => `<div class="sk-opt ${o.gone ? 'gone' : ''}"><span class="pic">${esc(o.pic)}</span><span class="w">${esc(o.word)}</span></div>`).join('')}</div>`;
}

function feedHtml(t) {
  if (!t.feed.length) return '<li class="it muted">Guesses will appear here.</li>';
  return [...t.feed].reverse().map(f =>
    f.kind === 'got' ? `<li class="got"><span class="nm">${esc(f.name)}</span> got it! <span class="tick">✓</span></li>`
    : f.kind === 'close' ? `<li class="close"><span class="nm">${esc(f.name)}</span> is close…</li>`
    : `<li><span class="nm">${esc(f.name)}</span> <span class="said">${esc(f.text)}</span></li>`).join('');
}

function drawSide(s) {
  const t = s.turn;
  return `
    <div class="sk-who"><span class="pen">✎</span> <strong>${esc(t.drawerName)}</strong> is drawing</div>
    ${t.kids ? optionsHtml(t.options) : hintHtml(t.hint)}
    <div class="sk-count it">${t.gotCount} of ${t.guesserCount} ${t.gotCount === 1 ? 'has' : 'have'} it</div>
    ${t.gotCount ? `<div class="sk-have"><span class="tick">✓</span> ${s.players.filter(p => p.got && !p.drawing).map(p => `<span class="nm">${esc(p.name)}</span>`).join(' · ')}</div>` : ''}
    ${t.kids ? '' : `<ol class="sk-feed">${feedHtml(t)}</ol>`}`;
}

function revealSide(s) {
  const t = s.turn, r = t.result;
  const last = t.no >= t.total;
  const got = s.players.filter(p => p.got && !p.drawing).sort((a, b) => b.gain - a.gain); // who guessed it, fastest first
  return `
    <div class="sk-who sc muted">It was</div>
    ${r.pic ? `<div class="sk-pic">${esc(r.pic)}</div>` : ''}
    <div class="sk-word">${esc(r.word)}</div>
    <div class="sk-count it">${r.got ? `${r.got} of ${r.of} got it${r.everyone ? ', everyone!' : '.'}` : 'Nobody got it.'}
      ${esc(t.drawerName)} earns <strong>+${r.drawerGain}</strong> for the drawing.</div>
    ${got.length ? `<ol class="toc sk-got ${got.length > 8 ? 'cols' : ''}" style="--per:${Math.ceil(got.length / 2)}">${got.map((p, i) => `
      <li style="animation-delay:${i * 60}ms"><span class="tick">✓</span><span class="nm">${esc(p.name)}</span><span class="leader"></span><span class="gain">+${p.gain.toLocaleString()}</span></li>`).join('')}
    </ol>` : ''}
    <div class="next-row">
      <span class="hint">${last ? 'The podium' : 'The standings'} in a moment. Space to skip ahead</span>
      <button class="btn accent" id="next">${last ? 'Final standings' : 'Next drawer'}</button>
    </div>`;
}

// Returns true when it handled the render.
function renderSketch(s, main) {
  const t = s.turn;
  const viewKey = `sketch:${s.phase}:${t.no}`;
  if (s.phase === 'draw' && t.gotCount > sk.gotCount) sfx.got();
  sk.gotCount = t.gotCount;

  if (main.dataset.view === viewKey) {
    if (s.phase === 'draw') $('#skSide').innerHTML = drawSide(s);
    syncStrokes(t);
    return;
  }
  main.dataset.view = viewKey;
  main.style.setProperty('--cat', 'var(--accent)');

  if (s.phase === 'pick') {
    sk.painter = null;
    main.innerHTML = `
      ${sketchMeta(t, true)}
      <div class="q-body">
        <div class="ornament">✎</div>
        <h1><span class="it">${esc(t.drawerName)}</span> is choosing a word</h1>
        <div class="kicker sc">Everyone else: get ready to guess on your phone</div>
        <button class="textbtn" id="skSkip" title="Move on to the next drawer">Skip this turn</button>
      </div>`;
    $('#skSkip').onclick = () => act('skip');
    return;
  }

  main.innerHTML = `
    ${sketchMeta(t, s.phase === 'draw' ? true : 'auto')}
    <section class="sk-stage">
      <div class="sk-board card"><canvas id="skCanvas"></canvas></div>
      <div class="sk-side" id="skSide">${s.phase === 'draw' ? drawSide(s) : revealSide(s)}</div>
    </section>`;
  sk.painter = new Painter($('#skCanvas'), t.strokes);
  sk.turn = t.no;
  sk.seq = t.seq;
  const next = $('#next');
  if (next) next.onclick = () => act('next');
}

function syncStrokes(t) {
  if (!sk.painter || sk.turn !== t.no || sk.seq === t.seq) return;
  sk.painter.load(t.strokes);
  sk.seq = t.seq;
}

// Strokes arrive between full updates, as the drawer draws.
function sketchOnDraw(d) {
  if (!sk.painter || d.turn !== sk.turn || d.seq !== sk.seq + 1) return;
  sk.painter.apply(d.ops);
  sk.seq = d.seq;
}

window.addEventListener('resize', () => { if (sk.painter && document.body.contains(sk.painter.canvas)) sk.painter.resize(); });
