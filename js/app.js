// De app: beginscherm, instellingen per spel, resultaten en statistieken.
// Instelling die elk quizspel krijgt: toetsmodus of leermodus.
const LEARN_SETTING = { key: 'learn', label: 'Na elke vraag', options: [['test', 'Meteen door (toetsmodus, uitleg staat onder de volgende vraag)'], ['learn', 'Pauze met truc en uitwerking (leermodus, klok staat stil)']], def: 'test' };
const settingsOf = g => g.custom ? (g.settings || []) : [...(g.settings || []), LEARN_SETTING];
const labelOf = (g, s) => (g.label ? g.label(s) : '') + (s.learn === 'learn' ? ' · leermodus' : '');

const App = {
  root: document.getElementById('app'),
  cleanup: null,

  route() {
    if (App.cleanup) { App.cleanup(); App.cleanup = null; }
    const h = location.hash.replace(/^#\/?/, '');
    const [page, id] = h.split('/');
    window.scrollTo(0, 0);
    if (page === 'game' && GAMES.find(g => g.id === id)) return App.setup(GAMES.find(g => g.id === id));
    if (page === 'stats') return App.stats();
    return App.home();
  },

  home() {
    App.root.innerHTML = `
      <h1>Oefenen voor prop trading-assessments</h1>
      <p class="muted">Kies een spel. Elke vraag wordt willekeurig gemaakt, dus je kunt onbeperkt oefenen zonder dat iets terugkomt.</p>
      <div class="grid">${GAMES.map(g => {
        const r = Store.results(g.id);
        const best = r.length ? Math.max(...r.map(x => x.score)) : null;
        return `<a class="tile" href="#/game/${g.id}">
          <div class="ico">${g.icon}</div><div class="t">${g.title}</div>
          <div class="tag">${g.tag}</div><div class="d">${g.desc}</div>
          <div class="best">${r.length ? `${r.length}× gespeeld · beste ${U.fmt(best)} · laatste ${U.fmt(r[r.length - 1].score)}` : 'Nog niet gespeeld'}</div></a>`;
      }).join('')}</div>`;
  },

  setup(g) {
    const saved = Store.getSettings(g.id) || {};
    const s = {};
    for (const o of settingsOf(g)) {
      const valid = v => o.options.some(([ov]) => String(ov) === String(v));
      if (o.multi) s[o.key] = Array.isArray(saved[o.key]) && saved[o.key].filter(valid).length ? saved[o.key].filter(valid) : o.def.slice();
      else s[o.key] = saved[o.key] !== undefined && valid(saved[o.key]) ? saved[o.key] : o.def;
    }
    App.root.innerHTML = `
      <a href="#/" class="muted">← Terug</a>
      <div class="panel" style="margin-top:10px">
        <h1>${g.icon} ${g.title}</h1>
        <p>${g.desc}</p>
        <p class="muted">${g.help || ''}</p>
        <div id="sets">${settingsOf(g).map(o => {
          const opt = ([v, l]) => `<span class="opt" data-k="${o.key}" data-v="${v}" data-multi="${o.multi ? 1 : 0}">${l}</span>`;
          const all = o.multi ? ` <span class="muted small-links"><a href="javascript:void 0" data-all="${o.key}">alles</a> · <a href="javascript:void 0" data-none="${o.key}">standaard</a></span>` : '';
          const body = o.groups
            ? o.groups.map(([gl, keys]) => `<div class="group-h">${gl}</div>${o.options.filter(([v]) => keys.includes(v)).map(opt).join('')}`).join('')
            : o.options.map(opt).join('');
          return `<div class="setting"><label class="h">${o.label}${all}</label><div class="opts">${body}</div></div>`;
        }).join('')}</div>
        <div class="row" style="margin-top:18px"><button class="btn" id="start">Start ▶</button><span class="muted">of druk op Enter</span></div>
      </div>`;
    const paint = () => App.root.querySelectorAll('.opt').forEach(el => {
      const cur = s[el.dataset.k];
      el.classList.toggle('on', Array.isArray(cur) ? cur.map(String).includes(el.dataset.v) : String(cur) === el.dataset.v);
    });
    App.root.querySelectorAll('.opt').forEach(el => el.onclick = () => {
      const k = el.dataset.k, o = settingsOf(g).find(x => x.key === k);
      const v = o.options.find(([ov]) => String(ov) === el.dataset.v)[0];
      if (o.multi) {
        const arr = s[k]; const i = arr.map(String).indexOf(String(v));
        if (i >= 0) { if (arr.length > 1) arr.splice(i, 1); } else arr.push(v);
      } else s[k] = v;
      paint();
    });
    App.root.querySelectorAll('[data-all]').forEach(el => el.onclick = () => { const o = settingsOf(g).find(x => x.key === el.dataset.all); s[o.key] = o.options.map(([v]) => v); paint(); });
    App.root.querySelectorAll('[data-none]').forEach(el => el.onclick = () => { const o = settingsOf(g).find(x => x.key === el.dataset.none); s[o.key] = o.def.slice(); paint(); });
    paint();
    const start = () => { Store.setSettings(g.id, s); App.play(g, s); };
    App.root.querySelector('#start').onclick = start;
    const onEnter = e => { if (e.key === 'Enter') { document.removeEventListener('keydown', onEnter); start(); } };
    document.addEventListener('keydown', onEnter);
    App.cleanup = () => document.removeEventListener('keydown', onEnter);
  },

  play(g, s) {
    if (App.cleanup) { App.cleanup(); App.cleanup = null; }
    s = g.apply ? g.apply(s) : s;
    const label = labelOf(g, s);
    if (g.custom) {
      App.cleanup = g.run(App.root, s, {
        save: res => Store.addResult(g.id, Object.assign({ label }, res)),
        restart: () => App.play(g, s),
      });
      return;
    }
    const cfg = g.quiz(s); cfg.learn = s.learn === 'learn';
    App.cleanup = runQuiz(App.root, g, cfg, (res, log) => {
      App.cleanup = null;
      Store.addResult(g.id, Object.assign({ label }, res));
      App.result(g, s, res, log);
    });
  },

  result(g, s, res, log) {
    const prev = Store.results(g.id).filter(r => r.label === labelOf(g, s));
    const best = Math.max(...prev.map(r => r.score));
    const avgT = log.length ? log.reduce((a, l) => a + l.secs, 0) / log.length : 0;
    const mistakes = log.filter(l => !l.ok);
    // Welke trucs gingen mis? (gegroepeerd, meest gemist eerst)
    const missed = {}; mistakes.forEach(l => { if (l.trick) { const m = missed[l.trick] = missed[l.trick] || { n: 0, f: l.formula }; m.n++; } });
    const missedList = Object.entries(missed).sort((a, b) => b[1].n - a[1].n);
    const ordered = [...mistakes, ...log.filter(l => l.ok)];
    const row = l => `<tr><td>${l.text}</td><td class="${l.ok ? 'good' : 'bad'}">${l.yours}</td><td class="good">${l.correct}</td>
      <td>${l.trick ? `<b>${l.trick}</b>${l.formula ? `<br><span class="formula">${l.formula}</span>` : ''}` : ''}</td><td class="muted">${l.explain}</td></tr>`;
    App.root.innerHTML = `
      <div class="panel" style="text-align:center">
        <h1>${g.icon} ${g.title}: klaar!</h1>
        <div class="big">${res.score}</div><div class="muted">punten ${res.score >= best && prev.length > 1 ? '· 🏆 nieuw record!' : `· record ${best}`}</div>
        <p>${res.correct} goed · ${res.wrong} fout · ${res.skipped} overgeslagen · ${res.total} vragen in ${Math.floor(res.seconds / 60)}:${String(res.seconds % 60).padStart(2, '0')}
        · gemiddeld ${avgT.toFixed(1)} s per vraag · ${res.correct + res.wrong ? Math.round(100 * res.correct / (res.correct + res.wrong)) : 0}% nauwkeurig</p>
        <div class="row" style="justify-content:center"><button class="btn" id="again">Opnieuw</button><a class="btn sec" href="#/game/${g.id}">Instellingen</a><a class="btn sec" href="#/">Menu</a></div>
      </div>
      ${missedList.length ? `<div class="panel"><h2 style="margin-top:0">Trucs om te herhalen</h2>
        <p class="muted">Schrijf deze in je foutenlogboek: welke truc had je moeten gebruiken?</p>
        <ul class="tricklist">${missedList.map(([t, m]) => `<li><b>${t}</b> <span class="muted">(${m.n}× gemist)</span>${m.f ? `<br><span class="formula">${m.f}</span>` : ''}</li>`).join('')}</ul></div>` : ''}
      ${log.length ? `<div class="panel"><h2 style="margin-top:0">Alle vragen met truc en uitwerking${mistakes.length ? ` (fouten eerst: ${mistakes.length})` : ''}</h2>
        <div class="tablewrap"><table><tr><th>Vraag</th><th>Jij</th><th>Juist</th><th>Truc / formule</th><th>Uitwerking</th></tr>
        ${ordered.map(row).join('')}</table></div></div>` : ''}`;
    App.root.querySelector('#again').onclick = () => App.play(g, s);
  },

  stats() {
    App.root.innerHTML = `<h1>Statistieken</h1><p class="muted">Bewaard in deze browser (localStorage). Per spel en per instelling.</p>` +
      GAMES.map(g => {
        const r = Store.results(g.id); if (!r.length) return '';
        const groups = {}; r.forEach(x => (groups[x.label || '–'] = groups[x.label || '–'] || []).push(x));
        return `<div class="panel"><h2 style="margin-top:0">${g.icon} ${g.title}</h2><table>
          <tr><th>Instelling</th><th>Gespeeld</th><th>Beste</th><th>Gemiddeld (laatste 10)</th><th>Verloop (laatste 20)</th></tr>
          ${Object.entries(groups).map(([lab, xs]) => {
            const sc = xs.map(x => x.score), last = sc.slice(-10), sp = sc.slice(-20);
            const mn = Math.min(...sp, 0), mx = Math.max(...sp, 1);
            return `<tr><td>${U.esc(lab)}</td><td>${xs.length}</td><td>${U.fmt(Math.max(...sc))}</td><td>${U.fmt(U.round(last.reduce((a, b) => a + b, 0) / last.length, 1))}</td>
              <td><div class="spark">${sp.map(v => `<i title="${v}" style="height:${4 + 36 * (v - mn) / (mx - mn || 1)}px"></i>`).join('')}</div></td></tr>`;
          }).join('')}</table></div>`;
      }).join('') + `<button class="btn sec small" id="reset">Alle statistieken wissen</button>`;
    if (!GAMES.some(g => Store.results(g.id).length)) App.root.querySelector('p').insertAdjacentHTML('afterend', '<p>Nog geen scores. Speel eerst een spel!</p>');
    App.root.querySelector('#reset').onclick = () => { if (confirm('Alle scores wissen?')) { Store.clear(); App.stats(); } };
  },
};

// Schermtoetsenbord-knop: auto (alleen op touch) → aan → uit
const kbt = document.getElementById('kbt');
const kbLabel = () => { kbt.textContent = '⌨️ ' + { auto: 'auto', on: 'aan', off: 'uit' }[Store.kbMode()]; };
kbt.onclick = () => { const m = Store.kbMode(); Store.setKb(m === 'auto' ? 'on' : m === 'on' ? 'off' : 'auto'); kbLabel(); };
kbLabel();

window.addEventListener('hashchange', App.route);
App.route();
