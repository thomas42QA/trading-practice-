// Opties: snelle vuistregels en payoffs (Optiver, IMC, All Options, Da Vinci, Akuna).
const Opt = {
  gens: {
    atm() {
      const S = U.pick([20, 40, 50, 80, 100, 200, 250]), sig = U.pick([10, 15, 20, 25, 30, 40, 50]);
      const [T, Tl] = U.pick([[1, '1 jaar'], [0.25, '3 maanden'], [4, '4 jaar'], [1 / 9, '1/9 jaar (±6 weken)'], [1 / 16, '1/16 jaar (±3 weken)']]);
      const str = Math.random() < .3;
      const v = (str ? 0.8 : 0.4) * sig / 100 * S * Math.sqrt(T);
      return { text: `Schat de prijs van een ATM <b>${str ? 'straddle' : U.pick(['call', 'put'])}</b>: S = ${S}, σ = ${sig}%, T = ${Tl}, r = 0.`, answer: v, relTol: 0.06,
        answerLabel: U.fmt(U.round(v, 2)), explain: `${str ? '0.8' : '0.4'} × σ × S × √T = ${str ? '0.8' : '0.4'} × ${sig / 100} × ${S} × ${U.round(Math.sqrt(T), 3)} ≈ ${U.round(v, 2)}` };
    },
    parity() {
      const S = U.ri(40, 120), K = U.ri(Math.round(S * .85), Math.round(S * 1.15));
      const intr = Math.max(0, S - K); const C = U.round(intr + U.ri(10, 80) / 10, 1); const P = U.round(C - (S - K), 2);
      if (P <= 0) return null;
      const askPut = Math.random() < .6;
      return askPut
        ? { text: `Put-call parity (r = 0): S = ${S}, K = ${K}, call = ${U.fmt(C)}. Wat kost de <b>put</b>?`, answer: P, explain: `C − P = S − K ⇒ P = ${U.fmt(C)} − (${S} − ${K}) = ${U.fmt(P)}` }
        : { text: `Put-call parity (r = 0): S = ${S}, K = ${K}, put = ${U.fmt(P)}. Wat kost de <b>call</b>?`, answer: C, explain: `C = P + S − K = ${U.fmt(P)} + ${S} − ${K} = ${U.fmt(C)}` };
    },
    breakeven() {
      const K = U.ri(8, 30) * 5, c = U.ri(10, 90) / 10, p = U.ri(10, 90) / 10, v = U.ri(0, 3);
      if (v === 0) return { text: `Je koopt een call met strike ${K} voor ${U.fmt(c)}. <b>Breakeven</b> op expiratie?`, answer: K + c, explain: `K + premie = ${U.fmt(K + c)}` };
      if (v === 1) return { text: `Je koopt een put met strike ${K} voor ${U.fmt(p)}. <b>Breakeven</b> op expiratie?`, answer: K - p, explain: `K − premie = ${U.fmt(U.r(K - p))}` };
      if (v === 2) return { text: `Je koopt een straddle op strike ${K}: call ${U.fmt(c)}, put ${U.fmt(p)}. <b>Bovenste</b> breakeven?`, answer: U.r(K + c + p), explain: `K + (C + P) = ${U.fmt(U.r(K + c + p))}` };
      return { text: `Je koopt een straddle op strike ${K}: call ${U.fmt(c)}, put ${U.fmt(p)}. <b>Onderste</b> breakeven?`, answer: U.r(K - c - p), explain: `K − (C + P) = ${U.fmt(U.r(K - c - p))}` };
    },
    spread() {
      const K1 = U.ri(8, 20) * 5, K2 = K1 + U.pick([5, 10]), c1 = U.ri(30, 90) / 10, c2 = U.round(c1 - U.ri(10, (K2 - K1) * 10 - 5) / 10, 1);
      if (c2 <= 0) return null;
      const net = U.r(c1 - c2), v = U.ri(0, 2);
      const t = `Bull call spread: koop call ${K1} voor ${U.fmt(c1)}, verkoop call ${K2} voor ${U.fmt(c2)}.`;
      if (v === 0) return { text: `${t} <b>Maximale winst</b>?`, answer: U.r(K2 - K1 - net), explain: `(K2 − K1) − netto premie = ${K2 - K1} − ${U.fmt(net)} = ${U.fmt(U.r(K2 - K1 - net))}` };
      if (v === 1) return { text: `${t} <b>Maximaal verlies</b>?`, answer: net, explain: `Netto betaalde premie = ${U.fmt(net)}` };
      return { text: `${t} <b>Breakeven</b>?`, answer: U.r(K1 + net), explain: `K1 + netto premie = ${U.fmt(U.r(K1 + net))}` };
    },
    payoff() {
      const K = U.ri(8, 24) * 5, ST = K + U.ri(-15, 15), nc = U.ri(-3, 3), np = U.ri(-3, 3), ns = U.ri(-2, 2);
      if (!nc && !np) return null;
      const part = (n, w) => n ? `${n > 0 ? 'long' : 'short'} ${Math.abs(n)} ${w}` : null;
      const val = nc * Math.max(0, ST - K) + np * Math.max(0, K - ST) + ns * (ST - K);
      const pos = [part(nc, `call${Math.abs(nc) > 1 ? 's' : ''} (K = ${K})`), part(np, `put${Math.abs(np) > 1 ? 's' : ''} (K = ${K})`), part(ns, `aandeel${Math.abs(ns) > 1 ? 'en' : ''} (instap op ${K})`)].filter(Boolean).join(', ');
      return { text: `Positie: ${pos}. Wat is de <b>waarde/P&amp;L op expiratie</b> als S = ${ST}? (premies negeren)`, answer: val,
        explain: `calls: ${U.m(nc)} × ${Math.max(0, ST - K)}, puts: ${U.m(np)} × ${Math.max(0, K - ST)}, aandelen: ${U.m(ns)} × ${U.p(ST - K)} → ${U.m(val)}` };
    },
    dailyMove() {
      const S = U.pick([50, 64, 80, 100, 160, 200, 400]), sig = U.pick([16, 20, 24, 32, 40, 48]);
      const v = S * sig / 100 / 16;
      return { text: `Aandeel S = ${S}, implied vol ${sig}% per jaar. Hoe groot is de verwachte <b>dagelijkse beweging</b> (1σ, vuistregel)?`, answer: v, relTol: 0.05,
        answerLabel: U.fmt(U.round(v, 2)), explain: `σ/16 per dag (√256 ≈ 16): ${S} × ${sig}% / 16 = ${U.round(v, 2)}` };
    },
    delta() {
      const n = U.ri(1, 20) * 5, d = U.pick([0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 0.8]), m = U.ri(-10, 10) * 10, isPut = Math.random() < .4;
      const dd = isPut ? -(1 - d) : d; const tot = U.r(n * 100 * dd + m);
      return { text: `Je bent long ${n} ${isPut ? 'puts' : 'calls'} (delta ${isPut ? U.m(dd) : d} per optie, 100 aandelen per contract) en ${m >= 0 ? 'long' : 'short'} ${Math.abs(m)} aandelen. Totale <b>delta</b> in aandelen?`,
        answer: tot, explain: `${n} × 100 × ${U.m(dd)} ${m >= 0 ? '+' : '−'} ${Math.abs(m)} = ${U.m(tot)}` };
    },
    vega() {
      const S = U.pick([25, 50, 100, 200]), [T, Tl] = U.pick([[1, '1 jaar'], [0.25, '3 maanden'], [4, '4 jaar']]), n = U.pick([10, 20, 50, 100]);
      const v = 0.004 * S * Math.sqrt(T);
      return { text: `ATM optie, S = ${S}, T = ${Tl}. Vuistregel: hoeveel is de <b>vega per volpunt</b> van één optie?`, answer: v, relTol: 0.05,
        answerLabel: U.fmt(U.round(v, 3)), explain: `Vega ≈ 0.004 × S × √T = 0.004 × ${S} × ${Math.sqrt(T)} = ${U.round(v, 3)}` };
    },
    putcall() {
      const K = U.ri(8, 24) * 5, ST = K + U.ri(-20, 20), prem = U.ri(10, 80) / 10, isCall = Math.random() < .5, long = Math.random() < .6;
      const pay = isCall ? Math.max(0, ST - K) : Math.max(0, K - ST); const pnl = U.r((long ? 1 : -1) * (pay - prem));
      return { text: `Je bent <b>${long ? 'long' : 'short'}</b> een ${isCall ? 'call' : 'put'}, K = ${K}, premie ${U.fmt(prem)}. Expiratie op S = ${ST}. Wat is je <b>P&amp;L</b> (incl. premie)?`, answer: pnl,
        explain: `payoff ${pay} ${long ? '−' : '→ −(' } ${U.fmt(prem)}${long ? '' : ')'} = ${U.m(pnl)}` };
    },
    butterfly() {
      const K = U.ri(8, 20) * 5, w = U.pick([5, 10]), cost = U.ri(5, w * 10 - 10) / 10, v = U.ri(0, 2);
      const t = `Long call butterfly ${K - w}/${K}/${K + w} (1 × −2 × 1), netto kosten ${U.fmt(cost)}.`;
      if (v === 0) return { text: `${t} <b>Maximale winst</b>?`, answer: U.r(w - cost), explain: `Max bij S = ${K}: ${w} − ${U.fmt(cost)} = ${U.fmt(U.r(w - cost))}` };
      if (v === 1) return { text: `${t} <b>Onderste breakeven</b>?`, answer: U.r(K - w + cost), explain: `${K - w} + ${U.fmt(cost)} = ${U.fmt(U.r(K - w + cost))}` };
      const ST = K + U.ri(-w, w); const pay = Math.max(0, w - Math.abs(ST - K));
      return { text: `${t} <b>P&amp;L</b> op expiratie bij S = ${ST}?`, answer: U.r(pay - cost), explain: `payoff max(0, ${w} − |${ST} − ${K}|) = ${pay}, − ${U.fmt(cost)} = ${U.m(U.r(pay - cost))}` };
    },
    synthetic() {
      const v = U.ri(0, 3);
      const qa = [
        ['Long call + short put (zelfde K en T) is synthetisch gelijk aan…', 'long aandeel (forward)', ['short aandeel', 'long straddle', 'long put']],
        ['Long aandeel + long put is synthetisch gelijk aan…', 'long call', ['short call', 'long straddle', 'short put']],
        ['Long aandeel + short call (covered call) is synthetisch gelijk aan…', 'short put', ['long put', 'long call', 'short straddle']],
        ['Short aandeel + long call is synthetisch gelijk aan…', 'long put', ['short put', 'long call', 'short call']],
      ][v];
      return { text: qa[0], choices: makeChoices(qa[1], qa[2], 4), explain: 'Put-call parity: C − P = S − K (r = 0)', long: true };
    },
    timeValue() {
      const S = U.ri(40, 120), K = U.ri(Math.round(S * .8), Math.round(S * 1.2)), isCall = Math.random() < .5;
      const intr = isCall ? Math.max(0, S - K) : Math.max(0, K - S), price = U.round(intr + U.ri(5, 60) / 10, 1);
      return { text: `${isCall ? 'Call' : 'Put'} met K = ${K}, S = ${S}, prijs ${U.fmt(price)}. Hoeveel is de <b>tijdswaarde</b>?`, answer: U.r(price - intr), explain: `intrinsieke waarde ${intr}, tijdswaarde ${U.fmt(price)} − ${intr} = ${U.fmt(U.r(price - intr))}` };
    },
    sqrtT() {
      const p = U.ri(10, 80) / 10, [f, l] = U.pick([[4, '4× zo lang'], [1 / 4, '4× zo kort'], [9, '9× zo lang'], [1 / 9, '9× zo kort'], [2, '2× zo lang']]);
      const v = p * Math.sqrt(f);
      return { text: `Een ATM optie kost ${U.fmt(p)}. Wat kost (ongeveer) dezelfde ATM optie met een looptijd die <b>${l}</b> is?`, answer: v, relTol: 0.03, answerLabel: U.fmt(U.round(v, 2)), explain: `ATM-prijs schaalt met √T: ${U.fmt(p)} × √${f < 1 ? '(1/' + Math.round(1 / f) + ')' : f} = ${U.fmt(p)} × ${U.fmt(U.round(Math.sqrt(f), 3))} = ${U.fmt(U.round(v, 2))}` };
    },
    vegaPnl() {
      const vg = U.ri(5, 40) / 100, n = U.pick([10, 20, 50, 100]), dv = U.pick([-3, -2, -1, 1, 2, 4, 5]), mult = 100;
      const pnl = U.r(vg * n * mult * dv);
      return { text: `Je bent long ${n} opties, vega ${U.fmt(vg)} per volpunt, multiplier 100. Implied vol ${dv > 0 ? 'stijgt' : 'daalt'} ${Math.abs(dv)} punten. <b>P&amp;L</b>?`, answer: pnl, explain: `${U.fmt(vg)} × ${n} × 100 × ${U.m(dv)} = ${U.m(pnl)}` };
    },
    gammaPnl() {
      const g = U.pick([0.02, 0.05, 0.1, 0.04]), n = U.pick([10, 20, 50]), dS = U.pick([1, 2, 3, 4, 5]);
      const pnl = U.r(0.5 * g * dS * dS * n * 100);
      return { text: `Je bent delta-neutraal long ${n} opties met gamma ${g} (per optie, multiplier 100). De koers springt ${dS} omhoog. <b>Gamma-P&amp;L</b> (½ΓΔS²)?`, answer: pnl, explain: `½ × ${g} × ${dS}² × ${n} × 100 = ${U.fmt(pnl)}` };
    },
    hedge() {
      const n = U.ri(1, 40), d = U.pick([0.2, 0.25, 0.35, 0.5, 0.6, 0.65, 0.8]), isPut = Math.random() < .4, short = Math.random() < .4;
      const delta = (short ? -1 : 1) * n * 100 * (isPut ? d - 1 : d); const hedge = U.r(-delta);
      return { text: `Je bent ${short ? 'short' : 'long'} ${n} ${isPut ? 'puts' : 'calls'} (delta ${isPut ? U.m(U.r(d - 1)) : d}, 100 aandelen per contract). Hoeveel aandelen moet je <b>kopen</b> om delta-neutraal te zijn? (verkopen = negatief)`,
        answer: hedge, explain: `positie-delta ${U.m(U.r(delta))} → hedge ${U.m(hedge)}` };
    },
    box() {
      const K1 = U.ri(8, 20) * 5, K2 = K1 + U.pick([5, 10, 20]);
      return { text: `Box spread: bull call spread ${K1}/${K2} + bear put spread ${K2}/${K1}. Wat is de payoff op expiratie (r = 0)?`, answer: K2 - K1, explain: `Een box betaalt altijd K2 − K1 = ${K2} − ${K1} = ${K2 - K1}, ongeacht S` };
    },
    strangle() {
      const K1 = U.ri(8, 20) * 5, K2 = K1 + U.pick([5, 10]), p = U.ri(5, 40) / 10, c = U.ri(5, 40) / 10, prem = U.r(p + c), up = Math.random() < .5;
      return { text: `Long strangle: koop put ${K1} voor ${U.fmt(p)} en call ${K2} voor ${U.fmt(c)}. <b>${up ? 'Bovenste' : 'Onderste'} breakeven</b>?`, answer: up ? U.r(K2 + prem) : U.r(K1 - prem),
        trick: 'Breakevens strangle', formula: 'K₁ − premie en K₂ + premie', explain: `premie ${U.fmt(prem)}: ${up ? `${K2} + ${U.fmt(prem)} = ${U.fmt(U.r(K2 + prem))}` : `${K1} − ${U.fmt(prem)} = ${U.fmt(U.r(K1 - prem))}`}` };
    },
    bearPut() {
      const K1 = U.ri(8, 20) * 5, K2 = K1 + U.pick([5, 10]), p2 = U.ri(30, 90) / 10, p1 = U.round(p2 - U.ri(10, (K2 - K1) * 10 - 5) / 10, 1);
      if (p1 <= 0) return null;
      const d = U.r(p2 - p1), v = U.ri(0, 2), t = `Bear put spread: koop put ${K2} voor ${U.fmt(p2)}, verkoop put ${K1} voor ${U.fmt(p1)}.`;
      if (v === 0) return { text: `${t} <b>Breakeven</b>?`, answer: U.r(K2 - d), trick: 'Bear put spread', formula: 'breakeven = K₂ − debet', explain: `${K2} − ${U.fmt(d)} = ${U.fmt(U.r(K2 - d))}` };
      if (v === 1) return { text: `${t} <b>Maximale winst</b>?`, answer: U.r(K2 - K1 - d), trick: 'Bear put spread', formula: 'max winst = K₂ − K₁ − debet', explain: `${K2 - K1} − ${U.fmt(d)} = ${U.fmt(U.r(K2 - K1 - d))}` };
      return { text: `${t} <b>Maximaal verlies</b>?`, answer: d, trick: 'Bear put spread', formula: 'max verlies = debet', explain: `${U.fmt(p2)} − ${U.fmt(p1)} = ${U.fmt(d)}` };
    },
    covered() {
      const S = U.ri(40, 120), K = Math.ceil(S / 5) * 5 + U.pick([0, 5, 10]), c = U.ri(10, 60) / 10, v = U.ri(0, 1);
      if (v === 0) return { text: `Covered call: je koopt het aandeel op ${S} en verkoopt de ${K}-call voor ${U.fmt(c)}. <b>Breakeven</b>?`, answer: U.r(S - c), trick: 'Covered call', formula: 'breakeven = S₀ − c', explain: `${S} − ${U.fmt(c)} = ${U.fmt(U.r(S - c))}` };
      return { text: `Covered call: je koopt het aandeel op ${S} en verkoopt de ${K}-call voor ${U.fmt(c)}. <b>Maximale winst</b>?`, answer: U.r(K - S + c), trick: 'Covered call', formula: 'max winst = K − S₀ + c', explain: `${K} − ${S} + ${U.fmt(c)} = ${U.fmt(U.r(K - S + c))}` };
    },
    parityArb() {
      const S = U.ri(8, 24) * 5, K = S + U.pick([-5, 0, 0, 5]), fair = S - K, dev = U.pick([-2, -1.5, -1, -0.5, 0.5, 1, 1.5, 2]);
      const P = U.ri(20, 60) / 10, C = U.r(P + fair + dev);
      if (C <= 0) return null;
      const sellCall = dev > 0;
      return { text: `r = 0: S = ${S}, K = ${K}, call = ${U.fmt(C)}, put = ${U.fmt(P)}. Hoeveel <b>risicoloze winst</b> per aandeel kun je maken met een conversie/reversal?`, answer: Math.abs(dev),
        trick: 'Put-call parity-arbitrage', formula: 'C − P = S − K (r = 0)', explain: `C − P = ${U.fmt(U.r(C - P))}, maar S − K = ${fair}. ${sellCall ? 'Verkoop call, koop put, koop aandeel (conversie)' : 'Koop call, verkoop put, short aandeel (reversal)'}: winst ${U.fmt(Math.abs(dev))}` };
    },
    deltaRules() {
      const v = U.ri(0, 2);
      if (v === 0) { const d = U.pick([0.2, 0.3, 0.45, 0.6, 0.7, 0.85]); return { text: `Een call heeft delta ${d}. Wat is de delta van de <b>put</b> met dezelfde strike en looptijd?`, answer: U.r(d - 1),
        trick: 'Delta call − delta put = 1', formula: 'Δ_put = Δ_call − 1', explain: `${d} − 1 = ${U.m(U.r(d - 1))}` }; }
      if (v === 1) { const n = U.ri(2, 30), d = U.pick([0.25, 0.4, 0.5, 0.6]);
        return { text: `Je koopt ${n} calls met delta ${d} (100 aandelen per contract). Hoeveel aandelen ben je <b>economisch long</b>?`, answer: n * d * 100, trick: 'Delta-positie', formula: 'aantal × delta × multiplier', explain: `${n} × ${d} × 100 = ${n * d * 100}` }; }
      const q = U.pick([['Een ATM call heeft een delta van ongeveer…', '0.5', ['0.25', '1', '0']], ['Gamma is het hoogst…', 'ATM, vlak voor expiratie', ['diep ITM, lange looptijd', 'diep OTM, lange looptijd', 'is overal gelijk']],
        ['Vega is het hoogst…', 'ATM, lange looptijd', ['ATM, vlak voor expiratie', 'diep OTM, korte looptijd', 'diep ITM']], ['Wie long gamma is (delta-gehedgd)…', 'betaalt theta, wint bij grote bewegingen', ['ontvangt theta, wint bij grote bewegingen', 'betaalt theta, wint bij stilstand', 'heeft geen theta']]]);
      return { text: q[0], choices: makeChoices(q[1], q[2], 4), trick: 'Greeks-vuistregels', formula: 'ATM: Δ ≈ 0.5; Γ max ATM en kort; vega max ATM en lang; Θ ≈ −½Γσ²S²', explain: q[1] };
    },
    thetaGamma() {
      const S = U.pick([50, 100, 200]), sig = U.pick([0.2, 0.3, 0.4]), g = U.pick([0.01, 0.02, 0.05]);
      const th = 0.5 * g * sig * sig * S * S;
      return { text: `Delta-gehedgde optie: Γ = ${g}, σ = ${sig * 100}%, S = ${S}, r = 0. Hoe groot is de <b>theta per jaar</b> (absolute waarde)?`, answer: th, relTol: 0.02, answerLabel: U.fmt(U.round(th, 2)),
        trick: 'Theta-gamma-relatie', formula: 'Θ ≈ −½ · Γ · σ² · S²', explain: `½ × ${g} × ${sig}² × ${S}² = ${U.fmt(U.round(th, 3))} per jaar (≈ ${U.fmt(U.round(th / 252, 4))} per handelsdag)` };
    },
    bounds() {
      const S = U.ri(40, 120), K = U.ri(Math.round(S * .8), Math.round(S * 1.2)), isCall = Math.random() < .5, intr = isCall ? Math.max(0, S - K) : Math.max(0, K - S);
      const lo = Math.random() < .5;
      return { text: `S = ${S}, K = ${K}, r = 0. Wat is de <b>${lo ? 'ondergrens' : 'bovengrens'}</b> voor de prijs van de ${isCall ? 'call' : 'put'}?`, answer: lo ? intr : (isCall ? S : K),
        trick: 'Arbitragegrenzen', formula: isCall ? 'max(S − K, 0) ≤ C ≤ S' : 'max(K − S, 0) ≤ P ≤ K', explain: lo ? `intrinsieke waarde = ${intr}` : `${isCall ? 'een call is nooit meer waard dan het aandeel: ' + S : 'een put is nooit meer waard dan de strike: ' + K}` };
    }
  },
  labels: { atm: 'ATM-prijs (0.4σS√T)', parity: 'Put-call parity', breakeven: 'Breakevens', spread: 'Spreads', payoff: 'Payoffs', dailyMove: 'Dagelijkse beweging', delta: 'Delta', vega: 'Vega', putcall: 'P&L call/put', butterfly: 'Butterfly', synthetic: 'Synthetische posities', timeValue: 'Tijdswaarde', sqrtT: '√T-schaling', vegaPnl: 'Vega-P&L', gammaPnl: 'Gamma-P&L', hedge: 'Delta-hedge', box: 'Box spread' , strangle: 'Strangle-breakevens', bearPut: 'Bear put spread', covered: 'Covered call', parityArb: 'Parity-arbitrage', deltaRules: 'Delta- en Greeks-regels', thetaGamma: 'Theta ↔ gamma', bounds: 'Arbitragegrenzen' },
  tricks: {
    atm: ['Snelle ATM-prijs', 'C_ATM ≈ P_ATM ≈ 0.4·σ·S·√T; straddle ≈ 0.8·σ·S·√T'],
    parity: ['Put-call parity', 'C − P = S − K (r = 0)'],
    breakeven: ['Breakevens', 'long call K + c; long put K − p; straddle K ± (c + p)'],
    spread: ['Bull call spread', 'breakeven K₁ + debet; max winst K₂ − K₁ − debet; max verlies debet'],
    payoff: ['Payoffs optellen', 'call max(S − K, 0), put max(K − S, 0), aandeel S − instap'],
    dailyMove: ['Jaarvol naar dagbeweging', 'σ_dag ≈ σ_jaar / 16 (√252 ≈ 16)'],
    delta: ['Delta optellen', 'Σ aantal × delta × 100 + aandelen; Δ_put = Δ_call − 1'],
    vega: ['Vega-vuistregel', 'vega_ATM ≈ 0.004 · S · √T per volpunt'],
    putcall: ['P&L van een optie', 'long: payoff − premie; short: premie − payoff'],
    butterfly: ['Butterfly', 'max winst K₂ − K₁ − debet; breakevens K₁ + d en K₃ − d'],
    synthetic: ['Synthetische posities', 'C − P = S − K ⇒ C = P + S − K, P = C − S + K'],
    timeValue: ['Tijdswaarde', 'tijdswaarde = premie − intrinsieke waarde'],
    sqrtT: ['√T-schaling', 'ATM-prijs ∝ √T: 4× langer ⇒ 2× duurder'],
    vegaPnl: ['Vega-P&L', 'P&L = vega × Δvol × aantal × multiplier'],
    gammaPnl: ['Gamma-P&L', 'P&L ≈ ½ · Γ · ΔS² × aantal × multiplier'],
    hedge: ['Delta-hedgen', 'koop/verkoop −(positie-delta) aandelen'],
    box: ['Box spread', 'payoff = K₂ − K₁, altijd'],
  },
  gen(cats) { for (let i = 0; i < 30; i++) { const c = U.pick(cats), q = Opt.gens[c](); if (q) { q.long = true; if (!q.choices) q.inputMode = 'text'; const t = Opt.tricks[c]; if (t && !q.trick) { q.trick = t[0]; q.formula = t[1]; } return q; } } },
};

GAMES.push({
  id: 'options',
  icon: '📐',
  title: 'Opties',
  tag: 'Optiver · IMC · All Options · Da Vinci · Akuna',
  desc: '24 onderwerpen uit H11: ATM-prijs, parity en parity-arbitrage, breakevens (straddle, strangle, spreads, butterfly, covered call), payoffs, grenzen, Greeks, delta-hedge, theta-gamma, gamma- en vega-P&L.',
  help: 'Schattingen (ATM-prijs, dagbeweging, vega) worden goed gerekend binnen ±5–6%. Gebruik r = 0 tenzij anders vermeld.',
  settings: [
    { key: 'mode', label: 'Vorm', options: [['n15', '15 vragen'], ['n30', '30 vragen'], ['time300', '5 min'], ['time600', '10 min'], ['free', 'Vrij oefenen']], def: 'n15' },
    { key: 'cats', label: 'Onderwerpen', multi: true, options: Object.entries(Opt.labels), def: Object.keys(Opt.labels) },
  ],
  label: s => s.mode,
  quiz: s => ({ totalTime: s.mode.startsWith('time') ? +s.mode.slice(4) : 0, count: s.mode.startsWith('n') ? +s.mode.slice(1) : 0, wrong: 0, gen: () => Opt.gen(s.cats) }),
});
