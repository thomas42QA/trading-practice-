# Trading Oefensite

Een gratis oefensite voor prop trading-assessments (Optiver, IMC, Flow Traders, All Options, Da Vinci, SIG, Maven, Akuna …).
Alle vragen worden willekeurig gegenereerd, dus je kunt onbeperkt oefenen. Geen server, geen kosten: gewoon HTML, CSS en JavaScript.

## Spellen

| Spel | Waarvoor | Variatie |
|---|---|---|
| 🧮 **80 in 8** | Optiver, Flow, Akuna, Maven, Da Vinci | 28 somtypes (o.a. tafels t/m 20, ontbrekend getal, afronden en corrigeren, complement, (a+b)(a−b), rond 100, gemiddelde, machten van 10, geld, procenten terugrekenen, decimalen, breuken ↔ decimaal, procentuele verandering, machten, wortels, vergelijkingen, bp/ticks, handboek-trucs gemengd), firma-presets, typen of meerkeuze |
| 🪄 **Trucdrill** | Alle firma's (leerplan: “20 sommen met één truc”) | 40 trucs uit hoofdstuk 4–6 van het handboek, per groep te kiezen: ×5/×9/×11/×25/×99/×125, (a+b)(a−b), rond 100, zelfde tiental, kwadraten op 5 en rond 50, delen door 5/25/125, decimalen wegschalen, ontbrekende operand, breukentabel, Newton-wortel, FOA, Rule of 72, logaritmen, negenproef, procenten-trucs, terugrekenen, herstel na verlies, bp en gokken bij strafpunten |
| 🔢 **Reeksen** | NumberLogic, All Options, Maven, Akuna | 80 patronen met gehele getallen, **breuken**, decimalen en letters (o.a. derde verschillen, Catalan, nⁿ, omkeren en optellen, tekenwisseling, look-and-say, letterparen AZ/BY/CX); vraagteken ook midden in de reeks; uitleg noemt de stap uit het stappenplan en toont de verschillen |
| 🎲 **Kansen & EV** | Beat the Odds, SIG, Citadel, Maven, Jane Street | 33 onderwerpen uit H8–H12: dobbelstenen, kaarten, combinatoriek (C(n,k), anagrammen, stars & bars, inclusie-exclusie), Bayes in odds-vorm, twee kinderen, Markov/wachttijden, gambler's ruin, optimal stopping en stopopties, odds en “1 tegen x”-bets, Kelly, poker (pot odds, regel van 2 en 4, bluf, MDF), gemengde strategieën, verdelingen, statistiek (SE, CI, t), meetkundige kans en brainteasers |
| 📊 **Market making** | Optiver, IMC, Jane Street, SIG, Flow | 14 markten, tegenpartij met/zonder info of wisselend, meerdere quotes per ronde, spread-eis |
| ⚖️ **Groter of kleiner** | Da Vinci Numerical Quiz | 14 vormen van uitdrukkingen, instelbaar hoe dicht ze bij elkaar liggen |
| 🎯 **Dichtstbijzijnde antwoord** | Flow Traders | 16 soorten schattingen, normale of krappe opties |
| 📐 **Opties** | Optiver, IMC, All Options, Da Vinci, Akuna | 24 onderwerpen: ATM-prijs, parity en parity-arbitrage, breakevens (straddle, strangle, bull/bear spreads, butterfly, covered call), grenzen, synthetics, √T, Greeks-regels, delta-hedge, theta ↔ gamma, gamma/vega-P&L |
| 📒 **Orderbook, PnL & ETF** | Optiver, IMC, Flow Traders, Jane Street | PnL en positie, gemiddelde prijs, market order door het boek, microprijs, spread in bp, edge, ETF-NAV en arbitrage, fair value met dobbelstenen, quote-logica (skew, flow), Fermi-ankers |
| 🧠 **Rekenketting** | Zap-N, IMC NeurOlympics | Werkgeheugen: stappen verschijnen één voor één |
| 🔀 **Gemengde toets** | Alles | Alle vraagtypes door elkaar |

**Telefoon/iPad:** er verschijnt automatisch een schermtoetsenbord met cijfers, `/`, `−`, `.` en een grote **Enter**-knop (letters bij letterreeksen). Met de ⌨️-knop rechtsboven zet je hem op auto, altijd aan of uit.

**Truc en formule bij elke vraag.** Na elk antwoord (goed of fout) zie je welke truc of formule je moest gebruiken, met de uitwerking. Kies bij elk spel onder *Na elke vraag* voor **leermodus**: dan pauzeert de site na elke vraag (de klok staat stil) tot je op Enter of *Volgende* drukt. In **toetsmodus** gaat het meteen door en staat de uitleg onder de volgende vraag. Op de resultatenpagina staan alle vragen met truc en uitwerking, en een lijst *Trucs om te herhalen* voor je foutenlogboek.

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
js/tricks.js          de rekentrucs uit het handboek (Tr.mul/Tr.sq/Tr.div kiezen de snelste methode; Tricks.gens = Trucdrill)
js/games/*.js         één bestand per spel (mentalmath, trickdrill, sequences, probability, marketmaking, compare, closest, options, mmcalc, chain, mixed)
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

Een vraag kan ook meerkeuze zijn (`choices: [{label, correct}]`), een eigen controle hebben (`check: str => …`), een tolerantie (`tol` of `relTol`), een truc (`trick`, de naam) met formule (`formula`), en een uitwerking (`explain`). Truc, formule en uitwerking worden na elk antwoord getoond.

Met Claude Code kun je gewoon vragen: *"Voeg een spel toe in js/games met Zap-N-achtige geheugenvragen, op dezelfde manier als de andere spellen."*
