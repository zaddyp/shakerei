// Speicher. In claude.ai: Datenbank des Artifacts, auf allen Geräten gleich. Sonst: IndexedDB im Browser.
// Ein Dokument pro Eintrag. Änderungen erscheinen sofort und werden bei einem Fehler zurückgenommen.
export const COLLS = ['bottles', 'recipes', 'people', 'log', 'pantry', 'ingredients', 'meta', 'sources'];
const EXTRA = new Set(['meta', 'sources']); // fehlen sie einmal, soll das Regal trotzdem aufgehen

const base = {}, pending = {}; // zuletzt gespeicherter Stand / noch nicht bestätigte Schreibvorgänge
for (const c of COLLS) { base[c] = new Map(); pending[c] = new Map(); }
let backend = null, assets = null, onChange = () => {}, onError = () => {};
export let kind = 'local';

export function list(c) {
  const m = new Map(base[c]);
  for (const [id, p] of pending[c]) p.v === null ? m.delete(id) : m.set(id, p.v);
  return [...m].map(([id, d]) => ({ ...d, id }));
}
export const get = (c, id) => { const p = pending[c].get(id); const d = p ? p.v : base[c].get(id); return d ? { ...d, id } : null; };
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

const plain = o => { const c = JSON.parse(JSON.stringify(o)); delete c.id; return c; };
const chains = new Map();
/** Schreibt nacheinander pro Dokument; v === null löscht. */
function write(c, id, v) {
  const token = { v }; pending[c].set(id, token); onChange();
  const key = c + '/' + id, prev = chains.get(key) || Promise.resolve();
  const run = prev.catch(() => {}).then(async () => {
    try { await (v === null ? backend.del(c, id) : backend.set(c, id, v)); v === null ? base[c].delete(id) : base[c].set(id, v); }
    catch (e) { console.warn(e); onError(e); throw e; }
    finally { if (pending[c].get(id) === token) pending[c].delete(id); onChange(); }
  });
  chains.set(key, run); run.finally(() => { if (chains.get(key) === run) chains.delete(key); }).catch(() => {});
  return run;
}
export const put = (c, o) => { const id = o.id || uid(); return write(c, id, plain(o)).then(() => id); };
export const del = (c, id) => write(c, id, null);

// ---------- IndexedDB ----------
function idb() {
  return new Promise((res, rej) => { const r = indexedDB.open('schnapsregal', 2); r.onupgradeneeded = () => COLLS.forEach(c => { if (!r.result.objectStoreNames.contains(c)) r.result.createObjectStore(c); }); r.onblocked = () => rej(new Error('Schliesse die App in anderen Tabs und lade neu.')); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
}
async function local() {
  const db = await idb(); const tx = (c, m, f) => new Promise((res, rej) => { const t = db.transaction(c, m), q = f(t.objectStore(c)); t.oncomplete = () => res(q.result); t.onerror = t.onabort = () => rej(t.error); });
  for (const c of COLLS) { const keys = await tx(c, 'readonly', s => s.getAllKeys()), vals = await tx(c, 'readonly', s => s.getAll()); base[c] = new Map(keys.map((k, i) => [k, vals[i]])); }
  return { set: (c, id, v) => tx(c, 'readwrite', s => s.put(v, id)), del: (c, id) => tx(c, 'readwrite', s => s.delete(id)) };
}

// ---------- claude.ai ----------
async function cloud(db) {
  await Promise.all(COLLS.map(c => new Promise((res, rej) => {
    let first = true;
    db.collection(c).onSnapshot(s => {
      if (s.metadata?.fromCache && !s.docs.length) return; // leerer Zwischenspeicher heisst nicht «nichts gespeichert»
      base[c] = new Map(s.docs.map(d => [d.id, { ...d.data() }])); if (first) { first = false; res(); } else onChange();
    }, e => { if (first && EXTRA.has(c)) { console.warn(e); res(); } else if (first) rej(e); else onError(e); });
  })));
  return { set: (c, id, v) => db.collection(c).doc(id).set(v), del: (c, id) => db.collection(c).doc(id).delete() };
}
const limit = (p, ms) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('Zeitüberschreitung')), ms))]);

export async function open(change, error) {
  if (window.claude?.use) {
    kind = 'cloud';
    const db = await limit(window.claude.use('db'), 20000); if (!db) throw new Error('Die Datenbank ist in dieser Ansicht nicht verfügbar.');
    backend = await limit(cloud(db), 20000); window.claude.use('assets').then(a => { assets = a; }).catch(() => {});
  } else backend = await local();
  onChange = change; onError = error;
}

/** Etikettbild (Canvas, höchstens 640 px) ablegen; liefert die URL für das Dokument. */
export async function savePhoto(canvas) {
  if (kind === 'local') return canvas.toDataURL('image/jpeg', .85);
  if (!assets) throw new Error('Foto-Ablage nicht verfügbar');
  const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', .88)); return '/_blob/' + (await assets.upload(blob)).id;
}
/** Etikettbild für die Sicherung als Text; in Claude liegt es sonst nur als interne Adresse vor. */
export async function inlinePhoto(url) {
  if (!String(url).startsWith('/_blob/')) return url;
  try { const r = await fetch(url); if (!r.ok) return ''; const b = await r.blob(); return await new Promise((res, rej) => { const f = new FileReader(); f.onload = () => res(f.result); f.onerror = rej; f.readAsDataURL(b); }); } catch (e) { console.warn(e); return ''; }
}
/** Etikettbild aus einer Sicherung übernehmen */
export async function takePhoto(url) {
  if (kind === 'local') return /^data:image\//.test(url) ? url : ''; if (!/^data:image\/(png|jpeg|webp);/.test(url) || !assets) return '';
  try { const i = new Image(); i.src = url; await i.decode(); const c = document.createElement('canvas'), k = Math.min(1, 1280 / Math.max(i.width, i.height)); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return await savePhoto(c); } catch (e) { console.warn(e); return ''; }
}
export async function dropPhoto(url) { if (assets && String(url).startsWith('/_blob/')) try { await assets.delete(url.slice(7)); } catch (e) { console.warn(e); } }

/** Datei anbieten: in claude.ai über die Download-Funktion, sonst als normaler Download. data: Blob oder Text */
export async function saveFile(name, data, type = 'application/json') {
  if (!(data instanceof Blob)) data = new Blob([data], { type });
  if (kind === 'cloud') { const d = await window.claude.use('downloads'); if (!d) throw new Error('Speichern ist hier nicht möglich.'); return d.save({ filename: name, data }); }
  const file = new File([data], name, { type: data.type || type });
  if (navigator.maxTouchPoints > 1 && navigator.canShare?.({ files: [file] })) { try { return await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') throw Object.assign(e, { code: 'declined' }); console.warn(e); } } // iPhone, iPad, Android: «In Dateien sichern»
  const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e5); // Safari fragt zuerst nach, die Adresse muss bis dahin gültig bleiben
}
