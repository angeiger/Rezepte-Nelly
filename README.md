# Nellys Tagesrezept

Web-App, die jeden Tag ein Rezept aus der gemüsebetonten, levantinisch-mediterranen Küche vorschlägt
(im Stil von Yotam Ottolenghi, eigene Rezepte).

## Funktionen
- **Rezept des Tages**: Jede Filterkombination hat eine feste, gemischte Reihenfolge. Tag für Tag kommt das nächste Rezept, Wiederholungen erst nach einem kompletten Durchlauf. Mit ‹ › lassen sich andere Tage ansehen, „Anderer Vorschlag" springt weiter.
- **Filter**: vegetarisch, vegan, glutenfrei, laktosefrei, nussfrei, proteinreich (ab 30 g Eiweiß pro Portion), schnell (bis 40 Minuten).
- **Automatischer Austausch**: Passt eine Zutat nicht zum Filter, setzt die App einen Ersatz ein (z. B. Joghurt → laktosefreier Joghurt oder Sojajoghurt, Bulgur → Quinoa, Butter → Olivenöl). Optionale Zutaten (Feta, Nüsse, Fladenbrot …) fallen weg.
- **Nährwerte pro Portion**: Energie (kcal/kJ), Fett, Kohlenhydrate, Zucker, Ballaststoffe, Eiweiß, Salz mit Anteil an der Referenzmenge (LMIV), Energieverteilung als Balken. Berechnet aus den Zutatenmengen, auch für die angepasste Variante.
- Portionen umrechnen, Zutaten abhaken, Einkaufsliste kopieren, Rezepte merken, Bildschirm beim Kochen anlassen.

## Benutzen
`index.html` im Browser öffnen – fertig, keine Installation nötig.
Über GitHub Pages (Settings → Pages → Branch wählen) läuft sie auch am Handy und lässt sich dort über „Add to Home screen" als App installieren und offline nutzen.

## Aufbau
- `js/zutaten.js` – Zutaten mit Nährwerten pro 100 g, Stückgewichten, Kennzeichen (Gluten, Laktose …) und Ersatz-Zutaten
- `js/rezepte.js` – die Rezepte (Mengen in g, ml, EL, TL, Stk, Bund, Prise)
- `js/logik.js` – Filter, Austausch, Nährwertberechnung, Tagesauswahl (ohne DOM, testbar)
- `js/app.js` – Oberfläche
- `tests/pruefen.js` – Datenprüfung und Nährwerttabelle aller Rezepte: `node tests/pruefen.js`

## Neues Rezept hinzufügen
Eintrag in `js/rezepte.js` ergänzen; fehlende Zutaten in `js/zutaten.js` anlegen. Danach `node tests/pruefen.js` laufen lassen – es meldet unbekannte Zutaten und zeigt die berechneten Nährwerte.

Die Nährwerte sind Richtwerte (angelehnt an BLS und USDA) und ersetzen keine Ernährungsberatung.
