/*
 * Zutaten-Datenbank
 * w = Nährwerte pro 100 g (bei Flüssigkeiten pro 100 g, Umrechnung über Dichte d):
 *     [Energie kcal, Eiweiß g, Fett g, Kohlenhydrate g (verwertbar, EU-Definition),
 *      Ballaststoffe g, davon Zucker g, Salz g]
 * Richtwerte, angelehnt an den Bundeslebensmittelschlüssel (BLS) und die USDA-Datenbank.
 *
 * Einheiten-Gewichte (g): stk = pro Stück, el = pro Esslöffel, tl = pro Teelöffel,
 * bund = pro Bund, prise = pro Prise, d = Dichte (g/ml).
 *
 * x = Kennzeichen: m Fleisch, f Fisch/Meeresfrüchte, t tierisches Produkt (nicht vegan),
 *     l enthält Laktose, g enthält Gluten, n Nüsse (Baumnüsse, Pinienkerne)
 * alt = Austausch je Filter (Zutat-ID), wird automatisch eingesetzt, wenn der Filter aktiv ist.
 */
window.ZUTATEN = {
  // Gemüse
  aubergine:      { n: 'Aubergine', pl: 'Auberginen', w: [20, 1.2, 0.2, 2.5, 2.8, 2.4, 0], stk: 300 },
  zucchini:       { n: 'Zucchini', w: [19, 1.6, 0.4, 2.1, 1.1, 1.8, 0], stk: 250 },
  paprika:        { n: 'rote Paprika', pl: 'rote Paprika', w: [31, 1.0, 0.3, 4.6, 2.1, 4.2, 0], stk: 160 },
  tomate:         { n: 'Tomate', pl: 'Tomaten', w: [18, 0.9, 0.2, 2.6, 1.2, 2.6, 0], stk: 120 },
  kirschtomaten:  { n: 'Kirschtomaten', w: [20, 1.0, 0.3, 2.9, 1.3, 2.8, 0] },
  zwiebel:        { n: 'Zwiebel', pl: 'Zwiebeln', w: [40, 1.1, 0.1, 7.6, 1.7, 4.2, 0], stk: 150 },
  roteZwiebel:    { n: 'rote Zwiebel', pl: 'rote Zwiebeln', w: [40, 1.1, 0.1, 7.6, 1.7, 4.7, 0], stk: 150 },
  fruehlingszwiebel: { n: 'Frühlingszwiebel', pl: 'Frühlingszwiebeln', w: [32, 1.8, 0.2, 4.7, 2.6, 2.3, 0], stk: 15 },
  knoblauch:      { n: 'Knoblauchzehe', pl: 'Knoblauchzehen', w: [149, 6.4, 0.5, 31, 2.1, 1.0, 0], stk: 4 },
  lauch:          { n: 'Lauch', w: [29, 2.1, 0.3, 3.3, 2.2, 2.5, 0], stk: 250 },
  blumenkohl:     { n: 'Blumenkohl', pl: 'Blumenköpfe', w: [25, 1.9, 0.3, 3.0, 2.0, 1.9, 0], stk: 800 },
  brokkoli:       { n: 'Brokkoli', w: [34, 2.8, 0.4, 4.0, 2.6, 1.7, 0] },
  rosenkohl:      { n: 'Rosenkohl', w: [36, 4.5, 0.3, 3.3, 4.4, 2.2, 0] },
  suesskartoffel: { n: 'Süßkartoffeln', w: [86, 1.6, 0.1, 17.0, 3.0, 4.2, 0.1] },
  kartoffel:      { n: 'festkochende Kartoffeln', w: [72, 2.0, 0.1, 15.0, 2.1, 0.8, 0] },
  karotte:        { n: 'Karotte', pl: 'Karotten', w: [36, 0.9, 0.2, 6.8, 2.8, 4.7, 0.2], stk: 80 },
  kuerbis:        { n: 'Butternut-Kürbis', w: [45, 1.0, 0.1, 9.7, 2.0, 2.2, 0] },
  roteBete:       { n: 'Rote Bete, vorgegart', w: [44, 1.7, 0.2, 8.0, 2.0, 8.0, 0.2] },
  fenchel:        { n: 'Fenchelknolle', pl: 'Fenchelknollen', w: [31, 1.2, 0.2, 4.2, 3.1, 3.9, 0.1], stk: 250 },
  spinat:         { n: 'Blattspinat', w: [23, 2.9, 0.4, 1.4, 2.2, 0.4, 0.2] },
  rucola:         { n: 'Rucola', w: [25, 2.6, 0.7, 2.1, 1.6, 2.1, 0] },
  gurke:          { n: 'Salatgurke', pl: 'Salatgurken', w: [15, 0.7, 0.1, 2.2, 0.5, 1.7, 0], stk: 400 },
  pilze:          { n: 'Pilze (Champignons, Kräuterseitlinge)', w: [22, 3.1, 0.3, 0.6, 2.0, 0.5, 0] },
  chili:          { n: 'rote Chilischote', pl: 'rote Chilischoten', w: [40, 1.9, 0.4, 7.0, 1.5, 5.0, 0], stk: 10 },
  ingwer:         { n: 'frischer Ingwer', w: [60, 1.8, 0.8, 10, 2.0, 1.7, 0] },

  // Obst
  zitrone:        { n: 'Bio-Zitrone', pl: 'Bio-Zitronen', w: [22, 0.4, 0.2, 6.9, 0.3, 2.5, 0], stk: 45 },
  limette:        { n: 'Limette', pl: 'Limetten', w: [25, 0.4, 0.1, 7.5, 0.4, 1.7, 0], stk: 30 },
  orange:         { n: 'Orange', pl: 'Orangen', w: [47, 0.9, 0.1, 9.4, 2.4, 9.0, 0], stk: 180 },
  granatapfel:    { n: 'Granatapfelkerne', w: [83, 1.7, 1.2, 16.7, 4.0, 13.7, 0] },
  datteln:        { n: 'Medjool-Dattel', pl: 'Medjool-Datteln', w: [282, 2.5, 0.4, 64, 8.0, 63, 0], stk: 18 },

  // Kräuter
  petersilie:     { n: 'glatte Petersilie', w: [36, 3.0, 0.8, 3.0, 3.3, 0.9, 0.1], bund: 30 },
  koriander:      { n: 'Koriandergrün', w: [23, 2.1, 0.5, 0.9, 2.8, 0.9, 0], bund: 30 },
  minze:          { n: 'Minze', w: [44, 3.3, 0.7, 5.3, 8.0, 0, 0], bund: 20 },
  dill:           { n: 'Dill', w: [43, 3.5, 1.1, 4.0, 2.1, 0, 0.1], bund: 20 },
  basilikum:      { n: 'Basilikum', w: [23, 3.2, 0.6, 1.0, 1.6, 0.3, 0], bund: 20 },
  thymian:        { n: 'Thymian', w: [101, 5.6, 1.7, 10, 14, 0, 0], bund: 10 },

  // Gewürze
  salz:           { n: 'Salz', w: [0, 0, 0, 0, 0, 0, 100], tl: 6, prise: 0.4 },
  kreuzkuemmel:   { n: 'gemahlener Kreuzkümmel', w: [375, 18, 22, 34, 11, 2, 0.4], tl: 2 },
  koriandersaat:  { n: 'gemahlene Koriandersaat', w: [298, 12, 18, 13, 42, 0, 0.1], tl: 2 },
  sumach:         { n: 'Sumach', w: [239, 4.6, 14, 30, 30, 0, 0], tl: 2.5 },
  zaatar:         { n: "Za'atar", w: [300, 9, 15, 25, 30, 0, 0], tl: 2.5 },
  paprikapulver:  { n: 'Paprikapulver (edelsüß oder geräuchert)', w: [282, 14, 13, 20, 35, 10, 0.2], tl: 2.5 },
  chiliflocken:   { n: 'Chiliflocken (z. B. Pul Biber)', w: [282, 12, 15, 25, 27, 10, 0.2], tl: 2 },
  zimt:           { n: 'Zimt', w: [247, 4, 1.2, 27, 53, 2, 0], tl: 2.5 },
  kurkuma:        { n: 'Kurkuma', w: [312, 9.7, 3.3, 44, 23, 3, 0], tl: 3 },
  rasElHanout:    { n: 'Ras el Hanout', w: [300, 12, 12, 35, 30, 2, 0.2], tl: 2.5 },
  oregano:        { n: 'getrockneter Oregano', w: [265, 9, 4.3, 27, 43, 4, 0], tl: 1 },
  safran:         { n: 'Safranfäden', w: [310, 11, 6, 61, 4, 0, 0.4], prise: 0.1 },
  pfeffer:        { n: 'schwarzer Pfeffer', w: [251, 10, 3.3, 39, 25, 0.6, 0], tl: 2 },

  // Süßes, Würzsaucen, Säure
  honig:          { n: 'Honig', w: [304, 0.3, 0, 82, 0, 82, 0], el: 21, tl: 7, x: 't', alt: { vegan: 'ahornsirup' } },
  ahornsirup:     { n: 'Ahornsirup', w: [260, 0, 0.1, 67, 0, 60, 0], el: 20, tl: 7 },
  granatapfelsirup: { n: 'Granatapfelsirup (Melasse)', w: [260, 0, 0, 65, 0, 60, 0], el: 20 },
  harissa:        { n: 'Harissa-Paste', w: [120, 2, 8, 8, 3, 5, 3], el: 15 },
  tomatenmark:    { n: 'Tomatenmark', w: [82, 4.3, 0.5, 13, 4.1, 12, 0.2], el: 16 },
  dosentomaten:   { n: 'gehackte Tomaten (Dose)', w: [22, 1.0, 0.2, 3.5, 1.0, 3.0, 0.1] },
  kapern:         { n: 'Kapern', w: [23, 2.4, 0.9, 1.7, 3.2, 0.4, 3.0], el: 10 },
  oliven:         { n: 'Kalamata-Oliven, entsteint', w: [230, 1.6, 23, 1.5, 3.0, 0, 3.5] },
  essig:          { n: 'Weißweinessig', w: [20, 0, 0, 0.6, 0, 0.6, 0], el: 15 },
  sojasauce:      { n: 'Sojasauce', w: [60, 8, 0.1, 5, 0.8, 1.7, 14], el: 16, x: 'g', alt: { glutenfrei: 'tamari' } },
  tamari:         { n: 'Tamari (glutenfreie Sojasauce)', w: [70, 11, 0.1, 6, 0.8, 1.7, 14], el: 16 },
  gemuesebruehe:  { n: 'Gemüsebrühe', w: [5, 0.2, 0.3, 0.4, 0, 0.2, 0.8] },
  kokosmilch:     { n: 'Kokosmilch', w: [197, 1.9, 20, 2.8, 0, 2.8, 0.05] },
  speisestaerke:  { n: 'Speisestärke', w: [350, 0.3, 0.1, 86, 0.9, 0, 0], el: 10 },

  // Fette
  olivenoel:      { n: 'Olivenöl', w: [884, 0, 100, 0, 0, 0, 0], el: 12, tl: 4, d: 0.92 },
  pflanzenoel:    { n: 'Rapsöl', w: [884, 0, 100, 0, 0, 0, 0], el: 12, tl: 4, d: 0.92 },
  butter:         { n: 'Butter', w: [741, 0.7, 83, 0.6, 0, 0.6, 0], el: 14, x: 'tl', alt: { laktosefrei: 'olivenoel', vegan: 'olivenoel' } },
  tahini:         { n: 'Tahini (Sesammus)', w: [595, 17, 54, 10, 9, 0.5, 0.1], el: 15 },

  // Milchprodukte und Eier
  joghurt:        { n: 'griechischer Joghurt (10 %)', w: [133, 6, 10, 4, 0, 4, 0.1], el: 20, x: 'tl', alt: { laktosefrei: 'joghurtLf', vegan: 'sojajoghurt' } },
  joghurtLf:      { n: 'laktosefreier griechischer Joghurt', w: [130, 6, 10, 3.5, 0, 3.5, 0.1], el: 20, x: 't', alt: { vegan: 'sojajoghurt' } },
  sojajoghurt:    { n: 'Sojajoghurt natur', w: [50, 4, 2.3, 2.1, 1.0, 0, 0.1], el: 20 },
  feta:           { n: 'Feta', w: [264, 14.2, 21.3, 0.7, 0, 0.7, 2.7], x: 'tl', alt: { laktosefrei: 'fetaLf' } },
  fetaLf:         { n: 'laktosefreier Feta (Hirtenkäse)', w: [264, 14.2, 21.3, 0.7, 0, 0.7, 2.7], x: 't' },
  halloumi:       { n: 'Halloumi', w: [321, 22, 25, 2.2, 0, 2.2, 3.3], x: 'tl' },
  parmesan:       { n: 'Parmesan oder vegetarischer Hartkäse', w: [392, 32, 29, 0, 0, 0, 1.6], x: 't' },
  ei:             { n: 'Ei (M)', pl: 'Eier (M)', w: [137, 12.6, 9.3, 0.7, 0, 0.7, 0.35], stk: 55, x: 't' },

  // Fleisch und Fisch
  haehnchenschenkel: { n: 'Hähnchenschenkel ohne Knochen und Haut', w: [121, 19.7, 4.7, 0, 0, 0, 0.2], x: 'mt' },
  haehnchenbrust: { n: 'Hähnchenbrustfilet', w: [105, 23, 1.2, 0, 0, 0, 0.15], x: 'mt' },
  lammhack:       { n: 'Lammhackfleisch', w: [282, 16.6, 23.4, 0, 0, 0, 0.2], x: 'mt' },
  rinderhack:     { n: 'Rinderhackfleisch', w: [215, 19, 15, 0, 0, 0, 0.2], x: 'mt' },
  lachs:          { n: 'Lachsfilet ohne Haut', w: [208, 20, 13, 0, 0, 0, 0.15], x: 'ft' },
  kabeljau:       { n: 'Kabeljaufilet', w: [82, 18, 0.7, 0, 0, 0, 0.2], x: 'ft' },
  garnelen:       { n: 'rohe Garnelen, geschält', w: [85, 18, 1.0, 0.5, 0, 0, 0.6], x: 'ft' },
  tofu:           { n: 'fester Tofu natur', w: [128, 13.5, 7.6, 1.2, 1.5, 0.5, 0] },

  // Hülsenfrüchte
  kichererbsen:   { n: 'Kichererbsen (Dose, abgetropft)', w: [139, 7.2, 2.6, 19, 7.6, 4.8, 0.4] },
  weisseBohnen:   { n: 'weiße Bohnen (Dose, abgetropft)', w: [100, 7.0, 0.5, 13, 6.0, 0.3, 0.4] },
  belugalinsen:   { n: 'Belugalinsen, trocken', w: [315, 24, 1.5, 46, 17, 2, 0] },
  roteLinsen:     { n: 'rote Linsen, trocken', w: [331, 24, 1.5, 48, 11, 2, 0] },
  tellerlinsen:   { n: 'braune Tellerlinsen, trocken', w: [320, 24, 1.5, 46, 15, 2, 0] },

  // Getreide und Brot
  bulgur:         { n: 'Bulgur, trocken', w: [350, 12.3, 1.3, 64, 12.5, 0.4, 0], x: 'g', alt: { glutenfrei: 'quinoa' } },
  freekeh:        { n: 'Freekeh (grüner Weizen), trocken', w: [350, 13, 2.5, 62, 12, 1, 0], x: 'g', alt: { glutenfrei: 'quinoa' } },
  couscous:       { n: 'Couscous, trocken', w: [360, 12.8, 0.6, 72, 5, 0.4, 0], x: 'g', alt: { glutenfrei: 'quinoa' } },
  quinoa:         { n: 'Quinoa, trocken', w: [358, 14, 6, 57, 7, 0, 0] },
  basmati:        { n: 'Basmatireis, trocken', w: [350, 7.5, 0.6, 78, 1.3, 0.1, 0] },
  orzo:           { n: 'Kritharaki (Orzo), trocken', w: [356, 12.5, 1.5, 71, 3, 3, 0], x: 'g', alt: { glutenfrei: 'orzoGf' } },
  orzoGf:         { n: 'glutenfreie Kritharaki, trocken', w: [350, 7, 1.5, 76, 2, 0.5, 0] },
  polenta:        { n: 'Polenta (Maisgrieß)', w: [350, 8.5, 1.2, 74, 4, 1, 0] },
  mehl:           { n: 'Weizenmehl', w: [348, 10, 1, 72, 4, 0.7, 0], el: 10, x: 'g', alt: { glutenfrei: 'speisestaerke' } },
  fladenbrot:     { n: 'Fladenbrot', pl: 'Fladenbrote', w: [270, 9, 1.5, 53, 2.5, 2, 1.2], stk: 100, x: 'g' },

  // Nüsse und Saaten
  walnuesse:      { n: 'Walnusskerne', w: [680, 15, 65, 7, 6, 2.6, 0], x: 'n' },
  pistazien:      { n: 'Pistazien, geschält', w: [590, 20, 45, 17, 10, 7, 0], x: 'n' },
  mandeln:        { n: 'Mandeln', w: [590, 21, 50, 9, 12, 4.4, 0], x: 'n' },
  haselnuesse:    { n: 'Haselnusskerne', w: [650, 15, 61, 10, 8, 4, 0], x: 'n' },
  pinienkerne:    { n: 'Pinienkerne', w: [690, 13.7, 68, 4, 3.7, 3.6, 0], x: 'n' },
  sesam:          { n: 'Sesamsaat', w: [570, 18, 50, 9, 12, 0.3, 0], el: 9 },
  kuerbiskerne:   { n: 'Kürbiskerne', w: [590, 30, 49, 5, 6, 1.4, 0] },
};
