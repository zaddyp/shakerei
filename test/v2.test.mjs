import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs';
import { INGREDIENTS, RECIPES, TEMPLATES } from '../js/data.js'; import { makeIndex } from '../js/logic.js'; import { guessIng, tidy } from '../js/erkennen.js';
import * as X from '../js/listen.js'; import { fromGalaxus, priceFor } from '../js/verzeichnis.js'; import { BADGES } from '../js/abzeichen.js'; import * as T from '../js/texte.js'; import { appSvg, SYM, BG } from '../js/symbol.js';
const kat = JSON.parse(fs.readFileSync(new URL('../js/katalog.json', import.meta.url))), ids = new Set(INGREDIENTS.map(i => i.id)), ix = makeIndex();
test('Händlerverzeichnis ist vollständig und plausibel', () => {
  assert.ok(kat.length > 150); assert.equal(new Set(kat.map(r => r.id)).size, kat.length);
  for (const r of kat) { assert.ok(ids.has(r.ing), r.name); assert.ok(r.name && r.price > 0 && r.size >= 200 && r.size <= 5000 && r.abv > 0 && r.abv < 96, r.name); assert.match(r.url, /^https:\/\//); if (r.form) { assert.equal(r.form.p.length, 40); assert.match(r.glass, /^#[0-9a-f]{6}$/); } assert.ok(!('img' in r) && !('desc' in r)); }
});
test('Namen werden der richtigen Zutat zugeordnet', () => { for (const [n, i] of [['Tanqueray London Dry Gin', 'gin'], ['Bulleit Frontier Whisky', 'bourbon'], ['Martini Extra Dry', 'vermouth-dry'], ['Seedlip alkoholfrei', null], ['Laphroaig 10 Years', 'scotch-islay'], ['Schraubenzieher', undefined]]) assert.equal(guessIng(n), i, n); assert.equal(tidy('Dry Gin Knut Hansen 50 cl'), 'Knut Hansen Dry Gin'); });
test('Galaxus-Antwort wird übernommen, Fremdes nicht', () => {
  const p = { products: [{ id: 1, name: 'London Dry', brand: 'Tanqueray', properties: '1 x 70 cl', productType: 'Gin', priceIfAvailable: { amountInclusive: 25.5, currency: 'CHF' }, pageUrl: 'https://www.galaxus.ch/de/p/1?utm=x', previewImage: { url: 'https://www.galaxus.ch/i/1?u=1' } }, { id: 2, name: 'Gin', brand: 'X', properties: '6 x 70 cl', productType: 'Gin' }, { id: 3, name: 'Toaster', brand: 'Y', properties: '', productType: 'Toaster' }, { id: 4, name: 'Gin', brand: 'Z', productType: 'Gin', pageUrl: 'javascript:alert(1)' }] };
  const r = fromGalaxus(JSON.stringify(p)); assert.deepEqual(r.map(x => x.id), ['gx-1', 'gx-4']); assert.equal(r[0].name, 'Tanqueray London Dry'); assert.equal(r[0].size, 700); assert.equal(r[0].price, 25.5); assert.equal(r[0].url, 'https://www.galaxus.ch/de/p/1'); assert.equal(r[1].url, ''); assert.equal(r[0].pic, 'https://www.galaxus.ch/i/1'); assert.deepEqual(fromGalaxus(null), []);
});
test('CSV: hin und zurück, auch mit Strichpunkt, Anführungszeichen und Formel', () => {
  const b = [{ name: 'A; "B" Gin', ing: 'gin', size: 700, ml: 350, abv: 43.1, price: 39.9, bought: '2026-01-02', note: '=1+1', url: 'https://x.ch/a' }], csv = X.toCsv(X.tables({ bottles: b, recipes: [], log: [] }, ix).Flaschen); assert.ok(!/;=1/.test(csv));
  const r = X.readBottles(X.parseCsv(csv)); assert.equal(r.items.length, 1); const i = r.items[0]; assert.deepEqual([i.name, i.ing, i.size, i.ml, i.abv, i.price, i.bought, i.url], ['A; "B" Gin', 'gin', 700, 350, 43.1, 39.9, '2026-01-02', 'https://x.ch/a']);
});
test('Leere Flasche bleibt leer, Einheiten werden erkannt', () => {
  const r = X.readBottles([['Artikel', 'Volumen', 'Inhalt', 'Preis'], ['Campari', '0.7 l', 0, "1'020.50"], ['Aperol 100 cl', '', '', ''], ['Nichts', '', '', '']]); assert.deepEqual(r.items.map(i => [i.size, i.ml, i.price]), [[700, 0, 1020.5], [1000, 1000, null]]); assert.deepEqual(r.skipped, ['Nichts']); assert.equal(X.readBottles([['foo', 'bar'], ['a', 'b']]), null);
});
test('Alle Rezepte überstehen Export und Import', () => { const t = X.tables({ bottles: [], recipes: RECIPES, log: [] }, ix).Rezepte, r = X.readRecipes(X.parseCsv(X.toCsv(t))); assert.deepEqual(r.skipped, []); assert.deepEqual(r.items.map(x => x.slots), RECIPES.map(x => x.slots)); assert.equal(X.readBottles(t), null); });
test('Richtpreis nur bei gleichem Produkt und gleicher Grösse', () => { const p = [...TEMPLATES, ...kat]; assert.equal(priceFor({ name: 'Laphroaig 10', ing: 'scotch-islay', size: 700 }, p).price, 56.7); assert.ok(priceFor({ name: 'Chartreuse verte', ing: 'chartreuse-green', size: 700 }, p)); assert.equal(priceFor({ name: 'Laphroaig 25', ing: 'scotch-islay', size: 700 }, p), null); assert.equal(priceFor({ name: 'Campari', ing: 'campari', size: 123 }, p), null); });
test('Abzeichen: leer gibt keines, Texte und Icons sind vollständig', () => {
  const x = { bottles: [], live: [], log: [], own: [], value: 0, possible: 0, groups: new Set(), people: 0, done: {} }; assert.equal(BADGES.filter(b => b.ok(x)).length, 0); assert.equal(new Set(BADGES.map(b => b.id)).size, BADGES.length);
  assert.ok(T.NEWS.some(n => T.VERSION === n.v || T.VERSION.startsWith(n.v + '.'))); assert.equal(T.VERLAUF[0].v, T.VERSION); const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'); for (const k of Object.keys(T.INFO)) assert.ok(app.includes(`'${k}'`), 'Info ohne Knopf: ' + k);
  for (const s of SYM) for (const b of BG) assert.ok(!/undefined|NaN/.test(appSvg({ sym: s[0], bg: b[0], lab: 'name' }, 'Bar <x>')));
});
import { readZip, matchKey } from '../js/bilder.js'; import { execFileSync } from 'node:child_process';
test('Private Bilddatei: ZIP mit und ohne Kompression, Fremdes bleibt draussen', async () => {
  for (const mode of ['ZIP_STORED', 'ZIP_DEFLATED']) {
    const b = execFileSync('python3', ['-c', `import zipfile,io,sys\nf=io.BytesIO()\nwith zipfile.ZipFile(f,"w",zipfile.${mode}) as z:\n z.writestr("bilder.json",'{"app":"shakerei","name":"Test"}');z.writestr("b/mp-1.png","PNG"*50);z.writestr("Höhe 10.jpg","J");z.writestr("__MACOSX/b/x.png","n");z.writestr("a.exe","n")\nsys.stdout.buffer.write(f.getvalue())`]), r = await readZip(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
    assert.equal(r.name, 'Test'); assert.deepEqual(r.items.map(x => [x.key, x.type, x.data.length]), [['mp-1', 'image/png', 150], ['Höhe 10', 'image/jpeg', 1]]);
  }
  await assert.rejects(readZip(new ArrayBuffer(50))); await assert.rejects(readZip(new ArrayBuffer(3)));
});
test('Bilder finden die richtige Flasche', () => {
  const pool = [{ id: 'mp-1', name: 'Lagavulin 16 Years Islay', ing: 'scotch-islay', size: 700, url: 'https://a.ch/1' }, { id: 'mp-2', name: 'Lagavulin 8 Years Islay', ing: 'scotch-islay', size: 700, url: 'https://a.ch/2' }], keys = ['mp-1', 'mp-2', 'Campari', 'Laphroaig 10'], B = (name, o = {}) => ({ name, ing: 'scotch-islay', size: 700, ...o });
  assert.equal(matchKey(B('Meine', { url: 'https://a.ch/2' }), keys, pool), 'mp-2'); assert.equal(matchKey(B('Lagavulin 16'), keys, pool), 'mp-1'); assert.equal(matchKey(B('Lagavulin 12'), keys, pool), null); assert.equal(matchKey(B('Campari Bitter', { ing: 'campari' }), keys, pool), 'Campari'); assert.equal(matchKey(B('Laphroaig 25'), keys, pool), null); assert.equal(matchKey(B('Gin', { ing: 'gin' }), keys, pool), null);
});
test('Bilder: andere Grösse als Ersatz, Gattungswort allein trifft keine Marke', () => {
  const pool = [{ id: 'a', name: 'Campari', ing: 'campari', size: 1000 }, { id: 'b', name: 'Jameson Black Barrel', ing: 'irish', size: 700 }, { id: 'c', name: 'Jameson Irish Whisky', ing: 'irish', size: 700 }, { id: 'd', name: 'Berta Bimba Grappa', ing: 'grappa', size: 700 }], keys = ['a', 'b', 'c', 'd'], m = (name, ing) => matchKey({ name, ing, size: 700 }, keys, pool);
  assert.equal(m('Campari', 'campari'), 'a'); assert.equal(m('Jameson', 'irish'), 'c'); assert.equal(m('Grappa', 'grappa'), null); assert.equal(m('Berta Grappa', 'grappa'), 'd');
});
test('Jedes Regaldesign hat ein Aussehen, die Einkaufsliste steht bei den Zutaten', () => {
  const app = fs.readFileSync(new URL('../js/app.js', import.meta.url), 'utf8'), css = fs.readFileSync(new URL('../css/app.css', import.meta.url), 'utf8');
  for (const id of ['vitrine', 'schrank', 'kabinett', 'keller', 'marmor']) { assert.ok(app.includes(id), id); assert.ok(css.includes(`.shelf[data-r=${id}]`), id); }
  assert.equal(app.split('shopping()').length, 3);
});
