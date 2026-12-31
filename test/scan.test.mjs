import test from 'node:test'; import assert from 'node:assert/strict';
import { glatt } from '../js/umriss.js'; import { standard } from '../js/etikett.js'; import { ringThin } from '../js/zuschnitt.js';

test('Umriss: Einschnitte neben dem Etikett werden geschlossen, Hals und Schultern bleiben', () => {
  const r = [...Array(60).fill(10), ...Array(20).fill(0).map((_, i) => 10 + i), ...Array(150).fill(30)], ganz = glatt(r); assert.equal(ganz[30], 10); assert.equal(ganz[65], r[65]);
  const loch = r.map((v, i) => i > 180 && i < 220 ? 23 : v), g = glatt(loch); assert.ok(Math.min(...g.slice(100, 218)) > 27); assert.equal(g[30], 10);
});
test('Etikettformen liegen im Rahmen, Umrisse bleiben klein', () => {
  for (const k of ['rect', 'round', 'bogen', 'oval', 'wappen', 'raute', 'achteck']) { const p = standard(k, [.2, .3, .5, .4], 900, 1200); assert.ok(p.length > 3, k); for (const [x, y] of p) assert.ok(x > .18 && x < .72 && y > .25 && y < .75, `${k} ${x} ${y}`); }
  const kreis = Array.from({ length: 400 }, (_, i) => [.5 + .4 * Math.cos(i / 400 * 2 * Math.PI), .5 + .4 * Math.sin(i / 400 * 2 * Math.PI)]); assert.ok(ringThin(kreis, 900, 900, 1).length <= 60);
});
