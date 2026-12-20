// 80 in 8: snelle hoofdrekensommen (Optiver-stijl), plus varianten van Flow, Akuna, Maven, Da Vinci.
const MentalMath = {
  // Elke generator krijgt een niveau 1-3 en geeft {text, answer, ...} terug.
  gens: {
    add(l) {
      const f = U.ri(0, l === 1 ? 2 : 4);
      if (f === 1) { // drie of vier getallen
        const xs = Array.from({ length: l === 1 ? 3 : U.ri(3, 4) }, () => U.ri(l === 1 ? 11 : 25, l === 3 ? 999 : 99));
        const tot = xs.reduce((s, x) => s + x, 0);
        return { text: xs.join(' + '), answer: tot, ...Tr.T('Zoek paren die rond uitkomen', 'tel eerst wat samen op 0 eindigt, dan de rest', `${xs.join(' + ')} = ${tot}`) };
      }
      if (f === 2) { // afronden en corrigeren
        const a = U.ri(1, l === 1 ? 9 : 49) * 10 ** (l === 1 ? 1 : 2) - U.ri(1, 4), b = U.ri(12, l === 1 ? 99 : 999), up = a + (10 ** (l === 1 ? 1 : 2) - a % 10 ** (l === 1 ? 1 : 2));
        return { text: `${b} + ${a}`, answer: a + b, ...Tr.T('Afronden en corrigeren', 'b + (rond − c) = (b + rond) − c', `${b} + ${up} − ${up - a} = ${a + b}`) };
      }
      if (f === 3) { // vier cijfers met eindigend op 9/8
        const a = U.ri(1000, 9999), b = U.ri(1, 9) * 1000 - U.ri(1, 30);
        const up = Math.ceil(b / 1000) * 1000;
        return { text: `${a} + ${b}`, answer: a + b, ...Tr.T('Afronden en corrigeren', 'a + b = a + (b rond) − verschil', `${a} + ${up} − ${up - b} = ${a + b}`) };
      }
      if (f === 4) { // ontbrekende term
        const a = U.ri(120, 899), c = U.ri(a + 50, 1500);
        return { text: `${a} + ? = ${c}`, answer: c - a, ...Tr.T('Ontbrekende operand', '? = c − a (kassamethode: tel op vanaf a)', `${a} → ${Math.ceil(a / 100) * 100} is ${Math.ceil(a / 100) * 100 - a}, → ${c} is ${c - Math.ceil(a / 100) * 100}: samen ${c - a}`) };
      }
      let a, b;
      if (l === 1) { a = U.ri(12, 99); b = U.ri(12, 99); }
      else if (l === 2) { a = U.ri(100, 999); b = U.ri(25, 999); }
      else { a = U.ri(1000, 9999); b = U.ri(100, 9999); }
      const hi = Math.floor(b / 10 ** (String(b).length - 1)) * 10 ** (String(b).length - 1);
      return { text: `${a} + ${b}`, answer: a + b, ...Tr.T('Links naar rechts, één lopend totaal', 'a + b = (a + grootste deel van b) + rest', `${a} + ${hi} = ${a + hi}, + ${b - hi} = ${a + b}`) };
    },
    sub(l) {
      const f = U.ri(0, l === 1 ? 2 : 5);
      if (f === 1) { // complement tot 100/1000/10000
        const base = [100, 1000, 10000][Math.min(l, 3) - 1]; let b; do b = U.ri(base / 10 + 1, base - 1); while (b % 10 === 0);
        return { text: `${base} − ${b}`, answer: base - b, ...Tr.T(`Complement tot ${base}`, 'elk cijfer van 9 af, het laatste van 10', `${base} − ${b} = ${base - b}`) };
      }
      if (f === 2) { // negatief resultaat
        const a = U.ri(12, l === 1 ? 99 : 999), b = U.ri(a + 5, l === 1 ? 150 : 1500);
        return { text: `${a} − ${b}`, answer: a - b, ...Tr.T('Negatief resultaat: draai om', 'a − b = −(b − a)', `−(${b} − ${a}) = ${a - b}`) };
      }
      if (f === 3) { // aftrekken van iets dat op 99/98 eindigt
        const b = U.ri(2, 9) * 100 - U.ri(1, 3), a = U.ri(b + 20, 1999);
        return { text: `${a} − ${b}`, answer: a - b, ...Tr.T('Overschieten', 'a − (rond − c) = a − rond + c', `${a} − ${b + (100 - b % 100)} + ${100 - b % 100} = ${a - b}`) };
      }
      if (f === 4) { // kettingaftrekking
        const a = U.ri(500, 2000), b = U.ri(50, 400), c = U.ri(50, 400);
        return { text: `${a} − ${b} − ${c}`, answer: a - b - c, ...Tr.T('Eerst samenvoegen', 'a − b − c = a − (b + c)', `${a} − ${b + c} = ${a - b - c}`) };
      }
      if (f === 5) { // ontbrekende term
        const a = U.ri(300, 1500), b = U.ri(50, a - 30);
        return { text: `${a} − ? = ${a - b}`, answer: b, ...Tr.T('Ontbrekende operand', 'a − ? = c ⇒ ? = a − c', `${a} − ${a - b} = ${b}`) };
      }
      let a, b;
      if (l === 1) { a = U.ri(30, 150); b = U.ri(11, a - 1); }
      else if (l === 2) { a = U.ri(200, 1500); b = U.ri(50, 999); }
      else { a = U.ri(1000, 9999); b = U.ri(100, 9999); }
      const up = Math.ceil(b / 10) * 10;
      return { text: `${a} − ${b}`, answer: a - b, ...(a < b ? Tr.T('Negatief resultaat: draai om', 'a − b = −(b − a)', `−(${b} − ${a}) = ${a - b}`) : b % 10 >= 6 ? Tr.T('Overschieten', 'a − b = a − (b rond omhoog) + verschil', `${a} − ${up} = ${a - up}, + ${up - b} = ${a - b}`)
        : Tr.T('Kassamethode (optellen vanaf b)', 'a − b = stap van b naar a', `${b} → ${up} is ${up - b}, ${up} → ${a} is ${a - up}: samen ${a - b}`)) };
    },
    mul(l) {
      // vaak een som waar een truc op past, zoals in de echte test
      const f = U.weighted([[0, 4], [1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, l > 1 ? 1 : 0], [7, l > 1 ? 1 : 0], [8, 1]]);
      let a, b;
      if (f === 1) { const m = U.pick([5, 9, 11, 12, 15, 25, 50, 99, 125]); a = m === 125 ? U.ri(2, 24) * 4 : U.ri(12, l === 1 ? 49 : 99); b = m; }
      else if (f === 2) { const m = U.pick([20, 30, 40, 50, 60, 70, 80, 90, 100]), d = U.ri(1, l === 1 ? 3 : 8); a = m - d; b = m + d; }
      else if (f === 3) { const t = U.ri(1, 9); let u; do u = U.ri(1, 9); while (u === 5); a = 10 * t + u; b = 10 * t + 10 - u; }
      else if (f === 4) { a = U.ri(12, 89); b = a + 1; }
      else if (f === 5) { const hi = Math.random() < .3; a = hi ? U.ri(101, 112) : U.ri(88, 99); b = hi ? U.ri(101, 112) : U.ri(88, 99); }
      else if (f === 6) { a = U.ri(101, 999); b = U.ri(11, 29); }
      else if (f === 7) { a = U.ri(12, 99) * 10; b = U.ri(2, 9) * U.pick([10, 100]); }
      else if (f === 8) { a = U.ri(13, 19); b = U.ri(12, 19); } // tafels t/m 20
      else if (l === 1) { a = U.ri(12, 99); b = U.ri(3, 9); }
      else if (l === 2) { if (Math.random() < .5) { a = U.ri(12, 49); b = U.ri(11, 29); } else { a = U.ri(101, 999); b = U.ri(3, 9); } }
      else { if (Math.random() < .6) { a = U.ri(21, 99); b = U.ri(21, 99); } else { a = U.ri(101, 999); b = U.ri(11, 25); } }
      if (Math.random() < .5) [a, b] = [b, a];
      if (f === 8 && Math.random() < .5) return { text: `? × ${a} = ${a * b}`, answer: b, ...Tr.T('Ontbrekende operand (tafels t/m 20)', '? × a = c ⇒ ? = c / a', `${a * b} / ${a} = ${b}`) };
      return { text: `${a} × ${b}`, answer: a * b, ...Tr.mul(a, b) };
    },
    div(l) {
      const f = U.ri(0, l === 1 ? 2 : 5);
      let b, q;
      if (f === 1) { b = U.pick([5, 25, 125, 15, 50]); q = U.ri(4, l === 1 ? 40 : 300); }
      else if (f === 2) { b = U.ri(3, 19); q = U.ri(3, 19); const n = b * q; if (Math.random() < .5) return { text: `${n} ÷ ? = ${b}`, answer: q, ...Tr.T('Ontbrekende operand', 'c / ? = a ⇒ ? = c / a', `${n} / ${b} = ${q}`) }; }
      else if (f === 3) { b = U.pick([4, 8, 16, 12, 24, 32]); q = U.ri(12, 99); }
      else if (f === 4) { const k = U.pick([10, 100, 1000]); b = U.ri(2, 9) * k; q = U.ri(3, 90); }
      else if (f === 5) { b = U.ri(11, 49); q = U.ri(21, 199); }
      else if (l === 1) { b = U.ri(2, 9); q = U.ri(3, 30); }
      else if (l === 2) { b = U.ri(3, 25); q = U.ri(12, 99); }
      else { b = U.ri(11, 49); q = U.ri(21, 199); }
      if (f === 4) { const k = 10 ** Math.floor(Math.log10(b)), d = b / k; return { text: `${b * q} ÷ ${b}`, answer: q, ...Tr.T('Nullen wegstrepen', 'a·10ᵏ / b·10ᵏ = a / b', `${b * q} / ${b} = ${d * q} / ${d} = ${q}`) }; }
      if (f === 3) return { text: `${b * q} ÷ ${b}`, answer: q, ...Tr.T('Herhaald halveren', `/${b} = ${'/2 '.repeat(Math.log2(b & -b)).trim()}${b / (b & -b) > 1 ? ' en /' + b / (b & -b) : ''}`, `${b * q} / ${b} = ${q}`) };
      return { text: `${b * q} ÷ ${b}`, answer: q, ...Tr.div(b * q, b) };
    },
    decadd(l) {
      const d = l === 1 ? 1 : 2;
      const a = U.ri(10, l === 3 ? 9999 : 999) / 10 ** d, b = U.ri(10, l === 3 ? 9999 : 999) / 10 ** U.ri(1, d);
      const op = Math.random() < .5 ? '+' : '−';
      const r = U.r(op === '+' ? a + b : a - b);
      return { text: `${U.m(a)} ${op} ${U.m(b)}`, answer: r, ...(r < 0 ? Tr.T('Negatief resultaat: draai om', 'a − b = −(b − a)', `−(${U.m(b)} − ${U.m(a)}) = ${U.m(r)}`)
        : Tr.T('Decimalen: komma’s onder elkaar, links naar rechts', 'eerst de helen, dan de decimalen', `${U.m(a)} ${op} ${Math.trunc(b)} = ${U.m(U.r(op === '+' ? a + Math.trunc(b) : a - Math.trunc(b)))}, ${op} ${U.m(U.r(b - Math.trunc(b)))} = ${U.m(r)}`)) };
    },
    decmul(l) {
      const t = U.ri(0, l === 1 ? 1 : 3); let a, b;
      if (t === 0) { a = U.ri(11, 99) / 10; b = U.ri(3, 9); }          // 4.7 × 6
      else if (t === 1) { a = U.ri(11, 99) / 100; b = U.ri(12, 99); }  // 0.45 × 62
      else if (t === 2) { a = U.ri(11, 49) / 10; b = U.ri(11, 49) / 10; } // 2.4 × 3.1
      else { a = U.ri(101, 999) / 100; b = U.ri(11, 99) / 10; }        // 3.25 × 4.8
      const da = (String(a).split('.')[1] || '').length, db = (String(b).split('.')[1] || '').length;
      const ia = Math.round(a * 10 ** da), ib = Math.round(b * 10 ** db);
      return { text: `${U.m(a)} × ${U.m(b)}`, answer: U.r(a * b), ...Tr.T('Decimalen tellen', 'reken zonder komma, zet er daarna (decimalen a + decimalen b) terug', `${ia} × ${ib} = ${ia * ib} (${Tr.mul(ia, ib).trick.toLowerCase()}), ${da + db} decimalen → ${U.m(U.r(a * b))}`) };
    },
    decdiv(l) {
      const t = U.ri(0, l === 1 ? 0 : 2); let a, b;
      if (t === 0) { b = U.pick([0.2, 0.4, 0.5, 0.25, 0.3, 0.6, 0.8, 0.9, 1.5]); const q = U.ri(4, 60); a = U.r(b * q); const k = b === 0.25 ? 100 : 10;
        return { text: `${U.m(a)} ÷ ${U.m(b)}`, answer: q, ...Tr.T('Decimalen wegschalen', 'a / b = (a × 10ᵏ) / (b × 10ᵏ)', `× ${k}: ${U.m(U.r(a * k))} / ${U.m(U.r(b * k))} = ${q}`) }; }
      if (t === 1) { b = U.pick([4, 8, 16, 20, 25, 40]); const q = U.ri(5, 99) / U.pick([4, 8]); a = U.r(b * q);
        return { text: `${U.m(a)} ÷ ${b}`, answer: U.r(q), ...Tr.T('Halveren tot je de deler kwijt bent', `/${b} = ${b === 25 ? '×4 en /100' : b === 20 ? '/2 en /10' : b === 40 ? '/4 en /10' : 'steeds /2'}`, `${U.m(a)} / ${b} = ${U.m(U.r(q))}`) }; }
      b = U.ri(6, 19); const q = U.ri(11, 99) / 10; a = U.r(b * q);
      return { text: `${U.m(a)} ÷ ${b}`, answer: q, ...Tr.T('Delen in brokken', 'zoek een veelvoud van de deler, deel de rest', `${b} × ${Math.floor(q)} = ${b * Math.floor(q)}, rest ${U.m(U.r(a - b * Math.floor(q)))} = ${b} × ${U.m(U.r(q - Math.floor(q)))} → ${U.m(q)}`) };
    },
    frac(l) {
      const d = U.pick(l === 1 ? [2, 3, 4, 5, 10] : [3, 4, 5, 6, 7, 8, 9, 12, 16]);
      const n = U.ri(1, d - 1), k = U.ri(2, l === 1 ? 12 : 25), f = new F(n, d);
      return { text: `${f.html()} van ${f.d * k}`, answer: f.n * k, ...Tr.T('Breuk van een getal: eerst delen, dan vermenigvuldigen', 'n/d van x = (x / d) × n', `${f.d * k} / ${f.d} = ${k}, × ${f.n} = ${f.n * k}`) };
    },
    fracops(l) {
      const dens = l === 1 ? [2, 3, 4, 6] : [2, 3, 4, 5, 6, 7, 8, 9, 12];
      const a = new F(U.ri(1, 7), U.pick(dens)), b = new F(U.ri(1, 7), U.pick(dens));
      const op = U.pick(l === 1 ? ['+', '−'] : ['+', '−', '×', '÷']);
      const res = op === '+' ? a.add(b) : op === '−' ? a.sub(b) : op === '×' ? a.mul(b) : a.div(b);
      const tr = op === '×' ? Tr.T('Breuken vermenigvuldigen', 'a/b × c/d = ac / bd (eerst kruiselings vereenvoudigen)', `${a.n}·${b.n} / ${a.d}·${b.d} = ${res}`)
        : op === '÷' ? Tr.T('Delen door een breuk', 'a/b ÷ c/d = a/b × d/c', `${a} × ${b.d}/${b.n} = ${res}`)
        : Tr.T('Breuken optellen/aftrekken', 'a/b ± c/d = (ad ± bc) / bd', `(${a.n}·${b.d} ${op} ${b.n}·${a.d}) / ${a.d * b.d} = ${res}`);
      return { text: `${a.html()} ${op} ${b.html()}`, ansF: res, sub: 'als breuk (bijv. 7/12) of decimaal', answerLabel: `${res} (≈ ${U.fmt(U.round(res.v, 4))})`, ...tr };
    },
    fracdec(l) {
      const dir = Math.random() < .6;
      const pool = l === 1 ? [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [1, 8], [3, 8], [1, 10]] :
        [[1, 8], [3, 8], [5, 8], [7, 8], [1, 16], [3, 16], [5, 16], [1, 3], [2, 3], [1, 6], [5, 6], [1, 7], [1, 9], [4, 9], [1, 12], [5, 12], [7, 20], [9, 40], [3, 25], [11, 16], [1, 11], [2, 7]];
      const [n, d] = U.pick(pool); const f = new F(n, d);
      const tr = Tr.T('Breukentabel (blind kennen)', '1/7 = 0.142857, 1/8 = 0.125, 1/9 = 0.111, 1/11 = 0.0909, 1/12 = 0.0833, 1/16 = 0.0625',
        d === 7 ? `cyclus 142857: ${f} = ${U.round(f.v, 6)}` : d === 16 ? `${n} × 0.0625 = ${f.v}` : d === 8 ? `${n} × 0.125 = ${f.v}` : d === 11 ? `n/11 = 0.(9n): ${U.round(f.v, 4)}` : `${f} = ${U.round(f.v, 4)}`);
      if (dir) return { text: `${f.html()} als decimaal`, answer: f.v, tol: 0.0006, answerLabel: U.fmt(U.round(f.v, 4)), sub: 'minstens 3 decimalen', ...tr };
      if (Number.isInteger(U.r(f.v * 1000))) return { text: `${U.fmt(f.v)} als breuk`, ansF: f, answerLabel: String(f), check: s => (U.parseFrac(s) || { eq: () => false }).eq(f) && /\//.test(s), sub: 'bijv. 3/8', ...tr };
      return { text: `${f.html()} als decimaal`, answer: f.v, tol: 0.0006, answerLabel: U.fmt(U.round(f.v, 4)), ...tr };
    },
    pct(l) {
      let p, n;
      if (l === 1) { p = U.pick([10, 20, 25, 50, 75, 5]); n = U.ri(2, 40) * 20; }
      else if (l === 2) { p = U.ri(1, 19) * 5; n = U.ri(4, 90) * 10; }
      else { p = U.pick([12.5, 17.5, 3.5, 7.5, 2.5, 37.5, 62.5, 15, 35, 45, 0.5, 1.25]); n = U.ri(8, 160) * 4; }
      const ans = U.r(p * n / 100);
      const fr = { 12.5: '1/8', 37.5: '3/8', 62.5: '5/8', 25: '1/4', 75: '3/4', 50: '1/2', 20: '1/5' }[p];
      const tr = fr ? Tr.T('Procent als breuk', `${U.m(p)}% = ${fr}`, `${n} × ${fr} = ${U.m(ans)}`)
        : (n % 100 === 0 || [25, 50, 20].includes(n)) && p > 10 ? Tr.T('Procenten omdraaien', 'x% van y = y% van x', `${n}% van ${U.m(p)} = ${U.m(ans)}`)
        : Tr.T('Opbouwen uit 10%, 5%, 1%', '10% = /10, 5% = de helft daarvan, 1% = /100', `10% = ${U.m(n / 10)}, 1% = ${U.m(n / 100)} → ${U.m(p)}% = ${U.m(ans)}`);
      return { text: `${U.m(p)}% van ${n}`, answer: ans, ...tr };
    },
    pctchange(l) {
      const a = U.pick([20, 25, 40, 50, 80, 120, 160, 200, 250, 400, 500, 800]);
      const p = U.pick(l === 1 ? [10, 20, 25, 50, -10, -20, -50] : [5, 15, 35, 12.5, 2.5, -5, -15, -12.5, -30, 60, 150]);
      const b = U.r(a * (1 + p / 100));
      if (Math.random() < .5) return { text: `Van ${a} naar ${U.m(b)}: hoeveel % verandering?`, answer: p, sub: 'daling = negatief', long: true,
        ...Tr.T('Procentuele verandering', 'Δ% = (nieuw − oud) / oud × 100%', `${U.m(U.r(b - a))} / ${a} = ${U.m(p)}%`) };
      return { text: `${U.m(a)} ${p > 0 ? 'plus' : 'min'} ${U.m(Math.abs(p))}%`, answer: b, ...Tr.T('Vermenigvuldigen met de groeifactor', 'a × (1 + p)', `${a} × ${U.m(U.r(1 + p / 100))} = ${U.m(b)} (of ${a} ${p > 0 ? '+' : '−'} ${U.m(U.r(Math.abs(p) * a / 100))})`) };
    },
    sq(l) {
      if (l === 1) { const a = U.ri(11, 25); return { text: `${a}²`, answer: a * a, ...Tr.T('Kwadraten 11–25 (stampen)', '121, 144, 169, 196, 225, 256, 289, 324, 361, 400, 441, 484, 529, 576, 625', Tr.sq(a).explain) }; }
      if (l === 2) { const a = U.ri(26, 99); return { text: `${a}²`, answer: a * a, ...Tr.sq(a) }; }
      const a = U.pick([U.ri(101, 125), U.ri(11, 49) / 10, U.ri(1, 9) / 100 + 1, U.ri(31, 99) * 10 + 5]);
      if (Number.isInteger(a)) return { text: `${a}²`, answer: a * a, ...Tr.sq(a) };
      const d = (String(a).split('.')[1] || '').length, ia = Math.round(a * 10 ** d), t = Tr.sq(ia);
      return { text: `${U.m(a)}²`, answer: U.r(a * a), trick: t.trick + ' + decimalen tellen', formula: t.formula, explain: `${ia}² = ${ia * ia} (${t.explain}), ${2 * d} decimalen → ${U.m(U.r(a * a))}` };
    },
    sqrt(l) {
      const a = l === 1 ? U.ri(4, 20) : l === 2 ? U.ri(11, 40) : U.pick([U.ri(41, 99), U.ri(11, 30) / 10]);
      const n = U.r(a * a);
      return { text: `√${U.m(n)}`, answer: a, ...Tr.T('Wortel via laatste cijfer en grenzen', 'laatste cijfer van n → laatste cijfer van √n; tientallen via grenzen (40² = 1600, 50² = 2500…)',
        Number.isInteger(a) ? `${Math.floor(a / 10) * 10}² = ${(Math.floor(a / 10) * 10) ** 2} ≤ ${n} < ${(Math.floor(a / 10) * 10 + 10) ** 2}; eindigt op ${n % 10} → ${a}` : `√${U.m(n)} = √${U.m(U.r(n * 100))} / 10 = ${U.m(a)}`) };
    },
    pow(l) {
      const t = U.ri(0, l === 1 ? 1 : 3);
      if (t === 0) { const e = U.ri(4, l === 1 ? 10 : 16); return { text: `2<sup>${e}</sup>`, answer: 2 ** e, ...Tr.T('Machten van 2 (stampen)', '2¹⁰ = 1024, 2¹² = 4096, 2¹⁶ = 65536', e > 10 ? `1024 × 2<sup>${e - 10}</sup> = ${2 ** e}` : `2<sup>${e}</sup> = ${2 ** e}`) }; }
      if (t === 1) { const b = U.pick([3, 4, 5, 6, 7]), e = U.ri(2, b === 3 ? 6 : 4); return { text: `${b}<sup>${e}</sup>`, answer: b ** e, ...Tr.T('Machten opbouwen (3ⁿ stampen)', 'bⁿ = bⁿ⁻¹ × b; 3, 9, 27, 81, 243, 729', `${b}<sup>${e - 1}</sup> × ${b} = ${b ** (e - 1)} × ${b} = ${b ** e}`) }; }
      if (t === 2) { const b = U.pick([0.5, 0.2, 0.1, 1.1, 0.3, 1.5]), e = U.ri(2, 4); const ib = Math.round(b * 10);
        return { text: `${U.m(b)}<sup>${e}</sup>`, answer: U.r(b ** e), ...Tr.T('Macht van een decimaal: decimalen tellen', '(x/10)ⁿ = xⁿ / 10ⁿ', `${ib}<sup>${e}</sup> = ${ib ** e}, ${e} decimalen → ${U.m(U.r(b ** e))}`) }; }
      const b = U.ri(11, 20); return { text: `${b}³`, answer: b ** 3, ...Tr.T('Kuben: kwadraat × getal', 'b³ = b² × b', `${b}² = ${b * b}, × ${b}: ${Tr.mul(b * b, b).explain}`) };
    },
    neg(l) {
      const a = U.ri(-99, 99) || 7, b = U.ri(-99, 99) || -3, op = U.pick(['+', '−', '×']);
      const bb = l === 1 && op === '×' ? U.ri(-9, 9) || 2 : b;
      const v = op === '+' ? a + bb : op === '−' ? a - bb : a * bb;
      return { text: `${U.m(a)} ${op} ${U.p(bb)}`, answer: v, ...Tr.T('Tekenregels', op === '×' ? 'min × min = plus, min × plus = min' : 'a − (−b) = a + b; a + (−b) = a − b',
        op === '×' ? `${Math.abs(a)} × ${Math.abs(bb)} = ${Math.abs(v)}, teken ${v < 0 ? 'min' : 'plus'} → ${U.m(v)}` : `${U.m(a)} ${(op === '+') === (bb >= 0) ? '+' : '−'} ${Math.abs(bb)} = ${U.m(v)}`) };
    },
    multi(l) {
      if (Math.random() < .5) {
        const n = l === 1 ? 3 : 4; const xs = Array.from({ length: n }, () => U.ri(2, 30) - U.pick([0.01, 0.02, 0.03, 0.05, 0.1, 0]));
        const rs = xs.map(x => Math.round(x)), tot = U.r(xs.reduce((s, x) => s + x, 0)), corr = U.r(rs.reduce((a, b) => a + b, 0) - tot);
        return { text: xs.map(U.m).join(' + '), answer: tot, ...Tr.T('Prijskolom: afronden, aan het eind corrigeren', 'Σ(rond) − Σ(afrondingen)', `${rs.join(' + ')} = ${rs.reduce((a, b) => a + b, 0)}, − ${U.m(corr)} = ${U.m(tot)}`) };
      }
      const a = U.ri(2, 12), b = U.ri(2, 25), c = U.ri(2, 99), d = U.ri(2, 9);
      const forms = [[`${a} × ${b} + ${c}`, a * b + c], [`${c} − ${a} × ${d}`, c - a * d], [`${a * d} ÷ ${d} + ${b} × ${a}`, a + b * a], [`(${a} + ${b}) × ${d}`, (a + b) * d], [`${c} + ${b * d} ÷ ${d} − ${a}`, c + b - a]];
      const [t, v] = U.pick(forms); return { text: t, answer: v, ...Tr.T('Volgorde van bewerkingen', 'haakjes → × en ÷ → + en −', `${t} = ${v}`) };
    },
    eq(l) {
      const x = U.ri(-12, 20) || 4, a = U.ri(2, l === 1 ? 9 : 15), b = U.ri(-30, 40) || 5;
      const t = U.ri(0, l === 1 ? 0 : 2);
      const E = (f, e) => Tr.T('Vergelijking: alles met x naar één kant', f, e);
      if (t === 0) return { text: `${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${a * x + b}`, answer: x, sub: 'x = ?', ...E('ax + b = c ⇒ x = (c − b) / a', `(${a * x + b} ${b >= 0 ? '−' : '+'} ${Math.abs(b)}) / ${a} = ${a * x} / ${a} = ${x}`) };
      if (t === 1) { const c = U.ri(2, 6), d = a * x + b - c * x; if (a === c) return null; return { text: `${a}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${c}x ${d >= 0 ? '+' : '−'} ${Math.abs(d)}`, answer: x, sub: 'x = ?', ...E('ax + b = cx + d ⇒ x = (d − b) / (a − c)', `(${d} − ${U.p(b)}) / (${a} − ${c}) = ${d - b} / ${a - c} = ${x}`) }; }
      const k = U.ri(2, 6); return { text: `x / ${k} ${b >= 0 ? '+' : '−'} ${Math.abs(b)} = ${U.m(x + b)}`, answer: x * k, sub: 'x = ?', ...E('x/k + b = c ⇒ x = k(c − b)', `${k} × (${U.m(x + b)} − ${U.p(b)}) = ${k} × ${x} = ${x * k}`) };
    },
    units(l) {
      const t = U.ri(0, 4);
      const B = (e, f = '1 bp = 0.01% = 0.0001') => Tr.T('Basispunten en ticks', f, e);
      if (t === 0) { const bp = U.ri(1, 250); return { text: `${bp} bp = ? %`, answer: U.r(bp / 100), sub: '1 bp = 0.01%', ...B(`${bp} / 100 = ${U.m(U.r(bp / 100))}%`) }; }
      if (t === 1) { const p = U.ri(1, 300) / 100; return { text: `${U.m(p)}% = ? bp`, answer: Math.round(p * 100), ...B(`${U.m(p)} × 100 = ${Math.round(p * 100)} bp`) }; }
      if (t === 2) { const bp = U.pick([5, 10, 15, 20, 25, 50, 75]), m = U.pick([1, 2, 4, 5, 10, 20, 50]); return { text: `${bp} bp van €${m} mln = ? euro`, answer: bp * m * 100, long: true, ...B(`${bp} × ${m} × €100 = €${bp * m * 100}`, '1 bp van €1 mln = €100') }; }
      if (t === 3) { const q = U.pick([100, 200, 250, 500, 1000, 2500]), p = U.ri(101, 999) / 10; return { text: `${q} lots × €${U.m(p)} = ? (in euro)`, answer: U.r(q * p), ...Tr.T(q === 250 || q === 2500 ? '×25: ×100 en /4' : 'Nullen apart', q === 250 || q === 2500 ? 'a × 250 = a × 1000 / 4' : 'a × 500 = a × 1000 / 2', `${U.m(p)} × ${q} = ${U.m(U.r(q * p))}`) }; }
      const tick = U.pick([0.01, 0.05, 0.25, 0.5]), n = U.ri(2, 40), q = U.pick([10, 50, 100, 500]);
      return { text: `${n} ticks van ${U.m(tick)} × ${q} stuks = ? P&L`, answer: U.r(n * tick * q), long: true, ...B(`${n} × ${U.m(tick)} = ${U.m(U.r(n * tick))} per stuk, × ${q} = ${U.m(U.r(n * tick * q))}`, 'P&L = ticks × tickgrootte × aantal') };
    },
    tables(l) {
      const a = U.ri(l === 1 ? 6 : 11, l === 1 ? 12 : 20), b = U.ri(l === 3 ? 11 : 2, l === 1 ? 12 : 20);
      const t = U.ri(0, 2);
      if (t === 1) return { text: `${a * b} ÷ ${a}`, answer: b, ...Tr.T('Tafels t/m 20 (omgekeerd)', `? × ${a} = ${a * b}`, `${a} × ${b} = ${a * b}`) };
      return { text: `${a} × ${b}`, answer: a * b, ...Tr.T('Tafels t/m 20 (stampen)', 'a × b met a, b ≤ 20: splits in (10 + x)', a > 10 && b > 10 ? `(10 + ${a - 10}) × ${b} = ${10 * b} + ${(a - 10) * b} = ${a * b}` : `${a} × ${b} = ${a * b}`) };
    },
    missing(l) {
      const t = U.ri(0, l === 1 ? 2 : 5);
      if (t === 0) { const a = U.ri(3, l === 1 ? 12 : 25), b = U.ri(3, l === 1 ? 12 : 30); return { text: `? × ${a} = ${a * b}`, answer: b, ...Tr.T('Ontbrekende operand', '? × a = c ⇒ ? = c / a', `${a * b} / ${a} = ${b}`) }; }
      if (t === 1) { const a = U.ri(2, 12), q = U.ri(3, 30); return { text: `? ÷ ${a} = ${q}`, answer: a * q, ...Tr.T('Ontbrekende operand', '? / a = c ⇒ ? = a × c', `${a} × ${q} = ${a * q}`) }; }
      if (t === 2) { const c = U.ri(50, 300), a = U.ri(12, c - 10); return { text: `${a} + ? = ${c}`, answer: c - a, ...Tr.T('Ontbrekende operand', '? = c − a', `${c} − ${a} = ${c - a}`) }; }
      if (t === 3) { const x = U.pick([0.2, 0.4, 0.5, 0.25, 0.75, 1.5, 0.6, 0.8]), y = U.ri(4, 40) * (x === 0.75 ? 4 : 1); const c = U.r(x * y);
        return { text: `${U.m(x)} × ? = ${U.m(c)}`, answer: y, ...Tr.T('Ontbrekende operand met decimalen', '? = c / a; schaal de komma weg', `${U.m(c)} / ${U.m(x)} = ${y}`) }; }
      if (t === 4) { const p = U.pick([10, 20, 25, 50, 75, 5, 15]), y = U.ri(2, 40) * 20, r = U.r(p * y / 100);
        return { text: `${p}% van ? = ${U.m(r)}`, answer: y, ...Tr.T('Terugrekenen vanuit een percentage', '? = deel / p', `${U.m(r)} / ${p / 100} = ${y}`) }; }
      const a = U.ri(2, 9), b = U.ri(2, 30), c = U.ri(2, 50);
      return { text: `${a} × ? + ${c} = ${a * b + c}`, answer: b, ...Tr.T('Ontbrekende operand: van buiten naar binnen', 'eerst de + ongedaan maken, dan de ×', `(${a * b + c} − ${c}) / ${a} = ${b}`) };
    },
    avg(l) {
      const n = U.ri(3, l === 1 ? 4 : 5), anchor = U.ri(2, 9) * (l === 3 ? 100 : 10), xs = Array.from({ length: n }, () => anchor + U.ri(-9, 9) * (l === 3 ? 3 : 1));
      const tot = xs.reduce((s, x) => s + x, 0); if (tot % n) xs[0] += n - (tot % n);
      const t2 = xs.reduce((s, x) => s + x, 0), av = t2 / n;
      return { text: `Gemiddelde van ${xs.join(', ')}`, long: false, answer: av, ...Tr.T('Gemiddelde via een anker', 'x̄ = anker + gemiddelde van de afwijkingen', `anker ${anchor}: afwijkingen ${xs.map(x => U.p(x - anchor)).join(', ')} → som ${U.m(t2 - n * anchor)}, / ${n} = ${U.m((t2 - n * anchor) / n)} → ${U.m(av)}`) };
    },
    scale(l) {
      const t = U.ri(0, 3);
      if (t === 0) { const d = U.ri(2, 9), e = U.ri(2, 9), a = d / U.pick([10, 100]), b = e * U.pick([100, 1000]); return { text: `${U.m(a)} × ${b}`, answer: U.r(a * b), ...Tr.T('Machten van 10 apart', 'reken de cijfers los, tel daarna nullen min decimalen', `${d} × ${e} = ${d * e}; ${U.m(a)} × ${b} = ${U.m(U.r(a * b))}`) }; }
      if (t === 1) { const d = U.pick([0.2, 0.4, 0.5, 0.08, 0.04, 0.06, 0.3]), q = U.ri(2, 90) * U.pick([10, 100]); const n = U.r(d * q);
        return { text: `${U.m(n)} ÷ ${U.m(d)}`, answer: q, ...Tr.T('Delen door een decimaal: komma wegschalen', 'a / 0.0x = (a × 100) / x', `${U.m(n)} / ${U.m(d)} = ${U.m(U.r(n * 100))} / ${U.m(U.r(d * 100))} = ${q}`) }; }
      if (t === 2) { const a = U.ri(11, 99) * 10, b = U.pick([0.002, 0.003, 0.02, 0.05, 0.005]); return { text: `${a} × ${U.m(b)}`, answer: U.r(a * b), ...Tr.T('Machten van 10 apart', 'a × (b × 10⁻ᵏ) = (a × b) × 10⁻ᵏ', `${a} × ${Math.round(b * 1000)} = ${a * Math.round(b * 1000)}, / 1000 = ${U.m(U.r(a * b))}`) }; }
      const a = U.ri(12, 99), k = U.pick([10, 100, 1000]), d = U.pick([10, 100]);
      return { text: `${a * k} ÷ ${d}`, answer: a * k / d, ...Tr.T('Nullen wegstrepen', 'deel door 10ᵏ = komma k plaatsen naar links', `${a * k} / ${d} = ${U.m(a * k / d)}`) };
    },
    sqdiff(l) {
      if (Math.random() < .5) { const a = U.ri(15, l === 1 ? 40 : 99), b = U.ri(5, a - 3); return { text: `${a}² − ${b}²`, answer: a * a - b * b, ...Tr.T('Verschil van kwadraten', 'a² − b² = (a + b)(a − b)', `(${a + b}) × (${a - b}) = ${(a + b) * (a - b)}`) }; }
      const m = U.pick([20, 30, 40, 50, 60, 70, 80, 90, 100, 200]), d = U.ri(1, 9);
      return { text: `${m - d} × ${m + d}`, answer: (m - d) * (m + d), ...Tr.mul(m - d, m + d) };
    },
    pctrev(l) {
      const t = U.ri(0, 2);
      if (t === 0) { const p = U.pick([5, 10, 15, 20, 25, 40, 75, 12.5]), y = U.ri(2, 40) * 8, x = U.r(p * y / 100); return { text: `${U.m(x)} is ${U.m(p)}% van ?`, answer: y, ...Tr.T('Terugrekenen vanuit een percentage', 'geheel = deel / p', `${U.m(x)} / ${p / 100} = ${y}`) }; }
      if (t === 1) { const y = U.pick([20, 25, 40, 50, 80, 120, 200, 250, 400]), p = U.pick([5, 10, 15, 20, 25, 30, 35, 40, 60, 75, 12.5]), x = U.r(p * y / 100);
        return { text: `${U.m(x)} is hoeveel % van ${y}?`, answer: p, ...Tr.T('Deel als percentage', 'p = deel / geheel × 100%', `${U.m(x)} / ${y} = ${U.m(p / 100)} = ${U.m(p)}%`) }; }
      const a = U.ri(2, 30) * 10, p = U.pick([10, 20, 25, 50]), dn = Math.random() < .5, b = U.r(a * (1 + (dn ? -p : p) / 100));
      return { text: `Na ${dn ? 'een daling' : 'een stijging'} van ${p}% is het ${U.m(b)}. Wat was het?`, long: true, answer: a, ...Tr.T('Terugrekenen (valkuil!)', 'origineel = nieuw / (1 ± p)', `${U.m(b)} / ${U.m(U.r(1 + (dn ? -p : p) / 100))} = ${a}`) };
    },
    money(l) {
      const t = U.ri(0, 2);
      if (t === 0) { const n = U.ri(3, 12), p = U.ri(2, 30) - U.pick([0.01, 0.05, 0.02, 0.1]); return { text: `${n} × €${p.toFixed(2)}`, answer: U.r(n * p), ...Tr.T('Prijs net onder een rond getal', 'n × (rond − c) = n × rond − n × c', `${n} × ${Math.round(p)} − ${n} × ${U.m(U.r(Math.round(p) - p))} = ${n * Math.round(p)} − ${U.m(U.r(n * (Math.round(p) - p)))} = ${U.m(U.r(n * p))}`) }; }
      if (t === 1) { const items = Array.from({ length: U.ri(2, 3) }, () => U.ri(150, 1999) / 100), tot = U.r(items.reduce((s, x) => s + x, 0)), pay = Math.ceil(tot / 10) * 10 + (tot % 10 > 8 ? 10 : 0);
        return { text: `Je betaalt €${pay} voor ${items.map(x => '€' + x.toFixed(2)).join(' + ')}. Wisselgeld?`, long: true, answer: U.r(pay - tot), ...Tr.T('Wisselgeld: kassamethode', 'tel op van het totaal naar het betaalde bedrag', `totaal €${tot.toFixed(2)}, tot €${pay} is ${U.m(U.r(pay - tot))}`) }; }
      const p = U.ri(20, 400), q = U.pick([25, 50, 125, 250, 75]); return { text: `${q} stuks × €${p}`, answer: p * q, ...Tr.mul(p, q) };
    },
    roots(l) {
      const t = U.ri(0, 2);
      if (t === 0) { const a = U.ri(2, l === 1 ? 6 : 12); return { text: `∛${a ** 3}`, answer: a, ...Tr.T('Kuben 2–12 (stampen)', '8, 27, 64, 125, 216, 343, 512, 729, 1000, 1331, 1728', `${a}³ = ${a ** 3}`) }; }
      if (t === 1) { let a; do a = U.ri(2, 15); while (a % 10 === 0); const k = U.pick([10, 100]); const n = U.r((a / k) ** 2); return { text: `√${U.m(n)}`, answer: U.r(a / k), ...Tr.T('Wortel van een decimaal: decimalen halveren', '√(x / 10²ᵏ) = √x / 10ᵏ', `√${a * a} = ${a}, ${k === 10 ? 'één' : 'twee'} decimaal → ${U.m(U.r(a / k))}`) }; }
      const a = U.ri(11, 30), k = 100; return { text: `√${a * a * k}`, answer: a * 10, ...Tr.T('Nullen in paren uit de wortel', '√(x × 100) = 10 × √x', `√${a * a} = ${a}, × 10 = ${a * 10}`) };
    },
  },
  labels: { add: 'Optellen', sub: 'Aftrekken', mul: 'Vermenigvuldigen', div: 'Delen', decadd: 'Decimalen + −', decmul: 'Decimalen ×', decdiv: 'Decimalen ÷',
    frac: 'Breuk van getal', fracops: 'Breuken + − × ÷', fracdec: 'Breuk ↔ decimaal', pct: 'Procenten', pctchange: 'Procentuele verandering',
    sq: 'Kwadraten', sqrt: 'Wortels', pow: 'Machten', neg: 'Negatieve getallen', multi: 'Meerdere bewerkingen', eq: 'Vergelijkingen (x)', units: 'Trader-eenheden (bp, ticks)', tables: 'Tafels t/m 20', missing: 'Ontbrekend getal (? × 7 = 91)', avg: 'Gemiddelde', scale: 'Machten van 10 (0.03 × 4000)', sqdiff: 'a² − b² en (m−d)(m+d)', pctrev: 'Procenten terugrekenen', money: 'Geld en wisselgeld', roots: 'Wortels en ∛', tricks: 'Handboek-trucs (gemengd)' },
  presets: {
    optiver: ['add', 'sub', 'mul', 'div', 'decadd', 'decmul', 'decdiv', 'frac', 'fracops', 'pct', 'missing', 'scale', 'tables', 'tricks'],
    flow: ['add', 'sub', 'mul', 'div', 'decmul', 'decdiv', 'pct', 'pctchange', 'pctrev', 'frac', 'avg', 'sqdiff', 'tricks'],
    akuna: ['decmul', 'decdiv', 'decadd', 'pct', 'fracdec', 'mul', 'div', 'scale', 'money'],
  },
  gen(cats, level) {
    if (cats.includes('tricks') && Math.random() < 1 / cats.length) return Tricks.gen(Object.keys(Tricks.labels).filter(k => !['logs', 'crossFrac', 'eliminate', 'guess'].includes(k)));
    cats = cats.filter(c => c !== 'tricks'); if (!cats.length) cats = ['add'];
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
  desc: 'Hoofdrekenen onder tijdsdruk: 28 soorten sommen, van optellen tot breuken, procenten, machten, vergelijkingen en bp/ticks.',
  help: 'Optiver: 80 sommen in 8 minuten, fout = −1. Flow Traders: ±75 in 10 minuten (±60% goed). Maven: ±50 in 5 minuten. Kies een firma-preset of stel zelf je somtypes samen. Decimalen met punt of komma, breuken als 3/8.',
  settings: [
    { key: 'preset', label: 'Preset (een firma-preset overschrijft tijd, aantal, somtypes en strafpunt)', options: [['eigen', 'Eigen keuze'], ['optiver', 'Optiver 80 in 8'], ['flow', 'Flow 75 in 10'], ['maven', 'Maven 50 in 5'], ['akuna', 'Akuna decimalen 7 min']], def: 'eigen' },
    { key: 'time', label: 'Tijd', options: [[60, '1 min'], [180, '3 min'], [300, '5 min'], [420, '7 min'], [480, '8 min'], [600, '10 min'], [0, 'Geen limiet']], def: 480 },
    { key: 'count', label: 'Aantal sommen', options: [[0, 'Tot de tijd op is'], [20, '20'], [50, '50'], [75, '75'], [80, '80']], def: 80 },
    { key: 'level', label: 'Niveau', options: [[1, 'Makkelijk'], [2, 'Normaal'], [3, 'Moeilijk'], ['mix', 'Gemengd']], def: 'mix' },
    { key: 'form', label: 'Antwoordvorm', options: [['type', 'Zelf typen'], ['mc', 'Meerkeuze']], def: 'type' },
    { key: 'cats', label: 'Soorten sommen', multi: true, options: Object.entries(MentalMath.labels), def: ['add', 'sub', 'mul', 'div', 'decmul', 'frac', 'pct', 'missing', 'tables', 'scale', 'tricks'] },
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
