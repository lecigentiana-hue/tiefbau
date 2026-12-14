// EXCEL EXPORT
// ============================================================
function getExportRows() {
  return PAIRS.map(p => {
    const pd = getPairData(p.id);
    const fd = pd.felddaten || {};
    const s  = pd.sicherheit || {};
    return [
      p.id, p.bezeichnung||'', p.km_rs||'', p.mast||'', p.tag||'',
      p.tiefe||'', p.gleis||'', statusLabel(pd.status),
      fd.rs_tiefe_ist||'', fd.rs_abbruch||'',
      fd.rks_tiefe_ist||'', fd.rks_abbruch||'',
      pd.comment||'', (s.psa||[]).join(', '), s.hinweise||''
    ];
  });
}

function exportPdf() {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  doc.setFontSize(13);
  doc.setTextColor(26, 58, 92);
  doc.text('Fundamentbau – ' + (getActiveProjectName() || 'Export'), 14, 14);
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text(`Erstellt: ${new Date().toLocaleDateString('de-CH')}`, 14, 20);
  doc.autoTable({
    startY: 25,
    head: [['Nr','Bezeichnung','KM RS','Mast','Tag','Tiefe','Gleis','Status','RS Ist','RS Abbruch','RKS Ist','RKS Abbruch','Kommentar','PSA','Hinweise']],
    body: getExportRows(),
    styles: { fontSize: 7, cellPadding: 2 },
    headStyles: { fillColor: [26, 58, 92], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [245, 248, 252] },
    margin: { left: 14, right: 14 },
  });
  doc.save('Fundamentbau_' + (getActiveProjectName() || 'Export').replace(/[^a-zA-Z0-9_]/g,'_') + '.pdf');
}

function exportOneNote() {
  const rows = getExportRows();
  const headers = ['Nr','Bezeichnung','KM RS','Mast','Tag','Tiefe','Gleis','Status','RS Ist','RS Abbruch','RKS Ist','RKS Abbruch','Kommentar','PSA','Hinweise'];
  const trHead = `<tr>${headers.map(h=>`<th style="background:#1a3a5c;color:white;padding:6px 10px;font-size:12px;">${h}</th>`).join('')}</tr>`;
  const trRows = rows.map((r,i)=>`<tr style="background:${i%2===0?'#f5f8fc':'white'}">${r.map(c=>`<td style="padding:5px 10px;font-size:11px;border-bottom:1px solid #e5e7eb;">${c}</td>`).join('')}</tr>`).join('');
  const _pname = getActiveProjectName() || 'Export';
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fundamentbau ${_pname}</title></head><body style="font-family:Arial,sans-serif;padding:24px;">
<h2 style="color:#1a3a5c;">Fundamentbau – ${_pname}</h2>
<p style="color:#6b7280;font-size:12px;">Erstellt: ${new Date().toLocaleDateString('de-CH')}</p>
<table style="border-collapse:collapse;width:100%;">${trHead}${trRows}</table>
<p style="font-size:10px;color:#9ca3af;margin-top:16px;">Erstellt mit Fundamentbau-App · 2026</p>
</body></html>`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Fundamentbau_' + _pname.replace(/[^a-zA-Z0-9_]/g,'_') + '.html';
  a.click();
}

function exportExcel() {
  const rows = PAIRS.map(p => {
    const pd = getPairData(p.id);
    const fd = pd.felddaten || {};
    const s  = pd.sicherheit || {};
    return {
      'Nr':                  p.id,
      'Bezeichnung':         p.bezeichnung || '',
      'KM RS':               p.km_rs,
      'KM RKS':              p.km_rks,
      'Mast':                p.mast,
      'Tiefe Soll (m)':      p.tiefe,
      'Gleis':               p.gleis,
      'Tagarbeit':           p.tag,
      'E LV95 RS':           p.rs?.e ?? '',
      'N LV95 RS':           p.rs?.n ?? '',
      'E LV95 RKS':          p.rks?.e ?? '',
      'N LV95 RKS':          p.rks?.n ?? '',
      'Zugang':              p.zugang,
      'Status':              statusLabel(pd.status),
      'RS Tiefe Ist (m)':    fd.rs_tiefe_ist  || '',
      'RS Abbruchgrund':     fd.rs_abbruch    || '',
      'RS Grundwasser':      fd.rs_gw==='ja' ? `Ja bei ${fd.rs_gw_tiefe||'?'} m` : 'Nein',
      'RS Bemerkung':        fd.rs_bemerkung  || '',
      'RKS Tiefe Ist (m)':   fd.rks_tiefe_ist || '',
      'RKS Abbruchgrund':    fd.rks_abbruch   || '',
      'RKS Kerngewinn':      fd.rks_kerngewinn|| '',
      'RKS Grundwasser':     fd.rks_gw==='ja' ? `Ja bei ${fd.rks_gw_tiefe||'?'} m` : 'Nein',
      'RKS Schichtfolge':    fd.rks_schicht   || '',
      'Kommentar':           pd.comment       || '',
      'SiWä':                (s.siwa          || 'k.A.'),
      'Gleissperrung':       (s.sperrung      || 'k.A.'),
      'Sperrfenster':        s.sperrfenster   || '',
      'Fahrstrom abschalten':(s.strom         || 'k.A.'),
      'Mindestabstand Gleis':s.mindestabstand || '',
      'PSA':                 (s.psa||[]).join(', '),
      'Sicherheitshinweise': s.hinweise       || '',
    };
  });

  const ws = XLSX.utils.json_to_sheet(rows);
  // Column widths
  ws['!cols'] = [
    {wch:4},{wch:9},{wch:9},{wch:8},{wch:10},{wch:6},{wch:9},
    {wch:11},{wch:11},{wch:11},{wch:11},{wch:50},{wch:15},
    {wch:14},{wch:20},{wch:20},{wch:20},{wch:14},{wch:20},{wch:16},{wch:20},{wch:30},{wch:40}
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Fundamentbau');

  // Sheet INSTALLATIONEN anhängen wenn vorhanden
  const instList = getInstallationen();
  if (instList.length) {
    const instRows = instList.map(p => ({
      'Nr':            p.id,
      'Bezeichnung':   p.bezeichnung || '',
      'Typ':           INST_TYP_LABELS[p.installTyp] || p.installTyp || '',
      'Länge (m)':     p.flaecheL ?? '',
      'Breite (m)':    p.flaecheB ?? '',
      'Fläche (m²)':   p.flaeche ?? '',
      'Von':           p.von || '',
      'Bis':           p.bis || '',
      'E LV95':        p.rs?.e ?? '',
      'N LV95':        p.rs?.n ?? '',
      'Bemerkung':     p.bemerkung || '',
    }));
    const wsInst = XLSX.utils.json_to_sheet(instRows);
    wsInst['!cols'] = [{wch:4},{wch:24},{wch:16},{wch:10},{wch:10},{wch:10},{wch:12},{wch:12},{wch:12},{wch:12},{wch:40}];
    XLSX.utils.book_append_sheet(wb, wsInst, 'INSTALLATIONEN');
  }

  XLSX.writeFile(wb, 'Fundamentbau_' + (getActiveProjectName() || 'Export').replace(/[^a-zA-Z0-9_]/g,'_') + '.xlsx');
}

// ── Export als Fundamentliste (SBB-Format) ──────────────────────────────────
function exportFundamentliste() {
  const kenndaten = loadKenndaten();
  const allBP     = loadAllBauprojekt();
  const ftList    = loadFtProfile();
  const titel     = store.getItem(TITEL_KEY) || '';
  const todayDisp = new Date().toLocaleDateString('de-CH');
  const todayISO  = new Date().toISOString().split('T')[0];
  const bearb     = kenndaten.bearbeiter || '';

  const ftByName = new Map(ftList.map(f => [f.name, f]));
  const aoa = [];
  // Zeile 1: Projektname + ISP + Stand
  aoa.push([titel, '', '', 'ISP:', kenndaten.isp || '', '', 'Stand:', todayDisp]);
  // Zeilen 2–6: leer
  for (let i = 0; i < 5; i++) aoa.push(new Array(28).fill(null));
  // Zeile 7: Primäre Spaltenköpfe
  aoa.push([
    'Mast', null, null, 'Bezugsgleis', 'Überhöhung', 'Mass a', 'hkgl', 'Ausrichtung Kopf', 'Lichte Weite',
    'Koordinaten (LV95)', null, null,
    'Gelände-neigung βp', 'Typ USCS', 'ME-Wert', 'Reibungswinkel φ\'k', 'Raumlast Boden γ\'k', 'Kohäsion c\'k',
    'GWSP ab OKT', 'Einsatz-bedingungen', 'Fundamenttyp Standard', null, 'Fundament-schrauben',
    'Fundamenttyp Spezial', null, 'Bemerkungen', 'Letzte Änderung', null
  ]);
  // Zeile 8: Einheiten/Unterköpfe
  aoa.push([
    'Km', 'Nr.', 'Masttyp FL', 'Gleis', '[mm]', '[m]', '[cm]', 'Gleis/Mast', '[m]',
    'E-Achse', 'N-Achse', 'Z-Achse',
    '[°]', 'GSMCO', '[Mpa]', '[°]', '[kN/m³]', '[kPa]',
    '[m]', '—', 'gem. FL-/SA-Planung', 'Zeichnungs-Nr.', 'Artikel-Nr.',
    'Typenblattbez./Plan-Nr.', '—', '—', 'Datum', 'Name'
  ]);
  // Zeilen 9–17: leer
  for (let i = 0; i < 9; i++) aoa.push(new Array(28).fill(null));
  // Ab Zeile 18: Datenpositionen (1 Zeile pro Pair)
  PAIRS.forEach(p => {
    const bp       = allBP[p.id] || {};
    const ft       = ftByName.get(bp.fundtyp || '');
    const neigGrad = bp.neigung === '≤14°' ? 7 : bp.neigung === '14–33°' ? 23 : null;
    aoa.push([
      p.km_rs,                    // A:0  Km
      p.mast        || '',         // B:1  Nr.
      p.masttyp     || '',         // C:2  Masttyp FL
      p.gleis       || '',         // D:3  Gleis
      p.ueberhohung ?? '',         // E:4  Überhöhung [mm]
      p.massA       ?? '',         // F:5  Mass a [m]
      p.hkgl        ?? '',         // G:6  hkgl [cm]
      p.ausrichtung ?? '',         // H:7  Ausrichtung Kopf
      p.lichteWeite ?? '',         // I:8  Lichte Weite [m]
      p.rs?.e       ?? '',         // J:9  E-Achse LV95
      p.rs?.n       ?? '',         // K:10 N-Achse LV95
      p.z           ?? '',         // L:11 Z-Achse
      neigGrad,                    // M:12 Geländeneigung [°]
      bp.bkBodentyp || '',         // N:13 Typ USCS
      bp.bkMe       || '',         // O:14 ME-Wert [Mpa]
      bp.bkPhi      || '',         // P:15 Reibungswinkel [°]
      bp.bkGamma    || '',         // Q:16 Raumlast [kN/m³]
      bp.bkC        || '',         // R:17 Kohäsion [kPa]
      bp.bkGrundwasser || '',      // S:18 GWSP [m]
      '',                          // T:19 Einsatzbedingungen (nicht in App)
      isFtSpezial(bp.fundtyp) ? (getBpRefFamilie(bp) || '') : (bp.fundtyp || ''), // U:20 Fundamenttyp Standard (bei Spezial: Referenz-Familie)
      ft?.vfkZeichnungsNr || '',   // V:21 Zeichnungs-Nr.
      '',                          // W:22 Schrauben Artikel-Nr.
      // X:23 Fundamenttyp Spezial — Nachweis, sonst der Name des Spezialtyps.
      // Ohne den Namen ging ein Spezialfundament ohne Nachweisangabe (so kommt
      // es aus der neueren ELFF-Liste) beim Wiedereinlesen verloren.
      bp.nachweisLink || (isFtSpezial(bp.fundtyp) ? bp.fundtyp : ''),
      '',                          // Y:24
      bp.bemerkung  || '',         // Z:25 Bemerkungen
      todayISO,                    // AA:26 Letzte Änderung Datum
      bearb,                       // AB:27 Letzte Änderung Name
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws['!cols'] = [
    {wch:8},{wch:8},{wch:12},{wch:7},{wch:9},{wch:8},{wch:7},{wch:12},{wch:8},
    {wch:12},{wch:12},{wch:8},{wch:10},{wch:8},{wch:8},{wch:10},{wch:10},{wch:8},
    {wch:8},{wch:10},{wch:16},{wch:12},{wch:12},{wch:22},{wch:8},{wch:22},{wch:12},{wch:10}
  ];
  const wbOut = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wbOut, ws, 'LISTE');
  const ispPfx = kenndaten.isp ? kenndaten.isp + '_' : '';
  XLSX.writeFile(wbOut, ispPfx + 'Fundamentliste_' + todayISO + '.xlsx');
}

// ============================================================
// PAIR CRUD: create / edit / delete / reorder
// ============================================================
// Erfassen und Bearbeiten laufen in ALLEN Phasen über die Vollbildmaske.
// Für Sondagen gab es dafür ein eigenes Modal mit kleiner Karte und einer
// abweichenden Feldanordnung — zwei Masken für dieselbe Aufgabe.
// Der Schichtwähler des alten Modals entfällt hier; die Schichtzuordnung
// läuft über die Schichten-Bibliothek und die Terminplanung.
function openModal(id) {
  openCreateView(id || undefined);
}

// Sondage-Modal entfernt: Erfassen und Bearbeiten laufen in allen Phasen
// ueber die Vollbildmaske (openCreateView).

async function deletePair(id) {
  const p = PAIRS.find(x => x.id === id);
  const name = p.bezeichnung || 'Standort ' + id;
  if (!await ui.confirm(`«${name}» wirklich löschen?`)) return;
  pushUndo();
  PAIRS.splice(PAIRS.findIndex(x => x.id === id), 1);
  delete appData[id];
  saveData(appData);
  savePairs();
  updateProgress();
  renderCards();
}

// ============================================================
// EXCEL IMPORT
// ============================================================
function importExcel(input) {
  const file = input.files[0];
  if (!file) return;
  input.value = '';
  const reader = new FileReader();
  reader.onload = async e => {
    try {
      const wb = XLSX.read(e.target.result, { type: 'array' });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { defval: '' });
      if (!rows.length) { ui.toast('Keine Daten in der Excel-Datei gefunden.', 'fehler'); return; }

      const col = (row, ...names) => {
        for (const n of names) {
          const k = Object.keys(row).find(k => k.trim().toLowerCase() === n.toLowerCase());
          if (k !== undefined && row[k] !== '') return row[k];
        }
        return '';
      };

      const parsed = rows.map((row, i) => {
        const rsE  = parseInt(col(row, 'E LV95 RS',  'RS E', 'rs_e',  'e_rs'));
        const rsN  = parseInt(col(row, 'N LV95 RS',  'RS N', 'rs_n',  'n_rs'));
        const rksE = parseInt(col(row, 'E LV95 RKS', 'RKS E','rks_e', 'e_rks'));
        const rksN = parseInt(col(row, 'N LV95 RKS', 'RKS N','rks_n', 'n_rks'));
        if (!rsE || !rsN || !rksE || !rksN) return null;
        return {
          id:          i + 1,
          bezeichnung: String(col(row, 'Bezeichnung', 'Name', 'bezeichnung') || ''),
          tag:         String(col(row, 'Tagarbeit', 'tag') || 'T1'),
          mast:        String(col(row, 'Mast', 'Mast Nr.', 'mast') || ''),
          km_rs:       parseFloat(col(row, 'KM RS', 'km_rs') || 0),
          km_rks:      parseFloat(col(row, 'KM RKS', 'km_rks') || 0),
          tiefe:       parseFloat(col(row, 'Tiefe Soll (m)', 'Tiefe', 'tiefe') || 5),
          gleis:       String(col(row, 'Gleis', 'gleis') || ''),
          rs:  { e: rsE,  n: rsN  },
          rks: { e: rksE, n: rksN },
          zugang: String(col(row, 'Zugang', 'zugang') || ''),
        };
      }).filter(Boolean);

      if (!parsed.length) {
        ui.toast('Keine gültigen Zeilen importiert.\nPflichtfelder: E LV95 RS, N LV95 RS, E LV95 RKS, N LV95 RKS\n\nHinweis: Nutze den Excel-Export als Vorlage für den Import.', 'erfolg');
        return;
      }

      const mode = await ui.confirm(
        `${parsed.length} Standort(e) importiert.\n\nOK = Bestehendes ersetzen\nAbbrechen = Zu bestehenden hinzufügen`
      );
      pushUndo();
      if (mode) {
        PAIRS.length = 0;
        parsed.forEach(p => PAIRS.push(p));
      } else {
        const maxId = PAIRS.length ? Math.max(...PAIRS.map(p => p.id)) : 0;
        parsed.forEach((p, i) => PAIRS.push({ ...p, id: maxId + i + 1 }));
      }
      savePairs();
      // Schicht-Kurzbezeichnungen aus Import-Daten in Bibliothek eintragen
      autoRegisterSchichtenFromPairs(parsed);
      updateProgress();
      renderCards();
      ui.toast(`Import abgeschlossen: ${parsed.length} Standorte ${mode ? 'ersetzt' : 'hinzugefügt'}.`, 'erfolg');
    } catch(err) {
      ui.toast('Fehler beim Lesen der Excel-Datei: ' + err.message, 'fehler');
    }
  };
  reader.readAsArrayBuffer(file);
}

// ── Hilfs-Konverter für Fundamentliste-Import ───────────────────────────────
function _normFtName(s)     { return typeof s === 'string' ? s.replace(/\s*\/\s*/g, ' / ').trim() : ''; }

// Robustes FT-Matching: exakt → Tiefe als Float (2.0 == 2.00) → Family-Prefix + nächste Tiefe
function _findFtInCache(cache, ftName) {
  if (!ftName) return null;
  // 1. Exakter Match
  let m = cache.find(f => f.name === ftName);
  if (m) return m;
  // 2. Tiefe normalisieren: "DP2a / 2.0" vs "DP2a / 2.00"
  const parseParts = n => { const p = n.split('/'); if (p.length < 2) return null; const d = parseFloat(p[1]); return isNaN(d) ? null : { family: p[0].trim().toLowerCase(), depth: d }; };
  const imp = parseParts(ftName);
  if (imp) {
    m = cache.find(f => { const p = parseParts(f.name); return p && p.family === imp.family && Math.abs(p.depth - imp.depth) < 0.001; });
    if (m) return m;
    // 3. Gleiche Family, nächste verfügbare Tiefe
    const same = cache.filter(f => { const p = parseParts(f.name); return p && p.family === imp.family; });
    if (same.length) return same.reduce((a, b) => { const pa = parseParts(a.name), pb = parseParts(b.name); return Math.abs(pa.depth - imp.depth) <= Math.abs(pb.depth - imp.depth) ? a : b; });
  }
  return null;
}
function _toNeigLabel(deg)  { const d = parseFloat(deg); return isNaN(d) ? '' : d <= 14 ? '≤14°' : d <= 33 ? '14–33°' : '>33°'; }
function _gwNumToEnum(v)    { if (v === null || v === '') return ''; const n = parseFloat(v); return isNaN(n) ? 'unbekannt' : (n > 0 ? 'angetroffen' : 'nicht_angetroffen'); }
function _uscsToBodentyp(s) { return /^[GS]/i.test(String(s||'').trim()) ? 'grob' : 'fein'; }

// Bodenkennwerte kommen in der Fundamentliste auch als Spanne vor («1-50»,
// «10 – 20», «5 bis 12»). Als Zeichenkette gespeichert liefen sie überall auf:
// die Zahlenfelder der Modale nehmen sie nicht an (der Browser verwirft eine
// ungültige Zahl, das Feld blieb leer), und die Grenzwertprüfung rechnete über
// parseFloat ohnehin nur mit dem unteren Wert weiter.
//
// Übernommen wird deshalb der UNTERE Wert — er ist für Steifigkeit und
// Reibungswinkel der massgebende, weil ungünstigere Fall. Die Original­angabe
// geht nicht verloren: _impSpanneNotiz sammelt sie für die Bemerkung.
function _impKennwert(roh) {
  const s = String(roh ?? '').trim();
  if (!s) return { wert: '', spanne: null };
  const m = s.match(/^(-?\d+(?:[.,]\d+)?)\s*(?:-|–|—|bis|\.\.\.|\.\.)\s*(-?\d+(?:[.,]\d+)?)$/i);
  if (!m) return { wert: s.replace(',', '.'), spanne: null };
  const a = parseFloat(m[1].replace(',', '.'));
  const b = parseFloat(m[2].replace(',', '.'));
  return { wert: String(Math.min(a, b)), spanne: s };
}

// Alle eindeutigen Familien-Kürzel aus dem FT-Profil-Cache (DP1a, DP2a, HP1a, …)
function getFtFamilies() {
  const seen = new Set();
  return loadFtProfile()
    .filter(t => t.typ === 'standard' && t.name.includes('/'))
    .map(t => t.name.split('/')[0].trim())
    .filter(f => { if (seen.has(f)) return false; seen.add(f); return true; })
    .sort();
}

// Gibt die gespeicherte oder abgeleitete Referenz-Familie zurück.
// Reihenfolge: Standort-Angabe → Referenztyp des zugewiesenen FT-Eintrags →
// Familie aus dem Namen eines Standardtyps.
//
// Ohne den mittleren Schritt blieb die Spalte «Ref.typ» bei Spezialfundamenten
// leer, sobald die Referenz nur am Bibliothekseintrag hing (so legt sie der
// Import an). Die Namensableitung greift nur noch bei echten Familien —
// «Monopfahl / Ø400» ergab sonst die Familie «Monopfahl».
function getBpRefFamilie(bp) {
  if (!bp) return '';
  if (bp.refFamilie) return bp.refFamilie;
  if (bp.ftProfilId) {
    const ft = loadFtProfile().find(t => t.id === bp.ftProfilId);
    if (ft?.referenzTyp) return ft.referenzTyp;
  }
  const name = bp.fundtyp || '';
  if (!name.includes('/')) return '';
  const fam = name.split('/')[0].trim();
  return getFtFamilies().includes(fam) ? fam : '';
}

// ── Import aus SBB-Fundamentliste (xlsm/xlsx) ───────────────────────────────
function importFundamentliste(input) {
  const file = input.files[0];
  if (!file) return;
  input.value = '';
  flImportDialog(file, { ziel: 'aktiv' });
}

// ── Import-Dialog: neues Projekt oder vorhandenes (ersetzen / ergänzen) ─────
// Einziger Weg in den Fundamentlisten-Import: Knöpfe im Projekt-Modal und
// Ablegen einer Datei per Drag-and-drop führen beide hierher.
const FL_DATEI_RE = /\.(xlsx|xlsm|xls)$/i;

function _flDateiLesen(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload  = e => resolve(e.target.result);
    r.onerror = () => reject(r.error);
    r.readAsArrayBuffer(file);
  });
}

// Projektname aus Zeile 1 der LISTE (wie der Import selbst), sonst Dateiname
function _flVorschlagName(buffer, file) {
  try {
    const wb = XLSX.read(buffer, { type: 'array', sheetRows: 3 });
    const ws = wb.Sheets[wb.SheetNames.includes('LISTE') ? 'LISTE' : wb.SheetNames[0]];
    const r0 = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null })[0] || [];
    const n  = r0.slice(1).find(v => typeof v === 'string' && v.trim());
    if (n) return n.trim();
  } catch (e) { /* Vorschlag ist Komfort — Fehler zeigt erst der Import */ }
  return file.name.replace(FL_DATEI_RE, '').replace(/[_]+/g, ' ').trim() || 'Neues Projekt';
}

// Buffer über den Reload hinweg an den Import weiterreichen (siehe init-phasen.js)
function _flPendingSetzen(buffer, modus, nameBehalten) {
  const u8 = new Uint8Array(buffer);
  let bin = '';
  for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
  sessionStorage.setItem('pendingFlImport', btoa(bin));
  sessionStorage.setItem('pendingFlImportModus', modus);
  if (nameBehalten) sessionStorage.setItem('pendingFlImportNameBehalten', '1');
}

function _flNeuesProjekt(name) {
  const projects = loadProjectsMeta();
  const id = genProjectId();
  projects.push({ id, name, createdAt: new Date().toISOString() });
  saveProjectsMeta(projects);
  store.setItem('sp_pairs__'    + id, JSON.stringify([]));
  store.setItem('sp_data__'     + id, JSON.stringify({}));
  store.setItem('sp_tags__'     + id, JSON.stringify([]));
  store.setItem('sp_tagdates__' + id, JSON.stringify({}));
  store.setItem('sp_titel__'    + id, name);
  return id;
}

// opts.ziel: 'aktiv' | 'neu' — welche Wahl vorausgewählt ist
async function flImportDialog(file, opts) {
  opts = opts || {};
  if (!FL_DATEI_RE.test(file.name)) {
    ui.toast('Nur Fundamentlisten (.xlsx, .xlsm, .xls) können importiert werden.', 'fehler');
    return;
  }
  let buffer;
  try { buffer = await _flDateiLesen(file); }
  catch (e) { ui.toast('Datei konnte nicht gelesen werden:\n' + e.message, 'fehler'); return; }

  const projekte  = loadProjectsMeta();
  const vorschlag = _flVorschlagName(buffer, file);
  const aktivHat  = (typeof PAIRS !== 'undefined' && PAIRS.length) || 0;

  const wahl = await new Promise(resolve => {
    const ov = document.createElement('div');
    ov.className = 'fl-import-ov';
    ov.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.45);z-index:9800;display:flex;'
      + 'align-items:center;justify-content:center;padding:20px;';
    const box = document.createElement('div');
    box.style.cssText = 'background:var(--c-surface);border-radius:var(--r-lg);padding:20px;max-width:460px;width:100%;'
      + 'box-shadow:var(--shadow-modal);font-size:var(--fs-base);color:var(--c-text);';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Fundamentliste importieren');
    const opt = (p) => `<option value="${escHtml(p.id)}"${p.id === _activeId ? ' selected' : ''}>`
      + `${escHtml(p.name || p.id)}${p.id === _activeId ? ' (aktiv)' : ''}</option>`;
    box.innerHTML = `
      <div style="font-weight:700;font-size:15px;margin-bottom:4px;">Fundamentliste importieren</div>
      <div style="font-size:12px;color:var(--c-text-muted,#6b7280);margin-bottom:14px;word-break:break-all;" data-f="datei"></div>
      <label style="display:flex;gap:8px;align-items:flex-start;margin-bottom:10px;cursor:pointer;">
        <input type="radio" name="fl-ziel" value="neu" style="margin-top:3px;">
        <span style="flex:1;"><b>Neues Projekt</b>
          <input type="text" data-f="name" class="field-input" style="display:block;width:100%;margin-top:6px;box-sizing:border-box;" aria-label="Name des neuen Projekts">
        </span>
      </label>
      <label style="display:flex;gap:8px;align-items:flex-start;cursor:pointer;">
        <input type="radio" name="fl-ziel" value="vorhanden" style="margin-top:3px;">
        <span style="flex:1;"><b>In vorhandenes Projekt</b>
          <select data-f="projekt" class="field-input" style="display:block;width:100%;margin-top:6px;box-sizing:border-box;" aria-label="Projekt">${projekte.map(opt).join('')}</select>
          <span style="display:flex;gap:14px;margin-top:8px;font-size:13px;">
            <label style="cursor:pointer;"><input type="radio" name="fl-modus" value="ersetzen" checked> Ersetzen</label>
            <label style="cursor:pointer;"><input type="radio" name="fl-modus" value="ergaenzen"> Ergänzen</label>
          </span>
          <span data-f="info" style="display:block;font-size:11px;color:var(--c-text-muted,#6b7280);margin-top:6px;line-height:1.4;"></span>
        </span>
      </label>
      <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:18px;">
        <button type="button" class="btn btn-secondary" data-f="abbrechen">Abbrechen</button>
        <button type="button" class="btn btn-primary" data-f="ok">Importieren</button>
      </div>`;
    const $ = f => box.querySelector(`[data-f="${f}"]`);
    $('datei').textContent = file.name;
    $('name').value = vorschlag;
    const zielRadios = box.querySelectorAll('input[name="fl-ziel"]');
    const setZiel = z => zielRadios.forEach(r => { r.checked = r.value === z; });
    setZiel(opts.ziel === 'neu' || !projekte.length ? 'neu' : 'vorhanden');
    const info = () => {
      const pid  = $('projekt').value;
      const mod  = box.querySelector('input[name="fl-modus"]:checked').value;
      const anz  = pid === _activeId ? aktivHat : (jsonParse(store.getItem('sp_pairs__' + pid) || '[]') || []).length;
      $('info').textContent = mod === 'ersetzen'
        ? (anz ? `Die ${anz} vorhandenen Positionen werden ersetzt (rückgängig machbar).` : 'Das Projekt ist leer.')
        : `Die Positionen werden an die ${anz} vorhandenen angehängt.`;
      $('ok').className = 'btn ' + (mod === 'ersetzen' && anz && box.querySelector('input[name="fl-ziel"]:checked')?.value === 'vorhanden'
        ? 'btn-danger' : 'btn-primary');
    };
    $('name').addEventListener('focus', () => { setZiel('neu'); info(); });
    $('projekt').addEventListener('focus', () => { setZiel('vorhanden'); info(); });
    box.addEventListener('change', info);
    info();
    const done = w => { ov.remove(); document.removeEventListener('keydown', onKey, true); resolve(w); };
    const ok = () => {
      const ziel = box.querySelector('input[name="fl-ziel"]:checked')?.value;
      if (ziel === 'neu') {
        const name = $('name').value.trim();
        if (!name) { $('name').focus(); ui.toast('Bitte einen Projektnamen eingeben.', 'fehler'); return; }
        done({ ziel, name });
      } else {
        done({ ziel, projekt: $('projekt').value, modus: box.querySelector('input[name="fl-modus"]:checked').value });
      }
    };
    const onKey = e => {
      if (e.key === 'Escape') { e.stopPropagation(); done(null); }
      else if (e.key === 'Enter' && e.target.tagName !== 'SELECT' && e.target.tagName !== 'BUTTON') { e.preventDefault(); ok(); }
    };
    $('abbrechen').onclick = () => done(null);
    $('ok').onclick = ok;
    ov.onclick = e => { if (e.target === ov) done(null); };
    document.addEventListener('keydown', onKey, true);
    ov.append(box);
    document.body.appendChild(ov);
    (opts.ziel === 'neu' ? $('name') : $('ok')).focus();
  });
  if (!wahl) return;

  if (typeof closeProjektModal === 'function') closeProjektModal();
  if (wahl.ziel === 'neu') {
    const id = _flNeuesProjekt(wahl.name);
    store.setItem(ACTIVE_PROJECT_KEY, id);
    _flPendingSetzen(buffer, 'ersetzen', true);   // eingegebener Name gilt
    appReload();
  } else if (wahl.projekt !== _activeId) {
    store.setItem(ACTIVE_PROJECT_KEY, wahl.projekt);
    _flPendingSetzen(buffer, wahl.modus, wahl.modus === 'ergaenzen');
    appReload();
  } else {
    _importFundamentlisteFromBuffer(buffer, { modus: wahl.modus, nameBehalten: wahl.modus === 'ergaenzen' });
  }
}

// ── Drag-and-drop: Fundamentliste irgendwo auf die App ziehen ───────────────
// Capture-Phase, damit Ablageflächen der App (z. B. Sidebar-Sortierung, die
// jedes drop abfängt) eine Datei nicht verschlucken. Reagiert nur auf Dateien,
// interne Zieh-Vorgänge (Gantt, Sortieren) bleiben unberührt.
(() => {
  const istDatei = e => Array.from(e.dataTransfer?.types || []).includes('Files');
  let tiefe = 0, hinweis = null;
  const zeigen = an => {
    if (an && !hinweis) {
      hinweis = document.createElement('div');
      hinweis.className = 'fl-drop-hinweis';
      hinweis.innerHTML = '<div><b>Fundamentliste hier ablegen</b><br><span>.xlsx · .xlsm · .xls</span></div>';
      document.body.appendChild(hinweis);
    } else if (!an && hinweis) { hinweis.remove(); hinweis = null; }
  };
  window.addEventListener('dragenter', e => { if (!istDatei(e)) return; tiefe++; zeigen(true); }, true);
  window.addEventListener('dragleave', e => { if (!istDatei(e)) return; if (--tiefe <= 0) { tiefe = 0; zeigen(false); } }, true);
  window.addEventListener('dragover', e => {
    if (!istDatei(e)) return;
    e.preventDefault(); e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  }, true);
  window.addEventListener('drop', e => {
    if (!istDatei(e)) return;
    e.preventDefault(); e.stopPropagation();
    tiefe = 0; zeigen(false);
    const dateien = Array.from(e.dataTransfer.files || []);
    if (!dateien.length) return;
    if (document.querySelector('.fl-import-ov')) return;   // Dialog läuft schon
    const liste = dateien.find(f => FL_DATEI_RE.test(f.name));
    if (!liste) { ui.toast('Nur Fundamentlisten (.xlsx, .xlsm, .xls) können hier abgelegt werden.', 'fehler'); return; }
    if (dateien.length > 1) ui.toast('Mehrere Dateien abgelegt — importiert wird nur «' + liste.name + '».');
    flImportDialog(liste, { ziel: 'aktiv' });
  }, true);
})();

// Kern-Logik Import — trennt FileReader-Schicht von Verarbeitungsschicht
// damit der Buffer auch aus sessionStorage (Neues-Projekt-Flow) kommen kann
// Spalten-Mapping der SBB-Fundamentliste ermitteln.
// Robust gegen manuell eingefuegte Spalten: es werden nur echte Header-Zeilen
// gescannt (erkannt an eindeutigen Zellwerten), nicht Titel- oder Datenzellen.
// Eingabe: rows (Sheet als Array-of-Arrays). Rueckgabe: Spaltenindizes je Feld.
// Bemerkung einer Position: Bemerkungsspalte plus die Zusatzspalten der
// neueren ELFF-Fassung (Standardlasten, Reduktionen, Effektivlasten, …), je als
// eigene Zeile «Überschrift: Wert». Ohne Zusatzspalten genau wie bisher.
function _impBemerkung(r, COL) {
  const basis = r[COL.bemerkung] != null ? String(r[COL.bemerkung]) : '';
  if (!COL.zusatz || !COL.zusatz.length) return basis;
  const zeilen = [];
  COL.zusatz.forEach(z => {
    const teile = [r[z.idx], z.folge !== null ? r[z.folge] : null]
      .map(v => v != null ? String(v).replace(/\s+/g, ' ').trim() : '')
      .filter(v => v && !/^[-–—]+$/.test(v));
    if (!teile.length) return;
    const text = teile.join(' — ');
    // Wiederholt der Wert die Überschrift schon («Effektivlasten gemäss Gruppe …»), nicht doppeln
    zeilen.push(text.toLowerCase().startsWith(z.label.toLowerCase()) ? text : z.label + ': ' + text);
  });
  return [basis.trim(), ...zeilen].filter(Boolean).join('\n');
}

// ── Fundamentliste V4.0 (2026) ───────────────────────────────────────────────
// Die Vorlage V4.0 schaltet ihre Überschriften per Formel um (Zelle F3:
// deutsch / francais / italiano). Gelesen werden die gespeicherten Werte, also
// die Überschriften in der zuletzt gewählten Sprache. Das Blatt «Übersetzung»
// führt jede Überschrift in allen drei Sprachen — damit wird jede Kopfzelle vor
// der Zuordnung auf ihre deutsche Fassung zurückgeführt. Ohne das Blatt (ältere
// Listen) bleibt jeder Text unverändert.
function _impUebersetzer(wb) {
  const ws = wb.Sheets['Übersetzung'];
  if (!ws) return s => s;
  const nh = s => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
  const map = new Map();
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  // Deutsch zuerst: ein deutscher Begriff bleibt immer er selbst, auch wenn
  // dasselbe Wort in einer anderen Sprache etwas anderes bedeutet.
  rows.slice(1).forEach(r => { if (r && typeof r[0] === 'string' && r[0].trim()) map.set(nh(r[0]), r[0]); });
  rows.slice(1).forEach(r => {
    if (!r || typeof r[0] !== 'string' || !r[0].trim()) return;
    [r[1], r[2]].forEach(v => { if (typeof v === 'string' && v.trim() && !map.has(nh(v))) map.set(nh(v), r[0]); });
  });
  return s => (typeof s === 'string' && map.has(nh(s))) ? map.get(nh(s)) : s;
}

// Kopfzeilen mit verbundenen Zellen: SheetJS liefert den Text nur in der
// ersten Zelle einer Verbindung. Waagrecht verbundene Gruppenköpfe
// («Fundamentkopf» über x / y / z) werden hier auf alle ihre Spalten verteilt.
function _impZeileMitVerbund(ws, rows, zeile) {
  const r = [...(rows[zeile] || [])];
  (ws['!merges'] || []).forEach(m => {
    if (m.s.r !== zeile || m.e.r !== zeile || m.e.c <= m.s.c) return;
    for (let c = m.s.c + 1; c <= m.e.c; c++) r[c] = r[m.s.c];
  });
  return r;
}

// Spalten der Kennwerte: Pfad aus Gruppenzeile und Unterzeile (deutsch,
// klein geschrieben). Ein leerer zweiter Teil heisst: Spalte ohne Unterteilung.
const _V4_SPALTEN = {
  art:    ['fundamentart', ''],
  gruppe: ['spezialgruppe', ''],
  var:    ['fundamenttyp (ausführung)', ''],
  kL: ['fundamentkopf', 'x (quer)'],  kB: ['fundamentkopf', 'y (längs)'],  kH: ['fundamentkopf', 'z (höhe)'],
  bL: ['fundamentblock', 'x (quer)'], bB: ['fundamentblock', 'y (längs)'], bH: ['fundamentblock', 'z (höhe)'],
  exz:  ['kopf exzentrisch versetzt in x (quer)', ''],
  n:    ['pfähle / anker', 'anzahl'],
  typ:  ['pfähle / anker', 'typ'],
  bohr: ['pfähle / anker', 'ø bohrloch'],
  Lp:   ['pfähle / anker', 'länge pfahl'],
  La:   ['pfähle / anker', 'länge anker'],
  sN:   ['fundamentschrauben', 'anzahl'],
  sM:   ['fundamentschrauben', 'gewinde'],
  sL:   ['fundamentschrauben', 'länge'],
  quelle:  ['quelle', ''],
  hinweis: ['hinweis / prüfpunkt', ''],
};
const _V4_ZAHL = ['kL', 'kB', 'kH', 'bL', 'bB', 'bH', 'exz', 'n', 'bohr', 'Lp', 'La', 'sN', 'sL'];
// Was pro Mast einzutragen ist, steht in der Liste als «je Mast»
const _V4_OFFEN = /^je\s*mast$/i;
// Fundamentart der Liste → Schlüssel der App (Auswahl im Typen-Dialog)
const _V4_ART = {
  'blockfundament': 'blockfundament', 'mehrpfahlfundament': 'mehrpfahl',
  'monopfahlfundament': 'monopfahl', 'einzelpfahl': 'monopfahl', 'einzelpfahlfundament': 'monopfahl',
  'verankerung in fels': 'fels', 'befestigung an mauer': 'mauer', 'befestigung an bauwerk': 'bauwerk',
  'direktgründung': 'blockfundament', 'sonstige': 'sonstige',
};
const _V4_KURZ = { kL: 'Kopf x', kB: 'Kopf y', kH: 'Kopf z', bL: 'Block x', bB: 'Block y', bH: 'Block z',
  exz: 'e', n: 'Anzahl', typ: 'Typ', bohr: 'Ø', Lp: 'Pfahl L', La: 'Anker L', sN: 'Schrauben', sM: 'Gewinde', sL: 'Schrauben L' };

// Kennwerte-Spalten in einem Blatt finden. zeileA = Gruppen-/Einzelüberschrift,
// zeileA + 1 = Unterüberschrift. Rückgabe: Schlüssel → Spaltenindex.
function _impV4Spalten(ws, rows, zeileA, t) {
  const nh = s => typeof s === 'string' ? t(s).toLowerCase().replace(/\s+/g, ' ').trim() : '';
  const a = _impZeileMitVerbund(ws, rows, zeileA).map(nh);
  const b = (rows[zeileA + 1] || []).map(nh);
  const K = {};
  Object.entries(_V4_SPALTEN).forEach(([k, [ga, gb]]) => {
    for (let c = 0; c < a.length; c++) {
      if (a[c] === ga && (b[c] || '') === gb) { K[k] = c; break; }
    }
  });
  return K;
}

// Kennwerte einer Zeile. Zahlen als Zahl, «je Mast» als offen, sonst null.
function _impV4Kennwerte(r, K) {
  const kw = { offen: [] };
  Object.keys(_V4_SPALTEN).forEach(k => {
    if (K[k] === undefined) return;
    const roh = r[K[k]];
    if (roh == null || roh === '') { kw[k] = null; return; }
    if (typeof roh === 'string' && _V4_OFFEN.test(roh.trim())) { kw[k] = null; kw.offen.push(k); return; }
    if (_V4_ZAHL.includes(k)) {
      const z = typeof roh === 'number' ? roh : parseFloat(String(roh).replace(',', '.'));
      kw[k] = isNaN(z) ? null : z;
    } else {
      kw[k] = String(roh).trim() || null;
    }
  });
  return kw;
}

// Typentabelle (Blatt SPEZIALTYPEN): Name → Kennwerte. Kopf in Zeile 4/5,
// Daten ab der ersten Zeile mit einem Typnamen unter der Einheitenzeile.
function _impV4Typen(wb, t) {
  const ws = wb.Sheets['SPEZIALTYPEN'];
  const typen = new Map();
  if (!ws) return typen;
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  const zeileA = rows.findIndex(r => r && r.some(c => typeof c === 'string' && t(c).toLowerCase().trim() === 'fundamenttyp (ausführung)'));
  if (zeileA < 0) return typen;
  const K = _impV4Spalten(ws, rows, zeileA, t);
  if (K.var === undefined) return typen;
  rows.slice(zeileA + 3).forEach(r => {
    const name = r && r[K.var] != null ? String(r[K.var]).trim() : '';
    if (name) typen.set(name, _impV4Kennwerte(r, K));
  });
  return typen;
}

// Bibliotheksfelder der App aus den Kennwerten. Umrechnungen:
//  · x (quer) → B, y (längs) → L
//  · Tiefe = Kopfhöhe + Blockhöhe (die App rechnet die Blockhöhe als Tiefe − Kopfhöhe)
//  · Pfahllänge: Liste = Gesamtlänge inkl. 0.30 m im Beton, App = ab UK Block
//  · Felsanker: Ankerlänge als Pfahl-/Ankerlänge (so rechnet die Mengenermittlung)
//  · Schraubenlänge: Liste in m, App in cm
const _V4_PFAHL_EINBINDUNG = 0.30;
function _impV4FtFelder(kw) {
  const art = _V4_ART[String(kw.art || '').toLowerCase().trim()] || 'sonstige';
  const z = v => (v == null ? '' : String(Math.round(v * 1000) / 1000));
  const mm = (b, l) => (b ? `${Math.round(b * 1000)}×${Math.round((l || b) * 1000)} mm` : '');
  // Ohne Kopf (z. B. Ersatzblock) ist die Tiefe die Blockhöhe allein
  const tiefe = kw.bH != null ? (kw.kH ?? 0) + kw.bH : null;
  const pfahl = art === 'fels' ? kw.La
              : (kw.Lp != null ? kw.Lp - _V4_PFAHL_EINBINDUNG : null);
  const zeilen = [
    kw.typ  ? 'Pfähle / Anker: ' + kw.typ : '',
    kw.bohr != null ? 'Ø Bohrloch: ' + kw.bohr + ' mm' : '',
    kw.exz  != null ? 'Kopf exzentrisch versetzt in x (quer): ' + kw.exz.toFixed(2) + ' m' : '',
    kw.Lp   != null ? 'Pfahllänge gesamt (inkl. 0.30 m im Beton): ' + kw.Lp.toFixed(2) + ' m' : '',
    (kw.La != null && art !== 'fels') ? 'Länge Anker / Verankerung: ' + kw.La + ' m' : '',
    kw.offen && kw.offen.length ? 'Pro Mast festzulegen: ' + kw.offen.map(k => _V4_KURZ[k] || k).join(', ') : '',
    kw.quelle  ? 'Quelle: ' + kw.quelle : '',
    kw.hinweis ? 'Hinweis: ' + kw.hinweis : '',
  ].filter(Boolean);
  return {
    fundamentArt:  art,
    kopfB: kw.kL ?? '', kopfL: kw.kB ?? '', kopfHoehe: z(kw.kH),
    kopfAbmessung: mm(kw.kL, kw.kB),
    blockB: kw.bL ?? '', blockL: kw.bB ?? '',
    blockAbmessung: mm(kw.bL, kw.bB),
    tiefe:         z(tiefe),
    anzahlPfaehle: kw.n != null ? String(kw.n) : '',
    pfahlLaenge:   z(pfahl),
    schraubenAnzahl:      kw.sN != null ? String(kw.sN) : '',
    schraubenDurchmesser: kw.sM || '',
    schraubenLaenge:      kw.sL != null ? String(Math.round(kw.sL * 100)) : '',
    einsatzBedingung: 'Spezialfundament — aus Fundamentliste V4.0',
    nachweisRequired: true,
    bemerkung: zeilen.join('\n'),
  };
}

// Weicht eine Zeile vom Typ der Tabelle ab (oder füllt ein «je Mast»), wird sie
// ein eigener Bibliothekstyp: Name = Typ + die abweichenden Werte. So rechnen
// Mengen und Bauprogramm mit den Massen, die an diesem Mast gelten.
function _impV4Variante(name, kw, typ) {
  if (!typ) return name;
  const f = (k, v) => (typeof v === 'number' ? (['n', 'sN', 'bohr'].includes(k) ? String(v) : v.toFixed(2)) : v);
  const diff = [];
  Object.keys(_V4_KURZ).forEach(k => {
    const a = kw[k], b = typ[k];
    if (a == null) return;
    if (a !== b) diff.push(_V4_KURZ[k] + ' ' + f(k, a));
  });
  return diff.length ? name + ' · ' + diff.join(' · ') : name;
}

// Blatt ABBRUCH (V4.0): bestehende Fundamente, die zurückgebaut werden.
// Rückgabe: eine Liste von Zeilen mit sprechenden Schlüsseln.
const _V4_ABBRUCH = {
  km: 'km', nr: 'nr. bestand', masttyp: 'masttyp bestand', gleis: 'gleis nr.',
  e: 'koordinate e', n: 'koordinate n', z: 'höhe fundamentkopf',
  ft: 'fundamenttyp bestand', art: 'fundamentart',
  x: 'fundament x (quer)', y: 'fundament y (längs)', t: 'fundament z (tiefe)',
  massnahme: 'massnahme', ersatz: 'ersetzt durch nr. (neubau)',
  rueckbau: 'rückbau bis unter terrain (leer = vollständig)', bem: 'bemerkungen',
};
function _impV4Abbruch(wb, t) {
  const ws = wb.Sheets['ABBRUCH'];
  if (!ws) return [];
  const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });
  const nh = s => typeof s === 'string' ? t(s).toLowerCase().replace(/\s+/g, ' ').trim() : '';
  const kopf = rows.findIndex(r => r && r.some(c => nh(c) === 'nr. bestand'));
  if (kopf < 0) return [];
  const idx = {};
  rows[kopf].forEach((c, i) => { const k = Object.keys(_V4_ABBRUCH).find(x => _V4_ABBRUCH[x] === nh(c)); if (k && idx[k] === undefined) idx[k] = i; });
  const aus = [];
  rows.slice(kopf + 2).forEach(r => {
    if (!r) return;
    const z = {};
    Object.entries(idx).forEach(([k, i]) => { const v = r[i]; z[k] = (v == null || v === '') ? null : (typeof v === 'string' ? v.trim() : v); });
    if (z.nr == null && z.km == null) return;
    aus.push(z);
  });
  return aus;
}

function _impSpaltenMapping(rows) {
  // Nur echte Header-Zeilen werden gescannt — kein falsches Matching auf Titel-
  // oder Datenzellen. Header-Zeilen werden anhand eindeutiger Zellwerte gefunden.
  const _nh = s => typeof s === 'string' ? s.toLowerCase().replace(/\s+/g, ' ').trim() : '';
  // Primäre Header-Zeile: enthält BEIDE Bezeichnungen in derselben Zeile —
  // "Fundamenttyp Standard" (evtl. mit Zusatz) UND "Spezial Fundament" (Spalte U).
  // Nur die eigentliche Header-Zeile 7 erfüllt beide Bedingungen gleichzeitig.
  //
  // Neuere ELFF-Fassungen (2025/26) schreiben statt «Spezial Fundament» die
  // Überschrift «Fundamenttyp Spezial» (Spalte AB); in Spalte U steht dort der
  // VFK. Ohne diese Variante fand der Import keine Kopfzeile, fiel auf feste
  // Spaltennummern zurück und las den VFK («Nein / Non / No») als Spezialtyp.
  const _hdrA = rows.find(r => r &&
    r.some(c => _nh(c).includes('fundamenttyp standard')) &&
    r.some(c => _nh(c).includes('spezial fundament') || _nh(c).includes('fundamenttyp spezial')));
  // Sub-Header-Zeile: enthält gleichzeitig 'Km' und 'E-Achse'
  const _hdrB = rows.find(r => r && r.some(c => _nh(c) === 'km') && r.some(c => _nh(c) === 'e-achse'));
  // Spalten-Karte aufbauen: normierter Zelltext → Spalten-Index
  // Primäre Header-Zeile zuerst (gewinnt bei gleichem Schlüssel)
  const _colMap = {};
  [_hdrA, _hdrB].forEach(hr => {
    if (!hr) return;
    hr.forEach((v, i) => { const k = _nh(v); if (k && !(_colMap[k] !== undefined)) _colMap[k] = i; });
  });
  // Gruppenzeile (Zeile 6, erkannt an «Baugrundeigenschaften»): In der neueren
  // ELFF-Fassung stehen «Bemerkungen SBB» und «Spezialgruppe» nur dort. Eigene
  // Karte, damit sie die Zuordnung aus Zeile 7/8 nie überschreibt.
  const _hdrG = rows.find(r => r && r.some(c => _nh(c) === 'baugrundeigenschaften'));
  const _grpMap = {};
  if (_hdrG) _hdrG.forEach((v, i) => { const k = _nh(v); if (k && _grpMap[k] === undefined) _grpMap[k] = i; });
  const _grp = (...keys) => { for (const k of keys) if (_grpMap[_nh(k)] !== undefined) return _grpMap[_nh(k)]; return null; };
  // Exakte Suche mit Fallback auf fixen Index
  const _ci = (key, fallback) => _colMap[_nh(key)] ?? fallback;
  // Partielle Suche: gibt ersten Eintrag zurück dessen Key den Suchstring enthält
  const _ciPart = (partial, fallback) => {
    const p = _nh(partial);
    for (const [k, v] of Object.entries(_colMap)) { if (k.includes(p)) return v; }
    return fallback;
  };
  // Versucht mehrere alternative Bezeichnungen; liefert ersten Treffer oder Fallback
  const _ciAny = (partials, fallback) => {
    for (const s of partials) { const r = _ciPart(s, null); if (r !== null) return r; }
    return fallback;
  };

  // Vorberechnete Spalten-Indizes (exakt oder partiell, jeweils mit festem Fallback)
  const COL = {
    km:          _ci('km',                        0),
    mast:        _ci('nr.',                        1),
    masttyp:     _ci('masttyp fl',                 2),
    gleis:       _ci('gleis',                      3),
    ueberhohung: _ciPart('überhöhung',             4),
    massA:       _ci('mass a',                     5),
    hkgl:        _ci('hkgl',                       6),
    ausrichtung: _ciPart('ausrichtung',             7),
    lichteWeite: _ciPart('lichte weite',            8),
    eAchse:      _ci('e-achse',                    9),
    nAchse:      _ci('n-achse',                   10),
    zAchse:      _ci('z-achse',                   11),
    neigung:     _ciPart('neigung',               12),
    // V4.0 schreibt «USCS- Klassifi- kation» und «Reibungs- winkel» — ohne
    // diese Varianten fiel die Zuordnung auf feste Spalten, die dort verschoben
    // sind (USCS las die Ausrichtungs-Bezeichnung, φ las USCS).
    uscs:        _ci('typ uscs', null) ?? _ciPart('uscs-', 13),
    bkMe:        _ci('me-wert',                   14),
    bkPhi:       _ciPart('reibungswinkel', null) ?? _ciPart('reibungs- winkel', 15),
    bkGamma:     _ciPart('raumlast',               16),
    bkC:         _ciPart('kohäsion',               17),
    gwsp:        _ciPart('gwsp',                   18),
    ftStd:       _ciAny(['fundamenttyp standard', 'standardtyp', 'ft standard'], 21),
    // Spezialfundament-Spalte: verschiedene mögliche Bezeichnungen im SBB-Excel
    // In der aktuellen SBB-Vorlage: "Spezial Fundament Typ" (Spalte U, eine vor dem Standard)
    // Fallback: eine Stelle links vom Standard (ftStd - 1)
    get ftSpez() { return _ciAny(
      ['spezial fundament', 'fundamenttyp spezial', 'spezialfundament', 'spezialtyp', 'spezial-typ', 'ft spezial', 'spez.'],
      (COL.ftStd ?? 21) - 1
    ); },
    bemerkung:   _ci('bemerkungen', null) ?? _grp('bemerkungen sbb', 'bemerkungen') ?? 25,
    // Nur in der neueren ELFF-Fassung — fehlen sie, bleiben sie null und der
    // Import verhält sich wie bisher.
    // V4.0 führt die Spalte in Zeile 7 statt in der Gruppenzeile.
    spezGruppe:  _grp('spezialgruppe') ?? _ci('spezialgruppe', null),
    // Zusatzspalten der Bearbeitung (Zeile 8). Sie werden als lesbarer Zusatz
    // an die Bemerkung gehängt; label = Überschrift aus der Liste.
    zusatz: [
      ['standardlasten',       'Standardlasten'],
      ['zulässige reduktion',  'Zulässige Reduktionen'],
      ['effektivlasten',       'Effektivlasten gemäss'],
      ['bemerkungen f.',       null],   // «Bemerkungen F. Preisig AG» — Überschrift übernehmen
      ['bemerkungen statik',   'Bemerkungen Statik'],       // V4.0
      ['hammerschlagsrecht',   'Hammerschlagsrecht nötig'],
      ['hinweis / prüfpunkt',  'Hinweis'],                  // V4.0
    ].map(([teil, label]) => {
      const i = _ciPart(teil, null);
      if (i === null) return null;
      const kopf = _hdrB ? String(_hdrB[i] ?? '').replace(/\s+/g, ' ').trim() : '';
      // Eine Folgespalte ohne eigene Überschrift gehört zur selben (verbundenen)
      // Zelle — so steht bei «Effektivlasten gemäss» der Text oft eine Spalte weiter.
      const folge = _hdrB && (_hdrB[i + 1] == null || _hdrB[i + 1] === '') &&
                    !(_hdrA && _hdrA[i + 1]) ? i + 1 : null;
      return { idx: i, folge, label: label || kopf };
    }).filter(Boolean),
  };

  return COL;
}

// opts.modus: 'ersetzen' | 'ergaenzen' — ohne Angabe wird nachgefragt
// opts.nameBehalten: Projektname nicht aus der Liste übernehmen (neues Projekt
//   mit eingegebenem Namen, Ergänzen eines bestehenden Projekts)
async function _importFundamentlisteFromBuffer(buffer, opts) {
  try {
    const wb = XLSX.read(buffer, { type: 'array' });
      // Primär "LISTE"-Sheet, Fallback auf erstes Sheet
      const wsName = wb.SheetNames.includes('LISTE') ? 'LISTE' : wb.SheetNames[0];
      const ws   = wb.Sheets[wsName];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null });

      // ── Projektmetadaten aus Zeilen 1–2 (Index 0–1) ──────────────
      const row0 = rows[0] || [];
      // Projektname: erster nicht-leerer String nach Spalte A (Index 0)
      const projName = row0.slice(1).find(v => typeof v === 'string' && v.trim()) || null;
      // ISP und Stand: Zelle rechts neben Label-String
      const findAfterLabel = (rowArr, label) => {
        if (!rowArr) return null;
        for (let i = 0; i < rowArr.length - 1; i++) {
          if (typeof rowArr[i] === 'string' && rowArr[i].toLowerCase().includes(label.toLowerCase()))
            return rowArr[i + 1] ?? rowArr[i + 2] ?? null;
        }
        return null;
      };
      const ispVal   = findAfterLabel(rows[1], 'ISP')   || findAfterLabel(rows[0], 'ISP');
      const standVal = findAfterLabel(rows[1], 'Stand') || findAfterLabel(rows[0], 'Stand');

      // Alias-Kurzformen für lesbarere Aufrufe weiter unten
      const normFt         = _normFtName;
      const toNeigLabel    = _toNeigLabel;
      const gwNumToEnum    = _gwNumToEnum;
      const uscsToBodentyp = _uscsToBodentyp;

      // Überschriften auf Deutsch zurückführen (V4.0 mit Sprachwahl, sonst
      // unverändert) — nur die Kopfzeilen, nie die Daten.
      const _t = _impUebersetzer(wb);
      const _ersteDaten = rows.findIndex(r => r && typeof r[0] === 'number' && r[0] > 0);
      const rowsKopf = rows.map((r, i) => (i < (_ersteDaten < 0 ? 20 : _ersteDaten) && r) ? r.map(_t) : r);

      // Spaltenindizes ermitteln (siehe _impSpaltenMapping)
      const COL = _impSpaltenMapping(rowsKopf);

      // ── Fundamentliste V4.0: Kennwerte-Spalten und Typentabelle ──
      const _v4Zeile = rowsKopf.findIndex((r, i) => i < 20 && r &&
        r.some(c => typeof c === 'string' && c.toLowerCase().trim() === 'fundamenttyp (ausführung)'));
      const V4K     = _v4Zeile >= 0 ? _impV4Spalten(ws, rowsKopf, _v4Zeile, s => s) : null;
      const V4TYPEN = V4K ? _impV4Typen(wb, _t) : new Map();
      // V4.0 führt Mass a und Lichte Weite in cm (Einheitenzeile), die App in m
      const _einheit = idx => rowsKopf.slice(0, 20).some(r => r && typeof r[idx] === 'string' && /^\[\s*cm\s*\]$/i.test(r[idx].trim()));
      const _cmMassA = _einheit(COL.massA), _cmLW = _einheit(COL.lichteWeite);
      const _inM = (v, cm) => (cm && typeof v === 'number') ? Math.round(v) / 100 : v;
      const _v4SpezDaten = {};   // Bibliotheksname → Kennwerte (für Anlage / Aktualisierung)
      let   _v4Offen = 0;        // Positionen mit noch offenem «je Mast»

      // ── Datenpositionen: Spalte A ist positive Dezimalzahl (km-Wert) ──
      const dataRows = rows.filter(r => r && r[COL.km] !== null && !isNaN(parseFloat(r[COL.km])) && parseFloat(r[COL.km]) > 0);
      if (!dataRows.length) {
        ui.toast('Keine Datenpositionen gefunden.\nErwartet: LISTE-Sheet mit Km-Werten (Spalte A) ab Zeile 18.', 'fehler');
        return;
      }

      const newPairs = [];
      const newBP    = {};
      // Bibliothek vorabfüllen: der Import gleicht gegen die Standardtypen ab.
      // In ein frisch angelegtes Projekt importiert, war sie sonst noch leer —
      // dann fand _findFtInCache nichts und jede Zuweisung lief ins Leere.
      seedDefaultFtProfile();
      const ftCache  = loadFtProfile();
      // Neu importierte Spezialtypen: Name → generierte ID (werden nach dem Loop gespeichert)
      const _impSpezNew    = {};
      const _impSpezRefTyp = {}; // Name → refFamilie (für referenzTyp auf dem FT-Eintrag)
      const _impTs         = Date.now().toString(36);
      const _impFamilien   = getFtFamilies();
      let   _impCnt        = 0;
      dataRows.forEach((r, i) => {
        const id         = i + 1;
        const ftStdName  = normFt(r[COL.ftStd]);
        const _ftSpezRaw = r[COL.ftSpez] != null ? String(r[COL.ftSpez]).trim() : '';
        // Platzhalter ("-", "—", "–") gelten als leer — Einsatzbedingungen erfüllt
        let ftSpezVal  = /^[-–—]+$/.test(_ftSpezRaw) ? '' : _ftSpezRaw;
        // Neuere ELFF-Fassung: Spalte «Fundamenttyp Spezial» trägt fast überall
        // den Vorgabetext «Spezialfundament… gem. Statik-Nachweis…» (auch bei
        // Standardfundamenten) oder einen Excel-Fehler wie #REF!. Massgebend ist
        // dort die Spalte «Spezialgruppe» — die Liste zählt selbst genau diese
        // Zeilen als «Anz. Fundamenttyp Spezial».
        let _nachweisVal = ftSpezVal;
        let _spezGruppe  = '';   // Spezialgruppe der Liste (für den Export V4.0)
        if (COL.spezGruppe !== null) {
          const gruppe = r[COL.spezGruppe] != null ? String(r[COL.spezGruppe]).trim() : '';
          _spezGruppe = gruppe;
          const echterNachweis = ftSpezVal && !/^#[A-Z0-9\/]+[!?]?$/i.test(ftSpezVal) &&
                                 !/statik-?nachweis\s*(…|\.\.\.)/i.test(ftSpezVal);
          _nachweisVal = echterNachweis ? ftSpezVal : '';
          ftSpezVal    = gruppe;
        }
        // V4.0: Bibliothekstyp ist der Ausführungstyp (mit Kennwerten), sonst
        // wie bisher die Spezialgruppe. Weicht die Zeile vom Typ der Tabelle ab,
        // wird daraus ein eigener Typ (siehe _impV4Variante).
        let _v4kw = null, _v4Name = '';
        if (V4K) {
          _v4kw = _impV4Kennwerte(r, V4K);
          const ausf = _v4kw.var || '';
          if (ausf) {
            const typ = V4TYPEN.get(ausf);
            _v4Name = _impV4Variante(ausf, _v4kw, typ);
            // Werte der Zeile vor die der Tabelle — leere Zellen erben den Typ
            const zusammen = { ...(typ || {}) };
            Object.keys(_V4_SPALTEN).forEach(k => { if (_v4kw[k] != null) zusammen[k] = _v4kw[k]; });
            zusammen.offen = _v4kw.offen;
            if (!_v4SpezDaten[_v4Name]) _v4SpezDaten[_v4Name] = zusammen;
            ftSpezVal = _v4Name;
          } else if (ftSpezVal && _v4kw.art && !_v4SpezDaten[ftSpezVal]) {
            // Ohne Ausführungstyp: nur die Fundamentart an den Gruppentyp geben
            _v4SpezDaten[ftSpezVal] = { art: _v4kw.art, nurArt: true };
          }
        }
        const masttyp     = String(r[COL.masttyp] ?? '').trim();
        const nutzungsart = MAST_DATEN[masttyp] ? masttyp : '';
        const refFromMast = getMasttypRefTyp(masttyp);
        // Nur echte Familien der Bibliothek gelten als Referenztyp — sonst wurde
        // ein Freitext aus der Spalte «Fundamenttyp Standard» zur Familie.
        const famAusStd  = (ftStdName.split('/')[0] || '').trim();
        const refFamilie = (famAusStd && _impFamilien.includes(famAusStd)) ? famAusStd : refFromMast;

        // ── Geländeneigung ────────────────────────────────────────
        const neigRaw   = r[COL.neigung];
        const neigLabel = toNeigLabel(neigRaw);
        const noNeigung = neigLabel === '';

        // ── Bodenkennwerte ────────────────────────────────────────
        const bkUscs  = r[COL.uscs]    != null ? String(r[COL.uscs]).trim() : '';
        const _me     = _impKennwert(r[COL.bkMe]);
        const _phi    = _impKennwert(r[COL.bkPhi]);
        const _gamma  = _impKennwert(r[COL.bkGamma]);
        const _c      = _impKennwert(r[COL.bkC]);
        const bkMe    = _me.wert, bkPhi = _phi.wert, bkGamma = _gamma.wert, bkC = _c.wert;
        // Spannen für die Bemerkung festhalten — der übernommene Wert allein
        // verschweigt sonst, dass in der Liste ein Bereich stand.
        const spannen = [
          _me.spanne    ? 'ME-Wert '   + _me.spanne    : '',
          _phi.spanne   ? "φ'k "       + _phi.spanne   : '',
          _gamma.spanne ? "γ'k "       + _gamma.spanne : '',
          _c.spanne     ? "c'k "       + _c.spanne     : '',
        ].filter(Boolean);
        const spannenNotiz = spannen.length
          ? 'Bereichsangabe in der Fundamentliste: ' + spannen.join(', ') + ' — jeweils unterer Wert übernommen.'
          : '';
        const bkGwNum = r[COL.gwsp];
        const bkGw    = bkGwNum != null ? String(bkGwNum) : '';
        const noBoden = !bkUscs && !bkMe && !bkPhi && !bkGamma && !bkC && !bkGw;

        // importVerify-Flags für Positionen die Nachprüfung brauchen
        const importVerify = {};
        if (noNeigung) importVerify.neigung = true;
        if (noBoden)   importVerify.boden   = true;
        if (ftSpezVal) importVerify.spezial = true;
        if (_v4kw && _v4kw.offen.length) { importVerify.kennwerte = true; _v4Offen++; }

        // ── Fundamenttyp: Standard oder Spezial ─────────────────────────────
        // Spezial wenn Spalte ftSpez einen Wert enthält (z.B. Plannummer, Typname)
        let _ftEntry, _ftNachweisLink, _ftSpezName;
        if (ftSpezVal) {
          const spezCache = ftCache.filter(t => t.typ === 'spezial');
          // V4.0-Typnamen enthalten «(Ersatz DP1a/1.8)»: die unscharfe Suche
          // nach Familie / Tiefe würde jede Variante auf den Grundtyp legen.
          _ftEntry        = (_v4Name ? spezCache.find(t => t.name === ftSpezVal)
                                     : _findFtInCache(spezCache, ftSpezVal)) || null;
          _ftSpezName     = _ftEntry?.name || ftSpezVal;
          _ftNachweisLink = _nachweisVal;
          // Kein Bibliotheks-Treffer → ID + Referenztyp für neuen Eintrag reservieren
          if (!_ftEntry) {
            if (!_impSpezNew[ftSpezVal]) {
              const slug = ftSpezVal.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 20);
              _impSpezNew[ftSpezVal] = `ft_imp_${slug}_${_impTs}${_impCnt++}`;
            }
            // V4.0: «(Ersatz DP2a/2.0)» im Typnamen nennt den Referenztyp genauer
            // als der Masttyp (Ankerfundamente stehen an Masten aller Art).
            const _ersatz = (_v4Name.match(/Ersatz\s+([A-Z]{2}\d+[a-z]?)/) || [])[1];
            const _ref = (_ersatz && _impFamilien.includes(_ersatz)) ? _ersatz : refFamilie;
            if (_ref && !_impSpezRefTyp[ftSpezVal]) {
              _impSpezRefTyp[ftSpezVal] = _ref;
            }
          }
        } else {
          _ftEntry        = _findFtInCache(ftCache, ftStdName);
          _ftNachweisLink = '';
        }

        const eCoord = Math.round(parseFloat(r[COL.eAchse]) || 0);
        const nCoord = Math.round(parseFloat(r[COL.nAchse]) || 0);
        const validCoord = eCoord > 2400000 && eCoord < 2900000 && nCoord > 1000000 && nCoord < 1400000;
        const coordObj   = validCoord ? { e: eCoord, n: nCoord } : { e: 0, n: 0 };

        // Z-Achse = OK Fundamentkopf (m ü.M.) — direkt als Höhenkote übernehmen
        const zVal   = r[COL.zAchse] != null ? parseFloat(r[COL.zAchse]) : NaN;
        const validZ = !isNaN(zVal);
        let sohleFromZ = null;
        if (validZ) {
          const ftNameZ  = ftSpezVal ? _ftSpezName : (_ftEntry?.name || ftStdName);
          const neigKZ   = neigLabel.includes('14–33') ? '14–33°' : '≤14°';
          const abmZ     = FUND_ABMESSUNGEN[`${ftNameZ}|${neigKZ}`];
          if (abmZ) {
            sohleFromZ = parseFloat((zVal - 1.00 - parseFloat(abmZ.tiefe)).toFixed(1));
          } else {
            const ftZ = ftCache.find(t => t.name === ftNameZ);
            if (ftZ?.tiefe != null && !isNaN(parseFloat(ftZ.tiefe)))
              sohleFromZ = parseFloat((zVal - 1.00 - parseFloat(ftZ.tiefe)).toFixed(1));
          }
        }

        newPairs.push({
          id,
          _objType:    'fundament',
          km_rs:       parseFloat(r[COL.km]) || 0,
          km_rks:      parseFloat(r[COL.km]) || 0,
          mast:        String(r[COL.mast]        ?? ''),
          masttyp:     masttyp,
          gleis:       String(r[COL.gleis]       ?? ''),
          ueberhohung: r[COL.ueberhohung] ?? null,
          massA:       _inM(r[COL.massA], _cmMassA) ?? null,
          hkgl:        r[COL.hkgl]        ?? null,
          ausrichtung: r[COL.ausrichtung] ?? null,
          lichteWeite: _inM(r[COL.lichteWeite], _cmLW) ?? null,
          rs:          coordObj,
          rks:         coordObj,
          z:           r[COL.zAchse] ?? null,
          _phase:      'bauprojekt',
          bezeichnung: '',
          tag:         'T1',
          tiefe:       5,
          zugang:      '',
          strecke:     '',
          streckennr:  '',
        });
        newBP[id] = {
          bestand:       'neu',
          massnahme:     '',
          neigung:       neigLabel,
          bkBodentyp:    _uscsToBodentyp(bkUscs),
          bkUscs,
          bkMe,
          bkPhi,
          bkGamma,
          bkC,
          bkGrundwasser: bkGw,
          ...(spannenNotiz ? { bkBemerkung: spannenNotiz } : {}),
          fundtyp:       ftSpezVal ? _ftSpezName : (_ftEntry?.name || ftStdName),
          ftProfilId:    _ftEntry?.id || (ftSpezVal ? (_impSpezNew[ftSpezVal] || '') : ''),
          refFamilie,
          nutzungsart,
          nachweisLink:  _ftNachweisLink,
          ...(_spezGruppe && _v4Name ? { spezGruppe: _spezGruppe } : {}),
          bemerkung:     _impBemerkung(r, COL),
          vfk:           false,
          ...(validZ ? { fundkopf_mueM: parseFloat(zVal.toFixed(1)) } : {}),
          ...(sohleFromZ !== null ? { sohle_mueM: sohleFromZ } : {}),
          ...(Object.keys(importVerify).length ? { importVerify } : {}),
        };
      });

      // ── V4.0: Blatt ABBRUCH ──────────────────────────────────────────────
      // «Abbruch & Neubau» mit gefundener Neubau-Nr.: Die App führt Abbruch und
      // Neubau als EINE Position (Massnahme «abbruch»). Die Position aus der
      // LISTE bekommt deshalb Bestand + Massnahme und die Angaben zum alten
      // Fundament in die Bemerkung — eine zweite Position würde den Neubau
      // doppelt zählen. Ersatzlos oder ohne gefundene Nr.: eigene Position
      // «Abbruch» (abbruch-nur).
      let _abbZugeordnet = 0, _abbEigen = 0, _abbOhneNeubau = 0;
      if (V4K) {
        const fz = v => (typeof v === 'number' ? v.toFixed(2) : v);
        const mastZuId = {};
        newPairs.forEach(p => { if (p.mast && !mastZuId[p.mast]) mastZuId[p.mast] = p.id; });
        let nextId = newPairs.length;
        _impV4Abbruch(wb, _t).forEach(a => {
          const masse = [a.x, a.y, a.t].some(v => v != null)
            ? `Abmessungen x / y / z: ${[a.x, a.y, a.t].map(v => v == null ? '?' : fz(v)).join(' / ')} m` : '';
          const notiz = [
            'Bestehendes Fundament' + (a.nr != null ? ' Nr. ' + a.nr : '') + (a.masttyp ? ' (' + a.masttyp + ')' : ''),
            a.ft  ? 'Fundamenttyp Bestand: ' + a.ft : '',
            a.art ? 'Fundamentart: ' + a.art : '',
            masse,
            a.rueckbau != null ? 'Rückbau bis ' + fz(a.rueckbau) + ' m unter Terrain' : 'Rückbau vollständig',
            a.bem ? 'Bemerkung Abbruch: ' + a.bem : '',
          ].filter(Boolean).join('\n');
          const mitNeubau = /neubau/i.test(String(a.massnahme || ''));
          const ziel = mitNeubau && a.ersatz != null ? mastZuId[String(a.ersatz)] : null;
          if (ziel) {
            const bp = newBP[ziel];
            bp.bestand   = 'bestand';
            bp.massnahme = 'abbruch';
            bp.bemerkung = [bp.bemerkung, notiz].filter(Boolean).join('\n');
            _abbZugeordnet++;
            return;
          }
          if (mitNeubau) _abbOhneNeubau++;
          const id = ++nextId;
          const e = Math.round(parseFloat(a.e) || 0), n = Math.round(parseFloat(a.n) || 0);
          const koord = (e > 2400000 && e < 2900000 && n > 1000000 && n < 1400000) ? { e, n } : { e: 0, n: 0 };
          const zv = a.z != null ? parseFloat(a.z) : NaN;
          newPairs.push({
            id, _objType: 'fundament',
            km_rs: parseFloat(a.km) || 0, km_rks: parseFloat(a.km) || 0,
            mast: String(a.nr ?? ''), masttyp: String(a.masttyp ?? ''), gleis: String(a.gleis ?? ''),
            ueberhohung: null, massA: null, hkgl: null, ausrichtung: null, lichteWeite: null,
            rs: koord, rks: koord, z: a.z ?? null,
            _phase: 'bauprojekt', bezeichnung: '', tag: 'T1', tiefe: 5,
            zugang: '', strecke: '', streckennr: '',
          });
          newBP[id] = {
            bestand: 'bestand', massnahme: 'abbruch-nur',
            fundtyp: '', ftProfilId: '', nachweisLink: '', vfk: false,
            bemerkung: mitNeubau
              ? notiz + '\nNeubau Nr. ' + (a.ersatz ?? '?') + ' nicht in der LISTE gefunden — Zuordnung prüfen'
              : notiz,
            ...(isNaN(zv) ? {} : { fundkopf_mueM: parseFloat(zv.toFixed(1)) }),
          };
          _abbEigen++;
        });
      }

      // ── Neu importierte Spezialtypen in die FT-Bibliothek eintragen ──────────
      // Für jeden unbekannten Code (B3, C3, LSP …) wird ein minimaler Eintrag angelegt.
      // Der Benutzer kann später Name, Beschreibung und Parameter ergänzen.
      if (Object.keys(_impSpezNew).length) {
        const ftList = loadFtProfile();
        let ftChanged = false;
        for (const [name, id] of Object.entries(_impSpezNew)) {
          // Nur gegen Spezialtypen pruefen — genau dort wurde vorher gesucht
          // (_findFtInCache auf spezCache). Ein gleichnamiger STANDARD-Typ haette
          // den Eintrag sonst verhindert, waehrend ftProfilId schon auf die neue
          // ID zeigt: die Zuweisung liefe dann ins Leere.
          if (!ftList.some(t => t.typ === 'spezial' && t.name === name)) {
            const refTyp = _impSpezRefTyp[name] || null;
            ftList.push({
              id, name, typ: 'spezial',
              fundamentArt:     'sonstige',
              ...(refTyp ? { referenzTyp: refTyp } : {}),
              kopfAbmessung: '', blockAbmessung: '',
              anzahlPfaehle: '', pfahlLaenge: '', tiefe: '',
              einsatzBedingung: 'Spezialfundament — aus Import (bitte Typ prüfen)',
              nachweisRequired: true,
              bemerkung:        '',
            });
            ftChanged = true;
          }
        }
        if (ftChanged) saveFtProfile(ftList);
      }

      // ── V4.0: Kennwerte in die Bibliothekstypen schreiben ──────────────────
      // Die Liste ist hier die Quelle: auch ein schon vorhandener gleichnamiger
      // Typ übernimmt die Masse der Liste (ein erneuter Import nach einer
      // Änderung der Typentabelle soll ankommen). Nur die Fundamentart allein
      // (Positionen ohne Ausführungstyp) überschreibt keine eigene Angabe.
      let _v4Aktualisiert = 0;
      if (Object.keys(_v4SpezDaten).length) {
        const ftList = loadFtProfile();
        Object.entries(_v4SpezDaten).forEach(([name, kw]) => {
          const t = ftList.find(x => x.typ === 'spezial' && x.name === name);
          if (!t) return;
          if (kw.nurArt) {
            const art = _V4_ART[String(kw.art).toLowerCase().trim()];
            if (art && (!t.fundamentArt || t.fundamentArt === 'sonstige')) t.fundamentArt = art;
            return;
          }
          Object.assign(t, _impV4FtFelder(kw));
          if (!_impSpezNew[name]) _v4Aktualisiert++;
        });
        saveFtProfile(ftList);
      }

      // Sicherheitsnetz: Zuweisungen auf nicht (mehr) vorhandene FT-Eintraege
      // verwerfen. Eine ins Leere zeigende ftProfilId bleibt sonst unbemerkt und
      // laesst spaeter die Paketgenerierung und die Kapazitaetsrechnung auflaufen.
      const ftIds     = new Set(loadFtProfile().map(t => t.id));
      let   ftVerwaist = 0;
      const ftZuwNew  = {};
      Object.entries(newBP).forEach(([id, bp]) => {
        if (!bp.ftProfilId) return;
        if (!ftIds.has(bp.ftProfilId)) { delete bp.ftProfilId; ftVerwaist++; return; }
        ftZuwNew[id] = bp.ftProfilId;
      });
      if (ftVerwaist) console.warn('Import: ' + ftVerwaist + ' Fundamenttyp-Zuweisung(en) ohne Bibliothekseintrag verworfen.');

      // ── Baugrundprofile aus Importdaten erstellen (mit Deduplizierung) ──
      // Dedup-Schlüssel: Bodentyp§USCS§ME§Phi§Gamma§C§GW.
      // WICHTIG: Beide Seiten muessen dieselben Felder in derselben Reihenfolge
      // benutzen. Frueher begann der Schluessel bestehender Profile mit `uscs`,
      // der neuer Zeilen mit `bkBodentyp` — dadurch traf die Deduplizierung nie
      // ein vorhandenes Profil und jeder erneute Import legte alle Profile neu an.
      const _bgKey = (bodentyp, uscs, me, phi, gamma, c, gw) =>
        [bodentyp||'', uscs||'', me||'', phi||'', gamma||'', c||'', gw||''].join('§');
      const existingBgProfiles = loadBgProfile();
      const newBgProfiles      = [...existingBgProfiles];
      const bgDedup            = {};  // key → profilId
      // Vorhandene Profile in Dedup-Map eintragen
      existingBgProfiles.forEach(p => {
        const k = _bgKey(p.bodentyp, p.uscs, p.me, p.phi, p.gamma, p.c, p.grundwasser);
        if (!bgDedup[k]) bgDedup[k] = p.id;
      });
      const tempToBgProfil = {};
      let newProfCount = 0;
      const importTs = Date.now();
      Object.entries(newBP).forEach(([idStr, bp]) => {
        if (bp.importVerify?.boden) return;
        if (bp.massnahme === 'abbruch-nur') return;   // reiner Abbruch (V4.0): kein Baugrund
        const gwEnum = gwNumToEnum(bp.bkGrundwasser);
        const key = _bgKey(bp.bkBodentyp, bp.bkUscs, bp.bkMe, bp.bkPhi, bp.bkGamma, bp.bkC, gwEnum);
        let profilId = bgDedup[key];
        if (!profilId) {
          newProfCount++;
          profilId = 'bg_imp_' + importTs + '_' + newProfCount;
          const bodentyp = bp.bkBodentyp; // bereits normalisiert ('fein'/'grob')
          const uscsRaw  = bp.bkUscs || '';
          newBgProfiles.push({
            id:          profilId,
            name:        `Import-Profil ${existingBgProfiles.length + newProfCount}` +
                         (uscsRaw ? ` — ${uscsRaw}` : ''),
            beschrieb:   '',
            bodentyp,
            uscs:        uscsRaw,
            me:          bp.bkMe,
            phi:         bp.bkPhi,
            gamma:       bp.bkGamma,
            c:           bp.bkC,
            grundwasser: gwEnum,
            gwTiefe:     bp.bkGrundwasser || '',
            gwMueM:      '',
            bemerkung:   'Automatisch aus Fundamentliste-Import erstellt'
                         + (bp.bkBemerkung ? '\n' + bp.bkBemerkung : ''),
          });
          bgDedup[key] = profilId;
        }
        tempToBgProfil[idStr] = profilId;
        // bgProfilId auch in newBP eintragen damit assignBgProfil-Logik greift
        bp.bgProfilId = profilId;
      });

      const replace = opts?.modus ? opts.modus === 'ersetzen'
        : (!PAIRS.length || await ui.confirm(
            `${newPairs.length} Positionen gefunden.\n\nDie vorhandenen ${PAIRS.length} Positionen ersetzen oder die neuen anhängen?`,
            { ok: 'Ersetzen', abbrechen: 'Ergänzen' }));
      pushUndo();

      // Baugrundprofile immer speichern (Deduplizierung berücksichtigt bestehende)
      if (newBgProfiles.length > existingBgProfiles.length) saveBgProfile(newBgProfiles);

      let finalBgZuw = {};

      if (replace) {
        PAIRS.length = 0;
        newPairs.forEach(p => PAIRS.push(p));
        saveAllBauprojekt(newBP);
        saveFtZuweisungen(ftZuwNew);
        finalBgZuw = { ...tempToBgProfil };
      } else {
        const maxId  = PAIRS.length ? Math.max(...PAIRS.map(p => p.id)) : 0;
        const allBP  = loadAllBauprojekt();
        const allFtZ = loadFtZuweisungen();
        finalBgZuw   = { ...loadBgZuweisungen() };
        newPairs.forEach((p, i) => {
          const nid = maxId + i + 1;
          PAIRS.push({ ...p, id: nid });
          allBP[nid]  = newBP[p.id];
          if (ftZuwNew[p.id])       allFtZ[nid]    = ftZuwNew[p.id];
          if (tempToBgProfil[p.id]) finalBgZuw[nid]= tempToBgProfil[p.id];
        });
        saveAllBauprojekt(allBP);
        saveFtZuweisungen(allFtZ);
      }
      saveBgZuweisungen(finalBgZuw);
      _migrateObjType(); // setzt _objType auf allen Pairs ohne es (inkl. neu importierte)
      savePairs();

      // Zusammenfassung Verifikationspositionen
      const needNeig  = Object.values(newBP).filter(b => b.importVerify?.neigung).length;
      const needBoden = Object.values(newBP).filter(b => b.importVerify?.boden).length;
      const warnParts = [];
      if (needNeig)  warnParts.push(`${needNeig} ohne Geländeneigung`);
      if (needBoden) warnParts.push(`${needBoden} ohne Baugrundkennwerte`);
      const warnMsg  = warnParts.length
        ? `\n\nZu verifizieren: ${warnParts.join(', ')}\n   (im Bauprogramm orange markiert)`
        : '';
      const bgMsg = newProfCount > 0 ? `\n${newProfCount} Baugrundprofil(e) erstellt.` : '';
      const v4Teile = [];
      if (V4K) {
        const nTypen = Object.values(_v4SpezDaten).filter(k => !k.nurArt).length;
        if (nTypen) v4Teile.push(`${nTypen} Spezialtyp(en) mit Kennwerten` + (_v4Aktualisiert ? ` (${_v4Aktualisiert} aktualisiert)` : ''));
        if (_v4Offen) v4Teile.push(`${_v4Offen} Position(en) mit offenem «je Mast»`);
        if (_abbZugeordnet) v4Teile.push(`${_abbZugeordnet} Abbruch dem Neubau zugeordnet`);
        if (_abbEigen) v4Teile.push(`${_abbEigen} reine Abbruch-Position(en)` + (_abbOhneNeubau ? `, davon ${_abbOhneNeubau} ohne gefundene Neubau-Nr.` : ''));
      }
      const v4Msg = v4Teile.length ? '\n' + v4Teile.join('\n') : '';

      // Projektmetadaten übernehmen
      if (projName && !opts?.nameBehalten) {
        store.setItem(TITEL_KEY, projName);
        const span = document.getElementById('app-title-text');
        if (span) span.textContent = projName;
        const proj = _projects?.find(x => x.id === _activeId);
        if (proj) { proj.name = projName; saveProjectsMeta(_projects); }
      }
      const kd = loadKenndaten();
      if (ispVal)   kd.isp   = String(ispVal);
      if (standVal) {
        // SheetJS-Datum: serielle Zahl → ISO-String
        kd.stand = typeof standVal === 'number'
          ? new Date(Math.round((standVal - 25569) * 86400000)).toISOString().split('T')[0]
          : String(standVal).replace(/\./g, '-').split('-').reverse().join('-');
      }
      saveKenndatenData(kd);
      updateHeaderSub();

      autoRegisterSchichtenFromPairs(newPairs);
      setPhase('bauprojekt');
      // setPhase() wechselt keine Ansicht mehr. Lief der Import aus einem
      // Bereich einer anderen Phase (etwa Bauprogramm), bliebe dessen Inhalt
      // unter der neuen Phase stehen — deshalb hier gezielt zurueck.
      if (!viewErlaubt(currentOverviewView, 'bauprojekt')) setOverviewView('karten');
      renderCards();
      ui.toast(`Import abgeschlossen: ${newPairs.length} Positionen ${replace ? 'ersetzt' : 'hinzugefügt'}.${bgMsg}${v4Msg}${warnMsg}`, 'erfolg');
    } catch(err) {
      ui.toast('Fehler beim Lesen der Fundamentliste:\n' + err.message, 'fehler');
      console.error(err);
    }
}

// ============================================================
// STARTTERMINE
// ============================================================
// Alle Tagarbeits-Labels — zentral definiert, an mehreren Stellen verwendet
const ALL_TAGS = ['T1','T2','T3','T4','T5','T6','T7','T8','T9','T10','T11','T12'];
function loadTagDates() { try { return jsonParse(store.getItem(TAGDATES_KEY)) || {}; } catch { return {}; } }
function saveTagDatesData() { store.setItem(TAGDATES_KEY, JSON.stringify(tagDates)); }
let tagDates = loadTagDates();

function tagLabel(tag) {
  if (!tag) return '';
  const d = tagDates[tag];
  if (!d) return tag;
  const [y, m, day] = d.split('-');
  return `${tag} (${day}.${m}.${y})`;
}

function openTermineModal() {
  // Termine-View öffnen (T1-T12 sind jetzt dort integriert)
  document.getElementById('overview-view').style.display = '';
  document.getElementById('detail-view').style.display   = 'none';
  setOverviewView('termine');
}
function closeTermineModal()      { /* Modal durch Termine-View ersetzt */ }
function closeTermineModalOnBg() { /* Modal durch Termine-View ersetzt */ }

function exportTermineIcs() {
  const pn     = getActiveProjectName() || 'Rammsondagen';
  const events = [];
  const SCHICHT_LABEL = { tag: 'Tagarbeit', nacht: 'Nachtarbeit', gemischt: 'Tagarbeit/Nachtarbeit' };

  // Standort-Starttermine (aus pairData pro Pair der aktuellen Phase)
  getFilteredSorted().forEach((p, i) => {
    const pd = getPairData(p.id);
    if (!pd.startdatum) return;
    const lbl    = standortName(p);
    const sch    = schichtForPair(p.id);
    const schLbl = sch ? sch.name : (SCHICHT_LABEL[pd.startSchicht] || 'Tagarbeit');
    const [y, m, d] = pd.startdatum.split('-');
    const uid    = `sondagen-st-${p.id}-${pd.startdatum.replace(/-/g,'')}@sondagen-app`;
    let lines;
    if (pd.startVon && pd.startBis) {
      const dtStart = `${y}${m}${d}T${pd.startVon.replace(':','')}00`;
      const dtEnd   = `${y}${m}${d}T${pd.startBis.replace(':','')}00`;
      lines = ['BEGIN:VEVENT', `UID:${uid}`, `DTSTART:${dtStart}`, `DTEND:${dtEnd}`,
               `SUMMARY:T${i+1} ${lbl} – ${schLbl} – ${pn}`, 'CATEGORIES:Baustelle', 'END:VEVENT'];
    } else {
      const nextDay = new Date(pd.startdatum); nextDay.setDate(nextDay.getDate() + 1);
      const endStr  = nextDay.toISOString().split('T')[0].replace(/-/g, '');
      lines = ['BEGIN:VEVENT', `UID:${uid}`, `DTSTART;VALUE=DATE:${y}${m}${d}`,
               `DTEND;VALUE=DATE:${endStr}`,
               `SUMMARY:T${i+1} ${lbl} – ${schLbl} – ${pn}`, 'CATEGORIES:Baustelle', 'END:VEVENT'];
    }
    events.push(lines.join('\r\n'));
  });

  // Ereignisse mit optionalem VALARM
  loadEreignisse().filter(e => e.datum && e.status !== 'abgesagt').forEach(e => {
    const uid = `sondagen-erg-${e.id}@sondagen-app`;
    const [y, m, d] = e.datum.split('-');
    const lines = ['BEGIN:VEVENT', `UID:${uid}`];
    if (e.uhrzeit) {
      const dtS = `${y}${m}${d}T${e.uhrzeit.replace(':','')}00`;
      const dtE = e.uhrzeitBis ? `${y}${m}${d}T${e.uhrzeitBis.replace(':','')}00`
                               : `${y}${m}${d}T${String(parseInt(e.uhrzeit.split(':')[0])+1).padStart(2,'0')}${e.uhrzeit.split(':')[1]}00`;
      lines.push(`DTSTART:${dtS}`, `DTEND:${dtE}`);
    } else {
      const nd = new Date(e.datum); nd.setDate(nd.getDate() + 1);
      lines.push(`DTSTART;VALUE=DATE:${y}${m}${d}`, `DTEND;VALUE=DATE:${nd.toISOString().split('T')[0].replace(/-/g,'')}`);
    }
    const schLbl = e.typ === 'bau' && e.schichttyp ? ` [${SCHICHT_LABEL[e.schichttyp] || e.schichttyp}]` : '';
    const grpLbl = e.typ === 'bau' && e.baugruppe  ? ` · ${e.baugruppe}` : '';
    lines.push(`SUMMARY:${e.titel}${schLbl}${grpLbl}`);
    if (e.ort)       lines.push(`LOCATION:${e.ort}`);
    if (e.beschrieb) lines.push(`DESCRIPTION:${e.beschrieb.replace(/\n/g, '\\n')}`);
    lines.push('CATEGORIES:Baustelle');
    // VALARM falls Erinnerungsdatum gesetzt
    if (e.erinnerung?.datum && e.datum) {
      const mainDt = new Date(e.datum + 'T' + (e.uhrzeit || '08:00'));
      const erinDt = new Date(e.erinnerung.datum + 'T' + (e.erinnerung.uhrzeit || '08:00'));
      const diffMin = Math.round((mainDt - erinDt) / 60000);
      if (diffMin > 0) {
        lines.push('BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:Erinnerung: ${e.titel}`,
                   `TRIGGER:-PT${diffMin}M`, 'END:VALARM');
      }
    }
    lines.push('END:VEVENT');
    events.push(lines.join('\r\n'));
  });

  if (!events.length) { ui.toast('Keine Termine erfasst.', 'fehler'); return; }
  const ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Fundamentbau//DE',
               'CALSCALE:GREGORIAN','METHOD:PUBLISH', ...events, 'END:VCALENDAR'].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = 'Termine_' + pn.replace(/[^a-zA-Z0-9_]/g,'_') + '.ics';
  a.click();

  const email = document.getElementById('termine-email').value.trim();
  if (email) {
    const summary = getFilteredSorted()
      .filter(p => getPairData(p.id).startdatum)
      .map((p, i) => {
        const pd  = getPairData(p.id);
        const lbl = standortName(p);
        const sch = schichtForPair(p.id);
        const [y, m, d] = pd.startdatum.split('-');
        return `${d}.${m}.${y}  T${i+1} ${lbl}  (${sch ? sch.name : 'Tagarbeit'})`;
      }).join('\n');
    const _icsName = 'Termine_' + pn.replace(/[^a-zA-Z0-9_]/g,'_') + '.ics';
    const subject  = encodeURIComponent(`Starttermine – ${pn}`);
    const body     = encodeURIComponent(
      `Guten Tag\n\nIm Anhang die Starttermine (Datei: ${_icsName}).\n\nÜbersicht:\n${summary}\n\nBitte die .ics-Datei im Anhang in den Kalender importieren.`
    );
    setTimeout(() => { window.location.href = `mailto:${email}?subject=${subject}&body=${body}`; }, 500);
  }
}

function nextWorkingDay(date) {
  const d = new Date(date);
  d.setDate(d.getDate() + 1);
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
  return d;
}

function autoFillTermine() {
  autoFillTermineStandorte(null);
}

function autoFillTermineStandorte(fromPairId) {
  const pairs = getFilteredSorted();
  if (!pairs.length) return;
  const startIdx  = fromPairId ? Math.max(0, pairs.findIndex(p => p.id === fromPairId)) : 0;
  const startEl   = document.getElementById('st-' + pairs[startIdx]?.id + '-datum');
  if (!startEl?.value) return;
  let cur = new Date(startEl.value);
  pairs.slice(startIdx + 1).forEach(p => {
    cur = nextWorkingDay(cur);
    const el = document.getElementById('st-' + p.id + '-datum');
    if (el && !el.value) el.value = cur.toISOString().split('T')[0];
  });
}

function saveTermine() {
  getFilteredSorted().forEach(p => {
    const datum     = document.getElementById('st-' + p.id + '-datum')?.value    || '';
    const von       = document.getElementById('st-' + p.id + '-von')?.value      || '';
    const bis       = document.getElementById('st-' + p.id + '-bis')?.value      || '';
    const schichtId = document.getElementById('st-' + p.id + '-schicht')?.value  || '';
    // Datum/Zeit in pairData speichern
    const pd = getPairData(p.id);
    setPairData(p.id, { ...pd,
      startdatum: datum    || undefined,
      startVon:   von      || undefined,
      startBis:   bis      || undefined,
    });
    // Schicht auf pair speichern
    const pairObj = PAIRS.find(x => x.id === p.id);
    if (pairObj) {
      if (schichtId) pairObj.schichtId = schichtId; else delete pairObj.schichtId;
    }
  });
  savePairs();
  renderCards();
  if (currentOverviewView === 'liste') renderList();
}

// ============================================================
// CUSTOM TAGS
// ============================================================
const TAG_COLORS = ['#ef4444','#f97316','#eab308','#22c55e','#3b82f6','#8b5cf6','#ec4899','#14b8a6'];
const STATUS_COLORS = [
  '#6b7280','#374151','#1a3a5c',
  '#ef4444','#f97316','#d97706','#ca8a04',
  '#16a34a','#059669','#14b8a6',
  '#3b82f6','#6366f1','#8b5cf6','#ec4899',
];
let newTagColor = TAG_COLORS[0];

function loadCustomTags() { try { return jsonParse(store.getItem(TAGS_KEY)) || []; } catch { return []; } }
function saveCustomTags() { store.setItem(TAGS_KEY, JSON.stringify(customTags)); }
let customTags = loadCustomTags();

function openTagModal() {
  renderTagModal();
  document.getElementById('new-tag-name').value = '';
  document.getElementById('tag-modal-overlay').classList.add('open');
}
function closeTagModal() { document.getElementById('tag-modal-overlay').classList.remove('open'); }
function closeTagModalOnBg(e) { if (e.target === document.getElementById('tag-modal-overlay')) closeTagModal(); }

function renderTagModal() {
  // Existing tags
  const list = document.getElementById('tag-list-render');
  list.innerHTML = customTags.length ? '' : '<span style="font-size:12px;color:#9ca3af;">Noch keine Tags erstellt.</span>';
  customTags.forEach(t => {
    const chip = document.createElement('span');
    chip.className = 'ctag-chip';
    chip.style.cssText = `background:${t.color}22;color:${t.color};border-color:${t.color}55;`;
    chip.innerHTML = `${t.name} <span class="ctag-del" onclick="deleteCustomTag('${t.id}')" title="Löschen">✕</span>`;
    list.appendChild(chip);
  });
  // Color picker
  const cp = document.getElementById('new-tag-colors');
  cp.innerHTML = '';
  TAG_COLORS.forEach(c => {
    const dot = document.createElement('div');
    dot.className = 'color-dot' + (c === newTagColor ? ' selected' : '');
    dot.style.background = c;
    dot.onclick = () => { newTagColor = c; renderTagModal(); };
    cp.appendChild(dot);
  });
}

function addCustomTag() {
  const name = document.getElementById('new-tag-name').value.trim();
  if (!name) return;
  customTags.push({ id: 'ct_' + Date.now(), name, color: newTagColor });
  saveCustomTags();
  renderTagModal();
  renderTagFilterChips();
  if (document.getElementById('tag-assign-row')) renderTagAssignment();
}

async function deleteCustomTag(id) {
  if (!await ui.confirm('Tag löschen? Er wird von allen Standorten entfernt.')) return;
  customTags = customTags.filter(t => t.id !== id);
  saveCustomTags();
  // Remove from all pairs data
  Object.keys(appData).forEach(k => {
    if (appData[k].tags) appData[k].tags = appData[k].tags.filter(tid => tid !== id);
  });
  saveData(appData);
  if (activeTagFilter === id) { activeTagFilter = null; }
  renderTagModal();
  renderTagFilterChips();
  if (document.getElementById('tag-assign-row')) renderTagAssignment();
  refreshCurrentView();
}

function togglePairTag(pairId, tagId) {
  const pd = getPairData(pairId);
  const tags = pd.tags ? [...pd.tags] : [];
  const idx = tags.indexOf(tagId);
  if (idx >= 0) tags.splice(idx, 1); else tags.push(tagId);
  setPairData(pairId, { tags });
  renderTagAssignment();
  refreshCurrentView();
}

let listTagPickerPairId = null;

function openListTagPicker(pairId, btn) {
  const picker = document.getElementById('list-tag-picker');
  if (listTagPickerPairId === pairId && picker.style.display === 'flex') {
    closeListTagPicker(); return;
  }
  listTagPickerPairId = pairId;
  const targets  = _listTargets(pairId);
  const isMulti  = targets.length > 1;
  const header   = document.getElementById('list-tag-picker-header');
  if (header) header.textContent = isMulti ? `${targets.length} Positionen` : 'Tags';
  const items = document.getElementById('list-tag-picker-items');
  items.innerHTML = '';
  if (!customTags.length) {
    items.innerHTML = '<span style="font-size:11px;color:#9ca3af;">Noch keine Tags.</span>';
  } else {
    customTags.forEach(t => {
      const activeCount = targets.filter(id => (getPairData(id).tags || []).includes(t.id)).length;
      const allActive   = activeCount === targets.length;
      const someActive  = activeCount > 0 && !allActive;
      const lbl = document.createElement('label');
      lbl.className = 'card-tag-picker-item';
      lbl.innerHTML = `<input type="checkbox" ${allActive ? 'checked' : ''} style="accent-color:${t.color}"> <span style="color:${t.color};font-weight:600;">${t.name}</span>`;
      const cb = lbl.querySelector('input');
      if (someActive) cb.indeterminate = true;
      cb.onchange = e => {
        const add = e.target.checked;
        targets.forEach(id => {
          const pd   = getPairData(id);
          const tags = pd.tags ? [...pd.tags] : [];
          const idx  = tags.indexOf(t.id);
          if (add && idx < 0)  tags.push(t.id);
          if (!add && idx >= 0) tags.splice(idx, 1);
          setPairData(id, { tags });
        });
        if (isMulti) _showListEditNotice(`${targets.length} Positionen aktualisiert`);
        renderTagAssignment();
        renderList();
      };
      items.appendChild(lbl);
    });
  }
  const r = btn.getBoundingClientRect();
  picker.style.display = 'flex';
  picker.style.top  = (r.bottom + 6) + 'px';
  picker.style.left = Math.min(r.left, window.innerWidth - 180) + 'px';
}

function closeListTagPicker() {
  document.getElementById('list-tag-picker').style.display = 'none';
  listTagPickerPairId = null;
}

// Globaler Click-Handler: Schließt Listen- und Kachel-Tag-Picker wenn außerhalb geklickt wird
document.addEventListener('click', e => {
  if (!e.target.closest('#list-tag-picker') && !e.target.closest('button[onclick*="openListTagPicker"]')) {
    closeListTagPicker();
  }
  if (!e.target.closest('.card-tag-picker') && !e.target.closest('[onclick*="toggleCardTagPicker"]')) {
    document.querySelectorAll('.card-tag-picker.open').forEach(el => el.classList.remove('open'));
  }
});

function toggleCardTagPicker(pairId, btn) {
  // Andere offene Picker schließen, dann eigenen umschalten
  document.querySelectorAll('.card-tag-picker.open').forEach(el => {
    if (el.id !== 'card-tag-picker-' + pairId) el.classList.remove('open');
  });
  const picker = document.getElementById('card-tag-picker-' + pairId);
  if (picker) picker.classList.toggle('open');
}

function renderTagAssignment() {
  const row = document.getElementById('tag-assign-row');
  if (!row) return;
  row.innerHTML = '';
  if (!customTags.length) {
    row.innerHTML = '<span style="font-size:11px;color:#9ca3af;">Keine Tags vorhanden — <a href="#" onclick="openTagModal();return false" style="color:#3b82f6;">Tags erstellen</a></span>';
    return;
  }
  const pd = getPairData(currentPairId);
  const active = pd.tags || [];
  customTags.forEach(t => {
    const chip = document.createElement('span');
    chip.className = 'ctag-chip' + (active.includes(t.id) ? ' active' : '');
    chip.style.cssText = active.includes(t.id)
      ? `background:${t.color}22;color:${t.color};border-color:${t.color};`
      : `background:#f9fafb;color:#6b7280;border-color:#e5e7eb;`;
    chip.textContent = t.name;
    chip.onclick = () => togglePairTag(currentPairId, t.id);
    row.appendChild(chip);
  });
}

// ============================================================
// SORT + TAG FILTER
// ============================================================
let currentSort = 'default';
let _listSortDir = 1; // 1 = aufsteigend, -1 = absteigend
let _listEditMode = false;
function toggleListEditMode() {
  _listEditMode = !_listEditMode;
  const btn = document.getElementById('list-edit-mode-btn');
  if (btn) {
    btn.style.background   = _listEditMode ? '#1a3a5c' : 'white';
    btn.style.color        = _listEditMode ? 'white'   : '#374151';
    btn.style.borderColor  = _listEditMode ? '#1a3a5c' : '#d1d5db';
  }
  renderList();
}
let activeTagFilter = null;

function setSort(val) {
  currentSort = val;
  refreshCurrentView();
}

function setListSort(col) {
  if (currentSort === col) {
    _listSortDir = _listSortDir === 1 ? -1 : 1;
  } else {
    currentSort = col;
    _listSortDir = 1;
  }
  renderList();
}

function setTagFilter(tagId) {
  activeTagFilter = activeTagFilter === tagId ? null : tagId;
  renderTagFilterChips();
  refreshCurrentView();
}

function refreshCurrentView() {
  if (currentOverviewView === 'karten') renderCards();
  else if (currentOverviewView === 'liste') renderList();
  else if (currentOverviewView === 'karte') refreshOverviewMap();
}

// ── Suche im Kopf ────────────────────────────────────────────
// Reine Zahlen gelten als Mast-/Positionsnummer oder Kilometer. Eine
// Volltextsuche nach «4» traefe sonst Jahreszahlen in Notizen, Koordinaten,
// Artikelnummern — praktisch jeden Standort.
const SUCHE_ZAHL      = /^\d+(?:[.,]\d+)?$/;
const SUCHE_ZAHL_TEIL = /\d+(?:[.,]\d+)?/g;
// Kilometer sind auf 10 m angeschrieben; wer «0.27» eingibt, meint diese Marke
const SUCHE_KM_TOLERANZ = 0.05;

function _zahl(s) { return parseFloat(String(s).replace(',', '.')); }

function _sucheTrifftZahl(p, q) {
  const wert = _zahl(q);
  if (String(p.id) === q) return true;
  const ausText = feld => (String(feld || '').match(SUCHE_ZAHL_TEIL) || []).some(z => _zahl(z) === wert);
  if (ausText(p.mast) || ausText(p.bezeichnung)) return true;
  return [p.km_rs, p.km_rks].some(km =>
    km !== null && km !== undefined && km !== '' && Math.abs(_zahl(km) - wert) < SUCHE_KM_TOLERANZ);
}

// Alles, was am Standort haengt, in einen Text — damit die Suche nicht nur
// Bezeichnung und Mast findet, sondern auch Strecke, Fundamenttyp, Zugang,
// Kommentar, Schlagworte, Bauprojektangaben und Notizen.
function _sucheText(p, notAll, bpAll) {
  const pd = getPairData(p.id);
  const bp = bpAll[p.id] || {};
  return [
    p.bezeichnung, 'Standort ' + p.id, p.mast, p.strecke, p.streckennr,
    p.fundtyp, p.zugang, p.bemerkung, p.massnahme, p.bestand,
    pd.comment, typeof statusLabel === 'function' ? statusLabel(pd.status) : pd.status,
    ...(pd.tags || []).map(id => (customTags.find(t => t.id === id) || {}).name),
    ...Object.values(bp).filter(v => typeof v === 'string' || typeof v === 'number'),
    ...(notAll[p.id] || []).map(n => n.text),
  ].filter(Boolean).join(' ').toLowerCase();
}

function sucheTrifftStandort(p, roh, notAll, bpAll) {
  const q = String(roh || '').trim().toLowerCase();
  if (!q) return true;
  if (SUCHE_ZAHL.test(q)) return _sucheTrifftZahl(p, q);
  return _sucheText(p, notAll || {}, bpAll || {}).includes(q);
}

function getFilteredSorted() {
  // Nur Standorte der aktuellen Phase anzeigen (Installationen nie in der normalen Kachelansicht)
  let list = _activePhase === 'baugrund'
    ? getSondagen()
    : getFundamente();
  if (currentFilter !== 'alle') list = list.filter(p => getPairData(p.id).status === currentFilter);
  if (activeTagFilter) list = list.filter(p => (getPairData(p.id).tags || []).includes(activeTagFilter));
  if (searchQuery) {
    // Notizen und Bauprojektdaten einmal je Durchgang laden, nicht je Standort
    const notAll = loadAllNotizen();
    const bpAll  = typeof loadAllBauprojekt === 'function' ? loadAllBauprojekt() : {};
    list = list.filter(p => sucheTrifftStandort(p, searchQuery, notAll, bpAll));
  }
  if (currentSort === 'name')   list.sort((a,b) => _listSortDir * (a.bezeichnung||'Standort '+a.id).localeCompare(b.bezeichnung||'Standort '+b.id, 'de'));
  if (currentSort === 'tag')    list.sort((a,b) => { const da = tagDates[a.tag]||'9999'; const db = tagDates[b.tag]||'9999'; return _listSortDir * (da < db ? -1 : da > db ? 1 : 0); });
  if (currentSort === 'km')     list.sort((a,b) => _listSortDir * (parseFloat(a.km_rs||9999) - parseFloat(b.km_rs||9999)));
  if (currentSort === 'mast')   list.sort((a,b) => _listSortDir * (parseInt(a.mast||9999) - parseInt(b.mast||9999)));
  if (currentSort === 'status') list.sort((a,b) => _listSortDir * getPairData(a.id).status.localeCompare(getPairData(b.id).status, 'de'));
  return list;
}

function renderTagFilterChips() {
  const wrap = document.getElementById('tag-filter-chips');
  if (!wrap) return;
  wrap.innerHTML = '';
  customTags.forEach(t => {
    const chip = document.createElement('span');
    chip.className = 'ctag-chip' + (activeTagFilter === t.id ? ' active' : '');
    chip.style.cssText = activeTagFilter === t.id
      ? `background:${t.color}22;color:${t.color};border-color:${t.color};`
      : `background:#f9fafb;color:#6b7280;border-color:#e5e7eb;`;
    chip.textContent = t.name;
    chip.onclick = () => setTagFilter(t.id);
    wrap.appendChild(chip);
  });
}

// ============================================================
