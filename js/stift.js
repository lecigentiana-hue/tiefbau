// ============================================================
// STIFTEINGABE (S-Pen, Apple Pencil, Surface Pen)
// ============================================================
// Gemeinsam für die Begehungsskizze (js/listen-bsp.js) und die Kartenskizze
// (js/karte-skizze.js).
//
// «Nur Stift zeichnet»: Der Finger zeichnet dann nicht mehr, sondern
// verschiebt das Blatt bzw. die Karte. Damit hinterlässt der aufgelegte
// Handballen keine Striche mehr — die bisherige Sperre griff nur, solange der
// Stift schon auf dem Bildschirm war, nicht wenn die Hand zuerst auflag.
// Voreinstellung «auto»: an, sobald auf diesem Gerät einmal ein Stift benutzt
// wurde. Der Knopf in beiden Werkzeugleisten schaltet fest an oder aus.
//
// Radierende des Stifts (Surface) bzw. Radiertaste (S-Pen, Wacom): radiert,
// ohne dass das Werkzeug gewechselt werden muss.

const STIFT_MODUS_KEY   = 'app_stift_modus';     // 'auto' | 'an' | 'aus'
const STIFT_ERKANNT_KEY = 'app_stift_erkannt';   // '1', sobald ein Stift gesehen wurde

function stiftModus()   { return store.getItem(STIFT_MODUS_KEY) || 'auto'; }
function stiftErkannt() { return store.getItem(STIFT_ERKANNT_KEY) === '1'; }

function nurStiftZeichnet() {
  const m = stiftModus();
  return m === 'an' || (m === 'auto' && stiftErkannt());
}

// Bei jedem pointerdown aufrufen: merkt sich, dass dieses Gerät einen Stift hat
function stiftGesehen(e) {
  if (!e || e.pointerType !== 'pen' || stiftErkannt()) return;
  store.setItem(STIFT_ERKANNT_KEY, '1');
  stiftKnoepfeAktualisieren();
}

// Radierende (button 5) oder gedrückte Radiertaste (buttons-Bit 32)
function stiftRadiert(e) {
  return !!e && e.pointerType === 'pen' && (e.button === 5 || (e.buttons & 32) === 32);
}

// iPad: Der Apple Pencil löst zusätzlich Touch-Ereignisse aus (touchType
// «stylus»). Die verarbeiten die Pointer-Handler — die Touch-Handler lassen
// sie aus, sonst zeichnet derselbe Strich doppelt oder verschiebt das Blatt.
function stiftBeruehrung(e) {
  return !!e && !!e.touches && [...e.touches].some(t => t.touchType === 'stylus');
}

function nurStiftUmschalten() {
  const neu = !nurStiftZeichnet();
  store.setItem(STIFT_MODUS_KEY, neu ? 'an' : 'aus');
  stiftKnoepfeAktualisieren();
  ui.toast(neu ? 'Nur der Stift zeichnet — ein Finger verschiebt, zwei Finger zoomen.'
               : 'Finger und Stift zeichnen.', 'erfolg', 3000);
}

function stiftKnoepfeAktualisieren() {
  const an = nurStiftZeichnet();
  // Sichtbar auf Touch-Geräten und überall, wo schon ein Stift benutzt wurde
  const zeigen = stiftErkannt() || stiftModus() !== 'auto' ||
                 (window.matchMedia && matchMedia('(pointer: coarse)').matches);
  document.querySelectorAll('.btn-nur-stift').forEach(b => {
    b.classList.toggle('active', an);
    b.style.display = zeigen ? 'flex' : 'none';
    b.title = an ? 'Nur Stift zeichnet (an) — Finger verschiebt. Tippen: Finger zeichnet wieder'
                 : 'Nur Stift zeichnet (aus) — Tippen: Finger verschiebt nur noch';
    b.setAttribute('aria-pressed', an ? 'true' : 'false');
  });
  // Hinweis in der Begehungsskizze
  document.querySelectorAll('.bsk-hint-finger').forEach(h => {
    h.textContent = an ? 'Stift zeichnet · 1 Finger verschiebt' : '1 Finger zeichnen';
  });
}

stiftKnoepfeAktualisieren();
