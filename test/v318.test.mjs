import test from 'node:test'; import assert from 'node:assert/strict';
import { rueckblick, drinksVon } from '../js/runde.js';
test('Rückblick: Summen, häufigste Drinks und wer dabei war', () => {
  const H = 36e5, x = rueckblick([{ r: { at: 10 * H, end: 14 * H }, log: [{ name: 'Bier', n: 2 }, { name: 'Negroni', n: 1 }], who: ['A', 'B'] }, { r: { at: 30 * H, von: 29 * H, end: 33 * H }, log: [{ name: 'Negroni', n: 2.5 }], who: ['A'] }]);
  assert.deepEqual(x, { drinks: 5.5, stunden: 8, top: [['Negroni', 3.5], ['Bier', 2]], dabei: [['A', 2], ['B', 1]] }); assert.equal(drinksVon([]), 0); assert.deepEqual(rueckblick([]), { drinks: 0, stunden: 0, top: [], dabei: [] });
});
import * as BU from '../js/buch.js';
test('Trinkbuch: Filter nach Zeit, Personen, Runde und Getränk', () => {
  const t = (...a) => new Date(...a).getTime(), P = (...n) => n.map(name => ({ name, n: 1 })), log = [{ id: 1, at: t(2026, 11, 31, 20), n: 2, recipe: 'negroni', people: P('A', 'B') }, { id: 2, at: t(2026, 11, 31, 12), n: 1, art: 'bier', people: P('B') }, { id: 3, at: t(2026, 10, 5, 20), n: 1, art: 'wein', people: P('A') }, { id: 4, at: t(2025, 11, 31, 20), n: 1, people: [] }], R = [{ id: 'r', at: t(2026, 11, 31, 18), end: t(2027, 0, 1, 1) }], ids = x => BU.filtern(log, { ...BU.leer(), ...x }, R).map(e => e.id);
  assert.deepEqual(ids({}), [1, 2, 3, 4]); assert.deepEqual(ids({ jahr: 2026 }), [1, 2, 3]); assert.deepEqual(ids({ jahr: 2026, monat: 12, tag: 31 }), [1, 2]); assert.deepEqual(ids({ leute: ['A'] }), [1, 3]); assert.deepEqual(ids({ runde: 'r' }), [1]); assert.deepEqual(ids({ runde: 'nein' }), [2, 3, 4]); assert.deepEqual(ids({ art: 'anderes' }), [4]); assert.deepEqual(ids({ art: 'bier', runde: 'ja' }), []);
  assert.equal(BU.teil(log[0], ['A']), 1); assert.equal(BU.teil(log[0], []), 2); assert.deepEqual(BU.zeiten(log, BU.leer()), { jahre: [2026, 2025], jahr: '', monate: [], tage: [] }); assert.deepEqual(BU.zeiten(log, { ...BU.leer(), jahr: 2026, monat: 12 }).tage, [31]);
  let f = BU.waehle(BU.leer(), 'monat', '12', 2026); assert.equal(f.jahr, 2026); f = BU.waehle(f, 'tag', '31'); assert.equal(BU.anzahl(f), 1); f = BU.waehle(f, 'jahr', '2026'); assert.equal(BU.anzahl(f), 0); f = BU.waehle({ ...f, jahr: 2026 }, 'runde', 'r'); assert.equal(f.jahr, ''); assert.deepEqual(BU.waehle(BU.waehle(f, 'leute', 'A'), 'leute', 'A').leute, []);
});
