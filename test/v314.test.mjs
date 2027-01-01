import test from 'node:test'; import assert from 'node:assert/strict';
import { GETRAENK, gramm } from '../js/promille.js';
test('Moscato d’Asti: 1 dl enthält deutlich weniger Alkohol als Wein', () => {
  const g = id => { const x = GETRAENK.find(x => x[0] === id); return gramm(x[3], x[2]); }; assert.ok(g('moscato') > 4 && g('moscato') < 4.6); assert.ok(g('moscato') < g('wein') / 2);
});
