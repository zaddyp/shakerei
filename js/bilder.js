// Private Bilddatei: eigene ZIP mit Originalbildern. Bleibt auf dem Gerät (eigene IndexedDB) und geht nie ins Repo.
// Aufbau: bilder.json {"app":"shakerei","art":"bilder","v":1,"name":"…"} und b/<Kennung aus katalog.json>.png|jpg|webp.
// Ohne bilder.json gehen auch lose Bilder, die wie die Flasche heissen, etwa «Campari.jpg».
const words = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'.]/g, '').split(/[^a-z0-9]+/).filter(Boolean), TYPE = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp' };
const LIMIT = { file: 200e6, one: 12e6, count: 3000 };

const inflate = async (u8, max) => { const r = new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), out = []; let n = 0; for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > max) { r.cancel(); throw new Error('Bild zu gross'); } out.push(value); } const all = new Uint8Array(n); let p = 0; for (const c of out) { all.set(c, p); p += c.length; } return all; };
/** Liest eine ZIP. Liefert { name, items: [{ key, type, data }] }; Fremdes darin wird übergangen. */
export async function readZip(buf, title = '') {
  const v = new DataView(buf), u = new Uint8Array(buf), bad = () => new Error('Das ist keine lesbare ZIP-Datei.'); let e = buf.byteLength - 22; if (e < 0) throw bad();
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) { e--; if (e < buf.byteLength - 65600) throw bad(); } if (e < 0) throw bad();
  const n = v.getUint16(e + 10, true); let p = v.getUint32(e + 16, true), name = title; const items = [];
  for (let i = 0; i < n && items.length < LIMIT.count; i++) {
    if (p + 46 > buf.byteLength || v.getUint32(p, true) !== 0x02014b50) throw bad();
    const how = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), full = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), skip = v.getUint16(p + 30, true) + v.getUint16(p + 32, true), at = v.getUint32(p + 42, true), path = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)); p += 46 + nl + skip;
    const m = path.match(/([^/]+)\.(\w+)$/), type = m && TYPE[m[2].toLowerCase()], meta = /(^|\/)bilder\.json$/.test(path); if (/__MACOSX|(^|\/)\./.test(path) || (!type && !meta) || full > LIMIT.one || (how !== 0 && how !== 8)) continue;
    if (at + 30 > buf.byteLength || v.getUint32(at, true) !== 0x04034b50) throw bad(); const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true); let data = u.slice(s, s + size); if (how === 8) data = await inflate(data, LIMIT.one);
    if (meta) { let o; try { o = JSON.parse(new TextDecoder().decode(data)); } catch { continue; } if (o.app && o.app !== 'shakerei') throw new Error('Diese Bilddatei gehört zu einer anderen App.'); if (o.name) name = String(o.name).slice(0, 60); } else items.push({ key: m[1].normalize('NFC'), type, data });
  }
  return { name, items };
}

// Gattungswörter: sagen nichts über die Marke und zählen beim Vergleich kaum
const GEN = /^(original|dry|london|gin|vodka|wodka|rum|ron|whiske?y|irish|scotch|single|malt|blended|bourbon|straight|kentucky|tennessee|tequila|cognac|grappa|absinthe?|williams?|limoncello|sambuca|kirsch|likor|liqueur|amaro|bitters?|orange|years?|old|aperitivo)$/, extra = (x, w) => x.reduce((n, y) => n + (w.includes(y) ? 0 : GEN.test(y) ? .1 : 1), 0);
/** Schlüssel des passenden Bildes: zuerst die Kennung im Verzeichnis, dann der Dateiname. Andere Zahlen (Alter) schliessen aus, eine andere Grösse kommt nur ohne passende zum Zug. */
export function matchKey(b, keys, pool = []) {
  const has = new Set(keys); if (b.id && has.has(b.id)) return b.id; const own = b.url && pool.find(r => r.url === b.url && has.has(r.id)); if (own) return own.id;
  const w = words(b.name), nums = l => l.filter(x => /^\d+$/.test(x)).sort().join(), fits = x => nums(x) === nums(w) && (w.every(y => x.includes(y)) || x.length > 0 && x.every(y => w.includes(y))), diff = x => Math.abs(x.length - w.length); if (!w.length) return null;
  const inPool = new Set(pool.map(r => r.id)), named = keys.filter(k => !inPool.has(k)).map(k => [k, words(k)]).filter(([, x]) => fits(x)).sort((x, y) => diff(x[1]) - diff(y[1]))[0]; if (named) return named[0];
  const plain = w.every(y => GEN.test(y)); // «Grappa» allein bekommt nicht irgendeine Marke
  return pool.filter(r => has.has(r.id) && r.ing === b.ing).map(r => [r.id, words(r.name), r.size === b.size ? 0 : 1]).filter(([, x]) => nums(x) === nums(w) && w.every(y => x.includes(y)) && (!plain || extra(x, w) < 1)).sort((x, y) => x[2] - y[2] || extra(x[1], w) - extra(y[1], w))[0]?.[0] || null;
}

let mem = new Map(), info = null, db = null; export let lasting = true;
const open = () => new Promise((res, rej) => { const r = indexedDB.open('shakerei-bilder', 1); r.onupgradeneeded = () => { r.result.createObjectStore('b'); r.result.createObjectStore('info'); }; r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
const tx = (f, m = 'readwrite') => new Promise((res, rej) => { const t = db.transaction(['b', 'info'], m), q = f(t.objectStore('b'), t.objectStore('info')); t.oncomplete = () => res(q?.result); t.onerror = t.onabort = () => rej(t.error || new Error('Speicher voll')); });
export async function load() { try { db = await open(); info = await tx((b, i) => i.get('info'), 'readonly') || null; const keys = await tx(b => b.getAllKeys(), 'readonly'); mem = new Map(keys.map(k => [k, null])); } catch (e) { console.warn(e); db = null; lasting = false; } }
export const keys = () => [...mem.keys()], state = () => info && { ...info, n: mem.size };
export async function blob(key) { let x = mem.get(key); if (!x && db && mem.has(key)) x = await tx(b => b.get(key), 'readonly'); return x ? new Blob([x.data], { type: x.type }) : null; }
/** Nimmt ZIP-Dateien und lose Bilder entgegen; gleiche Schlüssel werden ersetzt, andere bleiben. */
export async function add(files) {
  const all = []; let name = '';
  for (const f of files) { if (f.size > LIMIT.file) throw new Error('Die Datei ist zu gross.'); const stem = f.name.replace(/\.[^.]+$/, ''), t = TYPE[f.name.split('.').pop().toLowerCase()]; if (t || /^image\//.test(f.type)) all.push({ key: stem.normalize('NFC').slice(0, 120), type: t || f.type, data: new Uint8Array(await f.arrayBuffer()) }); else { const z = await readZip(await f.arrayBuffer(), stem); name = z.name; all.push(...z.items); } }
  if (!all.length) throw new Error('In der Datei sind keine Bilder.'); info = { name: name || info?.name || 'Eigene Bilder', at: Date.now() };
  if (db) try { await tx((b, i) => { for (const x of all) b.put({ type: x.type, data: x.data }, x.key); i.put(info, 'info'); }); for (const x of all) mem.set(x.key, null); return all.length; } catch (e) { console.warn(e); lasting = false; }
  for (const x of all) mem.set(x.key, x); return all.length;
}
export async function clear() { mem = new Map(); info = null; if (db) await tx((b, i) => { b.clear(); i.clear(); }); }
