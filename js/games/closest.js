// Dichtstbijzijnde antwoord (Flow Traders-stijl): schat snel, kies de optie die het dichtst bij de echte waarde ligt.
const Closest = {
  exprs: [
    () => { const a = U.ri(110, 999) / 10, b = U.ri(11, 99) / U.pick([1, 10]); return { h: `${U.fmt(a)} × ${U.fmt(b)}`, v: a * b }; },
    () => { const a = U.ri(1000, 99999), b = U.ri(13, 97); return { h: `${a} ÷ ${b}`, v: a / b }; },
    () => { const n = U.ri(200, 20000); return { h: `√${n}`, v: Math.sqrt(n) }; },
    () => { const p = U.ri(3, 97) + U.pick([0, 0.5]), n = U.ri(100, 9999); return { h: `${p}% van ${n}`, v: p * n / 100 }; },
    () => { const a = U.ri(12, 99), b = U.ri(12, 99), c = U.ri(7, 49); return { h: `${a} × ${b} ÷ ${c}`, v: a * b / c }; },
    () => { const a = U.ri(101, 999), b = U.ri(101, 999), c = U.ri(11, 99); return { h: `${a} + ${b} × ${c}`, v: a + b * c }; },
    () => { const a = U.ri(11, 39) / 10, e = U.ri(3, 6); return { h: `${U.fmt(a)}<sup>${e}</sup>`, v: a ** e }; },
    () => { const a = U.ri(1, 9), b = U.ri(11, 99); return { h: `${a}/${b} (als decimaal)`, v: a / b }; },
    () => { const r = U.pick([3, 4, 5, 6, 7, 8, 10, 12]), n = U.ri(5, 20), P = U.pick([100, 1000, 500]); return { h: `${P} × 1.${String(r).padStart(2, '0')}<sup>${n}</sup>`, v: P * (1 + r / 100) ** n }; },
    () => { const a = U.ri(30, 99), b = U.ri(11, a - 5); return { h: `${a}² − ${b}²`, v: a * a - b * b }; },
    () => { const x = U.ri(11, 999) / 10; return { h: `√${U.fmt(x)}`, v: Math.sqrt(x) }; },
    () => { const x = U.ri(13, 97); return { h: `1 ÷ ${x}`, v: 1 / x }; },
    () => { const w = U.ri(1, 9), a = U.ri(10, 99), b = U.ri(10, 99); return { h: `gewogen gemiddelde: ${w}× ${a} en ${10 - w}× ${b}`, v: (w * a + (10 - w) * b) / 10 }; },
    () => { const a = U.ri(1000, 9999), p = U.ri(3, 47); return { h: `${a} − ${p}%`, v: a * (1 - p / 100) }; },
    () => { const a = U.ri(111, 999) / 100, b = U.ri(111, 999) / 100, c = U.ri(111, 999) / 100; return { h: `${U.fmt(a)} × ${U.fmt(b)} × ${U.fmt(c)}`, v: a * b * c }; },
    () => { const a = U.ri(2, 9) * 1000 + U.ri(0, 999), b = U.ri(150, 999); return { h: `${a} × ${b}`, v: a * b }; },
  ],
  // truc per uitdrukking (zelfde volgorde als exprs)
  tricks: [
    ['Eén factor omhoog, de ander omlaag afronden', 'a × b ≈ (a + δ)(b − ε): fouten heffen elkaar op'],
    ['Delen: rond de deler af naar een makkelijk getal', 'a / b ≈ a / (rond b), corrigeer met het % dat je afrondde'],
    ['Wortel benaderen (Newton)', '√(a² + r) ≈ a + r / 2a'],
    ['Procenten: opbouwen of omdraaien', 'x% van y = y% van x; 10% + 5% + 1%'],
    ['Eerst delen wat makkelijk deelt (hergroeperen)', 'a × b / c: kies welke deling rond uitkomt'],
    ['Volgorde van bewerkingen + afronden', 'eerst ×, dan +; rond de vermenigvuldiging af'],
    ['Machten: kwadraat van een kwadraat', 'x⁴ = (x²)², x⁵ = x⁴ · x; rond x² af'],
    ['Breuk → decimaal: noemer afronden', 'a/b ≈ a/(rond b), corrigeer omhoog als je b omhoog afrondde'],
    ['Rentegroei: Rule of 72 of FOA', '(1 + r)ⁿ ≈ e^(rn); verdubbeling na 72/r% jaar'],
    ['Verschil van kwadraten', 'a² − b² = (a + b)(a − b)'],
    ['Wortel van een decimaal', '√x: zoek het dichtstbijzijnde kwadraat, √(a² + r) ≈ a + r/2a'],
    ['1/x uit de breukentabel', '1/x ≈ 1/(rond x); 1/7 = 0.143, 1/16 = 0.0625, 1/19 ≈ 0.0526'],
    ['Gewogen gemiddelde', '(w·a + (10 − w)·b)/10 = b + w·(a − b)/10'],
    ['Korting: vermenigvuldigen met (1 − p)', 'a − p% = a × (1 − p)'],
    ['Decimalen vermenigvuldigen: eerst grootte-orde', 'rond elk getal af op 1 decimaal, check het eerste cijfer'],
    ['Groot × groot: grootte-orde en eerste cijfers', 'schrijf als a × 10ᵏ, reken met 2 significante cijfers'],
  ],
  gen(n) {
    const ei = U.ri(0, Closest.exprs.length - 1), e = Closest.exprs[ei](), tk = Closest.tricks[ei];
    const step = U.pick(Closest.steps || [0.08, 0.1, 0.12, 0.15]);
    const pos = U.ri(0, n - 1); // positie van het juiste antwoord in de oplopende lijst
    const vals = Array.from({ length: n }, (_, i) => U.sig(e.v * (1 + (i - pos) * step) * (i === pos ? 1 + (Math.random() - .5) * 0.02 : 1), 3));
    if (vals.some(v => v <= 0) || new Set(vals).size < n) return null;
    const best = vals.reduce((bi, v, i) => Math.abs(v - e.v) < Math.abs(vals[bi] - e.v) ? i : bi, 0);
    return { text: e.h + ' ≈ ?', choices: vals.map((v, i) => ({ label: U.fmt(v), correct: i === best })), trick: tk[0], formula: tk[1],
      explain: `${e.h} = ${U.fmt(U.sig(e.v, 5))}` };
  },
};

GAMES.push({
  id: 'closest',
  icon: '🎯',
  title: 'Dichtstbijzijnde antwoord',
  tag: 'Flow Traders · schatten',
  desc: 'Moeilijke sommen die je niet exact hoeft uit te rekenen: kies welk antwoord het dichtst bij de echte uitkomst ligt.',
  help: 'Kies met 1–5 of klik. Rond slim af en let op de orde van grootte.',
  settings: [
    { key: 'time', label: 'Tijd', options: [[120, '2 min'], [300, '5 min'], [600, '10 min']], def: 300 },
    { key: 'gap', label: 'Hoe ver liggen de opties uit elkaar', options: [['wide', '10–15% (normaal)'], ['tight', '4–6% (moeilijk)']], def: 'wide' },
    { key: 'n', label: 'Aantal opties', options: [[4, '4'], [5, '5']], def: 5 },
    { key: 'neg', label: 'Fout antwoord', options: [[0, '0 punten'], [-1, '−1 punt']], def: 0 },
  ],
  label: s => `${s.time}s`,
  quiz: s => { Closest.steps = s.gap === 'tight' ? [0.04, 0.05, 0.06] : [0.1, 0.12, 0.15]; return { totalTime: +s.time, wrong: +s.neg, gen: () => Closest.gen(+s.n) }; },
});
