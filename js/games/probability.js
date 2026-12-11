// Kansen & expected value (Beat the Odds-stijl). Elke vraag is willekeurig opgebouwd.
const Prob = {
  dice2: (() => { const o = []; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) o.push([a, b]); return o; })(),

  // --- generatoren: geven {text, ans, wrong, explain, fmt} terug. ans = F (breuk) of getal.
  gens: {
    diceSum() {
      const kind = U.pick(['precies', 'minstens', 'hoogstens']);
      const s = kind === 'precies' ? U.ri(3, 11) : U.ri(4, 10);
      const ok = ([a, b]) => kind === 'precies' ? a + b === s : kind === 'minstens' ? a + b >= s : a + b <= s;
      const c = Prob.dice2.filter(ok).length;
      return { text: `Je gooit twee dobbelstenen. Hoe groot is de kans dat de som <b>${kind} ${s}</b> is?`, ans: new F(c, 36),
        wrong: [new F(c + 1, 36), new F(c - 1, 36), new F(36 - c, 36), new F(c, 21), new F(c + 2, 36)],
        explain: `${c} van de 36 even waarschijnlijke uitkomsten voldoen.` };
    },
    atLeastOne() {
      const n = U.ri(2, 5), k = U.pick([1, 2]); // k = aantal "goede" zijden
      const what = k === 1 ? `minstens één ${U.ri(1, 6)}` : `minstens één keer een ${U.pick(['1 of 2', '5 of 6', '3 of 4'])}`;
      const q = new F(6 - k, 6); const ans = new F(1, 1).sub(q.pow(n));
      return { text: `Je gooit ${n} dobbelstenen. Hoe groot is de kans op <b>${what}</b>?`, ans,
        wrong: [new F(n * k, 6), q.pow(n), new F(1, 1).sub(new F(1, 6).pow(n)), new F(k, 6).pow(n), new F(1, 1).sub(q.pow(n - 1))].filter(f => f.v > 0 && f.v < 1),
        explain: `Complement: 1 − (${q})<sup>${n}</sup> = ${ans} ≈ ${U.round(ans.v, 3)}.` };
    },
    coins() {
      const n = U.ri(3, 8), k = U.ri(1, n - 1), atl = Math.random() < .4;
      let c = 0; for (let j = atl ? k : k; j <= (atl ? n : k); j++) c += U.binom(n, j);
      const ans = new F(c, 2 ** n);
      return { text: `Je gooit ${n} eerlijke munten. Kans op <b>${atl ? 'minstens' : 'precies'} ${k}× kop</b>?`, ans,
        wrong: [new F(U.binom(n, k), 2 ** n), new F(k, n), new F(c + 1, 2 ** n), new F(c, 2 ** (n - 1)), new F(1, 2), new F(Math.max(1, c - 1), 2 ** n)].filter(f => f.v > 0 && f.v < 1),
        explain: atl ? `Tel C(${n},j) op voor j = ${k}…${n}: ${c} van de ${2 ** n}.` : `C(${n},${k}) = ${c} van de ${2 ** n} uitkomsten.` };
    },
    cards() {
      const rank = U.pick(['azen', 'heren', 'vrouwen', 'boeren', 'tienen']), suit = U.pick(['harten', 'schoppen', 'klaveren', 'ruiten']);
      const v = U.ri(0, 5); let text, ans, wrong, explain;
      if (v === 0) { text = `twee kaarten, allebei <b>${rank}</b>`; ans = new F(4 * 3, 52 * 51); wrong = [new F(1, 169), new F(2, 13), new F(1, 26), new F(1, 132)]; explain = '4/52 × 3/51 = 1/221'; }
      else if (v === 1) { text = `twee kaarten, allebei <b>${suit}</b>`; ans = new F(13 * 12, 52 * 51); wrong = [new F(1, 16), new F(1, 4), new F(1, 8), new F(4, 17)]; explain = '13/52 × 12/51 = 1/17'; }
      else if (v === 2) { text = 'twee kaarten <b>van dezelfde kleur (suit)</b>'; ans = new F(12, 51); wrong = [new F(1, 4), new F(1, 17), new F(13, 51), new F(1, 16)]; explain = 'De eerste kaart maakt niet uit; daarna 12 van de 51 = 4/17.'; }
      else if (v === 3) { text = 'twee kaarten die <b>een paar</b> vormen (zelfde waarde)'; ans = new F(3, 51); wrong = [new F(1, 13), new F(1, 221), new F(4, 51), new F(1, 26)]; explain = 'Eerste kaart maakt niet uit; dan 3 van de 51 = 1/17.'; }
      else if (v === 4) { text = `twee kaarten, <b>minstens één</b> van de ${rank}`; ans = new F(1, 1).sub(new F(48 * 47, 52 * 51)); wrong = [new F(2, 13), new F(1, 13), new F(25, 169), new F(1, 221)]; explain = '1 − (48/52 × 47/51) = 33/221 ≈ 0.149'; }
      else { text = 'drie kaarten, <b>alle drie van dezelfde kleur (suit)</b>'; ans = new F(12 * 11, 51 * 50); wrong = [new F(1, 16), new F(1, 64), new F(12, 51), new F(3, 52)]; explain = '1 × 12/51 × 11/50 = 22/425 ≈ 0.052'; }
      return { text: `Je trekt zonder terugleggen uit een spel van 52 kaarten: ${text}. Hoe groot is die kans?`, ans, wrong, explain };
    },
    urn() {
      const r = U.ri(2, 7), b = U.ri(2, 7), n = r + b, m = U.pick([2, 2, 3]);
      const k = U.ri(Math.max(1, m - b), Math.min(m, r));
      const ans = new F(U.binom(r, k) * U.binom(b, m - k), U.binom(n, m));
      const pr = new F(r, n);
      const withRep = new F(U.binom(m, k), 1).mul(pr.pow(k)).mul(new F(b, n).pow(m - k));
      const desc = k === m ? `alle ${m} rood` : `precies ${k} rood`;
      return { text: `Een vaas bevat ${r} rode en ${b} blauwe ballen. Je trekt er ${m} zonder terugleggen. Kans op <b>${desc}</b>?`, ans,
        wrong: [withRep, pr.pow(k), new F(k, m), new F(U.binom(r, k), U.binom(n, m)), new F(r, n)].filter(f => f.v > 0 && f.v < 1),
        explain: `C(${r},${k}) × C(${b},${m - k}) / C(${n},${m}) = ${ans} ≈ ${U.round(ans.v, 3)}.` };
    },
    bayes() {
      const p = U.pick([0.5, 1, 2, 5, 10, 20]), s = U.pick([80, 90, 95, 99]), f = U.pick([1, 2, 5, 10, 20]);
      const post = 100 * (p * s) / (p * s + (100 - p) * f);
      const what = U.pick([['ziekte', 'De test', 'positief'], ['fraudeur', 'Het detectiesysteem', 'alarm'], ['defecte chip', 'De controle', 'afkeur']]);
      return { text: `${p}% van de gevallen is een ${what[0]}. ${what[1]} geeft bij een ${what[0]} in ${s}% van de gevallen ${what[2]}, en anders in ${f}% van de gevallen (vals). ${what[1]} geeft <b>${what[2]}</b>. Kans dat het echt een ${what[0]} is?`,
        ans: post, fmt: 'pct', wrong: [s, 100 - f, p * s / 100, post * 2, post / 2, 100 - post, 50],
        explain: `Odds: prior ${p}:${100 - p} × LR ${s}/${f} → ${U.round(p * s, 1)} : ${U.round((100 - p) * f, 1)} → ${U.round(post, 1)}%.` };
    },
    evMax() {
      const k = U.ri(2, 3), n = U.pick([4, 6, 6, 8]);
      let e = new F(0, 1); for (let m = 1; m <= n; m++) e = e.add(new F(1, 1).sub(new F(m - 1, n).pow(k)));
      return { text: `Je gooit ${k} dobbelstenen met ${n} zijden. Wat is de verwachting van het <b>maximum</b>?`, ans: e.v, fmt: 'dec',
        wrong: [(n + 1) / 2, e.v + 0.25, e.v - 0.3, n - 1, e.v + 0.5],
        explain: `E[max] = Σ P(max ≥ m) = Σ (1 − ((m−1)/${n})<sup>${k}</sup>) = ${e} ≈ ${U.round(e.v, 3)}.` };
    },
    evReroll() {
      const n = U.pick([4, 6, 8, 10, 12]), rr = U.pick([1, 1, 2]);
      let E = new F(n + 1, 2); const steps = [U.fmt(E.v)];
      for (let i = 0; i < rr; i++) { let s = new F(0, 1); for (let v = 1; v <= n; v++) s = s.add(v > E.v ? new F(v, 1) : E); E = s.div(n); steps.push(U.round(E.v, 3)); }
      return { text: `Je gooit een dobbelsteen met ${n} zijden en krijgt het aantal ogen in euro. Je mag <b>${rr}× opnieuw gooien</b> (de laatste worp telt). Wat is het spel waard bij optimaal spelen?`,
        ans: E.v, fmt: 'dec', wrong: [(n + 1) / 2, E.v + 0.5, E.v - 0.25, n * 0.75 + 0.5, E.v + 0.25],
        explain: `Achterwaarts: houd een worp als die hoger is dan de waarde van doorgaan. Waarden: ${steps.join(' → ')}.` };
    },
    betEV() {
      const v = U.ri(0, 2); let text, ev, explain, wrong;
      if (v === 0) { const c = U.pick([1, 2, 3, 5]), x = U.pick([2, 4, 5, 8, 10, 12]);
        ev = 3.5 * c - x; text = `Je betaalt €${x} en gooit een dobbelsteen. Je krijgt €${c} × het aantal ogen.`; explain = `E = ${c} × 3.5 − ${x} = ${U.m(ev)}`; wrong = [3.5 * c, -ev, ev + c, ev - 1]; }
      else if (v === 1) { const x = U.pick([10, 12, 14, 15, 16, 20]);
        ev = 91 / 6 - x; text = `Je betaalt €${x} en gooit een dobbelsteen. Je krijgt het <b>kwadraat</b> van het aantal ogen in euro.`; explain = `E[X²] = 91/6 ≈ 15.17, dus ${U.m(U.round(ev, 2))} (niet 3.5² = 12.25!)`; wrong = [12.25 - x, -ev, ev + 1, 91 / 6]; }
      else { const s = U.ri(7, 11), pay = U.pick([5, 10, 12, 20, 30]), x = U.pick([2, 3, 4, 5]);
        const c = Prob.dice2.filter(([a, b]) => a + b >= s).length; ev = pay * c / 36 - x;
        text = `Je betaalt €${x}, gooit twee dobbelstenen en krijgt €${pay} als de som minstens ${s} is.`; explain = `P = ${c}/36, E = ${pay} × ${c}/36 − ${x} = ${U.m(U.round(ev, 2))}`; wrong = [pay * c / 36, ev + 1, -ev, pay * (c + 1) / 36 - x]; }
      return { text: text + ' Wat is je <b>verwachte winst</b> per spel?', ans: ev, fmt: 'eur', wrong, explain };
    },
    waitTime() {
      const v = U.ri(0, 2);
      if (v === 0) {
        const pat = U.pick(['KK', 'KM', 'KKK', 'KMK', 'KKM', 'MKK', 'KMM', 'KKKK', 'KMKM']);
        let e = 0; for (let k = 1; k <= pat.length; k++) if (pat.slice(0, k) === pat.slice(-k)) e += 2 ** k;
        return { text: `Je gooit een eerlijke munt (K = kop, M = munt). Hoeveel worpen verwacht je nodig te hebben tot je het patroon <b>${pat}</b> ziet?`,
          ans: e, fmt: 'int', wrong: [2 ** pat.length, e + 2, e - 2, 2 ** (pat.length + 1), 2 * pat.length], explain: `Casinomethode: tel 2<sup>k</sup> op voor elke k waarbij begin en eind van het patroon overlappen → ${e}.` };
      }
      if (v === 1) {
        const opts = [['een 6', 6], ['een 1 of een 6', 3], ['een even getal', 2], ['som 7 met twee stenen', 6], ['dubbel zes met twee stenen', 36], ['een dubbel (twee gelijke)', 6], ['som minstens 10 met twee stenen', 6]];
        const [d, e] = U.pick(opts);
        return { text: `Hoeveel worpen verwacht je nodig te hebben tot <b>${d}</b>?`, ans: e, fmt: 'int', wrong: [e / 2, e * 2, e - 1, e + 1, 3.5],
          explain: `Geometrisch: verwachting = 1/p = ${e}.` };
      }
      const [d, e] = U.pick([['twee zessen op rij', 42], ['eerst een 6 en direct daarna een 5', 36], ['drie zessen op rij', 258]]);
      return { text: `Je gooit één dobbelsteen herhaaldelijk. Verwacht aantal worpen tot <b>${d}</b>?`, ans: e, fmt: 'int', wrong: [36, 42, 216, 258, 72, 12].filter(x => x !== e),
        explain: 'Casinomethode voor een dobbelsteen: tel 6<sup>k</sup> op voor elke overlap (66 → 6 + 36 = 42; 65 → 36).' };
    },
    ruin() {
      const N = U.pick([5, 6, 8, 10, 12, 20]), k = U.ri(1, N - 1), dur = Math.random() < .4;
      if (dur) return { text: `Je begint met €${k} en speelt eerlijke muntworpen om €1. Je stopt bij €0 of €${N}. <b>Hoeveel worpen</b> duurt het naar verwachting?`,
        ans: k * (N - k), fmt: 'int', wrong: [N * N, k * N, N, (N - k) ** 2, k * k], explain: `E[duur] = k(N − k) = ${k} × ${N - k} = ${k * (N - k)}.` };
      return { text: `Je begint met €${k} en speelt eerlijke muntworpen om €1. Je stopt bij €0 of €${N}. Kans dat je <b>€${N} haalt</b>?`,
        ans: new F(k, N), wrong: [new F(1, 2), new F(N - k, N), new F(k, N + k), new F(1, N)], explain: `Eerlijk spel (martingaal): P = k/N = ${new F(k, N)}.` };
    },
    fairOdds() {
      const p = U.pick([new F(1, 3), new F(1, 4), new F(2, 7), new F(1, 6), new F(3, 8), new F(2, 5), new F(1, 5), new F(3, 10), new F(1, 10)]);
      const o = new F(1, 1).sub(p).div(p);
      return { text: `Je winkans is ${p}. Bij welke uitbetaling (x tegen 1, je krijgt x plus je inzet terug) is de bet <b>precies eerlijk</b>?`,
        ans: o.v, fmt: 'odds', wrong: [1 / p.v, p.v / (1 - p.v), o.v + 1, o.v - 0.5], explain: `Eerlijke odds = (1 − p) / p = ${o} tegen 1.` };
    },
    condDice() {
      const conds = [
        ['de som # is', s => ([a, b]) => a + b === s, () => U.ri(4, 10)],
        ['minstens één steen een #', k => ([a, b]) => a === k || b === k, () => U.ri(1, 6)],
        ['de som even is', () => ([a, b]) => (a + b) % 2 === 0, () => 0],
        ['de som minstens # is', s => ([a, b]) => a + b >= s, () => U.ri(7, 10)],
      ];
      const events = [
        ['beide stenen gelijk zijn', () => ([a, b]) => a === b, () => 0],
        ['minstens één steen een # is', k => ([a, b]) => a === k || b === k, () => U.ri(1, 6)],
        ['de som minstens # is', s => ([a, b]) => a + b >= s, () => U.ri(6, 11)],
        ['beide stenen een # zijn', k => ([a, b]) => a === k && b === k, () => U.ri(1, 6)],
        ['het product even is', () => ([a, b]) => (a * b) % 2 === 0, () => 0],
      ];
      for (let t = 0; t < 30; t++) {
        const [ct, cf, cp] = U.pick(conds), [et, ef, ep] = U.pick(events);
        const cv = cp(), ev = ep(), C = cf(cv), E = ef(ev);
        const nc = Prob.dice2.filter(C).length, ne = Prob.dice2.filter(o => C(o) && E(o)).length;
        if (!nc || !ne || ne === nc) continue;
        const ans = new F(ne, nc), plain = new F(Prob.dice2.filter(E).length, 36);
        if (ans.eq(plain)) continue;
        return { text: `Je gooit twee dobbelstenen. Gegeven dat <b>${ct.replace('#', cv)}</b>, wat is de kans dat ${et.replace('#', ev)}?`, ans,
          wrong: [plain, new F(ne, 36), new F(ne + 1, nc), new F(Math.max(1, ne - 1), nc), new F(ne, nc + 1)].filter(f => f.v > 0 && f.v < 1),
          explain: `Beperk je tot de ${nc} uitkomsten waarin de voorwaarde geldt; daarvan voldoen er ${ne}.` };
      }
    },
    linearity() {
      const v = U.ri(0, 3);
      if (v === 0) { const n = U.ri(5, 20); return { text: `Je gooit ${n} munten op een rij. Verwacht aantal plekken waar <b>twee keer kop direct na elkaar</b> staat?`, ans: (n - 1) / 4, fmt: 'dec',
        wrong: [n / 4, (n - 1) / 2, n / 2, (n - 2) / 4], explain: `${n - 1} aangrenzende paren × 1/4 = ${U.fmt((n - 1) / 4)} (lineariteit).` }; }
      if (v === 1) { const k = U.ri(2, 10); const e = 6 * (1 - (5 / 6) ** k); return { text: `Je gooit ${k}× een dobbelsteen. Verwacht aantal <b>verschillende</b> uitkomsten?`, ans: e, fmt: 'dec',
        wrong: [Math.min(k, 6), e + 0.4, e - 0.4, k * 5 / 6], explain: `6 × (1 − (5/6)<sup>${k}</sup>) ≈ ${U.round(e, 3)}.` }; }
      if (v === 2) { const n = U.ri(2, 6); let h = 0; for (let i = 1; i <= n; i++) h += 1 / i; const e = n * h;
        const what = { 2: 'beide kanten van een munt', 3: 'alle 3 kleuren van een eerlijke driekleurige spinner', 4: 'alle 4 kleuren (suits) bij trekken met terugleggen', 5: 'alle 5 plaatjes uit cornflakesdozen (gelijke kans)', 6: 'alle 6 ogen van een dobbelsteen' }[n];
        return { text: `Hoeveel pogingen verwacht je nodig te hebben om <b>${what}</b> minstens één keer te zien?`, ans: e, fmt: 'dec', wrong: [n * n / 2 + 1, e + 1.5, e - 1, n * 2], explain: `Coupon collector: n·H<sub>n</sub> = ${n} × ${U.round(h, 3)} ≈ ${U.round(e, 2)}.` }; }
      const n = U.ri(4, 15); return { text: `Je gooit ${n} munten op een rij. Verwacht aantal <b>runs</b> (blokken van gelijke zijden, bijv. KKMK = 3 runs)?`, ans: 1 + (n - 1) / 2, fmt: 'dec',
        wrong: [n / 2, (n - 1) / 2, n / 2 + 1, n / 4 + 1], explain: `1 + (${n} − 1) × 1/2 = ${U.fmt(1 + (n - 1) / 2)}: elke overgang wisselt met kans 1/2.` };
    },
    poker() {
      const v = U.ri(0, 5);
      const opts = [
        ['Je krijgt 2 kaarten (Texas Hold’em). Kans op een <b>pocket pair</b>?', new F(3, 51), [new F(1, 13), new F(1, 221), new F(1, 26), new F(6, 51)], '1 × 3/51 = 1/17 ≈ 5.9%'],
        ['Je krijgt 2 kaarten. Kans op <b>pocket aces</b>?', new F(1, 221), [new F(1, 169), new F(1, 13), new F(1, 1326), new F(2, 221)], '4/52 × 3/51 = 1/221'],
        ['Je krijgt 2 kaarten. Kans dat ze <b>suited</b> zijn (zelfde kleur)?', new F(4, 17), [new F(1, 4), new F(1, 17), new F(13, 51), new F(3, 13)], '12/51 = 4/17 ≈ 23.5%'],
        ['Je hebt een flush draw: 9 outs, nog 46 onbekende kaarten. Kans dat de <b>river</b> je flush geeft?', new F(9, 46), [new F(9, 52), new F(1, 4), new F(9, 47), new F(18, 46)], '9/46 ≈ 19.6%'],
        ['Open-ended straight draw: 8 outs, 47 onbekende kaarten, nog <b>turn én river</b>. Kans dat je hem haalt?', new F(1, 1).sub(new F(39 * 38, 47 * 46)), [new F(16, 47), new F(8, 47), new F(1, 3), new F(1, 4)], '1 − (39/47 × 38/46) ≈ 31.5% (vuistregel: outs × 4 ≈ 32%)'],
        ['Pot = €60, tegenstander zet €20 in. Wat is de minimale <b>winkans</b> die je nodig hebt om te callen (pot odds)?', new F(1, 5), [new F(1, 4), new F(1, 3), new F(1, 6), new F(2, 7)], 'Je betaalt 20 om 80 te winnen: 20 / (60 + 20 + 20) = 1/5 = 20%'],
      ];
      if (v === 5) { const pot = U.pick([40, 60, 80, 100, 120]), bet = U.pick([10, 20, 30, 40, 50]); const f = new F(bet, pot + 2 * bet);
        return { text: `Pot = €${pot}, tegenstander zet €${bet} in. Minimale <b>winkans</b> om te callen (pot odds)?`, ans: f, wrong: [new F(bet, pot), new F(bet, pot + bet), new F(1, 2), f.add(new F(1, 10))].filter(x => x.v > 0 && x.v < 1), explain: `${bet} / (${pot} + ${bet} + ${bet}) = ${f}` }; }
      const [text, ans, wrong, explain] = opts[v]; return { text, ans, wrong, explain };
    },
    monty() {
      const n = U.ri(3, 6), k = U.ri(1, n - 2);
      const sw = new F(n - 1, n * (n - 1 - k));
      return { text: `Er zijn ${n} deuren, achter één zit een auto. Je kiest een deur. De host (weet waar de auto is) opent ${k} lege deur${k > 1 ? 'en' : ''}. Je <b>wisselt</b> naar een willekeurige andere dichte deur. Kans op de auto?`,
        ans: sw, wrong: [new F(1, n), new F(1, n - k), new F(1, 2), new F(n - 1, n)].filter(x => x.v < 1), explain: `P(eerst fout) × 1/(aantal overige dichte deuren) = (${n - 1}/${n}) × 1/${n - 1 - k} = ${sw}` };
    },
    firstTo() {
      const [d, p] = U.pick([['een 6', new F(1, 6)], ['kop', new F(1, 2)], ['een 5 of 6', new F(1, 3)], ['dubbel met twee stenen', new F(1, 6)], ['som 12 met twee stenen', new F(1, 36)]]);
      const q = new F(1, 1).sub(p); const a = p.div(new F(1, 1).sub(q.mul(q)));
      return { text: `A en B gooien om de beurt, A begint. Wie als eerste <b>${d}</b> gooit wint. Kans dat <b>A</b> wint?`, ans: a,
        wrong: [new F(1, 2), p, new F(1, 1).sub(a), a.add(new F(1, 20))].filter(x => x.v > 0 && x.v < 1), explain: `P(A) = p / (1 − (1−p)²) = ${a}` };
    },
    uniform() {
      const v = U.ri(0, 4), n = U.ri(2, 6);
      if (v === 0) return { text: `${n} onafhankelijke getallen uniform op [0, 1]. Verwachting van het <b>maximum</b>?`, ans: new F(n, n + 1), wrong: [new F(1, 2), new F(n - 1, n), new F(1, n + 1), new F(n, n + 2)], explain: `E[max] = n/(n+1) = ${n}/${n + 1}` };
      if (v === 1) return { text: `${n} onafhankelijke getallen uniform op [0, 1]. Verwachting van het <b>minimum</b>?`, ans: new F(1, n + 1), wrong: [new F(1, n), new F(1, 2), new F(n, n + 1), new F(1, 2 * n)], explain: `E[min] = 1/(n+1) = 1/${n + 1}` };
      if (v === 2) { const t = U.pick([new F(1, 2), new F(1, 3), new F(1, 4), new F(3, 4)]); const ans = t.v <= 1 ? t.mul(t).div(2) : null;
        return { text: `X en Y uniform op [0, 1]. Kans dat <b>X + Y &lt; ${t}</b>?`, ans, wrong: [t, t.mul(t), t.div(2), new F(1, 2)], explain: `Oppervlakte driehoek: t²/2 = ${ans}` }; }
      if (v === 3) return { text: `X en Y uniform op [0, 1]. Verwachting van <b>|X − Y|</b>?`, ans: new F(1, 3), wrong: [new F(1, 2), new F(1, 4), new F(1, 6), new F(2, 3)], explain: 'E|X − Y| = 1/3' };
      return { text: `Een stok van lengte 1 wordt op één willekeurig punt gebroken. Verwachte lengte van het <b>langste</b> stuk?`, ans: new F(3, 4), wrong: [new F(1, 2), new F(2, 3), new F(5, 6), new F(1, 4)], explain: 'Langste stuk is uniform op [1/2, 1], dus verwachting 3/4' };
    },
    variance() {
      const v = U.ri(0, 3);
      if (v === 0) { const k = U.ri(1, 5); const a = new F(35 * k, 12); return { text: `Wat is de <b>variantie</b> van de som van ${k} dobbelsteen${k > 1 ? 'en' : ''}?`, ans: a.v, fmt: 'dec', wrong: [k * 3.5, a.v * k, 35 / 12, k * 2.5], explain: `Var(1 steen) = 35/12 ≈ 2.92, onafhankelijk dus × ${k} = ${U.round(a.v, 2)}` }; }
      if (v === 1) { const n = U.pick([10, 20, 50, 100]), p = U.pick([0.5, 0.2, 0.1, 0.25]); return { text: `${n} worpen met kans p = ${p} op succes. <b>Standaardafwijking</b> van het aantal successen?`, ans: Math.sqrt(n * p * (1 - p)), fmt: 'dec', wrong: [n * p * (1 - p), Math.sqrt(n * p), n * p, Math.sqrt(n) / 2], explain: `√(np(1−p)) = √${U.fmt(n * p * (1 - p))} ≈ ${U.round(Math.sqrt(n * p * (1 - p)), 2)}` }; }
      if (v === 2) { const a = U.pick([2, 3, -2, 4]), s = U.pick([1, 2, 3]); return { text: `Var(X) = ${s * s}. Wat is Var(${U.m(a)}X + 7)?`, ans: a * a * s * s, fmt: 'int', wrong: [a * s * s, a * a * s * s + 7, a * s * s + 7, Math.abs(a) * s], explain: `Var(aX + b) = a² Var(X) = ${a * a} × ${s * s}` }; }
      const s1 = U.ri(1, 4), s2 = U.ri(1, 4); return { text: `X en Y onafhankelijk, sd(X) = ${s1}, sd(Y) = ${s2}. Wat is <b>sd(X − Y)</b>?`, ans: Math.sqrt(s1 * s1 + s2 * s2), fmt: 'dec', wrong: [Math.abs(s1 - s2), s1 + s2, s1 * s1 + s2 * s2, Math.sqrt(Math.abs(s1 * s1 - s2 * s2)) + 0.5], explain: `Varianties tellen op: √(${s1 * s1} + ${s2 * s2})` };
    },
    birthday() {
      const k = U.ri(2, 5), d = U.pick([6, 10, 12, 20]);
      let p = new F(1, 1); for (let i = 0; i < k; i++) p = p.mul(new F(d - i, d));
      const ans = new F(1, 1).sub(p);
      return { text: `${k} mensen kiezen elk willekeurig een getal van 1 t/m ${d}. Kans dat <b>minstens twee</b> hetzelfde getal kiezen?`, ans, wrong: [p, new F(k * (k - 1) / 2, d), new F(k, d), new F(1, d)].filter(x => x.v > 0 && x.v < 1),
        explain: `1 − (${d}/${d} × ${d - 1}/${d} × … ) = 1 − ${p} = ${ans}` };
    },
    wald() {
      const v = U.ri(0, 2);
      if (v === 0) return { text: 'Je gooit een dobbelsteen tot je een 6 gooit. Verwachte <b>som van alle worpen</b> (inclusief de 6)?', ans: 21, fmt: 'int', wrong: [15, 18, 24, 3.5, 6], explain: 'Wald: E[N] × E[X] = 6 × 3.5 = 21' };
      if (v === 1) return { text: 'Je gooit een dobbelsteen tot je een 6 gooit. Verwachte som van de worpen <b>vóór</b> de 6 (6 niet meegeteld)?', ans: 15, fmt: 'int', wrong: [17.5, 21, 12.5, 18], explain: 'Gemiddeld 5 worpen vóór de 6, elk met verwachting 3 (gegeven geen 6): 5 × 3 = 15. Valkuil: niet 5 × 3.5!' };
      const k = U.pick([2, 3, 4]); return { text: `Je gooit een dobbelsteen; bij ${k === 2 ? '1 of 2' : k === 3 ? '1, 2 of 3' : '1 t/m 4'} stop je, anders krijg je het aantal ogen en gooi je door. Verwachte totale <b>uitbetaling</b>?`,
        ans: ((6 - k) / k) * ((k + 1 + 6) / 2), fmt: 'dec', wrong: [3.5, (6 - k) / k * 3.5, ((6 - k) / k) * 4, 6], explain: `Verwacht aantal betalende worpen (6−${k})/${k}, elk gemiddeld ${(k + 7) / 2}` };
    },
    diceAdv() {
      const v = U.ri(0, 2);
      if (v === 0) { const s = U.ri(4, 15); let c = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let d = 1; d <= 6; d++) if (a + b + d === s) c++;
        return { text: `Je gooit drie dobbelstenen. Kans dat de som <b>precies ${s}</b> is?`, ans: new F(c, 216), wrong: [new F(c + 1, 216), new F(c, 36), new F(Math.max(1, c - 3), 216), new F(1, 16)], explain: `${c} van de 216 uitkomsten` }; }
      if (v === 1) { const m = U.ri(1, 6); const c = m * m - (m - 1) * (m - 1);
        return { text: `Je gooit twee dobbelstenen. Kans dat het <b>maximum ${m}</b> is?`, ans: new F(c, 36), wrong: [new F(1, 6), new F(m, 36), new F(m * m, 36), new F(c + 1, 36)], explain: `P(max ≤ ${m}) − P(max ≤ ${m - 1}) = ${m * m}/36 − ${(m - 1) ** 2}/36` }; }
      return { text: 'Je gooit twee dobbelstenen. Kans dat de ene <b>strikt hoger</b> is dan de andere, en wel de eerste?', ans: new F(15, 36), wrong: [new F(1, 2), new F(1, 3), new F(5, 6), new F(1, 6)], explain: '(1 − 6/36) / 2 = 15/36 = 5/12' };
    },
  },
  labels: { diceSum: 'Dobbelsteensommen', atLeastOne: 'Minstens één', coins: 'Munten', cards: 'Kaarten', urn: 'Vaas/ballen', bayes: 'Bayes', evMax: 'E[maximum]', evReroll: 'Herworpen (EV)', betEV: 'Bets (EV)', waitTime: 'Wachttijden', ruin: 'Gambler’s ruin', fairOdds: 'Eerlijke odds', condDice: 'Voorwaardelijk', linearity: 'Lineariteit', poker: 'Poker & pot odds', monty: 'Monty Hall', firstTo: 'Wie wint eerst', uniform: 'Uniforme verdeling', variance: 'Variantie & sd', birthday: 'Verjaardagsprobleem', wald: 'Wald / stoppen', diceAdv: 'Drie stenen & maximum' },

  label(x, fmt) {
    if (x instanceof F) return x.toString();
    if (fmt === 'pct') return U.round(x, 1) + '%';
    if (fmt === 'int') return U.fmt(U.round(x, 2));
    if (fmt === 'eur') return (x < 0 ? '−€' : '€') + Math.abs(U.round(x, 2)).toFixed(2);
    if (fmt === 'odds') return U.fmt(U.round(x, 2)) + ' : 1';
    return U.fmt(U.round(x, 2));
  },
  gen(cats, form = 'mc') {
    let g;
    for (let i = 0; i < 20 && !g; i++) g = Prob.gens[U.pick(cats)]();
    if (!g) return null;
    const lab = x => Prob.label(x, g.fmt);
    if (form === 'type') {
      const q = { text: g.text, long: true, explain: g.explain, answerLabel: lab(g.ans), inputMode: 'text' };
      if (g.ans instanceof F) { q.ansF = g.ans; q.answerLabel = `${g.ans} (≈ ${U.round(g.ans.v, 4)})`; q.sub = 'breuk (bijv. 5/36) of decimaal (3 decimalen)'; }
      else if (g.fmt === 'pct') { q.answer = g.ans; q.tol = 0.6; q.sub = 'in procenten (bijv. 15.5)'; }
      else { q.answer = g.ans; q.tol = Math.max(0.011, Math.abs(g.ans) * 0.005); q.sub = g.fmt === 'odds' ? 'x in "x tegen 1"' : '2 decimalen'; }
      return q;
    }
    let wrongs = (g.wrong || []).map(lab);
    // extra afleiders als er te weinig unieke zijn
    const base = g.ans instanceof F ? g.ans : null;
    for (let i = 1; wrongs.length < 12 && i < 6; i++) {
      if (base) { for (const f of [new F(base.n + i, base.d), new F(Math.max(1, base.n - i), base.d), new F(base.n, base.d + i)]) if (f.v > 0 && f.v < 1) wrongs.push(f.toString()); }
      else wrongs.push(lab(g.ans * (1 + 0.12 * i)), lab(g.ans * (1 - 0.1 * i)), lab(g.ans + i));
    }
    wrongs = U.shuffle(wrongs.slice(0, 5)).concat(wrongs.slice(5));
    const correct = lab(g.ans);
    return { text: g.text, long: true, choices: makeChoices(correct, wrongs.filter(w => w !== correct), 4), explain: g.explain, answerLabel: correct };
  },
};

GAMES.push({
  id: 'probability',
  icon: '🎲',
  title: 'Kansen & EV',
  tag: 'Optiver Beat the Odds · SIG · Citadel · Maven',
  desc: '22 onderwerpen: dobbelstenen, kaarten, poker, Bayes, Monty Hall, uniforme verdeling, variantie, wachttijden, Wald, odds en EV. Meerkeuze of zelf typen.',
  help: 'Kies het juiste antwoord (klik of toets 1–4). Beat the Odds: ±90 s per vraag. Maven: negatieve punten bij fout. Na elke vraag zie je de uitleg.',
  settings: [
    { key: 'mode', label: 'Vorm', options: [['n15', '15 vragen'], ['n30', '30 vragen'], ['n18', '18 vragen (Maven)'], ['time900', '15 min'], ['time1800', '30 min'], ['free', 'Vrij oefenen']], def: 'n15' },
    { key: 'perQ', label: 'Tijd per vraag', options: [[90, '90 s (Beat the Odds)'], [60, '60 s'], [45, '45 s'], [0, 'Geen limiet']], def: 90 },
    { key: 'form', label: 'Antwoordvorm', options: [['mc', 'Meerkeuze'], ['type', 'Zelf typen (moeilijker)']], def: 'mc' },
    { key: 'neg', label: 'Fout antwoord', options: [[0, '0 punten'], [-1, '−1 punt (Maven)']], def: 0 },
    { key: 'cats', label: 'Onderwerpen', multi: true, options: Object.entries(Prob.labels), def: Object.keys(Prob.labels) },
  ],
  label: s => `${s.mode} · ${s.perQ}s · ${s.form}`,
  quiz: s => ({
    totalTime: s.mode.startsWith('time') ? +s.mode.slice(4) : 0, count: s.mode.startsWith('n') ? +s.mode.slice(1) : 0,
    perQ: +s.perQ, wrong: +s.neg, gen: () => Prob.gen(s.cats, s.form),
  }),
});
