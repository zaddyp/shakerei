// Misst Form und Farben aus den Produktbildern und schreibt js/katalog.json.
// Aufruf: node tools/formen.mjs <arbeitsordner von katalog.py>   (braucht Playwright und Chrome, CHROME=/pfad)
// Ins Verzeichnis kommen nur Masse und Farben, nie das Bild oder das Etikett. pic ist nur der Link zum Bild beim Händler.
import fs from 'node:fs'; import http from 'node:http'; import path from 'node:path'; import { createRequire } from 'node:module';
import { guessIng, tidy, typicalAbv, typicalLiquid } from '../js/erkennen.js'; import { INGREDIENTS } from '../js/data.js';
const req = createRequire(process.env.NODE_PATH_PLAYWRIGHT || import.meta.url), { chromium } = req('playwright'), dir = process.argv[2], root = path.resolve(import.meta.dirname, '..');
const rows = JSON.parse(fs.readFileSync(path.join(dir, 'roh.json'), 'utf8')), out = [], skipped = [];
const srv = http.createServer((q, s) => { const u = decodeURIComponent(q.url), f = u.startsWith('/img/') ? path.join(dir, 'img', path.basename(u)) : path.join(root, 'js', path.basename(u)); if (u === '/') return s.end('<!DOCTYPE html>'); if (!fs.existsSync(f)) { s.statusCode = 404; return s.end(); } s.setHeader('Content-Type', f.endsWith('.js') ? 'text/javascript' : 'image/png'); s.end(fs.readFileSync(f)); }).listen(0);
const base = `http://localhost:${srv.address().port}`, br = await chromium.launch({ executablePath: process.env.CHROME || undefined }), page = await br.newPage(); await page.goto(base);
for (const r of rows) {
  const text = [r.name, r.note, r.land].join(' '), own = /^(Manor|Otto's)$/.test(r.src) ? guessIng(r.name) : undefined, ing = own === undefined ? guessIng(text) : own; // die Warengruppe zählt nur, wenn der Name nichts verrät
  let size = r.size; const m = r.name.match(/(\d+(?:[.,]\d+)?) ?(cl|ml)\b/i); if (m) size = Math.round(parseFloat(m[1].replace(',', '.')) * (m[2].toLowerCase() === 'cl' ? 10 : 1));
  if (!ing || r.abv === 0) { skipped.push(`${r.name} (${ing === null ? 'ausgeschlossen' : 'unbekannt'})`); continue; } if (size && size < 200) { skipped.push(r.name + ' (Mini)'); continue; }
  const g = INGREDIENTS.find(i => i.id === ing).g, liq = typicalLiquid(ing);
  const boxed = /don julio.*1942|hors d.?age|adamus/i.test(r.name); // Foto zeigt die Geschenkpackung
  const a = r.file && !boxed ? await page.evaluate(async ([u, h]) => { const { analyse } = await import('/foto.js'), i = new Image(); i.src = u; try { await i.decode(); } catch { return null; } return analyse(i, h); }, ['/img/' + r.id, liq]) : null;
  out.push({ id: r.id, name: tidy(r.name), ing, prod: r.prod || undefined, land: (r.land || '').split(', ').pop().replace('Diverse Länder', '').replace('Vereinigtes Königreich', r.land?.startsWith('Schottland') ? 'Schottland' : 'Vereinigtes Königreich') || undefined, price: r.price, size: size || 700, abv: r.abv || typicalAbv(g), ...(r.abv ? {} : { ca: 1 }), src: r.src, url: r.url, ...(r.img?.startsWith('https://') ? { pic: r.img.includes('api.ottos.ch') ? r.img : r.img.split('?')[0] } : {}), ...(a ? { form: a.form, glass: a.glass, liquid: a.liquid, label: a.label, cap: a.cap } : { liquid: liq }) });
}
await br.close(); srv.close(); out.sort((a, b) => a.name.localeCompare(b.name, 'de'));
fs.writeFileSync(path.join(root, 'js', 'katalog.json'), '[\n' + out.map(x => JSON.stringify(x)).join(',\n') + '\n]\n');
console.log(out.length, 'im Verzeichnis,', out.filter(x => x.form).length, 'mit gemessener Form'); console.log('Weggelassen:', skipped.join('; '));
