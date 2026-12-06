// Repartee on a phone: write answers to your prompts, then vote on everyone else's.
// Loaded by play.html, and uses its helpers (esc, roman, ordinal, id, post, $).

let rpView = '', rpBusy = false, rpError = '';
const rpBlank = p => esc(p).replace(/_{3,}/g, '<span class="rp-blank"></span>');

function renderRepartee(s, bar) {
  const rp = s.rp, app = $('#app');
  app.style.setProperty('--cat', 'var(--accent)');
  const slot = rp.slots ? rp.slots.find(x => !x.done) : null;
  const viewKey = [s.phase, rp.round, rp.no || 0, slot ? slot.slot : 'done', rp.myVote ?? '-'].join(':');
  if (viewKey === rpView) return;
  rpView = viewKey;
  rpBusy = false;
  const title = rp.final ? 'The Last Word' : `Round ${roman(rp.round)}`;
  const meta = `<div class="meta"><span class="sc">${title}</span>${rp.round === 2 ? '<span class="tag-cat" style="margin-left:6px;--cat:var(--emerald)">Double points</span>' : ''}</div>`;
  const timer = '<div class="timer-track"><div class="timer-fill" id="tfill"></div></div>';

  if (s.phase === 'write') {
    if (!rp.slots || !rp.slots.length) {
      app.innerHTML = `${bar}${meta}${timer}<div class="center"><div class="ornament">✒</div>
        <h1>Sit back<br><em>this round.</em></h1><p class="lede">You joined after the prompts went out.<br>You'll vote on the answers in a moment.</p></div>`;
      return;
    }
    if (!slot) {
      app.innerHTML = `${bar}${meta}${timer}<div class="center"><div class="ornament">✒</div>
        <h1>Your answers<br><em>are in.</em></h1><p class="lede">Waiting on the others.<br>No hints to the people next to you.</p></div>`;
      return;
    }
    app.innerHTML = `${bar}${meta}${timer}
      <div class="kicker sc">${rp.slots.length > 1 ? `Prompt ${slot.slot + 1} of ${rp.slots.length}` : 'Your prompt'}</div>
      <div class="qtext rp-prompt">${rpBlank(slot.prompt)}</div>
      <form id="rpForm" class="rp-form">
        <textarea id="rpText" maxlength="80" rows="3" placeholder="Your answer" autocapitalize="sentences" enterkeyhint="send"></textarea>
        <div class="rp-row"><span class="muted it" id="rpCount">80 left</span><button class="btn accent" type="submit">Send</button></div>
        <div class="err" id="rpErr">${esc(rpError)}</div>
      </form>`;
    const ta = $('#rpText');
    ta.oninput = () => { $('#rpCount').textContent = `${80 - ta.value.length} left`; };
    ta.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('#rpForm').requestSubmit(); } };
    $('#rpForm').onsubmit = async e => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text || rpBusy) return;
      rpBusy = true;
      const res = await post('/api/act/write', { id, slot: slot.slot, text });
      rpBusy = false;
      rpError = res.ok ? '' : (res.error || 'Could not send');
      if (!res.ok) $('#rpErr').textContent = rpError;
      else if (navigator.vibrate) navigator.vibrate(15);
    };
    return;
  }

  if (s.phase === 'vote') {
    if (rp.iWrote) {
      app.innerHTML = `${bar}${meta}${timer}<div class="center"><div class="ornament">✒</div>
        <h1>This one's<br><em>yours.</em></h1><p class="lede">Look at the TV, keep a straight face,<br>and hope the room agrees.</p></div>`;
      return;
    }
    app.innerHTML = `${bar}${meta}${timer}
      <div class="qtext rp-prompt">${rpBlank(rp.prompt)}</div>
      <div class="kicker sc">${rp.myVote != null ? 'Your vote is in' : rp.final ? 'Vote for your favorite' : 'Which is funnier?'}</div>
      <div class="answers rp-answers">${rp.answers.map((a, i) => {
        const mine = a.mine, picked = rp.myVote === i;
        const off = mine || a.text == null || rp.myVote != null;
        return `<button class="card answer ans rp-ans opt-${i % 4} ${picked ? 'picked' : rp.myVote != null || mine ? 'dim' : ''}" data-i="${i}" ${off ? 'disabled' : ''}>
          <span class="letter">${String.fromCharCode(65 + i)}</span><span>${a.text == null ? '<i>(no answer)</i>' : esc(a.text)}${mine ? ' <span class="sc muted">yours</span>' : ''}</span></button>`;
      }).join('')}</div>`;
    app.querySelectorAll('.rp-ans:not([disabled])').forEach(b => b.onclick = async () => {
      if (rpBusy) return;
      rpBusy = true;
      b.classList.add('picked');
      if (navigator.vibrate) navigator.vibrate(15);
      const res = await post('/api/act/vote', { id, choice: Number(b.dataset.i) });
      rpBusy = false;
      if (!res.ok) b.classList.remove('picked');
    });
    return;
  }

  if (s.phase === 'result') {
    const mine = rp.answers.find(a => a.mine);
    if (mine) {
      const good = mine.gain > 0 && (mine.sweep || mine.best || mine.votes >= Math.max(...rp.answers.map(a => a.votes)));
      app.innerHTML = `${bar}<div class="center">
        <div class="verdict ${good ? 'good' : 'bad'}">
          <div class="label">${mine.sweep ? 'Clean sweep!' : mine.best ? 'Most votes!' : good ? 'The room agrees.' : 'Tough crowd.'}</div>
          <div class="big">+${(mine.gain || 0).toLocaleString()}</div>
          <div class="it">${mine.votes} ${mine.votes === 1 ? 'vote' : 'votes'}</div>
        </div>
        <div class="stat"><div><strong>${ordinal(s.me.rank)}</strong><span class="sc">place</span></div>
          <div><strong>${s.me.score.toLocaleString()}</strong><span class="sc">points</span></div></div></div>`;
      if (navigator.vibrate) navigator.vibrate(good ? 40 : [30, 60, 30]);
    } else {
      app.innerHTML = `${bar}<div class="center"><div class="ornament">✒</div>
        <h1>Look up<br><em>at the TV.</em></h1><p class="lede">See who wrote what.</p></div>`;
    }
    return;
  }

  // scores between rounds
  app.innerHTML = `${bar}<div class="center">
    <p class="lede">After ${title}, you're in</p>
    <div class="big">${ordinal(s.me.rank)}</div>
    <p class="muted sc">${s.me.score.toLocaleString()} points</p>
    <p class="lede">${rp.round === 1 ? 'Next: Round II, where points double.' : 'Next: The Last Word. Everyone answers the same prompt.'}</p></div>`;
}
