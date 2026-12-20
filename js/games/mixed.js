// Gemengde toets: rekenen, reeksen, kansen, groter/kleiner, schatten en opties door elkaar.
GAMES.push({
  id: 'mixed',
  icon: '🔀',
  title: 'Gemengde toets',
  tag: 'Alles door elkaar',
  desc: 'Een mix van alle vraagtypes, om te wisselen tussen denkstanden zoals in een echte assessment-dag.',
  help: 'Elke vraag is van een willekeurig type. Fout = −1, overslaan = 0.',
  settings: [
    { key: 'time', label: 'Tijd', options: [[300, '5 min'], [600, '10 min'], [900, '15 min']], def: 600 },
  ],
  label: s => `${s.time / 60} min`,
  quiz: s => ({
    totalTime: +s.time, wrong: -1,
    gen: () => U.weighted([
      [() => MentalMath.gen(Object.keys(MentalMath.labels), 'mix'), 3],
      [() => Tricks.gen(Object.keys(Tricks.labels)), 2],
      [() => MMC.gen(Object.keys(MMC.labels)), 1],
      [() => Seq.gen(3, ['int', 'int', 'frac', 'dec', 'letter'], 'any'), 3],
      [() => Prob.gen(Object.keys(Prob.labels)), 2],
      [() => Cmp.gen(0.05), 2],
      [() => Closest.gen(5), 1],
      [() => Opt.gen(Object.keys(Opt.labels)), 1],
      [() => Chain.gen(4, 2, 1800), 1],
    ])(),
  }),
});
