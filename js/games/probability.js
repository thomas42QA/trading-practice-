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
    // ---------- extra onderwerpen uit het handboek (H8–H12) ----------
    combi() {
      const v = U.ri(0, 5);
      if (v === 0) { const n = U.ri(6, 12), k = U.ri(2, 4); const c = U.binom(n, k);
        return { text: `Op hoeveel manieren kies je <b>${k} uit ${n}</b> (volgorde maakt niet uit)?`, ans: c, fmt: 'int', wrong: [c * k, n ** k / 2, U.binom(n, k - 1), c + n],
          trick: 'Binomiaalcoëfficiënt', formula: 'C(n,k) = n! / (k!(n−k)!) = n(n−1)…(n−k+1) / k!', explain: `${Array.from({ length: k }, (_, i) => n - i).join('·')} / ${k}! = ${c}` }; }
      if (v === 1) { const n = U.ri(5, 10), k = U.ri(2, 4); let p = 1; for (let i = 0; i < k; i++) p *= n - i;
        return { text: `${n} kandidaten, je kiest een <b>voorzitter, secretaris${k > 2 ? ', penningmeester' : ''}${k > 3 ? ' en een vice' : ''}</b> (${k} verschillende functies). Hoeveel manieren?`, ans: p, fmt: 'int', wrong: [U.binom(n, k), n ** k, p / 2, p + n],
          trick: 'Permutaties: volgorde telt', formula: 'nPk = n! / (n−k)!', explain: `${Array.from({ length: k }, (_, i) => n - i).join(' × ')} = ${p}` }; }
      if (v === 2) { const [w, c] = U.pick([['MISSISSIPPI', [1, 4, 4, 2]], ['BANANA', [1, 3, 2]], ['LETTER', [1, 2, 2, 1]], ['TOETS', [2, 1, 1, 1]], ['KAKKER', [3, 1, 1, 1]], ['OPTIE', [1, 1, 1, 1, 1]], ['DOBBEL', [1, 1, 2, 1, 1]]]);
        const f = n => n <= 1 ? 1 : n * f(n - 1); const ans = f(w.length) / c.reduce((s, x) => s * f(x), 1);
        return { text: `Hoeveel verschillende woorden (anagrammen) kun je maken met de letters van <b>${w}</b>?`, ans, fmt: 'int', wrong: [f(w.length), ans * 2, ans / 2, f(w.length - 1)],
          trick: 'Permutaties met herhaling', formula: 'n! / (n₁! n₂! …)', explain: `${w.length}! / (${c.filter(x => x > 1).map(x => x + '!').join(' · ') || '1'}) = ${ans}` }; }
      if (v === 3) { const n = U.ri(4, 10), k = U.ri(2, 4); const ans = U.binom(n + k - 1, k - 1);
        return { text: `Hoeveel oplossingen heeft x₁ + … + x<sub>${k}</sub> = ${n} met alle x<sub>i</sub> ≥ 0 gehele getallen? (bijv. ${n} gelijke munten over ${k} personen)`, ans, fmt: 'int', wrong: [U.binom(n - 1, k - 1), k ** n, U.binom(n + k, k), ans + k],
          trick: 'Stars and bars', formula: 'C(n + k − 1, k − 1)', explain: `C(${n + k - 1}, ${k - 1}) = ${ans}` }; }
      if (v === 4) { const N = U.pick([100, 60, 120, 200, 1000]), [a, b] = U.pick([[2, 3], [2, 5], [3, 5], [4, 6], [3, 7]]);
        const l = a * b / U.gcd(a, b), ans = Math.floor(N / a) + Math.floor(N / b) - Math.floor(N / l);
        return { text: `Hoeveel getallen van 1 t/m ${N} zijn deelbaar door <b>${a} of ${b}</b>?`, ans, fmt: 'int', wrong: [Math.floor(N / a) + Math.floor(N / b), ans - 1, N - ans, Math.floor(N / l)],
          trick: 'Inclusie-exclusie', formula: '|A ∪ B| = |A| + |B| − |A ∩ B|', explain: `⌊${N}/${a}⌋ + ⌊${N}/${b}⌋ − ⌊${N}/${l}⌋ = ${Math.floor(N / a)} + ${Math.floor(N / b)} − ${Math.floor(N / l)} = ${ans}` }; }
      const n = U.ri(5, 30);
      return { text: `${n} mensen geven elkaar allemaal één keer een hand. Hoeveel handdrukken?`, ans: n * (n - 1) / 2, fmt: 'int', wrong: [n * (n - 1), n * n / 2, (n - 1) * (n - 2) / 2],
        trick: 'Paren tellen', formula: 'C(n,2) = n(n−1)/2', explain: `${n} × ${n - 1} / 2 = ${n * (n - 1) / 2}` };
    },
    infoBayes() {
      const v = U.ri(0, 3);
      if (v === 0) { const k = U.ri(1, 4), m = U.pick([2, 3]); // m munten: 1 dubbele kop, m-1 eerlijk
        const lr = 2 ** k, post = new F(lr, lr + (m - 1)), next = post.add(new F(1, 1).sub(post).mul(new F(1, 2)));
        const askNext = Math.random() < .4;
        return { text: `Een zak bevat ${m - 1} eerlijke munt${m > 2 ? 'en' : ''} en 1 munt met twee keer kop. Je pakt er willekeurig één en gooit <b>${k}× kop</b>. ${askNext ? 'Kans op <b>kop bij de volgende worp</b>?' : 'Kans dat je de <b>dubbele munt</b> hebt?'}`,
          ans: askNext ? next : post, wrong: askNext ? [post, new F(1, 2), new F(3, 4), next.add(new F(1, 20))] : [new F(1, m), new F(1, 2), new F(lr - 1, lr), new F(lr, lr + m)],
          trick: 'Bayes in odds-vorm', formula: 'posterior odds = prior odds × likelihood ratio',
          explain: `prior 1 : ${m - 1}, likelihood ratio 1 : (1/2)<sup>${k}</sup> = ${lr}, posterior ${lr} : ${m - 1} → P(dubbel) = ${post}${askNext ? `; P(kop) = ${post} × 1 + ${new F(1, 1).sub(post)} × 1/2 = ${next}` : ''}` }; }
      if (v === 1) { const which = U.pick(['minstens één', 'de oudste']);
        const ans = which === 'de oudste' ? new F(1, 2) : new F(1, 3);
        return { text: `Een gezin heeft twee kinderen. Je hoort dat <b>${which}</b> een jongen is. Kans op twee jongens?`, ans, wrong: [which === 'de oudste' ? new F(1, 3) : new F(1, 2), new F(1, 4), new F(2, 3)],
          trick: 'Uitkomstruimte opschrijven (hoe ontstond de informatie?)', formula: '{JJ, JM, MJ, MM} en schrap wat niet kan', explain: which === 'de oudste' ? 'Over de oudste weet je alles; de jongste is 50/50: 1/2' : 'Over: JJ, JM, MJ → 1 van de 3 = 1/3 (niet 1/2!)' }; }
      if (v === 2) { const p = U.pick([1, 2, 5, 10]), s = U.pick([90, 95, 99]), f = U.pick([1, 5, 10]);
        const post = new F(p * s, p * s + (100 - p) * f);
        return { text: `${p}% van de traders heeft voorkennis. Een alarm gaat af bij ${s}% van hen en bij ${f}% van de anderen. Het alarm gaat af. Kans op voorkennis?`, ans: post, wrong: [new F(s, 100), new F(p, 100), new F(100 - f, 100), new F(1, 2)],
          trick: 'Bayes in odds-vorm', formula: 'posterior odds = prior odds × P(B|A)/P(B|Aᶜ)', explain: `prior ${p} : ${100 - p}, LR ${s}/${f} → ${p * s} : ${(100 - p) * f} → ${post} ≈ ${U.round(100 * post.v, 1)}%` }; }
      return { text: `Monty Hall met 3 deuren: je kiest deur 1, de host (die weet waar de auto staat) opent een lege deur. Kans op de auto als je <b>wisselt</b>?`, ans: new F(2, 3), wrong: [new F(1, 2), new F(1, 3), new F(3, 4)],
        trick: 'Monty Hall: de host gebruikt informatie', formula: 'P(winst bij wisselen) = P(eerste keuze fout) = 2/3', explain: 'Je eerste keuze is fout met kans 2/3; dan wijst de host je precies de auto aan.' };
    },
    stopping() {
      const v = U.ri(0, 3);
      if (v === 0) { const n = U.ri(2, 4); let E = 0.5; const st = ['0.5']; for (let i = 1; i < n; i++) { E = (1 + E * E) / 2; st.push(U.round(E, 3)); }
        return { text: `Je trekt een getal uniform op [0, 1] en krijgt het uitbetaald. Je mag in totaal <b>${n} keer trekken</b> (na elke trekking stoppen of opnieuw; de laatste telt). Waarde van het spel?`, ans: E, fmt: 'dec3', wrong: [0.5, n / (n + 1), E + 0.05, 0.75],
          trick: 'Backward induction (optimal stopping)', formula: 'drempel = v, nieuwe waarde = (1 + v²)/2', explain: `${st.join(' → ')}` }; }
      if (v === 1) { const c = U.pick([0.5, 1, 1.5]); const cont = 3.5 - c; const keep = [1, 2, 3, 4, 5, 6].filter(x => x >= cont);
        const E = (keep.reduce((s, x) => s + x, 0) + (6 - keep.length) * cont) / 6;
        return { text: `Je krijgt het aantal ogen van een worp in euro. Voor <b>€${U.m(c)}</b> mag je één keer opnieuw gooien. Wat is het spel waard?`, ans: E, fmt: 'dec', wrong: [3.5, 4.25, E + 0.25, 4.25 - c],
          trick: 'Backward induction: houd wat meer waard is dan doorgaan', formula: 'doorgaan = 3.5 − kosten; houd worp ≥ die waarde', explain: `doorgaan is ${U.m(cont)} waard; houd ${keep.join(', ')}: (${keep.join(' + ')} + ${6 - keep.length} × ${U.m(cont)}) / 6 = ${U.round(E, 3)}` }; }
      if (v === 2) { const r = U.ri(1, 3), b = U.ri(1, 3);
        const memo = {}; const V = (r, b) => { if (r === 0) return 0; if (b === 0) return r; const k = r + ',' + b; if (k in memo) return memo[k]; const e = r / (r + b) * (1 + V(r - 1, b)) + b / (r + b) * (-1 + V(r, b - 1)); return memo[k] = Math.max(0, e); };
        const ans = V(r, b);
        return { text: `Een stapel met ${r} rode (+€1) en ${b} zwarte (−€1) kaarten, geschud. Je draait kaarten om en mag <b>na elke kaart stoppen</b>. Wat is het spel waard bij optimaal spelen?`, ans, fmt: 'dec', wrong: [Math.max(0, r - b), r / (r + b), ans + 0.25, 0.5],
          trick: 'Waarde van een stopoptie (backward induction)', formula: 'V(r,b) = max(0, r/(r+b)·(1 + V(r−1,b)) + b/(r+b)·(−1 + V(r,b−1)))', explain: `zonder stoprecht is de EV ${r - b}; met stoprecht ${U.round(ans, 3)}. Het verschil is de waarde van de optie.` }; }
      const n = U.pick([2, 3]); const vals = { 2: 4.25, 3: 14 / 3 };
      return { text: `Je gooit een dobbelsteen en krijgt de laatste worp in euro. Je mag <b>${n} keer</b> gooien in totaal. Wat is het spel waard?`, ans: vals[n], fmt: 'dec', wrong: [3.5, 4.5, 5, n === 2 ? 14 / 3 : 4.25],
        trick: 'Backward induction', formula: 'E₁ = 3.5, E₂ = 4.25, E₃ = 4.67', explain: n === 2 ? 'houd 4, 5, 6: 3/6 × 5 + 3/6 × 3.5 = 4.25' : 'houd 5, 6: 2/6 × 5.5 + 4/6 × 4.25 = 4.67' };
    },
    oddsBet() {
      const v = U.ri(0, 3);
      const evs = [['som 11 met twee stenen', 2], ['som 7 met twee stenen', 6], ['dubbel zes', 1], ['een 6 met één steen', 6], ['som minstens 10', 6], ['een dubbel', 6]];
      if (v <= 1) { const [d, c] = U.pick(evs); const tot = c === 6 && d.includes('één') ? 6 : 36; const p = new F(c === 6 && d.includes('één') ? 1 : c, tot);
        const fair = (1 - p.v) / p.v, b = Math.max(1, Math.round(fair + U.pick([-3, -2, -1, 1, 2, 3, 5])));
        const ev = p.v * b - (1 - p.v);
        return { text: `Iemand biedt je <b>${b} tegen 1</b> op "${d}" (inzet €1: winst €${b} of verlies €1). Wat is je verwachte winst per euro?`, ans: ev, fmt: 'eur', wrong: [-ev, p.v * b, (b - fair) / tot, ev + 0.1],
          trick: '“1 tegen x”-bets: EV per euro', formula: 'E = p·b − (1 − p); fair odds = (1 − p)/p', explain: `p = ${p}, fair odds ${U.fmt(U.round(fair, 2))} tegen 1. E = ${p} × ${b} − ${new F(1, 1).sub(p)} = ${U.m(U.round(ev, 3))} → ${ev > 0 ? 'nemen' : 'laten liggen'}` }; }
      if (v === 2) { const b = U.pick([1, 2, 3, 4, 5, 9, 19]);
        return { text: `Een bookmaker quoteert <b>${b} tegen 1</b>. Wat is de impliciete kans?`, ans: new F(1, b + 1), wrong: [new F(1, b), new F(b, b + 1), new F(1, b + 2)],
          trick: 'Odds naar impliciete kans', formula: 'b tegen 1 ⇒ p = 1/(b + 1); decimale odds d ⇒ p = 1/d', explain: `1 / (${b} + 1) = ${new F(1, b + 1)}` }; }
      const d = U.pick([1.25, 1.5, 2, 2.5, 4, 5, 1.6, 3.2]);
      return { text: `Decimale odds <b>${d}</b> (totale uitbetaling per €1 inzet). Impliciete kans in %?`, ans: 100 / d, fmt: 'pct', wrong: [100 / (d + 1), d * 10, 100 - 100 / d],
        trick: 'Odds naar impliciete kans', formula: 'decimale odds d ⇒ p = 1/d', explain: `1 / ${d} = ${U.round(100 / d, 1)}%` };
    },
    kelly() {
      const p = U.pick([0.55, 0.6, 0.65, 0.7, 0.4, 0.3, 0.5]), b = U.pick([1, 1, 2, 3]);
      const f = p - (1 - p) / b;
      if (f <= 0) return null;
      return { text: `Winkans ${p * 100}%, uitbetaling <b>${b} tegen 1</b>. Welk deel van je kapitaal zet je in volgens <b>Kelly</b> (in %)?`, ans: 100 * f, fmt: 'pct', wrong: [100 * p, 100 * (2 * p - 1), 100 * f / 2, 100 * (p * b - (1 - p))],
        trick: 'Kelly-criterium', formula: 'f* = (b·p − (1 − p)) / b = p − (1 − p)/b', explain: `${p} − ${U.r(1 - p)}/${b} = ${U.round(f, 4)} → ${U.round(100 * f, 1)}% (traders nemen vaak half-Kelly: ${U.round(50 * f, 1)}%)` };
    },
    gameTheory() {
      const v = U.ri(0, 4);
      if (v === 0) { const P = U.pick([60, 80, 100, 120]), B = U.pick([0.5, 0.75, 1, 2]) * P;
        const f = new F(B, P + 2 * B);
        return { text: `Pot €${P}, jij bet €${B} op de river. Welk deel van je bets mag een <b>bluf</b> zijn zodat je tegenstander onverschillig is om te callen?`, ans: f, wrong: [new F(B, P + B), new F(P, P + B), new F(1, 2), new F(B, P)],
          trick: 'Bluf-aandeel', formula: 'bluf = B / (P + 2B)', explain: `${B} / (${P} + ${2 * B}) = ${f}` }; }
      if (v === 1) { const P = U.pick([60, 80, 100, 120]), B = U.pick([0.5, 0.75, 1, 2]) * P; const f = new F(P, P + B);
        return { text: `Pot €${P}, je tegenstander bet €${B}. Hoe vaak moet je minstens doorgaan (call/raise) om niet uitgebuit te worden? (<b>MDF</b>)`, ans: f, wrong: [new F(B, P + 2 * B), new F(B, P + B), new F(1, 2), new F(P, P + 2 * B)],
          trick: 'Minimum defence frequency', formula: 'MDF = P / (P + B)', explain: `${P} / (${P} + ${B}) = ${f}` }; }
      if (v === 2) { const a = U.ri(1, 4), b = U.ri(1, 4), c = U.ri(1, 3); // jij kiest A/B; geraden → jij betaalt c; fout bij A: +a; fout bij B: +b
        const q = new F(c + b, a + b + 2 * c); const val = q.mul(a).sub(new F(1, 1).sub(q).mul(c));
        return { text: `Jij kiest A of B, de tegenstander raadt. Geraden: jij betaalt €${c}. Fout geraden bij A: jij krijgt €${a}; bij B: €${b}. Met welke kans speel je <b>A</b> in evenwicht?`, ans: q, wrong: [new F(1, 2), new F(a, a + b), new F(b, a + b), new F(c, a + c)],
          trick: 'Indifferentieprincipe (gemengde strategie)', formula: 'kies q zodat de tegenstander onverschillig is: −c·q + b(1−q) = a·q − c(1−q)', explain: `−${c}q + ${b}(1 − q) = ${a}q − ${c}(1 − q) ⇒ q = (${b} + ${c}) / (${a} + ${b} + ${2 * c}) = ${q}; waarde ${val} per ronde` }; }
      if (v === 3) { const outs = U.ri(4, 15), two = Math.random() < .5;
        const exact = two ? 1 - (47 - outs) * (46 - outs) / (47 * 46) : outs / 46;
        return { text: `Je hebt <b>${outs} outs</b> ${two ? 'na de flop (turn én river nog te komen)' : 'op de turn (alleen de river nog)'}. Schat je winkans in % (vuistregel).`, ans: outs * (two ? 4 : 2), fmt: 'pct', tolPct: 3, wrong: [outs * (two ? 2 : 4), outs * 3, 100 * outs / 52],
          trick: 'Regel van 2 en 4', formula: 'winkans ≈ outs × 2% (één kaart) of × 4% (twee kaarten)', explain: `${outs} × ${two ? 4 : 2}% = ${outs * (two ? 4 : 2)}% (exact ${U.round(100 * exact, 1)}%)` }; }
      const pot = U.pick([80, 100, 150, 200]), bet = U.pick([20, 40, 50, 100]), eq = U.pick([20, 25, 30, 35, 40]);
      const ev = eq / 100 * (pot + bet) - (1 - eq / 100) * bet;
      return { text: `Pot €${pot}, tegenstander zet €${bet} in. Je schat je winkans op ${eq}%. Wat is de <b>EV van callen</b>?`, ans: ev, fmt: 'eur', wrong: [eq / 100 * pot - bet, -ev, eq / 100 * (pot + 2 * bet) - bet],
        trick: 'Pot odds en EV van een call', formula: 'EV = p·(pot + bet) − (1 − p)·call; benodigde equity = c / (P + c)', explain: `${eq / 100} × ${pot + bet} − ${U.r(1 - eq / 100)} × ${bet} = ${U.m(U.round(ev, 2))}; benodigd ${U.round(100 * bet / (pot + 2 * bet), 1)}% → ${ev > 0 ? 'call' : 'fold'}` };
    },
    distributions() {
      const v = U.ri(0, 5);
      if (v === 0) { const n = U.pick([10, 20, 50, 100, 200]), p = U.pick([0.1, 0.2, 0.25, 0.5, 0.3]); const askVar = Math.random() < .5;
        return { text: `X ~ Binomiaal(n = ${n}, p = ${p}). ${askVar ? '<b>Var(X)</b>' : '<b>E[X]</b>'}?`, ans: askVar ? n * p * (1 - p) : n * p, fmt: 'dec', wrong: askVar ? [n * p, Math.sqrt(n * p * (1 - p)), n * p * p] : [n * (1 - p), n * p * (1 - p), p],
          trick: 'Binomiaal', formula: 'E = np, Var = np(1 − p)', explain: askVar ? `${n} × ${p} × ${U.r(1 - p)} = ${U.fmt(U.r(n * p * (1 - p)))}` : `${n} × ${p} = ${U.fmt(U.r(n * p))}` }; }
      if (v === 1) { const p = U.pick([new F(1, 2), new F(1, 3), new F(1, 4), new F(1, 6), new F(1, 10)]); const askVar = Math.random() < .5; const vv = new F(1, 1).sub(p).div(p.mul(p));
        return { text: `Je probeert tot je eerste succes (kans ${p} per poging). ${askVar ? '<b>Variantie</b> van het aantal pogingen' : '<b>Verwacht</b> aantal pogingen'}?`, ans: askVar ? vv.v : 1 / p.v, fmt: 'dec', wrong: askVar ? [1 / p.v, 1 / (p.v * p.v), (1 - p.v) / p.v] : [1 / p.v - 1, 1 / p.v + 1, 2 / p.v],
          trick: 'Geometrische verdeling', formula: 'E = 1/p, Var = (1 − p)/p²', explain: askVar ? `(1 − ${p}) / (${p})² = ${vv}` : `1 / ${p} = ${p.d / p.n}` }; }
      if (v === 2) { const l = U.pick([2, 3, 4, 5, 9, 16]);
        return { text: `Het aantal orders per minuut is Poisson met λ = ${l}. <b>Standaardafwijking</b>?`, ans: Math.sqrt(l), fmt: 'dec', wrong: [l, l / 2, l * l],
          trick: 'Poisson', formula: 'E = Var = λ', explain: `Var = ${l}, sd = √${l} = ${U.round(Math.sqrt(l), 3)}` }; }
      if (v === 3) { const a = U.ri(0, 10), b = a + U.pick([2, 4, 6, 12]); const askVar = Math.random() < .5;
        return { text: `X uniform op [${a}, ${b}]. ${askVar ? '<b>Var(X)</b>' : '<b>E[X]</b>'}?`, ans: askVar ? (b - a) ** 2 / 12 : (a + b) / 2, fmt: 'dec', wrong: askVar ? [(b - a) / 12, (b - a) ** 2 / 4, (b - a) / Math.sqrt(12)] : [(b - a) / 2, b / 2, a + b],
          trick: 'Uniforme verdeling', formula: 'E = (a + b)/2, Var = (b − a)²/12', explain: askVar ? `${(b - a)}² / 12 = ${U.fmt(U.round((b - a) ** 2 / 12, 3))}` : `(${a} + ${b}) / 2 = ${(a + b) / 2}` }; }
      if (v === 4) { const l = U.pick([2, 4, 5, 10, 0.5]);
        return { text: `Wachttijd is exponentieel met rate λ = ${l} per minuut. <b>Verwachte</b> wachttijd in minuten?`, ans: 1 / l, fmt: 'dec', wrong: [l, 1 / (l * l), l / 2],
          trick: 'Exponentiële verdeling', formula: 'E = 1/λ, Var = 1/λ²', explain: `1 / ${l} = ${U.fmt(1 / l)}` }; }
      const k = U.pick([1, 2, 3]), side = U.pick(['binnen', 'boven']);
      const ans = side === 'binnen' ? { 1: 68, 2: 95, 3: 99.7 }[k] : { 1: 16, 2: 2.5, 3: 0.15 }[k];
      return { text: `X is normaal verdeeld. Kans (in %) dat X <b>${side === 'binnen' ? `binnen ±${k}σ` : `meer dan ${k}σ boven`}</b> het gemiddelde ligt?`, ans, fmt: 'pct', wrong: side === 'binnen' ? [50, 90, 99, 75].filter(x => x !== ans) : [5, 32, 1, 10].filter(x => x !== ans),
        trick: 'Normale verdeling: 68 / 95 / 99.7', formula: '±1σ: 68%, ±2σ: 95%, ±3σ: 99.7%; één staart = helft van de rest', explain: side === 'binnen' ? `±${k}σ ≈ ${ans}%` : `(100 − ${{ 1: 68, 2: 95, 3: 99.7 }[k]}) / 2 = ${ans}%` };
    },
    statistics() {
      const v = U.ri(0, 3);
      if (v === 0) { const s = U.pick([10, 20, 30, 5, 12]), n = U.pick([4, 16, 25, 100, 400, 9, 36]);
        return { text: `σ = ${s}, steekproef van n = ${n}. <b>Standaardfout</b> van het gemiddelde?`, ans: s / Math.sqrt(n), fmt: 'dec', wrong: [s / n, s * Math.sqrt(n), s * s / n],
          trick: 'Standaardfout', formula: 'SE = σ / √n', explain: `${s} / √${n} = ${s} / ${Math.sqrt(n)} = ${U.fmt(U.round(s / Math.sqrt(n), 3))}` }; }
      if (v === 1) { const s = U.pick([10, 20, 15, 8]), n = U.pick([4, 16, 25, 100, 64]), m = U.ri(40, 120);
        const h = 1.96 * s / Math.sqrt(n);
        return { text: `Gemiddelde ${m}, σ = ${s}, n = ${n}. Wat is de <b>bovengrens</b> van het 95%-betrouwbaarheidsinterval?`, ans: m + h, fmt: 'dec', wrong: [m + 1.96 * s, m + s / Math.sqrt(n), m + 2.58 * s / Math.sqrt(n)],
          trick: '95%-betrouwbaarheidsinterval', formula: 'X̄ ± 1.96 · σ/√n', explain: `${m} + 1.96 × ${s}/${Math.sqrt(n)} = ${m} + ${U.round(h, 3)} = ${U.round(m + h, 3)}` }; }
      if (v === 2) { const mu = U.ri(10, 50), s = U.pick([4, 6, 8, 10]), n = U.pick([16, 25, 36, 64]), d = U.pick([1, 1.5, 2, 3]);
        const t = d / (s / Math.sqrt(n));
        return { text: `H₀: μ = ${mu}. Steekproef n = ${n}, X̄ = ${mu + d}, s = ${s}. <b>t-statistiek</b>?`, ans: t, fmt: 'dec', wrong: [d / s, d * Math.sqrt(n), t / 2],
          trick: 't-toets', formula: 't = (X̄ − μ₀) / (s/√n)', explain: `${d} / (${s}/${Math.sqrt(n)}) = ${U.round(t, 3)}` }; }
      const a = U.pick([1, 2, 3]), b = U.pick([1, -1, 2, -2]), vx = U.pick([1, 4, 9]), vy = U.pick([1, 4, 9]), c = U.pick([0, 1, -1, 2]);
      const ans = a * a * vx + b * b * vy + 2 * a * b * c;
      if (ans <= 0) return null;
      return { text: `Var(X) = ${vx}, Var(Y) = ${vy}, Cov(X,Y) = ${c}. Wat is <b>Var(${a === 1 ? '' : a}X ${b > 0 ? '+' : '−'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}Y)</b>?`, ans, fmt: 'int', wrong: [a * vx + Math.abs(b) * vy, a * a * vx + b * b * vy, a * a * vx + b * b * vy - 2 * a * b * c],
        trick: 'Variantie van een lineaire combinatie', formula: 'Var(aX + bY) = a²Var(X) + b²Var(Y) + 2ab·Cov(X,Y)', explain: `${a * a}·${vx} + ${b * b}·${vy} + 2·${a}·${U.p(b)}·${U.p(c)} = ${ans}` };
    },
    geometric() {
      const v = U.ri(0, 4);
      if (v === 0) return { text: 'X en Y uniform op [0, 1]. Kans dat <b>X² + Y² &lt; 1</b>?', ans: Math.PI / 4, fmt: 'dec3', wrong: [0.5, 0.75, Math.PI / 2 - 0.8, 2 / 3],
        trick: 'Meetkundige kans: teken het eenheidsvierkant', formula: 'oppervlakte kwartcirkel = π/4', explain: 'π/4 ≈ 0.785' };
      if (v === 1) return { text: 'Een stok wordt op <b>twee</b> willekeurige punten gebroken. Kans dat de drie stukken een <b>driehoek</b> vormen?', ans: new F(1, 4), wrong: [new F(1, 2), new F(1, 3), new F(1, 8)],
        trick: 'Meetkundige kans', formula: 'elk stuk < 1/2 ⇒ oppervlakte 1/4', explain: 'Geen stuk mag langer dan 1/2 zijn; dat is 1/4 van het vierkant.' };
      if (v === 2) { const n = U.ri(2, 5), t = U.pick([new F(1, 2), new F(2, 3), new F(3, 4), new F(1, 3)]);
        return { text: `${n} getallen uniform op [0, 1]. Kans dat het <b>maximum kleiner dan ${t}</b> is?`, ans: t.pow(n), wrong: [t, t.mul(n > 1 ? new F(1, n) : 1), new F(1, 1).sub(t.pow(n))],
          trick: 'Maximum: alle getallen onder de grens', formula: 'P(max < t) = tⁿ', explain: `(${t})<sup>${n}</sup> = ${t.pow(n)}` }; }
      if (v === 3) { const t = U.pick([new F(1, 2), new F(1, 3), new F(1, 4), new F(1, 10)]); const a = new F(1, 1).sub(new F(1, 1).sub(t).pow(2));
        return { text: `X en Y uniform op [0, 1]. Kans dat <b>|X − Y| &lt; ${t}</b>? (twee mensen spreken af, wachten ${t} uur)`, ans: a, wrong: [t, t.mul(2), new F(1, 1).sub(t).pow(2)],
          trick: 'Meetkundige kans: band rond de diagonaal', formula: 'P(|X − Y| < t) = 1 − (1 − t)²', explain: `1 − (${new F(1, 1).sub(t)})² = ${a}` }; }
      return { text: 'Je trekt X uniform op [0, 1], daarna Y uniform op [0, X]. <b>E[Y]</b>?', ans: new F(1, 4), wrong: [new F(1, 2), new F(1, 3), new F(1, 6)],
        trick: 'Herhaalde verwachting', formula: 'E[Y] = E[E[Y | X]] = E[X/2]', explain: 'E[X/2] = 1/4' };
    },
    diceFacts() {
      const v = U.ri(0, 3);
      if (v === 0) { const mx = Math.random() < .5; return { text: `Je gooit twee dobbelstenen. Verwachting van het <b>${mx ? 'maximum' : 'minimum'}</b>?`, ans: mx ? 161 / 36 : 91 / 36, fmt: 'dec', wrong: mx ? [4.5, 4, 5] : [2.5, 2, 3],
        trick: 'Max/min van dobbelstenen', formula: 'P(max ≤ k) = k²/36; E[max] = 161/36, E[min] = 7 − E[max]', explain: mx ? 'Σ k·(2k−1)/36 = 161/36 ≈ 4.47' : '7 − 161/36 = 91/36 ≈ 2.53' }; }
      if (v === 1) { const s = U.ri(2, 12); return { text: `Twee dobbelstenen. Kans op som <b>${s}</b>?`, ans: new F(6 - Math.abs(s - 7), 36), wrong: [new F(1, 11), new F(s - 1, 36), new F(7 - Math.abs(s - 7), 36)],
        trick: 'Formule voor de som van twee stenen', formula: 'P(S = s) = (6 − |s − 7|) / 36', explain: `(6 − |${s} − 7|) / 36 = ${6 - Math.abs(s - 7)}/36` }; }
      if (v === 2) { const n = U.ri(2, 6), sd = Math.random() < .5;
        return { text: `Som van ${n} dobbelstenen. ${sd ? '<b>Standaardafwijking</b>' : '<b>Verwachting</b>'}?`, ans: sd ? Math.sqrt(35 * n / 12) : 3.5 * n, fmt: 'dec', wrong: sd ? [35 * n / 12, Math.sqrt(35 / 12) * n, n] : [3 * n, 3.5, 4 * n],
          trick: 'Som van onafhankelijke stenen', formula: 'E = 3.5n, Var = 35n/12', explain: sd ? `√(35 × ${n} / 12) = √${U.round(35 * n / 12, 2)} ≈ ${U.round(Math.sqrt(35 * n / 12), 2)}` : `3.5 × ${n} = ${3.5 * n}` }; }
      const n = U.ri(3, 10);
      return { text: `${n} brieven worden willekeurig in ${n} geadresseerde enveloppen gestopt. Verwacht aantal brieven in de <b>juiste</b> envelop?`, ans: 1, fmt: 'int', wrong: [n / 2, 1 / n, 0.5, Math.log(n)],
        trick: 'Lineariteit van verwachting (indicatoren)', formula: 'E[Σ Iᵢ] = Σ P(i) = n × 1/n', explain: `${n} × 1/${n} = 1, ongeacht n` };
    },
    brainteaser() {
      const v = U.ri(0, 5);
      if (v === 0) { const n = U.pick([3, 5, 10, 20, 50, 100]); return { text: `Kaartentoren: 2 kaarten voor 1 verdieping, 7 voor 2 verdiepingen. Hoeveel kaarten voor <b>${n}</b> verdiepingen?`, ans: n * (3 * n + 1) / 2, fmt: 'int', wrong: [n * n * 2, 3 * n * n, n * (3 * n - 1) / 2],
        trick: 'Klein geval → patroon', formula: 'n(3n + 1) / 2', explain: `${n} × ${3 * n + 1} / 2 = ${n * (3 * n + 1) / 2}` }; }
      if (v === 1) { const n = U.pick([50, 100, 200, 500, 1000]); return { text: `${n} lockers, allemaal dicht. Persoon k (k = 1…${n}) wisselt elke k-de locker. Hoeveel lockers staan aan het eind <b>open</b>?`, ans: Math.floor(Math.sqrt(n)), fmt: 'int', wrong: [n / 2, Math.floor(Math.sqrt(n)) + 1, n / 10],
        trick: 'Kwadraten hebben een oneven aantal delers', formula: 'aantal open = ⌊√n⌋', explain: `⌊√${n}⌋ = ${Math.floor(Math.sqrt(n))}` }; }
      if (v === 2) { const N = U.pick([36, 50, 100, 200]); let k = 1; while (k * (k + 1) / 2 < N) k++;
        return { text: `Twee eieren, een gebouw van ${N} verdiepingen. Minimum aantal worpen (worst case) om de breekverdieping te vinden?`, ans: k, fmt: 'int', wrong: [Math.ceil(Math.log2(N)), Math.ceil(Math.sqrt(N)) * 2, k + 1],
          trick: 'Afnemende stappen', formula: 'kleinste k met k(k+1)/2 ≥ N', explain: `${k}·${k + 1}/2 = ${k * (k + 1) / 2} ≥ ${N}` }; }
      if (v === 3) { const h = U.pick([12, 24, 6]); return { text: `Hoe vaak staan de grote en kleine wijzer <b>precies over elkaar</b> in ${h} uur (start niet meegeteld, eind wel)?`, ans: h * 11 / 12, fmt: 'int', wrong: [h, h - 2, h * 2],
        trick: 'Relatieve snelheid', formula: '11 keer per 12 uur', explain: `${h} × 11/12 = ${h * 11 / 12}` }; }
      if (v === 4) return { text: '25 paarden, races van 5, geen klok. Minimaal aantal races om de <b>top 3</b> te vinden?', ans: 7, fmt: 'int', wrong: [6, 8, 5],
        trick: 'Eliminatie in rondes', formula: '5 heats + race van de winnaars + finale', explain: '5 + 1 + 1 = 7' };
      const n = U.pick([9, 12, 27, 81]); const w = Math.ceil(Math.log(n) / Math.log(3)) + (n === 12 ? 0 : 0);
      return { text: `${n} munten, één is ${n === 12 ? 'afwijkend (zwaarder óf lichter)' : 'zwaarder'}. Minimum aantal wegingen met een balans?`, ans: n === 12 ? 3 : w, fmt: 'int', wrong: [Math.ceil(Math.log2(n)), (n === 12 ? 3 : w) + 1, 2].filter(x => x !== (n === 12 ? 3 : w)),
        trick: 'Drie groepen per weging', formula: 'elke weging heeft 3 uitkomsten: 3ᵏ ≥ aantal mogelijkheden', explain: n === 12 ? '24 mogelijkheden ≤ 27 = 3³ → 3 wegingen (drie groepen van 4)' : `3<sup>${w}</sup> = ${3 ** w} ≥ ${n} → ${w}` };
    },
  },
  labels: { diceSum: 'Dobbelsteensommen', atLeastOne: 'Minstens één', coins: 'Munten', cards: 'Kaarten', urn: 'Vaas/ballen', bayes: 'Bayes', evMax: 'E[maximum]', evReroll: 'Herworpen (EV)', betEV: 'Bets (EV)', waitTime: 'Wachttijden', ruin: 'Gambler’s ruin', fairOdds: 'Eerlijke odds', condDice: 'Voorwaardelijk', linearity: 'Lineariteit', poker: 'Poker & pot odds', monty: 'Monty Hall', firstTo: 'Wie wint eerst', uniform: 'Uniforme verdeling', variance: 'Variantie & sd', birthday: 'Verjaardagsprobleem', wald: 'Wald / stoppen', diceAdv: 'Drie stenen & maximum',
    combi: 'Combinatoriek (C(n,k), anagrammen, stars & bars)', infoBayes: 'Bayes & informatie (munten, kinderen)', stopping: 'Optimal stopping & stopoptie', oddsBet: 'Odds & “1 tegen x”-bets',
    kelly: 'Kelly-inzet', gameTheory: 'Speltheorie & poker (bluf, MDF, outs)', distributions: 'Verdelingen (E en Var)', statistics: 'Statistiek (SE, CI, t)', geometric: 'Meetkundige kans', diceFacts: 'Dobbelsteenfeiten & lineariteit', brainteaser: 'Brainteasers' },
  // Truc/formule per onderwerp (als de generator er zelf geen meegeeft)
  tricks: {
    diceSum: ['Tellen op 36 uitkomsten', 'P(S = s) = (6 − |s − 7|) / 36'],
    atLeastOne: ['Complement', 'P(minstens één) = 1 − P(geen enkele)'],
    coins: ['Binomiaal tellen', 'P(k kop) = C(n,k) / 2ⁿ'],
    cards: ['Zonder terugleggen: kansen vermenigvuldigen', 'P(A ∩ B) = P(A) · P(B | A)'],
    urn: ['Hypergeometrisch tellen', 'C(r,k)·C(b,m−k) / C(n,m)'],
    bayes: ['Bayes in odds-vorm', 'posterior odds = prior odds × likelihood ratio'],
    evMax: ['Verwachting via staartkansen', 'E[max] = Σ P(max ≥ m)'],
    evReroll: ['Backward induction', 'houd een worp als die meer is dan de waarde van doorgaan'],
    betEV: ['EV in drie stappen', 'E[X] = Σ xᵢ·P(xᵢ) − prijs; let op E[g(X)] ≠ g(E[X])'],
    waitTime: ['Wachttijden (geometrisch / Markov)', 'E = 1/p; patronen: E₀ = 1 + Σ P(s→s′)·E_s′'],
    ruin: ['Gambler’s ruin', 'P(bereik N) = k/N, E[duur] = k(N − k)'],
    fairOdds: ['Eerlijke odds', 'fair odds = (1 − p)/p tegen 1'],
    condDice: ['Voorwaardelijke kans: verklein de uitkomstruimte', 'P(A | B) = #(A en B) / #B'],
    linearity: ['Lineariteit van verwachting', 'E[X₁ + … + Xₙ] = Σ E[Xᵢ], ook bij afhankelijkheid'],
    poker: ['Poker: tellen en pot odds', 'benodigde equity = c / (P + c)'],
    monty: ['Monty Hall', 'wisselen wint = P(eerste keuze fout) × 1/(overige dichte deuren)'],
    firstTo: ['Om de beurt: meetkundige reeks', 'P(A) = p / (1 − (1 − p)²)'],
    uniform: ['Uniform op [0,1]: teken het vierkant', 'E[max] = n/(n+1), E[min] = 1/(n+1), E|X−Y| = 1/3'],
    variance: ['Variantieregels', 'Var(aX + b) = a²Var(X); onafhankelijk: varianties tellen op'],
    birthday: ['Complement (verjaardagsprobleem)', '1 − d(d−1)…(d−k+1)/dᵏ'],
    wald: ['Wald: E[som] = E[N] · E[X]', 'E[Σ Xᵢ] = E[N] · E[X]'],
    diceAdv: ['Tellen / max via kwadraten', 'P(max = m) = (m² − (m−1)²)/36'],
  },

  label(x, fmt) {
    if (x instanceof F) return x.toString();
    if (fmt === 'pct') return U.round(x, 1) + '%';
    if (fmt === 'int') return U.fmt(U.round(x, 2));
    if (fmt === 'eur') return (x < 0 ? '−€' : '€') + Math.abs(U.round(x, 2)).toFixed(2);
    if (fmt === 'odds') return U.fmt(U.round(x, 2)) + ' : 1';
    if (fmt === 'dec3') return U.fmt(U.round(x, 3));
    return U.fmt(U.round(x, 2));
  },
  gen(cats, form = 'mc') {
    let g;
    for (let i = 0; i < 20 && !g; i++) { const c = U.pick(cats); g = Prob.gens[c](); if (g) g._cat = c; }
    if (!g) return null;
    const lab = x => Prob.label(x, g.fmt);
    const tk = Prob.tricks[g._cat] || [];
    const tr = { trick: g.trick || tk[0], formula: g.formula || tk[1] };
    if (form === 'type') {
      const q = { text: g.text, long: true, explain: g.explain, answerLabel: lab(g.ans), inputMode: 'text', ...tr };
      if (g.ans instanceof F) { q.ansF = g.ans; q.answerLabel = `${g.ans} (≈ ${U.round(g.ans.v, 4)})`; q.sub = 'breuk (bijv. 5/36) of decimaal (3 decimalen)'; }
      else if (g.fmt === 'pct') { q.answer = g.ans; q.tol = g.tolPct || 0.6; q.sub = 'in procenten (bijv. 15.5)'; }
      else { q.answer = g.ans; q.tol = Math.max(0.011, Math.abs(g.ans) * 0.005); q.sub = g.fmt === 'odds' ? 'x in "x tegen 1"' : '2 decimalen'; }
      return q;
    }
    let wrongs = (g.wrong || []).map(lab);
    // extra afleiders als er te weinig unieke zijn
    const base = g.ans instanceof F ? g.ans : null;
    for (let i = 1; wrongs.length < 12 && i < 6; i++) {
      if (base) { for (const f of [new F(base.n + i, base.d), new F(Math.max(1, base.n - i), base.d), new F(base.n, base.d + i)]) if (f.v > 0 && f.v < 1) wrongs.push(f.toString()); }
      else if (g.fmt === 'int') wrongs.push(lab(Math.round(g.ans * (1 + 0.12 * i)) + (i === 1 ? 1 : 0)), lab(Math.max(0, Math.round(g.ans * (1 - 0.1 * i)) - 1)), lab(g.ans + i));
      else wrongs.push(lab(g.ans * (1 + 0.12 * i)), lab(g.ans * (1 - 0.1 * i)), lab(g.ans + i));
    }
    wrongs = U.shuffle(wrongs.slice(0, 5)).concat(wrongs.slice(5));
    const correct = lab(g.ans);
    return { text: g.text, long: true, choices: makeChoices(correct, wrongs.filter(w => w !== correct), 4), explain: g.explain, answerLabel: correct, ...tr };
  },
};

GAMES.push({
  id: 'probability',
  icon: '🎲',
  title: 'Kansen & EV',
  tag: 'Optiver Beat the Odds · SIG · Citadel · Maven',
  desc: '33 onderwerpen uit het handboek: dobbelstenen, kaarten, combinatoriek, Bayes, Markov, optimal stopping, odds en Kelly, poker en speltheorie, verdelingen, statistiek, meetkundige kans en brainteasers. Bij elke vraag zie je de truc.',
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
