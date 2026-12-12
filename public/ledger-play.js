// Ledger on a phone: your clues, the lock (anyone can try it), and the hint.
// Loaded by play.html, and uses its helpers (esc, roman, id, post, $) and ledger-art.js.

let lgp = { view: '', stave: 0, draft: null, msg: '', busy: false, tapAt: null };

const lgpList = a => (a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0]);
const lgpMinutes = ms => { const m = Math.floor(ms / 60000); return m < 1 ? 'under a minute' : `${roman(m)} ${m === 1 ? 'minute' : 'minutes'}`; };

function lgpCard(c, kind) {
  if (c.strip) return `<li class="lg-strip">${esc(c.text)}</li>`;
  if (c.letters) {
    return `<li class="card lg-card keep">${lgIcon(c.icons[0])}<div><div class="sc muted">${esc(c.keepsake)}</div>
      <div class="lg-letters">${c.letters.map(l => `<span><b>${esc(l.ch)}</b><i>${roman(l.pos)}</i></span>`).join('')}</div></div></li>`;
  }
  if (kind === 'dial') {
    return `<li class="card lg-card"><span class="lg-pos">${roman(c.pos)}</span>${lgIcon(c.icons[0])}<span>${esc(c.text.replace(/^The \w+ number: /, ''))}</span></li>`;
  }
  return `<li class="card lg-card"><span class="lg-icons">${c.icons.map(i => lgIcon(i)).join('')}</span><span>${esc(c.text)}</span></li>`;
}

function lgpInput(lg) {
  const d = lgp.draft;
  if (lg.kind === 'chain') {
    const links = lg.input.links;
    return `<div class="lg-chain">
        ${[0, 1, 2, 3].map(k => {
          const id = d[k];
          return `<button class="lg-cslot ${id ? 'full' : ''}" data-slot="${k}"><b>${roman(k + 1)}</b>${id ? lgIcon(id) : ''}</button>`;
        }).join('')}
      </div>
      <div class="lg-links">${links.map(l => `<button class="card lg-link ${d.includes(l.id) ? 'used' : ''}" data-link="${l.id}">${lgIcon(l.id)}<span>${esc(l.name)}</span></button>`).join('')}</div>
      <button class="btn lg-go" id="lgGo" ${d.filter(Boolean).length === 4 ? '' : 'disabled'}>Try the lock</button>`;
  }
  if (lg.kind === 'dial') {
    return `<div class="lg-dials">${d.map((n, k) => `<div class="lg-dial">
        <button data-dial="${k}" data-step="1" aria-label="Up">▲</button><b>${n}</b><button data-dial="${k}" data-step="-1" aria-label="Down">▼</button>
        <span class="sc muted">${roman(k + 1)}</span></div>`).join('')}</div>
      <button class="btn lg-go" id="lgGo">Try the lock</button>`;
  }
  if (lg.kind === 'word') {
    return `<form id="lgWord" class="lg-word">
        <input id="lgText" maxlength="${lg.input.length + 4}" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${lg.input.length} letters" value="${esc(d)}">
        <button class="btn" type="submit">Try</button>
      </form>`;
  }
  return '';
}

function renderLedger(s) {
  const app = $('#app'), lg = s.lg;
  app.style.setProperty('--cat', 'var(--evergreen)');
  const bar = (right) => `<div class="bar"><span class="who">${esc(s.me.name)}</span><span class="pts sc">${right}</span></div>`;

  if (s.phase === 'final') {
    const f = lg.final;
    const key = 'final';
    if (lgp.view === key) return;
    lgp.view = key;
    app.innerHTML = `${bar('Ledger')}
      <div class="center">
        <div class="ornament">❄</div>
        <h1>${f.escaped ? 'The door<br><em>is open.</em>' : 'The door<br><em>stayed shut.</em>'}</h1>
        <p class="lede">${f.escaped ? `Out in ${lgpMinutes(f.ms)}.<br>Merry Christmas.` : 'Another night, perhaps.'}</p>
        ${f.mine.length ? `<p class="muted sc">You opened ${f.mine.length === 1 ? 'stave' : 'staves'} ${lgpList(f.mine.map(roman))}</p>` : f.escaped ? '<p class="muted sc">You got out together</p>' : ''}
      </div>`;
    return;
  }

  if (s.phase === 'opened') {
    const key = 'opened:' + lg.stave;
    if (lgp.view === key) return;
    lgp.view = key;
    const o = lg.opened;
    app.innerHTML = `${bar(`Stave ${roman(lg.stave)} of ${roman(lg.staves)}`)}
      <div class="center">
        <div class="kicker sc">The lock is open</div>
        ${lgIcon(o.keepsake.icon, 'big')}
        <h1>${esc(lg.lock)}</h1>
        <p class="lede">You take ${esc(o.keepsake.name)}.<br>Look up at the TV.</p>
      </div>`;
    if (navigator.vibrate) navigator.vibrate([20, 40, 60]);
    return;
  }

  // The lock: build the page when the stave or your clues change; otherwise refresh the live parts.
  if (lgp.stave !== lg.stave) {
    lgp.stave = lg.stave; lgp.msg = ''; lgp.tapAt = null;
    lgp.draft = lg.kind === 'chain' ? [null, null, null, null] : lg.kind === 'dial' ? [0, 0, 0, 0] : '';
  }
  const key = 'lock:' + lg.stave + ':' + JSON.stringify(lg.cards);
  if (lgp.view !== key) {
    lgp.view = key;
    const ghost = lg.kind === 'ghost';
    app.innerHTML = `${bar(`Stave ${roman(lg.stave)} of ${roman(lg.staves)}`)}
      <div class="lg-p-head"><div class="sc muted">${esc(lg.title)}</div><h2>${esc(lg.lock)}</h2></div>
      ${ghost ? `<div class="sc muted">Your ${lg.cards.length === 1 ? 'sign' : 'signs'}</div>
        <div class="lg-signs">${lg.cards.map(c => `<button class="card lg-signbtn" data-sign="${c.sign}">${lgIcon(c.sign)}<span>${esc(c.text.replace(/^You hold /, '').replace(/\.$/, ''))}</span></button>`).join('')}</div>`
        : `<div class="sc muted">${lg.cards.length === 1 ? 'Your clue <span class="it lg-quiet">(read it out)</span>' : 'Your clues <span class="it lg-quiet">(read them out)</span>'}</div>
        <ul class="lg-cards ${lg.cards.some(c => c.strip) ? 'strips' : ''}">${lg.cards.map(c => lgpCard(c, lg.kind)).join('')}</ul>
        <div class="sc muted lg-trylabel">Try the lock</div>
        <div class="lg-try" id="lgTry">${lgpInput(lg)}</div>`}
      <div class="lg-status" id="lgStatus"></div>
      <div class="lg-phint" id="lgHint"></div>`;
    lgpWire(lg);
  }
  lgpLive(s);
}

function lgpLive(s) {
  const lg = s.lg;
  // Status: the ghost's state, or the last try at the lock.
  let status = '';
  if (lg.kind === 'ghost') {
    const g = lg.ghost;
    const watching = g.showing || g.wait;
    document.querySelectorAll('.lg-signbtn').forEach(b => { b.disabled = watching; });
    status = `<div class="lg-pips">${Array.from({ length: g.len }, (_, k) => `<span class="${k < g.step ? 'on' : ''}"></span>`).join('')}</div>
      <p class="it">${g.showing ? 'Watch the ghost on the TV.' : g.wait && g.wrongMs != null && g.wrongMs < 2600 ? 'The ghost turns away. Watch again.'
        : g.wait ? 'Watch the TV…' : 'Tap your sign when its turn comes.'}</p>`;
    if (g.lastTap && g.lastTap.at !== lgp.tapAt) {
      lgp.tapAt = g.lastTap.at;
      const b = document.querySelector(`.lg-signbtn[data-sign="${g.lastTap.sign}"]`);
      if (b) { b.classList.remove('ok', 'no'); void b.offsetWidth; b.classList.add(g.lastTap.ok ? 'ok' : 'no'); }
    }
  } else {
    const t = lg.lastTry;
    status = lgp.msg ? `<p class="it lg-msg">${esc(lgp.msg)}</p>`
      : t ? `<p class="it muted">${esc(t.name)} tried <b>${esc(t.text)}</b>. The lock holds.</p>` : '';
  }
  const st = $('#lgStatus');
  if (st && st.innerHTML !== status) st.innerHTML = status;

  const h = lg.hint;
  const hint = h.given ? `<div class="lg-hintbox"><span class="sc">A hint</span> ${esc(h.text)}</div>`
    : h.ask ? `<div class="lg-hintbox ask"><span>${h.ask.by === s.me.name ? 'You asked' : esc(h.ask.by) + ' asks'} for the hint. ${h.ask.yes} of ${h.ask.need} agree.</span>
        ${h.ask.mine ? '<span class="it muted">You agreed.</span>' : '<button class="btn lg-agree" id="lgAsk">Agree</button>'}</div>`
    : '<button class="textbtn" id="lgAsk">Ask for a hint</button>';
  const hb = $('#lgHint');
  if (hb && hb.dataset.h !== hint) {
    hb.dataset.h = hint;
    hb.innerHTML = hint;
    const ask = $('#lgAsk');
    if (ask) ask.onclick = async () => { ask.disabled = true; await post('/api/act/hint', { id }); };
  }
}

async function lgpTry(answer) {
  if (lgp.busy) return;
  lgp.busy = true;
  const res = await post('/api/act/try', { id, answer });
  lgp.busy = false;
  if (res.ok && res.right === false) {
    lgp.msg = 'The lock holds. The candle drips.';
    if (navigator.vibrate) navigator.vibrate([30, 60, 30]);
  } else if (!res.ok) lgp.msg = res.error || 'Could not try the lock.';
  else lgp.msg = '';
  if (state && state.lg && state.phase === 'lock') lgpLive(state);
  setTimeout(() => { if (lgp.msg) { lgp.msg = ''; if (state && state.lg && state.phase === 'lock') lgpLive(state); } }, 4000);
}

function lgpRedrawInput(lg) {
  $('#lgTry').innerHTML = lgpInput(lg);
  lgpWire(lg);
}

function lgpWire(lg) {
  if (lg.kind === 'ghost') {
    document.querySelectorAll('.lg-signbtn').forEach(b => b.onclick = async () => {
      if (navigator.vibrate) navigator.vibrate(15);
      const res = await post('/api/act/tap', { id, sign: b.dataset.sign });
      if (!res.ok && navigator.vibrate) navigator.vibrate([30, 60, 30]);
    });
    return;
  }
  const d = lgp.draft;
  if (lg.kind === 'chain') {
    document.querySelectorAll('[data-link]').forEach(b => b.onclick = () => {
      const lid = b.dataset.link;
      if (d.includes(lid)) d[d.indexOf(lid)] = null;
      else { const k = d.indexOf(null); if (k >= 0) d[k] = lid; }
      if (navigator.vibrate) navigator.vibrate(8);
      lgpRedrawInput(lg);
    });
    document.querySelectorAll('[data-slot]').forEach(b => b.onclick = () => { d[Number(b.dataset.slot)] = null; lgpRedrawInput(lg); });
    $('#lgGo').onclick = () => lgpTry([...d]);
  }
  if (lg.kind === 'dial') {
    document.querySelectorAll('[data-dial]').forEach(b => b.onclick = () => {
      const k = Number(b.dataset.dial);
      d[k] = (d[k] + Number(b.dataset.step) + 10) % 10;
      b.parentElement.querySelector('b').textContent = d[k];
      if (navigator.vibrate) navigator.vibrate(6);
    });
    $('#lgGo').onclick = () => lgpTry(d.join(''));
  }
  if (lg.kind === 'word') {
    const input = $('#lgText');
    input.oninput = () => { lgp.draft = input.value; };
    $('#lgWord').onsubmit = e => { e.preventDefault(); if (input.value.trim()) lgpTry(input.value); };
  }
}
