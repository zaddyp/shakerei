import test from 'node:test'; import assert from 'node:assert/strict';
import { RECIPES } from '../js/data.js'; import { DRINKS, stepsOf } from '../js/drinks.js'; import { eisFuer, eisOrte, eisSchritt, eisArt } from '../js/eis.js';
test('Zaddys Amaretto Sour: Orangensaft und wenig Zitrone, ohne Sirup und Eiweiss', () => {
  const s = RECIPES.find(r => r.id === 'amaretto-orange').slots; assert.deepEqual(s.map(x => [x.ing, x.n, x.u]), [['amaretto', 10, 'cl'], ['orange-juice', 5, 'cl'], ['lemon', 1, 'spritzer']]);
});
const fuer = id => { const r = RECIPES.find(x => x.id === id), steps = stepsOf(r), ez = eisFuer(r, { glass: r.glass, ice: DRINKS[id].ice ?? (/Coupette|Martiniglas|Flöte|Henkelglas/.test(r.glass) ? '' : 'cubes'), steps }); return [steps, ez, ez.wahl[0]]; };
test('Eis im Rezept: Ort und Art stehen bei den Zutaten', () => {
  const o = id => eisOrte(...fuer(id)).map(x => x.join(': '));
  assert.deepEqual(o('mai-tai'), ['crushed: Fürs Glas', 'wuerfel: Zum Schütteln']); assert.deepEqual(o('negroni'), ['gross: Fürs Glas']); assert.deepEqual(o('boulevardier'), ['gross: Fürs Glas', 'wuerfel: Zum Rühren']);
  assert.deepEqual(o('daiquiri'), ['wuerfel: Zum Schütteln']); assert.deepEqual(o('whiskey-sour'), ['wuerfel: Fürs Glas und zum Schütteln']); assert.deepEqual(o('pina-colada'), ['crushed: Für den Mixer']); assert.deepEqual(o('bellini'), []); assert.deepEqual(o('caipirinha'), ['cracked: Fürs Glas']); assert.deepEqual(o('gin-tonic'), ['stange: Fürs Glas']);
  for (const r of RECIPES) { const [steps, ez, id] = fuer(r.id), orte = eisOrte(steps, ez, id), ids = orte.map(x => x[0]); assert.equal(!!(id || ez.mix), orte.length > 0, r.id); for (const s of steps) { const k = eisSchritt(s, ez, id); if (k) { assert.ok(eisArt(k)); assert.ok(ids.includes(k), `${r.id}: ${s}`); } } if (orte.length) assert.ok(steps.some(s => eisSchritt(s, ez, id)), r.id); }
});
test('Eis im Schritt: nur wo Eis gebraucht wird', () => {
  const ez = { wahl: ['gross'], mix: 'wuerfel' }, e = s => eisSchritt(s, ez, 'gross');
  assert.equal(e('Zuerst alles ohne Eis schütteln.'), ''); assert.equal(e('Gin über das Eis giessen.'), ''); assert.equal(e('Coupette 10 Minuten ins Tiefkühlfach stellen oder mit Eis vorkühlen.'), ''); assert.equal(e('Mit Eiweiss schütteln.'), ''); assert.equal(e('Rührglas mit Eis füllen.'), 'wuerfel'); assert.equal(e('Tumbler mit Eis füllen.'), 'gross');
});
test('Spritzer: eigene Einheit, übersteht Liste und zeigt keine Fruchtmenge', async () => {
  const { UNITS, UNIT_LABEL } = await import('../js/data.js'), { stueck } = await import('../js/mengen.js'); assert.equal(UNIT_LABEL.spritzer, 'Spritzer'); assert.ok(UNITS.spritzer > 0); assert.equal(stueck({ ing: 'lemon', n: 1, u: 'spritzer' }), '');
});
