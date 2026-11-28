/* Oberfläche: Tagesrezept, Rezeptliste, Detailansicht */
(function () {
  const L = window.Logik, Z = window.ZUTATEN, R = window.REZEPTE;

  const FILTER = [
    { k: 'vegetarisch', l: 'Vegetarisch' },
    { k: 'vegan', l: 'Vegan' },
    { k: 'glutenfrei', l: 'Glutenfrei' },
    { k: 'laktosefrei', l: 'Laktosefrei' },
    { k: 'nussfrei', l: 'Nussfrei' },
    { k: 'protein', l: 'Proteinreich (ab ' + L.SCHWELLE_PROTEIN + ' g)' },
    { k: 'schnell', l: 'Bis ' + L.SCHWELLE_SCHNELL + ' Minuten' },
  ];
  const DIAET_LABEL = { vegetarisch: 'vegetarisch', vegan: 'vegan', glutenfrei: 'glutenfrei', laktosefrei: 'laktosefrei', nussfrei: 'nussfrei' };

  // Speicher (kann im privaten Modus fehlen)
  function lese(k, d) { try { const v = localStorage.getItem('tagesrezept.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function schreibe(k, v) { try { localStorage.setItem('tagesrezept.' + k, JSON.stringify(v)); } catch (e) { /* egal */ } }

  const zustand = {
    filter: lese('filter', []).filter((f) => FILTER.some((x) => x.k === f)),
    favoriten: new Set(lese('favoriten', [])),
    versatz: lese('versatz', {}),
    tag: heute(),
    portionen: {},
    abgehakt: {},
    suche: '',
    nurFavoriten: false,
    wachLock: null,
  };

  function heute() { const d = new Date(); d.setHours(12, 0, 0, 0); return d; }
  function tagSchluessel(d) { return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function istHeute(d) { return tagSchluessel(d) === tagSchluessel(heute()); }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const zahl = (x, st) => x.toLocaleString('de-DE', { minimumFractionDigits: st || 0, maximumFractionDigits: st || 0 });

  const $app = document.getElementById('app');
  const $filter = document.getElementById('filter');
  const $nav = document.querySelectorAll('[data-nav]');

  // ---------- Filterleiste ----------
  function zeichneFilter() {
    $filter.innerHTML = FILTER.map((f) => {
      const an = zustand.filter.includes(f.k);
      return '<button type="button" class="chip' + (an ? ' an' : '') + '" aria-pressed="' + an + '" data-filter="' + f.k + '">' + esc(f.l) + '</button>';
    }).join('') + (zustand.filter.length ? '<button type="button" class="chip leeren" data-filter="__alle">Filter zurücksetzen</button>' : '');
  }
  $filter.addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    const k = b.dataset.filter;
    if (k === '__alle') zustand.filter = [];
    else if (zustand.filter.includes(k)) zustand.filter = zustand.filter.filter((x) => x !== k);
    else zustand.filter.push(k);
    schreibe('filter', zustand.filter);
    zeichneFilter();
    zeichne();
  });

  // ---------- Bausteine ----------
  function eignungChips(r) {
    const e = L.eignung(r);
    return Object.keys(DIAET_LABEL).filter((d) => e[d] && !(d === 'vegetarisch' && e.vegan === 'ja')).map((d) => {
      const angepasst = e[d] === 'angepasst';
      return '<span class="marke' + (angepasst ? ' angepasst' : '') + '" title="' + (angepasst ? 'mit Austausch oder Weglassen einzelner Zutaten' : 'ohne Änderung') + '">' + DIAET_LABEL[d] + (angepasst ? ' möglich' : '') + '</span>';
    }).join('');
  }

  function naehrBlock(b, port) {
    const n = b.naehr, ref = L.REFERENZ;
    const eP = n.prot * 4, eF = n.fett * 9, eK = n.kh * 4, eS = eP + eF + eK || 1;
    const anteil = (x) => Math.round((x / eS) * 100);
    const zeilen = [
      ['Fett', n.fett, 'g', ref.fett, false],
      ['Kohlenhydrate', n.kh, 'g', ref.kh, false],
      ['davon Zucker', n.zucker, 'g', ref.zucker, true],
      ['Ballaststoffe', n.bst, 'g', ref.bst, false],
      ['Eiweiß', n.prot, 'g', ref.prot, false],
      ['Salz', n.salz, 'g', ref.salz, false],
    ];
    return '' +
      '<div class="naehr-kopf">' +
        '<p class="etikett">Nährwerte pro Portion</p>' +
        '<p class="energie"><span class="kcal">' + zahl(n.kcal) + '</span> kcal <span class="kj">' + zahl(n.kcal * 4.184) + ' kJ</span></p>' +
        '<p class="ri">' + zahl((n.kcal / ref.kcal) * 100) + ' % des Tagesbedarfs (2000 kcal)</p>' +
      '</div>' +
      '<div class="makro" role="img" aria-label="Energieanteile: Eiweiß ' + anteil(eP) + ' %, Fett ' + anteil(eF) + ' %, Kohlenhydrate ' + anteil(eK) + ' %">' +
        '<span class="m-p" style="flex-basis:' + anteil(eP) + '%"></span>' +
        '<span class="m-f" style="flex-basis:' + anteil(eF) + '%"></span>' +
        '<span class="m-k" style="flex-basis:' + anteil(eK) + '%"></span>' +
      '</div>' +
      '<ul class="makro-legende">' +
        '<li><i class="m-p"></i>Eiweiß ' + anteil(eP) + ' %</li>' +
        '<li><i class="m-f"></i>Fett ' + anteil(eF) + ' %</li>' +
        '<li><i class="m-k"></i>KH ' + anteil(eK) + ' %</li>' +
      '</ul>' +
      '<table class="naehr-tabelle"><thead><tr><th scope="col"></th><th scope="col">pro Portion</th><th scope="col">% RM*</th></tr></thead><tbody>' +
      zeilen.map(([l, v, e, r, sub]) =>
        '<tr' + (sub ? ' class="sub"' : '') + '><th scope="row">' + l + '</th><td>' + zahl(v, v < 10 ? 1 : 0) + ' ' + e + '</td><td>' +
        '<span class="balken"><span style="width:' + Math.min(100, (v / r) * 100) + '%"></span></span>' + zahl((v / r) * 100) + ' %</td></tr>'
      ).join('') +
      '</tbody></table>' +
      '<p class="fussnote">* Referenzmenge für einen durchschnittlichen Erwachsenen (LMIV, Ballaststoffe nach DGE). Berechnet aus den Zutaten mit Richtwerten aus Nährwertdatenbanken (BLS, USDA). Bratöl und Kochsalz sind vollständig eingerechnet. Rezept für ' + port + ' Portionen.</p>';
  }

  function rezeptAnsicht(r, opt) {
    const diaet = zustand.filter.filter((f) => L.DIAETEN.includes(f));
    const b = L.bewerte(r, diaet);
    const port = zustand.portionen[r.id] || r.port;
    const faktor = port / r.port;
    const fav = zustand.favoriten.has(r.id);
    const haken = zustand.abgehakt[r.id] || {};

    const hinweis = (b.getauscht.length || b.entfallen.length)
      ? '<div class="hinweis"><p class="etikett">An deine Filter angepasst</p><ul>' +
        b.getauscht.map(([a, n]) => '<li>' + esc(Z[a].n) + ' → <strong>' + esc(Z[n].n) + '</strong></li>').join('') +
        b.entfallen.map((a) => '<li>' + esc(Z[a].n) + ' entfällt</li>').join('') +
        '</ul><p>Die Nährwerte sind bereits für die angepasste Variante berechnet.</p></div>'
      : '';

    const zutaten = b.zeilen.map((zl, i) => {
      const txt = L.zeileText(zl, faktor);
      const klasse = zl.entfaellt ? ' entfaellt' : '';
      const extra = (zl.notiz ? '<span class="notiz">' + esc(zl.notiz) + '</span>' : '') +
        (zl.ersetzt ? '<span class="tausch">statt ' + esc(Z[zl.id].n) + '</span>' : '') +
        (zl.entfaellt ? '<span class="tausch">entfällt</span>' : (zl.optional ? '<span class="notiz">nach Belieben</span>' : ''));
      return '<li class="' + klasse + '"><label><input type="checkbox" id="z-' + r.id + '-' + i + '" data-haken="' + i + '"' + (haken[i] ? ' checked' : '') + (zl.entfaellt ? ' disabled' : '') + '><span class="z-text">' + esc(txt) + extra + '</span></label></li>';
    }).join('');

    const schritte = r.s.map((s) => '<li>' + esc(s) + '</li>').join('');

    return '' +
      '<article class="rezept" data-rezept="' + r.id + '">' +
        '<header class="r-kopf">' +
          (opt.kopf || '') +
          '<h1>' + esc(r.t) + '</h1>' +
          '<p class="lead">' + esc(r.u) + '</p>' +
          '<div class="meta">' +
            '<span class="zeit"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>' + r.zeit + ' Minuten</span>' +
            '<span class="portionen" role="group" aria-label="Portionen">' +
              '<button type="button" class="rund" data-port="-1" aria-label="Eine Portion weniger">−</button>' +
              '<span><strong>' + port + '</strong> ' + (port === 1 ? 'Portion' : 'Portionen') + '</span>' +
              '<button type="button" class="rund" data-port="1" aria-label="Eine Portion mehr">+</button>' +
            '</span>' +
          '</div>' +
          '<div class="marken">' + eignungChips(r) + '</div>' +
          '<div class="aktionen">' +
            (opt.weiter ? '<button type="button" class="knopf haupt" data-aktion="weiter">Anderer Vorschlag</button>' : '') +
            '<button type="button" class="knopf' + (fav ? ' gemerkt' : '') + '" data-aktion="merken" aria-pressed="' + fav + '">' + (fav ? '♥ Gemerkt' : '♡ Merken') + '</button>' +
            '<button type="button" class="knopf" data-aktion="kopieren">Einkaufsliste kopieren</button>' +
            (('wakeLock' in navigator || window.AndroidApp) ? '<button type="button" class="knopf" data-aktion="wach" aria-pressed="' + !!zustand.wachLock + '">' + (zustand.wachLock ? 'Bildschirm bleibt an' : 'Bildschirm anlassen') + '</button>' : '') +
          '</div>' +
          '<p class="meldung" role="status" aria-live="polite"></p>' +
        '</header>' +
        '<aside class="naehr" aria-label="Nährwerte">' + naehrBlock(b, port) + '</aside>' +
        '<section class="zutaten"><h2>Zutaten</h2>' + hinweis + '<ul class="zutatenliste">' + zutaten + '</ul></section>' +
        '<section class="schritte"><h2>Zubereitung</h2><ol>' + schritte + '</ol>' +
          (r.tipp ? '<p class="tipp"><strong>Tipp:</strong> ' + esc(r.tipp) + '</p>' : '') +
        '</section>' +
      '</article>';
  }

  // ---------- Ansichten ----------
  const WOCHENTAG = new Intl.DateTimeFormat('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });

  function ansichtHeute() {
    const key = tagSchluessel(zustand.tag);
    const v = zustand.versatz[key] || 0;
    const t = L.rezeptFuerTag(zustand.tag, zustand.filter, v);
    const tagNav =
      '<div class="tagnav">' +
        '<button type="button" class="pfeil" data-tag="-1" aria-label="Vorheriger Tag">‹</button>' +
        '<p class="datum">' + (istHeute(zustand.tag) ? 'Heute, ' : '') + WOCHENTAG.format(zustand.tag) + '</p>' +
        '<button type="button" class="pfeil" data-tag="1" aria-label="Nächster Tag">›</button>' +
        (istHeute(zustand.tag) ? '' : '<button type="button" class="zurueck" data-tag="0">Zu heute</button>') +
      '</div>';
    if (!t) {
      return tagNav + '<div class="leer"><h1>Kein Rezept passt zu allen Filtern</h1><p>Aktiv: ' + zustand.filter.map((f) => FILTER.find((x) => x.k === f).l).join(', ') + '. Nimm einen Filter heraus, dann findet sich wieder etwas.</p></div>';
    }
    const kopf = tagNav + '<p class="eyebrow">Rezept des Tages <span class="zaehler">' + t.position + ' von ' + t.anzahl + ' passenden</span></p>';
    return rezeptAnsicht(t.rezept, { kopf, weiter: t.anzahl > 1 });
  }

  function ansichtAlle() {
    const diaet = zustand.filter.filter((f) => L.DIAETEN.includes(f));
    const q = zustand.suche.trim().toLowerCase();
    let liste = L.kandidaten(zustand.filter);
    if (zustand.nurFavoriten) liste = liste.filter((r) => zustand.favoriten.has(r.id));
    if (q) liste = liste.filter((r) => (r.t + ' ' + r.u + ' ' + r.z.map((z) => Z[z[0]].n).join(' ')).toLowerCase().includes(q));
    liste.sort((a, b) => a.t.localeCompare(b.t, 'de'));
    const karten = liste.map((r) => {
      const n = L.bewerte(r, diaet).naehr;
      return '<li><a class="karte" href="#rezept-' + r.id + '">' +
        '<span class="k-titel">' + (zustand.favoriten.has(r.id) ? '<span class="herz" aria-label="gemerkt">♥</span> ' : '') + esc(r.t) + '</span>' +
        '<span class="k-werte"><span>' + r.zeit + ' Min</span><span>' + zahl(n.kcal) + ' kcal</span><span>' + zahl(n.prot) + ' g Eiweiß</span></span>' +
      '</a></li>';
    }).join('');
    return '' +
      '<section class="alle">' +
        '<div class="alle-kopf"><h1>Alle Rezepte</h1><p class="zaehler">' + liste.length + ' von ' + R.length + ' passen zu deinen Filtern</p></div>' +
        '<div class="suche">' +
          '<label class="sr" for="suchfeld">Rezepte durchsuchen</label>' +
          '<input id="suchfeld" type="search" placeholder="Zutat oder Gericht suchen, z. B. Kürbis" value="' + esc(zustand.suche) + '">' +
          '<label class="schalter"><input id="nur-fav" type="checkbox"' + (zustand.nurFavoriten ? ' checked' : '') + '> Nur gemerkte</label>' +
        '</div>' +
        (liste.length ? '<ul class="karten">' + karten + '</ul>' : '<div class="leer"><p>Nichts gefunden. Probier einen anderen Suchbegriff oder weniger Filter.</p></div>') +
      '</section>';
  }

  function aktuelleAnsicht() {
    const h = location.hash.replace('#', '');
    if (h === 'alle') return { name: 'alle' };
    if (h.startsWith('rezept-')) {
      const r = R.find((x) => x.id === h.slice(7));
      if (r) return { name: 'rezept', r };
    }
    return { name: 'heute' };
  }

  function zeichne() {
    const a = aktuelleAnsicht();
    $nav.forEach((n) => n.setAttribute('aria-current', n.dataset.nav === (a.name === 'rezept' ? 'alle' : a.name) ? 'page' : 'false'));
    if (a.name === 'alle') $app.innerHTML = ansichtAlle();
    else if (a.name === 'rezept') {
      $app.innerHTML = rezeptAnsicht(a.r, { kopf: '<p class="eyebrow"><a href="#alle" class="zurueck-link">‹ Alle Rezepte</a></p>' });
    } else $app.innerHTML = ansichtHeute();
  }

  // ---------- Ereignisse ----------
  $app.addEventListener('click', (e) => {
    const art = e.target.closest('[data-rezept]');
    const rid = art && art.dataset.rezept;
    const t = e.target.closest('[data-tag]');
    if (t) {
      const d = +t.dataset.tag;
      if (d === 0) zustand.tag = heute();
      else { const n = new Date(zustand.tag); n.setDate(n.getDate() + d); zustand.tag = n; }
      zeichne();
      return;
    }
    const p = e.target.closest('[data-port]');
    if (p && rid) {
      const r = R.find((x) => x.id === rid);
      const jetzt = zustand.portionen[rid] || r.port;
      zustand.portionen[rid] = Math.max(1, Math.min(12, jetzt + +p.dataset.port));
      zeichne();
      return;
    }
    const knopf = e.target.closest('[data-aktion]');
    if (!knopf || !rid) return;
    const r = R.find((x) => x.id === rid);
    const aktion = knopf.dataset.aktion;
    if (aktion === 'weiter') {
      const key = tagSchluessel(zustand.tag);
      zustand.versatz[key] = (zustand.versatz[key] || 0) + 1;
      const behalten = {};
      Object.keys(zustand.versatz).slice(-14).forEach((k) => { behalten[k] = zustand.versatz[k]; });
      zustand.versatz = behalten;
      schreibe('versatz', zustand.versatz);
      zeichne();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (aktion === 'merken') {
      if (zustand.favoriten.has(rid)) zustand.favoriten.delete(rid); else zustand.favoriten.add(rid);
      schreibe('favoriten', [...zustand.favoriten]);
      zeichne();
    } else if (aktion === 'kopieren') {
      kopieren(r, art.querySelector('.meldung'));
    } else if (aktion === 'wach') {
      wachHalten(art.querySelector('.meldung'));
    }
  });

  $app.addEventListener('change', (e) => {
    if (e.target.matches('[data-haken]')) {
      const rid = e.target.closest('[data-rezept]').dataset.rezept;
      zustand.abgehakt[rid] = zustand.abgehakt[rid] || {};
      zustand.abgehakt[rid][e.target.dataset.haken] = e.target.checked;
    } else if (e.target.id === 'nur-fav') {
      zustand.nurFavoriten = e.target.checked;
      zeichne();
    }
  });

  $app.addEventListener('input', (e) => {
    if (e.target.id !== 'suchfeld') return;
    zustand.suche = e.target.value;
    const pos = e.target.selectionStart;
    zeichne();
    const f = document.getElementById('suchfeld');
    f.focus();
    try { f.setSelectionRange(pos, pos); } catch (x) { /* egal */ }
  });

  function kopieren(r, $m) {
    const diaet = zustand.filter.filter((f) => L.DIAETEN.includes(f));
    const b = L.bewerte(r, diaet);
    const port = zustand.portionen[r.id] || r.port;
    const text = r.t + ' (' + port + ' Portionen)\n' +
      b.zeilen.filter((z) => !z.entfaellt && z.id !== 'salz').map((z) => '– ' + L.zeileText(z, port / r.port)).join('\n');
    const fertig = () => { $m.textContent = 'Einkaufsliste kopiert.'; };
    const notfalls = () => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.className = 'kopierfeld';
      $m.textContent = 'Automatisches Kopieren geht hier nicht. Der Text ist markiert, kopiere ihn von Hand:';
      $m.appendChild(ta); ta.select();
    };
    try {
      navigator.clipboard.writeText(text).then(fertig, notfalls);
    } catch (e) { notfalls(); }
  }

  async function wachHalten($m) {
    // In der Android-App übernimmt die App selbst das Wachhalten
    if (window.AndroidApp) {
      zustand.wachLock = zustand.wachLock ? null : { app: true };
      window.AndroidApp.bildschirmAn(!!zustand.wachLock);
      zeichne();
      return;
    }
    if (zustand.wachLock) {
      try { await zustand.wachLock.release(); } catch (e) { /* egal */ }
      zustand.wachLock = null;
      zeichne();
      return;
    }
    try {
      zustand.wachLock = await navigator.wakeLock.request('screen');
      zustand.wachLock.addEventListener('release', () => { zustand.wachLock = null; });
      zeichne();
    } catch (e) {
      $m.textContent = 'Der Bildschirm lässt sich hier nicht wach halten.';
    }
  }

  window.addEventListener('hashchange', () => { zeichne(); window.scrollTo(0, 0); });

  zeichneFilter();
  zeichne();

  // Offline-Fähigkeit, wenn die App über einen eigenen Webserver läuft (z. B. GitHub Pages)
  try {
    if (!window.AndroidApp && 'serviceWorker' in navigator && location.protocol === 'https:' && window.top === window.self && document.querySelector('link[rel="manifest"]')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  } catch (e) { /* egal */ }
})();
