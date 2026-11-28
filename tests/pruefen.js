// Prüft Daten und Logik: node tests/pruefen.js
globalThis.window = globalThis;
require('../js/zutaten.js'); require('../js/rezepte.js'); require('../js/logik.js');
const L = globalThis.Logik, Z = globalThis.ZUTATEN, R = globalThis.REZEPTE;
let fehler = 0;
const ids = new Set();
for (const r of R) {
  if (ids.has(r.id)) { console.error('Doppelte ID', r.id); fehler++; }
  ids.add(r.id);
  if (!/^[a-z0-9-]+$/.test(r.id)) { console.error('ID-Format', r.id); fehler++; }
  for (const [id, m, e] of r.z) {
    if (!Z[id]) { console.error(r.id, 'unbekannte Zutat', id); fehler++; continue; }
    try { L.gramm(Z[id], m, e); } catch (x) { console.error(r.id, x.message); fehler++; }
    if (e === 'Stk' && !Z[id].stk) { console.error(r.id, id, 'kein Stückgewicht'); fehler++; }
  }
}
for (const [id, z] of Object.entries(Z)) for (const a of Object.values(z.alt || {})) if (!Z[a]) { console.error('Austausch fehlt', id, a); fehler++; }
const f = (x) => x.toFixed(0).padStart(5);
console.log('Rezept'.padEnd(26), ' kcal  Prot  Fett    KH   Bst  Salz  Eignung');
for (const r of R) {
  const n = L.bewerte(r, []).naehr;
  const e = L.eignung(r);
  console.log(r.id.padEnd(26), f(n.kcal), f(n.prot), f(n.fett), f(n.kh), f(n.bst), n.salz.toFixed(1).padStart(5), Object.entries(e).map(([k, v]) => k + (v === 'angepasst' ? '*' : '')).join(' '));
}
for (const kombi of [[], ['vegan'], ['vegetarisch'], ['glutenfrei'], ['laktosefrei'], ['nussfrei'], ['vegan', 'glutenfrei'], ['laktosefrei', 'glutenfrei'], ['protein'], ['schnell'], ['vegan', 'glutenfrei', 'nussfrei', 'schnell']])
  console.log('Filter', JSON.stringify(kombi), '→', L.kandidaten(kombi).length, 'Rezepte');
// Tagesfolge ohne Wiederholung
const start = new Date(2026, 10, 28), n = L.kandidaten([]).length, seen = new Set();
for (let i = 0; i < n; i++) { const d = new Date(start); d.setDate(d.getDate() + i); seen.add(L.rezeptFuerTag(d, [], 0).rezept.id); }
if (seen.size !== n) { console.error('Wiederholung innerhalb eines Durchlaufs'); fehler++; }
// Austausch
const v = L.bewerte(R.find(r => r.id === 'rote-linsen-suppe'), ['vegan']);
console.log('Linsensuppe vegan:', v.getauscht, 'entfällt:', v.entfallen);
console.log(fehler ? fehler + ' Fehler' : 'Alles in Ordnung');
process.exit(fehler ? 1 : 0);
