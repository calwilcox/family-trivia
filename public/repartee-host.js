// Repartee on the TV: the writing countdown, head-to-head answers, votes, and standings.
// Loaded by host.html, and uses its helpers (esc, roman, act, sfx, $).

const RP_LETTER = i => String.fromCharCode(65 + i);
const rpPrompt = p => esc(p).replace(/_{3,}/g, '<span class="rp-blank"></span>');
const rpRoundName = rp => (rp.final ? 'The Last Word' : `Round ${roman(rp.round)}`);

function reparteeSettings(s) {
  return `
    <div class="row">
      <label>Seconds to write
        <select id="rpSecs">${[45, 60, 90].map(v => `<option ${v === s.settings.writeSeconds ? 'selected' : ''}>${v}</option>`).join('')}</select>
      </label>
    </div>
    <div class="it muted">Two rounds of head-to-head answers (the second scores double), then The Last Word,
      where everyone answers the same prompt. ${s.promptsLeft} prompts left.</div>
    <div class="start-row">
      <span class="it muted">${s.players.length >= 3 ? `About ${s.plan.minutes} minutes` : 'Needs at least 3 players.'}</span>
      <button class="btn accent" id="start" ${s.players.length >= 3 ? '' : 'disabled'}>Begin</button>
    </div>`;
}
function wireReparteeSettings(s) {
  const el = $('#rpSecs');
  if (el) el.onchange = () => act('settings', { writeSeconds: Number(el.value) });
}

function rpMeta(rp, withTimer) {
  return `<div class="q-meta">
    <span class="sc">${rp.final ? 'The Last Word' : 'Round'}</span>${rp.final ? '' : `<span class="num">${roman(rp.round)}</span>`}
    ${rp.no ? `<span class="sc muted">Matchup ${roman(rp.no)} of ${roman(rp.of)}</span>` : ''}
    ${rp.round === 2 ? '<span class="tag-cat" style="--cat:var(--emerald)">Double points</span>' : ''}
    ${withTimer ? `<div class="timer-track"><div class="timer-fill" id="tfill"></div></div><span class="secs" id="secs"></span>` : '<span style="flex:1"></span>'}
  </div>`;
}

function rpWriters(s) {
  const writers = s.players.filter(p => p.writing);
  const done = writers.filter(p => p.written).length;
  return `<div class="answered" id="rpWho">
    <span class="tally">${done} of ${writers.length} finished</span>
    <span class="who">${writers.map(p => `<span class="${p.written ? 'yes' : ''}">${esc(p.name)}</span>`).join('')}</span>
  </div>`;
}

function rpCards(rp, reveal) {
  const top = reveal ? Math.max(...rp.answers.map(a => a.votes || 0)) : 0;
  const total = reveal ? rp.answers.reduce((n, a) => n + (a.votes || 0), 0) : 0;
  return `<div class="rp-cards ${rp.final ? 'many' : ''}">${rp.answers.map((a, i) => {
    const win = reveal && top > 0 && a.votes === top;
    return `
    <div class="card answer rp-card opt-${i % 4} ${reveal ? (win ? 'win' : 'dim') : ''}" style="animation-delay:${i * 90}ms">
      <span class="letter">${RP_LETTER(i)}</span>
      <div class="rp-body">
        <div class="rp-text">${a.text == null ? '<span class="it muted">(no answer)</span>' : esc(a.text)}</div>
        ${reveal ? `
          <div class="rp-by"><span class="it">${esc(a.name)}</span>
            <span class="rp-votes sc">${a.votes} ${a.votes === 1 ? 'vote' : 'votes'}</span>
            ${a.gain ? `<span class="rp-gain">+${a.gain.toLocaleString()}</span>` : ''}
            ${a.sweep ? '<span class="tag-cat bonus">Clean sweep</span>' : ''}
            ${a.best ? '<span class="tag-cat bonus">Most votes</span>' : ''}</div>
          <div class="rp-bar"><span style="width:${total ? (100 * a.votes) / total : 0}%"></span></div>` : ''}
      </div>
    </div>`;
  }).join('')}</div>`;
}

function rpStandings(s, title) {
  return `<div class="board">
    <h2 class="section-head sc">${title}</h2>
    <ol class="toc">${s.players.map((p, i) => `
      <li class="${p.rank === 1 ? 'first' : p.rank === 2 ? 'r2' : p.rank === 3 ? 'r3' : ''}" style="animation-delay:${i * 45}ms">
        <span class="rk">${p.rank}</span><span class="nm">${esc(p.name)}</span><span class="leader"></span>
        <span class="sc">${p.score.toLocaleString()}</span>
      </li>`).join('')}
    </ol>
  </div>`;
}

let rpVoted = 0;
function renderRepartee(s, main) {
  const rp = s.rp;
  const viewKey = `rp:${s.phase}:${rp.round}:${rp.no || 0}`;
  if (main.dataset.view === viewKey) { // same screen: refresh only the live counts
    if (s.phase === 'write') $('#rpWho').outerHTML = rpWriters(s);
    if (s.phase === 'vote') {
      $('#rpTally').textContent = `${rp.voted} of ${rp.voters} have voted`;
      if (rp.voted > rpVoted) sfx.tick();
    }
    rpVoted = rp.voted || 0;
    return;
  }
  main.dataset.view = viewKey;
  rpVoted = rp.voted || 0;
  main.style.setProperty('--cat', 'var(--accent)');

  if (s.phase === 'write') {
    main.innerHTML = `${rpMeta(rp, true)}
      <div class="q-body">
        <div class="ornament">✒</div>
        <h1>${rp.final ? 'Everyone answers the same prompt.' : 'Write your answers on your phone.'}</h1>
        <div class="kicker sc">${rp.final ? 'Then vote for any answer but your own' : rp.round === 2 ? 'Two prompts each. Points are doubled this round' : 'Two prompts each. Be funny; the room votes'}</div>
        <button class="textbtn" id="rpMove" title="Stop writing and start the voting">Everyone's done? Start the voting</button>
      </div>
      ${rpWriters(s)}`;
    $('#rpMove').onclick = () => act('reveal');
    return;
  }

  if (s.phase === 'vote' || s.phase === 'result') {
    const reveal = s.phase === 'result';
    main.innerHTML = `${rpMeta(rp, !reveal)}
      <section class="rp-stage">
      <div class="q-body small rp-q"><h1>${rpPrompt(rp.prompt)}</h1></div>
      ${rpCards(rp, reveal)}
      <div class="answered">
        ${reveal ? '<span class="hint">Next up in a moment. Space to skip ahead</span>'
          : `<span class="tally" id="rpTally">${rp.voted} of ${rp.voters} have voted</span><span class="it muted">Vote on your phone${rp.final ? ' for any answer but your own' : ''}</span>`}
      </div>
      </section>`;
    if (reveal) sfx.reveal();
    return;
  }

  // scores, between rounds
  const nextName = rp.round === 1 ? 'Round II: double points' : 'The Last Word';
  main.innerHTML = `${rpMeta(rp, false)}
    <section class="rp-scores">
      ${rpStandings(s, `Standings after ${rpRoundName(rp)}`)}
      <div class="next-row">
        <span class="hint">Space or → to continue</span>
        <button class="btn accent" id="next">${nextName}</button>
      </div>
    </section>`;
  $('#next').onclick = () => act('next');
}
