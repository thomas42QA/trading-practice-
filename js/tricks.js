// Trucs uit het Prop Trading Handboek (hoofdstuk 4–6): herkennen welke truc past en die uitleggen.
// Tr.mul / Tr.sq / Tr.div geven voor willekeurige getallen de snelste methode terug: { trick, formula, explain }.
const Tr = {
  // ---------- vermenigvuldigen: kies de snelste methode ----------
  special: {
    5: a => ['×5: ×10 en halveren', 'a × 5 = (a × 10) / 2', `${a} × 10 = ${a * 10}, de helft is ${a * 5}`],
    9: a => ['×9: ×10 min 1×', 'a × 9 = a × 10 − a', `${a * 10} − ${a} = ${a * 9}`],
    11: a => a < 100 && a >= 10
      ? ['×11: cijfers uit elkaar, som ertussen', 'ab × 11 = a (a+b) b', `${Math.floor(a / 10)} (${Math.floor(a / 10)} + ${a % 10} = ${Math.floor(a / 10) + a % 10}) ${a % 10} → ${a * 11}${Math.floor(a / 10) + a % 10 >= 10 ? ' (overdracht: 1 bij het eerste cijfer)' : ''}`]
      : ['×11: ×10 plus 1×', 'a × 11 = a × 10 + a', `${a * 10} + ${a} = ${a * 11}`],
    12: a => ['×12: ×10 plus 2×', 'a × 12 = a × 10 + 2a', `${a * 10} + ${2 * a} = ${a * 12}`],
    15: a => ['×15: ×10 plus de helft daarvan', 'a × 15 = a × 10 + (a × 10)/2', `${a * 10} + ${a * 5} = ${a * 15}`],
    25: a => ['×25: ×100 en dan /4', 'a × 25 = (a × 100) / 4', `${a * 100} / 4 = ${a * 25}`],
    99: a => ['×99: ×100 min 1×', 'a × 99 = a × 100 − a', `${a * 100} − ${a} = ${a * 99}`],
    999: a => ['×999: ×1000 min 1×', 'a × 999 = a × 1000 − a', `${a * 1000} − ${a} = ${a * 999}`],
    125: a => ['×125: ×1000 en dan /8', 'a × 125 = (a × 1000) / 8', `${a * 1000} / 8 = ${a * 125}`],
    50: a => ['×50: ×100 en halveren', 'a × 50 = (a × 100) / 2', `${a * 100} / 2 = ${a * 50}`],
  },
  mul(a, b) {
    const R = (trick, formula, explain) => ({ trick, formula, explain });
    if (a === b) return Tr.sq(a);
    // speciale vermenigvuldiger
    for (const [x, y] of [[a, b], [b, a]]) if (Tr.special[y] && x >= 6) { const [t, f, e] = Tr.special[y](x); return R(t, f, e); }
    const m = (a + b) / 2, d = Math.abs(a - b) / 2;
    if (Number.isInteger(m) && m % 10 === 0 && d <= 12 && a !== b)
      return R('Verschil van kwadraten (symmetrisch rond een rond getal)', '(m − d)(m + d) = m² − d²', `rond ${m}: ${m}² − ${d}² = ${m * m} − ${d * d} = ${a * b}`);
    if (Math.abs(a - b) === 1) { const h = Math.max(a, b), l = Math.min(a, b);
      return R('Buren via een kwadraat', 'n × (n − 1) = n² − n', `${h}² − ${h} = ${h * h} − ${h} = ${a * b}`); }
    if (a >= 10 && a < 100 && b >= 10 && b < 100 && Math.floor(a / 10) === Math.floor(b / 10) && (a % 10) + (b % 10) === 10) {
      const t = Math.floor(a / 10);
      return R('Zelfde tiental, eenheden samen 10', 'ab × ac (b + c = 10) = 100·a(a+1) + b·c', `${t} × ${t + 1} = ${t * (t + 1)}, ${a % 10} × ${b % 10} = ${String((a % 10) * (b % 10)).padStart(2, '0')} → ${a * b}`);
    }
    if (Math.abs(a - 100) <= 15 && Math.abs(b - 100) <= 15) {
      const da = a - 100, db = b - 100;
      return R('Rond de basis 100', '(100 + x)(100 + y) = 100·(100 + x + y) + x·y', `afwijkingen ${U.m(da)} en ${U.m(db)}: 100 × ${100 + da + db} ${da * db >= 0 ? '+' : '−'} ${Math.abs(da * db)} = ${a * b}`);
    }
    if (Math.abs(a - 1000) <= 15 && Math.abs(b - 1000) <= 15) {
      const da = a - 1000, db = b - 1000;
      return R('Rond de basis 1000', '(1000 + x)(1000 + y) = 1000·(1000 + x + y) + x·y', `1000 × ${1000 + da + db} ${da * db >= 0 ? '+' : '−'} ${Math.abs(da * db)} = ${a * b}`);
    }
    const [big, small] = a >= b ? [a, b] : [b, a];
    if (small < 10) { // links naar rechts
      const parts = String(big).split('').map((c, i, s) => +c * 10 ** (s.length - 1 - i)).filter(Boolean);
      return R('Links naar rechts (één cijfer)', 'splits het grote getal in honderdtallen, tientallen, eenheden', `${parts.map(p => `${p} × ${small} = ${p * small}`).join(', ')} → ${parts.map(p => p * small).join(' + ')} = ${a * b}`);
    }
    if (big < 100) {
      const t = Math.floor(small / 10) * 10, u = small % 10;
      const A = Math.floor(a / 10), B = a % 10, C = Math.floor(b / 10), D = b % 10;
      return R('Splitsen (of kruisvermenigvuldigen)', 'ab × cd = 100·ac + 10·(ad + bc) + bd',
        `${big} × ${t} + ${big} × ${u} = ${big * t} + ${big * u} = ${a * b}  (kruiselings: ${A * C}·100 + ${A * D + B * C}·10 + ${B * D})`);
    }
    const t = Math.floor(small / 10) * 10, u = small % 10;
    if (u === 0) return R('Nullen apart', 'a × (b × 10ᵏ) = (a × b) × 10ᵏ', `${big} × ${small / 10} = ${big * small / 10}, × 10 = ${a * b}`);
    return R('Splits de kleinste factor', 'a × (10t + u) = a × 10t + a × u', `${big} × ${t} + ${big} × ${u} = ${big * t} + ${big * u} = ${a * b}`);
  },
  sq(a) {
    const R = (trick, formula, explain) => ({ trick, formula, explain });
    if (a % 10 === 5) { const t = (a - 5) / 10;
      return R('Kwadraat dat op 5 eindigt', '(10a + 5)² = 100·a(a+1) + 25', `${t} × ${t + 1} = ${t * (t + 1)}, plak er 25 achter → ${a * a}`); }
    if (a >= 40 && a <= 60) { const x = a - 50;
      return R('Kwadraat rond 50', '(50 + a)² = 2500 + 100a + a²', `2500 ${x >= 0 ? '+' : '−'} ${Math.abs(100 * x)} + ${x * x} = ${a * a}`); }
    if (a >= 90 && a <= 110) { const x = a - 100;
      return R('Kwadraat rond 100', '(100 + a)² = 10000 + 200a + a²', `10000 ${x >= 0 ? '+' : '−'} ${Math.abs(200 * x)} + ${x * x} = ${a * a}`); }
    const r = Math.round(a / 10) * 10, d = Math.abs(a - r);
    return R('Kwadraat via een rond getal', 'a² = (a − d)(a + d) + d²', `${a - d} × ${a + d} + ${d}² = ${(a - d) * (a + d)} + ${d * d} = ${a * a}`);
  },
  div(n, d) {
    const q = n / d, R = (trick, formula, explain) => ({ trick, formula, explain });
    const k = { 5: 2, 25: 4, 125: 8, 50: 2, 250: 4 }[d];
    if (k) return R(`Delen door ${d}: ×${k} en schuiven`, `n / ${d} = (n × ${k}) / ${d * k}`, `${n} × ${k} = ${n * k}, / ${d * k} = ${U.m(q)}`);
    if (d % 10 === 5 && d < 100) return R('Teller en noemer verdubbelen', 'n / d = 2n / 2d', `${n} / ${d} = ${2 * n} / ${2 * d} = ${U.m(q)}`);
    if (d % 2 === 0 && n % 2 === 0 && d > 10 && (d / 2) <= 12) return R('Eerst halveren', 'n / 2k = (n/2) / k', `${n} / ${d} = ${n / 2} / ${d / 2} = ${U.m(q)}`);
    if (Number.isInteger(q) && q >= 10) {
      const g = Math.round(q / 10) * 10, rest = n - d * g;
      return R('In brokken delen', 'zoek een rond veelvoud van d, corrigeer de rest', `${d} × ${g} = ${d * g}, ${rest >= 0 ? 'rest' : 'dat is'} ${Math.abs(rest)} ${rest >= 0 ? '' : 'te veel '}= ${Math.abs(rest / d)} × ${d} → ${g} ${rest >= 0 ? '+' : '−'} ${Math.abs(rest / d)} = ${q}`);
    }
    return R('Tafel omdraaien', `? × ${d} = ${n}`, `${d} × ${U.m(q)} = ${n}`);
  },
  T: (trick, formula, explain) => ({ trick, formula, explain }),
};

// ---------- Trucdrill-generatoren: elke vraag hoort bij één truc uit het handboek ----------
const Tricks = {
  gens: {
    // 4.1 optellen en aftrekken
    roundCorrect() {
      const a = U.ri(2, 9) * 100 - U.ri(1, 4), b = U.ri(120, 880);
      return { text: `${a} + ${b}`, answer: a + b, ...Tr.T('Afronden en corrigeren', 'a + b = (a + c) + b − c', `${a + (100 - a % 100)} + ${b} − ${100 - a % 100} = ${a + b}`) };
    },
    priceColumn() {
      const xs = Array.from({ length: U.ri(3, 4) }, () => U.ri(2, 30) - U.pick([0.01, 0.02, 0.03, 0.05]));
      const rs = xs.map(x => Math.round(x)), corr = U.r(rs.reduce((s, r, i) => s + r - xs[i], 0)), tot = U.r(xs.reduce((s, x) => s + x, 0));
      return { text: xs.map(U.m).join(' + '), answer: tot, ...Tr.T('Prijskolom: alles afronden, aan het eind corrigeren', 'Σ(rond) − Σ(afrondingen)', `(${rs.join(' + ')}) − ${U.m(corr)} = ${rs.reduce((a, b) => a + b, 0)} − ${U.m(corr)} = ${U.m(tot)}`) };
    },
    complement() {
      const base = U.pick([100, 1000, 1000, 10000]); let b; do b = U.ri(base / 10 + 1, base - 1); while (b % 10 === 0);
      const digs = String(b).padStart(String(base).length - 1, '0');
      return { text: `${base} − ${b}`, answer: base - b, ...Tr.T(`Complement tot ${base}`, 'elk cijfer van 9 af, het laatste van 10', `${digs.split('').join(' ')} → ${String(base - b).padStart(digs.length, '0').split('').join(' ')} = ${base - b}`) };
    },
    overshoot() {
      const b = U.ri(2, 8) * 100 - U.ri(11, 49), a = U.ri(b + 50, 999);
      const up = Math.ceil(b / 100) * 100;
      return { text: `${a} − ${b}`, answer: a - b, ...Tr.T('Overschieten / kassamethode', 'a − b = a − (b rond) + (rond − b)', `${a} − ${up} = ${a - up}, + ${up - b} = ${a - b}`) };
    },
    decSub() {
      if (Math.random() < .5) { const a = U.ri(10, 99) / 1000, b = U.ri(11, 49) / 10;
        return { text: `${U.m(a)} − ${U.m(b)}`, answer: U.r(a - b), ...Tr.T('Negatief resultaat: draai om', 'a − b = −(b − a)', `−(${U.m(b)} − ${U.m(a)}) = ${U.m(U.r(a - b))}`) }; }
      const a = U.ri(300, 900) / 10, b = U.ri(110, 290) / 10;
      const ai = Math.floor(a), bi = Math.floor(b);
      return { text: `${U.m(a)} − ${U.m(b)}`, answer: U.r(a - b), ...Tr.T('Decimalen: eerst helen, dan de komma', 'a − b = (a − ⌊b⌋) − frac(b)', `${U.m(a)} − ${bi} = ${U.m(U.r(a - bi))}, − ${U.m(U.r(b - bi))} = ${U.m(U.r(a - b))}`) };
    },
    // 4.2 vermenigvuldigen
    special() {
      const m = U.pick([5, 9, 11, 12, 15, 25, 99, 125, 999, 50]);
      const a = m === 11 ? U.ri(12, 98) : m === 125 ? U.ri(2, 30) * 8 / U.pick([1, 2]) : m === 999 ? U.ri(3, 99) : U.ri(13, 99);
      const [t, f, e] = Tr.special[m](a);
      return { text: Math.random() < .5 ? `${a} × ${m}` : `${m} × ${a}`, answer: a * m, trick: t, formula: f, explain: e };
    },
    decSpecial() {
      const [m, k, name] = U.pick([[0.125, 8, '/8'], [0.25, 4, '/4'], [0.5, 2, '/2'], [1.25, 0.8, '×5/4'], [0.2, 5, '/5'], [0.75, 4 / 3, '×3/4']]);
      const b = m === 1.25 ? U.ri(2, 30) * 4 / 100 * U.pick([1, 10]) : m === 0.75 ? U.ri(3, 40) * 4 : Math.round(U.ri(3, 40) * (k > 1 ? k : 1));
      const ans = U.r(m * b);
      const fr = { 0.125: '1/8', 0.25: '1/4', 0.5: '1/2', 1.25: '5/4', 0.2: '1/5', 0.75: '3/4' }[m];
      return { text: `${U.m(m)} × ${U.m(b)}`, answer: ans, ...Tr.T('Decimaal als breuk', `${U.m(m)} = ${fr}`, `${U.m(b)} × ${fr} = ${U.m(ans)}`) };
    },
    sqdiff() {
      const m = U.pick([20, 30, 40, 50, 60, 70, 80, 90, 100, 200]), d = U.ri(1, m >= 100 ? 9 : 6);
      return { text: `${m - d} × ${m + d}`, answer: (m - d) * (m + d), ...Tr.mul(m - d, m + d) };
    },
    nearBase() {
      const above = Math.random() < .35, a = above ? U.ri(101, 112) : U.ri(86, 99), b = above ? U.ri(101, 112) : U.ri(86, 99);
      return { text: `${a} × ${b}`, answer: a * b, ...Tr.mul(a, b) };
    },
    sameTens() {
      const t = U.ri(1, 9); let u; do u = U.ri(1, 9); while (u === 5);
      return { text: `${10 * t + u} × ${10 * t + 10 - u}`, answer: (10 * t + u) * (10 * t + 10 - u), ...Tr.mul(10 * t + u, 10 * t + 10 - u) };
    },
    neighbours() {
      const a = U.ri(13, 89);
      return { text: `${a + 1} × ${a}`, answer: a * (a + 1), ...Tr.mul(a + 1, a) };
    },
    cross() {
      let a, b; do { a = U.ri(21, 98); b = U.ri(21, 98); } while (a % 10 === 0 || b % 10 === 0 || Tr.mul(a, b).trick.indexOf('Splitsen') < 0);
      return { text: `${a} × ${b}`, answer: a * b, ...Tr.mul(a, b) };
    },
    threeByTwo() {
      const a = U.ri(112, 899), b = U.ri(13, 69);
      return { text: `${a} × ${b}`, answer: a * b, ...Tr.T('Drie cijfers × twee cijfers: splits de kleinste factor', 'a × (10t + u) = a × 10t + a × u', `${a} × ${Math.floor(b / 10) * 10} + ${a} × ${b % 10} = ${a * Math.floor(b / 10) * 10} + ${a * (b % 10)} = ${a * b}`) };
    },
    regroup() {
      const [p, q] = U.pick([[4, 25], [2, 5], [8, 125], [4, 25], [2, 50]]);
      const k = U.ri(3, 19), a = p * k;
      const dec = Math.random() < .3;
      if (dec) return { text: `${U.m(a / 10)} × ${U.m(q / 10)}`, answer: U.r(a * q / 100), ...Tr.T('Hergroeperen tot een rond getal', `zoek paren: 2·5, 4·25, 8·125`, `${U.m(a / 10)} × ${U.m(q / 10)} = ${k} × (${p} × ${q}) / 100 = ${U.m(U.r(a * q / 100))}`) };
      return { text: `${a} × ${q}`, answer: a * q, ...Tr.T('Hergroeperen tot een rond getal', `zoek paren: 2·5, 4·25, 8·125`, `${a} × ${q} = ${k} × ${p} × ${q} = ${k} × ${p * q} = ${a * q}`) };
    },
    // 4.3 kwadraten
    squares() {
      const a = U.pick([U.ri(1, 12) * 10 + 5, U.ri(41, 59), U.ri(91, 109), U.ri(21, 89)]);
      if (a === 50 || a === 100) return null;
      return { text: `${a}²`, answer: a * a, ...Tr.sq(a) };
    },
    // 4.4 delen
    divScale() {
      const b = U.pick([0.12, 0.09, 0.16, 0.25, 0.04, 0.15, 0.3, 0.06, 0.8]), q = U.ri(3, 90);
      const a = U.r(b * q); const s = 10 ** Math.max((String(a).split('.')[1] || '').length, (String(b).split('.')[1] || '').length);
      return { text: `${U.m(a)} ÷ ${U.m(b)}`, answer: q, ...Tr.T('Decimalen wegschalen', 'a / b = (a × 10ᵏ) / (b × 10ᵏ)', `× ${s}: ${U.m(U.r(a * s))} / ${U.m(U.r(b * s))} = ${q}`) };
    },
    divSpecial() {
      const d = U.pick([5, 25, 125, 15, 35, 45, 25, 5]), q = d === 125 ? U.ri(3, 80) : U.ri(12, 400);
      return { text: `${d * q} ÷ ${d}`, answer: q, ...Tr.div(d * q, d) };
    },
    divChunks() {
      const d = U.ri(13, 49), q = U.ri(21, 99);
      return { text: `${d * q} ÷ ${d}`, answer: q, ...Tr.div(d * q, d) };
    },
    missing() {
      const t = U.ri(0, 3), a = U.ri(3, 19), b = U.ri(4, 25);
      if (t === 0) return { text: `? × ${a} = ${a * b}`, answer: b, ...Tr.T('Ontbrekende operand', '? × a = c ⇒ ? = c / a', `${a * b} / ${a} = ${b}`) };
      if (t === 1) return { text: `${a * b} ÷ ? = ${a}`, answer: b, ...Tr.T('Ontbrekende operand', 'c / ? = a ⇒ ? = c / a', `${a * b} / ${a} = ${b}`) };
      if (t === 2) { const c = U.ri(110, 999), d = U.ri(37, c - 20); return { text: `? + ${d} = ${c}`, answer: c - d, ...Tr.T('Ontbrekende operand', '? + a = c ⇒ ? = c − a', `${c} − ${d} = ${c - d}`) }; }
      const x = U.ri(2, 9) / 10; const y = U.ri(12, 90);
      return { text: `${U.m(x)} × ? = ${U.m(U.r(x * y))}`, answer: y, ...Tr.T('Ontbrekende operand', '? = c / a, schaal decimalen weg', `${U.m(U.r(x * y))} / ${U.m(x)} = ${U.m(U.r(x * y * 10))} / ${x * 10} = ${y}`) };
    },
    // 4.5 breuken en decimalen
    decCount() {
      const a = U.ri(11, 99), b = U.ri(11, 99), da = U.ri(1, 2), db = U.ri(1, 2);
      const x = a / 10 ** da, y = b / 10 ** db, ans = U.r(x * y);
      return { text: `${U.m(x)} × ${U.m(y)}`, answer: ans, ...Tr.T('Decimalen tellen', 'reken zonder komma, tel daarna de decimalen', `${a} × ${b} = ${a * b}, ${da + db} decimalen → ${U.m(ans)}`) };
    },
    halfMinus() {
      const p = U.pick([0.45, 0.55, 0.48, 0.52, 0.9, 1.1, 0.95, 1.05]), b = U.ri(12, 98) * U.pick([1, 2]);
      const ans = U.r(p * b);
      let ex;
      if (p === 0.45 || p === 0.55) ex = `de helft is ${U.m(b / 2)}, ${p < .5 ? 'min' : 'plus'} 10% daarvan (${U.m(U.r(b / 20))}) = ${U.m(ans)}`;
      else if (p === 0.48 || p === 0.52) ex = `de helft is ${U.m(b / 2)}, ${p < .5 ? 'min' : 'plus'} 2% van ${b} (${U.m(U.r(b * .02))}) = ${U.m(ans)}`;
      else ex = `${b} ${p < 1 ? 'min' : 'plus'} ${U.m(Math.abs(U.r(p - 1)) * 100)}% (${U.m(U.r(Math.abs(p - 1) * b))}) = ${U.m(ans)}`;
      return { text: `${U.m(p)} × ${b}`, answer: ans, ...Tr.T('Vanuit een rond anker (½ of 1) en corrigeren', '0.45 × b = b/2 − 10% van b/2', ex) };
    },
    fracAdd() {
      const d1 = U.pick([3, 5, 7, 9]), d2 = U.pick([2, 4, 5, 7, 8]), a = new F(U.ri(1, d1 - 1), d1), b = new F(U.ri(1, d2 - 1), d2);
      if (a.v >= 1 || b.v >= 1) return null;
      const op = U.pick(['+', '−', '÷']);
      const r = op === '+' ? a.add(b) : op === '−' ? a.sub(b) : a.div(b);
      const tr = op === '÷' ? Tr.T('Delen door een breuk', 'a/b ÷ c/d = a/b × d/c', `${a} × ${b.d}/${b.n} = ${r}`)
        : Tr.T('Breuken optellen/aftrekken', 'a/b ± c/d = (ad ± bc) / bd', `(${a.n}·${b.d} ${op} ${b.n}·${a.d}) / ${a.d * b.d} = ${r}`);
      return { text: `${a.html()} ${op} ${b.html()}`, ansF: r, sub: 'als breuk (bijv. 7/12) of decimaal', answerLabel: `${r} (≈ ${U.fmt(U.round(r.v, 4))})`, ...tr };
    },
    fracTable() {
      const fam = U.pick(['7', '8', '16', '12', '11', '9', 'x']);
      let n, d;
      if (fam === 'x') [n, d] = U.pick([[1, 13], [1, 17], [1, 19], [1, 15], [1, 6], [1, 3], [2, 3]]);
      else { d = +fam; do n = U.ri(1, d - 1); while (U.gcd(n, d) !== 1); }
      const f = new F(n, d), v = f.v;
      const ex = {
        7: `zevenden draaien de cyclus 142857 rond: ${n}/7 = ${U.round(v, 6)}`,
        8: `achtsten: 0.125 per stap → ${n} × 0.125 = ${v}`,
        16: `zestienden = helft van achtsten: ${n}/16 = ${n} × 0.0625 = ${v}`,
        12: `${n}/12 = ${n} × 0.0833… = ${U.round(v, 4)}`,
        11: `elfden: n/11 = 0.(9n) herhalend → ${n}/11 = 0.${String(9 * n).padStart(2, '0')}${String(9 * n).padStart(2, '0')}…`,
        9: `negenden: n/9 = 0.nnn… → ${U.round(v, 4)}`,
        x: `uit de breukentabel: ${n}/${d} ≈ ${U.round(v, 4)}`,
      }[fam];
      if (Math.random() < .3 && (fam === '8' || fam === '16')) return { text: `${U.fmt(v)} als breuk`, ansF: f, check: s => (U.parseFrac(s) || { eq: () => false }).eq(f) && /\//.test(s), sub: 'bijv. 3/8', answerLabel: String(f), ...Tr.T('Breukentabel (blind kennen)', '1/8 = 0.125, 1/16 = 0.0625', ex) };
      return { text: `${f.html()} als decimaal`, sub: 'minstens 3 decimalen', answer: v, tol: 0.0006, answerLabel: U.fmt(U.round(v, 4)), ...Tr.T('Breukentabel (blind kennen)', '1/7 = 0.142857, 1/8 = 0.125, 1/11 = 0.0909, 1/12 = 0.0833, 1/16 = 0.0625', ex) };
    },
    // 4.6 machten en wortels
    powers() {
      const t = U.ri(0, 5);
      if (t === 0) { const e = U.ri(5, 16); return { text: `2<sup>${e}</sup>`, answer: 2 ** e, ...Tr.T('Machten van 2 (stampen)', '2¹⁰ = 1024, 2¹² = 4096, 2¹⁶ = 65536', `2<sup>${e}</sup> = ${2 ** e}` + (e > 10 ? ` (= 1024 × ${2 ** (e - 10)})` : '')) }; }
      if (t === 1) { const e = U.ri(3, 7); return { text: `3<sup>${e}</sup>`, answer: 3 ** e, ...Tr.T('Machten van 3 (stampen)', '3, 9, 27, 81, 243, 729, 2187', `3<sup>${e}</sup> = ${3 ** e}`) }; }
      if (t === 2) { const a = U.ri(4, 12); return { text: `${a}³`, answer: a ** 3, ...Tr.T('Kuben 2–12 (stampen)', '8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728', `${a}³ = ${a * a} × ${a} = ${a ** 3}`) }; }
      if (t === 3) { const n = U.ri(4, 8); let f = 1; for (let i = 2; i <= n; i++) f *= i; return { text: `${n}!`, answer: f, ...Tr.T('Faculteiten (stampen)', '5! = 120, 6! = 720, 7! = 5040, 8! = 40320', `${n}! = ${n} × ${(n - 1)}! = ${f}`) }; }
      if (t === 4) { const a = U.ri(11, 25); return { text: `${a}²`, answer: a * a, ...Tr.T('Kwadraten 11–25 (stampen)', '121, 144, 169, 196, 225, 256, 289, 324, 361, 400, 441, 484, 529, 576, 625', `${a}² = ${a * a}`) }; }
      const [x, v] = U.pick([[2, 1.414], [3, 1.732], [5, 2.236], [10, 3.162]]);
      return { text: `√${x}`, sub: '3 decimalen', answer: v, tol: 0.0015, ...Tr.T('Wortels (stampen)', '√2 ≈ 1.414, √3 ≈ 1.732, √5 ≈ 2.236, √10 ≈ 3.162', `√${x} ≈ ${v}`) };
    },
    newton() {
      const a = U.ri(3, 20), r = U.pick([-3, -2, -1, 1, 2, 3, 4, 5]); const n = a * a + r;
      const est = a + r / (2 * a);
      return { text: `√${n}`, sub: '≈ op 2 decimalen', answer: Math.sqrt(n), tol: 0.015, answerLabel: U.fmt(U.round(Math.sqrt(n), 3)), ...Tr.T('Wortel benaderen (één Newton-stap)', '√(a² + r) ≈ a + r / 2a', `√(${a}² ${r >= 0 ? '+' : '−'} ${Math.abs(r)}) ≈ ${a} ${r >= 0 ? '+' : '−'} ${Math.abs(r)}/${2 * a} = ${U.round(est, 3)} (exact ${U.round(Math.sqrt(n), 4)})`) };
    },
    // 5.1 eliminatie (meerkeuze)
    eliminate() {
      let a, b; do { a = U.ri(213, 899); b = U.ri(113, 499); } while (a % 10 === 0 || b % 10 === 0); const p = a * b;
      const ds = x => { while (x > 9) x = String(x).split('').reduce((s, c) => s + +c, 0); return x; };
      const wrongs = new Set();
      for (let i = 0; wrongs.size < 3 && i < 100; i++) {
        const w = p + U.pick([-1, 1]) * U.pick([2, 4, 6, 10, 20, 90, 180, 1000, 1010, 3, 7]);
        if (w !== p && w > 0 && (w % 10 !== p % 10 || ds(w) !== ds(p))) wrongs.add(w);
      }
      const ch = makeChoices(String(p), [...wrongs].map(String), 4);
      return { text: `${a} × ${b} = ?`, long: false, sub: 'reken niet uit: streep weg', choices: ch,
        ...Tr.T('Eliminatiechecks: laatste cijfer en negenproef', 'cijfersom(a·b) = cijfersom(a) × cijfersom(b)', `laatste cijfer ${a % 10} × ${b % 10} → ${p % 10}; negenproef ${ds(a)} × ${ds(b)} = ${ds(a) * ds(b)} → ${ds(ds(a) * ds(b))}; alleen ${p} past (exact: ${Tr.mul(a, b).explain})`) };
    },
    // 6.2 procenten
    pctFlip() {
      const x = U.pick([4, 8, 12, 16, 20, 24, 28, 32, 36, 44, 48, 64, 2, 6]), y = U.pick([25, 50, 20, 10, 75, 5, 125]);
      return { text: `${x}% van ${y}`, answer: U.r(x * y / 100), ...Tr.T('Procenten omdraaien', 'x% van y = y% van x', `${y}% van ${x} = ${U.m(U.r(x * y / 100))}`) };
    },
    pctBuild() {
      const p = U.pick([17.5, 12.5, 15, 35, 22.5, 7.5, 2.5, 11, 21, 45, 65]), n = U.ri(2, 40) * 20;
      const parts = []; let rest = p;
      for (const s of [50, 25, 10, 5, 2.5, 1]) while (rest >= s - 1e-9) { parts.push(s); rest = U.r(rest - s); }
      return { text: `${U.m(p)}% van ${n}`, answer: U.r(p * n / 100), ...Tr.T('Procenten opbouwen uit 50/25/10/5/1%', `${U.m(p)}% = ${parts.map(U.m).join('% + ')}%`, `${parts.map(s => U.m(U.r(s * n / 100))).join(' + ')} = ${U.m(U.r(p * n / 100))}`) };
    },
    pctFrac() {
      const [p, f] = U.pick([[37.5, new F(3, 8)], [62.5, new F(5, 8)], [87.5, new F(7, 8)], [12.5, new F(1, 8)], [33.3, new F(1, 3)], [66.7, new F(2, 3)], [16.7, new F(1, 6)], [6.25, new F(1, 16)], [75, new F(3, 4)], [60, new F(3, 5)]]);
      const n = f.d * U.ri(3, 30);
      const lab = p === 33.3 ? '33⅓' : p === 66.7 ? '66⅔' : p === 16.7 ? '16⅔' : U.m(p);
      return { text: `${lab}% van ${n}`, answer: U.r(f.v * n), ...Tr.T('Procent als breuk', `${lab}% = ${f}`, `${n} / ${f.d} × ${f.n} = ${U.m(U.r(f.v * n))}`) };
    },
    pctChain() {
      const a = U.pick([10, 20, 25, 50, 5, 30, 40, 15]) * U.pick([1, -1]), b = U.pick([10, 20, 25, 50, 5, 30, 40, 15]) * U.pick([1, -1, -1]);
      const net = U.r((1 + a / 100) * (1 + b / 100) * 100 - 100);
      return { text: `Eerst ${a > 0 ? '+' : '−'}${Math.abs(a)}%, daarna ${b > 0 ? '+' : '−'}${Math.abs(b)}%. Netto verandering in %?`, long: true, sub: 'daling = negatief', answer: net,
        ...Tr.T('Opeenvolgende veranderingen', '(1 + a)(1 + b) − 1 = a + b + ab', `${U.m(a)} + ${U.p(b)} + (${U.m(a)} × ${U.p(b)})/100 = ${U.m(net)}%`) };
    },
    pctReverse() {
      const r = U.pick([-25, -20, -10, -50, 25, 20, 10, 50, -40, 60]), orig = U.ri(2, 40) * (r % 20 ? 4 : 5) * (Math.abs(r) === 25 ? 4 : 1);
      const now = U.r(orig * (1 + r / 100));
      return { text: `Na ${r < 0 ? Math.abs(r) + '% korting' : r + '% stijging'} is de prijs €${U.m(now)}. Wat was de <b>oorspronkelijke</b> prijs?`, long: true, answer: orig,
        ...Tr.T('Terugrekenen (valkuil!)', 'origineel = nieuw / (1 + r)', `${U.m(now)} / ${U.m(1 + r / 100)} = ${orig} (niet ${U.m(now)} × ${U.m(1 - r / 100)} = ${U.m(U.r(now * (1 - r / 100)))})`) };
    },
    recovery() {
      const p = U.pick([10, 20, 25, 50, 75, 40, 60, 80, 90]);
      const need = U.r(100 * p / (100 - p));
      return { text: `Een positie verliest ${p}%. Hoeveel % moet hij daarna stijgen om <b>terug op het begin</b> te komen?`, long: true, answer: need, tol: 0.05, answerLabel: U.fmt(U.round(need, 2)) + '%',
        ...Tr.T('Benodigd herstel na verlies', 'herstel = p / (1 − p)', `${p / 100} / ${U.m(1 - p / 100)} = ${U.fmt(U.round(need, 2))}%`) };
    },
    pctChange() {
      const a = U.pick([40, 50, 60, 80, 120, 150, 200, 250, 400, 75]), p = U.pick([5, 10, 15, 20, 25, 30, 40, 12.5, -10, -20, -25, -40, -12.5, -5]);
      const b = U.r(a * (1 + p / 100));
      return { text: `Van ${a} naar ${U.m(b)}: hoeveel % verandering?`, sub: 'daling = negatief', long: true, answer: p,
        ...Tr.T('Procentuele verandering', 'Δ% = (nieuw − oud) / oud × 100%', `(${U.m(b)} − ${a}) / ${a} = ${U.m(U.r(b - a))}/${a} = ${U.m(p)}%`) };
    },
    // 5.3 FOA en logaritmen
    foaPow() {
      const x = U.pick([0.01, 0.02, 0.03, 0.05, -0.01, -0.02, -0.03]), n = U.ri(2, 6);
      const e = (1 + x) ** n, a1 = 1 + n * x, a2 = a1 + n * (n - 1) / 2 * x * x;
      return { text: `${U.m(1 + x)}<sup>${n}</sup>`, sub: '≈ op 3 decimalen', answer: e, tol: 0.0015, answerLabel: U.fmt(U.round(e, 4)),
        ...Tr.T('First-order approximation (FOA)', '(1 + x)ⁿ ≈ 1 + nx + n(n−1)/2 · x²', `1 ${x >= 0 ? '+' : '−'} ${Math.abs(U.r(n * x))} + ${n * (n - 1) / 2} × ${U.r(x * x)} = ${U.fmt(U.round(a2, 5))} (exact ${U.fmt(U.round(e, 5))})`) };
    },
    foaRecip() {
      const x = U.pick([0.01, 0.02, 0.03, 0.04, 0.05, 0.08]), plus = Math.random() < .5;
      const d = plus ? 1 + x : 1 - x, e = 1 / d, a = plus ? 1 - x + x * x : 1 + x + x * x;
      return { text: `1 / ${U.m(d)}`, sub: '≈ op 3 decimalen', answer: e, tol: 0.0015, answerLabel: U.fmt(U.round(e, 4)),
        ...Tr.T('First-order approximation (FOA)', plus ? '1/(1+x) ≈ 1 − x + x²' : '1/(1−x) ≈ 1 + x + x²', `${plus ? '1 − ' : '1 + '}${x} + ${U.r(x * x)} = ${U.fmt(U.round(a, 5))} (exact ${U.fmt(U.round(e, 5))})`) };
    },
    rule72() {
      const r = U.pick([2, 3, 4, 6, 8, 9, 12]);
      return { text: `Een belegging groeit ${r}% per jaar. Na hoeveel jaar is hij ongeveer <b>verdubbeld</b>?`, long: true, answer: 72 / r, relTol: 0.08, answerLabel: U.fmt(72 / r),
        ...Tr.T('Rule of 72', 'verdubbeltijd ≈ 72 / rente%', `72 / ${r} = ${U.fmt(72 / r)} jaar (exact ${U.round(Math.log(2) / Math.log(1 + r / 100), 2)})`) };
    },
    logs() {
      const [b1, b2] = U.pick([[2, 3], [2, 5], [3, 5], [2, 7], [5, 7], [3, 7]]);
      const L = { 2: 0.301, 3: 0.477, 5: 0.699, 7: 0.845 };
      for (let i = 0; i < 50; i++) {
        const e1 = U.ri(4, 40), e2 = Math.round(e1 * L[b1] / L[b2] + U.pick([-1, 0, 1]));
        const v1 = e1 * L[b1], v2 = e2 * L[b2];
        if (e2 < 2 || Math.abs(v1 - v2) < 0.005 || Math.abs(v1 - v2) > 0.4) continue;
        const big = v1 > v2;
        return { text: 'Welke is groter?', choices: [{ label: `${b1}<sup>${e1}</sup>`, correct: big, key: '←' }, { label: `${b2}<sup>${e2}</sup>`, correct: !big, key: '→' }], keys: { ArrowLeft: 0, ArrowRight: 1 },
          ...Tr.T('Logaritmen voor “welke is groter?”', 'log 2 ≈ 0.301, log 3 ≈ 0.477, log 5 ≈ 0.699, log 7 ≈ 0.845', `${e1} × ${L[b1]} = ${U.round(v1, 3)} tegen ${e2} × ${L[b2]} = ${U.round(v2, 3)}, dus ${big ? b1 + '<sup>' + e1 + '</sup>' : b2 + '<sup>' + e2 + '</sup>'}`) };
      }
    },
    crossFrac() {
      for (let i = 0; i < 50; i++) {
        const b = U.ri(7, 29), d = U.ri(7, 29), a = U.ri(2, 2 * b), c = Math.round(a / b * d + U.pick([-1, 1]));
        if (c < 1 || U.gcd(a, b) !== 1 || U.gcd(c, d) !== 1 || a * d === b * c) continue;
        const big = a * d > b * c;
        return { text: 'Welke is groter?', choices: [{ label: `${a}/${b}`, correct: big, key: '←' }, { label: `${c}/${d}`, correct: !big, key: '→' }], keys: { ArrowLeft: 0, ArrowRight: 1 },
          ...Tr.T('Breuken kruiselings vergelijken', 'a/b > c/d ⇔ a·d > b·c', `${a} × ${d} = ${a * d} ${big ? '>' : '<'} ${b} × ${c} = ${b * c}`) };
      }
    },
    // 6.3 trader-eenheden
    bp() {
      const t = U.ri(0, 3);
      if (t === 0) { const bp = U.ri(1, 300); return { text: `${bp} bp = ? %`, answer: U.r(bp / 100), ...Tr.T('Basispunten', '1 bp = 0.01% = 10⁻⁴', `${bp} / 100 = ${U.m(U.r(bp / 100))}%`) }; }
      if (t === 1) { const bp = U.pick([1, 2, 5, 10, 25, 50]), m = U.pick([1, 2, 5, 10, 20, 100]); return { text: `${bp} bp van €${m} mln = ? euro`, answer: bp * m * 100, ...Tr.T('Basispunten', '1 bp van €1 mln = €100', `${bp} × ${m} × 100 = €${bp * m * 100}`) }; }
      if (t === 2) { const s = U.pick([16, 20, 24, 32, 40, 48, 64, 80]); return { text: `Jaarvolatiliteit ${s}%. Ongeveer hoeveel % per dag (1σ)?`, long: true, answer: s / 16, relTol: 0.02, ...Tr.T('Jaar- naar dagvolatiliteit', 'σ_dag ≈ σ_jaar / √252 ≈ σ_jaar / 16', `${s} / 16 = ${U.fmt(s / 16)}%`) }; }
      const x = U.pick([0.01, 0.02, 0.05, -0.01, 0.03]); return { text: `ln(${U.m(1 + x)}) ≈ ?`, sub: '4 decimalen', answer: Math.log(1 + x), tol: 0.0003, answerLabel: U.fmt(U.round(Math.log(1 + x), 5)), ...Tr.T('Log-rendement ≈ gewoon rendement', 'ln(1 + x) ≈ x − x²/2', `${x} − ${U.r(x * x / 2)} = ${U.fmt(U.round(x - x * x / 2, 5))}`) };
    },
    // 5.6 gokken bij strafpunten
    guess() {
      const k = U.ri(2, 6), r = U.pick([1, 1, 2]), w = U.pick([1, 1, 0.5, 0.25]);
      const e = U.r(r / k - w * (k - 1) / k);
      return { text: `Goed = +${r}, fout = −${U.m(w)}. Je moet blind gokken uit <b>${k} opties</b>. Verwachte score van gokken?`, long: true, answer: e, tol: 0.011, answerLabel: U.fmt(U.round(e, 3)),
        ...Tr.T('Gokken bij strafpunten', 'E[gok] = (1/k)·goed − ((k−1)/k)·fout', `${r}/${k} − ${U.m(w)} × ${k - 1}/${k} = ${U.fmt(U.round(e, 3))}${e < 0 ? ': niet blind gokken, eerst wegstrepen!' : e === 0 ? ': neutraal' : ': gokken loont'}`) };
    },
  },
  labels: {
    roundCorrect: 'Afronden en corrigeren', priceColumn: 'Prijskolom optellen', complement: 'Complement tot 1000', overshoot: 'Aftrekken: overschieten', decSub: 'Decimalen/negatief aftrekken',
    special: 'Speciale vermenigvuldigers (×5 ×9 ×11 ×25 ×99 ×125…)', decSpecial: 'Decimaal als breuk (0.125 = 1/8)', sqdiff: '(a+b)(a−b) = a² − b²', nearBase: 'Rond basis 100', sameTens: 'Zelfde tiental, eenheden samen 10',
    neighbours: 'Buren via kwadraat (n² − n)', cross: '2×2 kruisvermenigvuldigen', threeByTwo: '3 cijfers × 2 cijfers', regroup: 'Hergroeperen (4·25, 8·125)', squares: 'Kwadraten (op 5, rond 50, rond 100)',
    divScale: 'Delen: decimalen wegschalen', divSpecial: 'Delen door 5, 15, 25, 125', divChunks: 'Delen in brokken', missing: 'Ontbrekende operand (? × 7 = 91)',
    decCount: 'Decimalen tellen (0.35 × 0.24)', halfMinus: 'Vanuit ½ of 1 corrigeren (0.45 × 62)', fracAdd: 'Breuken + − ÷', fracTable: 'Breukentabel (1/7, 1/16, 1/11…)',
    powers: 'Machten, kuben, faculteiten, wortels', newton: 'Wortel benaderen (Newton)', eliminate: 'Eliminatie: laatste cijfer en negenproef',
    pctFlip: 'Procenten omdraaien (16% van 25)', pctBuild: 'Procenten opbouwen (17.5%)', pctFrac: 'Procent als breuk (37.5% = 3/8)', pctChain: 'Opeenvolgende % (+20% −20%)', pctReverse: 'Terugrekenen na korting', recovery: 'Herstel na verlies', pctChange: 'Procentuele verandering',
    foaPow: 'FOA: (1+x)ⁿ', foaRecip: 'FOA: 1/(1±x)', rule72: 'Rule of 72', logs: 'Logaritmen: 2³⁰ of 3¹⁹?', crossFrac: 'Breuken kruiselings vergelijken', bp: 'bp, vol per dag, log-rendement', guess: 'Gokken bij strafpunten',
  },
  groups: [
    ['Optellen en aftrekken', ['roundCorrect', 'priceColumn', 'complement', 'overshoot', 'decSub']],
    ['Vermenigvuldigen', ['special', 'decSpecial', 'sqdiff', 'nearBase', 'sameTens', 'neighbours', 'cross', 'threeByTwo', 'regroup', 'squares']],
    ['Delen en breuken', ['divScale', 'divSpecial', 'divChunks', 'missing', 'decCount', 'halfMinus', 'fracAdd', 'fracTable']],
    ['Machten, wortels, benaderen', ['powers', 'newton', 'foaPow', 'foaRecip', 'rule72', 'logs', 'crossFrac', 'eliminate']],
    ['Procenten en trader-eenheden', ['pctFlip', 'pctBuild', 'pctFrac', 'pctChain', 'pctReverse', 'recovery', 'pctChange', 'bp', 'guess']],
  ],
  gen(cats) {
    for (let i = 0; i < 40; i++) { const q = Tricks.gens[U.pick(cats)](); if (q) { if (q.text.length > 26 && !('long' in q)) q.long = true; return q; } }
  },
};

