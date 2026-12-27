import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { RECIPES, INGREDIENTS, GLASSES } from '../js/data.js'; import { DRINKS, stepsOf, toolsOf } from '../js/drinks.js'; import * as W from '../js/wissen.js';

test('Jeder Drink hat Beschrieb, Geschmack, Schritte und Farben', () => { for (const r of RECIPES) { const d = DRINKS[r.id]; assert.ok(d, r.id); assert.ok(d.b.length > 100 && d.t.length >= 2 && d.s.length >= 3 && d.c.length === 2, r.id); assert.ok(d.c.every(c => /^#[0-9a-f]{6}$/.test(c)), r.id); } assert.equal(Object.keys(DRINKS).length, RECIPES.length); });
test('Eigene Schritte werden zeilenweise gelesen', () => assert.deepEqual(stepsOf({ id: 'x', steps: '1. Eis\n\n2) Gin\nRühren' }), ['Eis', 'Gin', 'Rühren']));
test('Wissensbasis deckt Zutaten, Gläser und Werkzeuge ab', () => {
  for (const i of INGREDIENTS) assert.equal(W.WAS[i.id]?.length, 3, i.id); for (const g of GLASSES) assert.ok(W.GLAS[g], g); const ids = new Set(W.GERAET.map(g => g[0]));
  for (const t of W.TECHNIK) assert.ok(ids.has(t[4]), t[0]); for (const r of RECIPES) for (const t of toolsOf(r)) assert.ok(ids.has(t), t);
  const all = ['wissen', 'drinks', 'texte'].map(f => fs.readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8')).join(''); assert.ok(!all.includes('ß')); });
test('Messbecher: Inhalt, übliche Masse und Paare', () => {
  assert.ok(Math.abs(W.inhalt({ s: 'zylinder', d: 4, h: 3 }) - 37.7) < .1); assert.ok(Math.abs(W.inhalt({ s: 'kugel', d: 4, h: 2 }) - 16.76) < .1); assert.equal(Math.round(W.inhalt({ s: 'konisch', d: 4.4, e: 1.9, h: 5 })), 41);
  assert.equal(W.naechstes(31).ml, 30); assert.equal(W.naechstes(120), null); assert.deepEqual(W.paar(43, 21), [20, 40]); assert.deepEqual(W.paar(14.5, 30), [15, 30]); assert.equal(W.paar(40, 5), null); });
test('Rezeptmengen mit dem eigenen Becher', () => {
  assert.deepEqual(W.abmessen(60, [40, 20]), [[1, 40], [1, 20]]); assert.deepEqual(W.abmessen(45, [30, 15]), [[1, 30], [1, 15]]); assert.deepEqual(W.abmessen(15, [30]), [[.5, 30]]); assert.deepEqual(W.abmessen(50, [40, 20]), [[1, 40], [.5, 20]]); assert.equal(W.abmessen(22, [40, 20]), null); assert.equal(W.abmessen(30, []), null); assert.equal(W.abmessen(0, [30]), null); });
