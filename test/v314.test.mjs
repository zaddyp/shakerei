import test from 'node:test'; import assert from 'node:assert/strict';
import { MUSIK, DIENSTE, dienst, songUrl, musikZu } from '../js/musik.js'; import { RECIPES } from '../js/data.js'; import { tasteOf } from '../js/drinks.js'; import { GETRAENK, gramm } from '../js/promille.js';
const alle = MUSIK.flatMap(m => m[3]);
test('Musik: Stimmungen und Titel sind vollständig, kein Titel doppelt', () => {
  for (const m of MUSIK) { assert.equal(m.length, 4); assert.ok(m[3].length >= 6 && m[3].every(s => s.length === 2 && s[0] && s[1]), m[0]); } assert.equal(new Set(alle.map(s => s.join('|'))).size, alle.length); for (const k of ['Jule X', 'JAMAL']) assert.ok(alle.filter(s => s[0] === k).length >= 3);
});
test('Musik: Links führen nur zur Suche der drei Dienste', () => {
  assert.equal(dienst('gibt es nicht')[0], 'spotify'); for (const d of DIENSTE) for (const s of alle) { const u = new URL(songUrl(s, d[0])); assert.match(u.hostname, /^(open\.spotify\.com|music\.apple\.com|www\.youtube\.com)$/); assert.ok(!/[ "<>]/.test(u.href)); }
  assert.equal(songUrl(['Jule X', 'Wieso kompliziert?'], 'spotify'), 'https://open.spotify.com/search/Jule%20X%20Wieso%20kompliziert');
});
test('Musik: jeder Drink bekommt immer denselben Titel, alle Stimmungen kommen vor', () => {
  const z = RECIPES.map(r => musikZu(r, tasteOf(r))); assert.ok(z.every(m => m.song && m.stimmung[3].includes(m.song))); assert.equal(new Set(z.map(m => m.stimmung[0])).size, MUSIK.length); assert.ok(musikZu({ id: 'eigen-1' }, []).song);
});
test('Moscato d’Asti: 1 dl enthält deutlich weniger Alkohol als Wein', () => {
  const g = id => { const x = GETRAENK.find(x => x[0] === id); return gramm(x[3], x[2]); }; assert.ok(g('moscato') > 4 && g('moscato') < 4.6); assert.ok(g('moscato') < g('wein') / 2);
});
