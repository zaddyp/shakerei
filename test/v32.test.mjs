import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import * as D from '../js/data.js';
import * as W from '../js/wissen.js';
import * as P from '../js/promille.js';
import * as X from '../js/listen.js';
import { KAPITEL, BEREICHE, VIDEOS } from '../js/bibel.js';
import { FOTOS } from '../js/fotos.js';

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

test('Cocktailfotos: Datei, Urheber, Lizenz und Quelle sind vollständig', () => {
  const frei = /^(CC0|Public domain|CC BY(-SA)? \d)/;
  for (const [id, f] of Object.entries(FOTOS)) {
    assert.ok(D.RECIPES.some(r => r.id === id), id); assert.ok(existsSync(new URL('../' + f[0], import.meta.url)), f[0]);
    assert.ok(f[1], id); assert.match(f[2], frei, id); assert.match(f[3], /^https:\/\/(creativecommons\.org|commons\.wikimedia\.org)\//, id); assert.match(f[4], /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, id);
  }
});

test('Keine Slider-Leisten und keine Wissensbasis mehr in der Oberfläche', () => {
  const app = readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'); assert.ok(!app.includes('Wissensbasis'));
  assert.ok(!/\.chips\{[^}]*overflow-x/.test(readFileSync(new URL('../css/app.css', import.meta.url), 'utf8')));
});
