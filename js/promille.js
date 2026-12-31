// Alkoholrechner: grobe Schätzung des Blutalkohols. Reine Rechnung ohne DOM, getestet in test/v32.test.mjs.
// Körperwasser nach Watson (Alter, Grösse, Gewicht), Aufnahme verteilt nach dem Trinken, danach gleichmässiger Abbau.
import { ETHANOL } from './logic.js';

/** [Kennung, Name, Volumenprozent, ml pro Glas, übliche Mengen in ml] */
export const GETRAENK = [ // Bier und Wein haben keine Flasche im Regal
  ['bier', 'Bier', 5, 330, [[200, '2 dl'], [300, 'Stange, 3 dl'], [330, 'Flasche, 3.3 dl'], [500, '5 dl']]],
  ['wein', 'Wein', 12.5, 100, [[100, 'Glas, 1 dl'], [150, '1.5 dl'], [200, '2 dl'], [750, 'Flasche, 7.5 dl']]],
  ['moscato', 'Moscato d’Asti', 5.5, 100, [[100, 'Glas, 1 dl'], [150, '1.5 dl'], [200, '2 dl'], [750, 'Flasche, 7.5 dl']]], // DOCG erlaubt 4.5 bis 6.5 %
];
/** [Kennung, Name, Beispiele, wie stark sie bremst (0 bis 1), wirkt so viele Stunden] */
export const SPEISE = [
  ['apero', 'Apéro', 'Chips, Nüsse, Oliven', .35, 2], ['snack', 'Snack', 'Sandwich, Wienerli, Pommes', .5, 2], ['leicht', 'Leichte Speise', 'Salat, Suppe, Sushi', .6, 3],
  ['schwer', 'Schwere Speise', 'Fondue, Pasta, Burger, Braten', 1, 4], ['dessert', 'Dessert', 'Kuchen, Glace, Käse', .4, 2], ['leer', 'Leerer Magen', 'Seit Stunden nichts gegessen', 0, 3],
];
/** [Kennung, Name, kg Frau, kg Mann]: Annahmen, wenn das Gewicht fehlt */
export const STATUR = [['zierlich', 'Zierlich', 52, 65], ['mittel', 'Mittel', 66, 80], ['kraeftig', 'Kräftig', 85, 105]];
export const gramm = (ml, abv) => ml * abv / 100 * ETHANOL;

/** Körperwasser in Litern. sex: 'm', 'w' oder leer, dann der Mittelwert */
export function wasser({ sex, kg, cm, age }) {
  const m = 2.447 - .09516 * (age || 40) + .1074 * cm + .3362 * kg, w = -2.097 + .1069 * cm + .2466 * kg; return sex === 'm' ? m : sex === 'w' ? w : (m + w) / 2;
}
/**
 * Ergänzt fehlende Angaben: Mann, 80 kg, 178 cm oder Frau, 66 kg, 165 cm. streu: um wie viel das Körperwasser höher sein kann,
 * wenig: um wie viel tiefer. Ohne Geschlecht reicht es weiter hinunter, damit der hohe Wert auch für eine Frau noch stimmt.
 */
export function koerper(p) {
  const da = x => x != null && x !== '', mix = (w, m) => p.sex === 'w' ? w : m, st = STATUR.find(s => s[0] === p.statur) || STATUR[1];
  const streu = da(p.kg) ? 0 : p.statur ? .1 : .18;
  return { sex: p.sex === 'w' ? 'w' : 'm', age: p.age, kg: da(p.kg) ? p.kg : mix(st[2], st[3]), cm: da(p.cm) ? p.cm : mix(165, 178), streu, wenig: streu + (p.sex ? 0 : .16) };
}
/** Fehler in den Angaben als Text, sonst leer */
export function pruefen({ kg, cm, age }) {
  const da = x => x != null && x !== ''; if (da(kg) && !(kg >= 35 && kg <= 250)) return 'Das Gewicht muss zwischen 35 und 250 kg liegen.'; if (da(cm) && !(cm >= 120 && cm <= 230)) return 'Die Grösse muss zwischen 120 und 230 cm liegen.';
  if (age != null && age !== '' && !(age >= 18 && age <= 110)) return 'Der Rechner ist für Erwachsene ab 18 Jahren.'; return '';
}
// Nicht aufgenommener Anteil und Minuten bis alles im Blut ist, je tief, mittel, hoch. Abbau in Promille pro Stunde.
const LEER = [[.2, .1, 0], [60, 45, 15]], VOLL = [[.3, .2, .1], [120, 90, 30]], ABBAU = [.2, .15, .1], STEP = 5;
/** Wie stark die letzte Mahlzeit bremst; null, wenn nichts erfasst ist */
export function fuellung(at, essen) { const l = essen.map(s => [s, SPEISE.find(x => x[0] === s.art)]).filter(([s, x]) => x && s.at <= at + 18e5 && s.at >= at - x[4] * 36e5); return l.length ? Math.max(...l.map(x => x[1][3])) : null; }
/** Ohne Angabe zum Essen bleibt beides möglich, die Spanne wird breiter */
const magen = f => [0, 1].map(k => LEER[k].map((a, i) => f == null ? [VOLL[k][0], (LEER[k][1] + VOLL[k][1]) / 2, LEER[k][2]][i] : a + (VOLL[k][i] - a) * f));

/**
 * drinks: [{at, g}] mit Zeit in ms und Gramm Alkohol. essen: 'normal', 'leer' oder Speisen als [{at, art}].
 * Liefert den Verlauf in Schritten von fünf Minuten:
 * {punkte:[[t, tief, mittel, hoch]], gipfel:[t, Wert], unter(w), jetzt(t), frei} oder null ohne Alkohol.
 */
export function verlauf(person, drinks, essen = 'normal') {
  const l = drinks.filter(d => d.g > 0).sort((a, b) => a.at - b.at).map(d => { const [weg, dur] = magen(Array.isArray(essen) ? fuellung(d.at, essen) : essen === 'leer' ? 0 : 1); return { ...d, weg, dur: dur.map(m => m * 6e4) }; }); if (!l.length) return null;
  const p = koerper(person), k = [1 + p.streu, 1, 1 - p.wenig].map(x => .8 / (1.055 * wasser(p) * x)), step = STEP * 6e4, c = [0, 0, 0], t0 = l[0].at, end = Math.max(...l.map(d => d.at + d.dur[0])), punkte = [[t0, 0, 0, 0]];
  for (let t = t0 + step; t <= end + 72 * 36e5; t += step) {
    const auf = (d, t, i) => Math.min(1, Math.max(0, (t - d.at) / d.dur[i])), g = i => l.reduce((s, d) => s + d.g * (1 - d.weg[i]) * (auf(d, t, i) - auf(d, t - step, i)), 0);
    ABBAU.forEach((beta, i) => { c[i] = Math.max(0, c[i] + g(i) * k[i] - beta * STEP / 60); }); punkte.push([t, ...c]); if (t >= end && c[2] === 0) break;
  }
  const gipfel = punkte.reduce((a, p) => p[2] > a[1] ? [p[0], p[2]] : a, [t0, 0]);
  /** Ab wann der vorsichtige (hohe) Wert dauerhaft höchstens w beträgt */
  const unter = w => { let i = punkte.length - 1; while (i > 0 && punkte[i - 1][3] <= w) i--; return punkte[i][0]; };
  const jetzt = t => { if (t < t0 || t > punkte.at(-1)[0]) return [0, 0, 0]; const p = punkte[Math.min(punkte.length - 1, Math.round((t - t0) / step))]; return p.slice(1); };
  return { punkte, gipfel, unter, jetzt, frei: unter(.0001) };
}
/** Anteil einer Person an einem Eintrag im Trinkbuch, in Gramm; 0, wenn sie nicht dabei war */
export function anteil(e, name) { const p = (e.people || []).find(p => p.name === name); return p && e.n ? (e.g || 0) * p.n / e.n : 0; }

/** Grenzen am Steuer in der Schweiz: ab 0.5 Promille verboten, ab 0.8 Promille gilt die Menge als qualifiziert */
export const GRENZEN = [.5, .8];
/**
 * Bringt der neue Drink die Person erstmals über eine Grenze? Gerechnet wird vorsichtig, mit dem hohen Wert der Spanne.
 * Liefert die höchste neu überschrittene Grenze: {g, sicher, unter, frei}, sonst null. sicher: auch der mittlere Wert liegt darüber.
 */
export function grenze(person, drinks, neu, essen = 'normal') {
  const top = (c, k) => c ? Math.max(0, ...c.punkte.filter(p => p[0] >= neu.at).map(p => p[k])) : 0, vor = verlauf(person, drinks, essen), nach = verlauf(person, [...drinks, neu], essen);
  const h0 = top(vor, 3), h1 = top(nach, 3), g = GRENZEN.filter(w => h0 < w && h1 >= w).at(-1); return g ? { g, sicher: top(nach, 2) >= g, unter: nach.unter(.5), frei: nach.frei } : null;
}
/** Was nach der Runde gut tut: [Titel, Tipps]. wert: mittlere Schätzung jetzt oder was noch kommt, hoch: im ungünstigen Fall */
export function rat({ wert, hoch, satt, getrunken }) {
  const essen = satt ? [] : ['Iss noch etwas Einfaches, zum Beispiel Brot oder eine Suppe.'];
  if (!getrunken && wert < .05) return ['Alles gut', ['Ein Glas Wasser vor dem Schlafen tut trotzdem gut.']];
  if (wert >= 1.5 || hoch >= 2) return ['Nicht allein lassen', ['Heute keinen Alkohol mehr.', 'Wasser nur in kleinen Schlucken und nur, solange die Person ganz wach ist.', 'Eine warme Bouillon oder ein Elektrolytgetränk, wenn ihr nicht übel ist.', 'Jemand bleibt dabei, auch beim Schlafen. Am besten in Seitenlage.']];
  if (wert >= .8) return ['Kein Alkohol mehr, viel trinken', ['Trink in der nächsten Stunde einen halben Liter Wasser, in kleinen Schlucken.', 'Eine warme Bouillon oder ein Elektrolytgetränk gibt Flüssigkeit und Salz zurück.', ...essen, 'Geh nicht allein nach Hause.']];
  if (wert >= .5) return ['Viel Wasser und etwas Salziges', ['Trink zwei bis drei Gläser Wasser und stell eines ans Bett.', 'Eine warme Bouillon gibt Flüssigkeit und Salz zurück.', ...essen]];
  return ['Wasser trinken', ['Trink ein bis zwei Gläser Wasser, bevor du schlafen gehst.', ...essen]];
}
