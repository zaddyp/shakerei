// Kurze Tutorials: heben in der laufenden App ein Element hervor, die App bleibt bedienbar.
// Ein Schritt ist [Ort, Selektor, Titel, Text, Ende?]. Ort: Reiter, «einkauf» oder Name eines Blatts. Folgt ein Schritt an einem anderen Ort,
// geht es dort von selbst weiter. «Ende» erlaubt, das Tutorial an dieser Stelle abzuschliessen, ohne etwas einzutragen.
import { TUTORIALS } from './texte.js';
let H = null, run = null; // H: { ort(), blaetter(), frei(), stand(), merken(stand), toast(text) }
const X = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
export const aktiv = () => run?.t.id || '';
export const finde = id => TUTORIALS.find(t => t.id === id);
const stand = () => { const s = H.stand() || {}; return { seen: s.seen || {}, done: s.done || {}, off: !!s.off }; };
const merke = (k, id) => { const s = stand(); if (!s[k][id]) H.merken({ ...s, [k]: { ...s[k], [id]: 1 } }); };
const ziel = s => [...document.querySelectorAll(s[1])].find(e => e.getClientRects().length) || null;

export function init(h) {
  H = h; setInterval(sync, 300); const bald = () => setTimeout(sync); document.addEventListener('click', bald); document.addEventListener('change', bald);
  addEventListener('scroll', lage, true); addEventListener('resize', lage); window.visualViewport?.addEventListener('resize', lage);
  addEventListener('keydown', e => { if (e.key === 'Escape' && run && !H.blaetter().length) ende(false, true); });
}
/** Startet beim ersten Schritt am aktuellen Ort, sonst ganz vorne */
export function start(id) {
  const t = finde(id); if (!t) return; stop(); const el = document.createElement('div'); el.id = 'tut'; el.innerHTML = '<div class="ring"></div><div class="tip" role="group" aria-live="polite"></div>';
  run = { t, el, i: -1, weg: 0 }; merke('seen', id); el.addEventListener('click', e => { const b = e.target.closest('[data-tu]'); if (!b) return; if (b.dataset.tu === 'x') ende(false, true); else if (b.dataset.tu === 'z') zeige(run.i - 1); else weiter(); });
  zeige(Math.max(0, t.s.findIndex(s => s[0] === H.ort())));
}
function stop() { run?.el.remove(); run = null; }
function ende(fertig, sagen) { if (!run) return; const { id } = run.t; stop(); if (fertig) merke('done', id); if (sagen) H.toast('Tutorial beendet. Du findest es unter «Mehr» bei «Tutorials».'); }
const weiter = () => { const { t, i } = run; i + 1 >= t.s.length || t.s[i + 1][0] !== t.s[i][0] ? ende(true) : zeige(i + 1); };
function zeige(i) {
  const { t, el } = run, s = t.s[i], n = t.s[i + 1], vor = t.s[i - 1], z = ziel(s); run.i = i; run.weg = 0;
  const tipp = n && n[0] !== s[0] && z && !z.disabled, knopf = !tipp ? (n && n[0] === s[0] ? 'Weiter' : 'Fertig') : s[4] ? 'Fertig' : ''; el.classList.toggle('tipp', !!tipp);
  el.lastChild.innerHTML = `<div class="kopf"><small>${t.t}</small><small data-nt>${i + 1}/${t.s.length}</small><button type="button" class="round" data-tu="x" aria-label="Tutorial beenden">${X}</button></div><h2>${s[2]}</h2><p>${s[3]}</p>${knopf || vor?.[0] === s[0] ? `<div class="row">${vor?.[0] === s[0] ? '<button type="button" class="btn ghost" data-tu="z">Zurück</button>' : ''}<span style="flex:1"></span>${knopf ? `<button type="button" class="btn ${tipp ? 'ghost' : ''}" data-tu="w">${knopf}</button>` : ''}</div>` : ''}`;
  sync(); hin(); lage(); setTimeout(() => { if (run?.i === i && run.t === t) { hin(); lage(); } }, 350);
}
/** Prüft, wo die App gerade steht: nächster Schritt, warten, beenden oder ein neues Tutorial beginnen */
export function sync() {
  if (!H) return; if (!run) { const s = stand(), id = !s.off && H.frei() && H.erstes(); if (id && !s.seen[id]) start(id); return; }
  const { t, i, el } = run, o = H.ort(), s = t.s[i]; if (!H.frei()) { el.hidden = true; return; }
  if (o !== s[0]) {
    const k = t.s.findIndex((x, j) => j > i && x[0] === o); if (k > 0) { zeige(k); return; } el.hidden = true;
    if (H.blaetter().includes(s[0])) return; // ein weiteres Blatt liegt darüber
    run.weg ||= Date.now(); if (Date.now() - run.weg > 500) { ende(i === t.s.length - 1 || !!s[4]); } return;
  }
  run.weg = 0; const p = document.querySelector('#sheet[open]') || document.body; if (el.parentNode !== p) p.append(el); lage();
}
/** Bildschirmtastatur offen: Platz machen */
const tippt = () => { const v = window.visualViewport; return v && innerHeight - v.height * v.scale > 150 && /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName); };
const rand = () => ({ oben: (document.querySelector('#sheet[open] .bar') || document.querySelector('header')).getBoundingClientRect().bottom, unten: document.querySelector('#sheet[open]') ? innerHeight - 10 : document.querySelector('nav').getBoundingClientRect().top - 8 });
function hin() {
  if (!run) return; const z = ziel(run.t.s[run.i]); if (!z || getComputedStyle(z).position === 'fixed') return; const r = z.getBoundingClientRect(), { oben, unten } = rand(), h = run.el.lastChild.offsetHeight + 24, sicht = r.top >= oben && r.bottom <= unten;
  if (sicht && (unten - r.bottom > h || r.top - oben > h)) return; const c = document.querySelector('#sheet[open]') || document.scrollingElement; c.scrollBy({ top: r.top - oben - 16, behavior: 'instant' });
}
function lage() {
  if (!run || !run.el.parentNode) return; const { el, t, i } = run, s = t.s[i], ring = el.firstChild, tip = el.lastChild; el.hidden = !H.frei() || H.ort() !== s[0] || tippt(); if (el.hidden) return;
  const z = ziel(s), { oben, unten } = rand(), h = tip.offsetHeight; let top = unten - h; ring.hidden = !z;
  if (z) {
    const r = z.getBoundingClientRect(), fest = getComputedStyle(z).position === 'fixed', y1 = fest ? r.top - 6 : Math.max(oben, r.top - 6), y2 = fest ? r.bottom + 6 : Math.min(unten, r.bottom + 6), x1 = Math.max(4, r.left - 6), x2 = Math.min(innerWidth - 4, r.right + 6);
    ring.hidden = y2 - y1 < 12; Object.assign(ring.style, { top: y1 + 'px', left: x1 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px' });
    if (y2 > oben && y2 + 12 + h <= unten) top = y2 + 12; else if (y1 - 12 - h >= oben) top = y1 - 12 - h;
  }
  tip.style.top = Math.max(oben + 4, top) + 'px';
}
