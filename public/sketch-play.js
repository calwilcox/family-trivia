// Sketchbook on a phone: the drawer picks a word and draws; everyone else types guesses.
// Loaded by play.html, and uses its helpers (esc, roman, ordinal, id, post, $).

const LEVEL_LABEL = { easy: 'Easy', medium: 'Medium ×1.25', hard: 'Hard ×1.5' };
const SK_LEVEL_COLORS = { easy: '#1a7a5a', medium: '#234f9e', hard: '#b3263a' };
let skView = '', skMsg = '', skPicked = false;
let pad = null; // the drawer's state: { painter, turn, color, size, queue, inflight }
let skLockTimer = null; // Kids: the short wait after a wrong tap

// Kids: read a word aloud with the phone's own voice, for drawers who can't read yet.
function say(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.9;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch {}
}

function renderSketch(s, bar) {
  const t = s.turn, app = $('#app');
  const viewKey = `${s.phase}:${t.no}:${t.iDraw ? 'draw' : 'guess'}:${t.got ? 'got' : ''}`;
  app.style.setProperty('--cat', 'var(--accent)');
  if (viewKey === skView) return updateSketch(s);
  if (!skView.startsWith(`${s.phase}:${t.no}:`)) skMsg = ''; // new turn or phase: forget "so close"
  skView = viewKey;
  if (s.phase !== 'draw') pad = null;

  const meta = `<div class="meta"><span class="sc">Turn</span><span class="num">${roman(t.no)}</span>
    ${t.level ? `<span class="tag-cat" style="margin-left:6px;--cat:${SK_LEVEL_COLORS[t.level]}">${LEVEL_LABEL[t.level]}</span>` : ''}</div>`;
  const timer = '<div class="timer-track"><div class="timer-fill" id="tfill"></div></div>';

  if (s.phase === 'pick' && t.iDraw && t.kids) {
    skPicked = false;
    app.innerHTML = `${bar}${meta}${timer}
      <div class="center">
        <div class="ornament">✎</div>
        <h1>Your turn<br><em>to draw!</em></h1>
        <p class="lede">Pick one to draw.</p>
        <div class="sk-choices">${t.choices.map((c, i) => `
          <button class="card answer sk-kchoice" data-i="${i}">
            <span class="pic">${esc(c.pic)}</span><span class="sk-w">${esc(c.word)}</span>
          </button>`).join('')}</div>
      </div>`;
    app.querySelectorAll('.sk-kchoice').forEach(b => b.onclick = async () => {
      if (skPicked) return;
      skPicked = true;
      b.classList.add('picked');
      app.querySelectorAll('.sk-kchoice').forEach(x => { if (x !== b) x.classList.add('dim'); });
      if (navigator.vibrate) navigator.vibrate(15);
      say(`Draw ${t.choices[Number(b.dataset.i)].word}!`); // during the tap, so the phone allows it
      const res = await post('/api/act/pick', { id, choice: Number(b.dataset.i) });
      if (!res.ok) skPicked = false;
    });
    return;
  }

  if (s.phase === 'pick' && t.iDraw) {
    skPicked = false;
    app.innerHTML = `${bar}${meta}${timer}
      <div class="center">
        <div class="ornament">✎</div>
        <h1>Your turn<br><em>to draw.</em></h1>
        <p class="lede">Pick a word. Harder words score more, for you and for whoever guesses it.</p>
        <div class="sk-choices">${t.choices.map((c, i) => `
          <button class="card answer sk-choice" data-i="${i}" style="--spine:${SK_LEVEL_COLORS[c.level]}">
            <span class="sk-lvl sc">${LEVEL_LABEL[c.level]}</span><span class="sk-w">${esc(c.word)}</span>
          </button>`).join('')}</div>
      </div>`;
    app.querySelectorAll('.sk-choice').forEach(b => b.onclick = async () => {
      if (skPicked) return;
      skPicked = true;
      b.classList.add('picked');
      app.querySelectorAll('.sk-choice').forEach(x => { if (x !== b) x.classList.add('dim'); });
      if (navigator.vibrate) navigator.vibrate(15);
      const res = await post('/api/act/pick', { id, choice: Number(b.dataset.i) });
      if (!res.ok) skPicked = false;
    });
    return;
  }

  if (s.phase === 'pick') {
    app.innerHTML = `${bar}${meta}${timer}
      <div class="center">
        <div class="ornament">✎</div>
        <h1>${esc(t.drawerName)}<br><em>is choosing.</em></h1>
        <p class="lede">${t.kids ? 'Watch the TV. When the drawing starts,<br>tap the picture you think it is.' : 'Watch the TV. When the drawing starts,<br>type your guesses here.'}</p>
      </div>`;
    return;
  }

  if (s.phase === 'draw' && t.iDraw) {
    app.innerHTML = `${bar}
      ${t.kids ? `<div class="sk-kdraw">
        <span class="pic">${esc(t.pic)}</span>
        <span><span class="sc muted">Draw</span><br><span class="sk-target">${esc(t.word)}</span></span>
        <button class="btn ghost sk-say" id="say" aria-label="Say the word">🔊</button>
      </div>` : `<div class="sk-draw-head">
        <span class="sc muted">Draw</span>
        <span class="sk-target">${esc(t.word)}</span>
        <span class="tag-cat" style="--cat:${SK_LEVEL_COLORS[t.level]}">${LEVEL_LABEL[t.level]}</span>
      </div>`}
      ${timer}
      <div class="sk-pad card"><canvas id="pad"></canvas></div>
      <div class="sk-tools">
        <div class="sk-colors">${SKETCH_COLORS.slice(0, SKETCH_ERASER).map((c, i) => `<button class="sk-swatch" data-c="${i}" style="--sw:${c}" aria-label="Color ${i + 1}"></button>`).join('')}
          <button class="sk-swatch eraser" data-c="${SKETCH_ERASER}" aria-label="Eraser" title="Eraser">⌫</button></div>
        <div class="sk-row">
          <div class="sk-sizes">${SKETCH_SIZES.map((w, i) => `<button class="sk-size" data-w="${i}" aria-label="Brush size ${i + 1}"><span style="--d:${4 + i * 7}px"></span></button>`).join('')}</div>
          <button class="btn ghost sk-btn" id="undo">Undo</button>
          <button class="btn ghost sk-btn" id="clear">Clear</button>
        </div>
      </div>
      <div class="locked" id="skGot"></div>`;
    startPad(t);
    const sayBtn = $('#say');
    if (sayBtn) sayBtn.onclick = () => say(t.word);
    updateSketch(s);
    return;
  }

  if (s.phase === 'draw' && t.kids) {
    app.innerHTML = `${bar}${meta}${timer}
      <div class="sk-guess-head"><span class="it">${esc(t.drawerName)}</span> is drawing. Watch the TV!</div>
      ${t.got ? `
        <div class="sk-kpic">${esc(t.pic)}</div>
        <div class="verdict good">
          <div class="label">You got it!</div>
          <div class="big">+${t.gain}</div>
          <div class="it">It was ${esc(t.word)}</div>
        </div>
        <p class="lede" style="text-align:center">Shh, don't tell anyone.</p>` : `
        <div class="sk-kopts" id="skOpts">${t.options.map((o, k) => `
          <button class="card answer sk-kopt" data-k="${k}"><span class="pic">${esc(o.pic)}</span><span class="w">${esc(o.word)}</span></button>`).join('')}</div>
        <div class="sk-msg" id="skMsg"></div>`}`;
    app.querySelectorAll('.sk-kopt').forEach(b => b.onclick = async () => {
      const opts = $('#skOpts');
      if (!opts || opts.classList.contains('wait')) return;
      const res = await post('/api/act/guess', { id, choice: Number(b.dataset.k) });
      if (res.verdict === 'wrong') {
        if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
        b.classList.add('miss');
        skMsg = 'Not that one. Look again!';
        opts.classList.add('wait');
        clearTimeout(skLockTimer);
        skLockTimer = setTimeout(() => { const o = $('#skOpts'); if (o) o.classList.remove('wait'); }, res.lockMs || 2000);
      } else if (res.verdict === 'correct') {
        if (navigator.vibrate) navigator.vibrate(40);
        skMsg = '';
      } else skMsg = res.error || '';
      const msg = $('#skMsg');
      if (msg) msg.textContent = skMsg;
    });
    updateSketch(s);
    return;
  }

  if (s.phase === 'draw') {
    app.innerHTML = `${bar}${meta}${timer}
      <div class="sk-guess-head"><span class="it">${esc(t.drawerName)}</span> is drawing. Watch the TV.</div>
      <div id="skHint"></div>
      ${t.got ? `
        <div class="verdict good">
          <div class="label">You got it!</div>
          <div class="big">+${t.gain}</div>
          <div class="it">It was “${esc(t.word)}”</div>
        </div>
        <p class="lede" style="text-align:center">Shh, don't give it away.</p>` : `
        <form id="guessForm" class="sk-form">
          <input id="guess" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Your guess" enterkeyhint="send">
          <button class="btn accent" type="submit">Guess</button>
        </form>
        <div class="sk-msg" id="skMsg"></div>
        <ul class="sk-mine" id="skMine"></ul>`}`;
    const form = $('#guessForm');
    if (form) {
      const input = $('#guess');
      form.onsubmit = async e => {
        e.preventDefault();
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        input.focus(); // keep the keyboard up for the next guess
        const res = await post('/api/act/guess', { id, text });
        skMsg = res.verdict === 'close' ? `So close! “${text}” is nearly it.` : res.ok ? '' : (res.error || '');
        if (res.verdict === 'correct' && navigator.vibrate) navigator.vibrate(40);
        const msg = $('#skMsg');
        if (msg) msg.textContent = skMsg;
      };
    }
    updateSketch(s);
    return;
  }

  // reveal
  const r = t.result;
  let label, good, gainLine;
  if (t.iDraw) {
    label = r.got ? (r.everyone ? 'Everyone got it!' : `${r.got} of ${r.of} got it.`) : 'Nobody got it.';
    good = r.got > 0;
    gainLine = 'for your drawing';
  } else {
    label = t.got ? 'You got it.' : 'Not this time.';
    good = t.got;
    gainLine = '';
  }
  app.innerHTML = `${bar}
    <div class="center">
      <div class="verdict ${good ? 'good' : 'bad'}">
        <div class="label">${label}</div>
        <div class="big">+${t.gain}</div>
        ${gainLine ? `<div class="it">${gainLine}</div>` : ''}
      </div>
      ${r.pic ? `<div class="sk-kpic">${esc(r.pic)}</div>` : ''}
      <div class="correct-was">${r.pic ? 'It was' : 'The word was'} <strong>${esc(r.word)}</strong></div>
    </div>`;
  if (navigator.vibrate) navigator.vibrate(good ? 40 : [30, 60, 30]);
}

// Parts that change during a turn, updated in place so the canvas and the guess box stay put.
function updateSketch(s) {
  const t = s.turn;
  const got = $('#skGot');
  if (got) got.textContent = t.got.length ? `✓ ${t.got.join(', ')} ${t.got.length === 1 ? 'has' : 'have'} it` : `Nobody has it yet (${t.guesserCount} guessing)`;
  const hint = $('#skHint');
  if (hint && t.hint) {
    hint.innerHTML = `<div class="sk-hint">${t.hint.map(ch => ch === ' ' ? '<span class="gap"></span>'
      : /[a-z0-9]/i.test(ch) || ch === '' ? `<span class="slot">${esc(ch)}</span>` : `<span>${esc(ch)}</span>`).join('')}</div>`;
  }
  const opts = $('#skOpts');
  if (opts && t.options) {
    opts.querySelectorAll('.sk-kopt').forEach(b => {
      const k = Number(b.dataset.k);
      b.classList.toggle('gone', !!t.options[k].gone);
      b.classList.toggle('miss', (t.misses || []).includes(k));
    });
  }
  const mine = $('#skMine');
  if (mine && t.guesses) {
    mine.innerHTML = [...t.guesses].reverse().map(g => `<li class="${g.verdict}">${esc(g.text)}${g.verdict === 'close' ? ' <span class="sc">close</span>' : ''}</li>`).join('');
  }
  const msg = $('#skMsg');
  if (msg) msg.textContent = skMsg;
}

// ── The drawing pad ──
function startPad(t) {
  const canvas = $('#pad');
  pad = { painter: new Painter(canvas, t.strokes), turn: t.no, color: pad && pad.turn === t.no ? pad.color : 0,
    size: pad && pad.turn === t.no ? pad.size : 1, queue: [], inflight: false, last: null };
  const selectTool = () => {
    document.querySelectorAll('.sk-swatch').forEach(b => b.classList.toggle('on', Number(b.dataset.c) === pad.color));
    document.querySelectorAll('.sk-size').forEach(b => b.classList.toggle('on', Number(b.dataset.w) === pad.size));
  };
  document.querySelectorAll('.sk-swatch').forEach(b => b.onclick = () => { pad.color = Number(b.dataset.c); selectTool(); });
  document.querySelectorAll('.sk-size').forEach(b => b.onclick = () => { pad.size = Number(b.dataset.w); selectTool(); });
  selectTool();
  $('#undo').onclick = () => push(['u']);
  $('#clear').onclick = () => push(['c']);

  const at = e => {
    const r = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - r.left) / r.width) * 1000), y = Math.round(((e.clientY - r.top) / r.height) * 1000);
    return [Math.max(0, Math.min(1000, x)), Math.max(0, Math.min(1000, y))];
  };
  let down = false;
  canvas.addEventListener('pointerdown', e => {
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    down = true;
    const [x, y] = at(e);
    pad.last = [x, y];
    push(['b', pad.color, pad.size, x, y]);
  });
  canvas.addEventListener('pointermove', e => {
    if (!down) return;
    const pts = [];
    for (const ev of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e])) {
      const [x, y] = at(ev);
      if (Math.abs(x - pad.last[0]) + Math.abs(y - pad.last[1]) < 3) continue; // skip jitter
      pad.last = [x, y];
      pts.push(x, y);
    }
    if (pts.length) push(['m', ...pts]);
  });
  const up = () => { down = false; };
  canvas.addEventListener('pointerup', up);
  canvas.addEventListener('pointercancel', up);
}

// Draw locally right away; send to the server in small batches, one request at a time, in order.
function push(op) {
  pad.painter.apply([op]);
  const last = pad.queue[pad.queue.length - 1];
  if (op[0] === 'm' && last && last[0] === 'm') last.push(...op.slice(1));
  else pad.queue.push(op);
}

setInterval(async () => {
  if (!pad || pad.inflight || !pad.queue.length) return;
  const ops = pad.queue.splice(0);
  const turn = pad.turn;
  pad.inflight = true;
  try {
    await fetch('/api/act/draw', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, turn, ops }) });
  } catch {
    if (pad && pad.turn === turn) pad.queue.unshift(...ops); // network hiccup: try again
  }
  if (pad) pad.inflight = false;
}, 60);

window.addEventListener('resize', () => { if (pad && document.body.contains(pad.painter.canvas)) pad.painter.resize(); });
