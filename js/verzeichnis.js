// Flaschenverzeichnis: mitgelieferter Stand der Händler, eigene Listen und Live-Suche bei Galaxus über den Claude-Connector.
import { guessIng, typicalAbv, typicalLiquid } from './erkennen.js';
export const STAND = '27. Dezember 2026', SERVER = 'Galaxus Search MCP';
let rows = null, loading = null;
export const load = () => loading ||= fetch('js/katalog.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(x => (rows = x)).catch(e => { console.warn(e); loading = null; return (rows = []); });
export const all = () => rows || [];
let mcp; const use = () => mcp ||= (window.claude?.use ? Promise.race([window.claude.use('mcp'), new Promise(r => setTimeout(() => r(null), 15000))]).catch(() => null) : Promise.resolve(null));
export const possible = () => !!window.claude?.use;

/** Antwort von Galaxus in Verzeichniszeilen umwandeln; getrennt, damit testbar. */
export function fromGalaxus(payload, groupOf = () => 'spirit') {
  const o = typeof payload === 'string' ? JSON.parse(payload) : payload, out = [];
  for (const p of Array.isArray(o?.products) ? o.products : []) {
    const brand = String(p.brand || '').trim(), n = String(p.name || '').trim(), name = (n.toLowerCase().includes(brand.toLowerCase()) ? n : `${brand} ${n}`).trim().slice(0, 80), m = String(p.properties || '').match(/(\d+)\s*x\s*(\d+(?:[.,]\d+)?)\s*(cl|ml|l)\b/i);
    const ing = guessIng(`${name} ${p.productType || ''}`); if (!name || !ing || (m && +m[1] !== 1)) continue; const size = m ? parseFloat(m[2].replace(',', '.')) * { cl: 10, ml: 1, l: 1000 }[m[3].toLowerCase()] : 700, price = p.priceIfAvailable?.currency === 'CHF' ? +p.priceIfAvailable.amountInclusive : NaN;
    let url = ''; try { const u = new URL(p.pageUrl); if (u.protocol === 'https:' && /(^|\.)galaxus\.ch$/.test(u.hostname)) url = u.origin + u.pathname; } catch { /* ohne Link */ }
    let pic = ''; try { const u = new URL(p.previewImage?.url); if (u.protocol === 'https:' && /(^|\.)galaxus\.ch$/.test(u.hostname)) pic = u.origin + u.pathname; } catch { /* ohne Bild */ }
    out.push({ id: 'gx-' + String(p.id).replace(/[^\w-]/g, ''), name, ing, size, abv: typicalAbv(groupOf(ing)), ca: 1, price: price > 0 ? price : null, url, ...(pic ? { pic } : {}), src: 'Galaxus', liquid: typicalLiquid(ing) });
  }
  return out;
}
export async function galaxus(query, groupOf) {
  const m = await use(); if (!m) throw Object.assign(new Error('Die Live-Suche ist in dieser Ansicht nicht verfügbar.'), { code: 'none' });
  const r = await m.callTool(SERVER, 'search_products', { query, language: 'de', first: 20, agentInfo: 'Artifact' });
  let p = r?.payload; if (p == null) p = r?.content?.find(c => c.type === 'text')?.text; return fromGalaxus(p, groupOf);
}
export const why = e => ({ server_not_connected: 'Galaxus ist in Claude nicht verbunden. Verbinde den Connector «Galaxus Search MCP» in den Claude-Einstellungen und versuche es nochmals.', none: e.message }[e?.code] || 'Galaxus antwortet gerade nicht. Versuche es später nochmals.');

const words = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'.]/g, '').split(/[^a-z0-9]+/).filter(w => w && !/^(years?|jahre|old|yo)$/.test(w));
/** Richtpreis für eine Flasche: gleiche Zutat, gleiche Grösse, alle Wörter des Namens kommen vor und keine andere Jahresangabe. */
export function priceFor(b, pool) {
  const w = words(b.name), nums = l => l.filter(x => /^\d+$/.test(x)).join(), hits = pool.filter(r => r.price > 0 && r.ing === b.ing && r.size === b.size && (x => w.every(y => x.includes(y)) && nums(x) === nums(w))(words(r.name)));
  return hits.sort((x, y) => words(x.name).length - words(y.name).length || x.price - y.price)[0] || null;
}
