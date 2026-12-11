# Trading Oefensite

Een gratis oefensite voor prop trading-assessments (Optiver, IMC, Flow Traders, All Options, Da Vinci, SIG, Maven, Akuna …).
Alle vragen worden willekeurig gegenereerd, dus je kunt onbeperkt oefenen. Geen server, geen kosten: gewoon HTML, CSS en JavaScript.

## Spellen

| Spel | Waarvoor | Variatie |
|---|---|---|
| 🧮 **80 in 8** | Optiver, Flow, Akuna, Maven, Da Vinci | 18 somtypes (o.a. decimalen, breuken ↔ decimaal, procentuele verandering, machten, wortels, vergelijkingen, bp/ticks), firma-presets, typen of meerkeuze |
| 🔢 **Reeksen** | NumberLogic, All Options, Maven, Akuna | 35+ patronen met gehele getallen, **breuken**, decimalen en letters; vraagteken ook midden in de reeks |
| 🎲 **Kansen & EV** | Beat the Odds, SIG, Citadel, Maven | 22 onderwerpen (poker/pot odds, Monty Hall, Bayes, uniform, variantie, Wald, wachttijden…), meerkeuze of zelf typen |
| 📊 **Market making** | Optiver, IMC, Jane Street, SIG, Flow | 14 markten, tegenpartij met/zonder info of wisselend, meerdere quotes per ronde, spread-eis |
| ⚖️ **Groter of kleiner** | Da Vinci Numerical Quiz | 14 vormen van uitdrukkingen, instelbaar hoe dicht ze bij elkaar liggen |
| 🎯 **Dichtstbijzijnde antwoord** | Flow Traders | 16 soorten schattingen, normale of krappe opties |
| 📐 **Opties** | Optiver, IMC, All Options, Da Vinci, Akuna | 17 onderwerpen: ATM-prijs, parity, breakevens, spreads, butterfly, synthetics, √T, delta-hedge, gamma/vega-P&L |
| 🧠 **Rekenketting** | Zap-N, IMC NeurOlympics | Werkgeheugen: stappen verschijnen één voor één |
| 🔀 **Gemengde toets** | Alles | Alle vraagtypes door elkaar |

**Telefoon/iPad:** er verschijnt automatisch een schermtoetsenbord met cijfers, `/`, `−`, `.` en een grote **Enter**-knop (letters bij letterreeksen). Met de ⌨️-knop rechtsboven zet je hem op auto, altijd aan of uit.

Scores worden bewaard in je browser (localStorage) en staan onder **Statistieken**.

## 1. Lokaal openen in VS Code

1. Pak de zip uit, bijvoorbeeld naar `Documenten/trading-oefensite`.
2. Open VS Code → **File → Open Folder…** → kies die map.
3. Dubbelklik `index.html` in Verkenner/Finder; de site opent in je browser. Klaar.
   (Handig: installeer in VS Code de extensie **Live Server**, klik rechts op `index.html` → *Open with Live Server*. Dan ververst de pagina vanzelf als je iets aanpast.)

## 2. Gratis online zetten met GitHub Pages

Let op: als je via de GitHub-website bestanden uploadt, sleep dan de hele **mappen** (`css` en `js`) erin, niet de losse bestanden. Anders verdwijnen de mappen en werkt de site niet. Makkelijker is via VS Code (Source Control → commit → push) of Claude Code.

1. Maak een repository op <https://github.com/new> (Public; Pages is gratis voor publieke repo's) en zet de bestanden erin, met de mappenstructuur hieronder.
2. Klik **Commit changes**.
3. In je repo: **Settings → Pages** → bij *Source* kies **Deploy from a branch**, branch **main**, map **/ (root)** → **Save**.
4. Na ±1 minuut staat je site op `https://<jouw-gebruikersnaam>.github.io/trading-oefensite/`.

Aanpassingen later: wijzig bestanden in VS Code, commit en push (of upload opnieuw op GitHub). Pages werkt de site vanzelf bij.

## 3. Zelf spellen toevoegen of aanpassen (bijv. met Claude Code)

Structuur:

```
index.html            beginscherm + laadt alle scripts
css/style.css         opmaak
js/utils.js           hulpfuncties (random, breuken, invoer lezen)
js/engine.js          quiz-motor (timer, score, feedback) en opslag
js/app.js             beginscherm, instellingen, resultaten, statistieken
js/games/*.js         één bestand per spel (mentalmath, sequences, probability, marketmaking, compare, closest, options, chain, mixed)
```

Een nieuw quizspel is één bestand in `js/games/` dat `GAMES.push({...})` doet, plus één `<script>`-regel in `index.html`. Minimaal voorbeeld:

```js
GAMES.push({
  id: 'kwadraten', icon: '²', title: 'Kwadraten', tag: 'Drill', desc: 'Kwadraten 11 t/m 50.',
  settings: [ { key: 'time', label: 'Tijd', options: [[60, '1 min'], [120, '2 min']], def: 60 } ],
  quiz: s => ({
    totalTime: +s.time,
    gen: () => { const a = U.ri(11, 50); return { text: `${a}²`, answer: a * a }; },
  }),
});
```

Een vraag kan ook meerkeuze zijn (`choices: [{label, correct}]`), een eigen controle hebben (`check: str => …`), een tolerantie (`tol` of `relTol`) en een uitleg (`explain`) die na een fout wordt getoond.

Met Claude Code kun je gewoon vragen: *"Voeg een spel toe in js/games met Zap-N-achtige geheugenvragen, op dezelfde manier als de andere spellen."*
