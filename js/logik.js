/*
 * Reine Logik ohne DOM: Filter, Austausch, Mengen, Nährwerte, Tagesauswahl.
 * Läuft im Browser (window.Logik) und in Node (für Tests).
 */
(function (root) {
  const Z = root.ZUTATEN;
  const R = root.REZEPTE;

  const DIAETEN = ['vegetarisch', 'vegan', 'glutenfrei', 'laktosefrei', 'nussfrei'];
  // Reihenfolge, in der Austausch-Zutaten probiert werden
  const ALT_REIHENFOLGE = ['vegan', 'laktosefrei', 'glutenfrei'];

  // Referenzmengen für einen durchschnittlichen Erwachsenen (LMIV, Anhang XIII),
  // Ballaststoffe nach DGE-Richtwert
  const REFERENZ = { kcal: 2000, fett: 70, kh: 260, zucker: 90, bst: 30, prot: 50, salz: 6 };

  const SCHWELLE_PROTEIN = 30; // g pro Portion
  const SCHWELLE_SCHNELL = 40; // Minuten

  function hat(z, k) { return (z.x || '').indexOf(k) >= 0; }

  function erlaubt(z, filter) {
    for (const f of filter) {
      if (f === 'vegetarisch' && (hat(z, 'm') || hat(z, 'f'))) return false;
      if (f === 'vegan' && (hat(z, 'm') || hat(z, 'f') || hat(z, 't'))) return false;
      if (f === 'glutenfrei' && hat(z, 'g')) return false;
      if (f === 'laktosefrei' && hat(z, 'l')) return false;
      if (f === 'nussfrei' && hat(z, 'n')) return false;
    }
    return true;
  }

  // Liefert die einzusetzende Zutat-ID oder null, wenn nichts passt
  function aufloesen(id, filter) {
    const z = Z[id];
    if (erlaubt(z, filter)) return id;
    if (!z.alt) return null;
    for (const f of ALT_REIHENFOLGE) {
      const altId = z.alt[f];
      if (filter.includes(f) && altId && erlaubt(Z[altId], filter)) return altId;
    }
    // zweite Stufe: Austausch des Austauschs (z. B. Joghurt → laktosefrei → vegan)
    for (const f of ALT_REIHENFOLGE) {
      const altId = z.alt[f];
      if (filter.includes(f) && altId) {
        const weiter = aufloesen(altId, filter);
        if (weiter) return weiter;
      }
    }
    return null;
  }

  function gramm(z, menge, einheit) {
    switch (einheit) {
      case 'g': return menge;
      case 'ml': return menge * (z.d || 1);
      case 'EL': return menge * (z.el || 12);
      case 'TL': return menge * (z.tl || (z.el ? z.el / 3 : 4));
      case 'Stk': return menge * (z.stk || 100);
      case 'Bund': return menge * (z.bund || 25);
      case 'Prise': return menge * (z.prise || 0.3);
      default: throw new Error('Unbekannte Einheit: ' + einheit);
    }
  }

  /*
   * Bewertet ein Rezept unter den aktiven Diät-Filtern.
   * Ergebnis: { ok, zeilen, naehr (pro Portion), getauscht, entfallen }
   */
  function bewerte(rezept, filter) {
    const zeilen = [];
    let ok = true;
    const getauscht = [];
    const entfallen = [];
    for (const [id, menge, einheit, notiz, optional] of rezept.z) {
      const neuId = aufloesen(id, filter);
      const zeile = { id, nutzId: neuId, menge, einheit, notiz: notiz || '', optional: !!optional };
      if (neuId === null) {
        if (optional) { zeile.entfaellt = true; entfallen.push(id); }
        else { ok = false; zeile.blockiert = true; }
      } else if (neuId !== id) {
        zeile.ersetzt = true;
        getauscht.push([id, neuId]);
      }
      zeilen.push(zeile);
    }
    return { ok, zeilen, getauscht, entfallen, naehr: naehrwerte(zeilen, rezept.port) };
  }

  function naehrwerte(zeilen, portionen) {
    const s = [0, 0, 0, 0, 0, 0, 0];
    for (const zl of zeilen) {
      if (zl.entfaellt || zl.blockiert) continue;
      const z = Z[zl.nutzId];
      const g = gramm(z, zl.menge, zl.einheit);
      for (let i = 0; i < 7; i++) s[i] += z.w[i] * g / 100;
    }
    const p = s.map((v) => v / portionen);
    return { kcal: p[0], prot: p[1], fett: p[2], kh: p[3], bst: p[4], zucker: p[5], salz: p[6] };
  }

  // Welche Diäten erfüllt das Rezept (nativ oder mit Austausch)?
  function eignung(rezept) {
    const e = {};
    for (const d of DIAETEN) {
      const b = bewerte(rezept, [d]);
      if (!b.ok) continue;
      e[d] = (b.getauscht.length || b.entfallen.length) ? 'angepasst' : 'ja';
    }
    return e;
  }

  function passt(rezept, filter) {
    const diaet = filter.filter((f) => DIAETEN.includes(f));
    const b = bewerte(rezept, diaet);
    if (!b.ok) return null;
    if (filter.includes('protein') && b.naehr.prot < SCHWELLE_PROTEIN) return null;
    if (filter.includes('schnell') && rezept.zeit > SCHWELLE_SCHNELL) return null;
    return b;
  }

  function kandidaten(filter) {
    return R.filter((r) => passt(r, filter)).sort((a, b) => (a.id < b.id ? -1 : 1));
  }

  // Deterministischer Zufall
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function tagNummer(datum) {
    return Math.round(Date.UTC(datum.getFullYear(), datum.getMonth(), datum.getDate()) / 86400000);
  }

  /*
   * Rezept für einen Tag: Die passenden Rezepte werden je Filterkombination
   * fest gemischt und dann Tag für Tag der Reihe nach durchlaufen.
   * So wiederholt sich nichts, bis alle passenden Rezepte einmal dran waren.
   */
  function rezeptFuerTag(datum, filter, versatz) {
    const liste = kandidaten(filter);
    if (!liste.length) return null;
    const rnd = mulberry32(hash('rezepte|' + filter.slice().sort().join(',')));
    const reihe = liste.slice();
    for (let i = reihe.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [reihe[i], reihe[j]] = [reihe[j], reihe[i]];
    }
    const n = reihe.length;
    const idx = (((tagNummer(datum) + (versatz || 0)) % n) + n) % n;
    return { rezept: reihe[idx], position: idx + 1, anzahl: n };
  }

  // Mengenanzeige
  function bruch(x) {
    const q = Math.round(x * 4) / 4;
    if (q <= 0) return '¼';
    const ganz = Math.floor(q);
    const rest = { 0: '', 0.25: '¼', 0.5: '½', 0.75: '¾' }[q - ganz];
    return (ganz ? String(ganz) : '') + rest;
  }

  function runde(m) {
    if (m >= 200) return Math.round(m / 10) * 10;
    if (m >= 50) return Math.round(m / 5) * 5;
    return Math.max(1, Math.round(m));
  }

  function zeileText(zl, faktor) {
    const z = Z[zl.nutzId || zl.id];
    const m = zl.menge * faktor;
    let text;
    if (zl.einheit === 'g' || zl.einheit === 'ml') {
      let r = runde(m);
      let e = zl.einheit;
      if (r >= 1000) { r = (r / 1000).toLocaleString('de-DE', { maximumFractionDigits: 2 }); e = e === 'g' ? 'kg' : 'l'; }
      text = r + ' ' + e + ' ' + z.n;
    } else if (zl.einheit === 'Stk') {
      const b = bruch(m);
      const einzahl = Math.round(m * 4) / 4 <= 1;
      text = b + ' ' + (einzahl ? z.n : (z.pl || z.n));
    } else {
      text = bruch(m) + ' ' + zl.einheit + ' ' + z.n;
    }
    return text;
  }

  root.Logik = {
    DIAETEN, REFERENZ, SCHWELLE_PROTEIN, SCHWELLE_SCHNELL,
    erlaubt, aufloesen, gramm, bewerte, naehrwerte, eignung, passt, kandidaten,
    rezeptFuerTag, tagNummer, zeileText, bruch,
  };
})(typeof window !== 'undefined' ? window : globalThis);
