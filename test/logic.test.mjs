import test from 'node:test';
import assert from 'node:assert/strict';
import { RECIPES, TEMPLATES, INGREDIENTS, SHAPES, DEMO, GROUPS } from '../js/data.js';
import { makeIndex, satisfies, capacity, plan, bottlesFor, grams, num } from '../js/logic.js';

const ix = makeIndex(), P = (...a) => new Set(a), rec = id => RECIPES.find(r => r.id === id);
const B = (id, ing, ml, size = 700, abv = 40) => ({ id, ing, ml, size, abv });

test('Kataloge sind in sich stimmig', () => {
  const ids = new Set(INGREDIENTS.map(i => i.id)), groups = new Set(GROUPS.map(g => g[0])), shapes = new Set(SHAPES.map(s => s[0]));
  assert.equal(ids.size, INGREDIENTS.length); assert.equal(new Set(RECIPES.map(r => r.id)).size, RECIPES.length);
  for (const i of INGREDIENTS) { assert.ok(groups.has(i.g), i.id); if (i.p) assert.ok(ids.has(i.p), i.id); }
  for (const r of RECIPES) for (const s of r.slots) assert.ok(ids.has(s.ing), `${r.id}: ${s.ing}`);
  for (const t of TEMPLATES) { assert.ok(ids.has(t.ing), t.name); assert.ok(shapes.has(t.shape), t.name); for (const k of ['glass', 'liquid', 'label', 'cap']) assert.match(t[k], /^#[0-9a-f]{6}$/, t.name); }
  for (const [n] of DEMO) assert.ok(TEMPLATES.some(t => t.name === n), n);
});
test('Unterart erfüllt Oberbegriff, nicht umgekehrt', () => { assert.ok(satisfies(ix, 'scotch-islay', 'whisky')); assert.ok(!satisfies(ix, 'whisky', 'bourbon')); });
test('Negroni: die knappste Flasche begrenzt', () => {
  const c = capacity(rec('negroni'), [B('g', 'gin', 300), B('c', 'campari', 70), B('v', 'vermouth-red', 750, 750)], P(), ix);
  assert.equal(c.n, 2); assert.equal(rec('negroni').slots[c.limit].ing, 'campari');
});
test('Grössere Menge in der eigenen Variante senkt die Zahl', () => {
  const bs = [B('g', 'gin', 120), B('c', 'campari', 500), B('v', 'vermouth-red', 500)], own = { slots: [{ ing: 'gin', n: 6, u: 'cl' }, ...rec('negroni').slots.slice(1)] };
  assert.equal(capacity(rec('negroni'), bs, P(), ix).n, 4); assert.equal(capacity(own, bs, P(), ix).n, 2);
});
test('Reste werden aus der nächsten Flasche ergänzt, eine feste Flasche nicht', () => {
  const r = { slots: [{ ing: 'gin', n: 4, u: 'cl' }] }, bs = [B('a', 'gin', 30), B('b', 'gin', 700)];
  assert.deepEqual(plan(r, bs, P(), ix).uses.map(u => [u.id, u.ml]), [['a', 30], ['b', 10]]);
  assert.equal(capacity(r, bs, P(), ix, { 0: 'a' }).n, 0); assert.equal(capacity(r, bs, P(), ix, { 0: 'b' }).n, 17);
});
test('Zwei Zeilen teilen sich eine Flasche', () => { const r = { slots: [{ ing: 'rum', n: 3, u: 'cl' }, { ing: 'rum-dark', n: 3, u: 'cl' }] }; assert.equal(capacity(r, [B('d', 'rum-dark', 120)], P(), ix).n, 2); });
test('Vorrat ohne Flasche, optionale Zutaten, leere Flaschen', () => {
  const bs = [B('b', 'bourbon', 450)]; assert.deepEqual(capacity(rec('whiskey-sour'), bs, P('lemon'), ix).missing, [2]); assert.equal(capacity(rec('whiskey-sour'), bs, P('lemon', 'sugar-syrup'), ix).n, 10);
  assert.equal(bottlesFor({ ing: 'gin' }, [B('x', 'gin', 0)], ix).length, 0); assert.equal(capacity({ slots: [{ ing: 'soda', n: 5, u: 'cl' }] }, [], P('soda'), ix).n, Infinity);
});
test('Alkohol und Eingaben', () => { assert.equal(Math.round(grams([{ ml: 40, abv: 40 }])), 13); assert.equal(num('4,5'), 4.5); assert.ok(Number.isNaN(num(''))); });
