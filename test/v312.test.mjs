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
test('Rügen: zählen als geheime Abzeichen, höchste Stufe zählt', () => {
  assert.ok(RUEGEN.every(r => r.x && r.l.length === 3 && r.secret && BADGES.filter(b => b.id === r.id).length === 1)); assert.equal(ruege(.79), undefined); assert.equal(ruege(.8).id, 'pegel1'); assert.equal(ruege(1.3).id, 'pegel2'); assert.equal(ruege(1.99).id, 'pegel3'); assert.equal(ruege(2).id, 'pegel4');
});
test('Rügen: jedes Erreichen rügt, aber nicht doppelt und nicht auf dem Weg nach unten', () => {
  const H = 36e5, bis = t => () => t, ids = x => x.neu.map(([r, w]) => [r.id, w]);
  const a = ruegenAbgleich([['A', .9, bis(2 * H)], ['B', .85, bis(H)], ['C', .2, bis(0)]], [], 0); assert.deepEqual(ids(a), [['pegel1', ['A', 'B']]]);
  assert.equal(ruegenAbgleich([['A', .95, bis(2.1 * H)], ['B', .85, bis(H)]], a.list, 1000).neu.length, 0);
  const b = ruegenAbgleich([['A', 1.3, bis(3 * H)], ['B', .85, bis(H)]], a.list, 1000); assert.deepEqual(ids(b), [['pegel2', ['A']]]); assert.deepEqual(b.list.filter(x => x.name === 'A').map(x => x.id), ['pegel1', 'pegel2']);
  const c = ruegenAbgleich([['A', 1, bis(3 * H)]], b.list, 2 * H); assert.equal(c.neu.length, 0); assert.deepEqual(ids(ruegenAbgleich([['A', 1.25, bis(4 * H)]], c.list, 2.1 * H)), [['pegel2', ['A']]]);
  assert.deepEqual(ids(ruegenAbgleich([['B', .9, bis(9 * H)]], b.list, 5 * H)), [['pegel1', ['B']]]); assert.equal(ruegenAbgleich([['B', .4, bis(0)]], a.list, 1000).list.some(x => x.name === 'B'), false);
});
test('Eis und Rügen sind übersetzt', async () => {
  for (const l of ['en', 'fr']) { const d = { ...(await import(`../js/texte.${l}.js`)).default, ...(await import(`../js/inhalt.${l}.js`)).default }; for (const s of [...EIS.flatMap(e => [e[2], e[3], e[5], e[6], `Schmilzt ${e[4]}`]), ...RUEGEN.flatMap(r => [r.t, r.x, ...r.l]), ...KAPITEL.find(k => k[0] === 'eis')[3].flatMap(x => x.t || x.l || (x.e ? [] : x))]) assert.ok(d[s] || d[s.replace(/\d[\d.,:’'%]*\d%?|\d%?/g, '#')], `${l}: ${s}`); }
});
