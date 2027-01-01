import test from 'node:test'; import assert from 'node:assert/strict';
import { SONGS, EIGENE, DIENSTE, dienst, songUrl, songZu } from '../js/musik.js'; import { RECIPES } from '../js/data.js'; import en from '../js/inhalt.en.js'; import fr from '../js/inhalt.fr.js';
const alle = [...Object.values(SONGS), ...EIGENE.map(x => x[1])];
test('Songs: jeder Drink hat genau einen eigenen, keiner kommt doppelt vor', () => {
  assert.deepEqual(Object.keys(SONGS).sort(), RECIPES.map(r => r.id).sort()); assert.equal(new Set(alle.map(s => s.slice(0, 2).join('|'))).size, alle.length);
  for (const s of alle) { assert.ok(s.length === 3 && s.every(Boolean)); assert.ok(s[2].length <= 90 && /\.$/.test(s[2]), s[2]); assert.ok(en[s[2]] && fr[s[2]], s[2]); }
});
test('Songs: Links führen nur zur Suche der drei Dienste', () => {
  assert.equal(dienst('gibt es nicht')[0], 'spotify'); for (const d of DIENSTE) for (const s of alle) { const u = new URL(songUrl(s, d[0])); assert.match(u.hostname, /^(open\.spotify\.com|music\.apple\.com|www\.youtube\.com)$/); assert.ok(!/[ "<>]/.test(u.href)); }
});
test('Songs: eigene Rezepte erhalten einen Song nach ihren Zutaten', () => {
  const z = (...i) => songZu({ id: 'eigen', slots: i.map(ing => ({ ing })) })[0]; assert.equal(z('vodka', 'cream'), 'Sade'); assert.equal(z('gin', 'campari'), 'Nina Simone'); assert.equal(z('rum-white', 'lime'), 'The Paragons'); assert.equal(z('gin', 'tonic'), 'Daft Punk'); assert.equal(z('gin'), 'Earth, Wind & Fire'); assert.ok(songZu({ id: 'x' }));
});
