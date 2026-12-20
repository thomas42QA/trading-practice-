// Rekenketting: bewerkingen verschijnen één voor één, onthoud de tussenstand (werkgeheugen, Zap-N / IMC-stijl).
const Chain = {
  gen(len, level, ms) {
    let x = U.ri(2, level === 1 ? 9 : 20); const steps = [`<b>${x}</b>`]; const trace = [x];
    for (let i = 0; i < len; i++) {
      const ops = [];
      ops.push(['+', U.ri(2, level === 1 ? 9 : 25)]);
      if (x > 3) ops.push(['−', U.ri(1, Math.min(x - 1, level === 1 ? 9 : 30))]);
      if (Math.abs(x) <= (level === 3 ? 60 : 25)) ops.push(['×', U.ri(2, level === 1 ? 3 : level === 2 ? 5 : 9)]);
      const divs = [2, 3, 4, 5, 6, 7, 8, 9].filter(d => x % d === 0 && x !== 0); if (divs.length) ops.push(['÷', U.pick(divs)]);
      if (level === 3 && Math.abs(x) >= 2 && Math.abs(x) <= 15 && !steps.includes('kwadrateer')) ops.push(['²', null]);
      const [op, v] = U.pick(ops);
      x = op === '+' ? x + v : op === '−' ? x - v : op === '×' ? x * v : op === '÷' ? x / v : x * x;
      steps.push(op === '²' ? 'kwadrateer' : `${op} ${v}`); trace.push(x);
    }
    return { text: '', steps, stepMs: ms, answer: x, explain: trace.join(' → '), trick: 'Werkgeheugen: zeg de tussenstand stil mee', formula: 'onthoud alleen het lopende totaal, niet de stappen' };
  },
};

GAMES.push({
  id: 'chain',
  icon: '🧠',
  title: 'Rekenketting',
  tag: 'Werkgeheugen · Zap-N · IMC NeurOlympics',
  desc: 'Een startgetal en daarna bewerkingen die één voor één verschijnen en weer verdwijnen. Houd de tussenstand in je hoofd en geef de uitkomst.',
  help: 'Je ziet steeds maar één stap. Pas na de laatste stap kun je antwoorden. Traint werkgeheugen en focus, zoals in de cognitieve games van Optiver (Zap-N) en IMC.',
  settings: [
    { key: 'len', label: 'Aantal bewerkingen', options: [[4, '4'], [6, '6'], [8, '8'], [12, '12']], def: 6 },
    { key: 'ms', label: 'Tijd per stap', options: [[3000, '3 s'], [2000, '2 s'], [1500, '1.5 s'], [1000, '1 s']], def: 2000 },
    { key: 'level', label: 'Niveau', options: [[1, 'Makkelijk'], [2, 'Normaal'], [3, 'Moeilijk']], def: 2 },
    { key: 'n', label: 'Aantal kettingen', options: [[5, '5'], [10, '10'], [20, '20']], def: 10 },
  ],
  label: s => `${s.len} stappen · ${s.ms / 1000}s · niveau ${s.level}`,
  quiz: s => ({ count: +s.n, wrong: 0, gen: () => Chain.gen(+s.len, +s.level, +s.ms) }),
});
