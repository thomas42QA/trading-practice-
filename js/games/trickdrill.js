// Trucdrill: één truc (of een paar) uit het handboek herhalen tot het een reflex is. De generatoren staan in js/tricks.js.
GAMES.push({
  id: 'tricks',
  icon: '🪄',
  title: 'Trucdrill',
  tag: 'Handboek H4–H6 · alle rekentrucs',
  desc: '40 trucs uit het handboek, elk als eigen drill: ×11, ×25, (a+b)(a−b), rond 100, kwadraten op 5, delen door 25, FOA, logaritmen, procenten, negenproef en meer. Na elke som zie je welke truc het was.',
  help: 'Leerplan: “Trucdrill (10 min): 20 sommen met één truc.” Kies één of een paar trucs en zet de leermodus aan om na elke som de truc en formule te zien. Daarna in toetsmodus op snelheid.',
  settings: [
    { key: 'mode', label: 'Vorm', options: [['n20', '20 sommen'], ['n40', '40 sommen'], ['time120', '2 min'], ['time300', '5 min'], ['time600', '10 min'], ['free', 'Vrij oefenen']], def: 'n20' },
    { key: 'form', label: 'Antwoordvorm', options: [['type', 'Zelf typen'], ['mc', 'Meerkeuze']], def: 'type' },
    { key: 'cats', label: 'Trucs', multi: true, groups: Tricks.groups, options: Object.entries(Tricks.labels), def: ['special', 'sqdiff', 'nearBase', 'sameTens', 'squares'] },
    { key: 'neg', label: 'Fout antwoord', options: [[0, '0 punten'], [-1, '−1 punt']], def: 0 },
  ],
  label: s => `${s.mode} · ${s.cats.length} trucs`,
  quiz: s => ({
    totalTime: s.mode.startsWith('time') ? +s.mode.slice(4) : 0, count: s.mode.startsWith('n') ? +s.mode.slice(1) : 0,
    wrong: +s.neg, choiceMode: s.form === 'mc', gen: () => Tricks.gen(s.cats),
  }),
});
