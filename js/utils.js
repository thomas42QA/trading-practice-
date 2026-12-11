// Hulpfuncties die alle spellen gebruiken.
const U = {
  // willekeurig geheel getal tussen a en b (inclusief)
  ri(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; },
  // willekeurig element uit een lijst
  pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
  // kies op basis van gewichten: [[waarde, gewicht], ...]
  weighted(pairs) {
    const tot = pairs.reduce((s, p) => s + p[1], 0);
    let r = Math.random() * tot;
    for (const [v, w] of pairs) { if ((r -= w) < 0) return v; }
    return pairs[pairs.length - 1][0];
  },
  shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  },
  gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; },
  // corrigeer zwevendekomma-ruis: 0.1+0.2 -> 0.3
  r(x) { return Math.round(x * 1e9) / 1e9; },
  round(x, d = 2) { const f = 10 ** d; return Math.round(x * f) / f; },
  // nette weergave van een getal (punt als decimaalteken, geen overbodige nullen)
  fmt(x, maxDec = 6) {
    x = U.r(x);
    if (Number.isInteger(x)) return String(x);
    return String(parseFloat(x.toFixed(maxDec)));
  },
  // signifcante cijfers
  sig(x, n = 3) { if (x === 0) return 0; const d = n - 1 - Math.floor(Math.log10(Math.abs(x))); return U.round(x, Math.max(d, -10)); },
  binom(n, k) { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return Math.round(r); },
  // lees invoer: "12", "-3.5", "3,5", "3/8", "-7/4"
  parseNum(s) {
    if (s == null) return NaN;
    s = String(s).trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
    if (s === '') return NaN;
    let m = s.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/);
    if (m) { const d = parseFloat(m[2]); return d === 0 ? NaN : parseFloat(m[1]) / d; }
    if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return parseFloat(s);
    return NaN;
  },
  esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  // minus-teken netjes voor weergave
  m(x) { return U.fmt(x).replace('-', '−'); },
  // getal tussen haakjes als het negatief is
  p(x) { return x < 0 ? '(' + U.m(x) + ')' : U.m(x); },
  primes: [2,3,5,7,11,13,17,19,23,29,31,37,41,43,47,53,59,61,67,71,73,79,83,89,97,101,103,107,109,113,127,131,137,139,149,151,157,163,167,173,179,181,191,193,197,199],
};

// Exacte breuken voor kansvragen
class F {
  constructor(n, d = 1) {
    if (d < 0) { n = -n; d = -d; }
    const g = U.gcd(n, d);
    this.n = Math.round(n / g); this.d = Math.round(d / g);
  }
  static of(x) { return x instanceof F ? x : new F(x, 1); }
  add(o) { o = F.of(o); return new F(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = F.of(o); return new F(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = F.of(o); return new F(this.n * o.n, this.d * o.d); }
  div(o) { o = F.of(o); return new F(this.n * o.d, this.d * o.n); }
  pow(k) { return new F(this.n ** k, this.d ** k); }
  get v() { return this.n / this.d; }
  eq(o) { return this.n === o.n && this.d === o.d; }
  toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
  html() { return this.d === 1 ? String(this.n) : `<sup>${this.n}</sup>&frasl;<sub>${this.d}</sub>`; }
}

// Lees invoer als exacte breuk: "3/8", "-2", "0.375" -> F of null
U.parseFrac = function (s) {
  if (s == null) return null;
  s = String(s).trim().replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–]/g, '-');
  let m = s.match(/^(-?\d+)\/(-?\d+)$/);
  if (m) return +m[2] === 0 ? null : new F(+m[1], +m[2]);
  m = s.match(/^(-?)(\d*)\.?(\d*)$/);
  if (m && (m[2] || m[3])) { const d = 10 ** m[3].length; return new F((m[1] ? -1 : 1) * (+(m[2] || 0) * d + +(m[3] || 0)), d); }
  return null;
};
// Breuk-antwoord controleren: exacte (gelijkwaardige) breuk, of decimaal binnen tolerantie
U.checkFrac = function (s, ans, tol = 0.0005) {
  const f = U.parseFrac(s); if (!f) return false;
  return f.eq(ans) || Math.abs(f.v - ans.v) <= tol;
};
// Meerkeuze-afleiders voor een numeriek antwoord (typische rekenfouten)
U.numDistractors = function (a) {
  const out = new Set(); const dec = (String(U.fmt(a)).split('.')[1] || '').length;
  const add = x => { x = U.r(x); if (x !== U.r(a) && Number.isFinite(x)) out.add(x); };
  const unit = dec ? 10 ** -dec : 1;
  [a + unit, a - unit, a + 10 * unit, a - 10 * unit, a * 10, a / 10, a + 2 * unit, a - 2 * unit, -a, a + 100 * unit].forEach(add);
  return U.shuffle([...out]).slice(0, 6);
};
