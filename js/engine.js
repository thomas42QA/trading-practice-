// Opslag (localStorage) en de quiz-motor die de meeste spellen gebruiken.
const GAMES = []; // elk spelbestand doet GAMES.push({...})

const Store = {
  kbMode() { return this.load().kb || 'auto'; },
  setKb(m) { const d = this.load(); d.kb = m; this.save(d); },
  key: 'tradingOefensite.v1',
  load() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch (e) { return {}; } },
  save(d) { try { localStorage.setItem(this.key, JSON.stringify(d)); } catch (e) {} },
  addResult(id, res) {
    const d = this.load(); d.results = d.results || {};
    const list = d.results[id] = d.results[id] || [];
    list.push(Object.assign({ t: Date.now() }, res));
    if (list.length > 300) list.splice(0, list.length - 300);
    this.save(d);
  },
  results(id) { const d = this.load(); return (d.results && d.results[id]) || []; },
  getSettings(id) { const d = this.load(); return (d.settings && d.settings[id]) || null; },
  setSettings(id, s) { const d = this.load(); d.settings = d.settings || {}; d.settings[id] = s; this.save(d); },
  clear() { localStorage.removeItem(this.key); },
};

// ---------- Schermtoetsenbord (telefoon / iPad) ----------
const Keypad = {
  active() { const m = Store.kbMode(); return m === 'on' || (m === 'auto' && (matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window)); },
  layouts: {
    num: [['7', '8', '9', '⌫'], ['4', '5', '6', '/'], ['1', '2', '3', '−'], ['0', '.', 'ENTER']],
    alpha: [['A', 'B', 'C', 'D', 'E', 'F', 'G'], ['H', 'I', 'J', 'K', 'L', 'M', 'N'], ['O', 'P', 'Q', 'R', 'S', 'T', 'U'], ['V', 'W', 'X', 'Y', 'Z', '⌫', '123'], ['ENTER']],
  },
  // Koppel een toetsenbord aan een container. getInput() geeft het invoerveld dat nu ontvangt.
  attach(host, getInput, onEnter, layout = 'num') {
    if (!Keypad.active()) return null;
    const box = document.createElement('div'); box.className = 'keypad';
    let lay = layout;
    const draw = () => {
      const rows = Keypad.layouts[lay].slice();
      if (layout === 'alpha' && lay === 'num') rows.push(['ABC']);
      box.innerHTML = rows.map(r => `<div class="kp-row">${r.map(k =>
        `<button type="button" class="kp${k === 'ENTER' ? ' kp-enter' : ''}${k === '⌫' ? ' kp-del' : ''}" data-k="${k}">${k === 'ENTER' ? 'Enter ⏎' : k}</button>`).join('')}</div>`).join('');
    };
    draw();
    box.addEventListener('pointerdown', e => {
      const b = e.target.closest('.kp'); if (!b) return; e.preventDefault();
      const k = b.dataset.k, inp = getInput(); if (!inp) return;
      if (k === 'ENTER') return onEnter(inp);
      if (k === '⌫') inp.value = inp.value.slice(0, -1);
      else if (k === '123') { lay = 'num'; draw(); }
      else if (k === 'ABC') { lay = 'alpha'; draw(); }
      else inp.value += k === '−' ? '-' : k;
      inp.dispatchEvent(new Event('input'));
    });
    host.appendChild(box);
    return box;
  },
  // Voorkom het telefoon-toetsenbord als ons toetsenbord actief is
  prep(inp) { if (Keypad.active()) { inp.setAttribute('inputmode', 'none'); inp.classList.add('kp-target'); } },
};

/*
  Quiz-motor.
  cfg = {
    totalTime: seconden voor de hele sessie (0 = geen limiet)
    count:     aantal vragen (0 = onbeperkt tot de tijd op is)
    perQ:      seconden per vraag (0 = geen limiet)
    right, wrong, skip: punten (standaard +1, -1, 0)
    gen():     geeft een vraag terug:
      { text, long?, sub?, answer, tol?, relTol?, check?(str), inputMode?, placeholder?,
        choices?: [{label, correct}], keys?: {toets: index}, answerLabel?, explain?,
        ansF?: F (breuk-antwoord, gelijkwaardige breuk of decimaal telt goed), keypad?: 'num'|'alpha',
        steps?: [html...], stepMs? (stappen worden één voor één getoond, daarna pas antwoorden),
        trick?: naam van de truc/methode, formula?: de formule erachter }
    learn:     true = leermodus: na elke vraag pauze met truc + uitwerking, klok staat stil
    choiceMode: true = numerieke vragen als meerkeuze tonen
  }
*/
function runQuiz(root, game, cfg, onDone) {
  const right = cfg.right ?? 1, wrong = cfg.wrong ?? -1, skipPts = cfg.skip ?? 0;
  const st = { score: 0, correct: 0, wrong: 0, skipped: 0, n: 0, log: [], start: Date.now(), qStart: 0, q: null, over: false, paused: 0 };

  root.innerHTML = `
    <div class="row" style="justify-content:space-between;margin-bottom:10px">
      <h2 style="margin:0">${game.icon} ${game.title}</h2>
      <div class="row"><button class="btn sec small" id="skipBtn">Overslaan</button>
      <button class="btn sec small" id="stopBtn">Stoppen</button></div>
    </div>
    <div class="hud">
      <div class="box" id="hTime"><b>–</b><span>${cfg.totalTime ? 'tijd' : 'verstreken'}</span></div>
      <div class="box"><b id="hScore">0</b><span>score</span></div>
      <div class="box"><b id="hCount">0</b><span>${cfg.count ? 'van ' + cfg.count : 'vragen'}</span></div>
      <div class="box"><b id="hAcc">–</b><span>goed</span></div>
      ${cfg.perQ ? '<div class="box" id="hQ"><b>–</b><span>deze vraag</span></div>' : ''}
    </div>
    <div class="play"><div class="question" id="qBox"></div>
    <div class="feedback" id="fb" style="visibility:hidden"></div></div>`;
  const $ = s => root.querySelector(s);
  const qBox = $('#qBox'), fb = $('#fb');

  function hud() {
    $('#hScore').textContent = st.score;
    $('#hCount').textContent = st.n;
    const tot = st.correct + st.wrong;
    $('#hAcc').textContent = tot ? Math.round(100 * st.correct / tot) + '%' : '–';
  }

  function next() {
    if (st.over) return;
    if (cfg.count && st.n >= cfg.count) return end();
    let q;
    for (let i = 0; i < 50; i++) { try { q = cfg.gen(); if (q) break; } catch (e) { console.error(e); } }
    if (cfg.choiceMode && !q.choices && !q.check && !q.ansF && !q.steps && Number.isFinite(q.answer)) {
      const lab = x => U.m(x);
      q.choices = makeChoices(lab(q.answer), U.numDistractors(q.answer).map(lab), 4);
    }
    st.q = q; st.qStart = Date.now();
    const cls = q.long ? 'qtext long' : 'qtext';
    let html = `<div class="${cls}">${q.text}</div>`;
    if (q.sub) html += `<div class="qsub">${q.sub}</div>`;
    if (q.choices) {
      html += `<div class="choices">${q.choices.map((c, i) =>
        `<button class="choice" data-i="${i}"><span class="k">${c.key || (i + 1)}</span>${c.label}</button>`).join('')}</div>`;
    } else {
      html += `<div><input class="ans" id="ans" autocomplete="off" inputmode="${q.inputMode || 'decimal'}" placeholder="${q.placeholder || 'antwoord'}"></div>
               ${Keypad.active() ? '' : '<div class="qsub"><span class="kbd">Enter</span> = bevestigen</div>'}`;
    }
    qBox.innerHTML = html;
    if (q.choices) qBox.querySelectorAll('.choice').forEach(b => b.onclick = () => answer(+b.dataset.i));
    else {
      const inp = $('#ans'); Keypad.prep(inp);
      const submit = () => { if (inp.value.trim() !== '') answer(inp.value); };
      inp.onkeydown = e => { if (e.key === 'Enter') submit(); };
      Keypad.attach(qBox, () => inp, submit, q.keypad || 'num');
      if (q.steps) {
        // Rekenketting: toon stappen één voor één, verberg invoer tot het einde
        const tx = qBox.querySelector('.qtext'), wrap = inp.parentElement, kp = qBox.querySelector('.keypad');
        wrap.style.visibility = 'hidden'; if (kp) kp.style.visibility = 'hidden';
        let i = 0; st.qStart = Infinity;
        const show = () => {
          if (st.q !== q || st.over) return;
          if (i < q.steps.length) { tx.innerHTML = `<span class="step">${q.steps[i]}</span><div class="qsub">stap ${i + 1} van ${q.steps.length}</div>`; i++; st.stepT = setTimeout(show, q.stepMs || 2000); }
          else { tx.innerHTML = '= ?'; wrap.style.visibility = 'visible'; if (kp) kp.style.visibility = 'visible'; st.qStart = Date.now(); if (!Keypad.active()) inp.focus(); }
        };
        show();
      } else if (!Keypad.active()) inp.focus();
    }
  }

  function judge(q, given) {
    if (q.choices) return !!q.choices[given].correct;
    if (q.check) return q.check(String(given));
    if (q.ansF) return U.checkFrac(given, q.ansF, q.tol ?? 0.0005);
    const v = U.parseNum(given);
    if (isNaN(v)) return false;
    const tol = q.relTol ? q.relTol * Math.abs(q.answer) : (q.tol ?? 1e-6);
    return Math.abs(v - q.answer) <= tol + 1e-9;
  }
  function correctLabel(q) {
    if (q.answerLabel != null) return q.answerLabel;
    if (q.choices) return q.choices.find(c => c.correct).label;
    if (q.ansF) return q.ansF.toString();
    return U.m(q.answer);
  }

  function answer(given, kind) {
    if (st.over || !st.q) return;
    const q = st.q; st.q = null;
    clearTimeout(st.stepT);
    const secs = Math.max(0, (Date.now() - Math.min(st.qStart, Date.now())) / 1000);
    let ok = false, yours;
    if (kind === 'skip') { st.skipped++; st.score += skipPts; yours = '(overgeslagen)'; }
    else if (kind === 'timeout') { st.wrong++; st.score += wrong; yours = '(tijd op)'; }
    else {
      ok = judge(q, given);
      yours = q.choices ? q.choices[given].label : U.esc(given);
      if (ok) { st.correct++; st.score += right; } else { st.wrong++; st.score += wrong; }
    }
    st.n++;
    st.log.push({ text: q.text, yours, correct: correctLabel(q), ok, kind: kind || '', explain: q.explain || '', trick: q.trick || '', formula: q.formula || '', secs });
    qBox.classList.remove('flash-good', 'flash-bad'); void qBox.offsetWidth;
    qBox.classList.add(ok ? 'flash-good' : 'flash-bad');
    fb.style.visibility = 'visible';
    const head = ok ? `✓ Goed (${secs.toFixed(1)} s)` :
      `✗ ${kind === 'skip' ? 'Overgeslagen' : kind === 'timeout' ? 'Tijd op' : 'Fout: ' + yours}. Juist: <b>${correctLabel(q)}</b>`;
    fb.className = 'feedback ' + (ok ? 'good' : 'bad');
    const prevQ = cfg.learn ? '' : `<span class="muted prevq"> · vorige vraag: ${String(q.text || '').replace(/<(?!\/?su[bp]>)[^>]+>/g, '').slice(0, 90)}${q.steps ? 'rekenketting' : ''}</span>`;
    fb.innerHTML = head + prevQ + trickHtml(q);
    hud();
    if (cfg.learn) return pause(q, given, kind);
    next();
  }

  // Leermodus: laat de vraag met het juiste antwoord staan, klok stil, verder met Enter of de knop.
  function pause(q, given) {
    st.pausedAt = Date.now();
    qBox.querySelectorAll('.choice').forEach((b, i) => {
      b.disabled = true;
      if (q.choices[i].correct) b.classList.add('right');
      else if (i === given) b.classList.add('wrongpick');
    });
    const inp = qBox.querySelector('#ans'); if (inp) { inp.disabled = true; }
    const kp = qBox.querySelector('.keypad'); if (kp) kp.remove();
    const tx = qBox.querySelector('.qtext'); if (q.steps && tx) tx.innerHTML = q.explain ? '= ' + correctLabel(q) : '';
    fb.insertAdjacentHTML('beforeend', `<div class="row" style="margin-top:10px"><button class="btn small" id="nextBtn">Volgende ▶</button><span class="muted">of Enter / spatie</span></div>`);
    const go = () => {
      if (!st.pausedAt || st.over) return;
      st.paused += Date.now() - st.pausedAt; st.pausedAt = 0;
      document.removeEventListener('keydown', onPauseKey);
      next();
    };
    function onPauseKey(e) {
      if (e.repeat) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
    }
    st.unpause = () => document.removeEventListener('keydown', onPauseKey);
    // pas na deze toetsaanslag luisteren, anders telt de Enter van het antwoord ook als "volgende"
    setTimeout(() => { if (st.pausedAt) document.addEventListener('keydown', onPauseKey); }, 0);
    fb.querySelector('#nextBtn').onclick = go;
    fb.scrollIntoView({ block: 'nearest' });
  }

  function tick() {
    if (st.pausedAt) return;
    const el = (Date.now() - st.start - st.paused) / 1000;
    const tb = $('#hTime');
    if (cfg.totalTime) {
      const left = Math.max(0, cfg.totalTime - el);
      tb.querySelector('b').textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
      tb.classList.toggle('low', left < 30);
      if (left <= 0) return end();
    } else tb.querySelector('b').textContent = `${Math.floor(el / 60)}:${String(Math.floor(el % 60)).padStart(2, '0')}`;
    if (cfg.perQ && st.q && st.qStart !== Infinity) {
      const ql = Math.max(0, cfg.perQ - (Date.now() - st.qStart) / 1000);
      const qb = $('#hQ'); qb.querySelector('b').textContent = Math.ceil(ql) + ' s'; qb.classList.toggle('low', ql < 10);
      if (ql <= 0) answer(null, 'timeout');
    }
  }

  function onKey(e) {
    const q = st.q; if (!q || !q.choices) return;
    let i = -1;
    if (q.keys && q.keys[e.key] != null) i = q.keys[e.key];
    else if (/^[1-9]$/.test(e.key)) i = +e.key - 1;
    if (i >= 0 && i < q.choices.length) { e.preventDefault(); answer(i); }
  }

  function end() {
    if (st.over) return; st.over = true;
    cleanup();
    const seconds = Math.round((Date.now() - st.start - st.paused - (st.pausedAt ? Date.now() - st.pausedAt : 0)) / 1000);
    onDone({ score: st.score, correct: st.correct, wrong: st.wrong, skipped: st.skipped, total: st.n, seconds }, st.log);
  }
  function cleanup() { clearInterval(timer); clearTimeout(st.stepT); document.removeEventListener('keydown', onKey); if (st.unpause) st.unpause(); }

  $('#skipBtn').onclick = () => { if (!st.pausedAt) answer(null, 'skip'); };
  $('#stopBtn').onclick = () => end();
  document.addEventListener('keydown', onKey);
  const timer = setInterval(tick, 200);
  hud(); tick(); next();
  return cleanup;
}

// Hulp om meerkeuze-opties te bouwen: correct antwoord + foute opties, geschud.
function makeChoices(correctLabel, wrongLabels, n = 4) {
  const seen = new Set([correctLabel]); const wrongs = [];
  for (const w of wrongLabels) { if (!seen.has(w)) { seen.add(w); wrongs.push(w); } if (wrongs.length >= n - 1) break; }
  return U.shuffle([{ label: correctLabel, correct: true }, ...wrongs.map(l => ({ label: l, correct: false }))]);
}

// Truc + uitwerking als HTML (feedback na een vraag)
function trickHtml(q) {
  let h = '';
  if (q.trick) h += `<div class="trick">💡 <b>Truc: ${q.trick}</b>${q.formula ? ` <span class="formula">${q.formula}</span>` : ''}</div>`;
  if (q.explain) h += `<div class="explain">${q.trick ? 'Uitwerking: ' : ''}${q.explain}</div>`;
  return h;
}
