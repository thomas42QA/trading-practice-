// Market making: quote een bid en ask op een onbekende grootheid. Een tegenpartij (soms met meer info) handelt tegen je.
const MM = {
  dieFace: v => ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'][v] + ' ' + v,
  cardFace: v => ({ 1: 'A', 11: 'J', 12: 'Q', 13: 'K' }[v] || String(v)),
  scenarios: {
    dice3: { name: 'Som van 3 dobbelstenen', n: 3, per: 1, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 3 dobbelstenen. We handelen op de <b>som</b>. Elke ronde wordt één steen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => a.reduce((s, x) => s + x, 0) },
    dice5: { name: 'Som van 5 dobbelstenen', n: 5, per: 1, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 5 dobbelstenen. We handelen op de <b>som</b>. Elke ronde wordt één steen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => a.reduce((s, x) => s + x, 0) },
    max3: { name: 'Maximum van 3 dobbelstenen', n: 3, per: 1, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 3 dobbelstenen. We handelen op het <b>maximum</b>. Elke ronde wordt één steen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => Math.max(...a) },
    prod2: { name: 'Product van 2 dobbelstenen', n: 2, per: 1, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 2 dobbelstenen. We handelen op het <b>product</b>. Elke ronde wordt één steen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => a[0] * a[1] },
    cards4: { name: 'Som van 4 kaarten', n: 4, per: 1, unit: 'kaart', show: v => MM.cardFace(v),
      desc: 'Ik trek 4 kaarten uit een spel van 52 (A = 1, J = 11, Q = 12, K = 13). We handelen op de <b>som</b>. Elke ronde wordt één kaart omgedraaid.',
      sample(k) {
        const deck = []; for (let v = 1; v <= 13; v++) for (let s = 0; s < 4; s++) deck.push(v);
        for (const x of k) if (x != null) deck.splice(deck.indexOf(x), 1);
        return k.map(x => x ?? deck.splice(Math.floor(Math.random() * deck.length), 1)[0]);
      }, value: a => a.reduce((s, x) => s + x, 0) },
    cardsRange: { name: 'Hoogste − laagste van 4 kaarten', n: 4, per: 1, unit: 'kaart', show: v => MM.cardFace(v),
      desc: 'Ik trek 4 kaarten (A = 1 … K = 13). We handelen op <b>hoogste min laagste</b>. Elke ronde wordt één kaart omgedraaid.',
      sample(k) { return MM.scenarios.cards4.sample(k); }, value: a => Math.max(...a) - Math.min(...a) },
    coins10: { name: 'Aantal kop bij 10 munten', n: 10, per: 2, unit: 'munt', show: v => v ? 'K' : 'M',
      desc: 'Ik gooi 10 munten. We handelen op het <b>aantal keer kop</b>. Elke ronde worden 2 munten onthuld.',
      sample: k => k.map(x => x ?? (Math.random() < .5 ? 1 : 0)), value: a => a.reduce((s, x) => s + x, 0) },
    dice2: { name: 'Som van 2 dobbelstenen', n: 2, per: 1, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 2 dobbelstenen. We handelen op de <b>som</b>. Elke ronde wordt één steen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => a[0] + a[1] },
    dice10: { name: 'Som van 10 dobbelstenen', n: 10, per: 2, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 10 dobbelstenen. We handelen op de <b>som</b>. Elke ronde worden 2 stenen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => a.reduce((s, x) => s + x, 0) },
    sixes12: { name: 'Aantal zessen bij 12 stenen', n: 12, per: 3, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 12 dobbelstenen. We handelen op het <b>aantal zessen</b>. Elke ronde worden 3 stenen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => a.filter(x => x === 6).length },
    second3: { name: 'Middelste van 3 dobbelstenen', n: 3, per: 1, unit: 'steen', show: v => MM.dieFace(v),
      desc: 'Ik gooi 3 dobbelstenen. We handelen op de <b>middelste waarde</b> (mediaan). Elke ronde wordt één steen onthuld.',
      sample: k => k.map(x => x ?? U.ri(1, 6)), value: a => a.slice().sort((x, y) => x - y)[1] },
    bj3: { name: 'Som van 3 kaarten (plaatjes = 10)', n: 3, per: 1, unit: 'kaart', show: v => MM.cardFace(v),
      desc: 'Ik trek 3 kaarten. A = 1, 2–10 = waarde, J/Q/K = 10. We handelen op de <b>som</b>. Elke ronde wordt één kaart omgedraaid.',
      sample(k) { return MM.scenarios.cards4.sample(k); }, value: a => a.reduce((s, x) => s + Math.min(10, x), 0) },
    max4cards: { name: 'Hoogste van 4 kaarten', n: 4, per: 1, unit: 'kaart', show: v => MM.cardFace(v),
      desc: 'Ik trek 4 kaarten (A = 1 … K = 13). We handelen op de <b>hoogste kaart</b>. Elke ronde wordt één kaart omgedraaid.',
      sample(k) { return MM.scenarios.cards4.sample(k); }, value: a => Math.max(...a) },
    reds10: { name: 'Rode kaarten in 10 getrokken', n: 10, per: 2, unit: 'kaart', show: v => v > 26 ? '♥/♦' : '♠/♣',
      desc: 'Ik trek 10 kaarten zonder terugleggen. We handelen op het <b>aantal rode kaarten</b>. Elke ronde worden er 2 omgedraaid.',
      sample(k) { const deck = Array.from({ length: 52 }, (_, i) => i + 1); for (const x of k) if (x != null) deck.splice(deck.indexOf(x), 1);
        return k.map(x => x ?? deck.splice(Math.floor(Math.random() * deck.length), 1)[0]); }, value: a => a.filter(x => x > 26).length },
  },
  // verwachting en standaardafwijking gegeven wat bekend is (Monte Carlo)
  stats(sc, known) {
    let s = 0, s2 = 0, lo = Infinity, hi = -Infinity; const N = 20000;
    for (let i = 0; i < N; i++) { const v = sc.value(sc.sample(known)); s += v; s2 += v * v; lo = Math.min(lo, v); hi = Math.max(hi, v); }
    const m = s / N; return { ev: m, sd: Math.sqrt(Math.max(0, s2 / N - m * m)), lo, hi };
  },
  run(root, settings, ctx) {
    const key = settings.scen === 'random' ? U.pick(Object.keys(MM.scenarios)) : settings.scen;
    const sc = MM.scenarios[key];
    const truth = sc.sample(new Array(sc.n).fill(null));
    const finalValue = sc.value(truth);
    const R = Math.ceil(sc.n / sc.per);
    const QPR = settings.qpr || 1; // quotes per onthulling
    const level = settings.cp;
    const st = { round: 0, sub: 0, pos: 0, cash: 0, log: [], trades: [], over: false, cpType: null };
    const knownArr = c => truth.map((x, i) => i < c ? x : null);
    const revealedCount = () => Math.min(sc.n, st.round * sc.per);

    root.innerHTML = `
      <div class="row" style="justify-content:space-between"><h2 style="margin:0">📊 Market making: ${sc.name}</h2>
        <button class="btn sec small" id="stop">Stoppen</button></div>
      <p class="muted">${sc.desc} Tegenpartij: <b>${{ noise: 'ongeïnformeerd (ruis)', info: 'weet de volgende ' + sc.unit + (sc.per > 1 ? 'en' : ''), insider: 'kent de uitkomst al', mix: 'soms geïnformeerd, soms ruis (je weet niet welke)' }[level]}</b>. ${QPR > 1 ? `Je quote ${QPR}× per onthulling; de tegenpartij kan steeds opnieuw handelen.` : ''} Je quote is goed voor max ${settings.size} lots per kant; positielimiet ±${settings.limit}.</p>
      <div class="chips" id="chips"></div>
      <div class="hud">
        <div class="box"><b id="hR"></b><span>ronde</span></div>
        <div class="box"><b id="hPos">0</b><span>positie</span></div>
        <div class="box"><b id="hCash">0</b><span>cash</span></div>
        <div class="box"><b id="hW"></b><span>max breedte</span></div>
        <div class="box" ${settings.help ? '' : 'style="display:none"'}><b id="hFV"></b><span>fair value</span></div>
      </div>
      <div class="panel" id="quotePanel">
        <div class="row" style="justify-content:center">
          <label>Bid <input class="num" id="bid" inputmode="decimal"></label>
          <span class="muted">at</span>
          <label>Ask <input class="num" id="ask" inputmode="decimal"></label>
          <button class="btn" id="go">Quote</button>
        </div>
        <div id="msg" class="qsub" style="text-align:center;margin-top:12px;min-height:3em"></div>
      </div>
      <div class="panel"><h2 style="margin-top:0">Verloop</h2>
        <table><thead><tr><th>Ronde</th><th>Bekend</th><th>Jouw quote</th><th>Fair value (jouw info)</th><th>Tegenpartij</th><th>Positie</th></tr></thead><tbody id="log"></tbody></table>
      </div>`;
    const $ = s => root.querySelector(s);
    let cur;

    function draw(newIdx = -1) {
      const c = revealedCount();
      $('#chips').innerHTML = truth.map((x, i) => i < c ? `<div class="chip ${i >= newIdx && newIdx >= 0 ? 'new' : ''}">${sc.show(x)}</div>` : `<div class="chip hidden">?</div>`).join('');
      cur = MM.stats(sc, knownArr(c));
      cur.maxW = Math.max(settings.minW || 1, Math.round(cur.sd * (settings.wf || 1.6) * 2) / 2);
      $('#hR').textContent = `${st.round + 1}/${R}` + (QPR > 1 ? ` · ${st.sub + 1}/${QPR}` : '');
      $('#hPos').textContent = (st.pos > 0 ? '+' : '') + st.pos;
      $('#hCash').textContent = U.fmt(U.round(st.cash, 2));
      $('#hW').textContent = U.fmt(cur.maxW);
      $("#hFV").textContent = U.fmt(U.round(cur.ev, 1));
      const bf = $('#bid'); if (bf) bf.focus();
    }

    function quote() {
      if (st.over) return;
      const bid = U.parseNum($('#bid').value), ask = U.parseNum($('#ask').value), msg = $('#msg');
      if (isNaN(bid) || isNaN(ask)) { msg.innerHTML = '<span class="warn">Vul een bid en een ask in.</span>'; return; }
      if (bid >= ask) { msg.innerHTML = '<span class="warn">Je bid moet lager zijn dan je ask.</span>'; return; }
      if (ask - bid > cur.maxW + 1e-9) { msg.innerHTML = `<span class="warn">“Te breed! Maak hem maximaal ${U.fmt(cur.maxW)} breed.”</span>`; return; }

      // wat weet de tegenpartij?
      const c = revealedCount();
      let cpEV = null;
      if (st.sub === 0) st.cpType = level === 'mix' ? U.pick(['noise', 'info', 'insider']) : level;
      const lv = st.cpType;
      if (lv === 'info') cpEV = MM.stats(sc, knownArr(Math.min(sc.n, c + sc.per))).ev;
      if (lv === 'insider') cpEV = finalValue;
      let side = 0, qty = 0, why = '';
      const unit = Math.max(0.25, cur.sd * 0.25);
      if (cpEV != null && cpEV > ask + 1e-9) { side = 1; qty = Math.min(settings.size, Math.ceil((cpEV - ask) / unit)); why = 'informed'; }
      else if (cpEV != null && cpEV < bid - 1e-9) { side = -1; qty = Math.min(settings.size, Math.ceil((bid - cpEV) / unit)); why = 'informed'; }
      else if (Math.random() < (lv === 'noise' ? 0.75 : 0.3)) { side = Math.random() < .5 ? 1 : -1; qty = U.ri(1, Math.min(3, settings.size)); why = 'noise'; }
      // positielimiet
      if (side === 1) qty = Math.min(qty, settings.limit + st.pos);   // jij verkoopt
      if (side === -1) qty = Math.min(qty, settings.limit - st.pos);  // jij koopt
      let action;
      if (side === 0 || qty <= 0) action = 'Ik pas.';
      else if (side === 1) { st.pos -= qty; st.cash += qty * ask; st.trades.push({ round: st.round + 1, qty: -qty, price: ask }); action = `Ik <b>koop ${qty}</b> op ${U.fmt(ask)}.`; }
      else { st.pos += qty; st.cash -= qty * bid; st.trades.push({ round: st.round + 1, qty, price: bid }); action = `Ik <b>verkoop ${qty}</b> op ${U.fmt(bid)}.`; }
      st.log.push({ round: st.round + 1 + (QPR > 1 ? '.' + (st.sub + 1) : ''), known: truth.slice(0, c).map(sc.show).join(' ') || '–', bid, ask, fv: cur.ev, sd: cur.sd, action, pos: st.pos, why });
      $('#log').insertAdjacentHTML('beforeend', `<tr><td>${st.log.at(-1).round}</td><td>${st.log.at(-1).known}</td><td>${U.fmt(bid)} – ${U.fmt(ask)}</td>
        <td class="${cur.ev >= bid && cur.ev <= ask ? 'good' : 'bad'}">${U.round(cur.ev, 1)}</td><td>${action}</td><td>${st.pos}</td></tr>`);

      if (++st.sub < QPR) { $('#msg').innerHTML = `“${action}” <br>Nog geen nieuwe info. Quote opnieuw (${st.sub + 1}/${QPR}).`; $('#bid').value = ''; $('#ask').value = ''; draw(-1); return; }
      st.sub = 0;
      st.round++;
      if (st.round >= R) { $('#msg').innerHTML = `“${action}”`; return settle(); }
      const before = revealedCount() - sc.per;
      const newOnes = truth.slice(before, revealedCount()).map(sc.show).join(', ');
      $('#msg').innerHTML = `“${action}” <br>Onthuld: <b>${newOnes}</b>. Geef een nieuwe quote.`;
      $('#bid').value = ''; $('#ask').value = '';
      draw(before);
    }

    function settle() {
      st.over = true;
      const pnl = U.round(st.cash + st.pos * finalValue, 2);
      const inside = st.log.filter(l => l.fv >= l.bid && l.fv <= l.ask).length;
      const avgOff = st.log.reduce((s, l) => s + Math.abs((l.bid + l.ask) / 2 - l.fv), 0) / st.log.length;
      const avgW = st.log.reduce((s, l) => s + (l.ask - l.bid), 0) / st.log.length;
      $('#quotePanel').innerHTML = `
        <div style="text-align:center">
          <div class="muted">Uitkomst: ${truth.map(sc.show).join(' · ')} → waarde <b>${finalValue}</b></div>
          <div class="big ${pnl >= 0 ? 'good' : 'bad'}">${pnl >= 0 ? '+' : ''}${pnl}</div><div class="muted">jouw P&amp;L</div>
        </div>
        <table style="margin-top:14px"><tr><th>Trade</th><th>Ronde</th><th>Prijs</th><th>P&amp;L bij ${finalValue}</th></tr>
          ${st.trades.map(t => `<tr><td>${t.qty > 0 ? 'Gekocht' : 'Verkocht'} ${Math.abs(t.qty)}</td><td>${t.round}</td><td>${U.fmt(t.price)}</td>
            <td class="${(finalValue - t.price) * t.qty >= 0 ? 'good' : 'bad'}">${U.fmt(U.round((finalValue - t.price) * t.qty, 2))}</td></tr>`).join('') || '<tr><td colspan="4" class="muted">Geen trades.</td></tr>'}
        </table>
        <ul>
          <li>Fair value lag binnen je quote in <b>${inside} van de ${st.log.length}</b> rondes.</li>
          <li>Je mid zat gemiddeld <b>${U.round(avgOff, 2)}</b> van de fair value; gemiddelde breedte <b>${U.round(avgW, 2)}</b>.</li>
          ${level === 'mix' ? '<li>De tegenpartij was per ronde willekeurig ruis, geïnformeerd of insider. Herkennen wie je tegenover je hebt is precies wat traders testen.</li>' : ''}
          ${level !== 'noise' ? '<li>Let op adverse selection: als een geïnformeerde tegenpartij koopt, was je ask waarschijnlijk te laag. Pas je mid aan en skew bij een positie.</li>' : '<li>Tegen ruis verdien je de spread: een smalle quote rond de fair value is hier het beste.</li>'}
        </ul>
        <div class="row" style="justify-content:center"><button class="btn" id="again">Nog een spel</button><a class="btn sec" href="#/">Menu</a></div>`;
      $('#again').onclick = ctx.restart;
      draw(-1);
      $('#hR').textContent = 'klaar';
      $('#chips').innerHTML = truth.map(x => `<div class="chip">${sc.show(x)}</div>`).join('');
      ctx.save({ score: pnl, label: `${sc.name} · ${level}`, extra: { inside, rounds: st.log.length } });
    }

    let lastInp = $('#bid');
    ['#bid', '#ask'].forEach(id => { const el = $(id); Keypad.prep(el); el.addEventListener('focus', () => { lastInp = el; mark(); }); el.addEventListener('click', () => { lastInp = el; mark(); }); });
    const mark = () => ['#bid', '#ask'].forEach(id => { const el = $(id); if (el) el.style.borderColor = el === lastInp && Keypad.active() ? 'var(--accent)' : ''; });
    Keypad.attach($('#quotePanel'), () => document.body.contains(lastInp) ? lastInp : null, inp => { if (inp.id === 'bid') { lastInp = $('#ask'); mark(); } else { quote(); lastInp = $('#bid'); mark(); } });
    mark();
    $('#go').onclick = quote;
    $('#ask').onkeydown = e => { if (e.key === 'Enter') quote(); };
    $('#bid').onkeydown = e => { if (e.key === 'Enter') $('#ask').focus(); };
    $('#stop').onclick = () => { if (!st.over) settle(); };
    draw();
    return () => {};
  },
};

GAMES.push({
  id: 'marketmaking',
  icon: '📊',
  title: 'Market making',
  tag: 'Optiver · IMC · Jane Street · SIG · Flow',
  desc: '14 markten (dobbelstenen, kaarten, munten). Quote bid/ask, de tegenpartij handelt (soms met voorkennis), meerdere quotes per ronde, spread-eis. Eindig met een P&L.',
  help: 'Bepaal je fair value, quote eromheen binnen de maximale breedte. Na elke quote handelt de tegenpartij en wordt er info onthuld. Denk aan: spread, skew bij een positie, en adverse selection. Score = P&L aan het eind.',
  custom: true,
  settings: [
    { key: 'scen', label: 'Spel', options: [['random', 'Willekeurig'], ...Object.entries(MM.scenarios).map(([k, v]) => [k, v.name])], def: 'random' },
    { key: 'cp', label: 'Tegenpartij', options: [['noise', 'Ruis (geen info)'], ['info', 'Weet iets meer'], ['insider', 'Kent de uitkomst'], ['mix', 'Wisselend (onbekend)']], def: 'info' },
    { key: 'qpr', label: 'Quotes per onthulling', options: [[1, '1'], [2, '2'], [3, '3 (adverse selection oefenen)']], def: 1 },
    { key: 'wf', label: 'Spread-eis', options: [[2.2, 'Ruim'], [1.6, 'Normaal'], [1.0, 'Streng (smal quoten)']], def: 1.6 },
    { key: 'size', label: 'Max lots per trade', options: [[3, '3'], [5, '5'], [10, '10']], def: 5 },
    { key: 'limit', label: 'Positielimiet', options: [[10, '±10'], [20, '±20'], [50, '±50']], def: 20 },
    { key: 'help', label: 'Fair value tonen tijdens spel', options: [[0, 'Nee'], [1, 'Ja (leermodus)']], def: 0 },
  ],
  label: s => `${s.scen} · ${s.cp} · q${s.qpr}`,
  run: (root, s, ctx) => MM.run(root, { scen: s.scen, cp: s.cp, size: +s.size, limit: +s.limit, help: +s.help === 1, qpr: +s.qpr || 1, wf: +s.wf || 1.6 }, ctx),
});
