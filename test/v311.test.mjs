import test from 'node:test'; import assert from 'node:assert/strict';
import { RECIPES, INGREDIENTS } from '../js/data.js'; import { DRINKS } from '../js/drinks.js';

test('Drinks und Zutaten sind vollständig übersetzt', async () => {
  for (const l of ['en', 'fr']) {
    const d = { ...(await import(`../js/texte.${l}.js`)).default, ...(await import(`../js/inhalt.${l}.js`)).default }, has = s => !s || d[s] !== undefined || d[s.replace(/\d[\d.,:’'%]*\d%?|\d%?/g, '#')] !== undefined || (s.includes(', ') && s.split(', ').every(has));
    for (const r of RECIPES) { const k = DRINKS[r.id]; for (const s of [k.b, k.v, k.x, ...k.s, ...k.t, r.garnish]) assert.ok(has(s), `${l} ${r.id}: ${s}`); }
    assert.ok(has('Blue Curaçao'));
  }
});
test('Lynchburg Lemonade: Tennessee Whiskey, Orangenlikör, Zitrone und Limonade', () => assert.deepEqual(RECIPES.find(r => r.id === 'lynchburg-lemonade').slots.map(s => s.ing), ['tennessee', 'triple-sec', 'lemon', 'sugar-syrup', 'lemonade']));
