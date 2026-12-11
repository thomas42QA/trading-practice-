// 80 in 8: snelle hoofdrekensommen (Optiver-stijl), plus varianten van Flow, Akuna, Maven, Da Vinci.
const MentalMath = {
  // Elke generator krijgt een niveau 1-3 en geeft {text, answer, ...} terug.
  gens: {
    add(l) {
      let a, b;
      if (l === 1) { a = U.ri(12, 99); b = U.ri(12, 99); }
      else if (l === 2) { a = U.ri(100, 999); b = U.ri(25, 999); }
      else { a = U.ri(1000, 9999); b = U.ri(100, 9999); }
      return { text: `${a} + ${b}`, answer: a + b };
    },
    sub(l) {
      let a, b;
      if (l === 1) { a = U.ri(30, 150); b = U.ri(11, a - 1); }
      else if (l === 2) { a = U.ri(200, 1500); b = U.ri(50, 999); }
      else { a = U.ri(1000, 9999); b = U.ri(100, 9999); }
      return { text: `${a} − ${b}`, answer: a - b };
    },
    mul(l) {
      let a, b;
      if (l === 1) { a = U.ri(12, 99); b = U.ri(3, 9); }
      else if (l === 2) { if (Math.random() < .5) { a = U.ri(12, 49); b = U.ri(11, 29); } else { a = U.ri(101, 999); b = U.ri(3, 9); } }
      else { if (Math.random() < .6) { a = U.ri(21, 99); b = U.ri(21, 99); } else { a = U.ri(101, 999); b = U.ri(11, 25); } }
      return { text: `${a} × ${b}`, answer: a * b };
    },
    div(l) {
      let b, q;
      if (l === 1) { b = U.ri(2, 9); q = U.ri(3, 30); }
      else if (l === 2) { b = U.ri(3, 25); q = U.ri(12, 99); }
      else { b = U.ri(11, 49); q = U.ri(21, 199); }
      return { text: `${b * q} ÷ ${b}`, answer: q };
    },
    decadd(l) {
      const d = l === 1 ? 1 : 2;
      const a = U.ri(10, l === 3 ? 9999 : 999) / 10 ** d, b = U.ri(10, l === 3 ? 9999 : 999) / 10 ** U.ri(1, d);
      const op = Math.random() < .5 ? '+' : '−';
      return { text: `${U.m(a)} ${op} ${U.m(b)}`, answer: U.r(op === '+' ? a + b : a - b) };
    },
    decmul(l) {
      const t = U.ri(0, l === 1 ? 1 : 3); let a, b;
      if (t === 0) { a = U.ri(11, 99) / 10; b = U.ri(3, 9); }          // 4.7 × 6
      else if (t === 1) { a = U.ri(11, 99) / 100; b = U.ri(12, 99); }  // 0.45 × 62
      else if (t === 2) { a = U.ri(11, 49) / 10; b = U.ri(11, 49) / 10; } // 2.4 × 3.1
      else { a = U.ri(101, 999) / 100; b = U.ri(11, 99) / 10; }        // 3.25 × 4.8
      return { text: `${U.m(a)} × ${U.m(b)}`, answer: U.r(a * b) };
    },
    decdiv(l) {
      const t = U.ri(0, l === 1 ? 0 : 2); let a, b;
      if (t === 0) { b = U.pick([0.2, 0.4, 0.5, 0.25, 0.3, 0.6, 0.8, 0.9, 1.5]); const q = U.ri(4, 60); a = U.r(b * q); return { text: `${U.m(a)} ÷ ${U.m(b)}`, answer: q }; }
      if (t === 1) { b = U.pick([4, 8, 16, 20, 25, 40]); const q = U.ri(5, 99) / U.pick([4, 8]); a = U.r(b * q); return { text: `${U.m(a)} ÷ ${b}`, answer: U.r(q) }; }
      b = U.ri(6, 19); const q = U.ri(11, 99) / 10; a = U.r(b * q);
      return { text: `${U.m(a)} ÷ ${b}`, answer: q };
    },
    frac(l) {
      const d = U.pick(l === 1 ? [2, 3, 4, 5, 10] : [3, 4, 5, 6, 7, 8, 9, 12, 16]);
      const n = U.ri(1, d - 1), k = U.ri(2, l === 1 ? 12 : 25), f = new F(n, d);
      return { text: `${f.html()} van ${f.d * k}`, answer: f.n * k };
    },
    fracops(l) {
      const dens = l === 1 ? [2, 3, 4, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 12];
      const a = new F(U.ri(1, 7), U.pick(dens)), b = new F(U.ri(1, 7), U.pick(dens));
      const op = U.pick(l === 1 ? ['+', '−'] : ['+', '−', '×', '÷']);
      const res = op === '+' ? a.add(b) : op === '−' ? a.sub(b) : op === '×' ? a.mul(b) : a.div(b);
      return { text: `${a.html()} ${op} ${b.html()}`, ansF: res, sub: 'als breuk (bijv. 7/12) of decimaal', answerLabel: `${res} (≈ ${U.fmt(U.round(res.v, 4))})` };
    },
    fracdec(l) {
      const dir = Math.random() < .6;
      const pool = l === 1 ? [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 8], [3, 8], [1, 10]] :
        [[1, 8], [3, 8], [5, 8], [7, 8], [1, 16], [3, 16], [5, 16], [1, 3], [2, 3], [1, 6], [5, 6], [1, 7], [1, 9], [4, 9], [1, 12], [5, 12], [7, 20], [9, 40], [3, 25], [11, 16], [1, 11], [2, 7]];
      const [n, d] = U.pick(pool); const f = new F(n, d);
      if (dir) return { text: `${f.html()} als decimaal`, answer: f.v, tol: 0.0006, answerLabel: U.fmt(U.round(f.v, 4)), sub: 'minstens 3 decimalen' };
      if (Number.isInteger(U.r(f.v * 1000))) return { text: `${U.fmt(f.v)} als breuk`, ansF: f, check: s => (U.parseFrac(s) || { eq: () => false }).eq(f) && /\//.test(s), sub: 'bijv. 3/8' };
      return { text: `${f.html()} als decimaal`, answer: f.v, tol: 0.0006, answerLabel: U.fmt(U.round(f.v, 4)) };
    },
    pct(l) {
      let p, n;
      if (l === 1) { p = U.pick([10, 20, 25, 50, 75, 5]); n = U.ri(2, 40) * 20; }
      else if (l === 2) { p = U.ri(1, 19) * 5; n = U.ri(4, 90) * 10; }
      else { p = U.pick([12.5, 17.5, 3.5, 7.5, 2.5, 37.5, 62.5, 15, 35, 45, 0.5, 1.25]); n = U.ri(8, 160) * 4; }
      return { text: `${U.m(p)}% van ${n}`, answer: U.r(p * n / 100) };
    },
    pctchange(l) {
      const a = U.pick([20, 25, 40, 50, 80, 120, 160, 200, 250, 400, 500, 800]);
      const p = U.pick(l === 1 ? [10, 20, 25, 50, -10, -20, -50] : [5, 15, 35, 12.5, 2.5, -5, -15, -12.5, -30, 60, 150]);
      const b = U.r(a * (1 + p / 100));
      if (Math.random() < .5) return { text: `Van ${a} naar ${U.m(b)}: hoeveel % verandering?`, answer: p, sub: 'daling = negatief', long: true };
      return { text: `${U.m(a)} ${p > 0 ? 'plus' : 'min'} ${U.m(Math.abs(p))}%`, answer: b };
    },
    sq(l) {
      if (l === 1) { const a = U.ri(11, 25); return { text: `${a}²`, answer: a * a }; }
      if (l === 2) { const a = U.ri(26, 99); return { text: `${a}²`, answer: a * a }; }
      const a = U.pick([U.ri(101, 125), U.ri(11, 49) / 10, U.ri(1, 9) / 100 + 1, U.ri(31, 99) * 10 + 5]);
      return { text: `${U.m(a)}²`, answer: U.r(a * a) };
    },
    sqrt(l) {
      const a = l === 1 ? U.ri(4, 20) : l === 2 ? U.ri(11, 40) : U.pick([U.ri(41, 99), U.ri(11, 30) / 10]);
      return { text: `√${U.m(U.r(a * a))}`, answer: a };
    },
    pow(l) {
      const t = U.ri(0, l === 1 ? 1 : 3);
      if (t === 0) { const e = U.ri(4, l === 1 ? 10 : 16); return { text: `2<sup>${e}</sup>`, answer: 2 ** e }; }
      if (t === 1) { const b = U.pick([3, 4, 5, 6, 7]), e = U.ri(2, b === 3 ? 6 : 4); return { text: `${b}<sup>${e}</sup>`, answer: b ** e }; }
      if (t === 2) { const b = U.pick([0.5, 0.2, 0.1, 1.1, 0.3, 1.5]), e = U.ri(2, 4); return { text: `${U.m(b)}<sup>${e}</sup>`, answer: U.r(b ** e) }; }
      const b = U.ri(11, 20); return { text: `${b}³`, answer: b ** 3 };
    },
    neg(l) {
      const a = U.ri(-99, 99) || 7, b = U.ri(-99, 99) || -3, op = U.pick(['+', '−', '×']);
      const bb = l === 1 && op === '×' ? U.ri(-9, 9) || 2 : b;
      const v = op === '+' ? a + bb : op === '−' ? a - bb : a * bb;
      return { text: `${U.m(a)} ${op} ${U.p(bb)}`, answer: v };
    },
    multi(l) {
      if (Math.random() < .5) {
        const n = l === 1 ? 3 : 4; const xs = Array.from({ length: n }, () => U.ri(2, 30) - U.pick([0.01, 0.02, 0.03, 0.05, 0.1, 0]));
        return { text: xs.map(U.m).join(' + '), answer: U.r(xs.reduce((s, x) => s + x, 0)) };
      }
      const a = U.ri(2, 12), b = U.ri(2, 25), c = U.ri(2, 99), d = U.ri(2, 9);
      const forms = [[`${a} × ${b} + ${c}`, a * b + c], [`${c} − ${a} × ${d}`, c - a * d], [`${a * d} ÷ ${d} + ${b} × ${a}`, a + b * a], [`(${a} + ${b}) × ${d}`, (a + b) * d], [`${c} + ${b * d} ÷ ${d} − ${a}`, c + b - a]];
      const [t, v] = U.pick(forms); return { text: t, answer: v };
    },
    eq(l) {
      const x = U.ri(-12, 20) || 4, a = U.ri(2, l === 1 ? 9 : 15), b = U.ri(-30, 40) || 5;
      const t = U.ri(0, l === 1 ? 0 : 2);
      if (t === 0) return { text: `${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${a * x + b}`, answer: x, sub: 'x = ?' };
      if (t === 1) { const c = U.ri(2, 6), d = a * x + b - c * x; if (a === c) return null; return { text: `${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${c}x ${d >= 0 ? '+' : '−'} ${Math.abs(d)}`, answer: x, sub: 'x = ?' }; }
      const k = U.ri(2, 6); return { text: `x / ${k} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${U.m(x + b)}`, answer: x * k, sub: 'x = ?' };
    },
    units(l) {
      const t = U.ri(0, 4);
      if (t === 0) { const bp = U.ri(1, 250); return { text: `${bp} bp = ? %`, answer: U.r(bp / 100), sub: '1 bp = 0.01%' }; }
      if (t === 1) { const p = U.ri(1, 300) / 100; return { text: `${U.m(p)}% = ? bp`, answer: Math.round(p * 100) }; }
      if (t === 2) { const bp = U.pick([5, 10, 15, 20, 25, 50, 75]), m = U.pick([1, 2, 4, 5, 10, 20, 50]); return { text: `${bp} bp van €${m} mln = ? euro`, answer: bp * m * 100, long: true }; }
      if (t === 3) { const q = U.pick([100, 200, 250, 500, 1000, 2500]), p = U.ri(101, 999) / 10; return { text: `${q} lots × €${U.m(p)} = ? (in euro)`, answer: U.r(q * p) }; }
      const tick = U.pick([0.01, 0.05, 0.25, 0.5]), n = U.ri(2, 40), q = U.pick([10, 50, 100, 500]);
      return { text: `${n} ticks van ${U.m(tick)} × ${q} stuks = ? P&L`, answer: U.r(n * tick * q), long: true };
    },
  },
  labels: { add: 'Optellen', sub: 'Aftrekken', mul: 'Vermenigvuldigen', div: 'Delen', decadd: 'Decimalen + −', decmul: 'Decimalen ×', decdiv: 'Decimalen ÷',
    frac: 'Breuk van getal', fracops: 'Breuken + − × ÷', fracdec: 'Breuk ↔ decimaal', pct: 'Procenten', pctchange: 'Procentuele verandering',
    sq: 'Kwadraten', sqrt: 'Wortels', pow: 'Machten', neg: 'Negatieve getallen', multi: 'Meerdere bewerkingen', eq: 'Vergelijkingen (x)', units: 'Trader-eenheden (bp, ticks)' },
  presets: {
    optiver: ['add', 'sub', 'mul', 'div', 'decadd', 'decmul', 'decdiv', 'frac', 'fracops', 'pct'],
    flow: ['add', 'sub', 'mul', 'div', 'decmul', 'decdiv', 'pct', 'pctchange', 'frac'],
    akuna: ['decmul', 'decdiv', 'decadd', 'pct', 'fracdec', 'mul', 'div'],
  },
  gen(cats, level) {
    for (let i = 0; i < 30; i++) {
      const t = U.pick(cats);
      const lvl = level === 'mix' ? U.weighted([[1, 2], [2, 3], [3, 2]]) : +level;
      const q = MentalMath.gens[t](lvl);
      if (q) return q;
    }
  },
};

GAMES.push({
  id: 'mentalmath',
  icon: '🧮',
  title: '80 in 8',
  tag: 'Optiver · Flow · Akuna · Maven · Da Vinci',
  desc: 'Hoofdrekenen onder tijdsdruk: 18 soorten sommen, van optellen tot breuken, procenten, machten, vergelijkingen en bp/ticks.',
  help: 'Optiver: 80 sommen in 8 minuten, fout = −1. Flow Traders: ±75 in 10 minuten (±60% goed). Maven: ±50 in 5 minuten. Kies een firma-preset of stel zelf je somtypes samen. Decimalen met punt of komma, breuken als 3/8.',
  settings: [
    { key: 'preset', label: 'Preset (een firma-preset overschrijft tijd, aantal, somtypes en strafpunt)', options: [['eigen', 'Eigen keuze'], ['optiver', 'Optiver 80 in 8'], ['flow', 'Flow 75 in 10'], ['maven', 'Maven 50 in 5'], ['akuna', 'Akuna decimalen 7 min']], def: 'eigen' },
    { key: 'time', label: 'Tijd', options: [[60, '1 min'], [180, '3 min'], [300, '5 min'], [420, '7 min'], [480, '8 min'], [600, '10 min'], [0, 'Geen limiet']], def: 480 },
    { key: 'count', label: 'Aantal sommen', options: [[0, 'Tot de tijd op is'], [20, '20'], [50, '50'], [75, '75'], [80, '80']], def: 80 },
    { key: 'level', label: 'Niveau', options: [[1, 'Makkelijk'], [2, 'Normaal'], [3, 'Moeilijk'], ['mix', 'Gemengd']], def: 'mix' },
    { key: 'form', label: 'Antwoordvorm', options: [['type', 'Zelf typen'], ['mc', 'Meerkeuze']], def: 'type' },
    { key: 'cats', label: 'Soorten sommen', multi: true, options: Object.entries(MentalMath.labels), def: ['add', 'sub', 'mul', 'div', 'decmul', 'frac', 'pct'] },
    { key: 'neg', label: 'Fout antwoord', options: [[-1, '−1 punt (Optiver)'], [0, '0 punten']], def: -1 },
  ],
  // Preset overschrijft tijd/aantal/somtypes
  apply(s) {
    const P = { optiver: [480, 80, MentalMath.presets.optiver, -1], flow: [600, 75, MentalMath.presets.flow, 0], maven: [300, 50, MentalMath.presets.optiver, -1], akuna: [420, 0, MentalMath.presets.akuna, 0] }[s.preset];
    return P ? Object.assign({}, s, { time: P[0], count: P[1], cats: P[2], neg: P[3] }) : s;
  },
  label: s => s.preset !== 'eigen' ? s.preset : `${s.time / 60 || '∞'} min · ${s.count || '∞'} · niveau ${s.level}${s.form === 'mc' ? ' · mk' : ''}`,
  quiz: s => ({ totalTime: +s.time, count: +s.count, wrong: +s.neg, choiceMode: s.form === 'mc', gen: () => MentalMath.gen(s.cats, s.level) }),
});
