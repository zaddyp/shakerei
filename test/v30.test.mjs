import test from 'node:test'; import assert from 'node:assert/strict';
import { RECIPES, INGREDIENTS } from '../js/data.js'; import { makeIndex } from '../js/logic.js'; import { DRINKS } from '../js/drinks.js';
import { BIBEL, KAPITEL, PASST, VIDEOS, videoUrl } from '../js/bibel.js'; import { ERTRAG, SORTE, stueck, einkauf } from '../js/mengen.js'; import { marke } from '../js/marken.js'; import * as F from '../js/filter.js'; import { WAS, GERAET } from '../js/wissen.js'; import { guessIng } from '../js/erkennen.js';
const index = makeIndex(), R = id => RECIPES.find(r => r.id === id), ids = new Set(INGREDIENTS.map(i => i.id));

test('Jeder Drink steht in der Bibel und hat bekannte Anlässe', () => { for (const r of RECIPES) { const k = BIBEL[r.id] || DRINKS[r.id]; assert.ok(k.v && k.x, r.id); assert.ok(F.passtZu(r).length && F.passtZu(r).every(a => PASST.some(p => p[0] === a)), r.id); for (const s of r.slots) assert.ok(ids.has(s.ing), r.id + ' ' + s.ing); } assert.ok(Object.keys(BIBEL).every(id => R(id))); });
test('Alle Zutaten sind beschrieben, Mengen und Sorten zeigen auf echte Zutaten', () => { for (const i of ids) assert.ok(WAS[i], i); for (const k of [...Object.keys(ERTRAG), ...Object.keys(SORTE)]) assert.ok(ids.has(k), k); });
test('Kapitel und Videos sind vollständig', () => { for (const k of KAPITEL) assert.ok(k[1] && k[2] && k[3].length && GERAET.some(g => g[0] === k[4]), k[0]); for (const l of Object.values(VIDEOS)) for (const v of l) { assert.match(videoUrl(v), /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/); assert.ok(['de', 'en'].includes(v[2])); } });
test('Früchte und Packungen werden sinnvoll gerundet', () => {
  assert.equal(stueck({ ing: 'lime', n: 2, u: 'cl' }), '1 Limette'); assert.equal(stueck({ ing: 'lemon', n: 2, u: 'cl' }), '½ Zitrone'); assert.equal(stueck({ ing: 'gin', n: 2, u: 'cl' }), '');
  assert.equal(einkauf('lime', [[{ n: 2, u: 'cl' }, 6]]).text, '5 Limetten'); assert.deepEqual(einkauf('gin', [[{ n: 5, u: 'cl' }, 20]], 700), { ml: 1000, n: 2, text: '' }); assert.equal(einkauf('tonic', [[{ n: 15, u: 'cl' }, 6]]).n, 5); assert.equal(einkauf('lime', []), null);
});
test('Filter kombiniert Kriterien', () => {
  const f = { ...F.leer(), mit: ['campari'], passt: ['apero'] }, l = RECIPES.filter(r => F.trifft(r, f, index)).map(r => r.id); assert.ok(l.includes('negroni') && !l.includes('daiquiri'));
  assert.ok(RECIPES.filter(r => F.trifft(r, { ...F.leer(), mit: ['rum'] }, index)).some(r => r.id === 'daiquiri')); assert.equal(RECIPES.filter(r => F.ohneAlkohol(r, index)).length, 15);
  assert.ok(!RECIPES.filter(r => F.trifft(r, { ...F.leer(), ohne: ['milch'] }, index)).some(r => r.id === 'brandy-alexander')); assert.equal(RECIPES.filter(r => F.trifft(r, F.leer(), index)).length, RECIPES.length); assert.ok(F.verwandt(R('negroni'), RECIPES).some(r => r.id === 'boulevardier'));
});
test('Bekannte Marken und neue Zutaten werden erkannt', () => { assert.match(marke('Chivas Regal 12 Years').was, /Speyside/); assert.equal(marke('Unbekannter Brand'), null); assert.equal(guessIng('Pimm’s No. 1'.replace('’', "'")), 'pimms'); assert.equal(guessIng('Suze Aperitif'), 'gentian'); assert.equal(guessIng('Chambord'), 'raspberry-liqueur'); assert.equal(guessIng('Bols Blue Curaçao'), 'blue-curacao'); assert.equal(guessIng('Pierre Ferrand Dry Curaçao'), 'curacao'); });
