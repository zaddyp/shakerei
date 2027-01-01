import * as D from './data.js';
import * as L from './logic.js';
import * as S from './store.js';
import * as V from './verzeichnis.js';
import * as X from './listen.js';
import * as B from './bilder.js';
import * as T from './texte.js';
import * as I from './symbol.js';
import { BADGES, RUEGEN, ruegenAbgleich, badgeSvg } from './abzeichen.js';
import { EIS, eisArt, eisFuer, eisOrte, eisSchritt } from './eis.js';
import * as Z from './runde.js'; import * as BU from './buch.js';
import { DIENSTE, dienst, songUrl, songZu } from './musik.js';
import { crop } from './foto.js';
import * as SC from './scan.js';
import { typicalLiquid } from './erkennen.js';
import * as W from './wissen.js';
import { drinkLook } from './drink3d.js';
import { stepsOf, descOf, tasteOf, toolsOf } from './drinks.js';
import * as G from './geraet.js';
import * as E from './einstieg.js';
import * as U from './tutorial.js';
import { LANGS, lang, locale, setLang, tr } from './sprache.js';
import { BIBEL, KAPITEL, BEREICHE, PASST, VIDEOS, videoUrl, suchUrl } from './bibel.js';
import { ERTRAG, SORTE, stueck, einkauf } from './mengen.js';
import { marke } from './marken.js';
import * as F from './filter.js';
import { DRINKS } from './drinks.js';
import * as P from './promille.js';
import { Stage, thumb, zutatLook, CUTS } from './bottle3d.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const APP = 'Shakerei', TITLES = { regal: APP, cocktails: 'Cocktails', zutaten: 'Zutaten', trinkbuch: 'Barbuch', mehr: 'Mehr' };
const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const GLAS = 'M4 4h16l-8 9zM12 13v7M8 20h8', BLATT = 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19l8-8', LENK = 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18zM12 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4zM3.200 10.500l6.900 1M20.800 10.500l-6.900 1M12 14v7', STIFT = 'M4 20l4-1L19 8l-3-3L5 16zM14 7l3 3', MOEBEL = 'M4 3h16v17H4zM4 11h16M7 20v2M17 20v2M8 11V7h2v4M14 11V6h2v5M8 20v-5h3v5', PIN = 'M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7', GRUPPE = 'M12 8a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0zM2 20c0-4 3-6 6.500-6s6.500 2 6.500 6M16 5a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.700 3.500 5.500', TELLER = 'M5 3v6a2 2 0 0 0 4 0V3M7 3v18M17 3c-2 1-3 4-3 7v3h3v8z', CAM = 'M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z', TRASH = 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', CART = 'M3 4h3l2.5 11h9L20 8H7M10 20h.01M17 20h.01', CHECK = 'M5 12l5 5 9-10', PLUS = 'M12 6v12M6 12h12', NEXT = 'M9 5l7 7-7 7', FILTER = 'M4 6h16M7 12h10M10 18h4', CROSS = 'M7 7l10 10M17 7L7 17', PLAY = 'M8 5l11 7-11 7z', STAR = 'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z', GIFT = 'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-5 0-5-4-3-4s3 4 3 4c0 0 1-4 3-4s2 4-3 4z', BOOK = 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9h6M9 13h6', LUPE = 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5', HEART = 'M12 20s-7.500-4.700-7.500-10.200A4.200 4.200 0 0 1 12 7.200a4.200 4.200 0 0 1 7.500 2.600C19.500 15.300 12 20 12 20z';
/** Kategorien im Reiter «Zutaten»: Kürzel, Name auf der Kachel, Gruppen, Bild */
const SEGS = [['spirit', 'Spirituosen', ['spirit'], 'gin'], ['liqueur', 'Liköre', ['liqueur'], 'amaretto'], ['bitter', 'Bitter und Wermut', ['bitter', 'wine'], 'campari'], ['mixer', 'Filler und Säfte', ['mixer'], 'orange-juice'], ['sweet', 'Sirup und Süsses', ['sweet'], 'grenadine'], ['fresh', 'Frisches', ['fresh'], 'lime'], ['herb', 'Kräuter und Beeren', ['herb'], 'mint'], ['spice', 'Gewürze und mehr', ['spice', 'other'], 'star-anise']];

// ---------- Zustand ----------
const ui = { tab: 'regal', q: {}, grp: '', sort: 'group', empties: false, cf: 'alle', such: false, zl: false, zs: 'spirit', zf: 'alle', bf: BU.leer(), bn: 60, fl: F.leer() }, openInfo = new Set();
try { Object.assign(ui, JSON.parse(localStorage.getItem('sr_ui') || '{}'), { q: {} }); } catch { /* ohne Merkhilfe */ }
const saveUi = () => { try { localStorage.setItem('sr_ui', JSON.stringify({ tab: ui.tab, sort: ui.sort })); } catch { /* egal */ } };
let ready = false, stack = [], stage = null, draft = null, shot = null, gx = null, listFile = null;
const A = {}; // abgeleitete Daten, nach jeder Änderung neu

function derive() {
  A.bottles = S.list('bottles'); A.live = A.bottles.filter(b => !b.gone && b.ml > 0);
  A.custom = S.list('ingredients'); A.index = L.makeIndex(A.custom); A.ings = [...A.index.values()];
  A.pantryDocs = new Map(S.list('pantry').map(p => [p.id, p])); A.pantry = new Set([...A.pantryDocs.values()].filter(p => p.have).map(p => p.id));
  A.have = new Set(A.pantry); for (const id of A.pantry) for (let p = A.index.get(id)?.p, n = 0; p && n < 8; p = A.index.get(p)?.p, n++) A.have.add(p); // Indian Tonic gilt auch als Tonic
  A.log = S.list('log').sort((a, b) => b.at - a.at); A.meta = Object.fromEntries(S.list('meta').map(m => [m.id, m])); A.set = A.meta.settings || {}; A.favs = new Set(A.meta.favs?.ids || []); A.aus = new Set(A.set.aus || []);
  const old = new Map(S.list('people').map(p => [p.id, p.name])); for (const e of A.log) e.people = (e.people || []).map(p => ({ ...p, name: old.get(p.id) || p.name || 'Jemand' })); // Personen aus Version 1
  const seen = new Map(); for (const n of [...(runde()?.who || []), ...A.log.flatMap(e => e.people.map(p => p.name)), ...old.values(), ...personen().map(p => p.name)]) if (!istGast(n) && !seen.has(norm(n))) seen.set(norm(n), n); A.people = [...seen.values()];
  A.recipes = [...S.list('recipes').map(r => ({ ...r, own: true, slots: Array.isArray(r.slots) ? r.slots : [] })), ...D.RECIPES].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  A.cap = new Map(A.recipes.map(r => [r.id, L.capacity(r, A.bottles, A.have, A.index)]));
  A.recipes.sort((a, b) => (A.cap.get(b.id).n > 0) - (A.cap.get(a.id).n > 0) || A.favs.has(b.id) - A.favs.has(a.id)); // mögliche zuerst, dann Lieblinge, sonst alphabetisch
  A.name = A.set.name || APP;
}
const recipe = id => A.recipes.find(r => r.id === id), bottle = id => A.bottles.find(b => b.id === id);
const fr = n => 'CHF ' + Math.round(n).toLocaleString('de-CH'), chf = n => 'CHF ' + n.toLocaleString('de-CH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), worth = b => (b.price || 0) * Math.min(1, b.ml / b.size);
const setMeta = (id, ch) => save(S.put('meta', { ...(S.get('meta', id) || {}), ...ch, id }));
const ingName = id => A.index.get(id)?.l || 'Unbekannte Zutat';
const amount = s => ['stk', 'blatt'].includes(s.u) ? `${L.fmtN(s.n)} ${D.UNIT_LABEL[s.u]}` : `${L.fmtN(s.n)} ${D.UNIT_LABEL[s.u] || s.u}`;
const capText = c => c.n === Infinity ? '∞' : c.n >= 99 ? '99+' : String(c.n);
const fmtDay = t => new Date(t).toLocaleDateString(locale(), { weekday: 'short', day: 'numeric', month: 'long', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
const fmtTime = t => new Date(t).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
const localIso = t => { const d = new Date(t), p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
/** Zeitfeld: ohne eigene Wahl steht die aktuelle Zeit da und läuft mit */
const jetzt = at => at ? `value="${esc(at)}"` : `value="${localIso(Date.now())}" data-now`;
setInterval(() => document.querySelectorAll('input[data-now]').forEach(e => { if (e !== document.activeElement) e.value = localIso(Date.now()); }), 15000);
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');
const hit = (q, ...t) => { q = norm(q).trim(); return !q || q.split(/\s+/).every(w => norm(t.join(' ')).includes(w) || (lang !== 'de' && norm(t.map(x => { x = String(x ?? ''); const y = tr(x); return y === x ? x.split(', ').map(tr).join(' ') : y; }).join(' ')).includes(w))); };

// ---------- Kleine Helfer ----------
let toastT;
function toast(msg, act, fn) { const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s); if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { t.classList.remove('on'); fn(); }; t.append(b); } ($('#gate[open]') || ($('#sheet').open ? $('#sheet') : document.body)).append(t); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 7000 : 3200); }
const ask = (msg, ok = 'Löschen', html) => new Promise(res => { const d = $('#ask'); d.classList.toggle('warnbox', !!html); if (html) $('#askmsg').innerHTML = msg; else $('#askmsg').textContent = msg; $('#askyes').textContent = ok; const done = v => { d.close(); res(v); }; $('#askyes').onclick = () => done(true); $('#askno').onclick = () => done(false); d.oncancel = () => res(false); d.showModal(); d.scrollTop = 0; });
const img = (b, extra = '') => `<img data-thumb="${esc(b.id)}" alt="" ${extra}>`;
const zimg = id => `<img data-zutat="${esc(id)}" alt="">`;
const look = id => { const i = A.index.get(id); return zutatLook(i || { id, l: id, g: 'other' }, typicalLiquid(id), D.TEMPLATES.find(t => t.ing === id)?.shape); };
const eisZu = r => eisFuer(r, { ...drinkLook(r, typicalLiquid), steps: stepsOf(r) }), dlook = (r, eis) => { const l = drinkLook(r, typicalLiquid), id = eis || eisZu(r).wahl[0]; return id && eisArt(id) ? { ...l, ice: eisArt(id)[1] } : l; }, pic = (kind, id) => `<img data-${kind}="${esc(id)}" alt="">`;
const shapeLook = shape => { const d = draft || {}; return { glass: d.glass, liquid: d.liquid, label: d.label, cap: d.cap, name: '', abv: 0, size: 700, ml: 520, shape, ...(shape === 'foto' ? { form: d.form, cut: d.cut } : {}) }; };
function paint(root) {
  root.querySelectorAll('img[data-thumb]').forEach(i => { const b = bottle(i.dataset.thumb); if (b) thumb(i, b); });
  for (const [sel, f] of [['drink', id => ({ drink: dlook(recipe(id)) })], ['tool', tool => ({ tool })], ['glas', glass => ({ drink: { glass, empty: 1 } })], ['bar', id => ({ drink: BAR[id] })]]) root.querySelectorAll(`img[data-${sel}]`).forEach(i => { i.classList.add('sq'); thumb(i, f(i.dataset[sel])); });
  root.querySelectorAll('img[data-shape]').forEach(i => thumb(i, shapeLook(i.dataset.shape)));
  root.querySelectorAll('img[data-form]').forEach(i => { i.classList.add('sq'); thumb(i, { tool: { id: 'messbecher', a: FORM_MASS[i.dataset.form] } }); });
  root.querySelectorAll('img[data-dir]').forEach(i => { const x = dirRow(i.dataset.dir); if (x) thumb(i, dirLook(x)); });
  root.querySelectorAll('img[data-zutat]').forEach(i => { const z = look(i.dataset.zutat); i.classList.toggle('sq', !z.shape); thumb(i, z); });
}
/** Überschrift mit kleinem «i», das den Text darunter ein- und ausblendet */
const info = k => `<button type="button" class="i" data-act="info" data-id="${k}" aria-label="Erklärung anzeigen" aria-expanded="${openInfo.has(k)}">i</button>`, note = k => `<p class="note" data-note="${k}" ${openInfo.has(k) ? '' : 'hidden'}>${esc(T.INFO[k])}</p>`;
const head = (t, k, tag = 'h2') => `<${tag} class="hd">${t}${info(k)}</${tag}>${note(k)}`;
const https = u => /^https:\/\/[^\s"<>]+$/.test(u || '') ? u : '';
const chip = (act, id, label, on) => `<button class="chip" data-act="${act}" data-id="${esc(id)}" aria-pressed="${!!on}">${esc(label)}</button>`;
const search = ph => `<input type="search" id="q" placeholder="${ph}" aria-label="${ph}" value="${esc(ui.q[ui.tab] || '')}">`;
const options = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('');
const ingOptions = sel => D.GROUPS.map(([g, l]) => `<optgroup label="${l}">${options(A.ings.filter(i => i.g === g).sort((a, b) => a.l.localeCompare(b.l, 'de')).map(i => [i.id, i.l]), sel)}</optgroup>`).join('');
const save = p => p.catch(() => { /* Meldung kommt aus dem Speicher */ });

// ---------- Seiten ----------
function render() {
  if (!ready) return; derive();
  if (!TITLES[ui.tab]) ui.tab = 'regal'; theme(); document.title = A.name; $('#title').textContent = ui.tab === 'regal' ? A.name : TITLES[ui.tab]; $('#fab').hidden = ui.tab === 'trinkbuch' || ui.tab === 'mehr' || (ui.tab === 'regal' && !A.bottles.length) || (ui.tab === 'zutaten' && ui.zl);
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.id === ui.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const m = $('#main'); if (m.dataset.tab !== ui.tab || !$('#body')) { m.dataset.tab = ui.tab; m.innerHTML = `${ui.tab === 'trinkbuch' || ui.tab === 'mehr' ? '' : `<div class="tools">${search({ regal: 'Flasche suchen', cocktails: 'Cocktail oder Zutat suchen', zutaten: 'Zutat suchen' }[ui.tab])}</div>`}<div id="body"></div>`; }
  $('#body').innerHTML = PAGES[ui.tab](); if ($('.tools')) $('.tools').hidden = (ui.tab === 'regal' && (!A.bottles.length || !(ui.such || ui.q.regal))) || (ui.tab === 'zutaten' && (ui.zl || !(ui.such || ui.q.zutaten)));
  const hk = ui.tab === 'regal' ? `${A.bottles.length ? `<button class="round" data-act="suche" aria-label="Flasche suchen" aria-expanded="${!$('.tools').hidden}">${icon(LUPE)}</button>` : ''}<button class="round" data-act="sheet" data-id="regale" aria-label="Regaldesign wählen">${icon(MOEBEL)}</button>` : ui.tab === 'zutaten' && !ui.zl ? `<button class="round" data-act="suche" aria-label="Zutat suchen" aria-expanded="${!$('.tools').hidden}">${icon(LUPE)}</button>` : ''; if ($('#hact').dataset.h !== hk) { $('#hact').dataset.h = hk; $('#hact').innerHTML = hk; }
  pille(); fillRow(); paint(m); empties(); badges();
}
/** Läuft eine Runde, führt ein Knopf von jeder Seite dorthin zurück */
function pille() { const R = runde(); let b = $('#pille'); if (!R || ui.tab === 'regal') { b?.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'pille'; b.dataset.act = 'zurrunde'; $('#fab').after(b); } const h = `${icon(GRUPPE)}<span>Runde</span>`; if (b.dataset.h !== h) { b.dataset.h = h; b.innerHTML = h; } }
const theme = () => { const m = A.set.theme; m === 'light' || m === 'dark' ? document.documentElement.dataset.mode = m : delete document.documentElement.dataset.mode; };
function fillRow() { document.querySelectorAll('.boards').forEach(fill1); }
function fill1(g) { g.querySelectorAll('.pad').forEach(p => p.remove()); const n = getComputedStyle(g).gridTemplateColumns.split(' ').length, k = g.children.length; for (let i = k; i % n; i++) g.insertAdjacentHTML('beforeend', '<span class="bot pad"></span>'); }
addEventListener('resize', fillRow);
function empties() { document.querySelectorAll('img[data-demo]').forEach(i => { const [n, ml] = D.DEMO[+i.dataset.demo]; thumb(i, { ...D.TEMPLATES.find(t => t.name === n), ml }); }); }

const PAGES = {
  regal() {
    if (!A.bottles.length) return `${rundeBand()}<div class="shelf" data-r="${regal()}"><div class="empty"><div class="trio">${[0, 1, 3].map(i => `<img data-demo="${i}" alt="">`).join('')}</div><div class="plank"></div><h2>Dein Regal ist noch leer</h2><p>Erfasse deine erste Flasche. Aus gut ${Math.floor(D.TEMPLATES.length / 10) * 10} Vorlagen sind Form, Farbe und Volumenprozent schon ausgefüllt.</p><div class="row"><button class="btn" data-act="add">Flasche erfassen</button><button class="btn ghost" data-act="demo">Mit Beispielen ausprobieren</button></div></div></div>`;
    const G = Object.fromEntries(D.GROUPS), ord = D.GROUPS.map(g => g[0]), grp = b => A.index.get(b.ing)?.g || 'other';
    let v = A.bottles.filter(b => (ui.empties ? b.gone || b.ml <= 0 : !b.gone && b.ml > 0) && (!ui.grp || (ui.grp === 'gift' ? b.gift : grp(b) === ui.grp)) && hit(ui.q.regal, b.name, ingName(b.ing), b.note, b.from));
    const name = (a, b) => a.name.localeCompare(b.name, 'de');
    v.sort({ group: (a, b) => ord.indexOf(grp(a)) - ord.indexOf(grp(b)) || ingName(a.ing).localeCompare(ingName(b.ing), 'de') || name(a, b), name, level: (a, b) => a.ml / a.size - b.ml / b.size, neu: (a, b) => (b.at || 0) - (a.at || 0), wert: (a, b) => worth(b) - worth(a) }[ui.sort] || name);
    const total = A.live.reduce((s, b) => s + b.ml, 0), mix = A.recipes.filter(r => A.cap.get(r.id).n > 0).length, used = ord.filter(g => A.bottles.some(b => grp(b) === g)), gone = A.bottles.length - A.live.length, val = A.live.reduce((s, b) => s + worth(b), 0), noPrice = A.live.filter(b => !(b.price > 0)).length, pan = A.ings.filter(i => A.pantry.has(i.id) && hit(ui.q.regal, i.l)), zut = ui.grp === 'pantry' && !ui.empties;
    const flasche = b => `<button class="bot" data-act="bottle" data-id="${esc(b.id)}" aria-label="${esc(b.name)}, noch ${L.fmtCl(b.ml)}"><i></i>${img(b)}<span>${esc(b.name)}</span><em class="${b.ml / b.size < .2 ? 'low' : ''}">${L.fmtCl(b.ml)}</em></button>`;
    const zahl = (n, l, act) => `<button data-act="${act}"><b>${n}</b><small>${l}</small></button>`, frei = !ui.q.regal && !ui.grp && !ui.empties, top = topFlaschen(), rest = frei ? v.filter(b => !top.includes(b)) : v;
    return `${rundeBand()}<div class="shelf" data-r="${regal()}">${frei ? top.length ? `<div class="toph"><b>Meine Top 3</b><button data-act="sheet" data-id="top3" aria-label="Top 3 ändern">${icon(STIFT)}</button></div><div class="boards top">${top.map(flasche).join('')}${top.length < 3 ? Array(3 - top.length).fill('<button class="bot leer" data-act="sheet" data-id="top3" aria-label="Flasche anpinnen"><u>+</u></button>').join('') : ''}</div>` : `<button class="topleer" data-act="sheet" data-id="top3">${icon(PIN)}Deine Top 3 anpinnen</button>` : ''}
    <div class="leiste">${zahl(A.live.length, A.live.length === 1 ? 'Flasche' : 'Flaschen', 'value')}${zahl((total / 1000).toLocaleString('de-CH', { maximumFractionDigits: 1 }) + ' l', 'Inhalt', 'value')}${zahl(val ? fr(val) : 'CHF –', noPrice ? `${noPrice} ohne Preis` : 'Restwert', 'value')}${zahl(mix, mix === 1 ? 'Cocktail' : 'Cocktails', 'mixable')}</div>
    <div class="ordnen"><select id="grpsel" aria-label="Art der Flaschen">${options([['', `Alle (${A.live.length})`], ...used.map(g => [g, `${G[g]} (${A.live.filter(b => grp(b) === g).length})`]), ...(A.pantry.size ? [['pantry', `Zutaten (${A.pantry.size})`]] : []), ...(A.bottles.some(b => b.gift) ? [['gift', `Geschenke (${A.live.filter(b => b.gift).length})`]] : []), ...(gone ? [['leer', `Leere (${gone})`]] : [])], ui.empties ? 'leer' : ui.grp)}</select><select id="sort" aria-label="Sortierung">${options([['group', 'Nach Art'], ['name', 'Nach Name'], ['level', 'Wenig Inhalt zuerst'], ['neu', 'Neueste zuerst'], ['wert', 'Höchster Wert zuerst']], ui.sort)}</select>${info('regal')}</div>${note('regal')}
    ${ui.q.regal ? `<button class="topleer" data-act="verz">${icon(LUPE)}${plural(dirRows().filter(t => dirHit(t, ui.q.regal)).length, 'Treffer', 'Treffer')} im Verzeichnis</button>` : ''}
    ${zut ? (pan.length ? `<div class="boards">${pan.map(zTile).join('')}</div>` : '<p class="nix">Keine Zutat passt zu dieser Suche.</p>') : rest.length ? `<div class="boards">${rest.map(flasche).join('')}</div>` : frei && top.length ? '' : '<p class="nix">Keine Flasche passt zu dieser Auswahl.</p>'}
    <button class="topleer" data-act="verz">${icon(BOOK)}Flaschenverzeichnis</button></div>`;
  },
  cocktails() {
    const f = ui.cf;
    const v = A.recipes.filter(r => { const c = A.cap.get(r.id); return (f === 'alle' || (f === 'jetzt' && c.n > 0) || (f === 'fast' && c.n === 0 && c.missing.length === 1) || (f === 'eigene' && r.own) || (f === 'ohne' && F.ohneAlkohol(r, A.index)) || (f === 'fav' && A.favs.has(r.id))) && F.trifft(r, ui.fl, A.index) && hit(ui.q.cocktails, r.name, r.note, ...r.slots.map(s => ingName(s.ing))); });
    const cnt = k => A.recipes.filter(r => { const c = A.cap.get(r.id); return k === 'jetzt' ? c.n > 0 : k === 'fast' ? c.n === 0 && c.missing.length === 1 : r.own; }).length;
    const nf = F.anzahl(ui.fl); const fz = (id, l, n, z) => `<button data-act="cf" data-id="${id}" aria-pressed="${f === id}"><i>${icon(z)}<em>${n}</em></i><b>${l}</b></button>`; return `<div class="kats drei" role="group" aria-label="Auswahl">${fz('alle', 'Alle', A.recipes.length, GLAS)}${fz('jetzt', 'Jetzt möglich', cnt('jetzt'), CHECK)}${fz('fast', '1 Zutat fehlt', cnt('fast'), PLUS)}${fz('ohne', 'Alkoholfrei', A.recipes.filter(r => F.ohneAlkohol(r, A.index)).length, BLATT)}${fz('eigene', 'Eigene', cnt('eigene'), STIFT)}${fz('fav', 'Lieblinge', A.recipes.filter(r => A.favs.has(r.id)).length, HEART)}</div>
    <div class="hd zeile"><h2>${plural(v.length, 'Cocktail', 'Cocktails')}</h2><button class="btn ghost" data-act="filter" id="filt">${icon(FILTER)}${nf ? `Filter (${nf})` : 'Filtern'}</button>${info('cocktails')}</div>${note('cocktails')}${nf ? `<div class="chips act">${filterTags().map(([k, id, l]) => `<button class="chip" data-act="fl" data-id="${k}:${esc(id)}" aria-label="${esc(l)} entfernen"><span>${esc(l)}</span>${icon(CROSS)}</button>`).join('')}<button class="chip" data-act="flreset">Zurücksetzen</button></div>` : ''}${v.length ? `<div class="grid2">${[v.filter((_, i) => i < Math.ceil(v.length / 2)), v.filter((_, i) => i >= Math.ceil(v.length / 2))].filter(c => c.length).map(c => `<div class="list" style="margin-bottom:12px">${c.map(rItem).join('')}</div>`).join('')}</div>` : `<p class="none">${f === 'eigene' ? 'Noch kein eigenes Rezept. Öffne einen Klassiker und tippe auf «Eigene Variante», oder lege mit dem Plus ein neues an.' : f === 'fav' ? 'Noch kein Liebling. Öffne einen Cocktail und tippe auf das Herz.' : 'Kein Cocktail passt zu dieser Auswahl.'}</p>`}`;
  },
  zutaten() {
    const by = new Map(A.ings.map(i => [i.id, A.live.filter(b => b.ing === i.id)])), has = i => by.get(i.id).length || A.pantry.has(i.id);
    const buy = i => A.pantryDocs.get(i.id)?.buy, f = ui.zf, q = ui.q.zutaten, seg = SEGS.find(s => s[0] === ui.zs) || SEGS[0], wide = q; // die Suche geht über alle Fächer
    const v = A.ings.filter(i => (wide || seg[2].includes(i.g)) && (f === 'alle' || (f === 'da' && has(i)) || (f === 'fehlt' && !has(i))) && hit(q, i.l)).sort((a, b) => a.l.localeCompare(b.l, 'de'));
    const best = unlocks().slice(0, 3), G = Object.fromEntries(D.GROUPS), list = A.ings.filter(buy).length + extras().length;
    const um = `<div class="seg um" role="group" aria-label="Zutaten"><button data-act="zl" data-id="" aria-pressed="${!ui.zl}">${icon(MOEBEL)}<span>Vorrat</span></button><button data-act="zl" data-id="1" aria-pressed="${!!ui.zl}">${icon(CART)}<span>Einkaufsliste${list ? ` (${list})` : ''}</span></button></div>`; if (ui.zl) return um + shopping();
    const kat = ([id, l, gs, bild]) => { const x = A.ings.filter(i => gs.includes(i.g)); return `<button data-act="zs" data-id="${id}" aria-pressed="${!wide && seg[0] === id}">${zimg(bild)}<b>${l}</b><small>${x.filter(has).length} von ${x.length}</small></button>`; };
    return `${um}<div class="kats" role="group" aria-label="Kategorien">${SEGS.map(kat).join('')}</div>
    <div class="hd zeile"><h2>${wide ? 'Suchergebnis' : seg[1]}</h2><select id="zfsel" aria-label="Vorrat">${options([['alle', 'Alle anzeigen'], ['da', 'Nur vorhandene'], ['fehlt', 'Nur fehlende']], f)}</select>${info('zutaten')}</div>${note('zutaten')}
    ${v.length ? (wide ? D.GROUPS.map(g => g[0]) : seg[2]).map(g => { const x = v.filter(i => i.g === g); return x.length ? `${wide || seg[2].length > 1 ? `<h3 class="day">${G[g]}</h3>` : ''}<div class="shelf" data-r="${regal()}"><div class="boards">${x.map(zTile).join('')}</div></div>` : ''; }).join('') : '<p class="none">Keine Zutat gefunden.</p>'}
    ${best.length && !wide ? `${head('Lohnt sich als Nächstes', 'naechstes')}<div class="list">${best.map(([id, n]) => `<button class="item" data-act="ing" data-id="${esc(id)}"><span class="minis">${zimg(id)}</span><div><b>${esc(ingName(id))}</b><small>${plural(n, 'zusätzlicher Cocktail', 'zusätzliche Cocktails')}</small></div>${icon(NEXT)}</button>`).join('')}</div>` : ''}`;
  },
  trinkbuch() {
    const R = runde(), top0 = `<button class="bibel" data-act="wissen" data-id=""><span class="trio3">${pic('drink', 'daiquiri')}${pic('drink', 'negroni')}${pic('drink', 'mojito')}</span><b>Cocktail-Bibel</b><small>Alles Wissen an einem Ort: Grundlagen, Technik, Drinks, Zutaten und Ausrüstung</small></button><button class="btn wide rstart" data-act="${R ? 'zurrunde' : 'rneu'}">${icon(GRUPPE)}${R ? `Zur Runde seit ${fmtTime(R.at)}` : 'Gesellige Runde beginnen'}</button><div class="duo"><button data-act="sheet" data-id="jigger">${pic('tool', 'messbecher')}<span><b>Messbecher</b><small>${A.set.jigger ? cupsText() : 'Inhalt bestimmen'}</small></span></button><button data-act="sheet" data-id="promille">${pic('glas', 'Weinglas')}<span><b>Alkoholrechner</b><small>Drinks, Bier und Wein pro Person</small></span></button></div>`; const alt = vergangene(), alteRunden = alt.length ? `<h2>Vergangene Runden</h2><div class="list">${alt.slice(0, 2).map(rundeZeile).join('')}<button class="item" data-act="runden"><span class="ic">${icon(GRUPPE)}</span><div><b>Übersicht</b><small>${alt.length === 1 ? '1 Runde' : `Alle ${alt.length} Runden`}</small></div>${icon(NEXT)}</button></div>` : ''; if (!A.log.length) return top0 + alteRunden + '<h2>Trinkbuch</h2><p class="none" style="padding-top:12px">Noch nichts eingetragen. Öffne einen Cocktail und tippe auf «Cocktail mixen», oder schenke direkt aus einer Flasche ein. Der Füllstand wird dabei abgezogen.</p>';
    const f = ui.bf, nf = BU.anzahl(f), log = BU.filtern(A.log, f, runden()), n = e => BU.teil(e, f.leute), gr = e => (e.g || 0) * (f.leute.length && e.n ? n(e) / e.n : 1), sum = (l, h) => l.reduce((s, e) => s + h(e), 0), now = new Date(), zeit = f.monat || (f.runde && !['ja', 'nein'].includes(f.runde));
    const y = f.jahr || now.getFullYear(), m0 = f.jahr ? 0 : now.getMonth() - 5, months = zeit ? [] : [...Array(f.jahr ? f.jahr === now.getFullYear() ? now.getMonth() + 1 : 12 : 6)].map((_, i) => { const a = new Date(y, m0 + i, 1), b = new Date(y, m0 + i + 1, 1), x = log.filter(e => e.at >= a && e.at < b); return { l: a.toLocaleDateString(locale(), { month: 'long' }), n: sum(x, n), g: sum(x, gr) }; }), mx = Math.max(1, ...months.map(m => m.n)), cur = nf ? { n: sum(log, n), g: sum(log, gr) } : months[5], zl = L.fmtN(Math.round(cur.n * 10) / 10);
    const top = {}; log.forEach(e => { top[e.name] = (top[e.name] || 0) + n(e); }); const tl = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5), days = {}, R1 = f.runde && vergangene().find(r => r.id === f.runde); log.slice(0, ui.bn).forEach(e => (days[new Date(e.at).toDateString()] ||= []).push(e));
    return `${top0}${alteRunden}<div class="hd zeile"><h2>Trinkbuch</h2><button class="btn ghost" data-act="bfilter">${icon(FILTER)}${nf ? `Filter (${nf})` : 'Filtern'}</button>${info('trinkbuch')}</div>${note('trinkbuch')}${nf ? `<div class="chips act">${buchTags().map(([k, id, l]) => `<button class="chip" data-act="bf" data-id="${k}:${esc(id)}" aria-label="${esc(l)} entfernen"><span>${esc(l)}</span>${icon(CROSS)}</button>`).join('')}<button class="chip" data-act="bfreset">Zurücksetzen</button></div>` : ''}
    ${log.length ? `<p class="big">${nf ? `${zl} ${cur.n === 1 ? 'Drink' : 'Drinks'}` : `${zl} ${cur.n === 1 ? 'Drink' : 'Drinks'} im ${cur.l}`}</p><p class="mut">Etwa ${Math.round(cur.g)} g reiner Alkohol. Ein Standarddrink enthält rund 10 bis 12 g.</p>${R1 ? `<div class="list" style="margin-top:12px">${rundeZeile(R1)}</div>` : ''}
    <div class="grid2">${months.length ? `<section><h3 class="day">${f.jahr ? 'Nach Monat' : 'Letzte sechs Monate'}</h3><div class="bars">${months.map(m => `<div><span>${m.l}</span><s style="width:${m.n / mx * 100}%"></s><b>${L.fmtN(Math.round(m.n * 10) / 10)}</b></div>`).join('')}</div></section>` : ''}<section><h3 class="day">Am häufigsten</h3><div class="bars">${tl.map(([k, x]) => `<div><span>${esc(k)}</span><s style="width:${x / tl[0][1] * 100}%"></s><b>${L.fmtN(Math.round(x * 10) / 10)}</b></div>`).join('')}</div></section></div>
    ${Object.values(days).map(d => `<h3 class="day">${fmtDay(d[0].at)}</h3><div class="list">${d.map(logItem).join('')}</div>`).join('')}${log.length > ui.bn ? '<button class="btn ghost wide" style="margin-top:14px" data-act="bmehr">Mehr anzeigen</button>' : ''}` : '<p class="none">Keine Einträge mit diesem Filter.</p>'}`;
  },
  mehr() {
    const got = A.meta.badges?.got || {}, n = BADGES.filter(b => got[b.id]).length, row = (act, id, t, s, ic) => `<button class="item" data-act="${act}" data-id="${id}">${ic ? `<span class="ic">${icon(ic)}</span>` : ''}<div><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div>${icon(NEXT)}</button>`;
    return `<div class="list"><button class="item" data-act="sheet" data-id="icon"><img class="appic" src="${I.svgUrl(appIcon())}" alt=""><div><b>${esc(A.name)}</b><small>Icon und Name anpassen</small></div>${icon(NEXT)}</button>${G.standalone() ? '' : row('laden', '', 'App laden', 'Auf dem Home-Bildschirm oder Computer installieren', 'M12 4v11M7 10l5 5 5-5M5 20h14')}
      <button class="item" data-act="sheet" data-id="abzeichen"><span class="three">${(BADGES.filter(b => got[b.id]).slice(-3).map(b => badgeSvg(b)).join('')) || badgeSvg(BADGES[0], true)}</span><div><b>Abzeichen</b><small>${n} von ${BADGES.length} freigeschaltet</small></div>${icon(NEXT)}</button></div>
    <h2>Sprache</h2><div class="seg three3" role="group" aria-label="Sprache">${LANGS.map(([k, l]) => `<button data-act="glang" data-id="${k}" aria-pressed="${k === lang}" data-nt>${l}</button>`).join('')}</div>
    ${head('Darstellung', 'darstellung')}<div class="seg three3" role="group" aria-label="Darstellung">${[['', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([v, l]) => `<button data-act="theme" data-id="${v}" aria-pressed="${(A.set.theme || '') === v}">${l}</button>`).join('')}</div><div class="list">${row('sheet', 'regale', 'Regaldesign', REGALE.find(r => r[0] === regal())[1], MOEBEL)}</div>
    <h2>Daten</h2><div class="list">${row('sheet', 'daten', 'Listen und Sicherung', 'Excel, CSV und Sicherung speichern oder einlesen', 'M12 3v12M7 10l5 5 5-5M4 20h16')}${row('verz', '', 'Flaschenverzeichnis', `${dirRows().length || 631} Flaschen durchsuchen`, LUPE)}${row('sheet', 'quellen', 'Verzeichnisse wählen', A.aus.size ? `${A.aus.size} ausgeschaltet` : 'Quellen ein- und ausschalten', BOOK)}${row('sheet', 'bilder', 'Private Bilddatei', B.state() ? `${plural(B.state().n, 'Originalbild', 'Originalbilder')} auf diesem Gerät` : 'Originalbilder als ZIP einlesen', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01')}${A.bottles.some(b => b.demo) ? row('undemo', '', 'Beispiele entfernen', 'Beispielflaschen und ihre Einträge', TRASH) : A.bottles.length ? '' : row('demo', '', 'Beispielregal laden', 'Zum Ausprobieren', PLUS)}</div>
    <h2>Hilfe</h2><div class="list" id="hilfe">${row('sheet', 'tutorials', 'Tutorials', 'Überblick und jede Funktion kurz gezeigt', PLAY)}${row('sheet', 'anleitung', 'Anleitung', 'Schritt für Schritt nachlesen', 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14')}${row('news', '', 'Neuigkeiten', `Neu in Version ${T.VERSION}`, 'M12 3l2.600 5.600 6 .8-4.400 4.200 1.100 6L12 16.700 6.700 19.600l1.100-6L3.400 9.400l6-.8z')}${row('sheet', 'kontakt', 'Rechtliches und Kontakt', 'Datenschutz, Haftung, Lizenzen', 'M12 3l8 3v6c0 4.500-3.300 7.700-8 9-4.700-1.300-8-4.500-8-9V6z')}</div>
    <p class="foot">© 2026 <button data-act="sheet" data-id="kontakt">@zaddyp</button> · <button data-act="sheet" data-id="patch">Version ${T.VERSION}</button><br>Für den Privatgebrauch</p>`;
  },
};
/** Einzelne Zutaten, die am meisten weitere Cocktails möglich machen: [[id, Anzahl]] */
function unlocks() { const m = {}; for (const r of A.recipes) { const c = A.cap.get(r.id); if (c.n === 0 && c.missing.length === 1) { const s = r.slots[c.missing[0]]; if (!A.live.some(b => L.satisfies(A.index, b.ing, s.ing))) m[s.ing] = (m[s.ing] || 0) + 1; } } return Object.entries(m).sort((a, b) => b[1] - a[1]); }
const extras = () => A.meta.einkauf?.items || [], toBuy = () => A.ings.filter(i => A.pantryDocs.get(i.id)?.buy), isBottle = id => ['spirit', 'liqueur', 'bitter', 'wine'].includes(A.index.get(id)?.g);
function shopping() {
  const l = toBuy().sort((a, b) => D.GROUPS.findIndex(g => g[0] === a.g) - D.GROUPS.findIndex(g => g[0] === b.g) || a.l.localeCompare(b.l, 'de')), x = extras(), best = unlocks().filter(([id]) => !A.pantryDocs.get(id)?.buy).slice(0, 3), n = l.length + x.length;
  const row = (id, act, pic, t, sub) => `<div class="item buy"><button class="ok" data-act="${act}" data-id="${esc(id)}" aria-label="${esc(t)} gekauft"></button><button class="go" ${pic ? `data-act="ing" data-id="${esc(id)}"` : 'disabled'}>${pic ? `<span class="minis">${pic}</span>` : ''}<span><b>${esc(t)}</b>${sub ? `<small>${sub}</small>` : ''}</span></button><button class="x" data-act="${pic ? 'buy' : 'xdel'}" data-id="${esc(id)}" aria-label="${esc(t)} von der Liste nehmen">${icon('M7 7l10 10M17 7L7 17')}</button></div>`;
  return `${head(`Einkaufsliste${n ? ` (${n})` : ''}`, 'einkauf')}<form class="add" id="shop"><input id="shopx" list="ingl" maxlength="60" placeholder="Hinzufügen, z. B. Limetten" aria-label="Auf die Einkaufsliste setzen" autocomplete="off" enterkeyhint="done"><button class="btn" aria-label="Hinzufügen">${icon(PLUS)}</button></form><datalist id="ingl">${A.ings.map(i => `<option value="${esc(i.l)}">`).join('')}</datalist>
    ${l.length ? `<div class="row qn"><span>Drinks pro Cocktail</span><span class="step"><button data-act="dr" data-id="-1" aria-label="Weniger Drinks">−</button><b>${jeDrink()}</b><button data-act="dr" data-id="1" aria-label="Mehr Drinks">+</button></span></div>` : ''}
    ${n ? `<div class="list">${l.map(i => { const c = A.recipes.filter(r => r.slots.some(s => s.ing === i.id)).length; const m = menge(i.id); return row(i.id, 'got', zimg(i.id), i.l, m ? `<span class="qty">${m.t}</span>${m.rez.length ? `<br>${m.rez.map(r => esc(r.name)).join(', ')}` : ''}` : c ? `für ${plural(c, 'Cocktail', 'Cocktails')}` : ''); }).join('')}${x.map(i => row(i.id, 'xgot', '', i.t, '')).join('')}</div>${n > 1 ? '<div class="row" style="margin-top:12px"><button class="btn ghost" data-act="bought">Alles gekauft</button></div>' : ''}` : '<p class="mut">Noch nichts auf der Liste.</p>'}
    ${best.length ? `<p class="mut" style="margin:14px 0 8px">Bringt am meisten neue Cocktails</p><div class="chips">${best.map(([id, k]) => `<button class="chip" data-act="buy" data-id="${esc(id)}">+ ${esc(ingName(id))} (${k})</button>`).join('')}</div>` : ''}`;
}
/** Aussehen des Regals; gilt auch für die Zutaten */
const REGALE = [['bar', 'Klassische Bar', 'Petrol und Eiche'], ['vitrine', 'Glasvitrine', 'Hell, mit Glasböden'], ['schrank', 'Barschrank', 'Dunkles Nussholz'], ['kabinett', 'Modernes Kabinett', 'Schwarz mit Lichtleisten'], ['keller', 'Gewölbekeller', 'Backstein und altes Holz'], ['marmor', 'Marmor und Messing', 'Hell und edel'],
  ['fass', 'Fasskeller', 'Ein Eichenfass hinter jeder Flasche'], ['fels', 'Felsenkeller', 'Roher Stein im Kerzenlicht'], ['bogen', 'Rundbögen', 'Nischen aus Sandstein'], ['kisten', 'Holzkisten', 'Helles Kiefernholz'], ['bistro', 'Pariser Bistro', 'Weisse Kacheln und dunkles Holz'], ['loft', 'Industrieloft', 'Beton, Stahlrohr und Holz'],
  // gesperrt, bis das Abzeichen am Ende der Zeile erreicht ist
  ['chalet', 'Chalet', 'Arvenholz mit Herz und Kreuz', 'swiss'], ['samt', 'Flüsterkneipe', 'Roter Samt und Gold', 'own'], ['apotheke', 'Alte Apotheke', 'Schubladen mit Schildern', 'groups'], ['kupfer', 'Destille', 'Genietetes Kupfer', 'ten'], ['tiki', 'Tiki-Bar', 'Bambus und Palmblätter', 'sour'], ['bibliothek', 'Bibliothek', 'Alte Bücher hinter den Flaschen', 'kinds10'], ['neon', 'Neonbar', 'Leuchtröhren in Pink und Türkis', 'social'], ['skyline', 'Dachterrasse', 'Lichter der Stadt bei Nacht', 'foto'], ['eis', 'Eisbar', 'Gefrorene Wände', 'possible'], ['artdeco', 'Art déco', 'Schwarz mit goldenen Fächern', 'value'], ['strand', 'Neonstrand', 'Palmen und Sonnenuntergang', 'label'], ['kamin', 'Kaminzimmer', 'Schiefer und offenes Feuer', 'smoke'], ['vatikan', 'Vatikan', 'Marmor, Gold und gekreuzte Schlüssel', 'corpse']];
const regalZu = bid => REGALE.find(r => r[3] === bid);
const regalFrei = r => !r[3] || !!A.meta.badges?.got?.[r[3]];
const regal = () => { const r = REGALE.find(r => r[0] === A.set.regal); return r && regalFrei(r) ? r[0] : 'bar'; };
const topFlaschen = () => (A.set.top || []).map(id => A.bottles.find(b => b.id === id && !b.gone)).filter(Boolean).slice(0, 3);
const appIcon = (c = A.set.icon) => I.appSvg(c || {}, A.name);
const zTile = i => {
  const bs = A.live.filter(b => b.ing === i.id), on = bs.length || A.pantry.has(i.id), cart = A.pantryDocs.get(i.id)?.buy;
  return `<div class="bot z ${on ? '' : 'off'}"><button class="hit" data-act="ing" data-id="${esc(i.id)}" aria-label="${esc(i.l)}, ${on ? 'vorhanden' : 'fehlt'}"><i></i>${bs.length ? img(bs[0]) : zimg(i.id)}<span>${esc(i.l)}</span><em>${bs.length ? L.fmtCl(bs.reduce((s, b) => s + b.ml, 0)) : cart ? 'auf der Liste' : ''}</em></button>${bs.length ? '' : `<button class="tick" data-act="have" data-id="${esc(i.id)}" aria-label="${esc(i.l)} vorhanden" aria-pressed="${!!on}">${icon(on ? CHECK : PLUS)}</button>`}</div>`;
};
const labelFits = () => A.bottles.filter(b => !b.photo && !b.gone).map(b => [b, B.matchKey({ ...b, id: '' }, B.keys(), V.all())]).filter(x => x[1]);
let busy = '';
/** Zeilen aller eingeschalteten Verzeichnisse, mit eindeutigem Schlüssel k */
const an = src => !A.aus.has(src), EIGENE = 'Vorlagen';
let dirCache = null;
function dirRows() {
  const own = S.list('sources'), sig = [V.all().length, own.map(s => s.id + (s.rows?.length || 0)).join(), [...A.aus].join()].join('|'); if (dirCache?.sig === sig) return dirCache.rows;
  const rows = [...V.all().filter(r => an(r.src)), ...own.filter(s => an(s.name)).flatMap(s => (s.rows || []).map(r => ({ ...r, src: s.name }))), ...(an(EIGENE) ? D.TEMPLATES.map(t => ({ ...t, src: EIGENE })) : [])].map(r => ({ ...r, k: `${r.src}|${r.name}|${r.size}` }));
  dirCache = { sig, rows, by: new Map(rows.map(r => [r.k, r])) }; return rows;
}
const dirRow = k => (dirRows(), dirCache.by.get(k)) || gx?.rows?.find(r => r.k === k), dirHit = (t, q) => hit(q, t.name, ingName(t.ing), t.prod, t.land);
const dirLook = t => ({ glass: '#e4efee', label: '#f1ead6', cap: '#1b1d22', liquid: typicalLiquid(t.ing), shape: baseShape(t.ing), ...t, ml: t.size });
const pricePool = () => dirRows();
const picOf = b => https(b.pic) || (b.url && https(V.all().find(r => r.url === b.url)?.pic)) || '';
const bRow = (b, n) => `<button class="item" data-act="bottle" data-id="${esc(b.id)}"><span class="minis">${img(b)}</span><div><b>${esc(b.name)}</b><small>${esc(ingName(b.ing))}, ${L.fmtCl(b.ml)}</small></div><span class="n sm">${n}</span></button>`;
const rItem = r => {
  const c = A.cap.get(r.id);
  return `<button class="item" data-act="recipe" data-id="${esc(r.id)}"><span class="minis">${pic('drink', r.id)}</span><div><b>${esc(r.name)}${A.favs.has(r.id) ? `<span class="fav" aria-label="Liebling">${icon(HEART)}</span>` : ''}</b><small>${esc(r.slots.map(s => ingName(s.ing)).join(', '))}</small></div>${c.n > 0 ? `<span class="n">${capText(c)}<small><br>${c.n === 1 ? 'Drink' : 'Drinks'}</small></span>` : `<span class="no">${c.missing.length === 1 ? 'Fehlt: ' + esc(ingName(r.slots[c.missing[0]].ing)) : `${c.missing.length} fehlen`}</span>`}</button>`;
};
const sterne = (n, big = '') => `<span class="stars ${big}" role="img" aria-label="${n} von 5 Sternen">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= Math.round(n) ? 'on' : ''}">${icon(STAR)}</i>`).join('')}</span>`;
const mal = e => e.n !== 1 ? `<span data-nt>${L.fmtN(e.n)}× </span>` : '';
const logItem = e => `<div class="item logi"><button class="go" data-act="eintrag" data-id="${esc(e.id)}">${e.photo ? `<img class="mini" src="${esc(e.photo)}" alt="">` : ''}<span><b>${mal(e)}${esc(e.name)}</b><small>${fmtTime(e.at)}${e.people?.length ? ', ' + e.people.map(p => esc(p.name) + (p.n !== 1 ? ` (${L.fmtN(p.n)})` : '')).join(', ') : ''}${e.g ? `, ${Math.round(e.g)} g Alkohol` : ''}</small>${e.stars ? sterne(e.stars) : ''}</span></button><button class="x" data-act="dellog" data-id="${esc(e.id)}" aria-label="Eintrag löschen">${icon(TRASH)}</button></div>`;
/** Bewertete oder fotografierte Einträge zu einem Rezept, neueste zuerst */
const drinkBild = id => A.meta['foto-' + id]?.photo || ''; // eigenes Bild eines Drinks, unabhängig vom Trinkbuch
const meine = r => A.log.filter(e => e.recipe === r.id && (e.photo || e.stars || e.note));

// ---------- Einschenken und Trinkbuch ----------
function pour({ name, recipe: rid, n, uses, people, at, mehr = 0 }) { // uses: [{id, ml}], mehr: Gramm Alkohol, der nicht aus dem Regal kommt
  const sum = new Map(); for (const u of uses) sum.set(u.id, (sum.get(u.id) || 0) + u.ml);
  const list = [...sum].map(([id, ml]) => ({ id, ml: Math.min(ml, bottle(id).ml), abv: bottle(id).abv })), who = people.map(name => ({ name, n: Math.round(n / people.length * 1000) / 1000 }));
  const entry = { id: S.uid(), at: at || Date.now(), name, n, uses: list, people: who, g: L.round1(L.grams(list) + mehr), ...(rid ? { recipe: rid } : {}), ...(list.some(u => bottle(u.id).demo) ? { demo: true } : {}) };
  const jobs = [S.put('log', entry), ...list.map(u => { const b = bottle(u.id); return S.put('bottles', { ...b, ml: Math.max(0, L.round1(b.ml - u.ml)), opened: b.opened || Date.now() }); })];
  toast(`${name} eingetragen`, 'Rückgängig', () => unpour(entry)); save(Promise.all(jobs)); return entry;
}
async function unpour(e) { const now = S.get('log', e.id), jobs = [S.del('log', e.id)]; if (now?.photo) save(S.dropPhoto(now.photo)); for (const u of e.uses || []) { const b = S.get('bottles', u.id); if (b) jobs.push(S.put('bottles', { ...b, gone: false, ml: Math.min(b.size, L.round1(b.ml + u.ml)) })); } await save(Promise.all(jobs)); }

// ---------- Blätter ----------
const view = () => stack.at(-1);
function open(kind, arg, extra = {}) { stack.push({ kind, arg, ...extra }); draft = shot = gx = null; show(); }
function replace(kind, arg) { stack.pop(); open(kind, arg); }
function close() { stack = []; draft = shot = gx = null; $('#sheet').close(); }
function back() { stack.pop(); draft = null; stack.length ? show() : $('#sheet').close(); }
function show() {
  derive(); stage?.dispose(); stage = null; const v = view(), d = $('#sheet'), r = SHEETS[v.kind](v); if (!r) { back(); return; }
  $('#stitle').textContent = r.title; d.dataset.kind = v.kind; $('#sbody').innerHTML = v.html = r.html; v.shown = r.pic; $('#back').style.visibility = stack.length > 1 ? '' : 'hidden'; if (!d.open) d.showModal(); d.scrollTop = 0; r.after?.(); paint(d); v.form = r.form; kopf();
}
/** Steht der Name gross im Blatt, erscheint er in der Leiste erst, wenn er weggescrollt ist */
let kopfIo = null;
function kopf() {
  kopfIo?.disconnect(); kopfIo = null; const h = $('#sbody .dname'), t = $('#stitle'); t.classList.toggle('weg', !!h); if (!h) return;
  kopfIo = new IntersectionObserver(l => { const e = l.at(-1); t.classList.toggle('weg', e.isIntersecting || e.boundingClientRect.top > e.rootBounds.top); }, { root: $('#sheet'), rootMargin: '-64px 0px 0px 0px' }); kopfIo.observe(h);
}
function refresh() { // nach Datenänderung: Formulare in Ruhe lassen, 3D-Ansicht weiterlaufen lassen
  const v = view(); if (!v || v.form) return; const d = $('#sheet'), y = d.scrollTop, r = SHEETS[v.kind](v); if (!r) { back(); return; }
  if (stage && $('#bt') && v.shown === r.pic) { if (v.html !== r.html) { v.html = r.html; const t = document.createElement('div'); t.innerHTML = r.html; $('#bt').replaceWith($('#bt', t)); } if (v.kind === 'bottle') { const b = bottle(v.arg); stage.set(b.ml); mark(b.ml); } } else if (v.html !== r.html) { $('#sbody').innerHTML = v.html = r.html; v.shown = r.pic; r.after?.(); } // unverändert stehen lassen, sonst geht eine offene Dateiauswahl verloren
  paint(d); d.scrollTop = y; kopf();
}
$('#sheet').addEventListener('close', () => { if ($('#sheet').open) return; /* gleich wieder geöffnet */ stage?.dispose(); stage = null; stack = []; draft = shot = gx = null; document.body.append($('#toast')); });
$('#sheet').addEventListener('cancel', e => { if (e.target.id !== 'sheet') return; e.preventDefault(); back(); });
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' && !view()?.form) close(); });
const mark = ml => { const m = $('#mark'), b = bottle(view().arg); if (!m || !stage) return; m.style.top = stage.y(Math.min(1, ml / b.size)) + 'px'; $('span', m).textContent = L.fmtCl(ml); };
const names = v => [...new Set(String(v.who || '').split(',').map(x => x.trim().slice(0, 40)).filter(Boolean))].slice(0, 20);
const whoField = v => `<div class="who"><label class="lab" for="who"><span>Wer trinkt mit? Freiwillig ${info('wer')}</span></label>${note('wer')}<input id="who" value="${esc(v.who || '')}" placeholder="z. B. Anna, Beat" autocomplete="off" autocapitalize="words">${A.people.length ? `<div class="chips" style="margin:8px 0 0;padding:0">${A.people.slice(0, 12).map(p => chip('vwho', p, p, names(v).some(n => norm(n) === norm(p)))).join('')}</div>` : ''}</div>`;

const SHEETS = {
  bottle(v) {
    const b = bottle(v.arg); if (!b) return null; const pct = Math.round(b.ml / b.size * 100);
    const uses = A.recipes.map(r => { const i = r.slots.findIndex(s => L.satisfies(A.index, b.ing, s.ing) && (!s.bottle || s.bottle === b.id) && L.slotMl(s) > 0); if (i < 0) return null; return { r, only: L.perBottle(r.slots[i], b), c: L.capacity(r, A.bottles, A.have, A.index, { [i]: b.id }) }; }).filter(Boolean).sort((x, y) => (y.c.n > 0) - (x.c.n > 0) || y.r.own - x.r.own || x.c.missing.length - y.c.missing.length || y.c.n - x.c.n);
    return { title: b.name, html: `<div class="stage" id="stage"><div class="scale" id="scale"></div></div><div id="bt">
      <p class="big">Noch <span id="lv">${L.fmtCl(b.ml)}</span></p><p class="mut"><span id="lp">${pct}</span> % von ${L.fmtCl(b.size)}, ${esc(ingName(b.ing))}${b.abv ? `, ${b.abv.toLocaleString('de-CH')} % Vol.` : ''}${b.demo ? ', Beispiel' : ''}</p>${b.gift ? `<p class="gift">${icon(GIFT)}<span>${b.from ? `Geschenk von ${esc(b.from)}` : 'Geschenk'}</span></p>` : ''}
      <div class="sect lvl"><div class="row"><h3 class="hd" style="flex:1">Stand von Hand setzen${info('stand')}</h3></div>${note('stand')}<div class="rng"><output id="lo" for="lvl" style="--p:${b.ml / b.size}">${L.fmtCl(b.ml)}</output><input type="range" id="lvl" aria-label="Stand" aria-valuetext="${L.fmtCl(b.ml)}" min="0" max="${b.size}" step="5" value="${b.ml}"></div><div class="ends"><span>leer</span><span>${L.fmtCl(b.size)}</span></div></div>
      <div class="sect">${head('Einschenken', 'einschenken', 'h3')}<div class="row" style="margin:12px 0">${[2, 4, 6].map(c => `<button class="btn" data-act="pour" data-id="${c * 10}" ${b.ml < c * 10 ? 'disabled' : ''}>${c} cl</button>`).join('')}<input id="pml" inputmode="decimal" placeholder="cl" aria-label="Andere Menge in cl" style="width:76px"><button class="btn ghost" data-act="pourx">Einschenken</button></div>${runde() ? '<p class="mut">Wer trinkt, wählst du danach.</p>' : whoField(v)}</div>
      ${flText(b)}
      ${head('Reicht noch für', 'reicht')}${uses.length ? `<div class="list">${uses.slice(0, v.all ? 99 : 8).map(({ r, only, c }) => `<button class="item" data-act="recipe" data-id="${esc(r.id)}"><div><b>${esc(r.name)}</b><small>${c.n > 0 ? (c.n < only && c.limit != null ? `Begrenzt durch ${esc(ingName(r.slots[c.limit].ing))}` : 'Alles da') : only < 1 ? 'Zu wenig in dieser Flasche' : 'Fehlt: ' + esc(c.missing.map(i => ingName(r.slots[i].ing)).join(', '))}</small></div>${c.n > 0 ? `<span class="n">${capText(c)}<small><br>${c.n === 1 ? 'Drink' : 'Drinks'}</small></span>` : ''}</button>`).join('')}${uses.length > 8 && !v.all ? `<button class="item" data-act="all"><div><b>Alle ${uses.length} anzeigen</b></div></button>` : ''}</div>` : '<p class="mut">Noch kein Rezept mit dieser Zutat.</p>'}
      ${b.note || b.price || b.bought || b.opened || https(b.url) || b.land ? `<h2>Angaben</h2><p>${[b.price ? `${chf(b.price)} ${b.gift ? 'Wert' : 'gekauft'}, Rest ${chf(worth(b))}, pro 4 cl ${chf(b.price / b.size * 40)}` : '', esc([b.prod, b.land].filter(Boolean).join(', ')), b.bought ? (b.gift ? 'Erhalten am ' : 'Gekauft am ') + new Date(b.bought + 'T12:00').toLocaleDateString(locale()) : '', b.opened ? 'Offen seit ' + new Date(b.opened).toLocaleDateString(locale()) : '', https(b.url) ? `<a href="${esc(https(b.url))}" target="_blank" rel="noopener noreferrer">Beim Händler ansehen</a>` : '', esc(b.note)].filter(Boolean).join('<br>')}</p>` : ''}
      <div class="row" style="margin-top:20px"><button class="btn ghost" data-act="pin" data-id="${esc(b.id)}">${icon(PIN)}${topFlaschen().some(x => x.id === b.id) ? 'Nicht mehr anpinnen' : 'Anpinnen'}</button><button class="btn ghost" data-act="editbottle">Bearbeiten</button>${b.photo ? '' : '<button class="btn ghost" data-act="label">Etikett scannen</button>'}<button class="btn ghost" data-act="again">Neue Flasche davon</button><button class="btn bad" data-act="delbottle">Löschen</button></div></div>`,
    after() {
      stage = new Stage($('#stage'), b, y => { const st = b.size > 400 ? 100 : b.size > 160 ? 50 : 20; let h = ''; for (let m = st; m <= b.size; m += st) { const big = m % (st * 2) === 0; h += `<u class="${big ? 'maj' : ''}" style="top:${y(m / b.size).toFixed(1)}px">${big ? `<span>${m / 10}</span>` : ''}</u>`; } $('#scale').innerHTML = h + '<strong id="mark"><span></span></strong>'; mark(bottle(b.id)?.ml ?? b.ml); });
    } };
  },
  recipe(v) {
    const r = recipe(v.arg); if (!r) return null; v.picks ||= {}; if (!v.n) { v.n = Math.max(1, vorschlag(planVon(r, 1).g).length); v.auto = true; } const n = v.n;
    for (const [i, id] of Object.entries(v.picks)) if (!bottle(id)) delete v.picks[i];
    const c = L.capacity(r, A.bottles, A.have, A.index, v.picks), p = planVon(r, n, v.picks), base = r.base && recipe(r.base), vars = A.recipes.filter(x => x.base === r.id);
    const need = needs(r), taste = tasteOf(r), steps = stepsOf(r), g = p.g / n, cnt = A.log.filter(e => e.recipe === r.id).reduce((s, e) => s + e.n, 0);
    const row = (s, i) => {
      const bs = L.bottlesFor(s, A.bottles, A.index), u = p.uses.find(u => u.slot === i), ch = v.picks[i] || s.bottle || '', miss = p.missing.includes(i), own = bs.length > 0, b0 = u ? bottle(u.id) : bs.find(b => b.id === ch) || (own ? bs[0] : null), pan = A.have.has(s.ing);
      const per = b => L.slotMl(s) ? `reicht für ${L.perBottle(s, b)}` : 'vorhanden', diff = base ? diffText(base, s) : '';
      return `<div class="slot">${b0 ? img(b0) : `<span class="zs ${pan ? '' : 'off'}">${zimg(s.ing)}</span>`}<div><b>${esc(ingName(s.ing))}</b>${s.opt ? ' <small>nach Wunsch</small>' : ''}${stueck(s, n) ? `<br><small>etwa ${stueck(s, n)}</small>` : ''}${cupHint(s, n)}${diff ? `<br><small>${esc(diff)}</small>` : ''}</div><span class="q">${amount({ ...s, n: s.n * n })}</span>
      ${own ? `<div class="s ${miss ? 'miss' : ''}">${bs.length > 1 ? `<select data-pick="${i}" aria-label="Flasche für ${esc(ingName(s.ing))}">${options([['', `Automatisch: ${b0.name}`], ...bs.map(b => [b.id, `${b.name}, ${per(b)}`])], ch)}</select>` : `${esc(b0.name)}, noch ${L.fmtCl(b0.ml)}, ${per(b0)}`}${miss ? ` Zu wenig für ${plural(n, 'Drink', 'Drinks')}.` : ''}</div>` : pan ? '<div class="s">Vorhanden</div>' : `<div class="s ${s.opt ? '' : 'miss'}">${s.bottle && !bottle(s.bottle) ? 'Die gewählte Flasche ist nicht mehr da. ' : ''}Fehlt <button class="chip" data-act="have" data-id="${esc(s.ing)}">Habe ich</button> <button class="chip" data-act="buy" data-id="${esc(s.ing)}" aria-pressed="${!!A.pantryDocs.get(s.ing)?.buy}">Einkaufsliste</button></div>`}</div>`; };
    const my = meine(r), cover = drinkBild(r.id), last = my.find(e => e.photo)?.photo, photo = cover || last, pv = photo && v.pic !== '3d' ? 'foto' : '3d', rated = my.filter(e => e.stars);
    const ez = eisZu(r), eis = ez.wahl.includes(v.eis) ? v.eis : ez.wahl[0];
    return { title: r.name, pic: pv + (pv === 'foto' ? photo : eis || ''), html: `<div class="stage small" id="stage"></div><div id="bt"><div class="picbar">${pv === 'foto' && cover ? '<button data-act="nodrinkfoto">Entfernen</button>' : ''}<button data-act="drinkpick" ${v.lade ? 'disabled' : ''}>${icon(CAM)}<span>${v.lade ? 'Foto wird gespeichert …' : photo ? 'Anderes Foto' : 'Eigenes Foto'}</span></button></div>${photo ? `<div class="seg vs" style="grid-template-columns:repeat(2,1fr)" role="group" aria-label="Ansicht">${[['foto', 'Dein Foto'], ['3d', '3D-Bild']].map(([k, l]) => `<button data-act="pview" data-id="${k}" aria-pressed="${pv === k}">${l}</button>`).join('')}</div>` : ''}
      <div class="dhead"><h1 class="dname">${esc(r.name)}</h1><button class="heart" data-act="fav" data-id="${esc(r.id)}" aria-pressed="${A.favs.has(r.id)}" aria-label="Liebling">${icon(HEART)}</button></div>
      <p class="mut dsub">${esc([r.glass, r.method].filter(Boolean).join(', '))}${g ? `, etwa ${Math.round(g)} g Alkohol pro Drink` : ''}</p>
      ${r.own ? `<p class="mut">${r.sig ? 'Signature-Cocktail' : 'Eigenes Rezept'}${base ? `, Variante von <button class="chip" data-act="recipe" data-id="${esc(base.id)}">${esc(base.name)}</button>` : ''}</p>` : ''}
      ${rated.length ? `<p class="rate">${sterne(rated.reduce((s, e) => s + e.stars, 0) / rated.length)}<span>${L.fmtN(Math.round(rated.reduce((s, e) => s + e.stars, 0) / rated.length * 10) / 10)} aus ${plural(rated.length, 'Bewertung', 'Bewertungen')}</span></p>` : ''}${taste.length ? `<div class="tags">${taste.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}
      <div class="mixb"><span class="step"><button data-act="less" aria-label="Weniger Drinks">−</button><b>${n}</b><button data-act="more" aria-label="Mehr Drinks">+</button></span><button class="btn" data-act="mix">Cocktail mixen</button><button class="btn ghost" data-act="schon">${icon(CHECK)}Bereits gemixt</button><small>${p.ok ? runde() && v.auto && n > 1 ? `Vorschlag aus deiner Runde: ${n} Drinks` : c.n === Infinity ? 'Alles vorhanden' : `Reicht noch für ${c.n >= 99 ? '99 und mehr' : c.n} ${c.n === 1 ? 'Drink' : 'Drinks'}` : `Nicht genug im Vorrat: ${esc(p.missing.map(i => ingName(r.slots[i].ing)).join(', '))}`}</small></div>
      ${descOf(r) ? `<p class="lead" style="margin-top:10px">${esc(descOf(r))}</p>` : ''}${F.passtZu(r).length ? `<h3 class="day">Passt zu</h3><div class="chips">${F.passtZu(r).map(x => `<button class="chip" data-act="flgo" data-id="${x}">${PASST.find(p => p[0] === x)[1]}</button>`).join('')}</div>` : ''}
      <div class="sect"><h3 class="hd">${n === 1 ? 'Zutaten' : `Zutaten für ${n} Drinks`}${info('mixen')}</h3><p class="rest"><span>${c.n > 0 ? (c.n === Infinity ? 'Alles vorhanden' : `Reicht noch für ${c.n >= 99 ? '99 und mehr' : c.n} ${c.n === 1 ? 'Drink' : 'Drinks'}`) : 'Noch nicht möglich'}</span>${c.n > 0 && c.limit != null ? `<span>Zuerst ausgehen wird: ${esc(ingName(r.slots[c.limit].ing))}</span>` : ''}</p>${note('mixen')}${r.slots.map(row).join('')}${eisOrte(steps, ez, eis).map(eisReihe).join('')}${need.length > 1 ? '<button class="btn ghost wide" style="margin-top:12px" data-act="needall">Alles Fehlende auf die Einkaufsliste</button>' : ''}</div>
      ${eisWahl(ez, eis)}
      ${steps.length || r.garnish ? `<h2>Zubereitung</h2>${steps.length ? `<ol class="steps">${steps.map(x => `<li><div>${esc(x)}${eisChip(x, ez, eis)}</div></li>`).join('')}</ol>` : ''}${r.garnish ? `<p style="margin-top:12px"><b>Garnitur:</b> ${esc(r.garnish)}</p>` : ''}<h3 class="day">Das brauchst du</h3><div class="tools2">${GLASS(r.glass) ? `<button data-act="glas" data-id="${esc(r.glass)}">${pic('glas', r.glass)}<span>${esc(r.glass)}</span></button>` : ''}${toolsOf(r).map(t => W.GERAET.find(g => g[0] === t)).filter(Boolean).map(([id, l]) => `<button data-act="tool" data-id="${id}">${pic('tool', id)}<span>${l.replace(/ ?\(.*/, '')}</span></button>`).join('')}</div>` : ''}
      <h2>So klingt dieser Drink</h2><p class="lead">${songZu(r)[2]}</p><div class="list" style="margin-top:10px">${song(songZu(r))}<button class="item" data-act="sheet" data-id="musik"><span class="ic">${icon(NOTE)}</span><div><b>Songs zu allen Drinks</b></div>${icon(NEXT)}</button></div>
      ${sorten(r)}
      ${hintergrund(r)}
      ${r.note ? `<h2>Notiz</h2><p>${esc(r.note)}</p>` : ''}
      ${vars.length ? `<h2>Eigene Varianten</h2><div class="list">${vars.map(rItem).join('')}</div>` : ''}${my.length ? `<h2>Deine Ergebnisse</h2><div class="list">${my.slice(0, 6).map(logItem).join('')}</div>` : ''}${cnt ? `<p class="mut" style="margin-top:16px">Bisher ${L.fmtN(cnt)}-mal gemixt.</p>` : ''}
      <div class="row" style="margin-top:20px"><button class="btn ghost" data-act="variant">Eigene Variante</button>${r.own ? '<button class="btn ghost" data-act="editrecipe">Bearbeiten</button><button class="btn bad" data-act="delrecipe">Löschen</button>' : ''}</div></div>`, after() { stage?.dispose(); stage = null; const el = $('#stage'); el.textContent = ''; const src = pv === 'foto' ? photo : ''; el.classList.toggle('foto', !!src); if (src) el.innerHTML = `<img src="${esc(src)}" alt="Dein Foto von ${esc(r.name)}">`; else stage = new Stage(el, { drink: dlook(r, eis), name: r.name }); } };
  },
  ing(v) {
    const i = A.index.get(v.arg); if (!i) return null; const rs = A.recipes.filter(r => r.slots.some(s => L.satisfies(A.index, i.id, s.ing) || s.ing === i.id)), bs = A.live.filter(b => L.satisfies(A.index, b.ing, i.id));
    const mine = A.live.some(b => b.ing === i.id), on = mine || A.pantry.has(i.id), cart = !!A.pantryDocs.get(i.id)?.buy;
    return { title: i.l, html: `<div class="stage small" id="stage"></div><div id="bt"><p class="big">${mine ? 'Im Regal' : on ? 'Vorhanden' : 'Fehlt'}</p>${mine ? '' : `<div class="row" style="margin:10px 0"><button class="btn ${on ? 'ghost' : ''}" data-act="have" data-id="${esc(i.id)}">${on ? 'Ist aufgebraucht' : 'Habe ich'}</button><button class="btn ghost" data-act="buy" data-id="${esc(i.id)}">${cart ? 'Von der Einkaufsliste nehmen' : 'Auf die Einkaufsliste'}</button></div>`}${isBottle(i.id) ? dirLink(i) : ''}${W.WAS[i.id] ? `<p class="lead" style="margin-top:12px">${W.WAS[i.id][0]}</p><h2>Geschmack</h2><p>${W.WAS[i.id][1]}</p><h2>Gut zu wissen</h2><p>${W.WAS[i.id][2]}</p>` : ''}${ERTRAG[i.id] ? `<h2>Wie viel ist das?</h2><p>${ERTRAG[i.id][3]}</p>` : ''}${SORTE[i.id] ? `<h2>Welche Sorte passt?</h2><p><b>${SORTE[i.id][0]}</b></p><ul>${SORTE[i.id][1].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${i.p ? `<p class="mut" style="margin-top:8px">Zählt auch als ${esc(ingName(i.p))}.</p>` : ''}${bs.length ? `<h2>Im Regal</h2><div class="list">${bs.map(b => `<button class="item" data-act="bottle" data-id="${esc(b.id)}"><span class="minis">${img(b)}</span><div><b>${esc(b.name)}</b></div><span class="n">${L.fmtCl(b.ml)}</span></button>`).join('')}</div>` : ''}${rs.length ? `<h2>${plural(rs.length, 'Cocktail', 'Cocktails')} damit</h2>` : ['herb', 'spice', 'mixer'].includes(i.g) ? `<h2>Passt dazu</h2><div class="list"><button class="item" data-act="kapitel" data-id="${i.g === 'herb' && !/^(rose|lavender|verbena|thyme|bay|strawberry|blackberries|blueberry)$/.test(i.id) ? 'garnitur' : 'gin'}"><span class="minis">${pic('drink', 'gin-tonic')}</span><div><b>${i.g === 'herb' && !/^(rose|lavender|verbena|thyme|bay|strawberry|blackberries|blueberry)$/.test(i.id) ? 'Garnitur, Zeste und Rand' : 'Gin & Tonic kombinieren'}</b><small>In der Cocktail-Bibel nachlesen</small></div>${icon(NEXT)}</button></div>` : '<p class="mut" style="margin-top:14px">Noch kein Rezept mit dieser Zutat.</p>'}${rs.length ? `<div class="list">${rs.map(rItem).join('')}</div>` : ''}${i.own ? '<div class="row" style="margin-top:20px"><button class="btn bad" data-act="deling">Zutat löschen</button></div>' : ''}</div>`, after() { stage?.dispose(); stage = new Stage($('#stage'), look(i.id)); } };
  },
  value() {
    const G = Object.fromEntries(D.GROUPS), sum = l => l.reduce((s, b) => s + worth(b), 0), val = sum(A.live), paid = A.live.reduce((s, b) => s + (b.gift ? 0 : b.price || 0), 0), gifts = A.live.filter(b => b.gift), no = A.live.filter(b => !(b.price > 0));
    const rows = D.GROUPS.map(([g]) => { const l = A.live.filter(b => (A.index.get(b.ing)?.g || 'other') === g); return { l: G[g], n: l.length, v: sum(l) }; }).filter(r => r.n).sort((a, b) => b.v - a.v || b.n - a.n), mx = Math.max(1, ...rows.map(r => r.v)), top = [...A.live].filter(b => b.price > 0).sort((a, b) => worth(b) - worth(a)).slice(0, 5);
    const sug = no.map(b => [b, V.priceFor(b, pricePool())]).filter(x => x[1]);
    return { title: 'Wert und Bestand', after() { if (!V.all().length) V.load().then(x => { if (x.length && view()?.kind === 'value') refresh(); }); }, html: `<p class="big">${val ? fr(val) : 'Noch keine Preise'}${info('uebersicht')}</p>${note('uebersicht')}<p class="mut">${val ? `Restwert. Voll gekauft hast du für ${fr(paid)}.${gifts.length ? ` ${plural(gifts.length, 'Flasche ist ein Geschenk', 'Flaschen sind Geschenke')}.` : ''}` : 'Sobald eine Flasche einen Preis hat, steht hier der Wert.'}</p>
      ${sug.length ? `<div class="sect"><p>Für ${plural(sug.length, 'Flasche', 'Flaschen')} ohne Preis steht ein Richtpreis im Verzeichnis: ${sug.map(([b, r]) => `${esc(b.name)} ${chf(r.price)}`).join(', ')}.</p><button class="btn" style="margin-top:12px" data-act="fillprice">Richtpreise übernehmen</button></div>` : ''}
      <h2>Nach Gruppe</h2><div class="bars wide">${rows.map(r => `<div><span>${r.l}<small> (${r.n})</small></span><s style="width:${r.v / mx * 100}%"></s><b>${fr(r.v)}</b></div>`).join('')}</div>
      ${top.length ? `<h2>Wertvollste Flaschen</h2><div class="list">${top.map(b => bRow(b, fr(worth(b)))).join('')}</div>` : ''}
      ${no.length ? `<h2>Preis fehlt bei ${plural(no.length, 'Flasche', 'Flaschen')}</h2><p class="mut" style="margin-bottom:8px">Antippen, dann «Bearbeiten». Dort hilft die Suche bei Galaxus.</p><div class="list">${no.map(b => bRow(b, '')).join('')}</div>` : ''}` };
  },
  icon() {
    return { title: 'Icon und Name', html: `<div class="icbig"><img src="${I.svgUrl(appIcon())}" alt="App-Icon">${info('icon')}</div>${note('icon')}${E.designer({ ...I.DEFAULT, ...(A.set.icon || {}) }, A.set.name || '', APP)}
      <div class="row" style="margin-top:20px">${G.standalone() ? '' : '<button class="btn" data-act="laden">App laden</button>'}<button class="btn ghost" data-act="saveicon">Icon als Bild speichern</button><button class="btn ghost" data-act="reseticon">Zurücksetzen</button></div>${G.standalone() ? '<p class="mut" style="margin-top:14px">Eine installierte App übernimmt ein neues Icon nicht von selbst. Speichere eine Sicherung, entferne die App, installiere sie neu und lies die Sicherung wieder ein.</p>' : ''}` };
  },
  abzeichen(v) {
    const got = A.meta.badges?.got || {}, b = v.sel && BADGES.find(x => x.id === v.sel), hid = x => x.secret && !got[x.id];
    return { title: 'Abzeichen', html: `<p class="big">${BADGES.filter(x => got[x.id]).length} von ${BADGES.length}${info('abzeichen')}</p>${note('abzeichen')}${b ? `<div class="sect badge1">${badgeSvg(b, !got[b.id])}<div><h3>${hid(b) ? 'Geheimes Abzeichen' : esc(b.t)}</h3><p>${hid(b) ? 'Bleibt geheim, bis du es findest.' : esc(b.x)}</p>${b.ab && got[b.id] ? `<ul>${b.l.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${regalZu(b.id) ? `<p class="mut">${hid(b) ? 'Schaltet ein Regaldesign frei' : `Schaltet das Regaldesign «${regalZu(b.id)[1]}» frei`}</p>` : ''}<small>${got[b.id] ? 'Freigeschaltet am ' + new Date(got[b.id]).toLocaleDateString(locale()) : 'Noch nicht freigeschaltet'}</small></div></div>` : ''}
      <div class="badges">${BADGES.map(x => `<button data-act="badge" data-id="${x.id}" aria-pressed="${v.sel === x.id}">${badgeSvg(x, !got[x.id])}<span>${hid(x) ? 'Geheim' : esc(x.t)}</span></button>`).join('')}</div>${RUEGEN.some(x => got[x.id]) ? `<div class="list" style="margin-top:14px"><button class="item" data-act="kapitel" data-id="massvoll"><span class="minis">${pic('tool', 'waage')}</span><div><b>Massvoll geniessen</b><small>Was Promille bedeuten und wie der Körper abbaut</small></div>${icon(NEXT)}</button></div>` : ''}` };
  },
  daten() {
    return { title: 'Listen und Sicherung', html: `${head('Liste speichern', 'export')}<div class="row"><button class="btn" data-act="xlsx">Excel speichern</button><button class="btn ghost" data-act="csv">CSV speichern</button></div>
      ${head('Liste einlesen', 'import')}<label class="lab">Excel oder CSV mit Flaschen oder Rezepten<input type="file" id="implist" accept=".csv,.xlsx,.xls,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"></label><button class="btn ghost" data-act="vorlage" style="margin-top:10px">Leere Vorlage speichern</button>
      ${head('Sicherung', 'sicherung')}<p class="mut">${A.set.backup ? 'Zuletzt am ' + new Date(A.set.backup).toLocaleDateString(locale()) : 'Noch keine Sicherung gespeichert'}</p><div class="row" style="margin-top:12px"><button class="btn" data-act="export">Sicherung speichern</button></div><label class="lab" style="margin-top:14px">Sicherung einlesen<input type="file" id="imp" accept="application/json,.json"></label>` };
  },
  bilder() {
    const st = B.state(), fit = st ? labelFits() : [];
    return { title: 'Private Bilddatei', html: `${head(st ? `${plural(st.n, 'Bild', 'Bilder')} eingelesen` : 'Noch keine Bilder', 'bilder')}<p class="mut">${st ? `${esc(st.name)}, ${new Date(st.at).toLocaleDateString(locale())}. ${B.lasting ? 'Nur auf diesem Gerät gespeichert.' : 'Dieses Gerät erlaubt hier kein dauerhaftes Speichern, die Bilder bleiben nur bis zum Schliessen.'}` : 'Ohne Bilddatei zeigt die App ihre Standardbilder.'}</p>
      ${busy ? `<p class="sect" role="status">${esc(busy)}</p>` : `${fit.length ? `<div class="sect"><p>Für ${plural(fit.length, 'Flasche', 'Flaschen')} in deinem Regal gibt es ein Originalbild: ${esc(fit.slice(0, 6).map(([b]) => b.name).join(', '))}${fit.length > 6 ? ' und weitere' : ''}.</p><button class="btn" style="margin-top:12px" data-act="applypics">Auf die Flaschen legen</button></div>` : ''}
      <label class="btn ${st ? 'ghost' : ''} wide" style="margin-top:14px">${st ? 'Weitere Datei einlesen' : 'ZIP oder Bilder wählen'}<input type="file" id="pics" class="vh" multiple accept=".zip,application/zip,image/*"></label>${st ? '<button class="btn bad" data-act="clearpics">Bilddatei entfernen</button>' : ''}`}
      <h2>So bekommst du eine</h2><p class="mut">Stell sie selbst zusammen: Bilder wie die Flasche benennen, etwa «Campari.jpg», und einzeln oder als ZIP wählen. Eine ZIP liest du ein, ohne sie vorher zu öffnen. Die Bilder sind für dich privat, gib die Datei nicht weiter.</p>` };
  },
  liste() {
    const f = listFile; if (!f) return null; const part = (t, r, l) => r && (r.items.length || r.skipped.length) ? `<h2>${plural(r.items.length, t, l)} erkannt</h2>${r.items.length ? `<div class="list">${r.items.slice(0, 12).map(b => `<div class="item"><div><b>${esc(b.name)}</b><small>${esc(b.slots ? b.slots.map(s => ingName(s.ing)).join(', ') : [ingName(b.ing), L.fmtCl(b.size), b.price ? chf(b.price) : ''].filter(Boolean).join(', '))}</small></div></div>`).join('')}</div>${r.items.length > 12 ? `<p class="mut" style="margin-top:8px">und ${r.items.length - 12} weitere</p>` : ''}` : ''}${r.unsure?.length ? `<p class="mut" style="margin-top:8px">Bei ${r.unsure.length} ist die Zutat aus dem Namen geschätzt. Kontrolliere sie nachher in der Flasche.</p>` : ''}${r.skipped.length ? `<p class="mut" style="margin-top:8px">Nicht erkannt und weggelassen: ${esc(r.skipped.slice(0, 15).join(', '))}${r.skipped.length > 15 ? ' und weitere' : ''}</p>` : ''}` : '';
    return { title: 'Liste einlesen', form: true, html: `<p class="mut">${esc(f.name)}</p>${part('Flasche', f.b, 'Flaschen')}${part('Rezept', f.r, 'Rezepte')}<div class="row" style="margin-top:20px"><button class="btn" data-act="listin">${f.b?.items.length ? 'Ins Regal stellen' : 'Rezepte übernehmen'}</button>${f.b?.items.length ? '<button class="btn ghost" data-act="listsrc">Nur als Verzeichnis ablegen</button>' : ''}</div>` };
  },
  quellen() {
    const own = S.list('sources').reduce((m, s) => m.set(s.name, (m.get(s.name) || 0) + (s.rows?.length || 0)), new Map()), cnt = V.all().reduce((m, r) => (m[r.src] = (m[r.src] || 0) + 1, m), {});
    const sw = (n, sub, del) => `<div class="item swi"><label><span><b>${esc(n)}</b><small>${sub}</small></span><input type="checkbox" role="switch" class="tog" data-src="${esc(n)}" ${an(n) ? 'checked' : ''}></label>${del ? `<button class="x" data-act="delsrc" data-id="${esc(n)}" aria-label="${esc(n)} löschen">${icon(TRASH)}</button>` : ''}</div>`;
    return { title: 'Verzeichnisse wählen', html: `${head('Mitgeliefert', 'quellen')}<div class="list">${Object.entries(cnt).map(([k, n]) => sw(k, `${n} Flaschen mit Preis, Stand ${V.STAND}`)).join('')}${sw(EIGENE, `${D.TEMPLATES.length} bekannte Flaschen ohne Händler`)}${sw('Galaxus', V.possible() ? 'Live-Suche mit aktuellem Preis' : 'Live-Suche nur innerhalb von Claude')}</div>
      <h2>Eigene Listen</h2>${own.size ? `<div class="list">${[...own].map(([n, c]) => sw(n, `${c} Flaschen`, true)).join('')}</div>` : '<p class="mut">Noch keine. Lies unter «Listen und Sicherung» eine Händlerliste als Excel oder CSV ein.</p>'}<div class="row" style="margin-top:14px"><button class="btn" data-act="verz">Verzeichnis durchsuchen</button><button class="btn ghost" data-act="sheet" data-id="daten">Liste einlesen</button></div>`, after() { if (!V.all().length) V.load().then(x => { if (x.length) refresh(); }); } };
  },
  verzeichnis(v) {
    const src = [...new Set(dirRows().map(r => r.src))], G = Object.fromEntries(D.GROUPS), gs = D.GROUPS.map(g => g[0]).filter(g => dirRows().some(r => A.index.get(r.ing)?.g === g));
    return { title: 'Flaschenverzeichnis', html: `<input type="search" id="dq" placeholder="Name, Art, Hersteller oder Land" aria-label="Verzeichnis durchsuchen" value="${esc(v.q || '')}" style="margin-top:6px"><div class="two pick2" style="margin-top:10px"><select id="dg" aria-label="Art der Flaschen">${options([['', 'Alle Arten'], ...gs.map(g => [g, G[g]])], v.g || '')}</select><select id="do" aria-label="Sortierung">${options([['', 'Nach Name'], ['ab', 'Günstigste zuerst'], ['auf', 'Teuerste zuerst'], ['art', 'Nach Art']], v.o || '')}</select></div>${src.length > 1 ? `<select id="ds" aria-label="Quelle" style="margin-top:8px">${options([['', 'Alle Quellen'], ...src.map(x => [x, x])], v.s || '')}</select>` : ''}<div id="dl">${dirList(v)}</div><div class="row" style="margin-top:16px"><button class="btn ghost" data-act="sheet" data-id="quellen">Verzeichnisse wählen</button></div>`, after() { if (!V.all().length) V.load().then(x => { if (x.length && view() === v) refresh(); }); } };
  },
  vflasche(v) {
    const t = dirRow(v.arg); if (!t) return null; const n = A.live.filter(b => norm(b.name) === norm(t.name)).length, onList = extras().some(x => x.t === t.name);
    return { title: t.name, html: `<div class="stage small" id="stage"></div><div id="bt"><p class="big">${t.price ? chf(t.price) : esc(ingName(t.ing))}</p><p class="mut">${esc([t.price ? ingName(t.ing) : '', L.fmtCl(t.size), t.abv ? `${t.ca ? 'ca. ' : ''}${t.abv.toLocaleString('de-CH')} % Vol.` : ''].filter(Boolean).join(', '))}</p>${n ? `<p class="mut">${n}-mal in deinem Regal</p>` : ''}
      <div class="row" style="margin-top:14px"><button class="btn" data-act="dirnew" data-id="${esc(v.arg)}">Ins Regal stellen</button><button class="btn ghost" data-act="dirbuy" data-id="${esc(t.name)}">${onList ? 'Von der Einkaufsliste nehmen' : 'Auf die Einkaufsliste'}</button></div>
      ${flText(t)}<h2>Angaben</h2><p>${[esc([t.prod, t.land].filter(Boolean).join(', ')), t.price ? `Pro 4 cl ${chf(t.price / t.size * 40)}` : '', `Quelle: ${esc(t.src)}`, https(t.url) ? `<a href="${esc(https(t.url))}" target="_blank" rel="noopener noreferrer">Beim Händler ansehen</a>` : ''].filter(Boolean).join('<br>')}</p></div>`, after() { stage?.dispose(); stage = new Stage($('#stage'), dirLook(t)); } };
  },
  eintrag(v) {
    const e = A.log.find(x => x.id === v.arg); if (!e) return null; const r = e.recipe && recipe(e.recipe);
    return { title: v.neu ? 'Wie ist er geworden?' : 'Eintrag', html: `<p class="big">${esc(e.name)}</p><p class="mut">${fmtDay(e.at)}, ${fmtTime(e.at)}${e.people?.length ? ', ' + e.people.map(p => esc(p.name)).join(', ') : ''}${e.g ? `, ${Math.round(e.g)} g Alkohol` : ''}</p>
      ${!v.neu || e.g ? `<button class="btn ghost wide" style="margin-top:12px" data-act="zuteil" data-id="${esc(e.id)}">${icon(STIFT)}Drink anpassen</button>` : ''}
      <div class="sect">${head('Bewertung', 'bewertung', 'h3')}<div class="starpick" role="group" aria-label="Bewertung">${[1, 2, 3, 4, 5].map(i => `<button data-act="stern" data-id="${i}" class="${i <= (e.stars || 0) ? 'on' : ''}" aria-pressed="${i === e.stars}" aria-label="${plural(i, 'Stern', 'Sterne')}">${icon(STAR)}</button>`).join('')}</div></div>
      <div class="sect"><h3>Dein Foto</h3>${e.photo ? `<img class="mine" src="${esc(e.photo)}" alt="Dein Foto von ${esc(e.name)}">` : ''}<button class="btn ${e.photo ? 'ghost' : ''} wide" style="margin-top:10px" data-act="mixpick" ${v.lade ? 'disabled' : ''}>${v.lade ? 'Foto wird gespeichert …' : e.photo ? 'Anderes Foto wählen' : 'Foto aufnehmen oder wählen'}</button>${e.photo ? '<button class="btn bad" data-act="nomixfoto">Foto entfernen</button>' : ''}</div>
      <div class="sect"><label class="lab">Notiz<textarea id="lognote" maxlength="500" placeholder="z. B. nächstes Mal weniger Zitrone">${esc(e.note || '')}</textarea></label></div>
      <button class="btn wide" style="margin-top:14px" data-act="back">Fertig</button>${!v.neu && r ? `<button class="btn ghost wide" style="margin-top:8px" data-act="recipe" data-id="${esc(r.id)}">Zum Rezept</button>` : ''}` };
  },
  promille: v => promilleSheet(v),
  regale() {
    const l = [...topFlaschen(), ...A.live.filter(b => !topFlaschen().includes(b))].slice(0, 3), bilder = l.length === 3 ? l.map(b => `<span class="bot"><i></i>${img(b)}</span>`) : [0, 1, 3].map(i => `<span class="bot"><i></i><img data-demo="${i}" alt=""></span>`);
    const kachel = r => { const [id, n, x, bid] = r, zu = !regalFrei(r), b = zu && BADGES.find(b => b.id === bid); return `<button data-act="${zu ? 'regalzu' : 'regal'}" data-id="${zu ? bid : id}" ${zu ? 'class="zu"' : `aria-pressed="${regal() === id}"`}><span class="shelf mini" data-r="${id}"><span class="boards">${bilder.join('')}</span></span><b>${n}</b><small>${zu ? b.secret ? 'Geheimes Abzeichen' : `Abzeichen «${b.t}»` : x}</small></button>`; };
    const extra = REGALE.filter(r => r[3]), auf = extra.filter(regalFrei);
    return { title: 'Regaldesign', html: `<div class="regale">${REGALE.filter(r => !r[3]).map(kachel).join('')}</div><h2>Zum Freischalten</h2><p class="mut">${auf.length} von ${extra.length} freigeschaltet. Jedes dieser Designs gehört zu einem Abzeichen. Tippe auf ein gesperrtes, um zu sehen, wie du es bekommst.</p><div class="regale">${[...auf, ...extra.filter(r => !regalFrei(r))].map(kachel).join('')}</div>`, after: empties };
  },
  top3() {
    const top = topFlaschen(), l = [...top, ...A.live.filter(b => !top.includes(b)).sort((a, b) => a.name.localeCompare(b.name, 'de'))];
    return { title: 'Meine Top 3', html: `<p class="mut" style="margin:8px 0 12px">Bis zu drei Flaschen stehen zuoberst im Regal. Tippe sie in deiner Reihenfolge an.</p><div class="list">${l.map(b => { const i = top.indexOf(b); return `<button class="item" data-act="pin" data-id="${esc(b.id)}" aria-pressed="${i >= 0}"><span class="minis">${img(b)}</span><div><b>${esc(b.name)}</b><small>${esc(ingName(b.ing))}</small></div><span class="platz ${i >= 0 ? 'on' : ''}">${i >= 0 ? i + 1 : icon(PLUS)}</span></button>`; }).join('')}</div>` };
  },
  leute: () => ({ title: 'Personen', html: `<p class="mut" style="margin:8px 0 12px">Der Name genügt. Mit weiteren Angaben wird der Alkoholrechner genauer. Tippe auf eine Person, um sie zu ändern.</p>${A.people.length ? `<div class="list">${A.people.map(personZeile).join('')}</div>` : ''}<button class="btn wide" style="margin-top:14px" data-act="pneu">${icon(PLUS)}Person hinzufügen</button>` }),
  essen: v => essenSheet(v),
  pdet: v => personSheet(v), rzeit: v => zeitSheet(v), runden: () => rundenSheet(), nach: v => nachSheet(v), rstart: v => rundeSheet(v), zuteil: v => zuteilSheet(v), mixen: v => mixSheet(v), wer: v => werSheet(v), bilanz: v => bilanzSheet(v),
  pperson(v) {
    if (!draft) { const s = v.sitz != null && stack.at(-2)?.sitze[v.sitz], p = s ? sitzP(s) : istGast(v.arg) ? person(v.arg, abend(v.r).R) : personen().find(x => x.name === v.arg); draft = { sex: '', statur: '', kg: '', cm: '', age: '', ...(p || {}), name: s ? s.name : istGast(v.arg) ? '' : v.arg || '', was: v.arg || '', da: !s && !!p && !istGast(v.arg) }; } const d = draft, ohne = v.sitz != null || istGast(d.was);
    return { title: d.was || v.sitz != null ? 'Person bearbeiten' : 'Person hinzufügen', form: true, html: `<form id="form" data-form="person"><label class="lab">${ohne ? 'Name, freiwillig' : 'Name'}<input name="name" ${ohne ? '' : 'required'} maxlength="40" autocapitalize="words" autocomplete="off" value="${esc(d.name)}"></label><h3 class="day">Freiwillig, für eine genauere Schätzung</h3><div class="two"><label class="lab">Geschlecht<select name="sex">${options([['', 'Keine Angabe'], ['w', 'Frau'], ['m', 'Mann']], d.sex || '')}</select></label><label class="lab">Statur<select name="statur">${options([['', 'Keine Angabe'], ...P.STATUR.map(x => [x[0], x[1]])], d.statur || '')}</select></label><label class="lab">Gewicht in kg<input name="kg" inputmode="decimal" value="${esc(d.kg)}"></label><label class="lab">Körpergrösse in cm<input name="cm" inputmode="decimal" value="${esc(d.cm)}"></label><label class="lab">Alter<input name="age" inputmode="numeric" value="${esc(d.age ?? '')}"></label></div><p class="annahme"><small>Gerechnet wird mit</small><b id="pann">${annahme(zahlen(d))}</b></p><p class="mut">Die Angaben bleiben bei deinen App-Daten und gehen an niemanden. Du kannst sie jederzeit ändern.</p><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button>${d.da ? '<button type="button" class="btn bad" data-act="delperson">Angaben löschen</button>' : ''}${v.sitz != null ? '<button type="button" class="btn bad" data-act="sweg">Person entfernen</button>' : ''}</form>` };
  },
  anleitung: () => ({ title: 'Anleitung', html: T.ANLEITUNG.map(([t, x, l], i) => `<details class="doc" ${i ? '' : 'open'}><summary>${t}</summary>${x.map(p => `<p>${p}</p>`).join('')}${l ? `<div class="chips tuts">${l.map(id => `<button class="chip fl" data-act="tutorial" data-id="${id}">${icon(PLAY)}Tutorial: ${id === 'uebersicht' ? 'Überblick' : U.finde(id).t}</button>`).join('')}</div>` : ''}</details>`).join('') + '<div class="row" style="margin-top:18px"><button class="btn ghost" data-act="sheet" data-id="tutorials">Alle Tutorials</button></div>' }),
  tutorials() {
    const s = A.set.tuts || {}; return { title: 'Tutorials', html: `<div class="list" style="margin-top:8px"><button class="item" data-act="tutorial" data-id="uebersicht"><span class="ic">${icon(PLAY)}</span><div><b>Überblick</b><small>In einer Minute durch alle Reiter</small></div>${icon(NEXT)}</button></div><h2>Funktionen</h2><div class="list">${T.TUTORIALS.map(t => tutZeile(t, s.done?.[t.id])).join('')}</div>
      <label class="chk" style="margin-top:18px"><input type="checkbox" id="tutauto" ${s.off ? '' : 'checked'}>Beim ersten Benutzen einer Funktion automatisch zeigen</label>` };
  },
  /** Vor dem ersten Mixen: Grösse des Messbechers festlegen oder überspringen */
  becher() {
    return { title: 'Dein Messbecher', html: `<div class="gross1">${pic('tool', 'messbecher')}</div><h2 style="margin-top:4px">Wie viel fasst dein Messbecher?</h2><p class="mut">Danach steht im Rezept bei jeder Menge, wie voll du ihn machst. Die Grösse ist oft innen oder am Boden eingeprägt.</p>${paare()}
      <button class="btn ghost wide" style="margin-top:18px" data-act="sheet" data-id="jigger">Ich kenne die Grösse nicht</button><button class="btn wide" style="margin-top:8px" data-act="becherweg">Überspringen</button><p class="mut" style="margin-top:10px">Du kannst ihn später im «Barbuch» festlegen.</p>` };
  },
  wissen(v) {
    const b = BEREICHE.find(x => x[0] === v.arg);
    return { title: b ? b[1] : 'Cocktail-Bibel', html: `${head(b ? b[2] : 'Nachschlagen', 'wissen')}<input type="search" id="wq" placeholder="Suchen, z. B. Wermut oder Schütteln" aria-label="Cocktail-Bibel durchsuchen" value="${esc(v.q || '')}"><div id="wl">${wissenList(v)}</div>` };
  },
  tool(v) { const g = W.GERAET.find(x => x[0] === v.arg); if (!g) return null; return artikel(g[1], g[2], g[3], { tool: g[0] }, g[0] === 'messbecher' ? '<div class="row" style="margin-top:18px"><button class="btn" data-act="sheet" data-id="jigger">Messbecher-Finder öffnen</button></div>' : VIDEOS[g[0]] ? videos(g[0], g[1]) : '', A.recipes.filter(r => toolsOf(r).includes(g[0]) && !['messbecher', 'barloeffel'].includes(g[0]))); },
  musik(v) {
    const d = dienst(A.set.musik), R = runde(), heute = R ? [...new Set(abend().log.map(e => e.recipe).filter(Boolean))].map(recipe).filter(Boolean) : [];
    return { title: 'Songs zu den Drinks', html: `<p class="mut" style="margin:8px 0 12px">Jeder Drink hat seinen eigenen Song. Ein Tipp öffnet ihn.</p>
      <div class="seg three3" role="group" aria-label="Öffnen mit">${DIENSTE.map(x => `<button data-act="dienst" data-id="${x[0]}" aria-pressed="${x === d}" data-nt>${x[1]}</button>`).join('')}</div>
      ${heute.length ? `<h2>In eurer Runde</h2><div class="list">${heute.map(songReihe).join('')}</div><h2>Alle Drinks</h2>` : ''}
      <input type="search" id="mq" placeholder="Drink, Song oder Künstler" aria-label="Songs durchsuchen" value="${esc(v.q || '')}"><div id="ml">${songListe(v)}</div><p class="mut" style="margin-top:12px">Der Titel wird beim gewählten Dienst gesucht. Die Rechte liegen bei den Künstlerinnen und Künstlern.</p>` };
  },
  eis(v) {
    const e = eisArt(v.arg); if (!e) return null; const gut = A.recipes.filter(r => eisZu(r).wahl[0] === e[0]), auch = A.recipes.filter(r => eisZu(r).wahl.indexOf(e[0]) > 0);
    return artikel(e[2], `Schmilzt ${e[4]}`, [e[5], { t: 'Selber machen' }, e[6]], { tool: 'eis-' + e[0] }, `${gut.length ? `<h2>Empfohlen für</h2><div class="list">${gut.map(rItem).join('')}</div>` : ''}${auch.length ? `<h2>Passt auch zu</h2><div class="list">${auch.map(rItem).join('')}</div>` : ''}`);
  },
  glas(v) { const g = W.GLAS[v.arg]; return g ? artikel(v.arg, `Fasst meist ${g[0]}`, [g[1]], { drink: { glass: v.arg, empty: 1 } }, '', A.recipes.filter(r => r.glass === v.arg)) : null; },
  kapitel(v) {
    const k = thema(v.arg); if (!k) return null; const b = BEREICHE.find(x => x[4].includes(k[0])), n = thema(b[4][b[4].indexOf(k[0]) + 1]);
    const go = { masse: ['jigger', 'messbecher', 'Messbecher-Finder', 'Inhalt deines Bechers bestimmen'], massvoll: ['promille', 'waage', 'Alkoholrechner', 'Drinks, Bier und Wein pro Person'] }[k[0]];
    return artikel(k[1], k[2], k[3], { tool: k[4] }, `${go ? `<h2>Zum Ausprobieren</h2><div class="list"><button class="item" data-act="sheet" data-id="${go[0]}"><span class="minis">${pic('tool', go[1])}</span><div><b>${go[2]}</b><small>${go[3]}</small></div>${icon(NEXT)}</button></div>` : ''}${VIDEOS[k[0]] || W.TECHNIK.includes(k) ? videos(k[0], k[1]) : ''}${n ? `<h2>Weiter</h2><div class="list"><button class="item" data-act="next" data-id="${n[0]}"><span class="minis">${pic('tool', n[4])}</span><div><b>${n[1]}</b><small>${n[2]}</small></div>${icon(NEXT)}</button></div>` : ''}`);
  },
  filter: () => filterSheet(), bfilter: () => buchFilter(),
  jigger(v) {
    const j = v.j ||= { m: 'messen', a: { s: 'konisch' }, b: { s: 'konisch' }, ref: 5 }, unit = { messen: '', waage: 'g', zaehlen: '×' }[j.m];
    const num = (c, k, l, ph) => `<label class="lab">${l}<input inputmode="decimal" data-j="${c}.${k}" value="${esc(j[c][k] ?? '')}" placeholder="${ph}"></label>`;
    const cup = (c, t, ex) => `<div class="sect"><h3>${t}</h3>${j.m === 'messen' ? `<div class="forms" role="group" aria-label="Form">${W.FORMEN.map(([k, l, x]) => `<button type="button" data-act="jform" data-id="${c}:${k}" aria-pressed="${j[c].s === k}"><img data-form="${k}" alt=""><b>${l}</b><small>${x}</small></button>`).join('')}</div><div class="two">${num(c, 'd', 'Breite oben, cm', ex[0])}${j[c].s === 'konisch' ? num(c, 'e', 'Breite unten, cm', ex[1]) : ''}${num(c, 'h', 'Tiefe innen, cm', ex[2])}</div>` : j.m === 'waage' ? num(c, 'g', 'Gewicht des Wassers in Gramm', ex[3]) : num(c, 'n', 'So viele Löffel passen hinein', ex[4])}</div>`;
    return { title: 'Messbecher-Finder', form: true, html: `<div class="stage small" id="stage"></div>${head('Wie viel fasst dein Becher?', 'jigger')}<div class="seg three3">${[['messen', 'Abmessen'], ['waage', 'Wägen'], ['zaehlen', 'Löffel zählen']].map(([k, l]) => `<button type="button" data-act="jm" data-id="${k}" aria-pressed="${j.m === k}">${l}</button>`).join('')}</div>
      ${j.m === 'messen' ? '<p class="mut">Tippe auf die Form, die deinem Becher am nächsten kommt. Das grosse Bild zeigt sie von allen Seiten.</p>' : ''}<p class="mut">${{ waage: 'Am genauesten. Leeren Becher auf die Küchenwaage stellen, auf null setzen, randvoll mit Wasser füllen und ablesen. 1 g Wasser ist 1 ml.', messen: 'Mit dem Lineal innen messen, ohne die Wandstärke. Zwei Millimeter Fehler machen schnell zehn Prozent aus, darum gleicht die App mit üblichen Grössen ab.', zaehlen: 'Ohne Waage und Lineal: Wasser mit einem Messlöffel einfüllen und zählen. Halbe Löffel gehen auch. Besteck fasst oft weniger als ein Messlöffel.' }[j.m]}</p>
      ${j.m === 'zaehlen' ? `<div class="chips" style="margin-top:10px">${[[5, 'Teelöffel, 5 ml'], [15, 'Esslöffel, 15 ml'], [10, 'Spritze, 10 ml']].map(([k, l]) => chip('jref', k, l, j.ref === k)).join('')}</div>` : ''}
      ${cup('a', 'Grosser Becher', ['4.4', '1.9', '5', '40', '8'])}${cup('b', 'Kleiner Becher, falls vorhanden', ['3.7', '1.7', '3.4', '20', '4'])}<div id="jr">${jResult(j)}</div>
      <h2>Oder direkt wählen</h2><p class="mut" style="margin-bottom:8px">Steht die Grösse auf dem Becher, tippe sie hier an.</p>${paare()}${A.set.jigger ? `<p class="sect">Dein Messbecher: <b>${cupsText()}</b>. In den Rezepten steht bei jeder Menge, wie du sie damit abmisst.<br><button type="button" class="btn bad" data-act="jset" data-id="">Entfernen</button></p>` : ''}`, after() { jStage(j); } };
  },
  kontakt: () => ({ title: 'Rechtliches und Kontakt', html: `<h2>Kontakt</h2><div class="list"><a class="item" href="mailto:zaddyp.shakerei@gmail.com"><div><b>E-Mail</b><small>zaddyp.shakerei@gmail.com</small></div>${icon(NEXT)}</a><a class="item" href="https://github.com/zaddyp" target="_blank" rel="noopener noreferrer"><div><b>GitHub</b><small>@zaddyp</small></div>${icon(NEXT)}</a></div>
    <h2>Rechtliches</h2><div class="list">${[['sheet', 'datenschutz', 'Datenschutz'], ...Object.entries(T.RECHT).map(([k, r]) => ['recht', k, r[0]]), ['sheet', 'lizenzen', 'Lizenzen und Quellen']].map(([a, id, t]) => `<button class="item" data-act="${a}" data-id="${id}"><div><b>${t}</b></div>${icon(NEXT)}</button>`).join('')}</div><p class="foot">© 2026 @zaddyp</p>` }),
  patch: () => ({ title: 'Patch Notes', html: T.VERLAUF.map(v => `<h2>Version ${v.v}</h2><p class="mut">${v.d}</p><ul>${v.t.map(x => `<li>${x}</li>`).join('')}</ul>`).join('') }),
  bedingungen: () => ({ title: 'Bestimmungen', html: T.BEDINGUNGEN.map(([t, l]) => `<h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('') + `<p class="mut" style="margin-top:14px">${T.STAND}</p>` }),
  datenschutz: () => ({ title: 'Datenschutz', html: `<ul style="margin-top:14px">${T.DATENSCHUTZ(S.kind === 'cloud').map(x => `<li>${x}</li>`).join('')}</ul>` }),
  recht: v => T.RECHT[v.arg] ? { title: T.RECHT[v.arg][0], html: T.RECHT[v.arg][1].map(x => `<p style="margin-top:14px">${x}</p>`).join('') } : null,
  lizenzen: () => ({ title: 'Lizenzen und Quellen', html: `<div class="list" style="margin-top:12px">${T.LIZENZEN.map(([n, x, u]) => `<a class="item" href="${u}" target="_blank" rel="noopener noreferrer"><div><b>${n}</b><small>${x}</small></div></a>`).join('')}</div><h2>Verzeichnis</h2><p>${T.QUELLEN}${V.STAND}. Form und Farben sind aus den Produktbildern gemessen, die Bilder selbst sind nicht enthalten.</p><h2>Rezepte</h2><p>${D.RECIPES.length} klassische Cocktails mit gängigen Mengen, in eigenen Worten beschrieben.</p>` }),
  // Formulare: draft ist die Quelle, damit nach einem Neuladen nichts verloren geht
  fbottle(v) {
    const o = v.arg && bottle(v.arg); if (!draft) draft = o ? { ...o, size: L.round1(o.size / 10), ml: L.round1(o.ml / 10) } : { name: '', ing: 'gin', size: 70, ml: 70, abv: 40, shape: 'round', glass: '#e4efee', liquid: '#dfeaea', label: '#f1ead6', cap: '#1b1d22', price: '', bought: localIso(Date.now()).slice(0, 10), note: '', photo: '', tq: '' };
    const d = draft, sw = (k, cs) => `<div class="sw">${(cs.some(c => c[0] === d[k]) ? cs : [[d[k], 'Eigene'], ...cs]).map(([c, l]) => `<label title="${esc(l)}"><input type="radio" name="${k}" value="${esc(c)}" aria-label="${esc(l)}" ${c === d[k] ? 'checked' : ''}><span style="background:${/^#[0-9a-f]{6}$/i.test(c) ? c : '#ccc'}"></span></label>`).join('')}</div>`;
    return { title: o ? 'Flasche bearbeiten' : 'Neue Flasche', form: true, html: `<form id="form" data-form="bottle">
      <div>${head(o ? 'Angaben und Preis suchen' : 'Im Verzeichnis suchen', 'suche', 'h3')}<input type="search" name="tq" aria-label="Verzeichnis durchsuchen" value="${esc(d.tq ?? '')}" placeholder="z. B. Campari, Gin, Bourbon" style="margin-top:8px"><div class="list" id="tpl" style="margin-top:8px"></div></div>
      <div class="pv"><img id="pv" alt="Vorschau"><label class="lab" style="color:#fff">Name<input name="name" required maxlength="80" value="${esc(d.name)}"></label></div>
      <div id="photobox">${head('Flasche und Etikett', 'etikett', 'h3')}<button type="button" class="btn wide" data-act="scan" data-id="flasche" style="margin-top:8px">${icon('M4 7h4l2-3h4l2 3h4v13H4zM15.500 13a3.500 3.500 0 1 1-7 0a3.500 3.500 0 0 1 7 0z')}Flasche scannen</button><div class="row2"><button type="button" class="btn ghost" data-act="scan" data-id="etikett">${d.photo ? 'Etikett neu scannen' : 'Nur Etikett scannen'}</button>${d.photo ? '<button type="button" class="btn ghost" data-act="scan" data-id="anpassen">Etikett anpassen</button>' : ''}</div>${picOf(d) && !shot ? `<a class="btn ghost wide" style="margin-top:8px" href="${esc(picOf(d))}" target="_blank" rel="noopener noreferrer">Originalbild beim Händler öffnen</a>` : ''}<div class="paste" id="paste" contenteditable="true" role="textbox" aria-label="Kopiertes Bild einfügen" data-ph="${picOf(d) && !shot ? 'Bild dort lange antippen und kopieren. Dann hier lange antippen und einfügen.' : 'Kopiertes Bild? Hier lange antippen und einfügen.'}"></div>${d.photo ? '<button type="button" class="btn bad" data-act="nophoto">Etikettbild entfernen</button>' : ''}</div>
      <label class="lab"><span>Zählt in Rezepten als ${info('zaehlt')}</span>${note('zaehlt')}<select name="ing">${ingOptions(d.ing)}</select></label>
      <div class="two"><label class="lab">Flaschengrösse in cl<input name="size" inputmode="decimal" required value="${esc(d.size)}"></label><label class="lab">Noch drin in cl<input name="ml" inputmode="decimal" required value="${esc(d.ml)}"></label><label class="lab">Alkohol in % Vol.<input name="abv" inputmode="decimal" value="${esc(d.abv)}"></label><label class="lab">Preis in CHF<input name="price" inputmode="decimal" value="${esc(d.price)}"></label></div>
      <div class="lab">Form<div class="shapes" role="radiogroup" aria-label="Form">${[...(d.form ? [['foto', 'Umriss vom Original']] : []), ...D.SHAPES].map(([k, l]) => `<label><input type="radio" name="shape" value="${k}" ${k === d.shape ? 'checked' : ''}><img data-shape="${k}" alt=""><span>${esc(l)}</span></label>`).join('')}</div></div>${d.form && d.shape === 'foto' ? `<label class="lab">Querschnitt<select name="cut">${options(CUTS, d.cut || 'rund')}</select></label>` : ''}<div class="lab">Glas${sw('glass', D.GLASS_COLORS)}</div><div class="lab">Inhalt${sw('liquid', D.LIQUID_COLORS)}</div>
      <div class="two"><label class="lab">Etikett<input type="color" name="label" value="${esc(d.label)}"></label><label class="lab">Verschluss<input type="color" name="cap" value="${esc(d.cap)}"></label></div>
      <label class="chk"><input type="checkbox" name="gift" ${d.gift ? 'checked' : ''}>Als Geschenk erhalten</label>${d.gift ? `<label class="lab">Erhalten von<input name="from" list="gvon" maxlength="60" autocapitalize="words" autocomplete="off" value="${esc(d.from || '')}" placeholder="z. B. Anna"></label><datalist id="gvon">${[...new Set([...A.bottles.map(b => b.from), ...A.people].filter(Boolean))].map(n => `<option value="${esc(n)}">`).join('')}</datalist>` : ''}
      <label class="lab">${d.gift ? 'Erhalten am' : 'Gekauft am'}<input type="date" name="bought" value="${esc(d.bought)}"></label><label class="lab">Notiz<textarea name="note" maxlength="1000">${esc(d.note)}</textarea></label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>`, after() { preview(); tpls(); V.load().then(() => { if (view() === v) tpls(); }); } };
  },
  frecipe(v) {
    const o = v.arg && recipe(v.arg); if (!draft) { const c = o ? JSON.parse(JSON.stringify(o)) : { name: '', slots: [{ ing: 'gin', n: 4, u: 'cl' }], glass: 'Tumbler', method: 'Gerührt', garnish: '', steps: '', note: '', sig: true }; if (v.variant) { c.base = o.own && o.base ? o.base : o.id; delete c.id; c.name = `${tr(o.name)} ${tr('nach meiner Art')}`; c.sig = false; c.steps = stepsOf(o).map(tr).join('\n'); c.desc = tr(descOf(o)); } delete c.builtin; delete c.own; draft = c; }
    const d = draft, U = Object.entries(D.UNIT_LABEL);
    return { title: v.variant ? 'Eigene Variante' : o ? 'Rezept bearbeiten' : 'Neues Rezept', form: true, html: `<form id="form" data-form="recipe"><label class="lab">Name<input name="name" required maxlength="80" value="${esc(d.name)}"></label>${d.base && recipe(d.base) ? `<p class="mut">Variante von ${esc(recipe(d.base).name)}. Das Original bleibt unverändert.</p>` : ''}
      <div><h3>Zutaten für einen Drink</h3>${d.slots.map((s, i) => { const bs = A.bottles.filter(b => !b.gone && L.satisfies(A.index, b.ing, s.ing)); return `<div class="edit"><select name="s${i}ing" aria-label="Zutat">${ingOptions(s.ing)}</select><button type="button" class="x" data-act="rmslot" data-id="${i}" aria-label="Zutat entfernen">${icon(TRASH)}</button><input name="s${i}n" inputmode="decimal" aria-label="Menge" value="${esc(s.n)}"><select name="s${i}u" aria-label="Einheit">${options(U, s.u)}</select><span></span>${bs.length ? `<select class="pin" name="s${i}bottle" aria-label="Bestimmte Flasche">${options([['', 'Jede passende Flasche'], ...bs.map(b => [b.id, 'Nur ' + b.name])], s.bottle || '')}</select>` : ''}<label class="chk"><input type="checkbox" name="s${i}opt" ${s.opt ? 'checked' : ''}>Darf fehlen</label></div>`; }).join('')}<button type="button" class="btn ghost" style="margin-top:12px" data-act="addslot">Zutat hinzufügen</button></div>
      <div class="two"><label class="lab">Glas<input name="glass" list="gl" value="${esc(d.glass)}"></label><label class="lab">Art<input name="method" list="me" value="${esc(d.method)}"></label></div><datalist id="gl">${D.GLASSES.map(g => `<option value="${g}">`).join('')}</datalist><datalist id="me">${D.METHODS.map(g => `<option value="${g}">`).join('')}</datalist>
      <label class="lab">Eis im Glas<select name="eis">${options([['', 'Automatisch'], ...EIS.map(e => [e[0], e[2]])], d.eis || '')}</select></label><label class="lab">Garnitur<input name="garnish" value="${esc(d.garnish)}"></label><label class="lab">Beschrieb<textarea name="desc" maxlength="1000" placeholder="Wie schmeckt der Drink?">${esc(d.desc)}</textarea></label><label class="lab">Zubereitung, ein Schritt pro Zeile<textarea name="steps" rows="5" maxlength="3000">${esc(d.steps)}</textarea></label><label class="lab">Notiz<textarea name="note" maxlength="1000">${esc(d.note)}</textarea></label><label class="chk"><input type="checkbox" name="sig" ${d.sig ? 'checked' : ''}>Signature-Cocktail</label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>` };
  },
  fing() { draft ||= { l: '', g: 'mixer', p: '' }; return { title: 'Neue Zutat', form: true, html: `<form id="form" data-form="ing"><label class="lab">Name<input name="l" required maxlength="60" value="${esc(draft.l)}"></label><label class="lab">Gruppe<select name="g">${options(D.GROUPS, draft.g)}</select></label><label class="lab">Zählt auch als<select name="p"><option value="">Nichts anderes</option>${ingOptions(draft.p)}</select></label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>` }; },
};
const GLASS = g => W.GLAS[g];
/** Lernvideos: geprüfte Verweise und eine Suche. Es wird nichts eingebettet, YouTube öffnet erst nach dem Antippen. */
const videos = (id, title) => `<h2>Lernvideos</h2><div class="list">${(VIDEOS[id] || []).map(v => `<a class="item" href="${videoUrl(v)}" target="_blank" rel="noopener noreferrer"><span class="ic">${icon(PLAY)}</span><div><b data-nt>${esc(v[0])}</b><small>YouTube, ${v[2] === 'de' ? 'Deutsch' : 'Englisch'}</small></div>${icon(NEXT)}</a>`).join('')}<a class="item" href="${esc(suchUrl(tr(title) + ({ fr: ' cocktail recette', en: ' cocktail how to' }[lang] || ' Cocktail mixen')))}" target="_blank" rel="noopener noreferrer"><span class="ic">${icon('M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5')}</span><div><b>Auf YouTube suchen</b><small>Weitere Videos zu diesem Thema</small></div>${icon(NEXT)}</a></div>`;
/** Inhalt, Geschmack und Verwendung einer Flasche. Bekannte Marken haben einen eigenen Text, sonst gilt der ihrer Zutat. */
function flText(b) {
  const m = marke(b.name), w = W.WAS[b.ing]; if (!m && !w) return ''; const link = w ? `<button class="item" data-act="ing" data-id="${esc(b.ing)}"><span class="minis">${zimg(b.ing)}</span><div><b>${esc(ingName(b.ing))}</b><small>In der Cocktail-Bibel nachlesen</small></div>${icon(NEXT)}</button>` : '';
  return `<h2>Was drin ist</h2><p class="lead">${m ? m.was : w[0]}</p><dl class="facts"><dt>Geschmack und Aromen</dt><dd>${m ? m.aroma : w[1]}</dd>${m ? `<dt>Passt am besten</dt><dd>${m.passt}</dd>` : ''}${w ? `<dt>Gut zu wissen</dt><dd>${w[2]}</dd>` : ''}</dl><div class="list" style="margin-top:12px">${link}</div>`;
}
const NOTE = 'M9 18V6l11-2v12M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0z', musikRow = () => `<button class="item" data-act="sheet" data-id="musik"><span class="ic">${icon(NOTE)}</span><div><b>Songs zu den Drinks</b><small>Zu jedem Drink der passende Song</small></div>${icon(NEXT)}</button>`;
/** Ein Titel als Link zum gewählten Dienst. Geöffnet wird die Suche dort, eingebettet wird nichts. */
const song = s => `<a class="item" href="${esc(songUrl(s, A.set.musik))}" target="_blank" rel="noopener noreferrer"><span class="ic">${icon(PLAY)}</span><div><b data-nt>${esc(s[1])}</b><small data-nt>${esc(s[0])}</small></div>${icon(NEXT)}</a>`;
/** Zeile in der Songliste: Bild und Name des Drinks, dazu sein Song */
const songReihe = r => { const s = songZu(r); return `<a class="item" href="${esc(songUrl(s, A.set.musik))}" target="_blank" rel="noopener noreferrer"><span class="minis">${pic('drink', r.id)}</span><div><b data-nt>${esc(r.name)}</b><small data-nt>${esc(s[1])}<br>${esc(s[0])}</small></div>${icon(PLAY)}</a>`; };
function songListe(v) {
  const q = norm(v.q || ''), l = A.recipes.filter(r => !q || norm(`${r.name} ${songZu(r).slice(0, 2).join(' ')}`).includes(q)).sort((a, b) => a.name.localeCompare(b.name, 'de'));
  return l.length ? `<div class="list" style="margin-top:12px">${l.map(songReihe).join('')}</div>` : '<p class="none">Kein Song gefunden.</p>';
}
/** Eis im Rezept: bei den Zutaten mit Verweis in die Bar-Bibel, dazu die Auswahl fürs Glas. Sie zeigt sich im 3D-Bild. */
const eisReihe = ([k, ort]) => `<button class="slot eisz" data-act="eis" data-id="${k}">${pic('tool', 'eis-' + k)}<span><b>${eisArt(k)[2]}</b><small>${ort}</small></span>${icon(NEXT)}</button>`;
const eisChip = (s, ez, id) => (k => k ? `<button class="chip eisc" data-act="eis" data-id="${k}">${pic('tool', 'eis-' + k)}<span>${eisArt(k)[2]}</span>${icon(NEXT)}</button>` : '')(eisSchritt(s, ez, id));
const eisWahl = ({ wahl }, id) => wahl.length < 2 ? '' : `<div class="sect"><h3>Eis wählen</h3><div class="tools2 eisw" role="group" aria-label="Eis wählen">${wahl.map((k, i) => `<button data-act="eiswahl" data-id="${k}" aria-pressed="${k === id}">${pic('tool', 'eis-' + k)}<span>${eisArt(k)[2]}</span>${i ? '' : '<small>Empfohlen</small>'}</button>`).join('')}</div></div>`;
/** Empfohlene Sorte für Filler und Säfte im Rezept */
const sorten = r => { const l = [...new Set(r.slots.map(s => s.ing))].filter(id => SORTE[id] && !['sugar', 'lime', 'lemon'].includes(id)); return l.length ? `<h2>Welche Sorte passt?</h2><div class="list">${l.map(id => `<button class="item" data-act="ing" data-id="${id}"><span class="minis">${zimg(id)}</span><div><b>${SORTE[id][0]}</b><small>${esc(ingName(id))}</small></div>${icon(NEXT)}</button>`).join('')}</div>` : ''; };
/** Bibel-Teil eines Rezepts: warum er funktioniert, Varianten, Kniff, Verwandte, Videos */
function hintergrund(r) {
  const k = BIBEL[r.id] || DRINKS[r.id], l = F.verwandt(r, A.recipes); if (!k) return l.length ? `<h2>Verwandte Drinks</h2><div class="list">${l.map(rItem).join('')}</div>` : '';
  return `<h2>Aus der Cocktail-Bibel</h2><dl class="facts">${k.w ? `<dt>Warum er funktioniert</dt><dd>${k.w}</dd>` : ''}${k.x ? `<dt>Kniff</dt><dd>${k.x}</dd>` : ''}${k.v ? `<dt>Varianten</dt><dd>${k.v}</dd>` : ''}</dl>${l.length ? `<h2>Verwandte Drinks</h2><div class="list">${l.map(rItem).join('')}</div>` : ''}${videos(r.id, r.name)}`;
}
// ---------- Filter ----------
const FL = () => ({ passt: id => PASST.find(p => p[0] === id)[1], aroma: id => F.AROMA.find(p => p[0] === id)[1], staerke: id => F.STAERKE.find(p => p[0] === id)[1], glas: id => id, mit: ingName, ohne: id => 'Ohne ' + F.OHNE.find(p => p[0] === id)[1] });
const filterTags = () => Object.entries(FL()).flatMap(([k, name]) => [].concat(ui.fl[k] || []).map(id => [k, id, name(id)]));
const treffer = f => A.recipes.filter(r => F.trifft(r, f, A.index)).length;
function filterSheet() {
  const f = ui.fl, one = (k, id, l) => { const on = Array.isArray(f[k]) ? f[k].includes(id) : f[k] === id, n = on ? 1 : treffer({ ...f, [k]: Array.isArray(f[k]) ? [...f[k], id] : id }); return `<button class="chip" data-act="fl" data-id="${k}:${esc(id)}" aria-pressed="${on}" ${n ? '' : 'disabled'}>${esc(l)}</button>`; };
  const sec = (t, k, l) => `<h3 class="day">${t}</h3><div class="chips">${l.map(([id, x]) => one(k, id, x)).join('')}</div>`, n = treffer(f);
  const mine = [...new Set(A.live.map(b => b.ing))].filter(id => !f.mit.includes(id) && treffer({ ...f, mit: [...f.mit, id] })).slice(0, 12);
  return { title: 'Cocktails filtern', html: `${head('Was suchst du?', 'filter')}
    ${sec('Anlass', 'passt', PASST.filter(p => p[2] === 'anlass'))}${sec('Passt zum Essen', 'passt', PASST.filter(p => p[2] === 'essen'))}
    <h3 class="day">Möglich mit</h3><div class="chips">${f.mit.map(id => one('mit', id, ingName(id))).join('')}${mine.map(id => one('mit', id, ingName(id))).join('')}</div><select id="flmit" aria-label="Zutat hinzufügen" style="margin-top:8px"><option value="">Andere Zutat wählen</option>${ingOptions('')}</select>
    ${sec('Geschmack', 'aroma', F.AROMA)}${sec('Stärke', 'staerke', F.STAERKE)}${sec('Glas', 'glas', Object.keys(W.GLAS).map(g => [g, g]))}${sec('Ohne', 'ohne', F.OHNE)}
    <div class="sticky"><button class="btn ghost" data-act="flreset" ${F.anzahl(f) ? '' : 'disabled'}>Zurücksetzen</button><button class="btn" data-act="flshow">${plural(n, 'Cocktail', 'Cocktails')} anzeigen</button></div>` };
}
const monatName = m => new Date(2026, m - 1, 1).toLocaleDateString(locale(), { month: 'long' }), rundeName = r => new Date(r.at).toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' });
/** Gewählte Filter des Trinkbuchs: [Feld, Wert, Text] */
function buchTags() {
  const f = ui.bf, r = runden().find(r => r.id === f.runde), d = new Date(f.jahr, (f.monat || 1) - 1, f.tag || 1);
  return [f.jahr && ['zeit', '', f.monat ? d.toLocaleDateString(locale(), { ...(f.tag ? { day: 'numeric' } : {}), month: 'long', year: 'numeric' }) : String(f.jahr)], ...f.leute.map(n => ['leute', n, n]), f.runde && ['runde', f.runde, f.runde === 'ja' ? 'In einer Runde' : f.runde === 'nein' ? 'Ausserhalb einer Runde' : `Runde vom ${r ? rundeName(r) : ''}`], f.art && ['art', f.art, BU.ARTEN.find(a => a[0] === f.art)[1]]].filter(Boolean);
}
function buchFilter() {
  const f = ui.bf, R = runden(), z = BU.zeiten(A.log, f), n = BU.filtern(A.log, f, R).length, c = (k, id, l, on) => `<button class="chip" data-act="bf" data-id="${k}:${esc(id)}" aria-pressed="${!!on}">${esc(l)}</button>`, sec = (t, l) => l.length ? `<h3 class="day">${t}</h3><div class="chips">${l.join('')}</div>` : '';
  return { title: 'Trinkbuch filtern', html: `${sec('Jahr', z.jahre.map(j => c('jahr', j, String(j), f.jahr === j)))}${sec('Monat', z.monate.map(m => c('monat', m, monatName(m), f.monat === m)))}${sec('Tag', z.tage.map(t => c('tag', t, `${t}.`, f.tag === t)))}
    ${sec('Personen', A.people.map(p => c('leute', p, p, f.leute.includes(p))))}
    ${R.length ? `${sec('Runden', [c('runde', 'ja', 'In einer Runde', f.runde === 'ja'), c('runde', 'nein', 'Ausserhalb einer Runde', f.runde === 'nein')])}<select id="bfr" aria-label="Bestimmte Runde" style="margin-top:8px">${options([['', 'Bestimmte Runde wählen'], ...[...R].sort((a, b) => b.at - a.at).map(r => [r.id, rundeName(r) + ', ' + fmtTime(Z.beginn(r))])], ['ja', 'nein'].includes(f.runde) ? '' : f.runde)}</select>` : ''}
    ${sec('Getränk', BU.ARTEN.filter(a => f.art === a[0] || BU.filtern(A.log, { ...BU.leer(), art: a[0] }, []).length).map(a => c('art', a[0], a[1], f.art === a[0])))}
    <div class="sticky"><button class="btn ghost" data-act="bfreset" ${BU.anzahl(f) ? '' : 'disabled'}>Zurücksetzen</button><button class="btn" data-act="bfzeig">${plural(n, 'Eintrag', 'Einträge')} anzeigen</button></div>` };
}
/** Einkaufsmenge zu einer Zutat: aus den gewählten Rezepten, sonst aus der üblichen Menge */
const jeDrink = () => A.set.drinks || 6;
function menge(id) {
  const use = A.recipes.flatMap(r => { const s = r.slots.find(s => s.ing === id); return s ? [[r, s]] : []; }); if (!use.length) return null;
  const rez = use.filter(([r]) => A.pantryDocs.get(id)?.rez?.includes(r.id)), sort = use.map(x => x[1]).sort((a, b) => a.n - b.n), l = rez.length ? rez.map(x => x[1]) : [sort[sort.length >> 1]], n = jeDrink();
  const m = einkauf(id, l.map(s => [s, n]), isBottle(id) ? 700 : 0); if (!m) return null; const t = m.text || (m.ml >= 20 && id !== 'sugar' ? L.fmtCl(m.ml) + (m.n ? `, ${plural(m.n, 'Flasche', 'Flaschen')}` : '') : ''); return t ? { t: m.text && m.ml >= 20 ? `${t} (${L.fmtCl(m.ml)})` : t, rez: rez.map(x => x[0]) } : null;
}
/** Zutaten mit 3D-Bild und Knopf für die Einkaufsliste */
function zeilen(ids) {
  const da = id => A.live.some(b => L.satisfies(A.index, b.ing, id)) || A.have.has(id), buy = id => A.pantryDocs.get(id)?.buy, open = ids.filter(id => !da(id) && !buy(id));
  return `<div class="list zl">${ids.map(id => `<div class="item"><button class="go" data-act="ing" data-id="${id}"><span class="minis">${zimg(id)}</span><span><b>${esc(ingName(id))}</b><small>${da(id) ? 'Hast du schon' : buy(id) ? 'Auf der Einkaufsliste' : 'Fehlt noch'}</small></span></button>${da(id) ? `<span class="okk" aria-hidden="true">${icon(CHECK)}</span>` : `<button class="cartb" data-act="buy" data-id="${id}" aria-pressed="${!!buy(id)}" aria-label="${esc(ingName(id))} ${buy(id) ? 'von der Einkaufsliste nehmen' : 'zur Einkaufsliste hinzufügen'}">${icon(buy(id) ? CHECK : CART)}<span>Liste</span></button>`}</div>`).join('')}${open.length > 1 ? `<button class="item" data-act="buyall" data-id="${open.join()}"><span class="ic">${icon(CART)}</span><div><b>Zur Einkaufsliste hinzufügen</b><small>Alle ${open.length} fehlenden auf einmal</small></div></button>` : ''}</div>`;
}
/** Wissensartikel mit Modell, Text und passenden Cocktails */
const eisZeile = e => `<button class="item" data-act="eis" data-id="${e[0]}"><span class="minis">${pic('tool', 'eis-' + e[0])}</span><div><b>${e[2]}</b><small>${e[3]}</small></div>${icon(NEXT)}</button>`;
const artikel = (title, sub, text, model, extra = '', rs = []) => ({ title, html: `<div class="stage small" id="stage"></div><div id="bt"><p class="big">${title}</p><p class="mut">${sub}</p>${text.map(x => x.e ? `<div class="list" style="margin-top:12px">${EIS.map(eisZeile).join('')}</div>` : x.z ? zeilen(x.z) : x.g ? `<div class="tools2">${x.g.map(id => `<button data-act="tool" data-id="${id}">${pic('tool', id)}<span>${W.GERAET.find(g => g[0] === id)[1].replace(/ ?\(.*/, '')}</span></button>`).join('')}</div>` : x.t ? `<h2>${x.t}</h2>` : x.l ? `<ul class="bul">${x.l.map(y => `<li>${y}</li>`).join('')}</ul>` : `<p class="lead" style="margin-top:12px">${x}</p>`).join('')}${extra}${rs.length ? `<h2>${plural(rs.length, 'Cocktail', 'Cocktails')} damit</h2><div class="list">${rs.map(rItem).join('')}</div>` : ''}</div>`, after() { stage?.dispose(); stage = new Stage($('#stage'), { ...model, name: title }); } });
/** Ein Thema der Bibel: Kapitel oder Technik, gleicher Aufbau */
const thema = id => KAPITEL.find(k => k[0] === id) || W.TECHNIK.find(t => t[0] === id);
const BASIS = [['gin', 'Gin'], ['whisky', 'Whisky und Whiskey'], ['rum', 'Rum und Cachaça'], ['vodka', 'Vodka'], ['agave', 'Tequila und Mezcal'], ['brandy', 'Cognac und Obstbrand'], ['aperitif', 'Aperitif, Likör und Schaumwein'], ['ohne', 'Ohne Alkohol']];
/** Wichtigste Spirituose eines Drinks, für die Gliederung in der Bibel */
function basis(r) {
  if (F.ohneAlkohol(r, A.index)) return 'ohne'; const s = r.slots.filter(s => A.index.get(s.ing)?.g === 'spirit' && s.ing !== 'absinthe').sort((a, b) => L.slotMl(b) - L.slotMl(a))[0]; if (!s) return 'aperitif';
  const is = id => L.satisfies(A.index, s.ing, id); return is('gin') ? 'gin' : is('whisky') ? 'whisky' : is('rum') || is('cachaca') ? 'rum' : is('vodka') ? 'vodka' : is('tequila') || is('mezcal') ? 'agave' : 'brandy';
}
function wissenList(v) {
  const c = v.arg || '', q = (v.q || '').trim(), row = (act, id, p, t, x) => `<button class="item" data-act="${act}" data-id="${esc(id)}"><span class="minis">${p}</span><div><b>${esc(t)}</b><small>${esc(x)}</small></div>${icon(NEXT)}</button>`, cut = y => { const x = tr(y); return x.length > 78 ? x.slice(0, x.lastIndexOf(' ', 76)) + ' …' : x; }, G = Object.fromEntries(D.GROUPS);
  const plain = x => x.l || x.t || (x.z || x.g || x.e ? '' : x), tRow = k => row('kapitel', k[0], pic('tool', k[4]), k[1], k[2]), rRow = r => row('recipe', r.id, pic('drink', r.id), r.name, tasteOf(r).join(', ') || r.slots.map(s => ingName(s.ing)).join(', ')), iRow = i => row('ing', i.id, zimg(i.id), i.l, cut(W.WAS[i.id][0])), gRow = t => row('tool', t[0], pic('tool', t[0]), t[1], t[2]), lRow = ([k, g]) => row('glas', k, pic('glas', k), k, g[0]);
  const az = (a, b) => (a.name || a.l).localeCompare(b.name || b.l, 'de'), drinks = [...A.recipes].sort(az), ings = A.ings.filter(i => W.WAS[i.id]).sort(az), themen = b => b[4].map(thema), list = (t, l) => l.length ? `${t ? `<h2>${t}</h2>` : ''}<div class="list">${l.join('')}</div>` : '';
  if (q) { // Suche: Treffer im Namen zuerst, dann im Text, nach Bereichen geordnet
    const all = [...BEREICHE.map(b => [b[0], b[1], [...themen(b).map(k => [k[1], [k[2], ...k[3].flatMap(plain)], () => tRow(k)]), ...(b[0] === 'mixen' ? EIS.map(e => [e[2], [e[3], e[5], e[6]], () => eisZeile(e)]) : [])]]), ['drinks', 'Drinks', drinks.map(r => [r.name, [descOf(r), ...tasteOf(r)], () => rRow(r)])], ['zutaten', 'Zutaten', ings.map(i => [i.l, [...W.WAS[i.id], G[i.g]], () => iRow(i)])], ['geraet', 'Ausrüstung', [...W.GERAET.map(t => [t[1], [t[2], ...t[3]], () => gRow(t)]), ...Object.entries(W.GLAS).map(g => [g[0], g[1], () => lRow(g)])]]].filter(b => !c || b[0] === c);
    const top = all.flatMap(b => b[2].filter(x => hit(q, x[0]))), rest = new Map(); for (const [, t, l] of all) for (const x of l) if (!top.includes(x) && hit(q, x[0], ...x[1])) rest.set(t, [...(rest.get(t) || []), x[2]()]);
    return list('Treffer', top.map(x => x[2]())) + [...rest].map(([t, l]) => list(t, l)).join('') || '<p class="none">Dazu steht noch nichts in der Bibel.</p>';
  }
  const fach = (id, t, l) => l.length ? `<details class="doc fach" data-fach="${id}" ${v.auf === id ? 'open' : ''}><summary>${t}<small>${l.length}</small></summary><div class="list">${l.join('')}</div></details>` : '';
  if (c === 'drinks') return BASIS.map(([k, t]) => fach(k, t, drinks.filter(r => basis(r) === k).map(rRow))).join('');
  const b = BEREICHE.find(x => x[0] === c); if (!b) return `<div class="areas">${BEREICHE.map(x => { const n = { drinks: drinks.length, zutaten: ings.length + x[4].length, geraet: W.GERAET.length + Object.keys(W.GLAS).length, mixen: x[4].length + EIS.length }[x[0]] || x[4].length; return `<button data-act="wissen" data-id="${x[0]}">${x[0] === 'drinks' ? pic('drink', 'mojito') : x[0] === 'zutaten' ? zimg('juniper') : pic('tool', x[3])}<b>${x[1]}</b><small>${x[2]}</small><em>${n} ${n === 1 ? 'Eintrag' : 'Einträge'}</em></button>`; }).join('')}</div>${list('Schnell gefragt', ['hausbar', 'retten', 'gin', 'massvoll'].map(id => tRow(thema(id))))}`;
  return `<div style="height:12px"></div>${list('', themen(b).map(tRow))}${c === 'mixen' ? list('Eis-Arten', EIS.map(eisZeile)) : ''}${c === 'zutaten' ? `<div style="height:10px"></div>${D.GROUPS.map(([g, l]) => fach(g, l, ings.filter(i => i.g === g).map(iRow))).join('')}` : ''}${c === 'geraet' ? list('Werkzeuge', W.GERAET.map(gRow)) + list('Gläser', Object.entries(W.GLAS).map(lRow)) : ''}${c === 'gast' ? list('Rechner', [row('sheet', 'promille', pic('glas', 'Weinglas'), 'Alkoholrechner', 'Drinks, Bier und Wein pro Person')]) + list('Musik', [musikRow()]) : ''}`;
}
// ---------- Flaschenverzeichnis ----------
/** Verweis von einer Zutat auf die Flaschen im Verzeichnis */
const dirLink = i => { const n = dirRows().filter(t => L.satisfies(A.index, t.ing, i.id)).length; return n ? `<div class="list" style="margin-top:4px"><button class="item" data-act="verz" data-id="${esc(i.l)}"><span class="ic">${icon(LUPE)}</span><div><b>${plural(n, 'Flasche', 'Flaschen')} im Verzeichnis</b><small>Preise vergleichen und auswählen</small></div>${icon(NEXT)}</button></div>` : ''; };
function dirList(v) {
  const q = (v.q || '').trim(), ord = D.GROUPS.map(g => g[0]), g = t => A.index.get(t.ing)?.g, byIng = q && A.ings.find(i => norm(i.l) === norm(q)); let l = dirRows().filter(t => (!v.g || g(t) === v.g) && (!v.s || t.src === v.s) && (byIng ? L.satisfies(A.index, t.ing, byIng.id) || hit(q, t.name) : dirHit(t, q)));
  const name = (a, b) => a.name.localeCompare(b.name, 'de'); l.sort({ ab: (a, b) => (a.price || 1e9) - (b.price || 1e9) || name(a, b), auf: (a, b) => (b.price || 0) - (a.price || 0) || name(a, b), art: (a, b) => ord.indexOf(g(a)) - ord.indexOf(g(b)) || ingName(a.ing).localeCompare(ingName(b.ing), 'de') || name(a, b) }[v.o] || ((a, b) => q ? norm(b.name).startsWith(norm(q)) - norm(a.name).startsWith(norm(q)) || name(a, b) : name(a, b)));
  const mine = new Set(A.live.map(b => norm(b.name))), row = t => `<button class="item" data-act="dir" data-id="${esc(t.k)}"><span class="minis"><img data-dir="${esc(t.k)}" alt=""></span><div><b>${esc(t.name)}</b><small>${esc([ingName(t.ing), L.fmtCl(t.size), t.land].filter(Boolean).join(', '))}<br>${esc(t.src)}${mine.has(norm(t.name)) ? ', in deinem Regal' : ''}</small></div>${t.price ? `<span class="n sm">${chf(t.price)}</span>` : ''}</button>`, n = v.n || 30, gr = gx?.q === q ? gx.rows || [] : [];
  return `<p class="mut" style="margin:12px 0 8px">${plural(l.length, 'Flasche', 'Flaschen')}</p>${l.length ? `<div class="list">${l.slice(0, n).map(row).join('')}${l.length > n ? `<button class="item" data-act="dirmore"><div><b>Mehr anzeigen</b><small>${n} von ${l.length}</small></div></button>` : ''}</div>` : `<p class="none">${dirRows().length ? 'Nichts gefunden. Prüfe die Schreibweise oder wähle «Alle Arten».' : 'Alle Verzeichnisse sind ausgeschaltet.'}</p>`}${q && V.possible() && an('Galaxus') ? `<h2>Galaxus</h2>${gr.length ? `<div class="list">${gr.map(row).join('')}</div>` : gx?.q === q ? `<p class="none" style="padding:14px">${gx.busy ? 'Galaxus wird abgefragt …' : esc(gx.err || 'Bei Galaxus nichts Passendes gefunden.')}</p>` : `<div class="list"><button class="item" data-act="dirgx"><div><b>Bei Galaxus suchen</b><small>Aktuelles Angebot mit Preis</small></div>${icon(NEXT)}</button></div>`}` : ''}`;
}
const dirShow = () => { $('#dl').innerHTML = dirList(view()); paint($('#dl')); };
// ---------- Gesellige Runde und Alkoholrechner ----------
const personen = () => A.meta.promille?.people || [];
/** Gäste ohne Namen heissen «Person 1» und so weiter. Sie gehören nur zu ihrer Runde und tauchen sonst nirgends als Vorschlag auf. */
const istGast = n => /^Person \d+$/.test(n), person = (name, R = runde()) => istGast(name) ? { ...(R?.gast?.[name] || {}), name } : personen().find(p => p.name === name) || { name };
/** Womit gerechnet wird, Angaben und Annahmen zusammen */
const annahme = p => { const k = P.koerper(p); return `${k.sex === 'w' ? 'Frau' : 'Mann'}, ${L.fmtN(k.kg)} kg, ${L.fmtN(k.cm)} cm`; }, zahlen = d => { const z = x => L.num(x) > 0 ? L.num(x) : ''; return { ...d, kg: z(d.kg), cm: z(d.cm) }; };
const genau = p => p.sex && (p.kg || p.statur), stand = p => `${genau(p) ? '' : 'Annahme: '}${annahme(p)}`;
/** Neuer Name: gilt überall, auch in früheren Runden und im Trinkbuch. Bei Gästen nur in ihrer Runde, «Person 1» gibt es an jedem Abend neu. */
function umbenennen(alt, neu, R = runde()) {
  const da = n => norm(n) === norm(alt), um = l => [...new Set(l.map(n => da(n) ? neu : n))], gast = istGast(alt), drin = e => !gast || (R && e.at >= (R.von || R.at) && e.at <= (R.end || Infinity));
  const leute = l => { const m = new Map(); for (const p of l) { const n = p.name && da(p.name) ? neu : p.name; m.set(n, { ...p, name: n, n: (m.get(n)?.n || 0) + p.n }); } return [...m.values()]; };
  if (!gast) for (const p of S.list('people')) if (da(p.name)) save(S.put('people', { ...p, name: neu }));
  for (const e of S.list('log')) if (drin(e) && (e.people || []).some(p => p.name && da(p.name))) save(S.put('log', { ...e, people: leute(e.people) }));
  if (runden().some(r => r.who.some(da))) rundenSet(l => l.map(r => { if (gast && r.id !== R?.id) return r; const g = { ...(r.gast || {}) }; delete g[alt]; return { ...r, who: um(r.who), gast: g, fahrer: r.fahrer && da(r.fahrer) ? neu : r.fahrer || '' }; }));
  if (A.meta.ruegen?.list?.some(x => da(x.name))) setMeta('ruegen', { list: A.meta.ruegen.list.map(x => da(x.name) ? { ...x, name: neu } : x) });
  if (speisen().some(s => s.who.some(da))) essenSet(l => l.map(s => gast && s.r !== R?.id ? s : { ...s, who: um(s.who) }));
  for (const v of stack) { if (v.kind === 'pdet' && da(v.arg)) v.arg = neu; if (Array.isArray(v.sel)) v.sel = um(v.sel); if (v.w) v.w = Object.fromEntries(Object.entries(v.w).map(([n, w]) => [da(n) ? neu : n, w])); v.html = null; }
  ui.bf.leute = [...new Set(ui.bf.leute.map(n => da(n) ? neu : n))];
}
const uhr = t => `${new Date(t).toDateString() === new Date().toDateString() ? '' : new Date(t).toLocaleDateString(locale(), { weekday: 'short' }) + ' '}${fmtTime(t)}`, pm1 = x => x.toLocaleString('de-CH', { minimumFractionDigits: 1, maximumFractionDigits: 1 }), pm = x => pm1(x) + ' ‰';
/** Dauer, auf zehn Minuten aufgerundet */
const dauer = ms => { const m = Math.max(10, Math.ceil(ms / 6e5) * 10), h = Math.floor(m / 60), r = m % 60; return h ? r ? `${h} h ${r} min` : `${h} h` : `${r} min`; };
/** Alle Runden. Eine vergessene gilt nach 16 Stunden als beendet. */
const runden = () => (S.get('meta', 'runden')?.list || []).map(r => r.end || Date.now() - r.at < Z.RUNDE_MAX ? r : { ...r, end: r.at + Z.RUNDE_MAX }), speisen = () => S.get('meta', 'essen')?.list || [], TAG = 24 * 36e5, RUNDE_MAX = Z.RUNDE_MAX;
/** Laufende Runde. Wer das Beenden vergisst, startet am nächsten Tag trotzdem frisch. */
const runde = () => runden().find(r => !r.end && Date.now() - r.at < RUNDE_MAX);
/** Ein Abend gehört zusammen: Der Tag beginnt um 6 Uhr */
const tagStart = () => { const d = new Date(Date.now() - 6 * 36e5); d.setHours(6, 0, 0, 0); return d.getTime(); };
/** Zeitraum, Einträge und Personen, um die es im Blatt geht. id: frühere Runde, sonst heute */
function abend(id) {
  const alt = id ? runden().find(r => r.id === id) : null, R = alt || runde(), von = alt ? alt.von || alt.at : Math.min(tagStart(), R?.at ?? Infinity), bis = alt ? alt.end || alt.at + RUNDE_MAX : Date.now() + 6e4, log = A.log.filter(e => e.at >= von && e.at <= bis);
  const who = [...new Set([...(R?.who || []), ...log.flatMap(e => e.people.map(p => p.name)).filter(n => !istGast(n) || R?.gast?.[n]), ...(R ? [] : personen().map(p => p.name).slice(0, 8))])]; return { alt, R, von, bis, log, who, essen: speisen().filter(s => s.at >= von - (alt ? 4 * 36e5 : 0) && s.at <= bis && (!alt || s.who.some(n => who.includes(n)))), offen: log.filter(e => e.g > 0 && !e.people.length) };
}
/** Runde, die gerade nachbearbeitet wird: Alles, was über einer Schlussbilanz offen ist, gehört zu ihr. Leer heisst heute. */
const altId = () => stack.findLast(v => v.kind === 'bilanz')?.arg || '', hier = () => abend(altId());
/** Runde zu einem Eintrag im Trinkbuch, auch wenn er nicht über die Runde geöffnet wurde */
const rundeZu = t => runden().find(r => r.end && t >= Z.beginn(r) && t <= r.end);
/** Vorgeschlagene Zeit beim Nachtragen: die zuletzt gewählte, sonst das Ende der Runde */
const nachZeit = R => localIso(ui.nach?.id === R.id && ui.nach.at <= Date.now() ? ui.nach.at : R.end);
/** Verlängert die Runde R, falls t ausserhalb liegt. false, wenn das nicht geht. */
function dehnen(R, t, vor) {
  if (!R || (!R.end && t >= Math.min(tagStart(), Z.beginn(R)))) return true; const x = Z.einpassen(R, t, runden(), Date.now(), vor); if (x.fehler) { toast(x.fehler); return false; }
  if (x.von !== Z.beginn(R) || x.end !== (R.end ?? null)) rundenSet(l => l.map(r => r.id === R.id ? { ...r, ...(x.von !== Z.beginn(R) ? { at: x.von, von: x.von } : {}), ...(x.end != null ? { end: x.end } : {}) } : r)); return true;
}
/** Was für die Rechnung zählt: Einträge und Speisen. Reste vom Vortag zählen mit, bei Gästen nur ihre Runde. */
function konsum(name, a) {
  const g = istGast(name), ab = g ? a.R?.von || a.R?.at || a.von : a.von - TAG, da = A.log.filter(e => e.at >= ab && e.at <= a.bis && P.anteil(e, name) > 0);
  return { da, drinks: da.map(e => ({ at: e.at, g: P.anteil(e, name) })), essen: speisen().filter(s => s.who.includes(name) && (!g || s.r === a.R?.id)) };
}
/** Alles zu einer Person: Einträge im Zeitraum und Verlauf */
function bilanz(name, a) {
  const { da, drinks, essen } = konsum(name, a), mine = da.filter(e => e.at >= a.von).sort((x, y) => x.at - y.at), n = mine.reduce((s, e) => s + e.people.find(p => p.name === name).n, 0), g = mine.reduce((s, e) => s + P.anteil(e, name), 0);
  return { mine, n: Math.round(n * 10) / 10, g, essen, c: P.verlauf(person(name, a.R), drinks, essen) };
}
const glas = art => { const g = P.GETRAENK.find(x => x[0] === art); return [g[3], g[2]]; }, mengeText = (art, ml) => P.GETRAENK.find(x => x[0] === art)[4].find(m => m[0] === ml)?.[1] || L.fmtCl(ml);
const speise = id => P.SPEISE.find(s => s[0] === id);
const BAR = { bier: { glass: 'Henkelglas', c: ['#dd9a1c', '#f1c04f'], foam: '#fbf6ea', deep: .17, ice: '', fill: .93 }, wein: { glass: 'Weinglas', c: ['#7a1022', '#93203c'], ice: '', fill: .5 }, moscato: { glass: 'Flöte', c: ['#e9c65a', '#f4e09a'], ice: '' } };
const alleText = l => l.length > 3 ? plural(l.length, 'Person', 'Personen') : l.map(esc).join(', ');
const lenkrad = `<span class="lenk" role="img" aria-label="Fährt heute">${icon(LENK)}</span>`;
const drinksIn = R => A.log.filter(e => e.at >= (R.von || R.at)).reduce((s, e) => s + e.n, 0);
/** Laufende Runde auf der Startseite: Übersicht und die zwei häufigsten Einträge */
const rundeBand = () => { const R = runde(); if (!R) return ''; const n = drinksIn(R), k = (id, l) => `<button class="round" data-act="gschnell" data-id="${id}" aria-label="${l} eintragen"><img data-bar="${id}" alt=""></button>`; return `<div class="rband"><button class="go" data-act="zurrunde"><span class="ic">${icon(GRUPPE)}</span><span><b>Runde seit ${fmtTime(R.at)}</b><small>${plural(R.who.length, 'Person', 'Personen')}, ${L.fmtN(n)} ${n === 1 ? 'Drink' : 'Drinks'}</small></span></button>${k('bier', 'Bier')}${k('wein', 'Wein')}${k('moscato', 'Moscato d’Asti')}</div>`; };
const WARN = '<p class="warn"><b>Grobe Schätzung.</b> Sie sagt nie, ob du fahren darfst. Wer trinkt, fährt nicht.</p>';
const ablaufListe = a => [...a.log.map(e => ({ at: e.at, e })), ...a.essen.map(s => ({ at: s.at, s }))].sort((x, y) => y.at - x.at).map(({ e, s }) => e ? `<div class="item"><button class="go" data-act="${e.recipe ? 'eintrag' : 'zuteil'}" data-id="${esc(e.id)}"><span><b>${mal(e)}${esc(e.name)}</b><small>${uhr(e.at)}${e.people.length ? ', ' + alleText(e.people.map(p => p.name)) : ''}</small></span></button><button class="x" data-act="dellog" data-id="${esc(e.id)}" aria-label="Eintrag löschen">${icon(TRASH)}</button></div>` : `<div class="item"><button class="go" data-act="essenedit" data-id="${esc(s.id)}"><span><b>${speise(s.art)?.[1] || ''}</b><small>${uhr(s.at)}, ${alleText(s.who)}</small></span></button><button class="x" data-act="delessen" data-id="${esc(s.id)}" aria-label="Eintrag löschen">${icon(TRASH)}</button></div>`).join('');

const kachel = (act, id, bild, t, s) => `<button data-act="${act}" data-id="${id}">${bild}<b>${t}</b><small>${s}</small></button>`;
const offen = (q = '') => [['bier', 'Bier', '3.3 dl'], ['wein', 'Wein', '1 dl'], ['moscato', 'Moscato d’Asti', '1 dl']].filter(x => !q || hit(q, x[1])).map(([k, l, m]) => kachel('gschnell', k, `<img data-bar="${k}" alt="">`, l, m)).join('');
const kacheln = (act, x, s) => `<div class="kacheln fuenf">${offen()}${kachel(act, '', pic('drink', 'negroni'), 'Cocktail', x)}${kachel('gessen', '', `<i>${icon(TELLER)}</i>`, 'Speise', s)}</div>`;
const vergangene = () => runden().filter(r => r.end).sort((a, b) => b.at - a.at);
const rundeZeile = r => { const a = abend(r.id), n = Z.drinksVon(a.log); return `<button class="item" data-act="altrunde" data-id="${esc(r.id)}"><div><b>${new Date(r.at).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</b><small>${fmtTime(Z.beginn(r))} bis ${fmtTime(r.end)}, ${plural(a.who.length, 'Person', 'Personen')}</small><small>${a.who.slice(0, 6).map(esc).join(', ')}${a.who.length > 6 ? ' …' : ''}</small></div><span class="n">${L.fmtN(n)}<small>${n === 1 ? 'Drink' : 'Drinks'}</small></span>${icon(NEXT)}</button>`; };
/** Alle beendeten Runden: Summen, was am häufigsten getrunken wurde, dann nach Monat */
function rundenSheet() {
  const l = vergangene(); if (!l.length) return { title: 'Vergangene Runden', html: '<p class="none">Noch keine beendete Runde.</p>' };
  const { drinks, stunden, top, dabei } = Z.rueckblick(l.map(r => ({ r, ...abend(r.id) }))), zahl = (x, t) => `<div><b>${x}</b><small>${t}</small></div>`, mon = new Map(), liste = (t, x) => x.length ? `<h2>${t}</h2><div class="list">${x.map(([k, n, e]) => `<div class="item"><div><b>${esc(k)}</b></div><span class="n">${L.fmtN(n)}<small> ${n === 1 ? e[0] : e[1]}</small></span></div>`).join('')}</div>` : '';
  for (const r of l) { const k = new Date(r.at).toLocaleDateString(locale(), { month: 'long', year: 'numeric' }); mon.set(k, [...(mon.get(k) || []), r]); }
  return { title: 'Vergangene Runden', html: `<div class="jres jr3">${zahl(l.length, l.length === 1 ? 'Runde' : 'Runden')}${zahl(L.fmtN(drinks), drinks === 1 ? 'Drink' : 'Drinks')}${zahl(L.fmtN(stunden), stunden === 1 ? 'Stunde' : 'Stunden')}</div>
    ${[...mon].map(([m, x]) => `<h2>${m}</h2><div class="list">${x.map(rundeZeile).join('')}</div>`).join('')}
    ${liste('Am häufigsten getrunken', top.map(x => [...x, ['Drink', 'Drinks']]))}${liste('Am häufigsten dabei', dabei.filter(x => !istGast(x[0])).slice(0, 5).map(x => [...x, ['Runde', 'Runden']]))}` };
}
function promilleSheet() {
  const a = abend(), { R, who } = a, now = Date.now(), letzte = R && a.log.find(e => e.art && e.people.length && e.at >= R.at && e.people.every(p => who.includes(p.name)));
  const zeile = name => { const { n, g, c } = bilanz(name, a), j = c?.jetzt(now), steigt = c && c.gipfel[0] > now + 6e5 && c.gipfel[1] - j[1] >= .05, p = person(name, R), f = R?.fahrer === name;
    return `<button class="item" data-act="pdet" data-id="${esc(name)}"><div><b><span>${esc(name)}</span>${f ? lenkrad : ''}</b><small>${n ? `${L.fmtN(n)} ${n === 1 ? 'Drink' : 'Drinks'}, ${Math.round(g)} g Alkohol` : 'Noch nichts getrunken'}</small>${f && c && c.punkte.some(x => x[0] >= now && x[3] > .5) ? `<small class="rot">Unter 0.5 ‰ frühestens ab ${uhr(c.unter(.5))}</small>` : genau(p) ? '' : `<small>${stand(p)}</small>`}</div>${c ? `<span class="n">${pm(j[1])}<small><br>${steigt ? `steigt auf ${pm(c.gipfel[1])}` : `${pm1(j[0])} bis ${pm1(j[2])}`}</small></span>` : ''}${icon(NEXT)}</button>`; };
  const ablauf = ablaufListe(a), frueher = vergangene(), vergangen = frueher.length ? `<button class="item" data-act="runden"><span class="ic">${icon('M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12M9 8h6')}</span><div><b>Vergangene Runden</b><small>${frueher.length === 1 ? '1 Runde' : `${frueher.length} Runden`}</small></div>${icon(NEXT)}</button>` : '', s0 = [...a.essen].sort((x, y) => y.at - x.at)[0];
  return { title: R ? 'Gesellige Runde' : 'Alkoholrechner', html: `${R ? `<div class="rkopf"><button class="rzeit" data-act="rzeit" data-id="${esc(R.id)}" aria-label="Beginn ändern"><b>Seit ${fmtTime(R.at)}${icon(STIFT)}</b><small>${plural(R.who.length, 'Person', 'Personen')}</small></button><button class="btn ghost" data-act="redit" data-id="${esc(R.id)}">Personen</button><button class="btn ghost" data-act="rende">Beenden</button></div>` : `<button class="btn wide rstart" data-act="rneu">${icon(GRUPPE)}Gesellige Runde beginnen</button>`}
    ${kacheln('zucocktails', 'Mixen', s0 ? uhr(s0.at) : 'Eintragen')}
    ${letzte ? `<button class="btn ghost wide" data-act="nochmal" data-id="${esc(letzte.id)}">${icon(PLUS)}<span>Nochmals ${letzte.name} für ${letzte.people.length === R.who.length && letzte.people.length > 1 ? 'alle' : alleText(letzte.people.map(p => p.name))}</span></button>` : ''}
    ${a.offen.length ? `<h2>Noch nicht zugeteilt</h2><div class="list">${a.offen.map(e => `<div class="item offen"><div><b>${mal(e)}${esc(e.name)}</b><small>${uhr(e.at)}, ${Math.round(e.g)} g Alkohol</small></div><div class="chips">${who.length > 1 ? chip('gzu', e.id + '|', 'Alle') : ''}${who.slice(0, 8).map(n => chip('gzu', `${e.id}|${n}`, n)).join('')}<button class="chip" data-act="zuteil" data-id="${esc(e.id)}">${who.length ? 'Einzeln' : 'Zuteilen'}</button></div></div>`).join('')}</div>${a.offen.length > 1 && who.length > 1 ? '<button class="btn ghost wide" style="margin-top:10px" data-act="gverteilen">Alles gleichmässig verteilen</button>' : ''}` : ''}
    ${who.length ? `<div class="hd over" style="margin-top:18px"><h2 style="margin:0">Stand</h2>${info('promille')}</div>${note('promille')}<div class="list">${who.map(zeile).join('')}</div>` : a.log.length ? '' : '<p class="mut" style="margin-top:14px">Beginne eine Runde und wähle, wie viele ihr seid. Danach trägst du Bier, Wein, Cocktails und Speisen mit wenigen Tipps ein.</p>'}
    ${WARN}
    ${ablauf ? `<h2>Heute</h2><div class="list">${ablauf}</div>` : ''}
    <div class="list" style="margin-top:16px">${vergangen}${musikRow()}<button class="item" data-act="leute"><span class="ic">${icon(GRUPPE)}</span><div><b>Personen verwalten</b><small>Name, Geschlecht, Statur, Grösse und Gewicht</small></div>${icon(NEXT)}</button><button class="item" data-act="kapitel" data-id="massvoll"><span class="minis">${pic('tool', 'waage')}</span><div><b>Massvoll geniessen</b><small>Was Promille bedeuten und wie der Körper abbaut</small></div>${icon(NEXT)}</button></div>` };
}
/** Eine Person im Detail */
function personSheet(v) {
  const a = abend(v.r), { mine, g, c } = bilanz(v.arg, a), now = Math.min(Date.now(), a.bis), j = c?.jetzt(now), steigt = c && !a.alt && c.gipfel[0] > now + 6e5 && c.gipfel[1] - j[1] >= .05, p = person(v.arg, a.R), ess = a.essen.filter(s => s.who.includes(v.arg));
  return { title: v.arg, html: `<p class="big">${c ? a.alt ? `bis etwa ${pm(c.gipfel[1])}` : steigt ? `steigt auf etwa ${pm(c.gipfel[1])}` : `etwa ${pm(j[1])}` : 'Noch nichts getrunken'}</p>${c ? `<p class="mut">${a.alt ? '' : steigt ? `Höchster Wert um ${uhr(c.gipfel[0])}. Die letzten Drinks sind noch nicht ganz im Blut. ` : `Jetzt, möglich sind ${pm(j[0])} bis ${pm(j[2])}. `}${g ? `${Math.round(g)} g reiner Alkohol, das sind rund ${L.fmtN(Math.round(g / 11 * 2) / 2)} Standarddrinks.` : ''}</p>` : ''}
    ${c ? `<div class="sect">${kurve(c, now)}<dl class="pz"><div><dt>Höchster Wert</dt><dd>${pm(c.gipfel[1])} um ${uhr(c.gipfel[0])}</dd></div><div><dt>Im ungünstigen Fall</dt><dd>bis ${pm(Math.max(...c.punkte.map(x => x[3])))}</dd></div><div><dt>Unter 0.5 ‰</dt><dd>${c.punkte.some(x => x[3] > .5) ? `frühestens ab ${uhr(c.unter(.5))}` : 'voraussichtlich durchgehend'}</dd></div><div><dt>Wieder bei 0 ‰</dt><dd>frühestens ab ${uhr(c.frei)}</dd></div></dl></div>` : ''}${WARN}
    <div class="list" style="margin-top:12px"><button class="item" data-act="pedit"><div><b>${stand(p)}</b><small>Name und Angaben ändern</small></div>${icon(STIFT)}</button></div>
    ${mine.length ? `<h2>Getrunken</h2><div class="list">${mine.map(e => `<button class="item" data-act="zuteil" data-id="${esc(e.id)}"><div><b>${esc(e.name)}</b><small>${uhr(e.at)}, ${Math.round(P.anteil(e, v.arg))} g Alkohol</small></div>${icon(NEXT)}</button>`).join('')}</div>` : ''}
    ${`<h2>Gegessen</h2><div class="list">${ess.map(s => `<button class="item" data-act="essenedit" data-id="${esc(s.id)}"><div><b>${speise(s.art)?.[1] || ''}</b><small>${uhr(s.at)}</small></div>${icon(NEXT)}</button>`).join('')}<button class="item" data-act="gessen"><span class="ic">${icon(TELLER)}</span><div><b>Speise eintragen</b></div>${icon(PLUS)}</button></div>`}`, after() { kurveTouch(c); } };
}
const personZeile = n => `<button class="item" data-act="pform" data-id="${esc(n)}" aria-label="${esc(n)} bearbeiten"><div><b>${esc(n)}</b><small>${stand(person(n))}</small></div>${icon(STIFT)}</button>`;

// ---------- Runde beginnen ----------
/** Ein Platz ist {k, was, name, p}: k fest vergeben, was: bisheriger Name in der Runde, p: geänderte Angaben. Ohne Namen wird daraus «Person 1» und so weiter. */
const platz = (name = '', was = '', p = null) => ({ k: S.uid(), was, name, p }), sitzName = s => String(s.name || '').replace(/[,|]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40);
const sitzP = s => s.p || (sitzName(s) ? person(A.people.find(n => norm(n) === norm(sitzName(s))) || sitzName(s)) : s.was ? person(s.was, runden().find(r => r.id === view()?.arg) || hier().R) : {});
/** Endgültige Namen aller Plätze, in der gleichen Reihenfolge */
function sitzNamen(v) {
  const weg = new Set(v.sitze.filter(s => !sitzName(s) && istGast(s.was)).map(s => s.was)); let i = 0;
  return v.sitze.map(s => { const n = sitzName(s); if (n) return A.people.find(x => norm(x) === norm(n)) || n; if (istGast(s.was)) return s.was; do i++; while (weg.has(`Person ${i}`)); return `Person ${i}`; });
}
const fahrerOpts = v => options([['', 'Niemand oder noch offen'], ...sitzNamen(v).map((n, i) => [v.sitze[i].k, n])], v.fahrer || '');
const sitzInfo = s => { const p = sitzP(s), k = P.koerper(p); return `${genau(p) ? '' : 'Annahme: '}${k.sex === 'w' ? 'Frau' : 'Mann'}, ${L.fmtN(k.kg)} kg`; };
/** Runde beginnen oder Personen anpassen: Anzahl antippen, fertig. Alles Weitere ist freiwillig. */
function rundeSheet(v) {
  const R = v.arg ? runden().find(r => r.id === v.arg) : null, letzte = !R && runden().at(-1);
  if (!v.sitze) { v.sitze = R ? R.who.map(n => istGast(n) ? platz('', n) : platz(n, n)) : Array.from({ length: Math.min(12, letzte?.who.length || 2) }, () => platz()); v.fahrer = R?.fahrer ? v.sitze[R.who.indexOf(R.fahrer)]?.k || '' : ''; }
  const n = v.sitze.length, namen = sitzNamen(v), frei = A.people.filter(x => !namen.some(y => norm(y) === norm(x))).slice(0, 8), wieder = letzte && letzte.who.some(x => !istGast(x)) && !v.sitze.some(sitzName);
  return { title: R ? 'Personen der Runde' : 'Runde beginnen', html: `<h2 style="margin-top:8px">Wie viele seid ihr?</h2><div class="zahlen" role="group" aria-label="Anzahl Personen">${[1, 2, 3, 4, 5, 6, 7, 8].map(i => `<button data-act="szahl" data-id="${i}" aria-pressed="${n === i}">${i}</button>`).join('')}<button data-act="szahl" data-id="${Math.min(20, Math.max(9, n + 1))}" aria-pressed="${n > 8}" aria-label="Eine Person mehr">${n > 8 ? n : '+'}</button></div>
    ${frei.length || wieder ? `<div class="chips fuer" style="margin-top:12px">${wieder ? '<button class="chip fl" data-act="swieder">Wie letztes Mal</button>' : ''}${frei.map(x => chip('sbekannt', x, x)).join('')}</div>` : ''}
    <div class="hd over" style="margin-top:14px"><h3 class="hd">Name und Angaben, freiwillig</h3>${info('runde')}</div>${note('runde')}
    <div class="list sitze">${v.sitze.map((s, i) => { const p = sitzP(s); return `<div class="item sitz"><div><input data-sitz="${i}" maxlength="40" value="${esc(s.name)}" placeholder="${sitzName(s) ? 'Name' : namen[i]}" aria-label="Name" autocomplete="off" autocapitalize="words" enterkeyhint="next"><small>${sitzInfo(s)}</small></div><span class="fm">${[['w', 'Frau'], ['m', 'Mann']].map(([x, l]) => `<button data-act="ssex" data-id="${i}:${x}" aria-pressed="${p.sex === x}">${l}</button>`).join('')}</span><button class="x" data-act="smehr" data-id="${i}" aria-label="Gewicht, Grösse, Statur">${icon(STIFT)}</button></div>`; }).join('')}</div>
    ${R ? '' : `<h3 class="day">Habt ihr schon gegessen?</h3><div class="chips">${[['leer', 'Nichts'], ['snack', 'Snack'], ['leicht', 'Leichte Speise'], ['schwer', 'Schwere Speise']].map(([id, l]) => chip('sessen', id, l, v.food === id)).join('')}</div><p class="mut" style="margin:6px 0 0">Gilt für alle, gegessen vor etwa einer Stunde. Einzelne Angaben machst du später mit «Speise».</p>`}
    <label class="lab" style="margin-top:18px"><span>Wer fährt heute?</span><select id="rfahrer">${fahrerOpts(v)}</select></label>
    <button class="btn wide rlos" data-act="rlos">${R ? 'Übernehmen' : 'Runde beginnen'}</button>` };
}
/** Beim Tippen eines Namens nur diese Zeile nachführen, damit das Feld den Fokus behält */
function sitzLive(el) {
  const v = view(), s = v.sitze[el.dataset.sitz], z = el.closest('.sitz'), p = (s.name = el.value, sitzP(s)); $('small', z).textContent = sitzInfo(s); z.querySelectorAll('.fm button').forEach(b => b.setAttribute('aria-pressed', p.sex === b.dataset.id.split(':')[1]));
  const namen = sitzNamen(v); document.querySelectorAll('[data-sitz]').forEach((e, i) => { if (!sitzName(v.sitze[i])) e.placeholder = namen[i]; }); $('#rfahrer').innerHTML = fahrerOpts(v);
}
const DEHNT = '<p class="mut" style="margin:6px 0 0">Liegt der Zeitpunkt ausserhalb, wird die Runde entsprechend verlängert.</p>';
/** Speise eintragen oder ändern. v.id: bestehender Eintrag */
function essenSheet(v) {
  const a = hier(), known = [...new Set([...a.who, ...v.sel])], alle = known.length > 1 && known.every(n => v.sel.includes(n));
  return { title: v.id ? 'Speise ändern' : 'Speise eintragen', html: `<h2 style="margin-top:8px">Wer hat gegessen?</h2><div class="chips fuer">${known.length > 1 ? chip('ewer', '', 'Alle', alle) : ''}${known.map(n => chip('ewer', n, n, v.sel.includes(n) && !alle)).join('')}</div>
    <h2>Wann?</h2><div class="chips">${v.id || a.alt ? '' : [[0, 'Jetzt'], [1, 'Vor 1 Stunde'], [2, 'Vor 2 Stunden'], [3, 'Vor 3 Stunden']].map(([h, l]) => chip('ewann', h, l, v.vor === h)).join('')}</div><label class="lab" style="margin-top:10px">Zeitpunkt<input type="datetime-local" id="esat" max="${localIso(Date.now() + 864e5)}" ${jetzt(v.at)}></label>${a.alt ? DEHNT : ''}
    <h2>Was?</h2><div class="speisen" role="group" aria-label="Speise">${P.SPEISE.map(([id, l, x]) => `<button data-act="essen" data-id="${id}" aria-pressed="${v.art === id}"><b>${l}</b><small>${x}</small></button>`).join('')}</div>
    ${v.id ? '<button class="btn wide" data-act="essenok">Übernehmen</button><button class="btn bad" data-act="essenweg">Eintrag löschen</button>' : `<p class="mut">Ein Tipp auf die Speise trägt sie ein. Sie bremst den Alkohol noch zwei bis vier Stunden lang.</p>`}` };
}
/** Einen Eintrag anpassen: Zeit, Getränk, Menge, Anzahl und wer wie viel davon hatte */
function zuteilSheet(v) {
  const e = A.log.find(x => x.id === v.arg); if (!e) return null; const a = abend(altId() || rundeZu(e.at)?.id), low = Math.min(...e.people.map(p => p.n)) || 1, x = geaendert(v, e), G = v.f && P.GETRAENK.find(g => g[0] === v.f.art);
  v.w ||= Object.fromEntries(e.people.map(p => [p.name, L.round1(p.n / low)])); const names = [...new Set([...e.people.map(p => p.name), ...Object.keys(v.w), ...a.who, ...A.people])].slice(0, 16), sum = Object.values(v.w).reduce((s, x) => s + x, 0);
  return { title: 'Drink anpassen', html: `<div class="wkopf"><div><p class="big">${esc(x.name)}</p><p class="mut">${plural(x.n, 'Drink', 'Drinks')}${x.g ? `, ${Math.round(x.g)} g Alkohol` : ''}</p></div><span class="step"><button data-act="zn" data-id="-1" aria-label="Weniger Drinks">−</button><b>${L.fmtN(x.n)}</b><button data-act="zn" data-id="1" aria-label="Mehr Drinks">+</button></span></div>
    <label class="lab" style="margin-top:14px">Zeitpunkt<input type="datetime-local" id="gat" max="${localIso(Date.now() + 864e5)}" value="${esc(v.at)}"></label>${a.alt ? DEHNT : ''}
    ${G ? `<h3 class="day">Getränk und Menge</h3><div class="chips">${P.GETRAENK.map(([k, l]) => chip('zart', k, l, v.f.art === k)).join('')}</div><div class="chips" style="margin:8px 0 10px">${G[4].map(([m, l]) => chip('gml', m, l, v.f.menge === '' && v.f.ml === m)).join('')}</div>
      <div class="two"><label class="lab">Eigene Menge in cl<input id="gmenge" inputmode="decimal" value="${esc(v.f.menge)}" placeholder="z. B. 25"></label><label class="lab">% Vol.<input id="gabv" inputmode="decimal" value="${esc(v.f.abv)}"></label></div><p class="mut" id="gg" style="margin:8px 0">${gText(x.ml, P.gramm(x.ml, x.abv || 0))}</p>` : ''}
    ${names.length ? `<h3 class="day">Wer hat getrunken?</h3><div class="list">${names.map(n => { const w = v.w[n] || 0; return `<div class="item"><div><b>${esc(n)}</b><small>${w ? `${L.fmtN(Math.round(x.n * w / sum * 100) / 100)} ${x.n * w / sum === 1 ? 'Drink' : 'Drinks'}, ${Math.round((x.g || 0) * w / sum)} g Alkohol` : 'Nichts davon'}</small></div><span class="step"><button data-act="zmin" data-id="${esc(n)}" aria-label="Weniger für ${esc(n)}">−</button><b>${L.fmtN(w)}</b><button data-act="zplus" data-id="${esc(n)}" aria-label="Mehr für ${esc(n)}">+</button></span></div>`; }).join('')}</div>` : ''}
    <div class="add" style="margin-top:10px"><input id="rname" maxlength="40" value="${esc(v.q || '')}" placeholder="Weitere Person" aria-label="Weitere Person" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button class="btn" data-act="radd" aria-label="Hinzufügen">${icon(PLUS)}</button></div>
    <p class="mut" style="margin:10px 0">Die Zahlen sind Anteile: 2 heisst doppelt so viel wie 1.</p>${names.length > 1 ? '<button class="btn ghost wide" data-act="zgleich">Gleichmässig auf alle</button>' : ''}
    <button class="btn bad" style="margin-top:8px" data-act="dellog" data-id="${esc(e.id)}">Eintrag löschen</button><div class="sticky"><button class="btn wide" data-act="zok">Übernehmen</button></div>` };
}
/** Der Eintrag so, wie er nach den Änderungen im Blatt aussieht, noch ohne Personen */
function geaendert(v, e) {
  v.n ||= e.n; v.at ||= localIso(e.at); if (e.art && e.ml > 0) v.f ||= { art: e.art, ml: e.ml, abv: e.abv, menge: P.GETRAENK.find(g => g[0] === e.art)?.[4].some(m => m[0] === e.ml) ? '' : String(L.round1(e.ml / 10)) };
  const at = v.at === localIso(e.at) ? e.at : new Date(v.at).getTime(), x = Z.mitAnzahl({ ...e, at }, v.n, L.round1); if (!v.f) return x;
  const ml = fMl(v.f), abv = L.num(v.f.abv); return { ...x, art: v.f.art, name: P.GETRAENK.find(g => g[0] === v.f.art)?.[1] || e.name, ml: L.round1(ml), abv, g: v.f.art === e.art && ml === e.ml && abv === e.abv ? x.g : L.round1(P.gramm(ml, abv || 0) * v.n) };
}
/** Speichert einen geänderten Eintrag und gleicht die Flaschen im Regal ab. false, wenn zu wenig drin ist. */
function aendern(alt, neu) {
  const d = Z.unterschied(alt, neu), jobs = [S.put('log', neu)]; for (const [id, ml] of d) { const b = S.get('bottles', id); if (b && ml > b.ml + .05) { toast('So viel ist nicht mehr drin.'); return false; } }
  for (const [id, ml] of d) { const b = S.get('bottles', id); if (b) jobs.push(S.put('bottles', { ...b, ...(ml < 0 ? { gone: false } : {}), ml: Math.min(b.size, Math.max(0, L.round1(b.ml - ml))) })); } save(Promise.all(jobs)); return true;
}
/** Beginn und Ende einer Runde anpassen */
function zeitSheet(v) {
  const R = runden().find(r => r.id === v.arg); if (!R) return null; v.von ||= localIso(R.at); if (R.end) v.end ||= localIso(R.end); const max = `max="${localIso(Date.now())}"`;
  return { title: 'Dauer der Runde', html: `<label class="lab" style="margin-top:10px">Beginn<input type="datetime-local" id="rvon" ${max} value="${esc(v.von)}"></label>${R.end ? `<label class="lab" style="margin-top:14px">Ende<input type="datetime-local" id="rbis" ${max} value="${esc(v.end)}"></label>` : '<p class="mut" style="margin-top:10px">Das Ende kannst du anpassen, sobald die Runde beendet ist.</p>'}
    <button class="btn wide" style="margin-top:18px" data-act="rzeitok">Übernehmen</button>` };
}
/** Cocktail oder Flasche für einen Nachtrag wählen */
function nachSheet(v) {
  return { title: 'Was wurde getrunken?', html: `<input type="search" id="nq" placeholder="Cocktail oder Flasche suchen" aria-label="Cocktail oder Flasche suchen" value="${esc(v.q || '')}"><div id="nl">${nachListe(v)}</div>` };
}
function nachListe(v) {
  const q = (v.q || '').trim(), az = (a, b) => a.name.localeCompare(b.name, 'de'), teil = (t, l) => l.length ? `<h2>${t}</h2><div class="list">${l.join('')}</div>` : '', r = A.recipes.filter(r => !q || hit(q, r.name)).sort((a, b) => A.favs.has(b.id) - A.favs.has(a.id) || az(a, b)), b = A.live.filter(b => b.ml >= 20 && b.abv > 0 && (!q || hit(q, b.name))).sort(az);
  const o = offen(q); return (o ? `<div class="kacheln">${o}</div>` : '') + teil('Cocktails', r.map(r => `<button class="item" data-act="nach" data-id="drink|${esc(r.id)}"><span class="minis">${pic('drink', r.id)}</span><div><b>${esc(r.name)}</b></div>${icon(NEXT)}</button>`)) + teil('Aus dem Regal', b.map(b => `<button class="item" data-act="nach" data-id="schluck|${esc(b.id)}"><span class="minis">${img(b)}</span><div><b>${esc(b.name)}</b><small>noch ${L.fmtCl(b.ml)}</small></div>${icon(NEXT)}</button>`)) + (o || r.length || b.length ? '' : '<p class="none">Nichts gefunden.</p>');
}
const fMl = f => f.menge !== '' ? (L.num(f.menge) || 0) * 10 : f.ml, gText = (ml, g) => ml > 0 ? `${L.fmtCl(ml)} enthalten etwa ${L.fmtN(L.round1(g))} g Alkohol.` : 'Wähle eine Menge.';

// ---------- Mixen und eintragen ----------
/** Alkohol aus Zutaten, die nicht aus einer Flasche im Regal kommen: geschätzt nach einer üblichen Flasche */
const abvVon = id => (D.TEMPLATES.find(t => t.ing === id) || D.TEMPLATES.find(t => L.satisfies(A.index, t.ing, id)))?.abv || 0;
const planVon = (r, n, picks) => { const p = L.plan(r, A.bottles, A.have, A.index, n, picks || {}), rest = r.slots.map((s, i) => ({ ml: s.opt || p.uses.some(u => u.slot === i) ? 0 : L.slotMl(s) * n, abv: abvVon(s.ing) })), mehr = L.grams(rest); return { ...p, mehr, g: L.grams(p.uses.map(u => ({ ml: u.ml, abv: bottle(u.id).abv }))) + mehr }; };
/** Wer für einen Drink vorgeschlagen wird: alle in der Runde, bei Alkohol ohne die Person, die fährt */
const vorschlag = (g, R = runde()) => { return R ? R.who.filter(n => !(g > 0 && n === R.fahrer && R.who.length > 1)) : []; };
/** Schritt für Schritt: Mengen für alle Drinks, dann die Zubereitung zum Abhaken */
function mixSheet(v) {
  const r = recipe(v.arg); if (!r) return null; const n = v.n, p = planVon(r, n, v.picks), ok = v.ok ||= {}, steps = stepsOf(r), ez = eisZu(r), eis = ez.wahl.includes(v.eis) ? v.eis : ez.wahl[0], li = (k, h, x = '') => `<li><button data-act="tick" data-id="${k}" aria-pressed="${!!ok[k]}">${h}</button>${x}</li>`;
  return { title: 'Cocktail mixen', html: `<h1 class="dname" style="margin:10px 0 0">${esc(r.name)}</h1><p class="mut dsub">${plural(n, 'Drink', 'Drinks')}${r.glass ? `, ${esc(r.glass)}` : ''}</p>
    <h2>Zutaten</h2><ul class="mixl">${r.slots.map((s, i) => { const b = p.uses.find(u => u.slot === i); return li('z' + i, `<span><b>${esc(ingName(s.ing))}</b>${b ? `<small>${esc(bottle(b.id).name)}</small>` : p.missing.includes(i) ? '<small class="rot">Fehlt im Vorrat</small>' : s.opt ? '<small>nach Wunsch</small>' : ''}${cupHint(s, n).replace('<br>', '')}</span><em>${amount({ ...s, n: s.n * n })}</em>`); }).join('')}${eisOrte(steps, ez, eis).map(([k, ort]) => li('e' + k, `<span><b>${eisArt(k)[2]}</b><small>${ort}</small></span>`)).join('')}</ul>
    ${steps.length || r.garnish ? `<h2>Zubereitung</h2><ol class="mixl nr">${steps.map((x, i) => li('s' + i, `<i>${i + 1}</i><span>${esc(x)}</span>`, eisChip(x, ez, eis))).join('')}${r.garnish ? li('g', `<i>${icon(BLATT)}</i><span><b>Garnitur</b><small>${esc(r.garnish)}</small></span>`) : ''}</ol>` : ''}
    <div class="sticky"><button class="btn wide" data-act="gemixt">Fertig gemixt</button></div>` };
}
/** Was eingetragen wird. typ: drink (Rezept), glas (Bier, Wein) oder schluck (direkt aus einer Flasche) */
function posten(v) {
  const d = v.d, k = Math.max(1, v.sel?.length || 0);
  if (d.typ === 'drink') { const r = recipe(d.id); if (!r) return null; const p = planVon(r, v.n, d.picks); return { name: r.name, n: v.n, g: p.g, uses: p.uses, mehr: p.mehr, fehlt: p.missing.map(i => ingName(r.slots[i].ing)), recipe: r.id }; }
  if (d.typ === 'schluck') { const b = bottle(d.id); return b && { name: b.name, n: k, g: P.gramm(d.ml * k, b.abv), uses: [{ id: b.id, ml: d.ml * k }], zuviel: d.ml * k > b.ml }; }
  const f = v.f, ml = fMl(f), abv = L.num(f.abv), n = f.geteilt ? 1 : k; return { name: P.GETRAENK.find(x => x[0] === d.id)[1], n, g: P.gramm(ml, abv || 0) * n, art: d.id, ml, abv };
}
/** Wer trinkt? Ein Blatt für Cocktails, Bier, Wein und Einschenken */
function werSheet(v) {
  const { d } = v, a = hier(), { R } = a; if (d.typ === 'glas') v.f ||= { ml: glas(d.id)[0], abv: glas(d.id)[1], menge: '', geteilt: false };
  if (!v.sel) { const l = vorschlag(posten(v)?.g, R); if (a.alt) v.at ||= nachZeit(R); v.sel = R && (d.typ === 'drink' ? v.n >= l.length : R.who.length === 1) ? l : []; }
  const x = posten(v); if (!x) return null; const leute = [...new Set([...(R ? a.who : A.people.slice(0, 12)), ...v.sel])], alle = leute.length > 1 && leute.every(n => v.sel.includes(n)), G = d.typ === 'glas' && P.GETRAENK.find(g => g[0] === d.id), k = v.sel.length, je = x.n / (k || 1), now = Date.now();
  const tile = n => { const c = R && !a.alt ? bilanz(n, a).c : null, j = c?.jetzt(now)[1] || 0, auf = c && c.gipfel[0] > now && c.gipfel[1] - j >= .05; return `<button data-act="wwer" data-id="${esc(n)}" aria-pressed="${v.sel.includes(n)}"><b><span>${esc(n)}</span>${R?.fahrer === n ? lenkrad : ''}</b><small>${R && !a.alt ? auf ? `steigt auf ${pm(c.gipfel[1])}` : j >= .05 ? `etwa ${pm(j)}` : 'Kein Alkohol im Blut' : ''}</small></button>`; };
  const zeitfeld = `<label class="lab" style="margin:${a.alt ? '14px 0 0' : '0 0 10px'}">Zeitpunkt<input type="datetime-local" id="gat" max="${localIso(now + 864e5)}" ${jetzt(v.at)}></label>`;
  return { title: a.alt ? 'Wer hat getrunken?' : 'Wer trinkt?', html: `<div class="wkopf"><div><p class="big">${esc(x.name)}</p><p class="mut">${G ? `${v.f.menge === '' ? mengeText(d.id, v.f.ml) : L.fmtCl(x.ml)}${v.f.geteilt ? ', zusammen geteilt' : ''}` : d.typ === 'schluck' ? `Je ${L.fmtCl(d.ml)}` : plural(x.n, 'Drink', 'Drinks')}</p></div>${d.typ === 'drink' ? `<span class="step"><button data-act="less" aria-label="Weniger Drinks">−</button><b>${v.n}</b><button data-act="more" aria-label="Mehr Drinks">+</button></span>` : ''}</div>
    ${leute.length ? `<div class="hd over" style="margin-top:14px"><h3 class="hd">Antippen, wer mittrinkt</h3>${leute.length > 1 ? chip('walle', '', alle ? 'Niemand' : 'Alle') : ''}</div><div class="tafel">${leute.map(tile).join('')}</div>` : ''}
    <p class="mut" style="margin:10px 0 0">${k ? `Je ${L.fmtN(Math.round(je * 100) / 100)} ${je === 1 ? 'Drink' : 'Drinks'}${x.g ? `, ${Math.round(x.g / k)} g Alkohol` : ', alkoholfrei'}` : R ? 'Noch niemand gewählt' : leute.length ? 'Freiwillig. Ohne Auswahl steht der Drink nur im Trinkbuch.' : 'Ohne Personen steht der Drink nur im Trinkbuch.'}</p>
    ${x.fehlt?.length ? `<p class="warn">Nicht genug im Vorrat: ${esc(x.fehlt.join(', '))}. Dort wird nichts abgezogen, der Alkohol ist geschätzt.</p>` : ''}
    ${d.typ === 'schluck' && a.alt ? `<div class="chips" style="margin:10px 0 0">${[20, 40, 60].map(m => chip('sml', m, L.fmtCl(m), d.ml === m)).join('')}</div>` : ''}${a.alt ? zeitfeld + DEHNT : ''}
    <details class="doc" data-fach="mehr" ${v.auf === 'mehr' ? 'open' : ''}><summary>${a.alt ? G ? 'Mehr: Menge, Stärke, Person' : 'Mehr: Person' : G ? 'Mehr: Menge, Stärke, Zeit, Person' : 'Mehr: Zeit und Person'}</summary>${G ? `<div class="chips" style="margin:2px 0 10px">${G[4].map(([m, l]) => chip('gml', m, l, v.f.menge === '' && v.f.ml === m)).join('')}</div>
      <div class="seg" role="group" aria-label="Aufteilung" style="grid-template-columns:1fr 1fr">${[['', 'Je Person'], ['1', 'Zusammen geteilt']].map(([t, l]) => `<button data-act="gteil" data-id="${t}" aria-pressed="${!!t === v.f.geteilt}">${l}</button>`).join('')}</div>
      <div class="two"><label class="lab">Eigene Menge in cl<input id="gmenge" inputmode="decimal" value="${esc(v.f.menge)}" placeholder="z. B. 25"></label><label class="lab">% Vol.<input id="gabv" inputmode="decimal" value="${esc(v.f.abv)}"></label></div><p class="mut" id="gg" style="margin:8px 0">${gText(x.ml, P.gramm(x.ml, x.abv || 0))}</p>` : ''}
      ${a.alt ? '' : zeitfeld}
      <div class="add"><input id="rname" maxlength="40" value="${esc(v.q || '')}" placeholder="Weitere Person" aria-label="Weitere Person" autocomplete="off" autocapitalize="words" enterkeyhint="done"><button class="btn" data-act="radd" aria-label="Hinzufügen">${icon(PLUS)}</button></div></details>
    ${R ? '' : `<button class="btn ghost wide" data-act="rneu">${icon(GRUPPE)}Zuerst eine Runde beginnen</button>`}
    <div class="sticky"><button class="btn wide" data-act="wok" ${R && !k && d.typ !== 'drink' ? 'disabled' : ''}>${k ? 'Eintragen' : R && d.typ !== 'drink' ? 'Wähle, wer trinkt' : 'Ohne Personen eintragen'}</button></div>` };
}
/** Trägt ein, nachdem allfällige Warnungen bestätigt sind. Liefert den Eintrag oder null. */
async function eintragen(x, who, at) {
  const t = at || Date.now(), a = hier(), { R } = a; if (a.alt) { if (!dehnen(R, t)) return null; ui.nach = { id: R.id, at: t }; } const l = a.alt || !(x.g > 0) ? [] : who.map(name => { const { drinks, essen } = konsum(name, a), w = P.grenze(person(name), drinks, { at: t, g: x.g / who.length }, essen); return w && { name, fahrer: R?.fahrer === name, ...w }; }).filter(Boolean);
  if (l.length && !await warnung(l)) return null; const people = who.map(name => ({ name, n: Math.round(x.n / who.length * 1000) / 1000 }));
  if (R) { const neu = who.filter(n => !R.who.includes(n)); if (neu.length) rundenSet(z => z.map(r => r.id === R.id ? { ...r, who: [...r.who, ...neu] } : r)); }
  if (x.uses) return pour({ ...x, people: who, at: t });
  const e = { id: S.uid(), at: t, name: x.name, n: x.n, uses: [], people, g: L.round1(x.g), art: x.art, ml: L.round1(x.ml), abv: x.abv };
  save(S.put('log', e)); toast(!who.length ? `${x.name} eingetragen` : who.length === 1 ? `${e.name} für ${who[0]} eingetragen` : `${e.name} für ${who.length} Personen eingetragen`, 'Rückgängig', () => unpour(e)); return e;
}
/** Vorabwarnung, bevor jemand mit diesem Drink erstmals über 0.5 oder 0.8 Promille kommt */
function warnung(l) {
  const f = l.find(x => x.fahrer), rest = l.filter(x => !x.fahrer), now = Date.now(), gruppe = (g, sicher, t) => { const w = rest.filter(x => x.g === g && x.sicher === sicher); return w.length ? `<div class="wz"><b data-nt>${w.map(x => istGast(x.name) ? tr(x.name) : esc(x.name)).join(', ')}</b><p>${t}</p></div>` : ''; };
  const V5 = 'Ab 0.5 ‰ darfst du nicht mehr fahren, auch nicht mit dem Velo oder E-Trottinett.', V8 = 'Ab 0.8 ‰ gilt die Alkoholmenge im Blut in der Schweiz als qualifiziert. Wer dann fährt, wird deutlich härter bestraft und verliert den Ausweis für mindestens drei Monate.';
  const html = `${f ? `<div class="wfahr">${icon(LENK)}<h2>${esc(f.name)} fährt heute</h2><p><b>${f.g === .8 ? f.sicher ? 'Mit diesem Drink überschreitest du voraussichtlich 0.8 ‰.' : 'Mit diesem Drink kannst du 0.8 ‰ überschreiten.' : f.sicher ? 'Mit diesem Drink überschreitest du voraussichtlich 0.5 ‰.' : 'Mit diesem Drink kannst du 0.5 ‰ überschreiten.'}</b></p><p>Fahre frühestens in ${dauer(f.unter - now)} wieder, also ab ${uhr(f.unter)}. Ganz nüchtern bist du etwa ab ${uhr(f.frei)}.</p><small>Keine Empfehlung und ohne Gewähr. Für Neulenkende und Berufsfahrende gilt 0.1 ‰.</small>${f.g === .8 ? `<small>${V8}</small>` : ''}</div>` : '<h2>Vor diesem Drink</h2>'}
    ${gruppe(.8, true, `Mit diesem Drink überschreitest du voraussichtlich 0.8 ‰. ${V8}`)}${gruppe(.8, false, `Mit diesem Drink kannst du 0.8 ‰ überschreiten. ${V8}`)}${gruppe(.5, true, `Mit diesem Drink überschreitest du voraussichtlich 0.5 ‰. ${V5}`)}${gruppe(.5, false, `Mit diesem Drink kannst du 0.5 ‰ überschreiten. ${V5}`)}<p class="mut">Grobe Schätzung, vorsichtig gerechnet.</p>`;
  return ask(html, 'Trotzdem eintragen', true);
}
/** Schlussbilanz einer beendeten Runde: gesamthaft, pro Person und was jetzt gut tut */
function bilanzSheet(v) {
  const a = abend(v.arg), { alt: R } = a; if (!R) return null; const ende = R.end || R.at + RUNDE_MAX, frisch = Date.now() - ende < 12 * 36e5, t = frisch ? Date.now() : ende, summe = f => a.log.filter(f).reduce((s, e) => s + e.n, 0), g = a.log.reduce((s, e) => s + (e.g || 0), 0), rows = a.who.map(name => ({ name, ...bilanz(name, a) }));
  const arten = [['Cocktails', summe(e => e.recipe)], ['Bier', summe(e => e.art === 'bier')], ['Wein', summe(e => e.art === 'wein')], ['Moscato d’Asti', summe(e => e.art === 'moscato')], ['Anderes', summe(e => !e.recipe && !e.art)]].filter(x => x[1]), n = summe(() => true), zahl = (x, l) => `<div><b>${x}</b><small>${l}</small></div>`;
  const karte = ({ name, mine, n, g, c, essen }) => {
    const m = new Map(); for (const e of mine) m.set(e.name, (m.get(e.name) || 0) + e.people.find(p => p.name === name).n); const j = c?.jetzt(t) || [0, 0, 0], kommt = c ? Math.max(0, ...c.punkte.filter(p => p[0] >= t).map(p => p[2])) : 0, hoch = c ? Math.max(0, ...c.punkte.filter(p => p[0] >= t).map(p => p[3])) : 0, steigt = kommt - j[1] >= .05, satt = P.fuellung(t, essen) > 0, [titel, tipps] = P.rat({ wert: Math.max(j[1], kommt), hoch, satt, getrunken: g > 0 });
    return `<div class="sect pb"><button class="go" data-act="pdet" data-id="${esc(name)}"><span><b><span>${esc(name)}</span>${R.fahrer === name ? lenkrad : ''}</b><small>${n ? [...m].map(([k, x]) => `<span data-nt>${L.fmtN(Math.round(x * 100) / 100)}× </span><span>${esc(k)}</span>`).join('<br>') : 'Nichts getrunken'}</small></span>${c ? `<span class="n">${pm(frisch ? j[1] : c.gipfel[1])}<small>${frisch ? steigt ? `steigt auf ${pm(kommt)}` : 'jetzt etwa' : 'Höchster Wert'}</small></span>` : ''}</button>
      ${g ? `<dl class="pz"><div><dt>Alkohol</dt><dd>${Math.round(g)} g, rund ${L.fmtN(Math.round(g / 11 * 2) / 2)} Standarddrinks</dd></div><div><dt>Höchster Wert</dt><dd>${pm(c.gipfel[1])} um ${uhr(c.gipfel[0])}</dd></div>${c.punkte.some(x => x[0] >= t && x[3] > .5) ? `<div><dt>Unter 0.5 ‰</dt><dd>frühestens ab ${uhr(c.unter(.5))}</dd></div>` : ''}<div><dt>Wieder bei 0 ‰</dt><dd>frühestens ab ${uhr(c.frei)}</dd></div></dl>` : ''}
      ${frisch ? `<div class="rat"><b>${titel}</b><ul>${tipps.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}</div>`; };
  const letzte = runden().at(-1)?.id === R.id && !runde() && Date.now() - R.at < RUNDE_MAX;
  return { title: 'Schlussbilanz', html: `<p class="big">${new Date(R.at).toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' })}</p><p class="mut">${fmtTime(R.at)} bis ${fmtTime(ende)}, ${plural(a.who.length, 'Person', 'Personen')}</p>${R.end ? `<div class="row bilk"><button class="btn" data-act="nachcocktail" aria-label="Drinks hinzufügen">${icon(PLUS)}Drinks</button><button class="btn ghost" data-act="rzeit" data-id="${esc(R.id)}">Dauer ändern</button><button class="btn ghost" data-act="redit" data-id="${esc(R.id)}">Personen</button></div>` : ''}
    <div class="jres">${zahl(L.fmtN(Math.round(n * 10) / 10), n === 1 ? 'Drink' : 'Drinks')}${zahl(`${Math.round(g)} g`, 'reiner Alkohol')}</div>${arten.length ? `<p class="mut">${arten.map(([l, x]) => `<span>${l}: ${L.fmtN(Math.round(x * 10) / 10)}</span>`).join(' · ')}</p>` : ''}
    ${g && frisch ? `<div class="wfahr">${icon(LENK)}<h2>Jetzt nicht mehr fahren</h2><p>Wer getrunken hat, nimmt nicht mehr am Strassenverkehr teil: kein Auto, kein Velo, kein E-Trottinett. Nehmt den ÖV oder ein Taxi, oder übernachtet hier. Auch am Morgen kann noch Alkohol im Blut sein.</p></div>` : ''}
    <h2>Pro Person</h2>${rows.map(karte).join('')}
    ${a.log.length || a.essen.length ? `<h2>Ablauf</h2><p class="mut">Antippen, um einen Eintrag anzupassen.</p><div class="list">${ablaufListe(a)}</div>` : ''}${R.end ? `<h2>Nachtragen</h2>${kacheln('nachcocktail', 'Oder Flasche', 'Eintragen')}` : ''}
    ${g && frisch ? '<h2>Gut zu wissen</h2><p>Wasser, Bouillon und Essen tun dem Körper gut, senken den Promillewert aber nicht. Das kann nur die Zeit, auch Kaffee und Schlaf helfen da nicht.</p><p class="warn"><b>Notfall 144.</b> Ist jemand kaum zu wecken, verwirrt, unterkühlt oder atmet unregelmässig: anrufen, in Seitenlage bringen und dabeibleiben.</p>' : ''}
    ${WARN}
    <div class="row" style="margin-top:16px">${letzte ? '<button class="btn ghost" data-act="rweiter">Runde fortsetzen</button>' : ''}<button class="btn bad" data-act="delrunde">Runde löschen</button></div>` };
}
const zuteilen = (id, people) => { const e = S.get('log', id); if (e) save(S.put('log', { ...e, people })); }, gleich = (e, who) => who.map(name => ({ name, n: Math.round(e.n / who.length * 1000) / 1000 }));
const neueNamen = (q, da) => { const out = []; for (const x of String(q || '').split(',').map(x => x.trim().slice(0, 40)).filter(Boolean)) { const n = [...da, ...A.people].find(y => norm(y) === norm(x)) || x; if (!out.includes(n)) out.push(n); } return out; };
const teil2 = id => { const i = id.indexOf('|'); return [id.slice(0, i), id.slice(i + 1)]; };
const essenSet = f => setMeta('essen', { list: f(speisen()).slice(-300) }), rundenSet = f => setMeta('runden', { list: f(runden()).slice(-150) });
/** Verlauf als Linie mit Spannweite. Eine Reihe, darum ohne Legende; Werte beim Berühren und darüber als Text. */
function kurve(c, now) {
  const W0 = 320, H = 150, l = 30, b = 22, t0 = c.punkte[0][0], t1 = Math.max(c.punkte.at(-1)[0], now), mx = Math.max(.6, Math.ceil(Math.max(...c.punkte.map(p => p[3])) * 5) / 5 + .1), X = t => l + (t - t0) / (t1 - t0) * (W0 - l - 6), Y = y => H - b - y / mx * (H - b - 8), st = mx > 1.6 ? .5 : .2, pts = c.punkte.filter((_, i) => i % 2 === 0 || i === c.punkte.length - 1), line = k => pts.map(p => `${X(p[0]).toFixed(1)} ${Y(p[k]).toFixed(1)}`), hrs = (t1 - t0) / 36e5, hs = hrs > 24 ? 12 : hrs > 12 ? 4 : hrs > 6 ? 2 : 1, ticks = []; const d = new Date(t0); d.setMinutes(0, 0, 0); d.setHours(Math.ceil((d.getHours() + 1) / hs) * hs); for (let t = d.getTime(); t < t1; t += hs * 36e5) ticks.push(t);
  let grid = ''; for (let y = 0; y <= mx + .001; y += st) grid += `<line x1="${l}" x2="${W0 - 6}" y1="${Y(y)}" y2="${Y(y)}"/><text x="${l - 5}" y="${Y(y) + 3.5}" text-anchor="end">${y.toFixed(1)}</text>`;
  return `<div class="kurve" id="kurve" data-x="${l},${W0 - 6},${W0}" data-t="${t0},${t1}"><svg viewBox="0 0 ${W0} ${H}" role="img" aria-label="Verlauf in Promille, höchster Wert ${pm(c.gipfel[1])}"><g class="gr">${grid}${ticks.map(t => `<text x="${X(t)}" y="${H - 6}" text-anchor="middle">${new Date(t).getHours()} h</text>`).join('')}</g><path class="ba" d="M${line(3).join('L')}L${line(1).reverse().join('L')}Z"/><path class="li" d="M${line(2).join('L')}"/>${now <= t1 && now >= t0 ? `<line class="now" x1="${X(now)}" x2="${X(now)}" y1="8" y2="${H - b}"/><circle cx="${X(now)}" cy="${Y(c.jetzt(now)[1])}" r="4.500"/>` : ''}<line class="cr" y1="8" y2="${H - b}" hidden/></svg><small id="kv">Linie: mittlere Schätzung. Fläche: möglicher Bereich. Antippen zeigt Werte.</small></div>`;
}
function kurveTouch(c) {
  const el = $('#kurve'); if (!el || !c) return; const [a, b, w] = el.dataset.x.split(',').map(Number), [t0, t1] = el.dataset.t.split(',').map(Number), sv = $('svg', el), cr = $('.cr', el);
  const at = e => { const r = sv.getBoundingClientRect(), x = Math.min(b, Math.max(a, (e.clientX - r.left) / r.width * w)), t = t0 + (x - a) / (b - a) * (t1 - t0), q = c.jetzt(t); cr.removeAttribute('hidden'); cr.setAttribute('x1', x); cr.setAttribute('x2', x); $('#kv').textContent = `${uhr(t)}: etwa ${pm(q[1])}, möglich ${pm(q[0])} bis ${pm(q[2])}`; }; sv.onpointerdown = at; sv.onpointermove = at;
}
// ---------- Messbecher ----------
const paare = () => `<div class="chips" id="paare">${W.PAARE.filter(p => p[0] % 5 === 0).map(([x, y]) => chip('jset', `${y}:${x}`, `${L.fmtN(y / 10)} und ${L.fmtN(x / 10)} cl`, A.set.jigger?.a === y && A.set.jigger?.b === x)).join('')}</div>`;
const cl = ml => `${(Math.round(ml) / 10).toLocaleString('de-CH')} cl`, cupsText = () => { const j = A.set.jigger; return [j.a, j.b].filter(Boolean).map(cl).join(' und '); };
/** Hinweis bei einer Zutat: wie viele Füllungen des eigenen Messbechers */
function cupHint(s, n) { const j = A.set.jigger, p = j && (s.u === 'cl' || s.u === 'ml') && W.abmessen(L.slotMl(s) * n, [j.a, j.b]); return p ? `<br><small>${p.map(([k, m]) => `${k === .5 ? '½' : k}× ${cl(m)}`).join(' + ')}</small>` : ''; }
const cupMl = (j, c) => { const x = j[c], f = k => L.num(x[k]) || 0; return j.m === 'waage' ? f('g') : j.m === 'zaehlen' ? f('n') * j.ref : W.inhalt({ s: x.s, d: f('d'), e: f('e'), h: f('h') }); };
/** Schätzung in übliche Grösse übersetzen */
function jGuess(j) { const a = cupMl(j, 'a'), b = cupMl(j, 'b'), p = a && b ? W.paar(a, b) : null, one = x => W.naechstes(x)?.ml || Math.round(x); return { a, b, p, A: p ? Math.max(...p) : a ? one(a) : 0, B: p ? Math.min(...p) : b ? one(b) : 0 }; }
function jResult(j) {
  const g = jGuess(j); if (!g.a && !g.b) return '<p class="mut" style="margin-top:14px">Trag mindestens einen Becher ein, dann steht hier der Inhalt.</p>'; if (Math.max(g.a, g.b) > 250) return '<p class="err" style="margin-top:14px">Das wäre über 25 cl. Prüfe die Eingabe, gemeint sind Zentimeter und Gramm.</p>';
  const line = (t, raw, std) => { if (!raw) return ''; const n = W.MASSE.find(m => m[0] === std); return `<div><small>${t}</small><b>${n ? n[1] : cl(raw)}</b><small>${j.m === 'waage' ? 'gewogen' : 'gerechnet'} ${raw.toLocaleString('de-CH', { maximumFractionDigits: 1 })} ml${n ? '' : ', kein übliches Mass'}</small></div>`; };
  return `<div class="jres">${line('Grosser Becher', g.a, g.A)}${line('Kleiner Becher', g.b, g.B)}</div><p class="mut">${g.p ? 'Beide zusammen passen zu einem üblichen Doppelbecher.' : 'Nächstes übliches Mass, falls die Abweichung klein ist.'}${j.m === 'messen' ? ' Prüf es bei Gelegenheit mit der Waage nach.' : ''}</p><button type="button" class="btn wide" style="margin-top:12px" data-act="jset" data-id="${g.A}:${g.B}">Als meinen Messbecher speichern</button>`;
}
/** Typische Masse je Form, damit man sie schon vor dem Messen sieht */
const FORM_MASS = { konisch: { s: 'konisch', d: 4.6, e: 2.2, h: 5 }, zylinder: { s: 'zylinder', d: 3.8, e: 3.8, h: 4.4 }, kugel: { s: 'kugel', d: 4.8, e: 4.8, h: 3.4 }, spitz: { s: 'spitz', d: 4.8, e: 4.8, h: 5.4 } };
let jT; function jStage(j) {
  const c = k => { const f = x => L.num(j[k][x]) || 0, std = FORM_MASS[j[k].s], o = { s: j[k].s, d: f('d') || std.d, h: f('h') || std.h }; o.e = o.s === 'konisch' ? f('e') || o.d * .48 : o.d; return j.m === 'messen' && o.d > .5 && o.h > .5 && o.d < 15 && o.h < 20 ? o : null; };
  const a = c('a'), b = j.b.t || j.b.d || j.b.h ? c('b') : null, key = JSON.stringify([a, b]); if (stage && jStage.key === key && jStage.st === stage) return; stage?.dispose(); jStage.key = key; const el = $('#stage'); el.textContent = ''; jStage.st = stage = new Stage(el, { name: 'Messbecher', tool: a ? { id: 'messbecher', a, b: b && !j.b.d ? { ...b, d: b.d * .82, e: b.e * .82, h: b.h * .72 } : b } : 'messbecher' });
}
function diffText(base, s) { const o = base.slots.find(x => x.ing === s.ing); if (!o) return 'im Original nicht dabei'; return o.n === s.n && o.u === s.u ? '' : `im Original ${amount(o)}`; }

// ---------- Formulare ----------
function read() { // Eingaben in draft übernehmen
  const f = $('#form'); if (!f || !draft) return; for (const e of f.elements) { if (!e.name || (e.type === 'radio' && !e.checked)) continue; const v = e.type === 'checkbox' ? e.checked : e.value, m = e.name.match(/^s(\d+)(\w+)$/); if (m && f.dataset.form === 'recipe') { const s = draft.slots[m[1]]; if (s) s[m[2]] = v; } else draft[e.name] = v; }
}
const view3d = d => ({ ...d, form: d.shape === 'foto' ? d.form : undefined });
function preview() { const i = $('#pv'); if (i) thumb(i, view3d({ ...draft, size: (L.num(draft.size) || 70) * 10, ml: (L.num(draft.ml) || 0) * 10, abv: L.num(draft.abv) || 0 })); }
let found = [];
function tpls() {
  const e = $('#tpl'); if (!e || !draft) return; const q = (draft.tq || '').trim(), groupOf = i => A.index.get(i)?.g; let h = '';
  if (q) {
    const pool = dirRows(), g = gx?.q === q ? gx.rows || [] : [];
    found = [...pool.filter(t => hit(q, t.name, ingName(t.ing), t.prod, t.land)).sort((a, b) => norm(b.name).startsWith(norm(q)) - norm(a.name).startsWith(norm(q)) || !!b.form - !!a.form).slice(0, view().more ? 60 : 8), ...g];
    const row = (t, k) => `<button type="button" class="item" data-act="tpl" data-id="${k}"><span class="minis"><img alt=""></span><div><b>${esc(t.name)}</b><small>${esc([ingName(t.ing), L.fmtCl(t.size), `${t.ca ? 'ca. ' : ''}${(t.abv || 0).toLocaleString('de-CH')} %`].join(', '))}<br>${esc(t.src)}</small></div>${t.price ? `<span class="n sm">${chf(t.price)}</span>` : ''}</button>`;
    const nPool = found.length - g.length; h = found.map(row).join('') + (!nPool && !g.length ? '<p class="none" style="padding:14px">Nichts im Verzeichnis. Such bei Galaxus oder trag die Flasche unten von Hand ein.</p>' : '') + (nPool === 8 && !view().more ? '<button type="button" class="item" data-act="more8"><div><b>Mehr anzeigen</b></div></button>' : '');
    if (V.possible() && an('Galaxus') && gx?.q !== q) h += `<button type="button" class="item" data-act="galaxus"><div><b>Bei Galaxus suchen</b><small>Aktuelles Angebot mit Preis</small></div>${icon(NEXT)}</button>`;
    else if (gx?.q === q && (gx.busy || gx.err || !g.length)) h += `<p class="none" style="padding:14px">${gx.busy ? 'Galaxus wird abgefragt …' : esc(gx.err || 'Bei Galaxus nichts Passendes gefunden.')}</p>`;
  } else found = [];
  e.innerHTML = h; e.querySelectorAll('.minis img').forEach((i, k) => thumb(i, { glass: '#e4efee', label: '#f1ead6', cap: '#1b1d22', shape: baseShape(found[k].ing), ...found[k], ml: found[k].size })); void groupOf;
}
const baseShape = ing => D.TEMPLATES.find(t => t.ing === ing)?.shape || 'round';

// ---------- Etikett aus einem Bild ----------
async function bitmap(file) {
  let bmp; try { bmp = await createImageBitmap(file); } catch { const i = new Image(); i.src = URL.createObjectURL(file); await i.decode(); bmp = i; }
  if (bmp.width * bmp.height > 4e6) { const k = Math.sqrt(4e6 / (bmp.width * bmp.height)), c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height); bmp = c; }
  return bmp;
}
const hintOf = d => typicalLiquid(d.ing), GEMESSEN = ({ form, glass, liquid, label, cap }) => ({ form, shape: 'foto', glass, liquid, label, cap });
/** Ohne Rückfrage übernehmen, etwa aus der privaten Bilddatei. Liefert { werte, bild, lab, quelle } */
async function auslesen(bmp, hint) { const e = await SC.lesen(bmp, hint).catch(x => { console.warn(x); return null; }); return { werte: e ? GEMESSEN(e) : {}, bild: e?.bild || crop(bmp, [.12, .12, .76, .76]), lab: e?.lab || null, quelle: e?.a ? { src: e.src, a: e.a } : null }; }
function legAuf(x) { // Ergebnis in den Entwurf
  const d = draft; Object.assign(d, x.werte); if (x.bild) { shot = { cv: x.bild, quelle: x.quelle }; d.photo = x.bild.toDataURL('image/jpeg', .85); } if (x.lab) d.lab = x.lab; else if (x.bild) delete d.lab;
  reform(); $('#photobox')?.scrollIntoView({ block: 'start' });
}
async function takePhoto(file) { const d = draft, x = await auslesen(await bitmap(file), hintOf(d)); if (draft !== d) return; read(); legAuf(x); }
let scannt = false;
async function scan(art, datei) {
  if (scannt || !draft) return; scannt = true; read(); const d = draft;
  try { const x = await SC.scannen({ art, datei, hint: hintOf(d), kamera: S.kind === 'local', quelle: shot?.quelle, look: view3d({ ...d, size: (L.num(d.size) || 70) * 10, ml: (L.num(d.ml) || 0) * 10, abv: L.num(d.abv) || 0 }) }); if (x && draft === d) { legAuf(x); toast(art === 'anpassen' ? 'Etikett angepasst' : 'Übernommen. Zum Sichern unten auf «Speichern» tippen.'); } } finally { scannt = false; }
}
const SUBMIT = {
  bottle(d) {
    const size = L.num(d.size), ml = L.num(d.ml), abv = d.abv === '' ? 0 : L.num(d.abv), price = d.price === '' || d.price == null ? null : L.num(d.price);
    if (!d.name.trim()) return 'Gib der Flasche einen Namen.'; if (!(size > 0 && size <= 1000)) return 'Die Flaschengrösse muss zwischen 0 und 1000 cl liegen.'; if (!(ml >= 0 && ml <= size)) return 'Der Inhalt muss zwischen 0 und der Flaschengrösse liegen.'; if (!(abv >= 0 && abv <= 96)) return 'Der Alkoholgehalt muss zwischen 0 und 96 % liegen.'; if (price !== null && !(price >= 0)) return 'Der Preis ist keine Zahl.';
    const { tq, ca, ...o } = d, old = o.id && bottle(o.id); delete o.demo; if (o.shape !== 'foto') { delete o.form; delete o.cut; } if (!o.photo) delete o.lab; o.url = https(o.url); o.pic = https(o.pic); if (!o.pic) delete o.pic; if (o.gift) o.from = String(o.from || '').trim().slice(0, 60); else { delete o.gift; delete o.from; } const row = { ...o, name: d.name.trim(), size: L.round1(size * 10), ml: L.round1(ml * 10), abv, price, at: d.at || Date.now(), gone: false }; row.id ||= S.uid(); const drop = old?.photo && old.photo !== row.photo && !A.bottles.some(b => b.id !== row.id && b.photo === old.photo) ? old.photo : '';
    if (shot && row.photo) { const b = $('#form button.wide:not([type])'); if (b) b.disabled = true; $('#err').textContent = 'Etikett wird gespeichert …'; S.savePhoto(shot.cv).then(url => { row.photo = url; if (draft === d) fin(); }, x => { console.warn(x); if (draft === d) { $('#err').textContent = 'Das Etikett konnte nicht gespeichert werden. Versuche es nochmals oder entferne das Bild.'; if (b) b.disabled = false; } }); return ''; }
    fin(); return '';
    function fin() { save(S.put('bottles', row)); if (drop) save(S.dropPhoto(drop)); shot = null; done('bottle', row.id); }
  },
  recipe(d) {
    if (!d.name.trim()) return 'Gib dem Rezept einen Namen.'; if (!d.slots.length) return 'Ein Rezept braucht mindestens eine Zutat.'; const slots = [];
    for (const s of d.slots) { const n = L.num(s.n); if (!(n > 0)) return `Bei ${ingName(s.ing)} fehlt die Menge.`; const pin = s.bottle && bottle(s.bottle) && L.satisfies(A.index, bottle(s.bottle).ing, s.ing); slots.push({ ing: s.ing, n, u: s.u, ...(s.opt ? { opt: true } : {}), ...(pin ? { bottle: s.bottle } : {}) }); }
    const row = { ...d, name: d.name.trim(), slots, at: d.at || Date.now() }; row.id ||= S.uid(); save(S.put('recipes', row)); done('recipe', row.id);
  },
  person(d) {
    const name = sitzName(d), v = view(), n = { sex: d.sex || '', statur: d.statur || '', kg: d.kg === '' ? '' : L.num(d.kg), cm: d.cm === '' ? '' : L.num(d.cm), age: d.age === '' || d.age == null ? '' : L.num(d.age) }, gast = istGast(d.was); if (!name && v.sitz == null && !gast) return 'Gib einen Namen ein.'; if (istGast(name) && name !== d.was) return 'Wähle einen anderen Namen.'; const bad = P.pruefen(n); if (bad) return bad;
    if (v.sitz != null) { const o = stack.at(-2), s = o.sitze[v.sitz]; if (name && o.sitze.some(x => x !== s && norm(sitzName(x)) === norm(name))) return 'Diese Person gibt es schon.'; Object.assign(s, { name, p: n }); stack.pop(); draft = null; show(); return ''; }
    const R = gast && abend(v.r).R; if (gast && (!name || name === d.was)) { if (R) rundenSet(l => l.map(r => r.id === R.id ? { ...r, gast: { ...(r.gast || {}), [d.was]: n } } : r)); stack.pop(); draft = null; show(); return ''; }
    const known = [...A.people, ...(R?.who || [])].find(x => norm(x) === norm(name)); if (gast ? R?.who.some(x => norm(x) === norm(name)) : d.was ? known && norm(known) !== norm(d.was) : personen().some(x => norm(x.name) === norm(name))) return 'Diese Person gibt es schon.'; const neu = known && (!d.was || gast) ? known : name;
    if (d.was && d.was !== neu) umbenennen(d.was, neu, R || undefined);
    setMeta('promille', { people: [...personen().filter(x => x.name !== d.was && x.name !== neu), { ...n, name: neu }] }); stack.pop(); draft = null; if (view()) show(); else open('promille');
  },
  ing(d) { if (!d.l.trim()) return 'Gib der Zutat einen Namen.'; if (A.ings.some(i => norm(i.l) === norm(d.l.trim()))) return 'Diese Zutat gibt es schon.'; save(S.put('ingredients', { id: 'eigen-' + S.uid(), l: d.l.trim(), g: d.g, p: d.p || null, own: true })); close(); },
};
/** Nach dem Speichern zur Detailansicht; lag sie schon darunter, dorthin zurück. */
function done(kind, id) { $('#toast').classList.remove('on'); stack.pop(); if (view()?.kind === kind && view().arg === id) { draft = null; show(); } else open(kind, id); }

// ---------- Aktionen ----------
/** Angaben aus dem Verzeichnis ins Formular übernehmen */
function applyTpl(t) { read(); const { id, k, src, ca, land, prod, url, pic, ...o } = t, keep = !!draft.id;
    if (keep) Object.assign(draft, { price: t.price || draft.price, url: url || draft.url, pic: https(pic) || draft.pic || '', ...(draft.photo || draft.form ? {} : { ...(t.form ? { form: t.form, shape: 'foto', glass: t.glass, liquid: t.liquid, label: t.label, cap: t.cap } : {}) }), tq: '' });
    else { for (const x of ['form', 'cut', 'photo', 'lab', 'price', 'prod', 'land', 'url', 'pic']) delete draft[x]; shot = null; Object.assign(draft, { glass: '#e4efee', label: '#f1ead6', cap: '#1b1d22' }, o, { shape: t.form ? 'foto' : t.shape || baseShape(t.ing), size: t.size / 10, ml: t.size / 10, price: t.price ?? '', prod: prod || '', land: land || '', url: https(url), pic: https(pic), tq: '' }); }
    const pic1 = !draft.photo && B.matchKey({ ...t, id }, B.keys(), V.all()), me = draft; if (pic1) B.blob(pic1).then(f => f && draft === me && usePhoto(f));
    show(); toast(keep ? 'Preis und Link übernommen' : t.ca ? 'Übernommen. Alkoholgehalt ist ein Richtwert, prüfe das Etikett.' : 'Übernommen'); }
/** Bewertung, Foto oder Notiz an einem Eintrag speichern */
const logSet = ch => { const e = S.get('log', view().arg); if (e) save(S.put('log', { ...e, ...ch })); };
async function fotoUrl(file) { // verkleinern und ablegen
  const b = await bitmap(file), k = Math.min(1, 1280 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); return S.savePhoto(c);
}
async function eigenesFoto(file, kind, id) { // kind: eintrag (Trinkbuch) oder recipe (Bild des Drinks)
  const v = view(); if (!v || v.kind !== kind || v.arg !== id) return; v.lade = true; refresh();
  try {
    const url = await fotoUrl(file), c = kind === 'recipe' ? 'meta' : 'log', key = kind === 'recipe' ? 'foto-' + id : id, e = S.get(c, key); if (c === 'log' && !e) { S.dropPhoto(url); return; }
    await S.put(c, { ...(e || {}), id: key, photo: url, ...(c === 'meta' ? { at: Date.now() } : {}) }); if (e?.photo) save(S.dropPhoto(e.photo)); v.pic = 'foto'; toast('Foto gespeichert');
  } catch (x) { console.warn(x); toast('Das Foto konnte nicht gespeichert werden.'); } finally { v.lade = false; if (view() === v) refresh(); }
}
const pick = kind => { let f = $('#mixfoto'); if (!f) { f = Object.assign(document.createElement('input'), { type: 'file', id: 'mixfoto', accept: 'image/*', hidden: true }); $('#sheet').append(f); } f.dataset.kind = kind; f.dataset.arg = view().arg; f.click(); };
const pantrySet = (id, ch) => { const o = { ...(A.pantryDocs.get(id) || { id }), ...ch }; delete o.demo; return save(o.have || o.buy ? S.put('pantry', o) : S.del('pantry', id)); };
const needs = r => [...new Set(L.capacity(r, A.bottles, A.have, A.index).missing.map(i => r.slots[i].ing))].filter(id => !A.pantryDocs.get(id)?.buy);
const toggle = (l, id) => { const i = l.indexOf(id); i < 0 ? l.push(id) : l.splice(i, 1); };
const ACT = {
  tab(id) { if (id !== ui.tab) ui.such = false; ui.tab = id; saveUi(); scrollTo(0, 0); render(); }, back, close, sheet: id => open(id), recht: id => open('recht', id), value: () => open('value'), mixable() { ui.cf = 'jetzt'; ACT.tab('cocktails'); },
  info(k) { openInfo.has(k) ? openInfo.delete(k) : openInfo.add(k); document.querySelectorAll(`[data-note="${k}"]`).forEach(e => { e.hidden = !openInfo.has(k); }); document.querySelectorAll(`.i[data-id="${k}"]`).forEach(e => e.setAttribute('aria-expanded', openInfo.has(k))); },
  async applypics() {
    if (busy) return; const l = labelFits(); let n = 0, bad = 0; const say = t => { busy = t; if (view()?.kind === 'bilder') refresh(); };
    for (const [b, k] of l) { say(`Etikett ${n + bad + 1} von ${l.length}: ${b.name}`); try { const bmp = await bitmap(await B.blob(k)), a = await auslesen(bmp, typicalLiquid(b.ing)), url = await S.savePhoto(a.bild), now = S.get('bottles', b.id); if (!now || now.photo) { S.dropPhoto(url); continue; } await S.put('bottles', { ...now, photo: url, ...a.werte, ...(a.lab ? { lab: a.lab } : {}) }); n++; } catch (e) { console.warn(e); bad++; } }
    say(''); toast(`${plural(n, 'Flasche trägt', 'Flaschen tragen')} jetzt das Originalbild${bad ? `, bei ${bad} hat es nicht geklappt` : ''}`);
  },
  async clearpics() { if (await ask('Bilddatei von diesem Gerät entfernen? Etiketten, die schon auf Flaschen liegen, bleiben.', 'Entfernen')) { try { await B.clear(); } catch (e) { console.warn(e); } refresh(); render(); } },
  fillprice() { let n = 0; for (const b of A.live) if (!(b.price > 0)) { const r = V.priceFor(b, pricePool()); if (r) { n++; save(S.put('bottles', { ...b, price: r.price, ...(https(r.url) ? { url: r.url } : {}) })); } } toast(`${plural(n, 'Preis', 'Preise')} übernommen`); },
  regal(id) { const r = REGALE.find(r => r[0] === id); if (r && regalFrei(r)) setMeta('settings', { regal: id }); }, regalzu(bid) { open('abzeichen', '', { sel: bid }); }, zl(x) { ui.zl = !!x; scrollTo(0, 0); render(); },
  suche() { const auf = $('.tools').hidden; ui.such = auf; if (!auf) { ui.q[ui.tab] = ''; $('#q').value = ''; } render(); if (auf) { scrollTo(0, 0); $('#q').focus(); } },
  pin(id) { const l = topFlaschen().map(b => b.id), da = l.includes(id); if (!da && l.length >= 3) { toast('Drei Flaschen sind schon angepinnt. Nimm zuerst eine weg.'); return; } setMeta('settings', { top: da ? l.filter(x => x !== id) : [...l, id] }); },
  theme(v) { setMeta('settings', { theme: v }); }, fav(id) { const s = new Set(A.favs); s.has(id) ? s.delete(id) : s.add(id); setMeta('favs', { ids: [...s] }); }, badge(id) { view().sel = view().sel === id ? '' : id; refresh(); $('#sheet').scrollTop = 0; },
  zs(id) { ui.zs = id; ui.q.zutaten = ''; $('#q').value = ''; render(); }, got(id) { pantrySet(id, { buy: false, rez: null, ...(isBottle(id) ? {} : { have: true }) }); isBottle(id) ? toast(`${ingName(id)} gekauft`, 'Flasche erfassen', () => { ACT.tab('regal'); open('fbottle'); draft.ing = id; draft.shape = baseShape(id); draft.tq = ingName(id); reform(); }) : toast(`${ingName(id)} ist jetzt vorhanden`); },
  xgot(id) { setMeta('einkauf', { items: extras().filter(x => x.id !== id) }); toast('Erledigt'); }, xdel(id) { setMeta('einkauf', { items: extras().filter(x => x.id !== id) }); },
  bought() { for (const i of toBuy()) pantrySet(i.id, { buy: false, ...(isBottle(i.id) ? {} : { have: true }) }); if (extras().length) setMeta('einkauf', { items: [] }); toast('Eingekauft. Flaschen erfasst du im Regal.'); },
  needall() { const v = view(), r = recipe(v.arg), l = needs(r); for (const id of new Set(L.capacity(r, A.bottles, A.have, A.index).missing.map(i => r.slots[i].ing))) pantrySet(id, { buy: true, rez: [...new Set([...(A.pantryDocs.get(id)?.rez || []), r.id])] }); if (v.n > 1) setMeta('settings', { drinks: v.n }); toast(`${plural(l.length, 'Zutat', 'Zutaten')} auf der Einkaufsliste`); },
  wissen: id => open('wissen', id), tool: id => open('tool', id), glas: id => open('glas', id),
  jm(id) { view().j.m = id; reform(); }, jform(x) { const [c, s] = x.split(':'); Object.assign(view().j[c], { s, t: 1 }); reform(); $('#sheet').scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, jref(x) { view().j.ref = +x; reform(); },
  jset(x) { const [a, b] = x.split(':').map(Number); setMeta('settings', { jigger: a || b ? { a: a || b, b: a && b ? b : 0 } : null }); derive(); if (a || b) { const i = stack.findIndex(v => v.kind === 'becher'); if (i > 0) { stack.length = i + 1; back(); ACT.mix(); toast('Gespeichert. Die Rezepte zeigen jetzt die passenden Füllungen.'); return; } } reform(); toast(a || b ? 'Gespeichert. Die Rezepte zeigen jetzt die passenden Füllungen.' : 'Messbecher entfernt'); },
  laden() { if ($('#sheet').open) close(); gate('laden'); }, tour() { tour(0); }, tutorial(id) { tutorial(id); }, becherweg() { setMeta('settings', { becher: 1 }); derive(); back(); ACT.mix(); }, news() { news(); },
  add() { open({ regal: 'fbottle', cocktails: 'frecipe', zutaten: 'fing' }[ui.tab]); },
  cf(id) { ui.cf = id; render(); },
  verz(id) { const q = id ?? ''; V.load().then(render); open('verzeichnis', '', { q: q || (ui.tab === 'regal' && !stack.length ? ui.q.regal : '') || '' }); }, dir(k) { const keep = gx; open('vflasche', k); gx = keep; if (!dirCache.by.has(k)) show(); }, dirmore() { view().n = (view().n || 30) + 40; dirShow(); },
  dirnew(k) { const t = dirRow(k); if (!t) return; open('fbottle'); applyTpl(t); }, dirbuy(name) { const l = extras(), i = l.findIndex(x => x.t === name); setMeta('einkauf', { items: i < 0 ? [...l, { id: S.uid(), t: name }] : l.filter((_, k) => k !== i) }); if (i < 0) toast('Steht auf der Einkaufsliste'); },
  async dirgx() { const q = (view().q || '').trim(), v = view(); if (!q) return; const me = gx = { q, busy: true }; dirShow(); try { me.rows = (await V.galaxus(q, i => A.index.get(i)?.g)).map(r => ({ ...r, k: `Galaxus|${r.name}|${r.size}` })); } catch (e) { console.warn(e); me.err = V.why(e); } me.busy = false; if (gx === me && view() === v) dirShow(); },
  dienst(id) { setMeta('settings', { musik: id }); },
  eis: id => open('eis', id), eiswahl(id) { view().eis = id; refresh(); },
  pview(id) { view().pic = id; const y = $('#sheet').scrollTop; show(); $('#sheet').scrollTop = y; }, eintrag(id) { open('eintrag', id); }, stern(n) { logSet({ stars: S.get('log', view().arg).stars === +n ? 0 : +n }); },
  /** Das Feld liegt ausserhalb des Blattinhalts: Wird dieser neu gezeichnet, während die Kamera offen ist, geht das Foto sonst verloren. */
  mixpick() { pick('eintrag'); }, drinkpick() { pick('recipe'); },
  async nodrinkfoto() { const id = 'foto-' + view().arg, e = S.get('meta', id); if (e && await ask('Foto entfernen?', 'Entfernen')) { save(S.dropPhoto(e.photo)); save(S.del('meta', id)); } },
  async nomixfoto() { const e = S.get('log', view().arg); if (await ask('Foto entfernen?', 'Entfernen')) { save(S.dropPhoto(e.photo)); logSet({ photo: '' }); } },
  buyall(ids) { const l = ids.split(','); for (const id of l) pantrySet(id, { buy: true }); toast(`${plural(l.length, 'Zutat', 'Zutaten')} auf der Einkaufsliste`); },
  pneu() { open('pperson', ''); }, pform(n) { open('pperson', n); }, leute() { open('leute'); }, pedit() { open('pperson', view().arg, { r: view().r }); }, async delperson() { const n = draft.was; if (await ask(`Angaben zu ${n} löschen? Einträge im Trinkbuch bleiben.`)) { setMeta('promille', { people: personen().filter(x => x.name !== n) }); back(); } },
  pdet(n) { open('pdet', n, { r: view().kind === 'bilanz' ? view().arg : '' }); }, zuteil(id) { open('zuteil', id); }, altrunde(id) { open('bilanz', id); }, runden() { open('runden'); }, rneu() { open('rstart', ''); }, redit(id) { open('rstart', id); }, zurrunde() { open('promille'); },
  rende() { const R = runde(); if (!R) return; rundenSet(l => l.map(r => r.id === R.id ? { ...r, end: Date.now() } : r)); derive(); replace('bilanz', R.id); },
  rweiter() { const id = view().arg; if (runde()) return; rundenSet(l => l.map(r => { if (r.id !== id) return r; const { end, ...x } = r; return x; })); derive(); replace('promille'); },
  async delrunde() { const id = view().arg; if (await ask('Runde löschen? Die Drinks bleiben im Trinkbuch.')) { back(); rundenSet(l => l.filter(r => r.id !== id)); } },
  gschnell(art) { open('wer', '', { d: { typ: 'glas', id: art } }); }, async nochmal(id) { const e = S.get('log', id); if (!e) return; const who = e.people.map(p => p.name), f = e.n === 1 && who.length > 1 ? 1 : who.length; await eintragen({ name: e.name, n: f, g: P.gramm(e.ml, e.abv) * f, art: e.art, ml: e.ml, abv: e.abv }, who); },
  gessen() { const v = view(), a = hier(); if (!a.who.length) { ACT.rneu(); return; } open('essen', '', { sel: v?.kind === 'pdet' ? [v.arg] : a.R ? [...a.R.who] : a.who.slice(0, 1), vor: a.alt ? null : 0, at: a.alt ? nachZeit(a.R) : '' }); },
  essenedit(id) { const s = speisen().find(x => x.id === id); if (s) open('essen', '', { id, sel: [...s.who], art: s.art, at: localIso(s.at) }); },
  ewer(n) { const v = view(), l = hier().who, alle = l.every(x => v.sel.includes(x)); if (!n) v.sel = [...l]; else if (alle && l.length > 1) v.sel = [n]; else toggle(v.sel, n); refresh(); },
  ewann(h) { const v = view(); v.vor = +h; v.at = +h ? localIso(Date.now() - h * 36e5) : ''; refresh(); },
  essenok() { ACT.essen(view().art); }, essenweg() { const id = view().id; back(); ACT.delessen(id); },
  essen(art) {
    const v = view(), at = v.at ? new Date(v.at).getTime() : Date.now(), alt = v.id && speisen().find(x => x.id === v.id), s = { id: v.id || S.uid(), at, art, who: [...v.sel], r: alt ? alt.r || '' : hier().R?.id || '' };
    if (!s.who.length) { toast('Wähle mindestens eine Person.'); return; } if (!(at <= Date.now() + 6e4)) { toast('Der Zeitpunkt liegt in der Zukunft.'); return; }
    const a = hier(); if (a.alt) { if (!dehnen(a.R, at, 4 * 36e5)) return; if (!v.id) ui.nach = { id: a.R.id, at }; }
    if (v.id) { essenSet(l => l.map(x => x.id === s.id ? s : x)); back(); return; }
    essenSet(l => [...l, s]); back(); toast(`${speise(art)[1]} eingetragen`, 'Rückgängig', () => essenSet(l => l.filter(x => x.id !== s.id))); }, delessen(id) { essenSet(l => l.filter(x => x.id !== id)); },
  zucocktails() { if (A.recipes.some(r => A.cap.get(r.id).n > 0)) ui.cf = 'jetzt'; close(); ACT.tab('cocktails'); },
  gml(m) { Object.assign(view().f, { ml: +m, menge: '', geteilt: +m >= 700 }); refresh(); }, gteil(t) { view().f.geteilt = !!t; refresh(); },
  gzu(x) { const [id, n] = teil2(x), e = S.get('log', id); if (e) zuteilen(id, gleich(e, n ? [n] : abend().who)); }, gverteilen() { const a = abend(); for (const e of a.offen) zuteilen(e.id, gleich(e, a.who)); toast('Gleichmässig verteilt'); },
  radd() { const v = view(); if (v.kind === 'zuteil') { const [n] = neueNamen(v.q, Object.keys(v.w)); if (n) v.w[n] ||= 1; } else for (const n of neueNamen(v.q, v.sel)) if (!v.sel.includes(n)) ACT.wwer(n); v.q = ''; const i = $('#rname'); if (i) i.value = ''; v.html = null; refresh(); },
  // Runde beginnen
  szahl(n) { const v = view(), l = v.sitze; n = +n; while (l.length < n) l.push(platz()); while (l.length > n) { let i = l.findLastIndex(s => !sitzName(s) && !s.p && !s.was); if (i < 0) i = l.findLastIndex(s => !sitzName(s)); l.splice(i < 0 ? l.length - 1 : i, 1); } if (!l.some(s => s.k === v.fahrer)) v.fahrer = ''; refresh(); },
  sbekannt(n) { const v = view(), s = v.sitze.find(s => !sitzName(s) && !s.p && !s.was); s ? s.name = n : v.sitze.push(platz(n)); refresh(); },
  swieder() { const v = view(), r = runden().at(-1); v.sitze = r.who.map(n => istGast(n) ? platz('', '', r.gast?.[n] || null) : platz(n)); v.fahrer = ''; refresh(); },
  ssex(x) { const [i, sex] = x.split(':'), s = view().sitze[i], p = sitzP(s); s.p = { ...p, sex: p.sex === sex ? '' : sex }; refresh(); }, smehr(i) { open('pperson', '', { sitz: +i }); },
  sweg() { const i = view().sitz; stack.pop(); draft = null; const v = view(); v.sitze.splice(i, 1); if (!v.sitze.length) v.sitze.push(platz()); show(); }, sessen(id) { const v = view(); v.food = v.food === id ? '' : id; refresh(); },
  rlos() {
    const v = view(), R = v.arg && runden().find(r => r.id === v.arg), who = sitzNamen(v), now = Date.now(); if (new Set(who.map(norm)).size < who.length) { toast('Ein Name kommt doppelt vor.'); return; }
    if (R) v.sitze.forEach((s, i) => { if (istGast(s.was) && who[i] !== s.was) { if (!s.p && R.gast?.[s.was] && !personen().some(p => p.name === who[i])) s.p = R.gast[s.was]; umbenennen(s.was, who[i], R); } });
    const gast = { ...(R ? runden().find(r => r.id === R.id)?.gast : {}) }, neu = []; v.sitze.forEach((s, i) => { const { name, ...p } = s.p || {}; if (istGast(who[i])) gast[who[i]] = s.p ? p : gast[who[i]] || {}; else if (s.p) neu.push({ ...p, name: who[i] }); });
    if (neu.length) setMeta('promille', { people: [...personen().filter(x => !neu.some(n => n.name === x.name)), ...neu] });
    const i = v.sitze.findIndex(s => s.k === v.fahrer), fahrer = i < 0 ? '' : who[i], id = R ? R.id : S.uid();
    if (R) rundenSet(l => l.map(r => r.id === id ? { ...r, who, gast, fahrer } : r));
    else { const von = Math.min(now, ...abend().offen.map(e => e.at)); rundenSet(l => [...l.map(r => r.end ? r : { ...r, end: Math.min(now, r.at + RUNDE_MAX) }), { id, at: now, von, who, gast, fahrer }]); if (v.food) essenSet(l => [...l, { id: S.uid(), at: v.food === 'leer' ? now : now - 36e5, art: v.food, who, r: id }]); }
    derive(); stack.pop(); const w = view(); if (w?.kind === 'wer') { w.sel = null; show(); } else if (['promille', 'bilanz'].includes(w?.kind)) show(); else open('promille');
  },
  // Mixen und eintragen
  tick(k) { const v = view(); v.ok[k] = !v.ok[k]; refresh(); }, schon() { const v = view(); open('wer', '', { d: { typ: 'drink', id: v.arg, picks: v.picks }, n: v.n, folgt: v.auto }); }, gemixt() { const v = view(); open('wer', '', { d: { typ: 'drink', id: v.arg, picks: v.picks }, n: v.n }); },
  wwer(n) { const v = view(); toggle(v.sel, n); if (v.folgt) v.n = Math.max(1, v.sel.length); refresh(); }, walle() { const v = view(), { R, who } = hier(), l = [...new Set([...(R ? who : A.people.slice(0, 12)), ...v.sel])]; v.sel = l.every(n => v.sel.includes(n)) ? [] : l; if (v.folgt) v.n = Math.max(1, v.sel.length); refresh(); },
  async wok(_, b) {
    const v = view(); if (v.q) ACT.radd(); const x = posten(v), at = v.at ? new Date(v.at).getTime() : 0; if (at > Date.now() + 6e4) { toast('Der Zeitpunkt liegt in der Zukunft.'); return; } if (x.zuviel) { toast('So viel ist nicht mehr drin.'); return; }
    if (v.d.typ === 'glas') { if (!(x.ml > 0 && x.ml <= 5000)) { toast('Gib eine Menge bis 5 Liter ein.'); return; } if (!(x.abv >= 0 && x.abv <= 96)) { toast('Der Alkoholgehalt muss zwischen 0 und 96 % liegen.'); return; } }
    if (v.busy) return; v.busy = true; const e = await eintragen(x, [...v.sel], at); v.busy = false; if (!e || view() !== v) return;
    if (altId()) { stack.length = stack.findLastIndex(s => s.kind === 'bilanz') + 1; show(); return; } if (v.d.typ !== 'drink') { back(); return; } if (runde()) { stack = []; open('promille'); return; }
    const i = stack.findIndex(s => s.kind === 'recipe'); stack.length = i + 1; if (i >= 0) stack[i].n = 0; open('eintrag', e.id, { neu: true });
  },
  rzeit(id) { open('rzeit', id); },
  async rzeitok() {
    const v = view(), R = runden().find(r => r.id === v.arg), von = v.von === localIso(R.at) ? R.at : new Date(v.von).getTime(), end = !R.end ? null : v.end === localIso(R.end) ? R.end : new Date(v.end).getTime(), f = Z.zeitFehler(R, von, end, runden(), Date.now()); if (f) { toast(f); return; }
    const start = von === R.at ? Z.beginn(R) : von, weg = R.end ? abend(R.id).log.filter(e => e.at < start || e.at > end).length : 0;
    if (weg && !await ask(weg === 1 ? '1 Eintrag liegt dann ausserhalb der Runde und zählt dort nicht mehr. Im Trinkbuch bleibt alles erhalten.' : `${weg} Einträge liegen dann ausserhalb der Runde und zählen dort nicht mehr. Im Trinkbuch bleibt alles erhalten.`, 'Trotzdem ändern')) return;
    rundenSet(l => l.map(r => r.id === R.id ? { ...r, at: von, von: start, ...(R.end ? { end } : {}) } : r)); back(); toast('Dauer angepasst', 'Rückgängig', () => rundenSet(l => l.map(r => r.id === R.id ? R : r)));
  },
  nachcocktail() { open('nach', ''); }, nach(x) { const [typ, id] = teil2(x); open('wer', '', { d: typ === 'drink' ? { typ, id, picks: {} } : { typ, id, ml: 40 }, n: 1, folgt: typ === 'drink' }); }, sml(m) { view().d.ml = +m; refresh(); },
  zn(d) { const v = view(); v.n = Math.min(99, Math.max(1, Math.round(v.n) + +d)); refresh(); }, zart(k) { const v = view(); if (v.f.art !== k) v.f = { art: k, ml: glas(k)[0], abv: glas(k)[1], menge: '' }; refresh(); },
  zplus(n) { const w = view().w; w[n] = Math.min(20, (w[n] || 0) + 1); refresh(); }, zmin(n) { const w = view().w; w[n] = Math.max(0, L.round1((w[n] || 0) - 1)); if (!w[n]) delete w[n]; refresh(); }, zgleich() { const v = view(), a = abend(altId() || rundeZu(S.get('log', v.arg).at)?.id), who = a.R?.who || [...new Set([...Object.keys(v.w), ...a.who])]; v.w = Object.fromEntries(who.map(n => [n, 1])); refresh(); },
  zok() {
    const v = view(); if (v.q) ACT.radd(); const e = S.get('log', v.arg); if (!e) return; const x = geaendert(v, e), l = Object.entries(v.w), sum = l.reduce((s, y) => s + y[1], 0), fest = !!altId(), R = fest ? hier().R : rundeZu(e.at);
    if (!Number.isFinite(x.at)) { toast('Gib einen Zeitpunkt an.'); return; } if (x.at > Date.now() + 6e4) { toast('Der Zeitpunkt liegt in der Zukunft.'); return; } if (v.f && !(x.ml > 0 && x.ml <= 5000)) { toast('Gib eine Menge bis 5 Liter ein.'); return; } if (v.f && !(x.abv >= 0 && x.abv <= 96)) { toast('Der Alkoholgehalt muss zwischen 0 und 96 % liegen.'); return; }
    const neu = { ...x, people: l.map(([name, w]) => ({ name, n: Math.round(x.n * w / sum * 1000) / 1000 })) }, vorher = R && { ...R }; if (x.at !== e.at && R && (fest || !Z.einpassen(R, x.at, runden(), Date.now()).fehler) && !dehnen(R, x.at)) return; if (!aendern(e, neu)) { if (vorher) rundenSet(z => z.map(r => r.id === vorher.id ? vorher : r)); return; }
    back(); if (JSON.stringify(neu) !== JSON.stringify(e)) toast(`${neu.name} angepasst`, 'Rückgängig', () => { aendern(neu, e); if (vorher) rundenSet(z => z.map(r => r.id === vorher.id ? { ...r, at: vorher.at, von: vorher.von, ...(vorher.end ? { end: vorher.end } : {}) } : r)); });
  },
  bottle: id => open('bottle', id), recipe: id => open('recipe', id), ing: id => open('ing', id),
  have(id) { pantrySet(id, A.pantry.has(id) ? { have: false } : { have: true, buy: false }); }, buy(id) { const on = !A.pantryDocs.get(id)?.buy, v = view(); pantrySet(id, { buy: on, rez: on && v?.kind === 'recipe' ? [v.arg] : null }); if (on && v?.kind === 'recipe' && v.n > 1) setMeta('settings', { drinks: v.n }); }, dr(d) { setMeta('settings', { drinks: Math.min(60, Math.max(1, jeDrink() + +d)) }); },
  bfilter() { open('bfilter'); }, bfreset() { ui.bf = BU.leer(); ui.bn = 60; render(); if (view()?.kind === 'bfilter') refresh(); }, bmehr() { ui.bn += 100; render(); }, bfzeig() { close(); },
  bf(x) { const i = x.indexOf(':'), k = x.slice(0, i), id = x.slice(i + 1); ui.bf = k === 'runde' && !id ? { ...ui.bf, runde: '' } : BU.waehle(ui.bf, k, id, BU.zeiten(A.log, ui.bf).jahr); ui.bn = 60; render(); if (view()?.kind === 'bfilter') refresh(); },
  filter() { open('filter'); }, fl(x) { const i = x.indexOf(':'), k = x.slice(0, i), id = x.slice(i + 1), f = ui.fl; if (Array.isArray(f[k])) f[k] = f[k].includes(id) ? f[k].filter(y => y !== id) : [...f[k], id]; else f[k] = f[k] === id ? '' : id; render(); refresh(); }, flreset() { ui.fl = F.leer(); render(); refresh(); }, flshow() { ui.cf = 'alle'; close(); ACT.tab('cocktails'); },
  flgo(id) { ui.fl = { ...F.leer(), passt: [id] }; ui.q.cocktails = ''; ACT.flshow(); }, kapitel: id => open('kapitel', id), next: id => replace('kapitel', id),
  vwho(id) { const v = view(), l = names(v), i = l.findIndex(n => norm(n) === norm(id)); i < 0 ? l.push(id) : l.splice(i, 1); v.who = l.join(', '); refresh(); }, less() { const v = view(); v.n = Math.max(1, v.n - 1); v.auto = v.folgt = false; refresh(); }, more() { const v = view(); v.n = Math.min(50, v.n + 1); v.auto = v.folgt = false; refresh(); }, all() { view().all = true; refresh(); },
  async pour(ml) { const b = bottle(view().arg); ml = +ml; if (!(ml > 0) || ml > b.ml) { toast('So viel ist nicht mehr drin.'); return; } if (runde()) { open('wer', '', { d: { typ: 'schluck', id: b.id, ml } }); return; } await eintragen({ name: b.name, n: 1, g: P.gramm(ml, b.abv), uses: [{ id: b.id, ml }] }, names(view())); },
  pourx() { const x = L.num($('#pml').value); if (!(x > 0)) { toast('Gib eine Menge in cl ein.'); return; } ACT.pour(x * 10); },
  mix() { const v = view(); if (!A.set.jigger && !A.set.becher) { open('becher'); return; } open('mixen', v.arg, { n: v.n, picks: v.picks, eis: v.eis }); },
  async dellog(id) { const e = A.log.find(x => x.id === id); if (e && await ask(e.uses?.length ? `«${e.name}» löschen? Die Menge kommt zurück in die Flasche.` : `«${e.name}» löschen?`)) { await unpour(e); toast('Eintrag gelöscht'); } },
  editbottle() { open('fbottle', view().arg); }, label() { open('fbottle', view().arg); $('#photobox').scrollIntoView({ block: 'start' }); V.load().then(() => { if (view()?.kind === 'fbottle' && !shot && picOf(draft)) { read(); reform(); } }); }, editrecipe() { open('frecipe', view().arg); }, variant() { open('frecipe', view().arg, { variant: true }); },
  again() { const { id, gone, opened, demo, price, bought, gift, from, ...b } = bottle(view().arg); const n = { ...b, id: S.uid(), ml: b.size, at: Date.now() }; save(S.put('bottles', n)); replace('bottle', n.id); toast('Volle Flasche ins Regal gestellt'); },
  async delbottle() { const b = bottle(view().arg); if (!await ask(`${b.name} löschen? Einträge im Trinkbuch bleiben. Ist die Flasche nur leer, reicht es, den Stand auf 0 zu setzen.`)) return; if (b.photo && !A.bottles.some(x => x.id !== b.id && x.photo === b.photo)) save(S.dropPhoto(b.photo)); save(S.del('bottles', b.id)); },
  async delrecipe() { const r = recipe(view().arg); if (await ask(`${r.name} löschen?`)) { const f = S.get('meta', 'foto-' + r.id); if (f) { save(S.dropPhoto(f.photo)); save(S.del('meta', f.id)); } save(S.del('recipes', r.id)); } },
  async deling() { const id = view().arg; if (A.bottles.some(b => b.ing === id) || A.recipes.some(r => r.slots.some(s => s.ing === id))) { toast('Wird noch von einer Flasche oder einem Rezept verwendet.'); return; } if (await ask('Zutat löschen?')) save(S.del('ingredients', id)); },
  tpl(k) { const t = found[+k]; if (t) applyTpl(t); },
  more8() { view().more = true; tpls(); },
  async galaxus() { read(); const q = draft.tq.trim(); if (!q) return; const me = gx = { q, busy: true }; tpls(); try { me.rows = await V.galaxus(q, i => A.index.get(i)?.g); } catch (e) { console.warn(e); me.err = V.why(e); } me.busy = false; if (gx === me) tpls(); },
  addslot() { read(); draft.slots.push({ ing: 'lemon', n: 2, u: 'cl' }); reform(); }, rmslot(i) { read(); draft.slots.splice(+i, 1); reform(); }, nophoto() { read(); draft.photo = ''; delete draft.lab; shot = null; reform(); }, scan(art) { scan(art); },
  demo() { for (const [n, ml] of D.DEMO) save(S.put('bottles', { ...D.TEMPLATES.find(t => t.name === n), id: 'demo-' + norm(n).replace(/[^a-z0-9]+/g, '-'), ml, demo: true, at: Date.now() })); for (const id of D.DEMO_PANTRY) if (!A.pantryDocs.has(id)) save(S.put('pantry', { id, have: true, demo: true })); if ($('#sheet').open) close(); toast('Beispiele geladen. Entfernen kannst du sie unter «Mehr».'); },
  async undemo() { if (!await ask('Alle Beispielflaschen und zugehörigen Einträge entfernen?', 'Entfernen')) return; for (const c of ['bottles', 'log', 'pantry']) for (const x of S.list(c)) if (x.demo) save(S.del(c, x.id)); if ($('#sheet').open) close(); toast('Beispiele entfernt'); },
  async export() {
    const o = { app: 'shakerei', version: 2, date: new Date().toISOString() }; for (const c of S.COLLS) o[c] = S.list(c).map(x => ({ ...x })); for (const b of [...o.bottles, ...o.log, ...o.meta]) if (b.photo) b.photo = await S.inlinePhoto(b.photo);
    const ok = await offer(fileName('sicherung', 'json'), JSON.stringify(o)); if (ok) setMeta('settings', { backup: Date.now() }); return ok;
  },
  async csv() { await offer(fileName('flaschen', 'csv'), X.toCsv(X.tables({ bottles: A.bottles, recipes: [], log: [] }, A.index).Flaschen), 'text/csv;charset=utf-8'); },
  async xlsx() { try { await offer(fileName('listen', 'xlsx'), await X.toXlsx(X.tables({ bottles: A.bottles, recipes: S.list('recipes'), log: A.log }, A.index))); } catch (e) { console.warn(e); toast('Excel konnte nicht erstellt werden. CSV geht auch ohne.'); } },
  async vorlage() { await offer('vorlage-flaschen.csv', X.toCsv([X.B_HEAD, ['Beispiel Gin', 'Gin', 70, 70, 40, 39.9, '', 'Zeile löschen', '']]), 'text/csv;charset=utf-8'); },
  listin() { const f = listFile; if (!f) return; listFile = null; const at = Date.now(); let n = 0; const jobs = [...(f.b?.items || []).map(b => () => S.put('bottles', { shape: baseShape(b.ing), glass: '#e4efee', label: '#f1ead6', cap: '#1b1d22', ...b, id: S.uid(), at: at + n++, gone: false })), ...(f.r?.items || []).map(r => () => S.put('recipes', { ...r, id: S.uid(), at }))]; close(); batch(jobs, 'Liste übernommen'); },
  listsrc() { const f = listFile; if (!f) return; listFile = null; const name = f.name.replace(/\.[^.]+$/, '').slice(0, 60) || 'Eigene Liste', rows = f.b.items.slice(0, 3000).map(({ ml, note, bought, ...r }) => r), jobs = []; for (const s of S.list('sources')) if (s.name === name) jobs.push(() => S.del('sources', s.id)); for (let i = 0; i < rows.length; i += 200) jobs.push(() => S.put('sources', { id: S.uid(), name, at: Date.now(), rows: rows.slice(i, i + 200) })); close(); batch(jobs, 'Liste liegt im Verzeichnis'); },
  async delsrc(n) { if (await ask(`Liste «${n}» löschen? Flaschen im Regal bleiben.`)) for (const s of S.list('sources')) if (s.name === n) save(S.del('sources', s.id)); },
  seticon(x) { const [k, v] = x.split(':'); setMeta('settings', { icon: { ...I.DEFAULT, ...(A.set.icon || {}), [k]: v } }); }, reseticon() { setMeta('settings', { icon: null, name: '' }); },
  async saveicon() { try { await offer('app-icon.png', await I.png(appIcon(), 1024)); } catch (e) { console.warn(e); toast('Das Bild konnte nicht erstellt werden.'); } },
  reload() { location.reload(); },
};
const fileName = (what, ext) => { const d = new Date(), p = x => String(x).padStart(2, '0'); return `${norm(A.name).replace(/[^a-z0-9]+/g, '-') || 'regal'}-${what}-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.${ext}`; };
async function offer(name, data, type) { try { await S.saveFile(name, data, type); return true; } catch (e) { console.warn(e); if (e?.code !== 'declined') toast('Die Datei konnte nicht gespeichert werden.'); return false; } }
async function batch(jobs, msg) { try { for (let i = 0; i < jobs.length; i += 8) await Promise.all(jobs.slice(i, i + 8).map(j => j())); toast(msg); } catch { /* Meldung kommt aus dem Speicher */ } }
async function takeList(file) {
  try {
    const t = await X.readTables(file), join = (a, b) => a && b ? { items: [...a.items, ...b.items], skipped: [...a.skipped, ...b.skipped], unsure: [...(a.unsure || []), ...(b.unsure || [])] } : a || b; let b = null, r = null;
    for (const rows of t) { b = join(b, X.readBottles(rows, A.ings)); r = join(r, X.readRecipes(rows, A.ings)); }
    if (!b?.items.length && !r?.items.length) { toast('Keine passende Kopfzeile gefunden. Nötig sind «Name» und eine weitere Spalte wie Zutat, Grösse oder Preis.'); return; } listFile = { name: file.name, b, r }; open('liste');
  } catch (e) { console.warn(e); toast('Die Datei konnte nicht gelesen werden.'); }
}

// ---------- Abzeichen ----------
let bT, pops = [];
function badges() { clearTimeout(bT); bT = setTimeout(() => {
  if (!ready) return; const first = !A.meta.badges, got = { ...(A.meta.badges?.got || {}) }, real = l => l.filter(x => !x.demo), live = real(A.live), log = real(A.log);
  const x = { bottles: real(A.bottles), live, log, own: S.list('recipes'), value: live.reduce((s, b) => s + worth(b), 0), possible: live.length ? A.recipes.filter(r => A.cap.get(r.id).n > 0).length : 0, groups: new Set(live.map(b => A.index.get(b.ing)?.g)), people: new Set(log.flatMap(e => e.people.map(p => norm(p.name)))).size, fotos: new Set([...log.filter(e => e.photo && e.recipe).map(e => e.recipe), ...Object.values(A.meta).filter(m => m.photo && m.id.startsWith('foto-')).map(m => m.id.slice(5))]).size, done: { backup: !!A.set.backup } };
  const rg = ruegen(got), fresh = BADGES.filter(b => !got[b.id] && b.ok(x)); if (rg) { pops.unshift(...rg.neu.map(([r, wer, erst]) => ({ ...r, wer, erst }))); if (!fresh.length) { setMeta('badges', { got }); popBadge(); } } if (!fresh.length) return; for (const b of fresh) got[b.id] = Date.now(); setMeta('badges', { got });
  if (first && fresh.length > 1) toast(`Du hast schon ${fresh.length} Abzeichen. Sie stehen unter «Mehr».`); else { pops.push(...fresh); popBadge(); }
}, 700); }
/** Rügen der Runde. Führt die Liste nach und trägt neue Abzeichen in got ein; null, wenn sich nichts ändert */
function ruegen(got) {
  const a = abend(), alt = A.meta.ruegen?.list || [], jetzt = Date.now(), hoch = new Map(), leute = a.who.map(n => {
    const c = a.log.some(e => P.anteil(e, n) > 0) && bilanz(n, a).c, p = c ? c.punkte.filter(p => p[0] >= a.von) : [], ab = p.filter(p => p[0] > jetzt); hoch.set(n, Math.max(0, ...p.map(p => p[2])));
    return [n, Math.max(0, ...ab.map(p => p[2])), g => Math.max(jetzt, ...ab.filter(p => p[2] >= g).map(p => p[0]))];
  }), { list, neu } = ruegenAbgleich(leute, alt.filter(x => a.who.includes(x.name) || istGast(x.name)), jetzt);
  if (JSON.stringify(list) === JSON.stringify(alt)) return null;
  for (const r of RUEGEN) { if (list.some(x => x.id === r.id)) { if (!got[r.id]) { got[r.id] = jetzt; for (const n of neu) if (n[0].id === r.id) n[2] = true; } } else if (got[r.id] > jetzt - 6e5 && ![...hoch.values()].some(w => w >= r.ab)) delete got[r.id]; } // gleich wieder zurückgenommen
  setMeta('ruegen', { list }); return { neu };
}
function popBadge() {
  if (!pops.length || $('#pop').open) return; if ([...document.querySelectorAll('dialog[open]')].some(d => !(pops[0].ab && d.id === 'sheet')) || $('#tour')) { setTimeout(popBadge, 1200); return; } const b = pops.shift(), d = $('#pop');
  if (b.ab) { d.innerHTML = `<div class="popin ruege"><small>Rüge für</small><b class="wer" data-nt>${b.wer.map(n => esc(istGast(n) ? tr(n) : n)).join(', ')}</b>${badgeSvg(b)}<h2>${b.t}</h2><p>${b.x}</p><ul>${b.l.map(x => `<li>${x}</li>`).join('')}</ul><p class="mut">Grobe Schätzung: rund ${b.ab} ‰ oder mehr.</p>${b.erst ? '<p class="mut">Neu bei deinen Abzeichen</p>' : ''}<button class="btn wide" data-act="popok">Verstanden</button></div>`; d.onclose = () => setTimeout(popBadge, 250); d.showModal(); return; }
  d.innerHTML = `<div class="popin"><small>Abzeichen freigeschaltet</small>${badgeSvg(b)}<h2>${esc(b.t)}</h2><p>${esc(b.x)}</p>${regalZu(b.id) ? `<button class="chip" data-act="newsgo" data-id="regale">Neues Regaldesign: ${regalZu(b.id)[1]}</button>` : ''}<button class="btn wide" data-act="popok">Weiter</button></div>`; d.onclose = () => setTimeout(popBadge, 250); d.showModal();
}
ACT.popok = () => $('#pop').close();

// ---------- Neuigkeiten, Überblick und Tutorials ----------
const gesehen = () => { if (A.set.seen !== T.VERSION) setMeta('settings', { seen: T.VERSION }); };
let nI = 0;
function news(auto) { const l = T.NEWS.filter(n => (lang === 'de' || tr(n.t) !== n.t) && (!auto || !A.set.seen || n.v.localeCompare(A.set.seen, 'de', { numeric: true }) > 0)).slice(0, 10), d = $('#pop'); if (!l.length) return; nI = 0; const draw = () => { const n = l[nI], last = nI === l.length - 1;
  d.innerHTML = `<div class="popin"><small>Neuigkeiten, Version ${T.VERSION}</small><span class="nic">${icon(n.ic)}</span><h2>${n.t}</h2><p>${n.x}</p>${n.go ? `<button class="chip" data-act="newsgo" data-id="${n.go}">${n.b}</button>` : ''}<div class="dots" aria-label="${nI + 1} von ${l.length}">${l.map((_, i) => `<i class="${i === nI ? 'on' : ''}"></i>`).join('')}</div><div class="row"><button class="btn ghost" data-act="newsend">Schliessen</button><button class="btn" data-act="${last ? 'newsend' : 'newsnext'}">${last ? 'Fertig' : 'Weiter'}</button></div></div>`; };
  ACT.newsnext = () => { nI = Math.min(l.length - 1, nI + 1); draw(); }; draw(); d.onclose = () => { if (A.set.seen !== T.VERSION) setMeta('settings', { seen: T.VERSION }); setTimeout(popBadge, 250); }; d.showModal(); }
ACT.newsend = () => $('#pop').close(); ACT.newsgo = id => { $('#pop').close(); if ($('#sheet').open) close(); if (id === 'add') { ACT.tab('regal'); ACT.add(); } else if (id === 'verzeichnis') ACT.verz(''); else if (id === 'liste') { ui.zl = true; ACT.tab('zutaten'); } else if (SHEETS[id]) open(id); else ACT.tab(id); };
function hello() { // neue Leute sehen den Überblick, bestehende die Neuigkeiten
  const minor = v => String(v || '').split('.').slice(0, 2).join('.'); // Fehlerbehebungen wie 3.2.1 melden sich nicht
  if (minor(A.set.seen) === minor(T.VERSION) || $('#sheet').open) return; A.set.seen || A.bottles.length || A.log.length ? news(true) : tour(0);
}
const tutZeile = (t, ok) => { const erst = t.braucht && !A.live.length; return `<button class="item" data-act="tutorial" data-id="${t.id}"><div><b>${t.t}</b><small>${erst ? 'Dafür erfasst du zuerst eine Flasche.' : t.x}</small></div>${ok ? `<span class="tok" role="img" aria-label="Erledigt">${icon(CHECK)}</span>` : icon(NEXT)}</button>`; };
/** Auswahl nach dem Überblick beim ersten Start */
function anfang() {
  const d = $('#pop'); d.innerHTML = `<div class="popin"><h2>Womit möchtest du beginnen?</h2><div class="list wahl">${['flasche', 'finden', 'messbecher', 'runde'].map(id => tutZeile(U.finde(id))).join('')}</div><button class="btn ghost wide" data-act="popok">Später, ich schaue mich zuerst um</button><p class="mut">Alle Tutorials findest du unter «Mehr».</p>${IMPORT}</div>`; d.onclose = () => setTimeout(popBadge, 250); d.showModal();
}
const IMPORT = '<label class="lab2">Schon eine Sicherung? <u>Einlesen</u><input type="file" id="imp" class="vh" accept="application/json,.json"></label>';
/** Startet ein Tutorial dort, wo die Funktion zu Hause ist */
function tutorial(id) {
  if ($('#pop').open) $('#pop').close(); if ($('#sheet').open) close(); if (id === 'uebersicht') { tour(0); return; } let t = U.finde(id); if (t.braucht && !A.live.length) t = U.finde('flasche');
  Object.assign(ui, { zl: false, such: false, empties: false, grp: '', q: {} }); const m = $('#main'); m.dataset.tab = ''; ACT.tab(t.s[0][0]); U.start(t.id);
}
const ORT = { fbottle: 'flasche', bottle: 'einschenken', recipe: 'mixen', frecipe: 'eigene', regale: 'regal', top3: 'regal', verzeichnis: 'verzeichnis', wissen: 'bibel', jigger: 'messbecher', rstart: 'runde', promille: 'runde', mixen: 'mixen', daten: 'sichern', cocktails: 'finden', zutaten: 'vorrat', einkauf: 'einkauf' };
const ort = () => view()?.kind || (ui.tab === 'zutaten' && ui.zl ? 'einkauf' : ui.tab);
U.init({ ort, blaetter: () => stack.map(v => v.kind), frei: () => ready && !E.open() && !$('#tour') && !$('#pop').open && !$('#ask').open, erstes: () => A.set.seen && !(ort() === 'fbottle' && view().arg) && ORT[ort()], stand: () => A.set.tuts, merken: tuts => { setMeta('settings', { tuts }); derive(); }, toast });
function tour(i) {
  if ($('#pop').open) $('#pop').close(); if ($('#sheet').open) close(); const s = T.TOUR[i]; if (!s) { endTour(); return; } const [tab, sel, t, x] = s; if (ui.tab !== tab) ACT.tab(tab); else scrollTo(0, 0);
  let el = $('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.append(el); }
  const target = sel && $(sel), last = i === T.TOUR.length - 1; if (target && !target.closest('.fab')) { const y = target.getBoundingClientRect().top; if (y > innerHeight * .5) scrollBy(0, y - 120); }
  const r = target && !target.hidden ? target.getBoundingClientRect() : null, top = r ? Math.max(6, r.top - 6) : 0, h = r ? Math.min(r.height + 12, innerHeight * .42) : 0, left = r ? Math.max(6, r.left - 6) : 0;
  el.innerHTML = `${r ? `<div class="spot" style="top:${top}px;left:${left}px;width:${Math.min(innerWidth - left - 6, r.width + 12)}px;height:${h}px"></div>` : '<div class="shade"></div>'}<div class="tip" aria-live="polite"><small>${i + 1} von ${T.TOUR.length}</small><h2>${t}</h2><p>${x}</p>${i || A.set.seen ? '' : IMPORT}<div class="row"><button class="btn ghost" data-act="tourend">Überspringen</button><span style="flex:1"></span>${i ? `<button class="btn ghost" data-act="tourto" data-id="${i - 1}">Zurück</button>` : ''}<button class="btn" data-act="tourto" data-id="${i + 1}">${last ? 'Fertig' : 'Weiter'}</button></div></div>`;
  const tip = $('.tip', el), th = tip.offsetHeight; tip.style.top = (r ? (top + h + 12 + th < innerHeight - 10 ? top + h + 12 : Math.max(10, top - th - 12)) : (innerHeight - th) / 2) + 'px'; $('.btn:last-child', tip).focus({ preventScroll: true });
}
function endTour() { const neu = !A.set.seen; $('#tour')?.remove(); gesehen(); derive(); ACT.tab('regal'); neu ? anfang() : setTimeout(popBadge, 400); }
ACT.tourend = endTour; ACT.tourto = i => tour(+i); addEventListener('keydown', e => { if (e.key === 'Escape' && $('#tour')) endTour(); });

function addShop(x) { x = x.trim(); if (!x) return; const i = A.ings.find(i => norm(i.l) === norm(x)); $('#shopx').value = ''; if (i) pantrySet(i.id, { buy: true }); else setMeta('einkauf', { items: [...extras(), { id: S.uid(), t: x }].slice(-200) }); }
function reform() { const y = $('#sheet').scrollTop; show(); $('#sheet').scrollTop = y; }
async function importFile(f) {
  let o; try { o = JSON.parse(await f.text()); } catch { /* unten gemeldet */ } if (!['shakerei', 'schnapsregal'].includes(o?.app)) { toast('Das ist keine Sicherung aus dieser App.'); return; }
  const ok = x => x && typeof x === 'object' && /^[\w-]{1,64}$/.test(x.id), rows = S.COLLS.flatMap(c => (Array.isArray(o[c]) ? o[c] : []).filter(ok).filter(x => c !== 'bottles' || (x.size > 0 && x.ml >= 0 && typeof x.name === 'string')).filter(x => !['recipes', 'people'].includes(c) || typeof x.name === 'string').filter(x => c !== 'recipes' || Array.isArray(x.slots)).filter(x => c !== 'ingredients' || typeof x.l === 'string').filter(x => c !== 'sources' || (typeof x.name === 'string' && Array.isArray(x.rows))).map(x => [c, x]));
  if (!await ask(`${rows.length} Einträge einlesen? Gleiche Einträge werden überschrieben, andere bleiben.`, 'Einlesen')) return;
  try { for (let i = 0; i < rows.length; i += 8) await Promise.all(rows.slice(i, i + 8).map(async ([c, x]) => { const pics = c === 'bottles' || c === 'log' || (c === 'meta' && x.id.startsWith('foto-')), e = pics && S.get(c, x.id); if (pics && x.photo) x = { ...x, photo: await S.takePhoto(x.photo) }; if (c === 'meta' && x.id === 'settings') x = { ...x, tuts: x.tuts || A.set.tuts || null, lang, terms: A.set.terms, setup: 1, seen: A.set.seen }; return S.put(c, e?.photo && !x.photo ? { ...x, photo: e.photo } : x); })); toast('Sicherung eingelesen'); } catch { /* gemeldet */ }
}

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && (ready || b.dataset.act === 'reload')) { if (b.classList.contains('i')) e.preventDefault(); ACT[b.dataset.act]?.(b.dataset.id, b); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset?.sitz) { e.preventDefault(); const l = [...document.querySelectorAll('[data-sitz]')], n = l[l.indexOf(e.target) + 1]; n ? n.focus() : e.target.blur(); } if (e.key === 'Enter' && e.target.id === 'rname') { e.preventDefault(); ACT.radd(); } if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'q') { ui.q[ui.tab] = t.value; render(); } else if (t.id === 'wq') { const v = view(); v.q = t.value; $('#wl').innerHTML = wissenList(v); paint($('#wl')); } else if (t.id === 'mq') { const v = view(); v.q = t.value; $('#ml').innerHTML = songListe(v); paint($('#ml')); } else if (t.id === 'dq') { const v = view(); v.q = t.value; v.n = 0; clearTimeout(jT); jT = setTimeout(() => { if (view() === v) dirShow(); }, 120); } else if (['gmenge', 'gabv'].includes(t.id)) { const f = view().f; f[t.id.slice(1)] = t.value; const ml = fMl(f); $('#gg').textContent = gText(ml, P.gramm(ml, L.num(f.abv) || 0)); } else if (t.id === 'rname') view().q = t.value; else if (t.id === 'esat') { const v = view(); v.at = t.value; v.vor = null; delete t.dataset.now; document.querySelectorAll('#sbody [data-act=ewann]').forEach(c => c.setAttribute('aria-pressed', false)); } else if (t.id === 'rvon') view().von = t.value; else if (t.id === 'rbis') view().end = t.value; else if (t.id === 'nq') { const v = view(); v.q = t.value; $('#nl').innerHTML = nachListe(v); paint($('#nl')); } else if (t.id === 'gat') { view().at = t.value; delete t.dataset.now; } else if (t.dataset.sitz) sitzLive(t); else if (t.dataset.j) { const [c, k] = t.dataset.j.split('.'), j = view().j; j[c][k] = t.value; $('#jr').innerHTML = jResult(j); clearTimeout(jT); jT = setTimeout(() => { if (view()?.j === j) jStage(j); }, 350); } else if (t.id === 'lvl') { const ml = +t.value, max = +t.max, x = L.fmtCl(ml); stage?.set(ml); mark(ml); $('#lv').textContent = $('#lo').textContent = x; $('#lp').textContent = Math.round(ml / max * 100); $('#lo').style.setProperty('--p', ml / max); t.setAttribute('aria-valuetext', x); } else if (t.id === 'who') { const v = view(); v.who = t.value; const l = names(v); $('#sbody').querySelectorAll('[data-act=vwho]').forEach(c => c.setAttribute('aria-pressed', l.some(n => norm(n) === norm(c.dataset.id)))); }
  else if (t.form?.id === 'form' && t.name) { read(); if (t.form.dataset.form === 'bottle') { if (t.name === 'tq') tpls(); else preview(); } else if (t.form.dataset.form === 'person') $('#pann').textContent = annahme(zahlen(draft)); }
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.id === 'grpsel') { ui.empties = t.value === 'leer'; ui.grp = ui.empties ? '' : t.value; render(); } else if (t.id === 'rfahrer') view().fahrer = t.value; else if (t.id === 'zfsel') { ui.zf = t.value; render(); } else if (t.id === 'bfr') ACT.bf('runde:' + t.value);
  else if (['dg', 'do', 'ds'].includes(t.id)) { view()[t.id[1]] = t.value; view().n = 0; dirShow(); } 
  else if (t.dataset.src) { const l = new Set(A.aus); t.checked ? l.delete(t.dataset.src) : l.add(t.dataset.src); setMeta('settings', { aus: [...l] }); }
  else if (t.id === 'mixfoto' && t.files[0]) { const f = t.files[0]; t.value = ''; await eigenesFoto(f, t.dataset.kind, t.dataset.arg); } else if (t.id === 'lognote') logSet({ note: t.value.trim().slice(0, 500) });
  else if (t.id === 'sort') { ui.sort = t.value; saveUi(); render(); }
  else if (t.id === 'lvl') { const b = bottle(view().arg), old = b.ml, ml = +t.value; if (ml === old) return; save(S.put('bottles', { ...b, ml, gone: false })); toast(`Stand auf ${L.fmtCl(ml)} gesetzt`, 'Rückgängig', () => { const x = S.get('bottles', b.id); if (x) save(S.put('bottles', { ...x, ml: old })); }); }
  else if (t.dataset.pick != null) { const v = view(); t.value ? v.picks[t.dataset.pick] = t.value : delete v.picks[t.dataset.pick]; refresh(); }
  else if (t.id === 'flmit') { if (t.value) ACT.fl('mit:' + t.value); } else if (t.id === 'appname') setMeta('settings', { name: t.value.trim().slice(0, 24) }); else if (t.id === 'icontxt' || t.id === 'iconoben') setMeta('settings', { icon: { ...I.DEFAULT, ...(A.set.icon || {}), [t.id === 'icontxt' ? 'txt' : 'oben']: t.value.trim() } });
  else if (t.id === 'tutauto') setMeta('settings', { tuts: { ...(A.set.tuts || {}), off: !t.checked } }); else if (t.id === 'implist' && t.files[0]) { const f = t.files[0]; t.value = ''; await takeList(f); }
  else if (t.name === 'gift' || t.name === 'shape' || t.name === 'ing' && t.form?.dataset.form === 'bottle') { read(); reform(); }
  else if (/^s\d+ing$/.test(t.name || '')) { read(); draft.slots[+t.name.match(/\d+/)[0]].bottle = ''; reform(); }
  else if (t.id === 'imp' && t.files[0]) { const f = t.files[0]; t.value = ''; $('#tour')?.remove(); if ($('#pop').open) $('#pop').close(); gesehen(); await importFile(f); }
  else if (t.id === 'pics' && t.files.length) { const f = [...t.files]; t.value = ''; busy = 'Bilder werden eingelesen …'; refresh(); try { await V.load(); const n = await B.add(f); toast(`${plural(n, 'Bild', 'Bilder')} eingelesen`); } catch (x) { console.warn(x); toast(x.message || 'Die Datei konnte nicht gelesen werden.'); } busy = ''; if (view()?.kind === 'bilder') refresh(); render(); }
});
const usePhoto = async f => { try { toast('Bild wird ausgewertet …'); await takePhoto(f); toast('Etikett liegt auf der Flasche'); } catch (x) { console.warn(x); toast('Das Bild konnte nicht gelesen werden.'); } };
document.addEventListener('toggle', e => { const f = e.target.dataset?.fach; if (!f || !view()) return; if (e.target.open) { view().auf = f; paint(e.target); } else if (view().auf === f) view().auf = ''; view().html = null; }, true);
document.addEventListener('paste', e => { // kopiertes Bild übernehmen; in Textfeldern bleibt normales Einfügen
  if (view()?.kind !== 'fbottle') return; const box = e.target.closest?.('#paste'), f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); scan('flasche', f); } else if (box) { e.preventDefault(); toast('In der Zwischenablage ist kein Bild. Sichere es in Fotos und wähle es bei «Flasche scannen».'); }
});
document.addEventListener('beforeinput', e => { if (e.target.id === 'paste' && e.inputType !== 'insertFromPaste') e.preventDefault(); });
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.id === 'shop') { addShop($('#shopx').value); return; } if (f.id !== 'form') return; read(); const m = SUBMIT[f.dataset.form](draft); if (m) $('#err').textContent = m; });

// ---------- Zugang ----------
const host = { set: () => A.set, name: () => A.name, save: ch => { setMeta('settings', ch); derive(); }, privacy: () => T.DATENSCHUTZ(S.kind === 'cloud'), backup: () => ACT.export(), hasData: () => A.bottles.length > 0 || A.log.length > 0, toast, refresh: () => { if (ui.tab === 'mehr') render(); } };
Object.assign(ACT, E.ACTIONS); E.useHost(host); const glang = ACT.glang; ACT.glang = async l => { await glang(l); render(); };
const identity = () => { if (ready && !E.open()) G.identity(A.set.icon, A.name, G.pack({ l: lang, t: A.set.terms || '', n: A.set.name || '', i: A.set.icon || null }), lang); };
const gate = from => E.run(host, ['wahl', 'icon', 'laden', 'fertig'], from).then(identity);
/** Erster Start: übergebene Angaben annehmen, sonst Schritt für Schritt fragen */
async function entry() {
  const got = G.inClaude ? null : G.unpack(location.hash), app = G.standalone(), first = !A.set.setup;
  if (got && (first || got.g)) { host.save({ ...(got.l ? { lang: got.l } : {}), ...(got.t ? { terms: got.t } : {}), ...(got.n ? { name: got.n } : {}), ...(got.i ? { icon: got.i } : {}) }); if (got.l) await setLang(got.l); }
  if (!G.inClaude && location.hash.includes('start=')) history.replaceState(null, '', location.pathname + location.search);
  if (A.set.lang && A.set.lang !== lang) await setLang(A.set.lang);
  if (!A.set.lang && (A.set.setup || A.set.terms)) host.save({ lang }); // schon eingerichtet: nicht nochmals fragen
  render(); const terms = A.set.terms === T.FASSUNG, list = [...(A.set.lang ? [] : ['sprache']), ...(terms ? [] : ['recht']), ...(!app && (first || got?.g) ? ['wahl', 'icon', 'laden', 'fertig'] : [])];
  if (list.length) await E.run(host, list, got?.g === 'laden' && terms ? 'laden' : ''); else if (first) host.save({ setup: 1 });
  identity(); setTimeout(hello, 400);
}

// ---------- Start ----------
const hot = window.claude?.hot;
hot?.snapshot?.(() => { if (view()?.form) read(); return { tab: ui.tab, stack: stack.filter(v => v.kind !== 'liste').map(({ kind, arg, n, who, at, picks, variant, q, j, f, g, s, o, auf, pic, neu, sel, per, w, r, food, d, sitze, fahrer, folgt, auto, ok, vor, id, sitz }) => ({ kind, arg, n, who, at, picks, variant, q, j, f, g, s, o, auf, pic, neu, sel, per, w, r, food, d, sitze, fahrer, folgt, auto, ok, vor, id, sitz })), draft: shot ? { ...draft, photo: '', lab: undefined } : draft }; });
let kept = null; const take = d => { kept = d || null; }; hot?.ready ? hot.ready(take) : take(hot?.data);
let queued = false; const changed = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); refresh(); if (E.open()) E.redraw(); identity(); }); };
try {
  await setLang(lang, false); await S.open(changed, () => toast('Speichern hat nicht geklappt. Bitte prüfe die Verbindung und versuche es nochmals.')); ready = true; B.load().then(() => { if (B.state()) { V.load(); if (ui.tab === 'mehr') render(); if (view()?.kind === 'bilder') refresh(); } });
  if (kept?.tab in TITLES) ui.tab = kept.tab; render();
  if (kept?.stack?.length && kept.stack.every(v => SHEETS[v.kind])) { stack = kept.stack; draft = kept.draft || null; show(); } else await entry();
} catch (e) { console.error(e); $('#main').innerHTML = `<div class="none"><p style="margin-bottom:16px">Das Regal konnte nicht geladen werden. ${esc(e.message)}</p><button class="btn" data-act="reload">Nochmals versuchen</button></div>`; }
