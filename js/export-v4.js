// ============================================================
// EXPORT FUNDAMENTLISTE V4.0
// ============================================================
// Schreibt das aktive Projekt im Aufbau der Fundamentliste V4.0: Blätter
// LISTE, ABBRUCH, SPEZIALTYPEN und ACHSEN, Spalten und Kopfzeilen wie in der
// Vorlage. Die Überschriften stehen als Text (deutsch) statt als Formel — die
// Sprachumschaltung und die Dropdowns der Vorlage gibt es in dieser Datei
// nicht. Wer die Formatierung der Vorlage braucht, kopiert die Datenzeilen
// (LISTE ab Zeile 10, ABBRUCH ab Zeile 6, SPEZIALTYPEN ab Zeile 7) dorthin.
//
// Massgebend ist der Import (_importFundamentlisteFromBuffer): Was dieser
// Export schreibt, liest der Import wieder gleich ein. Deshalb die
// Umkehrungen hier genau zu den Umrechnungen in _impV4FtFelder:
//  · x (quer) = kopfB / blockB, y (längs) = kopfL / blockL
//  · Blockhöhe = Tiefe − Kopfhöhe
//  · Pfahllänge gesamt = Pfahllänge der App + 0.30 m Einbindung
//  · Felsanker: Pfahllänge der App = Ankerlänge
//  · Schraubenlänge: App in cm, Liste in m
//  · Mass a und Lichte Weite: App in m, Liste in cm
// Was der Import in die Bemerkung schreibt (Abbruch-Angaben, Zusatzspalten,
// Kennwerte ohne eigenes Feld), wird hier wieder in die Spalten verteilt.

const _EX4_ART = {
  blockfundament: 'Blockfundament', mehrpfahl: 'Mehrpfahlfundament', monopfahl: 'Einzelpfahl',
  fels: 'Verankerung in Fels', mauer: 'Befestigung an Mauer', bauwerk: 'Befestigung an Bauwerk',
  sonstige: 'Sonstige',
};
const _EX4_V4_MARKE = 'Spezialfundament — aus Fundamentliste V4.0';

// Spalten der LISTE (0-basiert) — wie Vorlage V4.0, Zeile 9
const _EX4_COL = {
  km: 0, nr: 1, masttyp: 2, gleis: 3, ueberh: 4, massA: 5, hkgl: 6, lw: 7,
  e: 8, n: 9, z: 10, ausrE: 11, ausrN: 12, bez: 13,
  neig: 14, uscs: 15, me: 16, phi: 17, gamma: 18, c: 19, gw: 20,
  einsatz: 21, ftStd: 22, zeichn: 23, artNr: 24, vfk: 25, vfkZeichn: 26,
  spez: 27, bem: 28, datum: 29, name: 30,
  art: 31, gruppe: 32, var: 33,
  kL: 34, kB: 35, kH: 36, bL: 37, bB: 38, bH: 39, exz: 40,
  n_: 41, typ: 42, bohr: 43, Lp: 44, La: 45, sN: 46, sM: 47, sL: 48,
  quelle: 49, hinweis: 50,
  stdLast: 51, reduktion: 52, effektiv: 53, bemStatik: 54, hammer: 55,
};
const _EX4_BREITE = 56;
// Kennwert-Schlüssel → Spalte der LISTE ('n' heisst dort n_, weil n = N-Achse)
const _EX4_KW_COL = k => _EX4_COL[k === 'n' ? 'n_' : k];

// Zeilen der Bemerkung, die der Import aus Zusatzspalten gebildet hat
const _EX4_ZUSATZ = [
  ['stdLast',   'Standardlasten: '],
  ['reduktion', 'Zulässige Reduktionen: '],
  ['effektiv',  'Effektivlasten gemäss'],     // ohne «: » — der Wert beginnt oft selbst so
  ['bemStatik', 'Bemerkungen Statik: '],
  ['hammer',    'Hammerschlagsrecht nötig: '],
  ['hinweis',   'Hinweis: '],
];

function _ex4Zahl(v) {
  if (v == null || v === '') return null;
  const z = typeof v === 'number' ? v : parseFloat(String(v).replace(',', '.'));
  return isNaN(z) ? null : z;
}
const _ex4Rund = (v, st = 3) => (v == null ? null : Math.round(v * 10 ** st) / 10 ** st);

// «600×600 mm» → [0.6, 0.6] (Typen ohne Einzelfelder)
function _ex4AusAbmessung(s) {
  const m = String(s || '').match(/(\d+(?:[.,]\d+)?)\s*[×x]\s*(\d+(?:[.,]\d+)?)\s*mm/i);
  return m ? [_ex4Zahl(m[1]) / 1000, _ex4Zahl(m[2]) / 1000] : [null, null];
}

// Kennwerte eines Bibliothekstyps — Umkehrung von _impV4FtFelder.
// Rückgabe in den Schlüsseln von _V4_SPALTEN (ohne art/gruppe/var).
function _ex4Kennwerte(t) {
  const kw = { offen: [] };
  const zeilen = String(t.bemerkung || '').split('\n');
  const rest = [];
  const zeile = (prefix) => {
    const z = zeilen.find(x => x.startsWith(prefix));
    return z ? z.slice(prefix.length).trim() : null;
  };
  const bekannt = ['Pfähle / Anker: ', 'Ø Bohrloch: ', 'Kopf exzentrisch versetzt in x (quer): ',
    'Pfahllänge gesamt (inkl. 0.30 m im Beton): ', 'Länge Anker / Verankerung: ',
    'Pro Mast festzulegen: ', 'Quelle: ', 'Hinweis: '];
  zeilen.forEach(z => { if (z.trim() && !bekannt.some(b => z.startsWith(b))) rest.push(z.trim()); });

  const art = t.fundamentArt || 'sonstige';
  let [kL, kB] = [_ex4Zahl(t.kopfB), _ex4Zahl(t.kopfL)];
  if (kL == null) [kL, kB] = _ex4AusAbmessung(t.kopfAbmessung);
  let [bL, bB] = [_ex4Zahl(t.blockB), _ex4Zahl(t.blockL)];
  if (bL == null) [bL, bB] = _ex4AusAbmessung(t.blockAbmessung);
  kw.kL = kL; kw.kB = kB ?? kL;
  kw.bL = bL; kw.bB = bB ?? bL;
  kw.kH = _ex4Zahl(t.kopfHoehe);
  const tiefe = _ex4Zahl(t.tiefe);
  kw.bH = tiefe != null ? _ex4Rund(tiefe - (kw.kH ?? 0)) : null;
  kw.exz = _ex4Zahl(zeile('Kopf exzentrisch versetzt in x (quer): '));
  kw.n = _ex4Zahl(t.anzahlPfaehle);
  kw.typ = zeile('Pfähle / Anker: ');
  kw.bohr = _ex4Zahl(zeile('Ø Bohrloch: '));
  const pfahl = _ex4Zahl(t.pfahlLaenge);
  if (art === 'fels') {
    kw.La = pfahl;
    kw.Lp = _ex4Zahl(zeile('Pfahllänge gesamt (inkl. 0.30 m im Beton): '));
  } else {
    kw.Lp = _ex4Zahl(zeile('Pfahllänge gesamt (inkl. 0.30 m im Beton): ')) ??
            (pfahl != null ? _ex4Rund(pfahl + _V4_PFAHL_EINBINDUNG) : null);
    kw.La = _ex4Zahl(zeile('Länge Anker / Verankerung: '));
  }
  kw.sN = _ex4Zahl(t.schraubenAnzahl);
  kw.sM = t.schraubenDurchmesser || null;
  const sL = _ex4Zahl(t.schraubenLaenge);
  kw.sL = sL != null ? _ex4Rund(sL / 100) : null;
  kw.quelle = zeile('Quelle: ');
  // Eigene Bemerkung des Typs (nicht vom Import) geht in den Hinweis — sonst
  // überschriebe ein erneuter Import sie ersatzlos.
  kw.hinweis = [zeile('Hinweis: '), ...rest].filter(Boolean).join(' · ') || null;
  const offen = zeile('Pro Mast festzulegen: ');
  if (offen) {
    const kurzZuKey = Object.fromEntries(Object.entries(_V4_KURZ).map(([k, v]) => [v, k]));
    kw.offen = offen.split(',').map(s => kurzZuKey[s.trim()]).filter(Boolean);
    kw.offen.forEach(k => { kw[k] = null; });
  }
  kw.art = _EX4_ART[art] || 'Sonstige';
  return kw;
}

// Typ mit Kennwerten (Ausführung) oder nur Gruppe/Code?
function _ex4IstAusfuehrung(t) {
  if (!t || t.typ !== 'spezial') return false;
  if (t.einsatzBedingung === _EX4_V4_MARKE) return true;
  return [t.kopfB, t.blockB, t.tiefe, t.anzahlPfaehle].some(v => _ex4Zahl(v) != null) ||
         !!_ex4AusAbmessung(t.kopfAbmessung)[0];
}

// Bemerkung zerlegen: Abbruch-Angaben und Zusatzspalten des Imports heraus.
function _ex4Bemerkung(text) {
  const aus = { rest: [], zusatz: {}, abbruch: null };
  const ab = {};
  String(text || '').split('\n').forEach(z => {
    let m;
    if ((m = z.match(/^Bestehendes Fundament(?: Nr\. (.+?))?(?: \((.+)\))?$/))) {
      ab.nr = m[1] ?? null; ab.masttyp = m[2] ?? null; ab.da = true; return;
    }
    if (ab.da) {
      if (z.startsWith('Fundamenttyp Bestand: ')) { ab.ft = z.slice(22); return; }
      if (z.startsWith('Fundamentart: '))         { ab.art = z.slice(14); return; }
      if ((m = z.match(/^Abmessungen x \/ y \/ z: (.+) \/ (.+) \/ (.+) m$/))) {
        ab.x = _ex4Zahl(m[1]); ab.y = _ex4Zahl(m[2]); ab.t = _ex4Zahl(m[3]); return;
      }
      if ((m = z.match(/^Rückbau bis (.+) m unter Terrain$/))) { ab.rueckbau = _ex4Zahl(m[1]); return; }
      if (z === 'Rückbau vollständig') { ab.rueckbau = null; return; }
      if (z.startsWith('Bemerkung Abbruch: ')) { ab.bem = z.slice(19); return; }
      if ((m = z.match(/^Neubau Nr\. (.+) nicht in der LISTE gefunden/))) { ab.ersatz = m[1] === '?' ? null : m[1]; ab.mitNeubau = true; return; }
    }
    const zu = _EX4_ZUSATZ.find(([, p]) => z.startsWith(p));
    if (zu) {
      const [k, p] = zu;
      // «Effektivlasten gemäss: …» hat der Import aus einem Wert ohne Überschrift gebildet
      aus.zusatz[k] = k === 'effektiv' ? z.replace(/^Effektivlasten gemäss: /, '') : z.slice(p.length);
      return;
    }
    aus.rest.push(z);
  });
  if (ab.da) aus.abbruch = ab;
  aus.rest = aus.rest.join('\n').trim();
  return aus;
}

const _ex4NeigGrad = lbl => (lbl === '≤14°' ? 7 : lbl === '14–33°' ? 23 : lbl === '>33°' ? 40 : null);
const _ex4Leer = v => (v == null || v === '' ? null : v);
// Zahl nur, wenn der ganze Text eine Zahl ist — «18A» bleibt Text
const _ex4Num = v => (typeof v === 'string' && /^\s*-?\d+(?:[.,]\d+)?\s*$/.test(v)) ? _ex4Zahl(v) : _ex4Leer(v);

function exportFundamentlisteV4() {
  if (typeof XLSX === 'undefined') { ui.toast('Excel-Bibliothek nicht geladen.', 'fehler'); return; }
  const kenndaten = loadKenndaten();
  const allBP     = loadAllBauprojekt();
  const ftList    = loadFtProfile();
  const ftById    = new Map(ftList.map(f => [f.id, f]));
  const ftByName  = new Map(ftList.map(f => [f.name, f]));
  const heute     = new Date();
  const todayISO  = heute.toISOString().split('T')[0];
  const bearb     = kenndaten.bearbeiter || '';
  const projekt   = getActiveProjectName() || store.getItem(TITEL_KEY) || '';
  const fundamente = PAIRS.filter(p => !p._objType || p._objType === 'fundament');

  // ── Positionen sortieren: LISTE (Neubau) und ABBRUCH ──
  const liste = [], abbruch = [], typen = new Map();   // Basisname → Kennwerte
  const typGruppe = new Map();                          // Basisname → Spezialgruppe
  fundamente.forEach(p => {
    const bp = allBP[p.id] || {};
    const bem = _ex4Bemerkung(bp.bemerkung);
    if (bp.massnahme === 'abbruch-nur') { abbruch.push({ p, bp, bem, nur: true }); return; }
    if (bp.massnahme === 'abbruch')     abbruch.push({ p, bp, bem, nur: false });
    liste.push({ p, bp, bem });
  });

  // ── LISTE ──
  const leer = () => new Array(_EX4_BREITE).fill(null);
  const aoa = Array.from({ length: 9 }, leer);
  const setz = (r, c, v) => { aoa[r][c] = v; };
  setz(0, 0, 'Projekt');  setz(0, 1, projekt);
  setz(0, 4, 'Ersteller'); setz(0, 5, bearb);
  setz(1, 0, 'ISP');      setz(1, 1, kenndaten.isp || '');
  setz(1, 4, 'Stand');    setz(1, 5, heute.toLocaleDateString('de-CH'));
  setz(2, 0, 'Phase');
  setz(2, 4, 'Sprache');  setz(2, 5, 'deutsch');
  setz(0, 30, 'Fundamentliste V4.0(2026) — Export aus der App');
  setz(1, 34, 'Achsen: x = quer zum Gleis · y = längs zum Gleis · z = vertikal — Erläuterung im Blatt ACHSEN');
  // Zeile 6: Gruppen
  [[0, 'Informationen zu Position und Höhe / Masttyp'], [14, 'Baugrundeigenschaften'], [22, 'Fundamentdaten'],
   [28, 'Bemerkungen'], [29, 'Nachverfolgung'], [31, 'Einteilung'], [32, 'Spezialfundament – Kennwerte'],
   [51, 'Lasten / Nachweis']].forEach(([c, v]) => setz(5, c, v));
  // Zeile 7: Überschriften
  [[0, 'Mast'], [3, 'Bezugsgleis'], [4, 'Überhöhung'], [5, 'Mass a'], [6, 'hkgl'], [7, 'Lichte Weite'],
   [8, 'Koordinaten Fundamentmitte\n(LV95)'], [11, 'Koordinaten Ausrichtung\n(LV95)'],
   [14, 'Gelände- neigung'], [15, 'USCS- Klassifi- kation'], [16, 'ME-Wert'], [17, 'Reibungs- winkel'],
   [18, 'Raumlast Boden'], [19, 'Kohäsion'], [20, 'GWSP ab OKT'], [21, 'Gültigkeits- bereich Standard- fundamente'],
   [22, 'Fundamenttyp Standard'], [24, 'Fundament- schrauben'], [25, 'Vorfabrizierte Fahrleitungs-Fundamentköpfe'],
   [27, 'Fundamenttyp\nSpezial'], [29, 'Letzte \nÄnderung'],
   [31, 'Fundamentart'], [32, 'Spezialgruppe'], [33, 'Fundamenttyp (Ausführung)'],
   [34, 'Fundamentkopf'], [37, 'Fundamentblock'], [40, 'Kopf exzentrisch versetzt in x (quer)'],
   [41, 'Pfähle / Anker'], [46, 'Fundamentschrauben'], [49, 'Quelle'], [50, 'Hinweis / Prüfpunkt'],
   [51, 'Standardlasten J/N'], [52, 'Zulässige Reduktionen'], [53, 'Effektivlasten gemäss'],
   [54, 'Bemerkungen Statik'], [55, 'Hammerschlagsrecht nötig']].forEach(([c, v]) => setz(6, c, v));
  // Zeile 8: Unterteilung
  [[14, 'βp'], [16, 'ME,ₖ'], [17, "φ'ₖ"], [18, 'γₖ'], [19, "c'ₖ"],
   [34, 'x (quer)'], [35, 'y (längs)'], [36, 'z (Höhe)'], [37, 'x (quer)'], [38, 'y (längs)'], [39, 'z (Höhe)'],
   [41, 'Anzahl'], [42, 'Typ'], [43, 'Ø Bohrloch'], [44, 'Länge Pfahl'], [45, 'Länge Anker'],
   [46, 'Anzahl'], [47, 'Gewinde'], [48, 'Länge']].forEach(([c, v]) => setz(7, c, v));
  // Zeile 9: Einheiten
  [[0, 'Km'], [1, 'Nr.'], [2, 'FL-Masttyp'], [3, 'Gleis Nr.'], [4, '[mm]'], [5, '[cm]'], [6, '[cm]'], [7, '[cm]'],
   [8, 'E-Achse'], [9, 'N-Achse'], [10, 'Z-Achse'], [11, 'E-Achse'], [12, 'N-Achse'], [13, 'Be- zeichnung'],
   [14, '[ ° ]'], [15, 'GSMCO'], [16, '[MN/m2]'], [17, '[ ° ]'], [18, '[kN/m3]'], [19, '[kPa]'], [20, '[m]'],
   [21, 'Einsatz- bedingungen erfüllt?'], [22, 'gemäss FL- / SA-Planung'], [23, 'Zeichnungs-Nr.'],
   [24, 'Artikel-Nr.'], [25, 'Typ VFK'], [26, 'Zeichnungs-Nr.'],
   [27, 'Typenblattbezeichnung / Plan-Nr. gemäss Nachweis'], [29, 'Datum'], [30, 'Name'], [31, 'Auswahl'],
   [34, '[m]'], [35, '[m]'], [36, '[m]'], [37, '[m]'], [38, '[m]'], [39, '[m]'], [40, '[m]'],
   [41, '[Stk.]'], [43, '[mm]'], [44, '[m]'], [45, '[m]'], [46, '[Stk.]'], [48, '[m]']].forEach(([c, v]) => setz(8, c, v));

  const C = _EX4_COL;
  const cm = v => { const z = _ex4Zahl(v); return z == null ? null : Math.round(z * 1000) / 10; };
  let anzStd = 0, anzSpez = 0;
  liste.forEach(({ p, bp, bem }) => {
    const r = leer();
    const ft = ftById.get(bp.ftProfilId) || ftByName.get(bp.fundtyp || '');
    // Ohne Bibliothekseintrag in die Standardspalte: so hat der Import den Typ
    // gelesen (ein Spezialtyp bekommt beim Import immer einen Eintrag).
    const spezial = ft ? ft.typ === 'spezial' : String(bp.fundtyp || '').startsWith('spezial-');
    r[C.km] = _ex4Zahl(p.km_rs);
    r[C.nr] = _ex4Leer(p.mast);           // Text wie in der Vorlage («18A»)
    r[C.masttyp] = _ex4Leer(p.masttyp);
    r[C.gleis] = _ex4Num(p.gleis);
    r[C.ueberh] = _ex4Num(p.ueberhohung);
    r[C.massA] = cm(p.massA);
    r[C.hkgl] = _ex4Num(p.hkgl);
    r[C.lw] = cm(p.lichteWeite);
    if (p.rs && p.rs.e) { r[C.e] = p.rs.e; r[C.n] = p.rs.n; }
    r[C.z] = _ex4Zahl(p.z) ?? (bp.fundkopf_mueM != null ? bp.fundkopf_mueM : null);
    r[C.ausrE] = _ex4Num(p.ausrichtung);
    r[C.neig] = _ex4NeigGrad(bp.neigung);
    r[C.uscs] = _ex4Leer(bp.bkUscs);
    r[C.me] = _ex4Num(bp.bkMe);
    r[C.phi] = _ex4Num(bp.bkPhi);
    r[C.gamma] = _ex4Num(bp.bkGamma);
    r[C.c] = _ex4Num(bp.bkC);
    r[C.gw] = _ex4Num(bp.bkGrundwasser);
    r[C.bem] = bem.rest || null;
    r[C.datum] = todayISO;
    r[C.name] = bearb || null;
    Object.entries(bem.zusatz).forEach(([k, v]) => { r[C[k]] = v; });
    if (spezial && bp.fundtyp) {
      anzSpez++;
      r[C.ftStd] = _ex4Leer(bp.refFamilie);   // gespeicherter Referenztyp, nicht abgeleitet
      r[C.spez] = _ex4Leer(bp.nachweisLink);
      if (_ex4IstAusfuehrung(ft)) {
        const kw = _ex4Kennwerte(ft);
        const basis = ft.name.split(' · ')[0];
        r[C.art] = kw.art;
        r[C.var] = basis;
        r[C.gruppe] = _ex4Leer(bp.spezGruppe);
        if (bp.spezGruppe && !typGruppe.has(basis)) typGruppe.set(basis, bp.spezGruppe);
        Object.keys(_V4_KURZ).forEach(k => { if (kw[k] != null) r[_EX4_KW_COL(k)] = kw[k]; });
        kw.offen.forEach(k => { r[_EX4_KW_COL(k)] = 'je Mast'; });
        if (kw.quelle) r[C.quelle] = kw.quelle;
        // Basistyp für die Typentabelle: der gleichnamige Bibliothekstyp, sonst
        // die erste Variante (der Grundtyp selbst kam in der Liste nicht vor).
        const basisTyp = ftByName.get(basis);
        if (basisTyp && basisTyp.typ === 'spezial') typen.set(basis, _ex4Kennwerte(basisTyp));
        else if (!typen.has(basis)) typen.set(basis, kw);
      } else {
        r[C.gruppe] = bp.fundtyp;
        if (ft && ft.fundamentArt && ft.fundamentArt !== 'sonstige') r[C.art] = _EX4_ART[ft.fundamentArt];
        else if (ft) r[C.art] = 'Sonstige';
      }
    } else {
      anzStd++;
      r[C.ftStd] = _ex4Leer(bp.fundtyp);
      r[C.zeichn] = _ex4Leer(ft?.vfkZeichnungsNr);
    }
    aoa.push(r);
  });
  setz(0, 13, 'Anz. Fundamenttyp Standard'); setz(0, 16, anzStd);
  setz(1, 13, 'Anz. Fundamenttyp Spezial');  setz(1, 16, anzSpez);
  setz(2, 13, 'Anz. Fundamente total');      setz(2, 16, anzStd + anzSpez);

  const wsL = XLSX.utils.aoa_to_sheet(aoa);
  const mg = (r1, c1, r2, c2) => ({ s: { r: r1, c: c1 }, e: { r: r2, c: c2 } });
  wsL['!merges'] = [
    mg(6, 0, 6, 2), mg(6, 8, 6, 10), mg(6, 11, 6, 13),
    mg(6, 34, 6, 36), mg(6, 37, 6, 39), mg(6, 41, 6, 45), mg(6, 46, 6, 48),
    mg(5, 0, 5, 13), mg(5, 14, 5, 21), mg(5, 22, 5, 27), mg(5, 29, 5, 30), mg(5, 32, 5, 50), mg(5, 51, 5, 55),
  ];
  const breiten = { 0: 12, 2: 10, 8: 13, 9: 13, 11: 13, 12: 13, 21: 14, 22: 16, 23: 16, 27: 40, 28: 50,
    31: 22, 32: 20, 33: 40, 42: 30, 49: 30, 50: 45, 51: 12, 52: 30, 53: 30, 54: 30, 55: 14 };
  wsL['!cols'] = Array.from({ length: _EX4_BREITE }, (_, i) => ({ wch: breiten[i] || 9 }));

  // ── ABBRUCH ──
  const abb = [
    ['Abbruch bestehender Fundamente'],
    [projekt],
    ['Bestehende Fundamente, die zurückgebaut werden. Neue Fundamente stehen im Blatt LISTE. ' +
     'Achsen: x = quer zum Gleis · y = längs zum Gleis · z = vertikal — Erläuterung im Blatt ACHSEN'],
    ['Km', 'Nr. Bestand', 'Masttyp Bestand', 'Gleis Nr.', 'Koordinate E', 'Koordinate N', 'Höhe Fundamentkopf',
     'Fundamenttyp Bestand', 'Fundamentart', 'Fundament x (quer)', 'Fundament y (längs)', 'Fundament z (Tiefe)',
     'Massnahme', 'Ersetzt durch Nr. (Neubau)', 'Rückbau bis unter Terrain (leer = vollständig)', 'Bemerkungen',
     'Datum', 'Name'],
    [null, null, null, null, '[LV95]', '[LV95]', '[m ü. M.]', null, 'Auswahl', '[m]', '[m]', '[m]', 'Auswahl',
     null, '[m]'],
  ];
  abbruch.forEach(({ p, bp, bem, nur }) => {
    const a = bem.abbruch || {};
    const mitNeubau = !nur || a.mitNeubau;
    const koord = nur && p.rs && p.rs.e;
    abb.push([
      _ex4Zahl(p.km_rs),
      _ex4Num(a.nr ?? p.mast),
      _ex4Leer(a.masttyp ?? (nur ? p.masttyp : null)),
      _ex4Num(p.gleis),
      koord ? p.rs.e : null, koord ? p.rs.n : null,
      nur ? (_ex4Zahl(p.z) ?? bp.fundkopf_mueM ?? null) : null,
      _ex4Leer(a.ft), _ex4Leer(a.art), a.x ?? null, a.y ?? null, a.t ?? null,
      mitNeubau ? 'Abbruch & Neubau' : 'Abbruch (ersatzlos)',
      mitNeubau ? _ex4Num(nur ? a.ersatz : p.mast) : null,
      a.rueckbau ?? null,
      _ex4Leer([a.bem, nur ? bem.rest : null].filter(Boolean).join('\n')),
      todayISO, bearb || null,
    ]);
  });
  const wsA = XLSX.utils.aoa_to_sheet(abb);
  wsA['!cols'] = [12, 12, 14, 9, 13, 13, 12, 18, 20, 11, 11, 11, 18, 14, 18, 40, 11, 10].map(w => ({ wch: w }));

  // ── SPEZIALTYPEN ──
  const spt = [
    ['Spezialfundamenttypen (Typentabelle)'],
    ['Die Kennwerte in der LISTE werden über «Fundamenttyp (Ausführung)» aus dieser Tabelle gelesen. ' +
     '«je Mast» = pro Position in der LISTE eintragen.'],
    ['Export aus der App: in der LISTE stehen die Kennwerte jeder Position ausgeschrieben.'],
    ['Fundamenttyp (Ausführung)', 'Spezialgruppe', 'Fundamentart', 'Fundamentkopf', null, null,
     'Fundamentblock', null, null, 'Kopf exzentrisch versetzt in x (quer)', 'Pfähle / Anker', null, null, null, null,
     'Fundamentschrauben', null, null, 'Quelle', 'Hinweis / Prüfpunkt'],
    [null, null, null, 'x (quer)', 'y (längs)', 'z (Höhe)', 'x (quer)', 'y (längs)', 'z (Höhe)', null,
     'Anzahl', 'Typ', 'Ø Bohrloch', 'Länge Pfahl', 'Länge Anker', 'Anzahl', 'Gewinde', 'Länge'],
    [null, null, 'Auswahl', '[m]', '[m]', '[m]', '[m]', '[m]', '[m]', '[m]', '[Stk.]', null, '[mm]', '[m]', '[m]',
     '[Stk.]', null, '[m]'],
  ];
  const sptKeys = ['kL', 'kB', 'kH', 'bL', 'bB', 'bH', 'exz', 'n', 'typ', 'bohr', 'Lp', 'La', 'sN', 'sM', 'sL'];
  [...typen.entries()].sort((a, b) => a[0].localeCompare(b[0], 'de')).forEach(([name, kw]) => {
    spt.push([name, typGruppe.get(name) ?? null, kw.art,
      ...sptKeys.map(k => (kw.offen.includes(k) ? 'je Mast' : (kw[k] ?? null))),
      kw.quelle ?? null, kw.hinweis ?? null]);
  });
  const wsS = XLSX.utils.aoa_to_sheet(spt);
  wsS['!merges'] = [mg(3, 3, 3, 5), mg(3, 6, 3, 8), mg(3, 10, 3, 14), mg(3, 15, 3, 17)];
  wsS['!cols'] = [44, 16, 22, 9, 9, 9, 9, 9, 9, 13, 9, 34, 11, 11, 11, 9, 9, 9, 30, 50].map(w => ({ wch: w }));

  // ── ACHSEN ──
  const wsX = XLSX.utils.aoa_to_sheet([
    ['Achsensystem für die Fundamentabmessungen'], [],
    ['Achse', 'Richtung'],
    ['x', 'quer zum Gleis — rechtwinklig zur Gleisachse, waagrecht'],
    ['y', 'längs zum Gleis — parallel zur Gleisachse, waagrecht'],
    ['z', 'vertikal — von Oberkante bis Unterkante des Bauteils (Höhe bzw. Tiefe)'], [],
    ['Regel', 'Erläuterung'],
    ['Bezug', 'Massgebend ist die Gleisachse des Gleises, zu dem der Mast gehört (Spalte Gleis Nr.). In Kurven gilt die Tangente an die Gleisachse auf Höhe des Masts.'],
    ['Einheit', 'Alle Abmessungen in Metern, als reine Zahl mit Dezimalpunkt (z. B. 0.60). Jede Achse hat eine eigene Spalte.'],
    ['Quadratisch', 'Bei quadratischen Fundamenten ist x = y; beide Spalten ausfüllen.'],
    ['Fundamentkopf', 'Oberer Teil des Fundaments mit den Fundamentschrauben (Mastfuss).'],
    ['Fundamentblock', 'Unterer, breiterer Teil des Fundaments (Fundamentkörper).'],
    ['Exzentrizität', 'Versatz der Kopfmitte gegenüber der Blockmitte in x (quer zum Gleis), als Betrag in m.'],
    ['Pfähle / Anker', 'Längen als Gesamtlänge entlang des Pfahls bzw. Ankers, in m.'],
  ]);
  wsX['!cols'] = [{ wch: 18 }, { wch: 110 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsL, 'LISTE');
  XLSX.utils.book_append_sheet(wb, wsA, 'ABBRUCH');
  XLSX.utils.book_append_sheet(wb, wsS, 'SPEZIALTYPEN');
  XLSX.utils.book_append_sheet(wb, wsX, 'ACHSEN');
  const datei = (kenndaten.isp ? kenndaten.isp + '_' : '') + 'Fundamentliste_V4.0_' +
                (projekt || 'Export')
                  // Umlaute umschreiben: mit ihnen speicherte Chrome die Datei als «download»
                  .replace(/[äöüÄÖÜ]/g, c => ({ ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue' })[c])
                  .replace(/[^\w-]+/g, '_').replace(/_+/g, '_').slice(0, 80) + '_' + todayISO + '.xlsx';
  XLSX.writeFile(wb, datei);
  ui.toast(`Fundamentliste V4.0 exportiert: ${liste.length} Positionen, ${abbruch.length} Abbruch, ${typen.size} Spezialtypen.`, 'erfolg');
}
