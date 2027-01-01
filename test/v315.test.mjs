import test from 'node:test'; import assert from 'node:assert/strict';
import { spielraum, zeitFehler, einpassen, mitAnzahl, unterschied, beginn, schluss, RUNDE_MAX } from '../js/runde.js';
const H = 36e5, A = { id: 'a', at: 10 * H, end: 14 * H }, B = { id: 'b', at: 30 * H, end: 33 * H }, C = { id: 'c', at: 50 * H }, alle = [A, B, C], jetzt = 52 * H;
test('Runde: Beginn und Ende bleiben zwischen den Nachbarn', () => {
  assert.deepEqual(spielraum(B, alle, jetzt), [14 * H, 50 * H]); assert.deepEqual(spielraum(C, alle, jetzt), [33 * H, jetzt]); assert.equal(beginn({ at: 5, von: 3 }), 3); assert.equal(schluss(C), 50 * H + RUNDE_MAX);
  assert.equal(zeitFehler(B, 28 * H, 35 * H, alle, jetzt), ''); assert.match(zeitFehler(B, 13 * H, 20 * H, alle, jetzt), /andere Runde/); assert.match(zeitFehler(B, 32 * H, 31 * H, alle, jetzt), /nach dem Beginn/); assert.match(zeitFehler(B, 20 * H, 40 * H, alle, jetzt), /16 Stunden/); assert.match(zeitFehler(B, 30 * H, 60 * H, alle, jetzt), /Zukunft/); assert.match(zeitFehler(B, NaN, 31 * H, alle, jetzt), /Gib Beginn/);
  assert.equal(zeitFehler(C, 48 * H, null, alle, jetzt), ''); assert.match(zeitFehler(C, 32 * H, null, alle, jetzt), /16 Stunden|andere Runde/);
});
test('Runde: ein Nachtrag ausserhalb verlängert sie, aber nicht beliebig', () => {
  assert.deepEqual(einpassen(B, 31 * H, alle, jetzt), { von: 30 * H, end: 33 * H, fehler: '' }); assert.deepEqual(einpassen(B, 35 * H, alle, jetzt), { von: 30 * H, end: 35 * H, fehler: '' }); assert.equal(einpassen(B, 29 * H, alle, jetzt).von, 29 * H);
  assert.equal(einpassen(B, 27 * H, alle, jetzt, 4 * H).von, 30 * H); assert.ok(einpassen(B, 12 * H, alle, jetzt).fehler); assert.ok(einpassen(B, 51 * H, alle, jetzt).fehler);
});
test('Eintrag: neue Anzahl rechnet Alkohol, Flaschen und Personen mit', () => {
  const e = { n: 2, g: 20, uses: [{ id: 'x', ml: 80 }], people: [{ name: 'A', n: 1 }, { name: 'B', n: 1 }] }, f = mitAnzahl(e, 3); assert.equal(f.g, 30); assert.equal(f.uses[0].ml, 120); assert.equal(f.people[0].n, 1.5); assert.equal(mitAnzahl(e, 2), e);
  assert.deepEqual([...unterschied(e, f)], [['x', 40]]); assert.deepEqual([...unterschied(f, e)], [['x', -40]]); assert.equal(unterschied(e, e).size, 0); assert.deepEqual([...unterschied({}, e)], [['x', 80]]);
});
