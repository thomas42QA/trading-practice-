// Market-making-rekenwerk (handboek H10 en H13): PnL, positie, orderbook, microprijs, ETF-NAV, fair value en Fermi-ankers.
const MMC = {
  gens: {
    pnl() {
      const p1 = U.ri(90, 110) / U.pick([1, 10]), q1 = U.ri(2, 20), q2 = U.ri(1, q1 + 5), p2 = U.r(p1 + U.ri(-5, 8) / (p1 > 20 ? 1 : 10)), V = U.r(p1 + U.ri(-6, 10) / (p1 > 20 ? 1 : 10));
      const pnl = U.r(q1 * (V - p1) + q2 * (p2 - V)), pos = q1 - q2, askPos = Math.random() < .25;
      if (askPos) return { text: `Je koopt ${q1} @ ${U.m(p1)} en verkoopt ${q2} @ ${U.m(p2)}. Wat is je <b>positie</b>?`, answer: pos,
        trick: 'Positie bijhouden', formula: 'positie = Σ gekocht − Σ verkocht', explain: `${q1} − ${q2} = ${U.m(pos)} (${pos > 0 ? 'long' : pos < 0 ? 'short' : 'flat'})` };
      return { text: `Je koopt ${q1} @ ${U.m(p1)} en verkoopt ${q2} @ ${U.m(p2)}. Settlement op <b>${U.m(V)}</b>. Wat is je <b>PnL</b>?`, answer: pnl,
        trick: 'PnL tegen settlement', formula: 'PnL = Σ_koop q(V − p) + Σ_verkoop q(p − V)', explain: `${q1} × (${U.m(V)} − ${U.m(p1)}) + ${q2} × (${U.m(p2)} − ${U.m(V)}) = ${U.m(U.r(q1 * (V - p1)))} + ${U.m(U.r(q2 * (p2 - V)))} = ${U.m(pnl)}` };
    },
    avgPrice() {
      const n = U.ri(2, 3), trades = Array.from({ length: n }, () => [U.ri(1, 10) * U.pick([1, 5, 10]), U.ri(95, 105)]);
      const Q = trades.reduce((s, t) => s + t[0], 0), C = trades.reduce((s, t) => s + t[0] * t[1], 0), avg = C / Q;
      return { text: `Je koopt ${trades.map(([q, p]) => `${q} @ ${p}`).join(', ')}. Wat is je <b>gemiddelde aankoopprijs</b>?`, answer: avg, tol: 0.006, answerLabel: U.fmt(U.round(avg, 3)),
        trick: 'Gewogen gemiddelde (rond een anker)', formula: 'p̄ = Σ q·p / Σ q = anker + Σ q·(p − anker) / Σ q',
        explain: `anker 100: (${trades.map(([q, p]) => `${q}·${U.p(p - 100)}`).join(' + ')}) / ${Q} = ${U.m(U.round(C / Q - 100, 3))} → ${U.fmt(U.round(avg, 3))}` };
    },
    vwap() {
      const tick = U.pick([0.1, 0.05, 0.01, 1]), p0 = tick === 1 ? U.ri(95, 105) : U.round(U.ri(950, 1050) / 10, 1);
      const lv = [0, 1, 3].map(k => U.r(p0 + k * tick * U.pick([1, 1, 2]))).sort((a, b) => a - b);
      const sz = [U.pick([20, 50, 100]), U.pick([50, 100, 150]), U.pick([100, 200, 300])];
      const Q = sz[0] + U.ri(1, sz[1] - 1) * U.pick([1, 1]);
      const fill2 = Q - sz[0], avg = (sz[0] * lv[0] + fill2 * lv[1]) / Q;
      const book = lv.map((p, i) => `${U.m(p)} × ${sz[i]}`).join(', ');
      if (Math.random() < .35) return { text: `Asks: ${book}. Een market-buy van ${Q}. Wat is daarna de <b>beste ask</b>?`, answer: lv[1], long: true,
        trick: 'Market order loopt door het boek', formula: 'vul niveau voor niveau, beste prijs eerst', explain: `${sz[0]} op ${U.m(lv[0])} + ${fill2} op ${U.m(lv[1])}; daar blijven ${sz[1] - fill2} over, dus beste ask ${U.m(lv[1])}` };
      return { text: `Asks: ${book}. Een market-buy van ${Q}. Wat is de <b>gemiddelde prijs</b>?`, answer: avg, tol: 0.0006 + tick / 100, answerLabel: U.fmt(U.round(avg, 4)), long: true,
        trick: 'Market order loopt door het boek (VWAP)', formula: 'p̄ = Σ qᵢ·pᵢ / Q', explain: `(${sz[0]} × ${U.m(lv[0])} + ${fill2} × ${U.m(lv[1])}) / ${Q} = ${U.m(lv[0])} + ${fill2} × ${U.m(U.r(lv[1] - lv[0]))} / ${Q} = ${U.fmt(U.round(avg, 4))}` };
    },
    micro() {
      const b = U.ri(990, 1010) / 10, a = U.r(b + U.pick([0.1, 0.2, 0.4])), Qb = U.pick([100, 200, 300, 400, 500]), Qa = U.pick([100, 200, 300, 400, 500]);
      const m = (b * Qa + a * Qb) / (Qa + Qb);
      return { text: `Bid ${U.m(b)} × ${Qb}, ask ${U.m(a)} × ${Qa}. Wat is de <b>microprijs</b>?`, answer: m, tol: 0.0015, answerLabel: U.fmt(U.round(m, 4)),
        trick: 'Microprijs: weeg met het volume aan de andere kant', formula: 'p_micro = (p_bid·Q_ask + p_ask·Q_bid) / (Q_bid + Q_ask)', explain: `bid + spread × Q_bid/(Q_bid + Q_ask) = ${U.m(b)} + ${U.m(U.r(a - b))} × ${Qb}/${Qa + Qb} = ${U.fmt(U.round(m, 4))}${Qb > Qa ? ' (meer bids ⇒ dichter bij de ask)' : Qb < Qa ? ' (meer asks ⇒ dichter bij de bid)' : ''}` };
    },
    spread() {
      const mid = U.pick([20, 25, 40, 50, 80, 100, 200]), sp = U.pick([0.01, 0.02, 0.04, 0.05, 0.1, 0.2]);
      const b = U.r(mid - sp / 2), a = U.r(mid + sp / 2), bp = sp / mid * 1e4;
      if (Math.random() < .5) return { text: `Quote ${U.m(b)} at ${U.m(a)}. Hoe breed is de spread in <b>basispunten</b>?`, answer: bp, tol: 0.06, answerLabel: U.fmt(U.round(bp, 2)) + ' bp',
        trick: 'Spread in bp', formula: 'spread_bp = (ask − bid) / mid × 10 000', explain: `${U.m(sp)} / ${mid} × 10 000 = ${U.fmt(U.round(bp, 2))} bp` };
      return { text: `Quote ${U.m(b)} at ${U.m(a)}. Wat is de <b>mid</b>?`, answer: mid, trick: 'Mid', formula: 'mid = (bid + ask) / 2', explain: `(${U.m(b)} + ${U.m(a)}) / 2 = ${mid}` };
    },
    edge() {
      const fv = U.ri(950, 1050) / 10, side = U.pick(['koopt', 'verkoopt']), px = U.r(fv + (side === 'koopt' ? -1 : 1) * U.pick([0.1, 0.2, 0.3, 0.5]) * U.pick([1, 1, -1])), q = U.pick([10, 50, 100, 200]);
      const e = U.r((side === 'koopt' ? fv - px : px - fv) * q);
      return { text: `Jouw fair value is ${U.m(fv)}. Je ${side} ${q} stuks op ${U.m(px)}. Hoeveel <b>edge</b> (verwachte winst) heb je in totaal?`, answer: e,
        trick: 'Edge = afstand tot je fair value', formula: side === 'koopt' ? 'edge = (FV − prijs) × q' : 'edge = (prijs − FV) × q', explain: `${side === 'koopt' ? `(${U.m(fv)} − ${U.m(px)})` : `(${U.m(px)} − ${U.m(fv)})`} × ${q} = ${U.m(e)}${e < 0 ? ' (negatieve edge: slechte trade)' : ''}` };
    },
    nav() {
      const pa = U.pick([20, 25, 40, 50]), pb = U.pick([10, 12.5, 15, 20, 25]), na = U.ri(1, 3), nb = U.ri(1, 4), cash = U.pick([0, 0, 1, 2.5]);
      const nav = U.r(na * pa + nb * pb + cash);
      const v = U.ri(0, 1);
      if (v === 0) return { text: `Eén ETF-aandeel = ${na} × A (€${U.m(pa)}) + ${nb} × B (€${U.m(pb)})${cash ? ` + €${U.m(cash)} cash` : ''}. Wat is de <b>NAV</b>?`, answer: nav,
        trick: 'ETF-NAV', formula: 'NAV = (Σ nᵢ·Pᵢ + cash) / aantal ETF-aandelen', explain: `${na} × ${U.m(pa)} + ${nb} × ${U.m(pb)}${cash ? ` + ${U.m(cash)}` : ''} = ${U.m(nav)}` };
      const cheap = Math.random() < .5, d = U.pick([0.05, 0.1, 0.15, 0.2, 0.3]);
      const bid = cheap ? U.r(nav - d - 0.1) : U.r(nav + d), ask = cheap ? U.r(nav - d) : U.r(nav + d + 0.1);
      return { text: `ETF-mandje: NAV = €${U.m(nav)}. De ETF staat <b>${U.m(bid)} at ${U.m(ask)}</b>. Hoeveel arbitragewinst per ETF-aandeel (zonder kosten)?`, answer: d,
        trick: 'ETF-arbitrage (creation/redemption)', formula: 'ask < NAV ⇒ koop ETF, verkoop mandje; bid > NAV ⇒ verkoop ETF, koop mandje', explain: cheap ? `koop de ETF op ${U.m(ask)}, verkoop het mandje voor ${U.m(nav)}: ${U.m(d)} per stuk` : `verkoop de ETF op ${U.m(bid)}, koop het mandje voor ${U.m(nav)}: ${U.m(d)} per stuk` };
    },
    diceFV() {
      const n = U.ri(2, 5), k = U.ri(0, Math.min(2, n - 1)), shown = Array.from({ length: k }, () => U.ri(1, 6));
      const fv = shown.reduce((s, x) => s + x, 0) + 3.5 * (n - k), sd = Math.sqrt(35 / 12 * (n - k)), askSd = k === 0 && Math.random() < .4;
      if (askSd) return { text: `Make a market op de som van ${n} dobbelstenen. Wat is de <b>standaardafwijking</b> (voor je spreadbreedte)?`, answer: sd, tol: 0.02, answerLabel: U.fmt(U.round(sd, 2)),
        trick: 'Onzekerheid van een som', formula: 'σ = √(n · 35/12)', explain: `√(${n} × 2.92) = √${U.round(35 / 12 * n, 2)} ≈ ${U.round(sd, 2)}` };
      return { text: `Make a market op de som van ${n} dobbelstenen.${k ? ` Er ${k > 1 ? 'zijn' : 'is'} al ${k} ${k > 1 ? 'stenen' : 'steen'} zichtbaar: <b>${shown.join(', ')}</b>.` : ''} Wat is je <b>fair value</b>?`, answer: fv,
        trick: 'Fair value: bekend deel + verwachting van de rest', formula: 'FV = Σ zichtbaar + 3.5 × (aantal onbekend)', explain: `${k ? shown.join(' + ') + ' + ' : ''}3.5 × ${n - k} = ${U.m(fv)}; σ van de rest ≈ ${U.round(sd, 2)}, dus quote bijv. ${U.m(U.round(fv - Math.max(0.5, sd / 2), 1))} at ${U.m(U.round(fv + Math.max(0.5, sd / 2), 1))}` };
    },
    quoteLogic() {
      const qs = [
        ['Je bent net <b>long</b> geworden. Hoe pas je je quote aan?', 'beide prijzen iets lager (skew omlaag)', ['beide prijzen hoger', 'alleen de spread breder', 'niets veranderen'], 'Skew op positie: long ⇒ lager quoten zodat je eerder verkoopt dan koopt.'],
        ['Je bent net <b>short</b> geworden. Hoe pas je je quote aan?', 'beide prijzen iets hoger (skew omhoog)', ['beide prijzen lager', 'alleen de spread smaller', 'niets veranderen'], 'Skew op positie: short ⇒ hoger quoten zodat je eerder terugkoopt.'],
        ['De tegenpartij koopt drie keer achter elkaar op je <b>ask</b>. Wat doe je?', 'quote omhoog schuiven en/of size verkleinen', ['quote omlaag schuiven', 'spread smaller maken', 'precies hetzelfde blijven quoten'], 'Update op flow: herhaald kopen kan informatie zijn (adverse selection).'],
        ['Er komt informatie die je <b>onzekerheid verkleint</b> (een steen wordt zichtbaar). Wat doe je met je spread?', 'smaller maken rond de nieuwe fair value', ['breder maken', 'gelijk houden maar verschuiven', 'stoppen met quoten'], 'Spread groeit met onzekerheid; minder onbekenden ⇒ smaller.'],
        ['Wat betekent "<b>9 at 11, 10 up</b>"?', 'bid 9, ask 11, 10 stuks aan beide kanten', ['bid 11, ask 9, 10 stuks', 'fair value 10, spread 2', 'koop 10 tussen 9 en 11'], 'Bid at ask, size up.'],
        ['Je verkoopt aan iemand die op jouw <b>bid</b> verkoopt. Hoe heet dat voor hem?', 'hitting the bid', ['lifting the offer', 'crossing the spread aan de ask', 'een limit order plaatsen'], 'Lift the offer = kopen op de ask; hit the bid = verkopen op de bid.'],
        ['Je verwacht dat een tegenpartij <b>meer weet</b> dan jij. Wat doe je?', 'spread breder en size kleiner', ['spread smaller', 'size groter', 'mid verschuiven naar je eigen schatting en verder niets'], 'Adverse selection: bescherm je tegen geïnformeerde flow.'],
      ];
      const [t, c, w, e] = U.pick(qs);
      return { text: t, choices: makeChoices(c, w, 4), long: true, trick: 'Make me a market: 7 stappen', formula: 'fair value → onzekerheid → quote → update op info → update op flow → skew op positie → limieten', explain: e };
    },
    fermi() {
      const [q, v, how] = U.pick([
        ['Hoeveel seconden zitten er in een dag?', 86400, '24 × 3600 = 86 400'],
        ['Hoeveel seconden zitten er in een jaar (ongeveer)?', 3.15e7, '86 400 × 365 ≈ 3.15 × 10⁷'],
        ['Hoeveel handelsdagen heeft een jaar?', 252, 'ongeveer 252 (vandaar √252 ≈ 16)'],
        ['Hoeveel uur zit er in een jaar?', 8760, '24 × 365 = 8760'],
        ['Hoeveel minuten zitten er in een week?', 10080, '60 × 24 × 7 = 10 080'],
        ['Hoeveel inwoners heeft Nederland (miljoen)?', 18, 'anker: ±18 miljoen'],
        ['Hoeveel inwoners heeft de EU (miljoen)?', 450, 'anker: ±450 miljoen'],
        ['Hoeveel handelsuren per jaar heeft een beurs met 8.5 uur per dag?', 2142, '252 × 8.5 ≈ 2142'],
      ]);
      return { text: q, answer: v, relTol: 0.1, long: true, answerLabel: U.fmt(v), trick: 'Fermi: ankergetallen + factoren', formula: 'antwoord = A × B × C …, reken met machten van 10, geef een bereik', explain: how + ' (binnen 10% telt goed)' };
    },
  },
  labels: { pnl: 'PnL en positie', avgPrice: 'Gemiddelde prijs', vwap: 'Market order door het boek', micro: 'Microprijs', spread: 'Spread, mid en bp', edge: 'Edge t.o.v. fair value', nav: 'ETF-NAV en arbitrage', diceFV: 'Fair value en σ (dobbelstenen)', quoteLogic: 'Quote-aanpassing (skew, flow, info)', fermi: 'Fermi-ankers' },
  gen(cats) { for (let i = 0; i < 30; i++) { const q = MMC.gens[U.pick(cats)](); if (q) { if (!('long' in q)) q.long = true; if (!q.choices) q.inputMode = 'text'; return q; } } },
};

GAMES.push({
  id: 'mmcalc',
  icon: '📒',
  title: 'Orderbook, PnL & ETF',
  tag: 'Optiver · IMC · Flow Traders · Jane Street',
  desc: 'Het rekenwerk achter market making (H10 en H13): PnL en positie, gemiddelde prijs, market order door het boek, microprijs, spread in bp, edge, ETF-NAV en arbitrage, fair value met dobbelstenen, quote-logica en Fermi-ankers.',
  help: 'Houd tijdens een market-making-game altijd bij: positie, gemiddelde prijs en fair value. Hier oefen je dat rekenwerk los. Decimalen met punt of komma.',
  settings: [
    { key: 'mode', label: 'Vorm', options: [['n15', '15 vragen'], ['n30', '30 vragen'], ['time300', '5 min'], ['free', 'Vrij oefenen']], def: 'n15' },
    { key: 'cats', label: 'Onderwerpen', multi: true, options: Object.entries(MMC.labels), def: Object.keys(MMC.labels) },
  ],
  label: s => s.mode,
  quiz: s => ({ totalTime: s.mode.startsWith('time') ? +s.mode.slice(4) : 0, count: s.mode.startsWith('n') ? +s.mode.slice(1) : 0, wrong: 0, gen: () => MMC.gen(s.cats) }),
});
