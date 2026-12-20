// Groter of kleiner (Da Vinci-stijl): welke uitdrukking is groter? Snel getalgevoel.
const Cmp = {
  // Elke vorm: gen() = willekeurige uitdrukking, near(v) = uitdrukking met waarde dicht bij v. Beide: {h: html, v: waarde}
  forms: {
    mul: { gen: () => { const a = U.ri(11, 99), b = U.ri(11, 99); return { h: `${a} × ${b}`, v: a * b }; },
      near: v => { const a = U.ri(3, 99), b = Math.round(v / a); return b >= 2 && b <= 999 ? { h: `${a} × ${b}`, v: a * b } : null; } },
    frac: { gen: () => { const b = U.ri(3, 19), a = U.ri(1, 3 * b); return { h: `${a}/${b}`, v: a / b }; },
      near: v => { const b = U.ri(3, 29), a = Math.round(v * b); return a > 0 && a < 2000 && U.gcd(a, b) === 1 ? { h: `${a}/${b}`, v: a / b } : null; } },
    dec: { gen: () => { const x = U.ri(101, 999) / 100; return { h: U.fmt(x), v: x }; },
      near: v => { const x = U.round(v * (1 + (Math.random() - .5) * .06), v < 10 ? 2 : v < 100 ? 1 : 0); return x > 0 ? { h: U.fmt(x), v: x } : null; } },
    sq: { gen: () => { const a = U.ri(13, 40); return { h: `${a}²`, v: a * a }; },
      near: v => { const a = Math.round(Math.sqrt(v)); return a >= 2 && a <= 120 ? { h: `${a}²`, v: a * a } : null; } },
    sqrt: { gen: () => { const n = U.ri(10, 500); return Number.isInteger(Math.sqrt(n)) ? null : { h: `√${n}`, v: Math.sqrt(n) }; },
      near: v => { const n = Math.round(v * v + U.ri(-3, 3)); return n > 1 && n < 50000 && !Number.isInteger(Math.sqrt(n)) ? { h: `√${n}`, v: Math.sqrt(n) } : null; } },
    pct: { gen: () => { const p = U.ri(2, 19) * 5, n = U.ri(5, 99) * 10; return { h: `${p}% van ${n}`, v: p * n / 100 }; },
      near: v => { const p = U.pick([5, 15, 35, 45, 12.5, 65, 85, 22, 18, 33]), n = Math.round(v * 100 / p); return n > 1 ? { h: `${p}% van ${n}`, v: p * n / 100 } : null; } },
    pow: { gen: () => { const b = U.pick([2, 3, 5, 7]), e = U.ri(3, b === 2 ? 14 : 6); return { h: `${b}<sup>${e}</sup>`, v: b ** e }; },
      near: v => { const b = U.pick([2, 3, 5, 6, 7, 11]), e = Math.round(Math.log(v) / Math.log(b)); return e >= 2 && e <= 16 ? { h: `${b}<sup>${e}</sup>`, v: b ** e } : null; } },
    decmul: { gen: () => { const a = U.ri(11, 99) / 100, b = U.ri(12, 99); return { h: `${U.fmt(a)} × ${b}`, v: a * b }; },
      near: v => { const a = U.ri(11, 99) / 100, b = Math.round(v / a); return b > 1 && b < 5000 ? { h: `${U.fmt(a)} × ${b}`, v: a * b } : null; } },
    div: { gen: () => { const b = U.ri(3, 19), a = U.ri(50, 999); return { h: `${a} ÷ ${b}`, v: a / b }; },
      near: v => { const b = U.ri(3, 23), a = Math.round(v * b); return a > 1 ? { h: `${a} ÷ ${b}`, v: a / b } : null; } },
    pctmore: { gen: () => { const p = U.ri(1, 19) * 5, n = U.ri(5, 60) * 10; return { h: `${n} + ${p}%`, v: n * (1 + p / 100) }; },
      near: v => { const p = U.pick([5, 10, 15, 20, 25, 30, 40, 50]), n = Math.round(v / (1 + p / 100)); return n > 1 ? { h: `${n} + ${p}%`, v: n * (1 + p / 100) } : null; } },
    decpow: { gen: () => { const b = U.pick([1.1, 1.2, 1.5, 0.9, 1.05]), e = U.ri(2, 6); return { h: `${b}<sup>${e}</sup>`, v: b ** e }; },
      near: v => { const b = U.pick([1.1, 1.2, 1.5, 0.9, 0.8, 1.05, 2.5]), e = Math.round(Math.log(v) / Math.log(b)); return e >= 2 && e <= 9 ? { h: `${b}<sup>${e}</sup>`, v: b ** e } : null; } },
    fracof: { gen: () => { const d = U.ri(3, 12), n = U.ri(1, d - 1), x = U.ri(10, 99); return U.gcd(n, d) === 1 ? { h: `${n}/${d} van ${x}`, v: n / d * x } : null; },
      near: v => { const d = U.ri(3, 12), n = U.ri(1, d - 1), x = Math.round(v * d / n); return U.gcd(n, d) === 1 && x > 1 ? { h: `${n}/${d} van ${x}`, v: n / d * x } : null; } },
    sum: { gen: () => { const a = U.ri(100, 999), b = U.ri(100, 999); return { h: `${a} + ${b}`, v: a + b }; },
      near: v => { const a = U.ri(1, Math.max(2, Math.floor(v) - 1)), b = Math.round(v - a); return b > 0 ? { h: `${a} + ${b}`, v: a + b } : null; } },
    recip: { gen: () => { const n = U.ri(3, 30); return { h: `1/${n}`, v: 1 / n }; },
      near: v => { const n = Math.round(1 / v); return n >= 2 && n < 1000 ? { h: `1/${n}`, v: 1 / n } : null; } },
  },
  how: {
    mul: 'product: rond één factor af en corrigeer', frac: 'breuk → decimaal (breukentabel) of kruiselings', dec: 'staat er al als getal', sq: 'kwadraat: a² = (a − d)(a + d) + d²',
    sqrt: 'wortel: dichtstbijzijnde kwadraat, √(a² + r) ≈ a + r/2a', pct: 'x% van y = y% van x', pow: 'macht: exponent × log (log 2 = 0.301, log 3 = 0.477, log 5 = 0.699, log 7 = 0.845)',
    decmul: 'decimaal × getal: vanuit ½ of ¼ corrigeren', div: 'deling: rond veelvoud van de deler', pctmore: 'n + p% = n × (1 + p)', decpow: 'FOA: (1 + x)ⁿ ≈ 1 + nx + n(n−1)/2·x²',
    fracof: 'eerst delen, dan vermenigvuldigen', sum: 'links naar rechts optellen', recip: '1/n uit de breukentabel',
  },
  trickFor(A, B) {
    if (A.k === B.k) {
      if (A.k === 'frac') return ['Breuken kruiselings vergelijken', 'a/b > c/d ⇔ a·d > b·c'];
      if (A.k === 'pow') return ['Logaritmen voor “welke is groter?”', 'aᵇ vs cᵈ: vergelijk b·log a met d·log c'];
      if (A.k === 'sqrt') return ['Wortels: vergelijk wat eronder staat', '√a > √b ⇔ a > b'];
      if (A.k === 'recip') return ['Omgekeerde: kleinere noemer = groter', '1/a > 1/b ⇔ a < b'];
      if (A.k === 'sq') return ['Kwadraten: vergelijk de grondtallen', 'a² > b² ⇔ |a| > |b|'];
    }
    return ['Schat beide tot 2 cijfers (grootte-orde eerst)', `links: ${Cmp.how[A.k]}; rechts: ${Cmp.how[B.k]}`];
  },
  gen(maxRel) {
    const keys = Object.keys(Cmp.forms);
    if (Math.random() < 0.2) { const q = Tricks.gens[U.pick(['logs', 'crossFrac'])](); if (q) { q.sub = '<span class="kbd">←</span> / <span class="kbd">1</span> links · <span class="kbd">→</span> / <span class="kbd">2</span> rechts'; q.keys = { ArrowLeft: 0, ArrowRight: 1, '1': 0, '2': 1 }; return q; } }
    for (let t = 0; t < 500; t++) {
      const ka = U.pick(keys), A = Cmp.forms[ka].gen(); if (!A) continue; A.k = ka;
      const kb = U.pick(keys), B = Cmp.forms[kb].near(A.v); if (!B) continue; B.k = kb;
      const rel = Math.abs(A.v - B.v) / Math.max(A.v, B.v);
      if (rel < 1e-9 || rel > maxRel || A.h === B.h) continue;
      const [L, R] = Math.random() < .5 ? [A, B] : [B, A];
      const leftBig = L.v > R.v;
      return { text: 'Welke is groter?', sub: '<span class="kbd">←</span> / <span class="kbd">1</span> links · <span class="kbd">→</span> / <span class="kbd">2</span> rechts',
        choices: [{ label: L.h, correct: leftBig, key: '←' }, { label: R.h, correct: !leftBig, key: '→' }],
        keys: { ArrowLeft: 0, ArrowRight: 1, '1': 0, '2': 1 },
        trick: Cmp.trickFor(L, R)[0], formula: Cmp.trickFor(L, R)[1],
        explain: (() => {
          const base = `${L.h} = ${U.fmt(U.sig(L.v, 5))} en ${R.h} = ${U.fmt(U.sig(R.v, 5))}`;
          if (L.k === 'frac' && R.k === 'frac') { const [a, b] = L.h.split('/').map(Number), [c, d] = R.h.split('/').map(Number); return `${a} × ${d} = ${a * d} ${a * d > b * c ? '>' : '<'} ${b} × ${c} = ${b * c} (${base})`; }
          if (L.k === 'pow' && R.k === 'pow') { const lg = h => { const m = h.match(/^(\d+)<sup>(\d+)<\/sup>$/); return m ? `${m[2]} × log ${m[1]} = ${U.round(+m[2] * Math.log10(+m[1]), 3)}` : ''; }; return `${lg(L.h)} tegen ${lg(R.h)}`; }
          return base;
        })() };
    }
  },
};

GAMES.push({
  id: 'compare',
  icon: '⚖️',
  title: 'Groter of kleiner',
  tag: 'Da Vinci Numerical Quiz · getalgevoel',
  desc: 'Twee uitdrukkingen, kies de grootste. 14 vormen: breuken, wortels, machten, procenten, decimalen, groei en producten die dicht bij elkaar liggen.',
  help: 'Gebruik ← en → (of 1 en 2). Schatten mag: je hoeft niet exact te rekenen, alleen te zien welke groter is.',
  settings: [
    { key: 'time', label: 'Tijd', options: [[60, '1 min'], [120, '2 min'], [300, '5 min'], [600, '10 min (Da Vinci)']], def: 120 },
    { key: 'diff', label: 'Hoe dicht bij elkaar', options: [[0.2, 'Tot 20% (makkelijk)'], [0.08, 'Tot 8% verschil'], [0.03, 'Tot 3% (moeilijk)'], [0.01, 'Tot 1% (heel moeilijk)']], def: 0.08 },
    { key: 'neg', label: 'Fout antwoord', options: [[-1, '−1 punt'], [0, '0 punten']], def: -1 },
  ],
  label: s => `${s.time}s · ${s.diff}`,
  quiz: s => ({ totalTime: +s.time, wrong: +s.neg, gen: () => Cmp.gen(+s.diff) }),
});
