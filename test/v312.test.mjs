import test from 'node:test'; import assert from 'node:assert/strict';
import { RECIPES } from '../js/data.js'; import { EIS, eisArt, eisFuer } from '../js/eis.js'; import { DRINKS, stepsOf } from '../js/drinks.js'; import { BADGES, RUEGEN, ruege, ruegenAbgleich } from '../js/abzeichen.js'; import { KAPITEL } from '../js/bibel.js';
const bild = r => ({ glass: r.glass, ice: DRINKS[r.id]?.ice ?? (/Coupette|Martiniglas|Flöte|Henkelglas/.test(r.glass) ? '' : 'cubes'), steps: stepsOf(r) }), R = id => RECIPES.find(r => r.id === id), fuer = id => eisFuer(R(id), bild(R(id)));

test('Eis: jede Art ist beschrieben, jeder Drink bekommt eine bekannte Art', () => {
  assert.equal(EIS.length, 8); for (const e of EIS) { assert.equal(e.length, 7); assert.ok(e.every(Boolean)); assert.match(e[4], /^(langsam|mittelschnell|schnell)$/); }
  for (const r of RECIPES) { const { wahl, mix } = eisFuer(r, bild(r)); assert.equal(new Set(wahl).size, wahl.length); for (const w of [...wahl, mix].filter(Boolean)) assert.ok(eisArt(w), r.id); }
  assert.ok(KAPITEL.find(k => k[0] === 'eis')[3].some(x => x.e));
});
test('Eis: passt zu den Schritten', () => {
  assert.equal(fuer('negroni').wahl[0], 'gross'); assert.equal(fuer('mai-tai').wahl[0], 'crushed'); assert.equal(fuer('highball').wahl[0], 'stange'); assert.equal(fuer('gin-tonic').wahl[0], 'wuerfel');
  assert.deepEqual(fuer('daiquiri'), { wahl: [], mix: 'wuerfel' }); assert.deepEqual(fuer('irish-coffee'), { wahl: [], mix: '' }); assert.equal(eisFuer({ ...R('negroni'), eis: 'kugel' }, bild(R('negroni'))).wahl[0], 'kugel');
  for (const r of RECIPES) if (/crushed ice/i.test(stepsOf(r).join(' ')) && r.method !== 'Gemixt' && r.glass !== 'Coupette') assert.equal(eisFuer(r, bild(r)).wahl[0], 'crushed', r.id);
});
test('Rügen: getrennt von den Abzeichen, höchste Stufe zählt', () => {
  assert.ok(RUEGEN.every(r => r.x && r.l.length === 3 && !BADGES.some(b => b.id === r.id))); assert.equal(ruege(.79), undefined); assert.equal(ruege(.8).id, 'pegel1'); assert.equal(ruege(1.3).id, 'pegel2'); assert.equal(ruege(2).id, 'pegel3');
});
test('Rügen: pro Person und Tag jede Stufe einmal, Zurücknehmen löscht', () => {
  let x = ruegenAbgleich([['A', .9], ['B', .85], ['C', .2]], [], 1); assert.deepEqual(x.neu.map(([r, w]) => [r.id, w]), [['pegel1', ['A', 'B']]]);
  let y = ruegenAbgleich([['A', .95], ['B', 1.6]], x.list, 1); assert.deepEqual(y.neu.map(([r, w]) => [r.id, w]), [['pegel3', ['B']]]);
  assert.equal(ruegenAbgleich([['A', .95], ['B', 1.6]], y.list, 1).neu.length, 0); y = ruegenAbgleich([['A', .5]], x.list, 1); assert.equal(y.list.length, 0); assert.equal(ruegenAbgleich([['A', .9]], x.list, 2).neu.length, 1);
});
test('Eis und Rügen sind übersetzt', async () => {
  for (const l of ['en', 'fr']) { const d = { ...(await import(`../js/texte.${l}.js`)).default, ...(await import(`../js/inhalt.${l}.js`)).default }; for (const s of [...EIS.flatMap(e => [e[2], e[3], e[5], e[6], `Schmilzt ${e[4]}`]), ...RUEGEN.flatMap(r => [r.t, r.x, ...r.l]), ...KAPITEL.find(k => k[0] === 'eis')[3].flatMap(x => x.t || x.l || (x.e ? [] : x))]) assert.ok(d[s] || d[s.replace(/\d[\d.,:’'%]*\d%?|\d%?/g, '#')], `${l}: ${s}`); }
});
