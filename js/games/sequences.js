// Reeksen / NumberLogic: elke keer een nieuw patroon met willekeurige parameters.
const Seq = {
  // Elk patroon: lvl = vanaf welk niveau, make(len) => { terms: [...len+1 termen], rule: 'uitleg' }
  patterns: [
    { lvl: 1, name: 'rekenkundig', make(n) {
      const a = U.ri(-20, 60), d = U.pick([-11, -7, -6, -4, -3, 3, 4, 6, 7, 8, 9, 11, 12, 13, 15]);
      return { terms: Array.from({ length: n }, (_, i) => a + i * d), rule: `telkens ${d > 0 ? '+' : '−'}${Math.abs(d)}` }; } },
    { lvl: 1, name: 'meetkundig', make(n) {
      const r = U.pick([2, 3, -2, 4, 0.5]);
      const a = r === 0.5 ? U.ri(1, 9) * 2 ** (n - 1) : U.ri(1, 7);
      return { terms: Array.from({ length: n }, (_, i) => a * r ** i), rule: `telkens × ${U.m(r)}` }; } },
    { lvl: 1, name: 'oplopende verschillen', make(n) {
      const a = U.ri(1, 30), d = U.ri(-3, 6), e = U.pick([1, 2, 3, 4, -2]);
      const t = [a]; for (let i = 1; i < n; i++) t.push(t[i - 1] + d + (i - 1) * e);
      return { terms: t, rule: `verschillen ${U.m(d)}, ${U.m(d + e)}, ${U.m(d + 2 * e)}, … (tweede verschil ${U.m(e)})` }; } },
    { lvl: 1, name: 'kwadraten/kuben', make(n) {
      const s = U.ri(1, 6), k = U.ri(-5, 5), cube = Math.random() < .3, p = cube ? 3 : 2;
      const t = Array.from({ length: n }, (_, i) => (i + s) ** p + k);
      return { terms: t, rule: `n${cube ? '³' : '²'}${k ? (k > 0 ? ' + ' : ' − ') + Math.abs(k) : ''} voor n = ${s}, ${s + 1}, …` }; } },
    { lvl: 1, name: 'fibonacci', make(n) {
      const t = [U.ri(1, 9), U.ri(1, 12)]; while (t.length < n) t.push(t[t.length - 1] + t[t.length - 2]);
      return { terms: t, rule: 'elke term = som van de vorige twee' }; } },
    { lvl: 2, name: 'afwisselend', make(n) {
      const kind = U.ri(0, 2); const t = [U.ri(2, 12)];
      let a, b, rule;
      if (kind === 0) { a = U.ri(1, 9); b = U.pick([2, 3]); rule = `afwisselend +${a} en ×${b}`; for (let i = 1; i < n; i++) t.push(i % 2 ? t[i - 1] + a : t[i - 1] * b); }
      else if (kind === 1) { a = U.pick([2, 3]); b = U.ri(1, 6); rule = `afwisselend ×${a} en −${b}`; for (let i = 1; i < n; i++) t.push(i % 2 ? t[i - 1] * a : t[i - 1] - b); }
      else { a = U.ri(5, 15); b = U.ri(2, 9); rule = `afwisselend +${a} en −${b}`; for (let i = 1; i < n; i++) t.push(i % 2 ? t[i - 1] + a : t[i - 1] - b); }
      return { terms: t, rule }; } },
    { lvl: 2, name: 'twee reeksen door elkaar', make(n) {
      const a = U.ri(1, 30), d = U.pick([2, 3, 4, 5, -3, 7]), b = U.ri(1, 50), e = U.pick([-4, -2, 3, 5, 6, 10]);
      const t = Array.from({ length: n }, (_, i) => i % 2 === 0 ? a + (i / 2) * d : b + ((i - 1) / 2) * e);
      return { terms: t, rule: `oneven posities ${d > 0 ? '+' : '−'}${Math.abs(d)}, even posities ${e > 0 ? '+' : '−'}${Math.abs(e)}` }; } },
    { lvl: 2, name: '×a + b', make(n) {
      const m = U.pick([2, 3]), c = U.pick([-3, -2, -1, 1, 2, 3, 4]); const t = [U.ri(1, 6)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] * m + c);
      return { terms: t, rule: `telkens ×${m} ${c > 0 ? '+' : '−'} ${Math.abs(c)}` }; } },
    { lvl: 2, name: 'priemgetallen', make(n) {
      const s = U.ri(0, 12), k = U.pick([0, 0, 1, -1, 2]), dbl = Math.random() < .3;
      const t = Array.from({ length: n }, (_, i) => (dbl ? 2 : 1) * U.primes[s + i] + k);
      return { terms: t, rule: `${dbl ? '2 × ' : ''}priemgetallen${k ? (k > 0 ? ' + ' : ' − ') + Math.abs(k) : ''}` }; } },
    { lvl: 2, name: 'driehoeksgetallen', make(n) {
      const s = U.ri(1, 5), c = U.pick([1, 2, 3]);
      return { terms: Array.from({ length: n }, (_, i) => c * (i + s) * (i + s + 1) / (c === 1 ? 2 : 1)), rule: c === 1 ? 'driehoeksgetallen n(n+1)/2' : `${c === 2 ? '' : c / 2 + ' × '}n(n+1)`.replace('1.5 × ', '1,5 × ') }; } },
    { lvl: 3, name: 'meetkundige verschillen', make(n) {
      const r = U.pick([2, 3]), c = U.ri(1, 4); const t = [U.ri(1, 20)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] + c * r ** (i - 1));
      return { terms: t, rule: `verschillen ${c}, ${c * r}, ${c * r * r}, … (×${r})` }; } },
    { lvl: 3, name: 'oplopende vermenigvuldiger', make(n) {
      const k = U.ri(1, 2); const t = [U.ri(1, 4)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] * (i + k - 1));
      return { terms: t, rule: `×${k}, ×${k + 1}, ×${k + 2}, …` }; } },
    { lvl: 3, name: 'cijfersom', make(n) {
      const t = [U.ri(10, 99)]; const ds = x => String(Math.abs(x)).split('').reduce((s, c) => s + +c, 0);
      for (let i = 1; i < n; i++) t.push(t[i - 1] + ds(t[i - 1]));
      return { terms: t, rule: 'telkens + de cijfersom van de vorige term' }; } },
    { lvl: 3, name: 'som vorige drie', make(n) {
      const t = [U.ri(0, 3), U.ri(1, 4), U.ri(1, 5)]; while (t.length < n) t.push(t[t.length - 1] + t[t.length - 2] + t[t.length - 3]);
      return { terms: t, rule: 'elke term = som van de vorige drie' }; } },
    { lvl: 3, name: 'n² ± n afwisselend', make(n) {
      const s = U.ri(1, 4); const t = Array.from({ length: n }, (_, i) => { const k = i + s; return i % 2 ? k * k - k : k * k + k; });
      return { terms: t, rule: 'afwisselend n² + n en n² − n' }; } },
    { lvl: 3, name: 'verschil wisselt van teken', make(n) {
      const d = U.ri(2, 5); const t = [U.ri(5, 40)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] + (i % 2 ? 1 : -1) * d * i);
      return { terms: t, rule: `+${d}, −${2 * d}, +${3 * d}, −${4 * d}, …` }; } },
    { lvl: 2, name: '2^n ± k', make(n) {
      const s = U.ri(0, 3), k = U.pick([-1, 1, 2, -2, 3]), b = U.pick([2, 2, 3]);
      return { terms: Array.from({ length: n }, (_, i) => b ** (i + s) + k), rule: `${b}<sup>n</sup> ${k > 0 ? '+' : '−'} ${Math.abs(k)}` }; } },
    { lvl: 2, name: 'verschillen zijn kwadraten', make(n) {
      const t = [U.ri(1, 20)], s = U.ri(1, 3); for (let i = 1; i < n; i++) t.push(t[i - 1] + (i + s - 1) ** 2);
      return { terms: t, rule: `verschillen zijn kwadraten ${s * s}, ${(s + 1) ** 2}, ${(s + 2) ** 2}, …` }; } },
    { lvl: 2, name: 'verschillen zijn priemen', make(n) {
      const t = [U.ri(1, 20)], s = U.ri(0, 3); for (let i = 1; i < n; i++) t.push(t[i - 1] + U.primes[s + i - 1]);
      return { terms: t, rule: `verschillen zijn priemgetallen ${U.primes[s]}, ${U.primes[s + 1]}, ${U.primes[s + 2]}, …` }; } },
    { lvl: 2, name: 'afwisselend ×a ×b', make(n) {
      const a = U.pick([2, 3]), b = U.pick([2, 3, -1, 4]), t = [U.ri(1, 5)];
      if (a === b) return null;
      for (let i = 1; i < n; i++) t.push(t[i - 1] * (i % 2 ? a : b));
      return { terms: t, rule: `afwisselend ×${a} en ×${U.m(b)}` }; } },
    { lvl: 3, name: 'drie reeksen door elkaar', make(n) {
      const st = [U.ri(1, 20), U.ri(20, 60), U.ri(1, 9)], d = [U.ri(2, 6), -U.ri(2, 6), U.pick([2, 3])];
      const t = Array.from({ length: n + 1 }, (_, i) => { const j = i % 3, k = Math.floor(i / 3); return j === 2 ? st[2] * d[2] ** k : st[j] + k * d[j]; });
      return { terms: t.slice(0, n), rule: `drie reeksen om en om: +${d[0]}, −${-d[1]}, ×${d[2]}` }; } },
    { lvl: 3, name: 'product van vorige twee', make(n) {
      const t = [U.pick([1, 2]), U.pick([2, 3])]; while (t.length < n) t.push(t[t.length - 1] * t[t.length - 2]);
      return { terms: t, rule: 'elke term = product van de vorige twee' }; } },
    { lvl: 3, name: 'faculteit-achtig', make(n) {
      const t = [1]; const k = U.pick([0, 1]); for (let i = 1; i < n; i++) t.push(t[i - 1] * i + k);
      return { terms: t, rule: k ? '×1 +1, ×2 +1, ×3 +1, …' : 'n! (×1, ×2, ×3, …)' }; } },
    { lvl: 3, name: '×2 + vorige', make(n) {
      const t = [U.ri(1, 4), U.ri(1, 6)]; while (t.length < n) t.push(2 * t[t.length - 1] + t[t.length - 2]);
      return { terms: t, rule: 'elke term = 2 × vorige + de term daarvoor' }; } },
    { lvl: 3, name: 'n × (n+k)', make(n) {
      const s = U.ri(1, 6), k = U.ri(2, 5); return { terms: Array.from({ length: n }, (_, i) => (i + s) * (i + s + k)), rule: `n × (n + ${k}) voor n = ${s}, ${s + 1}, …` }; } },
    { lvl: 3, name: 'look-and-say', big: true, make(n) {
      const t = [U.pick([1, 1, 2, 3])]; const say = x => String(x).replace(/(\d)\1*/g, m => m.length + m[0]);
      while (t.length < n) t.push(+say(t[t.length - 1]));
      return { terms: t, rule: 'beschrijf de vorige term hardop (“één 1” → 11, “twee 1’en” → 21 …)' }; } },
    { lvl: 1, name: 'verschillen cyclisch', make(n) {
      const k = U.pick([2, 2, 3]), ds = Array.from({ length: k }, () => U.ri(-6, 12) || 3), t = [U.ri(1, 40)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] + ds[(i - 1) % k]);
      return { terms: t, rule: `verschillen herhalen zich: ${ds.map(d => (d > 0 ? '+' : '−') + Math.abs(d)).join(', ')}, …` }; } },
    { lvl: 1, name: 'oneven/even kwadraten', make(n) {
      const odd = Math.random() < .5, s = U.ri(0, 2);
      return { terms: Array.from({ length: n }, (_, i) => (2 * (i + s) + (odd ? 1 : 2)) ** 2), rule: odd ? 'kwadraten van oneven getallen (1, 9, 25, 49, 81, 121)' : 'kwadraten van even getallen (4, 16, 36, 64, 100)' }; } },
    { lvl: 2, name: 'kwadraten van priemen', make(n) {
      const s = U.ri(0, 2); return { terms: Array.from({ length: n }, (_, i) => U.primes[s + i] ** 2), rule: 'kwadraten van priemgetallen (4, 9, 25, 49, 121, 169)' }; } },
    { lvl: 2, name: 'priem × volgende priem', make(n) {
      const s = U.ri(0, 2); return { terms: Array.from({ length: n }, (_, i) => U.primes[s + i] * U.primes[s + i + 1]), rule: 'product van opeenvolgende priemgetallen (6, 15, 35, 77, 143)' }; } },
    { lvl: 2, name: 'kwadraten en kuben door elkaar', make(n) {
      const s = U.ri(1, 2); return { terms: Array.from({ length: n }, (_, i) => (i + s) ** (i % 2 ? 3 : 2)), rule: 'afwisselend n² en n³ (1, 8, 9, 64, 25, 216 …)' }; } },
    { lvl: 2, name: 'verschillen zijn fibonacci', make(n) {
      const f = [1, 1]; while (f.length < n + 2) f.push(f[f.length - 1] + f[f.length - 2]);
      const s = U.ri(0, 2), t = [U.ri(1, 20)]; for (let i = 1; i < n; i++) t.push(t[i - 1] + f[s + i - 1]);
      return { terms: t, rule: `verschillen zijn Fibonacci: ${f.slice(s, s + 4).join(', ')}, …` }; } },
    { lvl: 2, name: 'verschillen zijn driehoeksgetallen', make(n) {
      const t = [U.ri(1, 20)], s = U.ri(1, 2); for (let i = 1; i < n; i++) { const k = i + s - 1; t.push(t[i - 1] + k * (k + 1) / 2); }
      return { terms: t, rule: 'verschillen zijn driehoeksgetallen 1, 3, 6, 10, 15 …' }; } },
    { lvl: 2, name: 'n × 2ⁿ', make(n) {
      const b = U.pick([2, 2, 3]); return { terms: Array.from({ length: n }, (_, i) => (i + 1) * b ** (i + 1)), rule: `n × ${b}ⁿ (${b === 2 ? '2, 8, 24, 64, 160' : '3, 18, 81, 324'} …)` }; } },
    { lvl: 2, name: '2ⁿ − n', make(n) {
      const sgn = U.pick([1, -1]); return { terms: Array.from({ length: n }, (_, i) => 2 ** (i + 1) + sgn * (i + 1)), rule: `2ⁿ ${sgn > 0 ? '+' : '−'} n` }; } },
    { lvl: 2, name: 'afwisselend + met oplopende stap', make(n) {
      const m = U.pick([2, 3]), t = [U.ri(1, 5)]; let k = 1;
      for (let i = 1; i < n; i++) { if (i % 2) t.push(t[i - 1] + k++); else t.push(t[i - 1] * m); }
      return { terms: t, rule: `afwisselend +1, ×${m}, +2, ×${m}, +3, … (de optelling loopt op)` }; } },
    { lvl: 2, name: 'tekenwisseling', make(n) {
      if (Math.random() < .5) { const k = U.pick([-2, -3]), t = [U.ri(1, 6)]; for (let i = 1; i < n; i++) t.push(t[i - 1] * k);
        return { terms: t, rule: `telkens × (${k}): tekenwisseling ⇒ vermenigvuldigen met een negatief getal` }; }
      const a = U.ri(1, 9), c = U.ri(2, 7);
      return { terms: Array.from({ length: n }, (_, i) => (i % 2 ? -1 : 1) * (a + i * c)), rule: `teken wisselt, grootte telkens +${c}` }; } },
    { lvl: 3, name: 'derde verschillen', make(n) {
      const a = U.pick([1, 1, 2]), b = U.ri(-3, 3), c = U.ri(-5, 5), s = U.ri(0, 2);
      return { terms: Array.from({ length: n }, (_, i) => a * (i + s) ** 3 + b * (i + s) + c), rule: `${a === 1 ? '' : a}n³${b ? (b > 0 ? ' + ' : ' − ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'n' : ''}${c ? (c > 0 ? ' + ' : ' − ') + Math.abs(c) : ''} (derde verschillen constant ${6 * a})` }; } },
    { lvl: 3, name: 'nⁿ', make(n) { return { terms: Array.from({ length: Math.min(n, 7) }, (_, i) => (i + 1) ** (i + 1)), rule: 'nⁿ: 1, 4, 27, 256, 3125, 46656' }; } },
    { lvl: 3, name: 'catalan', make(n) { const c = [1, 1, 2, 5, 14, 42, 132, 429, 1430]; const s = U.ri(0, 1); return { terms: c.slice(s, s + n), rule: 'Catalan-getallen (1, 1, 2, 5, 14, 42, 132): verhoudingen naderen 4' }; } },
    { lvl: 3, name: 'omkeren en optellen', make(n) {
      const rev = x => +String(x).split('').reverse().join(''); const t = [U.ri(12, 89)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] + rev(t[i - 1]));
      return { terms: t, rule: 'tel de omgekeerde van het getal erbij op (12 → 12 + 21 = 33)' }; } },
    { lvl: 3, name: 'kwadraat van vorige ± k', make(n) {
      const k = U.pick([1, -1, 2]), t = [U.pick([1, 2])]; for (let i = 1; i < n; i++) t.push(t[i - 1] ** 2 + k);
      return { terms: t, rule: `vorige² ${k > 0 ? '+' : '−'} ${Math.abs(k)}` }; } },
    { lvl: 3, name: 'cijferproduct', make(n) {
      const dp = x => String(Math.abs(x)).split('').reduce((s, c) => s * (+c || 1), 1); const t = [U.ri(11, 59)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] + dp(t[i - 1]));
      return { terms: t, rule: 'telkens + het product van de cijfers (nullen tellen als 1)' }; } },
    { lvl: 3, name: '×a + b met oplopende b', make(n) {
      const m = U.pick([2, 3]), t = [U.ri(1, 4)]; for (let i = 1; i < n; i++) t.push(t[i - 1] * m + i);
      return { terms: t, rule: `×${m} + 1, ×${m} + 2, ×${m} + 3, …` }; } },
    { lvl: 3, name: 'kwadraat − vorige', make(n) {
      const t = [U.ri(1, 4)]; for (let i = 1; i < n; i++) t.push((i + 1) ** 2 - t[i - 1]);
      return { terms: t, rule: 'term = n² − vorige term' }; } },
  ],
  // Welke stap van het stappenplan (H7) vindt het patroon, en welke formule hoort erbij
  steps: {
    'rekenkundig': ['Stap 2: eerste verschillen constant', 'aₙ = a₁ + (n − 1)·d'],
    'meetkundig': ['Stap 4: verhoudingen constant', 'aₙ = a₁ · rⁿ⁻¹'],
    'oplopende verschillen': ['Stap 3: tweede verschillen constant ⇒ kwadratisch', 'tweede verschil 2c ⇒ aₙ = c·n² + b·n + a'],
    'kwadraten/kuben': ['Stap 5: bekende reeks (kwadraten/kuben ± k)', 'n² ± k of n³ ± k; verschillen 1, 3, 5, 7 ⇒ kwadraten'],
    'fibonacci': ['Stap 8: recursief (som van de vorige twee)', 'Fₙ = Fₙ₋₁ + Fₙ₋₂'],
    'afwisselend': ['Stap 7: afwisselende bewerkingen (zigzag)', '+a, ×b, +a, ×b … of +a, −b'],
    'twee reeksen door elkaar': ['Stap 6: interleaving (oneven en even posities apart)', 'splits in posities 1, 3, 5 … en 2, 4, 6 …'],
    '×a + b': ['Stap 4: verhouding bijna constant ⇒ ×a ± b', 'aₙ = m·aₙ₋₁ + c (bijv. ×2 − 1)'],
    'priemgetallen': ['Stap 5: bekende reeks (priemgetallen)', '2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31 …'],
    'driehoeksgetallen': ['Stap 5: bekende reeks (driehoeksgetallen)', 'Tₙ = n(n + 1)/2; n(n+1) = 2, 6, 12, 20, 30'],
    'meetkundige verschillen': ['Stap 3: verschillen verdubbelen ⇒ 2ⁿ-component', 'verschillen c, cr, cr² …'],
    'oplopende vermenigvuldiger': ['Stap 4: oplopende verhoudingen ⇒ faculteit-achtig', '×2, ×3, ×4, … (aₙ = n · aₙ₋₁)'],
    'cijfersom': ['Stap 9: cijferniveau (cijfersom)', 'aₙ = aₙ₋₁ + cijfersom(aₙ₋₁)'],
    'som vorige drie': ['Stap 8: recursief (som van de vorige drie)', 'aₙ = aₙ₋₁ + aₙ₋₂ + aₙ₋₃'],
    'n² ± n afwisselend': ['Stap 5 + 7: bekende reeks, afwisselend', 'n² + n en n² − n om en om'],
    'verschil wisselt van teken': ['Stap 2: eerste verschillen (tekenwissel)', 'verschillen +d, −2d, +3d, −4d …'],
    '2^n ± k': ['Stap 5: bekende reeks (machten ± k)', '2ⁿ ± 1, 3ⁿ ± k; verschillen verdubbelen'],
    'verschillen zijn kwadraten': ['Stap 2: eerste verschillen zijn een bekende reeks', 'verschillen 1, 4, 9, 16, 25 …'],
    'verschillen zijn priemen': ['Stap 2: eerste verschillen zijn een bekende reeks', 'verschillen 2, 3, 5, 7, 11 …'],
    'afwisselend ×a ×b': ['Stap 7: afwisselende bewerkingen', '×a, ×b, ×a, ×b …'],
    'drie reeksen door elkaar': ['Stap 6: interleaving met drie reeksen', 'posities 1, 4, 7 … / 2, 5, 8 … / 3, 6, 9 …'],
    'product van vorige twee': ['Stap 8: recursief (product van de vorige twee)', 'aₙ = aₙ₋₁ · aₙ₋₂'],
    'faculteit-achtig': ['Stap 4: oplopende verhoudingen ⇒ faculteit', 'n! = 1, 2, 6, 24, 120, 720'],
    '×2 + vorige': ['Stap 8: recursief', 'aₙ = 2·aₙ₋₁ + aₙ₋₂'],
    'n × (n+k)': ['Stap 3: tweede verschillen constant (2) ⇒ n(n + k)', 'n(n + k): tweede verschil altijd 2'],
    'look-and-say': ['Stap 9: cijferniveau (beschrijf de vorige term)', '1 → 11 → 21 → 1211 → 111221 → 312211'],
    'kwadraat − vorige': ['Stap 8: recursief met een bekende reeks', 'aₙ = n² − aₙ₋₁'],
    'verschillen cyclisch': ['Stap 2: eerste verschillen herhalen zich', 'verschillen +a, +b, +a, +b … (of drie stappen)'],
    'oneven/even kwadraten': ['Stap 5: bekende reeks (kwadraten)', 'verschillen 8, 16, 24 … ⇒ kwadraten van oneven/even getallen'],
    'kwadraten van priemen': ['Stap 5: twee bekende reeksen gecombineerd', 'p² voor p = 2, 3, 5, 7, 11, 13'],
    'priem × volgende priem': ['Stap 5: bekende reeks (priemen) in een product', 'pₙ × pₙ₊₁: 6, 15, 35, 77, 143'],
    'kwadraten en kuben door elkaar': ['Stap 6: interleaving van twee bekende reeksen', 'n² en n³ om en om'],
    'verschillen zijn fibonacci': ['Stap 2: eerste verschillen zijn een bekende reeks', 'verschillen 1, 1, 2, 3, 5, 8 …'],
    'verschillen zijn driehoeksgetallen': ['Stap 2 + 3: verschillen zijn driehoeksgetallen', 'verschillen 1, 3, 6, 10, 15 (tweede verschillen 2, 3, 4, 5)'],
    'n × 2ⁿ': ['Stap 4: verhoudingen dalen naar 2 ⇒ n × 2ⁿ', 'aₙ = n · bⁿ'],
    '2ⁿ − n': ['Stap 5: bekende reeks ± n', '2ⁿ ± n; verschillen 2ⁿ⁻¹ ± 1'],
    'afwisselend + met oplopende stap': ['Stap 7: afwisselende bewerkingen (die zelf oplopen)', '+1, ×m, +2, ×m, +3 …'],
    'tekenwisseling': ['Stap 1: scan op tekenwissel', 'tekenwissel ⇒ × negatief getal of (−1)ⁿ × iets'],
    'derde verschillen': ['Stap 3 doortrekken: derde verschillen constant ⇒ kubisch', 'derde verschil 6a ⇒ aₙ = a·n³ + …'],
    'nⁿ': ['Stap 4: explosieve groei ⇒ nⁿ of faculteit', '1, 4, 27, 256, 3125'],
    'catalan': ['Stap 5: bekende reeks (Catalan)', '1, 1, 2, 5, 14, 42, 132; Cₙ₊₁ = Cₙ · 2(2n+1)/(n+2)'],
    'omkeren en optellen': ['Stap 9: cijferniveau (omkeren)', 'aₙ = aₙ₋₁ + omgekeerde(aₙ₋₁)'],
    'kwadraat van vorige ± k': ['Stap 8: recursief (kwadraat van de vorige)', 'aₙ = aₙ₋₁² ± k'],
    'cijferproduct': ['Stap 9: cijferniveau (product van de cijfers)', 'aₙ = aₙ₋₁ + cijferproduct(aₙ₋₁)'],
    '×a + b met oplopende b': ['Stap 4 + 7: ×a met een oplopende correctie', 'aₙ = m·aₙ₋₁ + n'],
    breuk: ['Breukenreeks: teller en noemer apart', 'bekijk tellers en noemers als twee eigen reeksen (of zet om naar decimaal)'],
    decimaal: ['Decimale reeks: zelfde stappenplan', 'verschillen → verhoudingen → afwisselend; vermenigvuldig eventueel met 10'],
    letter: ['Letters omzetten naar 1–26', 'A=1, E=5, J=10, O=15, T=20, Z=26; daarna het gewone stappenplan'],
  },
  // Breukenreeksen: terms als F
  fracPatterns: [
    { lvl: 1, make(n) { const a = U.ri(1, 4), k = U.ri(1, 3); return { terms: Array.from({ length: n }, (_, i) => new F(a + i, a + i + k)), rule: `teller +1, noemer +1 (n/(n+${k}))`, raw: true }; } },
    { lvl: 1, make(n) { const a = new F(U.ri(1, 9) * U.pick([1, 3]), U.pick([1, 2, 3])), r = U.pick([new F(1, 2), new F(1, 3), new F(2, 3), new F(3, 2), new F(-1, 2)]);
      return { terms: Array.from({ length: n }, (_, i) => a.mul(r.pow(i))), rule: `telkens × ${r}` }; } },
    { lvl: 2, make(n) { const a = U.ri(1, 5), d = U.ri(1, 3), b = U.ri(2, 4), r = U.pick([2, 3]);
      return { terms: Array.from({ length: n }, (_, i) => [a + i * d, b * r ** i]), rule: `teller +${d}, noemer ×${r}`, pair: true }; } },
    { lvl: 2, make(n) { const s = U.ri(1, 3); return { terms: Array.from({ length: n }, (_, i) => [1, (i + s) ** 2]), rule: '1/n²', pair: true }; } },
    { lvl: 2, make(n) { const a = new F(U.ri(1, 5), U.pick([2, 3, 4, 6])), d = new F(U.pick([1, 1, 3, 5]), U.pick([2, 4, 6, 3]));
      return { terms: Array.from({ length: n }, (_, i) => a.add(d.mul(i))), rule: `telkens + ${d}` }; } },
    { lvl: 3, make(n) { const t = [[1, 1], [1, 2]]; const st = U.ri(0, 1); while (t.length < n + st) { const [p, q] = t[t.length - 1]; t.push([q, p + q]); }
      return { terms: t.slice(st, st + n), rule: 'Fibonacci-breuken: (teller, noemer) → (noemer, teller + noemer)', pair: true }; } },
    { lvl: 3, make(n) { const t = [new F(1, 1)]; const k = U.pick([2, 3]); for (let i = 1; i < n; i++) t.push(t[i - 1].add(new F(1, k ** i)));
      return { terms: t, rule: `telkens + 1/${k}<sup>n</sup> (${k === 2 ? '1, 3/2, 7/4, 15/8 …' : '1, 4/3, 13/9 …'})` }; } },
    { lvl: 3, make(n) { const a = U.pick([2, 3]); return { terms: Array.from({ length: n }, (_, i) => [a ** i, i + 1]), rule: `teller ×${a}, noemer +1`, pair: true }; } },
    { lvl: 1, make(n) { const s = U.ri(1, 3); return { terms: Array.from({ length: n }, (_, i) => [2 * (i + s) - 1, 2 * (i + s) + 1]), rule: 'oneven getallen: (2n − 1)/(2n + 1)', pair: true }; } },
    { lvl: 2, make(n) { const s = U.ri(1, 3); return { terms: Array.from({ length: n }, (_, i) => [i + s, (i + s) ** 2 + 1]), rule: 'n / (n² + 1)', pair: true }; } },
    { lvl: 2, make(n) { const a = new F(U.ri(1, 4), U.pick([2, 3])); return { terms: Array.from({ length: n }, (_, i) => a.mul(new F(i % 2 ? -1 : 1, 1)).mul(new F(1, i + 1))), rule: `${a} × (−1)ⁿ⁺¹ / n: teken wisselt, noemer +1` }; } },
    { lvl: 3, make(n) { return { terms: Array.from({ length: n }, (_, i) => [i + 1, i + 2]).map(([a, b], i) => [a * (i + 1), b]), rule: 'n² / (n + 1): teller kwadraten, noemer +1', pair: true }; } },
  ],
  // Decimale reeksen
  decPatterns: [
    { lvl: 1, make(n) { const a = U.ri(0, 40) / 4, d = U.pick([0.25, 0.5, 0.75, 1.5, 0.2, -0.25, 2.5]); return { terms: Array.from({ length: n }, (_, i) => a + i * d), rule: `telkens ${d > 0 ? '+' : '−'}${U.m(Math.abs(d))}` }; } },
    { lvl: 2, make(n) { const a = U.pick([64, 128, 32, 256, 80]), r = U.pick([0.5, 1.5, 0.25]); return { terms: Array.from({ length: n }, (_, i) => a * r ** i), rule: `telkens × ${r}` }; } },
    { lvl: 2, make(n) { const t = [U.ri(1, 9) / 10]; const m = U.pick([2, 3]), c = U.pick([0.1, 0.2, -0.1, 0.5]); for (let i = 1; i < n; i++) t.push(U.r(t[i - 1] * m + c)); return { terms: t, rule: `telkens ×${m} ${c > 0 ? '+' : '−'} ${U.m(Math.abs(c))}` }; } },
    { lvl: 3, make(n) { const a = U.ri(1, 5), t = Array.from({ length: n }, (_, i) => (a + i) ** 2 / 10); return { terms: t, rule: 'n² / 10' }; } },
    { lvl: 3, make(n) { const t = [U.ri(10, 50) / 10], a = U.pick([0.5, 1.5, 0.3]), b = U.pick([2, 0.5]); for (let i = 1; i < n; i++) t.push(U.r(i % 2 ? t[i - 1] + a : t[i - 1] * b)); return { terms: t, rule: `afwisselend +${a} en ×${b}` }; } },
    { lvl: 1, make(n) { const a = U.ri(1, 30) / 10, d = U.pick([0.3, 0.4, 0.7, 1.1, -0.3]); return { terms: Array.from({ length: n }, (_, i) => U.r(a + i * d + 3)), rule: `telkens ${d > 0 ? '+' : '−'}${U.m(Math.abs(d))}` }; } },
    { lvl: 2, make(n) { const t = [U.ri(1, 9) / 10]; for (let i = 1; i < n; i++) t.push(U.r(t[i - 1] + i * 0.1 * U.pick([1]))); return { terms: t, rule: 'verschillen 0.1, 0.2, 0.3, … (oplopend)' }; } },
    { lvl: 2, make(n) { const s = U.ri(1, 4); return { terms: Array.from({ length: n }, (_, i) => U.r((i + s) / 4)), rule: 'telkens + 0.25 (kwarten: 0.25, 0.5, 0.75 …)' }; } },
    { lvl: 3, make(n) { const a = U.pick([24, 40, 56, 64, 88]); return { terms: Array.from({ length: n }, (_, i) => U.r(a / 2 ** i)), rule: 'telkens halveren (ook voorbij de komma: 3, 1.5, 0.75, 0.375)' }; } },
    { lvl: 3, make(n) { const t = [U.ri(1, 5) / 10, U.ri(1, 5) / 10]; while (t.length < n) t.push(U.r(t[t.length - 1] + t[t.length - 2])); return { terms: t, rule: 'som van de vorige twee (Fibonacci met decimalen)' }; } },
  ],
  letterPatterns: [
    { lvl: 1, make(n) { const d = U.pick([1, 2, 3, 4, 5, -2, -3]); const span = Math.abs(d) * (n - 1);
      const s = d > 0 ? U.ri(0, 25 - span) : U.ri(span, 25);
      return { terms: Array.from({ length: n }, (_, i) => s + i * d), rule: `telkens ${d > 0 ? '+' : '−'}${Math.abs(d)} in het alfabet` }; } },
    { lvl: 2, make(n) { const e = U.pick([1, 2]); const t = [U.ri(0, 4)];
      for (let i = 1; i < n; i++) t.push(t[i - 1] + i * e);
      return t[n - 1] <= 25 ? { terms: t, rule: `stappen +${e}, +${2 * e}, +${3 * e}, …` } : null; } },
    { lvl: 2, make(n) { const a = U.ri(0, 6), b = U.ri(14, 25), d = U.pick([1, 2, 3]);
      const t = Array.from({ length: n }, (_, i) => i % 2 === 0 ? a + (i / 2) * d : b - ((i - 1) / 2) * d);
      return { terms: t, rule: `twee reeksen: vooruit +${d} en achteruit −${d}` }; } },
    { lvl: 2, make(n) { const s = U.ri(1, 2); const t = Array.from({ length: n }, (_, i) => (i + s) ** 2 - 1); return t[n - 1] <= 25 ? { terms: t, rule: 'posities zijn kwadraten (A=1, D=4, I=9, P=16, Y=25)' } : null; } },
    { lvl: 3, make(n) { const t = [U.ri(0, 3)]; const a = U.ri(2, 4), b = U.ri(1, 2); for (let i = 1; i < n; i++) t.push(t[i - 1] + (i % 2 ? a : -b)); return { terms: t, rule: `afwisselend +${a} en −${b} in het alfabet` }; } },
    { lvl: 3, make(n) { const t = Array.from({ length: n }, (_, i) => U.primes[i] - 1); return { terms: t, rule: 'posities zijn priemgetallen (B=2, C=3, E=5, G=7, K=11 …)' }; } },
    { lvl: 1, make(n) { const s = U.ri(0, 3), d = U.pick([1, 2, 3]); const t = Array.from({ length: n }, (_, i) => 25 - s - i * d); return t[n - 1] >= 0 ? { terms: t, rule: `achteruit vanaf het eind van het alfabet (−${d})` } : null; } },
    { lvl: 2, make(n) { const f = [1, 1]; while (f.length < n + 1) f.push(f[f.length - 1] + f[f.length - 2]); const t = f.slice(1, n + 1).map(x => x - 1); return t[n - 1] <= 25 ? { terms: t, rule: 'posities zijn Fibonacci (A=1, B=2, C=3, E=5, H=8, M=13, U=21)' } : null; } },
    { lvl: 2, make(n) { const k = U.pick([2, 3]); const t = []; for (let i = 0; t.length < n; i++) t.push(i * k % 26); return { terms: t, rule: `steeds ${k} verder, overslaan van ${k - 1} letter${k > 2 ? 's' : ''} (na Z verder bij A)` }; } },
    { lvl: 3, make(n) { const t = Array.from({ length: n }, (_, i) => ((i + 1) * (i + 2) / 2 - 1) % 26); return { terms: t, rule: 'stappen +2, +3, +4, … en na Z weer bij A (posities mod 26)' }; } },
    { lvl: 2, pair: true, make(n) { return { terms: Array.from({ length: n }, (_, i) => [i, 25 - i]), rule: 'paren van voor en achter: AZ, BY, CX, DW …' }; } },
    { lvl: 2, pair: true, make(n) { const k = U.ri(1, 3), d = U.pick([1, 2]); return { terms: Array.from({ length: n }, (_, i) => [i * d, i * d + k]), rule: `paren: tweede letter ${k} verder dan de eerste, paren schuiven ${d} op` }; } },
    { lvl: 3, pair: true, make(n) { return { terms: Array.from({ length: n }, (_, i) => [2 * i, 2 * i + 1]), rule: 'opeenvolgende paren: AB, CD, EF, GH …' }; } },
  ],
  // kinds: ['int','frac','dec','letter'], pos: 'end' | 'any'
  gen(level, kinds, pos = 'end') {
    const n = U.ri(5, 7) + 1;
    const kind = U.pick(kinds);
    const fr = x => x instanceof F ? x : null;
    let shown, ansTxt, q = {}, rule, list, pname = '';
    for (let tries = 0; tries < 60; tries++) {
      if (kind === 'letter') {
        const p = U.pick(Seq.letterPatterns.filter(p => p.lvl <= level)); const r = p.make(n);
        if (!r || r.terms.flat().some(x => x < 0 || x > 25)) continue;
        list = r.terms.map(x => [].concat(x).map(c => String.fromCharCode(65 + c)).join('')); rule = r.rule;
        q = { keypad: 'alpha', inputMode: 'text', placeholder: 'letter(s)' };
      } else if (kind === 'frac') {
        const p = U.pick(Seq.fracPatterns.filter(p => p.lvl <= level)); const r = p.make(n); if (!r) continue;
        // pair = [teller, noemer] niet vereenvoudigd tonen; raw = F maar onvereenvoudigd tonen
        const vals = r.terms.map(t => Array.isArray(t) ? { f: new F(t[0], t[1]), txt: `${t[0]}/${t[1]}` } : { f: t, txt: t.toString() });
        if (vals.some(v => Math.abs(v.f.n) > 5000 || v.f.d > 5000)) continue;
        list = vals; rule = r.rule;
        q = { inputMode: 'text', placeholder: 'bijv. 5/8', sub: 'antwoord als breuk (bijv. 5/8) of decimaal' };
      } else {
        const pool = kind === 'dec' ? Seq.decPatterns : Seq.patterns;
        const p = U.pick(pool.filter(p => p.lvl <= level)); const r = p.make(n);
        if (!r || r.terms.some(x => !Number.isFinite(x) || Math.abs(x) > (p.big ? 1e10 : 20000))) continue;
        pname = p.name || (kind === 'dec' ? 'decimaal' : '');
        const t = r.terms.map(U.r);
        if (kind === 'int' && t.some(x => !Number.isInteger(x))) continue;
        if (kind === 'dec' && t.some(x => Math.abs(x * 1000 - Math.round(x * 1000)) > 1e-6)) continue;
        list = t; rule = r.rule; q = { inputMode: 'text' };
      }
      break;
    }
    if (!list) return null;
    const idx = pos === 'any' && kind !== 'letter' && Math.random() < .5 ? U.ri(1, list.length - 2) : list.length - 1;
    const show = x => kind === 'frac' ? x.txt : kind === 'letter' ? x : U.m(x);
    const target = list[idx];
    const seqShown = list.map((x, i) => i === idx ? '?' : show(x));
    if (idx === list.length - 1) seqShown.pop(), seqShown.push('?');
    const full = list.map((x, i) => i === idx ? `<b>${show(x)}</b>` : show(x)).join(', ');
    q.text = seqShown.join(', ');
    q.explain = `${rule}: ${full}`;
    const st = Seq.steps[kind === 'frac' ? 'breuk' : kind === 'letter' ? 'letter' : pname] || Seq.steps.decimaal;
    q.trick = st[0]; q.formula = st[1];
    if (kind === 'int' && list.length >= 4 && pname !== 'look-and-say') {
      const d1 = list.slice(1).map((x, i) => x - list[i]), d2 = d1.slice(1).map((x, i) => x - d1[i]);
      q.explain += `<br>1e verschillen: ${d1.map(U.m).join(', ')}${pname === 'oplopende verschillen' || pname === 'kwadraten/kuben' ? ` · 2e verschillen: ${d2.map(U.m).join(', ')}` : ''}`;
    }
    if (kind === 'letter') { q.answerLabel = target; q.check = s => s.trim().toUpperCase() === target; }
    else if (kind === 'frac') { q.ansF = target.f; q.answerLabel = show(target) + (show(target) !== target.f.toString() ? ` (= ${target.f})` : ''); }
    else q.answer = target;
    return q;
  },
};

GAMES.push({
  id: 'sequences',
  icon: '🔢',
  title: 'Reeksen',
  tag: 'Optiver NumberLogic · All Options · Maven · Akuna',
  desc: '80 soorten patronen met gehele getallen, breuken, decimalen en letters. Het vraagteken kan ook midden in de reeks staan.',
  help: 'Stappenplan: scan → eerste verschillen → tweede verschillen → verhoudingen → bekende reeksen → interleaving → afwisselende bewerkingen → recursief. Controleer je regel op álle termen.',
  settings: [
    { key: 'mode', label: 'Vorm', options: [['time300', '5 min'], ['time360', '6 min (Maven: ±30)'], ['time600', '10 min'], ['time1500', '25 min (Optiver NumberLogic)'], ['n20', '20 reeksen'], ['free', 'Vrij oefenen']], def: 'time600' },
    { key: 'level', label: 'Niveau', options: [[1, 'Basis'], [2, 'Gevorderd'], [3, 'Alles']], def: 3 },
    { key: 'kinds', label: 'Soorten reeksen', multi: true, options: [['int', 'Gehele getallen'], ['frac', 'Breuken'], ['dec', 'Decimalen'], ['letter', 'Letters']], def: ['int', 'frac', 'dec', 'letter'] },
    { key: 'pos', label: 'Waar staat het vraagteken?', options: [['end', 'Altijd aan het eind'], ['any', 'Soms in het midden']], def: 'any' },
    { key: 'perQ', label: 'Tijd per reeks', options: [[0, 'Geen limiet'], [60, '60 s'], [30, '30 s'], [15, '15 s']], def: 0 },
    { key: 'neg', label: 'Fout antwoord', options: [[0, '0 punten'], [-1, '−1 punt']], def: 0 },
  ],
  label: s => `${s.mode} · niveau ${s.level} · ${[].concat(s.kinds).join('+')}`,
  quiz: s => ({
    totalTime: s.mode.startsWith('time') ? +s.mode.slice(4) : 0,
    count: s.mode === 'n20' ? 20 : 0, perQ: +s.perQ, wrong: +s.neg,
    gen: () => Seq.gen(+s.level, s.kinds, s.pos),
  }),
});
