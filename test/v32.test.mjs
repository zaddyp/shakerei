import { BADGES } from '../js/abzeichen.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as D from '../js/data.js';
import * as W from '../js/wissen.js';
import * as P from '../js/promille.js';
import * as X from '../js/listen.js';
import { KAPITEL, BEREICHE, VIDEOS } from '../js/bibel.js';

const H = 36e5, frau = { sex: 'w', kg: 60, cm: 165, age: 35 }, mann = { sex: 'm', kg: 80, cm: 180, age: 35 };

test('Nachschlagewerk: jedes Thema steht genau einmal, Verweise stimmen', () => {
  const all = [...KAPITEL, ...W.TECHNIK].map(k => k[0]), used = BEREICHE.flatMap(b => b[4]);
  assert.deepEqual([...used].sort(), [...all].sort()); assert.equal(new Set(used).size, used.length);
  const ings = new Set(D.INGREDIENTS.map(i => i.id ?? i[0])), tools = new Set(W.GERAET.map(g => g[0]));
  for (const k of KAPITEL) for (const x of k[3]) { for (const id of x.z || []) assert.ok(ings.has(id) && W.WAS[id], `${k[0]}: ${id}`); for (const id of x.g || []) assert.ok(tools.has(id), `${k[0]}: ${id}`); }
  for (const id of Object.keys(VIDEOS)) assert.ok(all.includes(id) || tools.has(id) || D.RECIPES.some(r => r.id === id), id);
});

test('Alkoholrechner: Gramm, Körperwasser und Grenzen', () => {
  assert.ok(Math.abs(P.gramm(300, 5) - 11.8) < .2); assert.ok(Math.abs(P.gramm(100, 12.5) - 9.9) < .2);
  assert.ok(P.wasser(mann) > 40 && P.wasser(mann) < 50); assert.ok(P.wasser(frau) > 27 && P.wasser(frau) < 34);
  const u = P.wasser({ ...mann, sex: '' }); assert.ok(u < P.wasser(mann) && u > P.wasser({ ...mann, sex: 'w' }));
  assert.equal(P.pruefen(frau), ''); assert.match(P.pruefen({ ...frau, age: 16 }), /18/); assert.match(P.pruefen({ kg: 20, cm: 170 }), /Gewicht/); assert.match(P.pruefen({ kg: 70, cm: 17 }), /Grösse/);
});

test('Alkoholrechner: Verlauf bleibt geordnet, endet bei null und reagiert auf die Angaben', () => {
  const t = 1e12, l = [{ at: t, g: 20 }, { at: t + H, g: 20 }], v = P.verlauf(frau, l);
  for (const [, a, b, c] of v.punkte) assert.ok(a >= 0 && a <= b + 1e-9 && b <= c + 1e-9);
  assert.deepEqual(v.punkte.at(-1).slice(1), [0, 0, 0]); assert.ok(v.gipfel[1] > .4 && v.gipfel[1] < 1.2, v.gipfel[1]);
  assert.ok(P.verlauf(mann, l).gipfel[1] < v.gipfel[1]); assert.ok(P.verlauf(frau, l, 'leer').gipfel[1] > v.gipfel[1]);
  assert.ok(v.unter(.5) >= v.gipfel[0] - 2 * H && v.frei > v.unter(.5)); assert.deepEqual(v.jetzt(v.frei + H), [0, 0, 0]);
  assert.equal(P.verlauf(frau, []), null);
});

test('Alkoholrechner: Anteil pro Person', () => {
  const e = { n: 2, g: 40, people: [{ name: 'Anna', n: 1 }, { name: 'Beat', n: 1 }] };
  assert.equal(P.anteil(e, 'Anna'), 20); assert.equal(P.anteil(e, 'Cleo'), 0);
});

test('Excel: Geschenk übersteht Export und Import', () => {
  assert.ok(X.B_HEAD.includes('Geschenk von'));
});

test('Cocktailbilder: keine mitgelieferten Fotos, eigene zählen für die Abzeichen', () => {
  assert.ok(!existsSync(new URL('../fotos', import.meta.url))); const f = id => BADGES.find(b => b.id === id);
  assert.ok(!f('foto').ok({ fotos: 0 }) && f('foto').ok({ fotos: 1 })); assert.ok(!f('galerie').ok({ fotos: 9 }) && f('galerie').ok({ fotos: 10 }));
});

test('Keine Slider-Leisten und keine Wissensbasis mehr in der Oberfläche', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'); assert.ok(!app.includes('Wissensbasis'));
  assert.ok(!/\.chips\{[^}]*overflow-x/.test(readFileSync(new URL('../css/app.css', import.meta.url), 'utf8')));
});

test('Runde: Schätzung ohne Gewicht, breitere Spanne und Wirkung des Essens', () => {
  const t = 1e12, l = [{ at: t, g: 30 }], band = v => Math.max(...v.punkte.map(p => p[3])) - Math.max(...v.punkte.map(p => p[1])), top = (p, e) => P.verlauf(p, l, e).gipfel[1];
  assert.ok(band(P.verlauf({}, l)) > band(P.verlauf({ sex: 'w', statur: 'mittel' }, l)) && band(P.verlauf({ sex: 'w', statur: 'mittel' }, l)) > band(P.verlauf({ sex: 'w', kg: 66, cm: 165 }, l)));
  assert.ok(top({ sex: 'w', statur: 'zierlich' }) > top({ sex: 'm', statur: 'kraeftig' })); assert.equal(P.pruefen({ kg: '', cm: '', age: '' }), '');
  const iss = (art, h = 0) => [{ at: t - h * H, art }]; assert.ok(top(frau, iss('schwer')) < top(frau, iss('apero')) && top(frau, iss('apero')) < top(frau, iss('leer')));
  assert.equal(P.fuellung(t, iss('apero', 3)), null); assert.equal(P.fuellung(t, iss('schwer', 3)), 1); assert.equal(P.fuellung(t, []), null);
  for (const [, a, b, c] of P.verlauf({}, l, []).punkte) assert.ok(a <= b + 1e-9 && b <= c + 1e-9);
});

test('Personen: ohne Angaben Mann mit 80 kg, der vorsichtige Wert deckt auch eine leichte Frau', () => {
  const k = P.koerper({}); assert.deepEqual([k.sex, k.kg, k.cm], ['m', 80, 178]); assert.equal(P.koerper({ sex: 'w' }).kg, 66); assert.equal(P.koerper({ kg: 70 }).kg, 70);
  const l = [{ at: 1e12, g: 40 }], hoch = Math.max(...P.verlauf({}, l).punkte.map(p => p[3])); assert.ok(hoch >= Math.max(...P.verlauf({ sex: 'w', kg: 60, cm: 165 }, l).punkte.map(p => p[3])));
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'); assert.ok(app.includes('function umbenennen') && !app.includes("'readonly'"));
});
test('Tutorials: eindeutig, vollständig und in der Anleitung verlinkt', async () => {
  const T = await import('../js/texte.js'), ids = T.TUTORIALS.map(t => t.id), app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), orte = ['regal', 'cocktails', 'zutaten', 'einkauf', 'trinkbuch', 'mehr'];
  assert.equal(new Set(ids).size, ids.length); const links = T.ANLEITUNG.flatMap(a => a[2] || []); for (const id of links) assert.ok(id === 'uebersicht' || ids.includes(id), id); for (const id of ids) { assert.ok(links.includes(id), 'fehlt in der Anleitung: ' + id); assert.ok(app.includes(`'${id}'`), id); }
  for (const t of T.TUTORIALS) for (const s of t.s) { assert.ok(s[1] && s[2] && s[3], t.id); assert.ok(orte.includes(s[0]) || new RegExp(`\\n  ${s[0]}[(:]|[ ,]${s[0]}: v =>`).test(app), 'unbekannter Ort: ' + s[0]); }
  for (const l of ['en', 'fr']) { const d = { ...(await import(`../js/texte.${l}.js`)).default, ...(await import(`../js/inhalt.${l}.js`)).default }, has = s => assert.ok(d[s] || d[s.replace(/\d[\d.,:’'%]*\d%?|\d%?/g, '#')], `${l}: ${s}`); [...T.TOUR.flatMap(s => s.slice(2)), ...T.TUTORIALS.flatMap(t => [t.t, t.x, ...t.s.flatMap(s => [s[2], s[3]])]), ...T.ANLEITUNG.flatMap(a => [a[0], ...a[1]]), ...T.NEWS.flatMap(n => [n.t, n.x, ...(n.b ? [n.b] : [])]), ...T.VERLAUF.flatMap(v => v.t)].forEach(has); }
});
test('Regaldesigns: jedes gestaltet, gesperrte haben genau ein bestehendes Abzeichen', () => {
  const lies = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), app = lies('js/app.js'), css = lies('css/app.css') + lies('css/regale.css'), R = eval(app.match(/const REGALE = (\[\[[\s\S]*?\]\]);/)[1]), zu = R.filter(r => r[3]).map(r => r[3]);
  assert.equal(R.length, 25); assert.equal(new Set(R.map(r => r[0])).size, 25); assert.equal(new Set(zu).size, zu.length); for (const b of zu) assert.ok(BADGES.some(x => x.id === b), b);
  for (const [id] of R) assert.ok(id === 'bar' || css.includes(`.shelf[data-r=${id}]{`), id);
});
test('Runde: Warnung beim erstmaligen Überschreiten von 0.5 und 0.8, danach nicht nochmals', () => {
  const t = 1e12, d = (g, h = 0) => ({ at: t + h * H, g }), g = (p, l, n) => P.grenze(p, l, n, 'leer');
  assert.equal(g(mann, [], d(10)), null); assert.equal(g(frau, [], d(26)).g, .5); assert.equal(g(frau, [], d(60)).g, .8); assert.equal(g(frau, [], d(60)).sicher, true);
  assert.equal(g(frau, [d(26)], d(3)), null); assert.equal(g(frau, [d(26)], d(26)).g, .8); assert.equal(g(frau, [d(60)], d(20)), null); assert.equal(g(frau, [d(26, -20)], d(26)).g, .5);
  const w = g(frau, [], d(40)); assert.ok(w.unter > t && w.frei > w.unter); assert.ok(g({}, [], d(26)), 'ohne Angaben früher warnen');
});
test('Schlussbilanz: Empfehlungen steigen mit dem Pegel und sind übersetzt', async () => {
  const f = o => P.rat({ wert: 0, hoch: 0, satt: false, getrunken: true, ...o }), alle = [f({ getrunken: false }), f({ wert: .2 }), f({ wert: .6 }), f({ wert: 1 }), f({ wert: 1.6 }), f({ wert: 1.2, hoch: 2.1 })];
  assert.equal(new Set(alle.map(x => x[0])).size, 5); assert.equal(alle[4][0], alle[5][0]); assert.ok(f({ wert: .6, satt: true })[1].length < f({ wert: .6 })[1].length);
  for (const l of ['en', 'fr']) { const x = (await import(`../js/texte.${l}.js`)).default; for (const [a, b] of alle) for (const s of [a, ...b]) assert.ok(x[s], `${l}: ${s}`); }
  assert.equal(P.GETRAENK[0][3], 330); assert.equal(P.GETRAENK[1][3], 100);
});
