// Listen als CSV und Excel schreiben und lesen. Reine Umwandlung, ohne DOM (ausser dem Nachladen der Excel-Bibliothek).
import { INGREDIENTS, UNITS, UNIT_LABEL } from './data.js';
import { guessIng, typicalAbv, typicalLiquid } from './erkennen.js';
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '').trim();
const num = v => { const m = String(v ?? '').replace(/['’\s]/g, '').replace(',', '.').match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN; };
const r1 = x => Math.round(x * 10) / 10;

const cell = v => { let s = v == null ? '' : typeof v === 'number' ? String(v).replace('.', ',') : String(v); if (/^[=+@\t\r-]/.test(s) && typeof v !== 'number') s = "'" + s; return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; // Formeln entschärfen
export const toCsv = rows => '\ufeff' + rows.map(r => r.map(cell).join(';')).join('\r\n') + '\r\n';
export function parseCsv(text) {
  text = text.replace(/^\ufeff/, ''); const head = text.split(/\r?\n/, 1)[0], sep = [';', '\t', ','].sort((a, b) => head.split(b).length - head.split(a).length)[0], rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; } else if (c === '"' && !f) q = true; else if (c === sep) { row.push(f); f = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; } else f += c; }
  if (f || row.length) { row.push(f); rows.push(row); } return rows.filter(r => r.some(x => String(x).trim()));
}

export const B_HEAD = ['Name', 'Zutat', 'Grösse cl', 'Inhalt cl', 'Alkohol %', 'Preis CHF', 'Gekauft am', 'Notiz', 'Link', 'Geschenk von'], R_HEAD = ['Name', 'Zutaten', 'Glas', 'Art', 'Garnitur', 'Zubereitung', 'Notiz'], L_HEAD = ['Datum', 'Zeit', 'Drink', 'Anzahl', 'Wer', 'Alkohol g'];
export function tables({ bottles, recipes, log }, index) {
  const n = id => index.get(id)?.l || '', p = x => String(x).padStart(2, '0');
  return {
    Flaschen: [B_HEAD, ...bottles.map(b => [b.name, n(b.ing), r1(b.size / 10), r1(b.ml / 10), b.abv || '', b.price ?? '', b.bought || '', b.note || '', b.url || '', b.gift ? b.from || 'Geschenk' : ''])],
    Rezepte: [R_HEAD, ...recipes.map(r => [r.name, r.slots.map(s => `${s.n} ${UNIT_LABEL[s.u] || s.u} ${n(s.ing)}${s.opt ? ' (nach Wunsch)' : ''}`).join('; '), r.glass || '', r.method || '', r.garnish || '', r.steps || '', r.note || ''])],
    Trinkbuch: [L_HEAD, ...log.map(e => { const d = new Date(e.at); return [`${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`, `${p(d.getHours())}:${p(d.getMinutes())}`, e.name, e.n, (e.people || []).map(x => x.name).join(', '), e.g ? r1(e.g) : '']; })],
  };
}

const COLS = { name: /^(name|bezeichnung|produkt|artikel|flasche|titel|spirituose|cocktail|drink)/, prod: /^(hersteller|produzent|marke|brand)/, ing: /^(zutat$|kategorie|art$|typ|sorte|gruppe)/, size: /^(grosse|flaschengrosse|volumen|size|liter|cl$|ml$)/, ml: /^(inhalt|noch|rest|fullstand|bestand)/, abv: /^(alkohol|vol|%|abv|prozent)/, price: /^(preis|price|chf|wert)/, bought: /^(gekauft|kaufdatum|datum)/, note: /^(notiz|bemerkung|kommentar)/, url: /^(link|url|webseite)/, from: /^(geschenk|erhalten von)/, slots: /^zutaten/, glass: /^glas/, method: /^(art|methode)/, garnish: /^garnitur/, steps: /^(zubereitung|anleitung)/ };
function read(rows) { // Kopfzeile finden: erste Zeile mit einer Namensspalte und mindestens einer weiteren bekannten Spalte
  for (let i = 0; i < Math.min(rows.length, 12); i++) { const m = {}; rows[i].forEach((h, c) => { const k = norm(h); for (const [f, re] of Object.entries(COLS)) if (re.test(k) && !(f in m)) { m[f] = c; m['h_' + f] = k; if (f !== 'ing' && f !== 'method') break; } }); if ('name' in m && Object.keys(m).length >= 4) return { m, rows: rows.slice(i + 1) }; }
  return null;
}
const volume = (v, head) => { let x = num(v); if (!(x > 0)) return NaN; const t = norm(v) + ' ' + head; if (/\bml\b/.test(t)) return x; if (/\bcl\b/.test(t)) return x * 10; if (/\bdl\b/.test(t)) return x * 100; if (/\bl\b|liter/.test(t) || x <= 5) return x * 1000; return x >= 150 ? x : x * 10; };
const isoDate = v => { if (v instanceof Date && !isNaN(v)) return v.toISOString().slice(0, 10); const s = String(v ?? '').trim(); let m = s.match(/^(\d{4})-(\d\d)-(\d\d)/); if (m) return m[0]; m = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : ''; };
const link = v => { const s = String(v ?? '').trim(); return /^https:\/\/[^\s"<>]+$/.test(s) ? s.slice(0, 500) : ''; };

/** Flaschenliste lesen. Liefert { items, skipped, unsure } oder null, wenn keine Kopfzeile passt. */
export function readBottles(rows, all = INGREDIENTS) {
  const t = read(rows); if (!t || 'slots' in t.m) return null; const by = new Map(all.map(i => [norm(i.l), i])), items = [], skipped = [], unsure = [];
  for (const r of t.rows) {
    const g = k => k in t.m ? r[t.m[k]] : ''; let name = String(g('name') ?? '').trim().slice(0, 80); if (!name) continue; const prod = String(g('prod') ?? '').trim(); if (prod && !norm(name).includes(norm(prod))) name = `${prod} ${name}`.slice(0, 80);
    const kind = String(g('ing') ?? ''); let ing = by.get(norm(kind))?.id; if (!ing) { ing = guessIng(name) || guessIng(kind); if (ing) unsure.push(name); } if (!ing) { skipped.push(name); continue; }
    const inName = name.match(/(\d+(?:[.,]\d+)?) ?(cl|ml|dl)\b/i), size = volume(g('size'), t.m.h_size || '') || (inName ? volume(inName[0], '') : 0) || 700; if (size > 10000) { skipped.push(name); continue; }
    const left = g('ml'), ml = String(left ?? '').trim() === '' ? size : /%/.test(String(left)) ? size * num(left) / 100 : num(left) === 0 ? 0 : volume(left, /cl|ml/.test(t.m.h_ml) ? t.m.h_ml : 'cl'), abv = num(g('abv')), price = num(g('price'));
    items.push({ name, ing, size: r1(size), ml: r1(Math.max(0, Math.min(size, Number.isFinite(ml) ? ml : size))), abv: abv > 0 && abv < 1 ? r1(abv * 100) : abv >= 0 && abv <= 96 ? abv : typicalAbv(all.find(i => i.id === ing)?.g), price: price >= 0 ? price : null, bought: isoDate(g('bought')), note: String(g('note') ?? '').slice(0, 1000), url: link(g('url')), liquid: typicalLiquid(ing), ...(g('from') ? { gift: true, from: String(g('from')).trim().replace(/^Geschenk$/, '').slice(0, 60) } : {}) });
  }
  return { items, skipped, unsure };
}
const UNIT = Object.fromEntries([...Object.entries(UNIT_LABEL).map(([k, l]) => [norm(l).replace(/\.$/, ''), k]), ...Object.keys(UNITS).map(k => [k, k]), ['dashes', 'dash'], ['spritzer', 'dash'], ['stuck', 'stk'], ['blatt', 'blatt']]);
export function readRecipes(rows, all = INGREDIENTS) {
  const t = read(rows); if (!t || !('slots' in t.m)) return null; const by = new Map(all.map(i => [norm(i.l), i.id])), items = [], skipped = [];
  for (const r of t.rows) {
    const g = k => k in t.m ? String(r[t.m[k]] ?? '').trim() : '', name = g('name').slice(0, 80); if (!name) continue; const slots = []; let bad = false;
    for (const p of g('slots').split(/[;\n]/).map(x => x.trim()).filter(Boolean)) { const m = p.match(/^(\d+(?:[.,]\d+)?)\s+(\S+)\s+(.+?)(\s*\(nach Wunsch\))?$/i), u = m && UNIT[norm(m[2]).replace(/\.$/, '')], ing = m && (by.get(norm(m[3])) || guessIng(m[3])); if (!u || !ing) { bad = true; break; } slots.push({ ing, n: num(m[1]), u, ...(m[4] ? { opt: true } : {}) }); }
    if (bad || !slots.length) { skipped.push(name); continue; } items.push({ name, slots, glass: g('glass').slice(0, 60), method: g('method').slice(0, 60), garnish: g('garnish').slice(0, 200), steps: g('steps').slice(0, 3000), note: g('note').slice(0, 1000), sig: false });
  }
  return { items, skipped };
}

let lib; // Excel-Bibliothek erst bei Bedarf laden
export const excel = () => lib ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'lib/xlsx.mini.min.js'; s.onload = () => window.XLSX ? res(window.XLSX) : rej(new Error('Excel nicht verfügbar')); s.onerror = () => { lib = null; rej(new Error('Excel nicht verfügbar')); }; document.head.append(s); });
export async function toXlsx(sheets) { const X = await excel(), wb = X.utils.book_new(); for (const [n, rows] of Object.entries(sheets)) { const ws = X.utils.aoa_to_sheet(rows); ws['!cols'] = rows[0].map((h, i) => ({ wch: Math.min(60, Math.max(8, ...rows.slice(0, 200).map(r => String(r[i] ?? '').length + 1))) })); X.utils.book_append_sheet(wb, ws, n); } return new Blob([X.write(wb, { type: 'array', bookType: 'xlsx' })], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); }
/** Liest CSV oder Excel und liefert eine Liste von Tabellen (Zeilen mit Zellen). */
export async function readTables(file) {
  if (file.size > 12e6) throw new Error('Die Datei ist zu gross.');
  if (/\.(xlsx|xls|xlsm)$/i.test(file.name)) { const X = await excel(), wb = X.read(await file.arrayBuffer(), { cellDates: true }); return wb.SheetNames.map(n => X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: '' }).filter(r => r.some(x => String(x).trim()))); }
  const buf = await file.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { t = new TextDecoder('windows-1252').decode(buf); } return [parseCsv(t)];
}
