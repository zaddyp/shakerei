import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { detect, guideFor, GUIDE, SIGN, pack, unpack } from '../js/geraet.js'; import { VERSION, NEWS, BEDINGUNGEN } from '../js/texte.js'; import { LANGS } from '../js/sprache.js';
const root = new URL('../', import.meta.url), read = f => fs.readFileSync(new URL(f, root), 'utf8');
test('Gerät und Browser erkennen', () => {
  const c = [['(iPhone; CPU iPhone OS 18_7) Version/27.0 Mobile Safari/604.1', 5, 'ios', 'safari27'], ['(iPhone) Version/26.1 Mobile Safari/604.1', 5, 'ios', 'safari26'], ['(iPhone; CPU iPhone OS 17_5) Version/17.5 Safari/604.1', 5, 'ios', 'safari'], ['(iPhone) CriOS/143 Safari/604.1', 5, 'ios', 'chrome'], ['(Macintosh; Intel Mac OS X) Version/27.0 Safari/605', 5, 'ipad', 'safari27'], ['(Macintosh; Intel Mac OS X) Version/27.0 Safari/605', 0, 'mac', 'safari'], ['(Macintosh) Chrome/143 Safari/537 Edg/143', 0, 'mac', 'chrome'], ['(Linux; Android 16) SamsungBrowser/29 Chrome/130 Safari/537', 5, 'android', 'samsung'], ['(Windows NT 10.0) Gecko Firefox/146', 0, 'windows', 'firefox'], ['(Windows NT 10.0) Chrome/143 Safari/537', 0, 'windows', 'chrome']];
  for (const [ua, touch, os, key] of c) { const d = detect(ua, touch); assert.equal(d.os, os, ua); assert.equal(guideFor(d)[0], key, ua); assert.equal(d.app, false, ua); }
  assert.ok(detect('(iPhone) AppleWebKit Mobile/15E148', 5).app, 'Browser in einer anderen App');
  for (const l of Object.values(GUIDE)) for (const [, , steps] of l) for (const [s] of steps) assert.ok(SIGN[s], s);
});
test('Angaben reisen in die installierte App mit', () => {
  const o = { l: 'fr', t: '1', n: 'Zürich «Bar»', i: { sym: 'tiki', bg: 'bernstein', txt: 'é' }, g: 'laden' }; assert.deepEqual(unpack('#' + pack(o)), o); assert.equal(unpack('#start=xx'), null); assert.equal(unpack(''), null);
});
test('Offline-Liste ist vollständig und trägt die Version', () => {
  const sw = read('sw.js'); assert.ok(sw.includes(`'shakerei-${VERSION}'`)); const listed = [...sw.matchAll(/'((?:js|lib|css|icons)\/[^']+)'/g)].map(m => m[1]);
  for (const f of listed) assert.ok(fs.existsSync(new URL(f, root)), f); for (const f of fs.readdirSync(new URL('js/', root))) assert.ok(listed.includes('js/' + f), f);
  const m = JSON.parse(read('manifest.webmanifest')); assert.equal(m.display, 'standalone'); for (const i of m.icons) assert.ok(fs.existsSync(new URL(i.src, root)));
});
test('Englisch und Französisch: Platzhalter stimmen, Bestimmungen und Neuigkeiten sind übersetzt', async () => {
  for (const [l] of LANGS.slice(1)) {
    const d = (await import(`../js/texte.${l}.js`)).default; for (const [k, v] of Object.entries(d)) for (const p of ['#', '{}']) assert.equal(v.split(p).length, k.split(p).length, `${l}: ${k}`);
    const has = s => assert.ok(d[s] || d[s.replace(/\d[\d.,:’'%]*\d%?|\d%?/g, '#')], `${l}: ${s}`); BEDINGUNGEN.flat(3).forEach(has); NEWS.filter(n => VERSION === n.v || VERSION.startsWith(n.v + '.')).forEach(n => { has(n.t); has(n.x); });
  }
});

test('Sprachauswahl: «Weiter» merkt sich die vorgewählte Sprache, Eingerichtete werden nicht nochmals gefragt', () => {
  assert.match(read('js/einstieg.js'), /gnext\(\) \{[^}]*steps\[at\] === 'sprache'\) H\.save\(\{ lang \}\)/);
  assert.match(read('js/app.js'), /!A\.set\.lang && \(A\.set\.setup \|\| A\.set\.terms\)\) host\.save\(\{ lang \}\)/);
});
