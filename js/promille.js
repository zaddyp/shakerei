// Alkoholrechner: grobe Schätzung des Blutalkohols. Reine Rechnung ohne DOM, getestet in test/v32.test.mjs.
// Körperwasser nach Watson (Alter, Grösse, Gewicht), Aufnahme verteilt nach dem Trinken, danach gleichmässiger Abbau.
import { ETHANOL } from './logic.js';

/** [Kennung, Name, Volumenprozent, ml pro Glas, übliche Mengen in ml] */
export const GETRAENK = [
  ['bier', 'Bier', 5, 300, [[200, '2 dl'], [300, 'Stange, 3 dl'], [330, 'Flasche, 33 cl'], [500, '5 dl']]],
  ['wein', 'Wein', 12.5, 100, [[100, 'Glas, 1 dl'], [150, '1.5 dl'], [200, '2 dl'], [500, '5 dl']]],
  ['schaum', 'Schaumwein', 12, 100, [[100, 'Glas, 1 dl'], [120, 'Flöte, 12 cl'], [200, 'Piccolo, 20 cl']]],
  ['schnaps', 'Spirituose', 40, 20, [[20, '2 cl'], [40, '4 cl'], [60, '6 cl']]],
  ['likoer', 'Likör', 20, 20, [[20, '2 cl'], [40, '4 cl']]],
  ['anderes', 'Anderes', 5, 200, [[100, '1 dl'], [200, '2 dl'], [330, '33 cl']]],
];
export const EINHEIT = { ml: 1, cl: 10, dl: 100 };
export const TEIL = [[1, 'Ganz'], [.75, '¾'], [.5, 'Halb'], [.25, '¼']];
export const gramm = (ml, abv) => ml * abv / 100 * ETHANOL;

/** Körperwasser in Litern. sex: 'm', 'w' oder leer, dann der Mittelwert */
export function wasser({ sex, kg, cm, age }) {
  const m = 2.447 - .09516 * (age || 40) + .1074 * cm + .3362 * kg, w = -2.097 + .1069 * cm + .2466 * kg; return sex === 'm' ? m : sex === 'w' ? w : (m + w) / 2;
}
/** Fehler in den Angaben als Text, sonst leer */
export function pruefen({ kg, cm, age }) {
  if (!(kg >= 35 && kg <= 250)) return 'Das Gewicht muss zwischen 35 und 250 kg liegen.'; if (!(cm >= 120 && cm <= 230)) return 'Die Grösse muss zwischen 120 und 230 cm liegen.';
  if (age != null && age !== '' && !(age >= 18 && age <= 110)) return 'Der Rechner ist für Erwachsene ab 18 Jahren.'; return '';
}
// [nicht aufgenommener Anteil, Abbau in Promille pro Stunde]: tief, mittel, hoch. DAUER: Minuten bis alles im Blut ist, ebenso
const ANNAHME = { leer: [[.2, .2], [.1, .15], [0, .1]], normal: [[.3, .2], [.2, .15], [.1, .1]] }, DAUER = { leer: [60, 45, 15], normal: [120, 90, 30] }, STEP = 5;

/**
 * drinks: [{at, g}] mit Zeit in ms und Gramm Alkohol. Liefert den Verlauf in Schritten von fünf Minuten:
 * {punkte:[[t, tief, mittel, hoch]], gipfel:[t, Wert], unter(w), jetzt(t), frei} oder null ohne Alkohol.
 */
export function verlauf(person, drinks, essen = 'normal') {
  const l = drinks.filter(d => d.g > 0).sort((a, b) => a.at - b.at); if (!l.length) return null;
  const k = .8 / (1.055 * wasser(person)), ann = ANNAHME[essen] || ANNAHME.normal, dur = (DAUER[essen] || DAUER.normal).map(m => m * 6e4), step = STEP * 6e4, c = [0, 0, 0], t0 = l[0].at, end = l.at(-1).at + dur[0], punkte = [[t0, 0, 0, 0]];
  for (let t = t0 + step; t <= end + 72 * 36e5; t += step) {
    const auf = (d, t, i) => Math.min(1, Math.max(0, (t - d.at) / dur[i])), g = i => l.reduce((s, d) => s + d.g * (auf(d, t, i) - auf(d, t - step, i)), 0);
    ann.forEach(([def, beta], i) => { c[i] = Math.max(0, c[i] + g(i) * (1 - def) * k - beta * STEP / 60); }); punkte.push([t, ...c]); if (t >= end && c[2] === 0) break;
  }
  const gipfel = punkte.reduce((a, p) => p[2] > a[1] ? [p[0], p[2]] : a, [t0, 0]);
  /** Ab wann der vorsichtige (hohe) Wert dauerhaft höchstens w beträgt */
  const unter = w => { let i = punkte.length - 1; while (i > 0 && punkte[i - 1][3] <= w) i--; return punkte[i][0]; };
  const jetzt = t => { if (t < t0 || t > punkte.at(-1)[0]) return [0, 0, 0]; const p = punkte[Math.min(punkte.length - 1, Math.round((t - t0) / step))]; return p.slice(1); };
  return { punkte, gipfel, unter, jetzt, frei: unter(.0001) };
}
/** Anteil einer Person an einem Eintrag im Trinkbuch, in Gramm; 0, wenn sie nicht dabei war */
export function anteil(e, name) { const p = (e.people || []).find(p => p.name === name); return p && e.n ? (e.g || 0) * p.n / e.n : 0; }
