import * as D from './data.js';
import * as L from './logic.js';
import * as S from './store.js';
import * as V from './verzeichnis.js';
import * as X from './listen.js';
import * as B from './bilder.js';
import * as T from './texte.js';
import * as I from './symbol.js';
import { BADGES, badgeSvg } from './abzeichen.js';
import { analyse, crop } from './foto.js';
import { typicalLiquid } from './erkennen.js';
import * as W from './wissen.js';
import { drinkLook } from './drink3d.js';
import { stepsOf, descOf, tasteOf, toolsOf } from './drinks.js';
import * as G from './geraet.js';
import * as E from './einstieg.js';
import { LANGS, lang, locale, setLang, tr } from './sprache.js';
import { BIBEL, KAPITEL, PASST, VIDEOS, videoUrl, suchUrl } from './bibel.js';
import { ERTRAG, SORTE, stueck, einkauf } from './mengen.js';
import { marke } from './marken.js';
import * as F from './filter.js';
import { DRINKS } from './drinks.js';
import { Stage, thumb, zutatLook, CUTS } from './bottle3d.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const APP = 'Shakerei', TITLES = { regal: APP, cocktails: 'Cocktails', zutaten: 'Zutaten', trinkbuch: 'Barbuch', mehr: 'Mehr' };
const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const TRASH = 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', CART = 'M3 4h3l2.5 11h9L20 8H7M10 20h.01M17 20h.01', CHECK = 'M5 12l5 5 9-10', PLUS = 'M12 6v12M6 12h12', NEXT = 'M9 5l7 7-7 7', FILTER = 'M4 6h16M7 12h10M10 18h4', CROSS = 'M7 7l10 10M17 7L7 17', PLAY = 'M8 5l11 7-11 7z', HEART = 'M12 20s-7.500-4.700-7.500-10.200A4.200 4.200 0 0 1 12 7.200a4.200 4.200 0 0 1 7.500 2.600C19.500 15.300 12 20 12 20z';
const SEGS = [['spirit', 'Spirituosen', ['spirit']], ['liqueur', 'Liköre', ['liqueur']], ['bitter', 'Bitter', ['bitter', 'wine']], ['rest', 'Zutaten', ['fresh', 'sweet', 'mixer', 'other']]];

// ---------- Zustand ----------
const ui = { tab: 'regal', q: {}, grp: '', sort: 'group', empties: false, cf: 'alle', zs: 'spirit', zg: '', zf: 'alle', lf: '', fl: F.leer() }, openInfo = new Set();
try { Object.assign(ui, JSON.parse(localStorage.getItem('sr_ui') || '{}'), { q: {} }); } catch { /* ohne Merkhilfe */ }
const saveUi = () => { try { localStorage.setItem('sr_ui', JSON.stringify({ tab: ui.tab, sort: ui.sort })); } catch { /* egal */ } };
let ready = false, stack = [], stage = null, draft = null, shot = null, gx = null, listFile = null;
const A = {}; // abgeleitete Daten, nach jeder Änderung neu

function derive() {
  A.bottles = S.list('bottles'); A.live = A.bottles.filter(b => !b.gone && b.ml > 0);
  A.custom = S.list('ingredients'); A.index = L.makeIndex(A.custom); A.ings = [...A.index.values()];
  A.pantryDocs = new Map(S.list('pantry').map(p => [p.id, p])); A.pantry = new Set([...A.pantryDocs.values()].filter(p => p.have).map(p => p.id));
  A.log = S.list('log').sort((a, b) => b.at - a.at); A.meta = Object.fromEntries(S.list('meta').map(m => [m.id, m])); A.set = A.meta.settings || {}; A.favs = new Set(A.meta.favs?.ids || []);
  const old = new Map(S.list('people').map(p => [p.id, p.name])); for (const e of A.log) e.people = (e.people || []).map(p => ({ ...p, name: old.get(p.id) || p.name || 'Jemand' })); // Personen aus Version 1
  const seen = new Map(); for (const n of [...A.log.flatMap(e => e.people.map(p => p.name)), ...old.values()]) if (!seen.has(norm(n))) seen.set(norm(n), n); A.people = [...seen.values()];
  A.recipes = [...S.list('recipes').map(r => ({ ...r, own: true, slots: Array.isArray(r.slots) ? r.slots : [] })), ...D.RECIPES].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  A.cap = new Map(A.recipes.map(r => [r.id, L.capacity(r, A.bottles, A.pantry, A.index)]));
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
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');
const hit = (q, ...t) => { q = norm(q).trim(); return !q || q.split(/\s+/).every(w => norm(t.join(' ')).includes(w) || (lang !== 'de' && norm(t.map(x => String(x ?? '').split(', ').map(tr).join(' ')).join(' ')).includes(w))); };

// ---------- Kleine Helfer ----------
let toastT;
function toast(msg, act, fn) { const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s); if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { t.classList.remove('on'); fn(); }; t.append(b); } ($('#gate[open]') || ($('#sheet').open ? $('#sheet') : document.body)).append(t); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 7000 : 3200); }
const ask = (msg, ok = 'Löschen') => new Promise(res => { const d = $('#ask'); $('#askmsg').textContent = msg; $('#askyes').textContent = ok; const done = v => { d.close(); res(v); }; $('#askyes').onclick = () => done(true); $('#askno').onclick = () => done(false); d.oncancel = () => res(false); d.showModal(); });
const img = (b, extra = '') => `<img data-thumb="${esc(b.id)}" alt="" ${extra}>`;
const zimg = id => `<img data-zutat="${esc(id)}" alt="">`;
const look = id => { const i = A.index.get(id); return zutatLook(i || { id, l: id, g: 'other' }, typicalLiquid(id), D.TEMPLATES.find(t => t.ing === id)?.shape); };
const dlook = r => drinkLook(r, typicalLiquid), pic = (kind, id) => `<img data-${kind}="${esc(id)}" alt="">`;
const shapeLook = shape => { const d = draft || {}; return { glass: d.glass, liquid: d.liquid, label: d.label, cap: d.cap, name: '', abv: 0, size: 700, ml: 520, shape, ...(shape === 'foto' ? { form: d.form, cut: d.cut } : {}) }; };
function paint(root) {
  root.querySelectorAll('img[data-thumb]').forEach(i => { const b = bottle(i.dataset.thumb); if (b) thumb(i, b); });
  for (const [sel, f] of [['drink', id => ({ drink: dlook(recipe(id)) })], ['tool', tool => ({ tool })], ['glas', glass => ({ drink: { glass, empty: 1 } })]]) root.querySelectorAll(`img[data-${sel}]`).forEach(i => { i.classList.add('sq'); thumb(i, f(i.dataset[sel])); });
  root.querySelectorAll('img[data-shape]').forEach(i => thumb(i, shapeLook(i.dataset.shape)));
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
  if (!TITLES[ui.tab]) ui.tab = 'regal'; theme(); document.title = A.name; $('#title').textContent = ui.tab === 'regal' ? A.name : TITLES[ui.tab]; $('#fab').hidden = ui.tab === 'trinkbuch' || ui.tab === 'mehr' || (ui.tab === 'regal' && !A.bottles.length);
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.id === ui.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const m = $('#main'); if (m.dataset.tab !== ui.tab || !$('#body')) { m.dataset.tab = ui.tab; m.innerHTML = `${ui.tab === 'trinkbuch' || ui.tab === 'mehr' ? '' : `<div class="tools">${search({ regal: 'Flasche suchen', cocktails: 'Cocktail oder Zutat suchen', zutaten: 'Zutat suchen' }[ui.tab])}</div>`}<div id="body"></div>`; }
  const sc = [...document.querySelectorAll('#body .chips')].map(c => c.scrollLeft);
  $('#body').innerHTML = PAGES[ui.tab](); if ($('.tools')) $('.tools').hidden = ui.tab === 'regal' && !A.bottles.length;
  document.querySelectorAll('#body .chips').forEach((c, i) => { c.scrollLeft = sc[i] || 0; }); fillRow(); paint(m); empties(); badges();
}
const theme = () => { const m = A.set.theme; m === 'light' || m === 'dark' ? document.documentElement.dataset.mode = m : delete document.documentElement.dataset.mode; };
function fillRow() { document.querySelectorAll('.boards').forEach(fill1); }
function fill1(g) { g.querySelectorAll('.pad').forEach(p => p.remove()); const n = getComputedStyle(g).gridTemplateColumns.split(' ').length, k = g.children.length; for (let i = k; i % n; i++) g.insertAdjacentHTML('beforeend', '<span class="bot pad"></span>'); }
addEventListener('resize', fillRow);
function empties() { document.querySelectorAll('img[data-demo]').forEach(i => { const [n, ml] = D.DEMO[+i.dataset.demo]; thumb(i, { ...D.TEMPLATES.find(t => t.name === n), ml }); }); }

const PAGES = {
  regal() {
    if (!A.bottles.length) return `<div class="shelf"><div class="empty"><div class="trio">${[0, 1, 3].map(i => `<img data-demo="${i}" alt="">`).join('')}</div><div class="plank"></div><h2>Dein Regal ist noch leer</h2><p>Erfasse deine erste Flasche. Aus gut ${Math.floor(D.TEMPLATES.length / 10) * 10} Vorlagen sind Form, Farbe und Volumenprozent schon ausgefüllt.</p><div class="row"><button class="btn" data-act="add">Flasche erfassen</button><button class="btn ghost" data-act="demo">Mit Beispielen ausprobieren</button></div></div></div>`;
    const G = Object.fromEntries(D.GROUPS), ord = D.GROUPS.map(g => g[0]), grp = b => A.index.get(b.ing)?.g || 'other';
    let v = A.bottles.filter(b => (ui.empties ? b.gone || b.ml <= 0 : !b.gone && b.ml > 0) && (!ui.grp || grp(b) === ui.grp) && hit(ui.q.regal, b.name, ingName(b.ing), b.note));
    const name = (a, b) => a.name.localeCompare(b.name, 'de');
    v.sort({ group: (a, b) => ord.indexOf(grp(a)) - ord.indexOf(grp(b)) || ingName(a.ing).localeCompare(ingName(b.ing), 'de') || name(a, b), name, level: (a, b) => a.ml / a.size - b.ml / b.size, neu: (a, b) => (b.at || 0) - (a.at || 0), wert: (a, b) => worth(b) - worth(a) }[ui.sort] || name);
    const total = A.live.reduce((s, b) => s + b.ml, 0), mix = A.recipes.filter(r => A.cap.get(r.id).n > 0).length, used = ord.filter(g => A.bottles.some(b => grp(b) === g)), gone = A.bottles.length - A.live.length, val = A.live.reduce((s, b) => s + worth(b), 0), noPrice = A.live.filter(b => !(b.price > 0)).length, pan = A.ings.filter(i => A.pantry.has(i.id) && hit(ui.q.regal, i.l)), zut = ui.grp === 'pantry' && !ui.empties;
    const tile = (n, l, s, act, id = '') => `<button class="tile" data-act="${act}" data-id="${id}"><small>${l}</small><b>${n}</b><small>${s}</small></button>`;
    return `<div class="hd over"><span class="mut">Übersicht</span>${info('uebersicht')}</div>${note('uebersicht')}<div class="tiles">${tile(A.live.length, 'Flaschen', gone ? `${gone} leer` : `${new Set(A.live.map(b => b.ing)).size} Sorten`, 'value')}${tile(val ? fr(val) : 'CHF –', 'Restwert', noPrice ? `${noPrice} ohne Preis` : 'alle mit Preis', 'value')}${tile((total / 1000).toLocaleString('de-CH', { maximumFractionDigits: 1 }) + ' l', 'Inhalt', `von ${(A.live.reduce((s, b) => s + b.size, 0) / 1000).toLocaleString('de-CH', { maximumFractionDigits: 1 })} l`, 'value')}${tile(mix, 'Cocktails', 'jetzt möglich', 'mixable')}</div>
    <div class="chips" style="margin-bottom:12px">${chip('grp', '', 'Alle', !ui.grp && !ui.empties)}${used.map(g => chip('grp', g, G[g], ui.grp === g && !ui.empties)).join('')}${A.pantry.size ? chip('grp', 'pantry', `Zutaten (${A.pantry.size})`, zut) : ''}${gone ? chip('empties', '', `Leere (${gone})`, ui.empties) : ''}</div>
    ${zut ? (pan.length ? `<div class="shelf"><div class="boards">${pan.map(zTile).join('')}</div></div>` : '<p class="none">Keine Zutat passt zu dieser Suche.</p>') : `    <div class="row" style="margin-bottom:12px"><select id="sort" aria-label="Sortierung" style="width:auto">${options([['group', 'Nach Art'], ['name', 'Nach Name'], ['level', 'Wenig Inhalt zuerst'], ['neu', 'Neueste zuerst'], ['wert', 'Höchster Wert zuerst']], ui.sort)}</select>${info('regal')}</div>${note('regal')}
    ${v.length ? `<div class="shelf"><div class="boards">${v.map(b => `<button class="bot" data-act="bottle" data-id="${esc(b.id)}" aria-label="${esc(b.name)}, noch ${L.fmtCl(b.ml)}"><i></i>${img(b)}<span>${esc(b.name)}</span><em class="${b.ml / b.size < .2 ? 'low' : ''}">${L.fmtCl(b.ml)}</em></button>`).join('')}</div></div>` : '<p class="none">Keine Flasche passt zu dieser Auswahl.</p>'}`}`;
  },
  cocktails() {
    const f = ui.cf;
    const v = A.recipes.filter(r => { const c = A.cap.get(r.id); return (f === 'alle' || (f === 'jetzt' && c.n > 0) || (f === 'fast' && c.n === 0 && c.missing.length === 1) || (f === 'eigene' && r.own) || (f === 'ohne' && F.ohneAlkohol(r, A.index)) || (f === 'fav' && A.favs.has(r.id))) && F.trifft(r, ui.fl, A.index) && hit(ui.q.cocktails, r.name, r.note, ...r.slots.map(s => ingName(s.ing))); });
    const cnt = k => A.recipes.filter(r => { const c = A.cap.get(r.id); return k === 'jetzt' ? c.n > 0 : k === 'fast' ? c.n === 0 && c.missing.length === 1 : r.own; }).length;
    const nf = F.anzahl(ui.fl); return `<div class="chips"><button class="chip fl" data-act="filter" aria-pressed="${nf > 0}">${icon(FILTER)}Filter${nf ? ` (${nf})` : ''}</button>${chip('cf', 'alle', 'Alle', f === 'alle')}${chip('cf', 'jetzt', `Jetzt möglich (${cnt('jetzt')})`, f === 'jetzt')}${chip('cf', 'fast', `1 Zutat fehlt (${cnt('fast')})`, f === 'fast')}${chip('cf', 'ohne', `Alkoholfrei (${A.recipes.filter(r => F.ohneAlkohol(r, A.index)).length})`, f === 'ohne')}${chip('cf', 'eigene', `Eigene (${cnt('eigene')})`, f === 'eigene')}${chip('cf', 'fav', `Lieblinge (${A.recipes.filter(r => A.favs.has(r.id)).length})`, f === 'fav')}</div>${nf ? `<div class="chips act">${filterTags().map(([k, id, l]) => `<button class="chip" data-act="fl" data-id="${k}:${esc(id)}" aria-label="${esc(l)} entfernen"><span>${esc(l)}</span>${icon(CROSS)}</button>`).join('')}<button class="chip" data-act="flreset">Zurücksetzen</button></div>` : ''}
    <div class="hd over"><span class="mut">${plural(v.length, 'Cocktail', 'Cocktails')}</span>${info('cocktails')}</div>${note('cocktails')}${v.length ? `<div class="grid2">${[v.filter((_, i) => i < Math.ceil(v.length / 2)), v.filter((_, i) => i >= Math.ceil(v.length / 2))].filter(c => c.length).map(c => `<div class="list" style="margin-bottom:12px">${c.map(rItem).join('')}</div>`).join('')}</div>` : `<p class="none">${f === 'eigene' ? 'Noch kein eigenes Rezept. Öffne einen Klassiker und tippe auf «Eigene Variante», oder lege mit dem Plus ein neues an.' : f === 'fav' ? 'Noch kein Liebling. Öffne einen Cocktail und tippe auf das Herz.' : 'Kein Cocktail passt zu dieser Auswahl.'}</p>`}`;
  },
  zutaten() {
    const by = new Map(A.ings.map(i => [i.id, A.live.filter(b => b.ing === i.id)])), has = i => by.get(i.id).length || A.pantry.has(i.id);
    const buy = i => A.pantryDocs.get(i.id)?.buy, f = ui.zf, q = ui.q.zutaten, seg = SEGS.find(s => s[0] === ui.zs) || SEGS[0], wide = q; // die Suche geht über alle Fächer
    const v = A.ings.filter(i => (wide || (seg[2].includes(i.g) && (!ui.zg || seg[0] !== 'rest' || i.g === ui.zg))) && (f === 'alle' || (f === 'da' && has(i)) || (f === 'fehlt' && !has(i))) && hit(q, i.l)).sort((a, b) => a.l.localeCompare(b.l, 'de'));
    const best = unlocks().slice(0, 3), G = Object.fromEntries(D.GROUPS), list = A.ings.filter(buy).length + extras().length;
    return `<div class="seg" role="group" aria-label="Fach">${SEGS.map(([id, l, gs]) => `<button data-act="zs" data-id="${id}" aria-pressed="${!wide && seg[0] === id}">${l}<small>${A.ings.filter(i => gs.includes(i.g) && has(i)).length}</small></button>`).join('')}</div>
    <div class="chips">${chip('zf', 'alle', 'Alle', f === 'alle')}${chip('zf', 'da', 'Vorhanden', f === 'da')}${chip('zf', 'fehlt', 'Fehlt', f === 'fehlt')}${chip('tab', 'trinkbuch', `Einkaufsliste (${list})`)}</div>
    ${!wide && seg[0] === 'rest' ? `<div class="chips" style="margin-top:8px">${chip('zg', '', 'Alles', !ui.zg)}${seg[2].map(g => chip('zg', g, G[g], ui.zg === g)).join('')}</div>` : ''}
    <div class="hd over"><span class="mut">${plural(v.length, 'Zutat', 'Zutaten')}</span>${info('zutaten')}</div>${note('zutaten')}
    ${v.length ? (wide ? D.GROUPS.map(g => g[0]) : seg[2]).map(g => { const x = v.filter(i => i.g === g); return x.length ? `<h2>${G[g]}</h2><div class="shelf"><div class="boards">${x.map(zTile).join('')}</div></div>` : ''; }).join('') : '<p class="none">Keine Zutat gefunden.</p>'}
    ${best.length && !wide ? `${head('Lohnt sich als Nächstes', 'naechstes')}<div class="list">${best.map(([id, n]) => `<button class="item" data-act="ing" data-id="${esc(id)}"><span class="minis">${zimg(id)}</span><div><b>${esc(ingName(id))}</b><small>${plural(n, 'zusätzlicher Cocktail', 'zusätzliche Cocktails')}</small></div>${icon(NEXT)}</button>`).join('')}</div>` : ''}`;
  },
  trinkbuch() {
    const top0 = `<div class="duo"><button class="wide1" data-act="wissen" data-id="bibel">${pic('drink', 'negroni')}<span><b>Cocktail-Bibel</b><small>Geschichte, Familien, Formeln, Technik und Lernvideos</small></span></button><button data-act="wissen" data-id="">${pic('tool', 'shaker')}<span><b>Wissensbasis</b><small>Drinks, Zutaten, Technik, Werkzeuge</small></span></button><button data-act="sheet" data-id="jigger">${pic('tool', 'messbecher')}<span><b>Messbecher</b><small>${A.set.jigger ? cupsText() : 'Inhalt bestimmen'}</small></span></button></div>${shopping()}`; if (!A.log.length) return top0 + '<h2>Trinkbuch</h2><p class="none" style="padding-top:12px">Noch nichts eingetragen. Öffne einen Cocktail und tippe auf «Mixen und eintragen», oder schenke direkt aus einer Flasche ein. Der Füllstand wird dabei abgezogen.</p>';
    const log = A.log.filter(e => !ui.lf || e.people.some(p => p.name === ui.lf)), n = e => ui.lf ? e.people.find(p => p.name === ui.lf).n : e.n, gr = e => (e.g || 0) * (ui.lf && e.n ? n(e) / e.n : 1);
    const now = new Date(), months = [...Array(6)].map((_, i) => { const a = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1), b = new Date(now.getFullYear(), now.getMonth() - 4 + i, 1), x = log.filter(e => e.at >= a && e.at < b); return { l: a.toLocaleDateString(locale(), { month: 'long' }), n: x.reduce((s, e) => s + n(e), 0), g: x.reduce((s, e) => s + gr(e), 0) }; }), mx = Math.max(1, ...months.map(m => m.n)), cur = months[5];
    const top = {}; log.forEach(e => { top[e.name] = (top[e.name] || 0) + n(e); }); const tl = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5), days = {}; log.slice(0, 200).forEach(e => (days[new Date(e.at).toDateString()] ||= []).push(e));
    return `${top0}${head('Trinkbuch', 'trinkbuch')}${A.people.length ? `<div class="chips">${chip('lf', '', 'Alle', !ui.lf)}${A.people.map(p => chip('lf', p, p, ui.lf === p)).join('')}</div>` : ''}
    <p class="big">${L.fmtN(cur.n)} ${cur.n === 1 ? 'Drink' : 'Drinks'} im ${cur.l}</p><p class="mut">Etwa ${Math.round(cur.g)} g reiner Alkohol. Ein Standarddrink enthält rund 10 bis 12 g.</p>
    <div class="grid2"><section><h3 class="day">Letzte sechs Monate</h3><div class="bars">${months.map(m => `<div><span>${m.l}</span><s style="width:${m.n / mx * 100}%"></s><b>${L.fmtN(m.n)}</b></div>`).join('')}</div></section><section><h3 class="day">Am häufigsten</h3><div class="bars">${tl.map(([k, x]) => `<div><span>${esc(k)}</span><s style="width:${x / tl[0][1] * 100}%"></s><b>${L.fmtN(x)}</b></div>`).join('')}</div></section></div>
    ${Object.values(days).map(d => `<h3 class="day">${fmtDay(d[0].at)}</h3><div class="list">${d.map(logItem).join('')}</div>`).join('')}`;
  },
  mehr() {
    const got = A.meta.badges?.got || {}, n = BADGES.filter(b => got[b.id]).length, row = (act, id, t, s, ic) => `<button class="item" data-act="${act}" data-id="${id}">${ic ? `<span class="ic">${icon(ic)}</span>` : ''}<div><b>${t}</b>${s ? `<small>${s}</small>` : ''}</div>${icon(NEXT)}</button>`;
    return `<div class="list"><button class="item" data-act="sheet" data-id="icon"><img class="appic" src="${I.svgUrl(appIcon())}" alt=""><div><b>${esc(A.name)}</b><small>Icon und Name anpassen</small></div>${icon(NEXT)}</button>${G.standalone() ? '' : row('laden', '', 'App laden', 'Auf dem Home-Bildschirm oder Computer installieren', 'M12 4v11M7 10l5 5 5-5M5 20h14')}
      <button class="item" data-act="sheet" data-id="abzeichen"><span class="three">${(BADGES.filter(b => got[b.id]).slice(-3).map(b => badgeSvg(b)).join('')) || badgeSvg(BADGES[0], true)}</span><div><b>Abzeichen</b><small>${n} von ${BADGES.length} freigeschaltet</small></div>${icon(NEXT)}</button></div>
    <h2>Sprache</h2><div class="seg three3" role="group" aria-label="Sprache">${LANGS.map(([k, l]) => `<button data-act="glang" data-id="${k}" aria-pressed="${k === lang}" data-nt>${l}</button>`).join('')}</div>
    ${head('Darstellung', 'darstellung')}<div class="seg three3" role="group" aria-label="Darstellung">${[['', 'Automatisch'], ['light', 'Hell'], ['dark', 'Dunkel']].map(([v, l]) => `<button data-act="theme" data-id="${v}" aria-pressed="${(A.set.theme || '') === v}">${l}</button>`).join('')}</div>
    <h2>Daten</h2><div class="list">${row('sheet', 'daten', 'Listen und Sicherung', 'Excel, CSV und Sicherung speichern oder einlesen', 'M12 3v12M7 10l5 5 5-5M4 20h16')}${row('sheet', 'quellen', 'Flaschenverzeichnis', `${V.all().length || 631} Flaschen${S.list('sources').length ? `, ${plural(new Set(S.list('sources').map(s => s.name)).size, 'eigene Liste', 'eigene Listen')}` : ''}`, 'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM9 9h6M9 13h6')}${row('sheet', 'bilder', 'Private Bilddatei', B.state() ? `${plural(B.state().n, 'Originalbild', 'Originalbilder')} auf diesem Gerät` : 'Originalbilder als ZIP einlesen', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15.500 9h.01')}${A.bottles.some(b => b.demo) ? row('undemo', '', 'Beispiele entfernen', 'Beispielflaschen und ihre Einträge', TRASH) : A.bottles.length ? '' : row('demo', '', 'Beispielregal laden', 'Zum Ausprobieren', PLUS)}</div>
    <h2>Hilfe</h2><div class="list">${row('tour', '', 'Rundgang starten', 'In einer Minute durch alle Funktionen', 'M8 5l11 7-11 7z')}${row('sheet', 'anleitung', 'Anleitung', 'Schritt für Schritt nachlesen', 'M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14')}${row('news', '', 'Neuigkeiten', `Neu in Version ${T.VERSION}`, 'M12 3l2.600 5.600 6 .8-4.400 4.200 1.100 6L12 16.700 6.700 19.600l1.100-6L3.400 9.400l6-.8z')}${row('sheet', 'kontakt', 'Rechtliches und Kontakt', 'Datenschutz, Haftung, Lizenzen', 'M12 3l8 3v6c0 4.500-3.300 7.700-8 9-4.700-1.300-8-4.500-8-9V6z')}</div>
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
const appIcon = (c = A.set.icon) => I.appSvg(c || {}, A.name);
const zTile = i => {
  const bs = A.live.filter(b => b.ing === i.id), on = bs.length || A.pantry.has(i.id), cart = A.pantryDocs.get(i.id)?.buy;
  return `<div class="bot z ${on ? '' : 'off'}"><button class="hit" data-act="ing" data-id="${esc(i.id)}" aria-label="${esc(i.l)}, ${on ? 'vorhanden' : 'fehlt'}"><i></i>${bs.length ? img(bs[0]) : zimg(i.id)}<span>${esc(i.l)}</span><em>${bs.length ? L.fmtCl(bs.reduce((s, b) => s + b.ml, 0)) : cart ? 'auf der Liste' : ''}</em></button>${bs.length ? '' : `<button class="tick" data-act="have" data-id="${esc(i.id)}" aria-label="${esc(i.l)} vorhanden" aria-pressed="${!!on}">${icon(on ? CHECK : PLUS)}</button>`}</div>`;
};
const labelFits = () => A.bottles.filter(b => !b.photo && !b.gone).map(b => [b, B.matchKey({ ...b, id: '' }, B.keys(), V.all())]).filter(x => x[1]);
let busy = '';
const pricePool = () => [...D.TEMPLATES, ...V.all(), ...S.list('sources').flatMap(s => s.rows || [])];
const picOf = b => https(b.pic) || (b.url && https(V.all().find(r => r.url === b.url)?.pic)) || '';
const bRow = (b, n) => `<button class="item" data-act="bottle" data-id="${esc(b.id)}"><span class="minis">${img(b)}</span><div><b>${esc(b.name)}</b><small>${esc(ingName(b.ing))}, ${L.fmtCl(b.ml)}</small></div><span class="n sm">${n}</span></button>`;
const rItem = r => {
  const c = A.cap.get(r.id);
  return `<button class="item" data-act="recipe" data-id="${esc(r.id)}"><span class="minis">${pic('drink', r.id)}</span><div><b>${esc(r.name)}${A.favs.has(r.id) ? `<span class="fav" aria-label="Liebling">${icon(HEART)}</span>` : ''}</b><small>${esc(r.slots.map(s => ingName(s.ing)).join(', '))}</small></div>${c.n > 0 ? `<span class="n">${capText(c)}<small><br>${c.n === 1 ? 'Drink' : 'Drinks'}</small></span>` : `<span class="no">${c.missing.length === 1 ? 'Fehlt: ' + esc(ingName(r.slots[c.missing[0]].ing)) : `${c.missing.length} fehlen`}</span>`}</button>`;
};
const logItem = e => `<div class="item"><div><b>${e.n !== 1 ? L.fmtN(e.n) + '× ' : ''}${esc(e.name)}</b><small>${fmtTime(e.at)}${e.people?.length ? ', ' + e.people.map(p => esc(p.name) + (p.n !== 1 ? ` (${L.fmtN(p.n)})` : '')).join(', ') : ''}${e.g ? `, ${Math.round(e.g)} g Alkohol` : ''}</small></div><button class="x" data-act="dellog" data-id="${esc(e.id)}" aria-label="Eintrag löschen">${icon(TRASH)}</button></div>`;

// ---------- Einschenken und Trinkbuch ----------
async function pour({ name, recipe: rid, n, uses, people, at }) { // uses: [{id, ml}]
  const sum = new Map(); for (const u of uses) sum.set(u.id, (sum.get(u.id) || 0) + u.ml);
  const list = [...sum].map(([id, ml]) => ({ id, ml: Math.min(ml, bottle(id).ml), abv: bottle(id).abv })), who = people.map(name => ({ name, n: Math.round(n / people.length * 100) / 100 }));
  const entry = { id: S.uid(), at: at || Date.now(), name, n, uses: list, people: who, g: L.round1(L.grams(list)), ...(rid ? { recipe: rid } : {}), ...(list.some(u => bottle(u.id).demo) ? { demo: true } : {}) };
  const jobs = [S.put('log', entry), ...list.map(u => { const b = bottle(u.id); return S.put('bottles', { ...b, ml: Math.max(0, L.round1(b.ml - u.ml)), opened: b.opened || Date.now() }); })];
  toast(`${name} eingetragen`, 'Rückgängig', () => unpour(entry)); await save(Promise.all(jobs));
}
async function unpour(e) { const jobs = [S.del('log', e.id)]; for (const u of e.uses || []) { const b = S.get('bottles', u.id); if (b) jobs.push(S.put('bottles', { ...b, gone: false, ml: Math.min(b.size, L.round1(b.ml + u.ml)) })); } await save(Promise.all(jobs)); }

// ---------- Blätter ----------
const view = () => stack.at(-1);
function open(kind, arg, extra = {}) { stack.push({ kind, arg, ...extra }); draft = shot = gx = null; show(); }
function replace(kind, arg) { stack.pop(); open(kind, arg); }
function close() { stack = []; draft = shot = gx = null; $('#sheet').close(); }
function back() { stack.pop(); draft = null; stack.length ? show() : $('#sheet').close(); }
function show() {
  derive(); stage?.dispose(); stage = null; const v = view(), d = $('#sheet'), r = SHEETS[v.kind](v); if (!r) { back(); return; }
  $('#stitle').textContent = r.title; d.dataset.kind = v.kind; $('#sbody').innerHTML = v.html = r.html; $('#back').style.visibility = stack.length > 1 ? '' : 'hidden'; if (!d.open) d.showModal(); d.scrollTop = 0; r.after?.(); paint(d); v.form = r.form;
}
function refresh() { // nach Datenänderung: Formulare in Ruhe lassen, 3D-Ansicht weiterlaufen lassen
  const v = view(); if (!v || v.form) return; const d = $('#sheet'), y = d.scrollTop, r = SHEETS[v.kind](v); if (!r) { back(); return; }
  if (stage && $('#bt')) { if (v.html !== r.html) { v.html = r.html; const t = document.createElement('div'); t.innerHTML = r.html; $('#bt').replaceWith($('#bt', t)); } if (v.kind === 'bottle') { const b = bottle(v.arg); stage.set(b.ml); mark(b.ml); } } else if (v.html !== r.html) { $('#sbody').innerHTML = v.html = r.html; r.after?.(); } // unverändert stehen lassen, sonst geht eine offene Dateiauswahl verloren
  paint(d); d.scrollTop = y;
}
$('#sheet').addEventListener('close', () => { if ($('#sheet').open) return; /* gleich wieder geöffnet */ stage?.dispose(); stage = null; stack = []; draft = shot = gx = null; document.body.append($('#toast')); });
$('#sheet').addEventListener('cancel', e => { if (e.target.id !== 'sheet') return; e.preventDefault(); back(); });
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' && !view()?.form) close(); });
const mark = ml => { const m = $('#mark'), b = bottle(view().arg); if (!m || !stage) return; m.style.top = stage.y(Math.min(1, ml / b.size)) + 'px'; $('span', m).textContent = L.fmtCl(ml); };
const names = v => [...new Set(String(v.who || '').split(',').map(x => x.trim().slice(0, 40)).filter(Boolean))].slice(0, 20);
const whoField = v => `<div class="who"><label class="lab" for="who"><span>Wer trinkt mit? Freiwillig ${info('wer')}</span></label>${note('wer')}<input id="who" value="${esc(v.who || '')}" placeholder="z. B. Anna, Beat" autocomplete="off" autocapitalize="words">${A.people.length ? `<div class="chips" style="margin:8px 0 0;padding:0">${A.people.slice(0, 12).map(p => chip('vwho', p, p, names(v).some(n => norm(n) === norm(p)))).join('')}</div>` : ''}</div>`;

const eachText = (who, n) => who.length && who.length !== n ? `Je ${L.fmtN(n / who.length)} Drinks` : '';
const SHEETS = {
  bottle(v) {
    const b = bottle(v.arg); if (!b) return null; const pct = Math.round(b.ml / b.size * 100);
    const uses = A.recipes.map(r => { const i = r.slots.findIndex(s => L.satisfies(A.index, b.ing, s.ing) && (!s.bottle || s.bottle === b.id) && L.slotMl(s) > 0); if (i < 0) return null; return { r, only: L.perBottle(r.slots[i], b), c: L.capacity(r, A.bottles, A.pantry, A.index, { [i]: b.id }) }; }).filter(Boolean).sort((x, y) => (y.c.n > 0) - (x.c.n > 0) || y.r.own - x.r.own || x.c.missing.length - y.c.missing.length || y.c.n - x.c.n);
    return { title: b.name, html: `<div class="stage" id="stage"><div class="scale" id="scale"></div></div><div id="bt">
      <p class="big">Noch <span id="lv">${L.fmtCl(b.ml)}</span></p><p class="mut"><span id="lp">${pct}</span> % von ${L.fmtCl(b.size)}, ${esc(ingName(b.ing))}${b.abv ? `, ${b.abv.toLocaleString('de-CH')} % Vol.` : ''}${b.demo ? ', Beispiel' : ''}</p>
      <div class="sect lvl"><div class="row"><h3 class="hd" style="flex:1">Stand von Hand setzen${info('stand')}</h3></div>${note('stand')}<div class="rng"><output id="lo" for="lvl" style="--p:${b.ml / b.size}">${L.fmtCl(b.ml)}</output><input type="range" id="lvl" aria-label="Stand" aria-valuetext="${L.fmtCl(b.ml)}" min="0" max="${b.size}" step="5" value="${b.ml}"></div><div class="ends"><span>leer</span><span>${L.fmtCl(b.size)}</span></div></div>
      <div class="sect">${head('Einschenken', 'einschenken', 'h3')}<div class="row" style="margin:12px 0">${[2, 4, 6].map(c => `<button class="btn" data-act="pour" data-id="${c * 10}" ${b.ml < c * 10 ? 'disabled' : ''}>${c} cl</button>`).join('')}<input id="pml" inputmode="decimal" placeholder="cl" aria-label="Andere Menge in cl" style="width:76px"><button class="btn ghost" data-act="pourx">Einschenken</button></div>${whoField(v)}</div>
      ${flText(b)}
      ${head('Reicht noch für', 'reicht')}${uses.length ? `<div class="list">${uses.slice(0, v.all ? 99 : 8).map(({ r, only, c }) => `<button class="item" data-act="recipe" data-id="${esc(r.id)}"><div><b>${esc(r.name)}</b><small>${c.n > 0 ? (c.n < only && c.limit != null ? `Begrenzt durch ${esc(ingName(r.slots[c.limit].ing))}` : 'Alles da') : only < 1 ? 'Zu wenig in dieser Flasche' : 'Fehlt: ' + esc(c.missing.map(i => ingName(r.slots[i].ing)).join(', '))}</small></div>${c.n > 0 ? `<span class="n">${capText(c)}<small><br>${c.n === 1 ? 'Drink' : 'Drinks'}</small></span>` : ''}</button>`).join('')}${uses.length > 8 && !v.all ? `<button class="item" data-act="all"><div><b>Alle ${uses.length} anzeigen</b></div></button>` : ''}</div>` : '<p class="mut">Noch kein Rezept mit dieser Zutat.</p>'}
      ${b.note || b.price || b.bought || b.opened || https(b.url) || b.land ? `<h2>Angaben</h2><p>${[b.price ? `${chf(b.price)} gekauft, Rest ${chf(worth(b))}, pro 4 cl ${chf(b.price / b.size * 40)}` : '', esc([b.prod, b.land].filter(Boolean).join(', ')), b.bought ? 'Gekauft am ' + new Date(b.bought + 'T12:00').toLocaleDateString(locale()) : '', b.opened ? 'Offen seit ' + new Date(b.opened).toLocaleDateString(locale()) : '', https(b.url) ? `<a href="${esc(https(b.url))}" target="_blank" rel="noopener noreferrer">Beim Händler ansehen</a>` : '', esc(b.note)].filter(Boolean).join('<br>')}</p>` : ''}
      <div class="row" style="margin-top:20px"><button class="btn ghost" data-act="editbottle">Bearbeiten</button>${b.photo ? '' : '<button class="btn ghost" data-act="label">Originaletikett</button>'}<button class="btn ghost" data-act="again">Neue Flasche davon</button><button class="btn bad" data-act="delbottle">Löschen</button></div></div>`,
    after() {
      stage = new Stage($('#stage'), b, y => { const st = b.size > 400 ? 100 : b.size > 160 ? 50 : 20; let h = ''; for (let m = st; m <= b.size; m += st) { const big = m % (st * 2) === 0; h += `<u class="${big ? 'maj' : ''}" style="top:${y(m / b.size).toFixed(1)}px">${big ? `<span>${m / 10}</span>` : ''}</u>`; } $('#scale').innerHTML = h + '<strong id="mark"><span></span></strong>'; mark(bottle(b.id)?.ml ?? b.ml); });
    } };
  },
  recipe(v) {
    const r = recipe(v.arg); if (!r) return null; v.picks ||= {}; const n = v.n ||= 1, who = names(v);
    for (const [i, id] of Object.entries(v.picks)) if (!bottle(id)) delete v.picks[i];
    const c = L.capacity(r, A.bottles, A.pantry, A.index, v.picks), p = L.plan(r, A.bottles, A.pantry, A.index, n, v.picks), base = r.base && recipe(r.base), vars = A.recipes.filter(x => x.base === r.id);
    const need = needs(r), taste = tasteOf(r), steps = stepsOf(r), g = L.grams(p.uses.map(u => ({ ml: u.ml, abv: bottle(u.id).abv }))) / n, cnt = A.log.filter(e => e.recipe === r.id).reduce((s, e) => s + e.n, 0);
    const row = (s, i) => {
      const bs = L.bottlesFor(s, A.bottles, A.index), u = p.uses.find(u => u.slot === i), ch = v.picks[i] || s.bottle || '', miss = p.missing.includes(i), own = bs.length > 0, b0 = u ? bottle(u.id) : bs.find(b => b.id === ch) || (own ? bs[0] : null), pan = A.pantry.has(s.ing);
      const per = b => L.slotMl(s) ? `reicht für ${L.perBottle(s, b)}` : 'vorhanden', diff = base ? diffText(base, s) : '';
      return `<div class="slot">${b0 ? img(b0) : `<span class="zs ${pan ? '' : 'off'}">${zimg(s.ing)}</span>`}<div><b>${esc(ingName(s.ing))}</b>${s.opt ? ' <small>nach Wunsch</small>' : ''}${stueck(s, n) ? `<br><small>etwa ${stueck(s, n)}</small>` : ''}${cupHint(s, n)}${diff ? `<br><small>${esc(diff)}</small>` : ''}</div><span class="q">${amount({ ...s, n: s.n * n })}</span>
      ${own ? `<div class="s ${miss ? 'miss' : ''}">${bs.length > 1 ? `<select data-pick="${i}" aria-label="Flasche für ${esc(ingName(s.ing))}">${options([['', `Automatisch: ${b0.name}`], ...bs.map(b => [b.id, `${b.name}, ${per(b)}`])], ch)}</select>` : `${esc(b0.name)}, noch ${L.fmtCl(b0.ml)}, ${per(b0)}`}${miss ? ` Zu wenig für ${plural(n, 'Drink', 'Drinks')}.` : ''}</div>` : pan ? '<div class="s">Vorhanden</div>' : `<div class="s ${s.opt ? '' : 'miss'}">${s.bottle && !bottle(s.bottle) ? 'Die gewählte Flasche ist nicht mehr da. ' : ''}Fehlt <button class="chip" data-act="have" data-id="${esc(s.ing)}">Habe ich</button> <button class="chip" data-act="buy" data-id="${esc(s.ing)}" aria-pressed="${!!A.pantryDocs.get(s.ing)?.buy}">Einkaufsliste</button></div>`}</div>`; };
    return { title: r.name, html: `<div class="stage small" id="stage"></div><div id="bt"><button class="heart" data-act="fav" data-id="${esc(r.id)}" aria-pressed="${A.favs.has(r.id)}" aria-label="Liebling">${icon(HEART)}</button><p class="big">${c.n > 0 ? (c.n === Infinity ? 'Alles vorhanden' : `Reicht noch für ${c.n >= 99 ? '99 und mehr' : c.n} ${c.n === 1 ? 'Drink' : 'Drinks'}`) : 'Noch nicht möglich'}</p>
      <p class="mut">${c.n > 0 && c.limit != null ? `Zuerst ausgehen wird: ${esc(ingName(r.slots[c.limit].ing))}. ` : ''}${esc([r.glass, r.method].filter(Boolean).join(', '))}${g && p.ok ? `, etwa ${Math.round(g)} g Alkohol pro Drink` : ''}</p>
      ${r.own ? `<p class="mut">${r.sig ? 'Signature-Cocktail' : 'Eigenes Rezept'}${base ? `, Variante von <button class="chip" data-act="recipe" data-id="${esc(base.id)}">${esc(base.name)}</button>` : ''}</p>` : ''}
      ${taste.length ? `<div class="tags">${taste.map(x => `<span>${esc(x)}</span>`).join('')}</div>` : ''}${descOf(r) ? `<p class="lead" style="margin-top:10px">${esc(descOf(r))}</p>` : ''}${F.passtZu(r).length ? `<h3 class="day">Passt zu</h3><div class="chips">${F.passtZu(r).map(x => `<button class="chip" data-act="flgo" data-id="${x}">${PASST.find(p => p[0] === x)[1]}</button>`).join('')}</div>` : ''}
      <div class="sect"><div class="row"><h3 class="hd" style="flex:1">Zutaten${info('mixen')}</h3><span class="step"><button data-act="less" aria-label="Weniger Drinks">−</button><b>${n}</b><button data-act="more" aria-label="Mehr Drinks">+</button></span></div>${note('mixen')}${r.slots.map(row).join('')}${need.length > 1 ? '<button class="btn ghost wide" style="margin-top:12px" data-act="needall">Alles Fehlende auf die Einkaufsliste</button>' : ''}</div>
      ${steps.length || r.garnish ? `<h2>Zubereitung</h2>${steps.length ? `<ol class="steps">${steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>` : ''}${r.garnish ? `<p style="margin-top:12px"><b>Garnitur:</b> ${esc(r.garnish)}</p>` : ''}<h3 class="day">Das brauchst du</h3><div class="tools2">${GLASS(r.glass) ? `<button data-act="glas" data-id="${esc(r.glass)}">${pic('glas', r.glass)}<span>${esc(r.glass)}</span></button>` : ''}${toolsOf(r).map(t => W.GERAET.find(g => g[0] === t)).filter(Boolean).map(([id, l]) => `<button data-act="tool" data-id="${id}">${pic('tool', id)}<span>${l.replace(/ ?\(.*/, '')}</span></button>`).join('')}</div>` : ''}
      ${sorten(r)}
      <div class="sect"><h3 style="margin-bottom:8px">Eintragen</h3>${whoField(v)}<p class="mut" id="each">${eachText(who, n)}</p><label class="lab" style="margin-top:12px">Zeitpunkt, leer heisst jetzt<input type="datetime-local" id="mixat" max="${localIso(Date.now() + 864e5)}" value="${esc(v.at || '')}"></label><button class="btn wide" style="margin-top:12px" data-act="mix" ${p.ok ? '' : 'disabled'}>${n === 1 ? 'Mixen und eintragen' : `${n} Drinks mixen und eintragen`}</button></div>
      ${hintergrund(r)}
      ${r.note ? `<h2>Notiz</h2><p>${esc(r.note)}</p>` : ''}
      ${vars.length ? `<h2>Eigene Varianten</h2><div class="list">${vars.map(rItem).join('')}</div>` : ''}${cnt ? `<p class="mut" style="margin-top:16px">Bisher ${L.fmtN(cnt)}-mal gemixt.</p>` : ''}
      <div class="row" style="margin-top:20px"><button class="btn ghost" data-act="variant">Eigene Variante</button>${r.own ? '<button class="btn ghost" data-act="editrecipe">Bearbeiten</button><button class="btn bad" data-act="delrecipe">Löschen</button>' : ''}</div></div>`, after() { stage = new Stage($('#stage'), { drink: dlook(r), name: r.name }); } };
  },
  ing(v) {
    const i = A.index.get(v.arg); if (!i) return null; const rs = A.recipes.filter(r => r.slots.some(s => L.satisfies(A.index, i.id, s.ing) || s.ing === i.id)), bs = A.live.filter(b => L.satisfies(A.index, b.ing, i.id));
    const mine = A.live.some(b => b.ing === i.id), on = mine || A.pantry.has(i.id), cart = !!A.pantryDocs.get(i.id)?.buy;
    return { title: i.l, html: `<div class="stage small" id="stage"></div><div id="bt"><p class="big">${mine ? 'Im Regal' : on ? 'Vorhanden' : 'Fehlt'}</p>${mine ? '' : `<div class="row" style="margin:10px 0"><button class="btn ${on ? 'ghost' : ''}" data-act="have" data-id="${esc(i.id)}">${on ? 'Ist aufgebraucht' : 'Habe ich'}</button><button class="btn ghost" data-act="buy" data-id="${esc(i.id)}">${cart ? 'Von der Einkaufsliste nehmen' : 'Auf die Einkaufsliste'}</button></div>`}${W.WAS[i.id] ? `<p class="lead" style="margin-top:12px">${W.WAS[i.id][0]}</p><h2>Geschmack</h2><p>${W.WAS[i.id][1]}</p><h2>Gut zu wissen</h2><p>${W.WAS[i.id][2]}</p>` : ''}${ERTRAG[i.id] ? `<h2>Wie viel ist das?</h2><p>${ERTRAG[i.id][3]}</p>` : ''}${SORTE[i.id] ? `<h2>Welche Sorte passt?</h2><p><b>${SORTE[i.id][0]}</b></p><ul>${SORTE[i.id][1].map(x => `<li>${x}</li>`).join('')}</ul>` : ''}${i.p ? `<p class="mut" style="margin-top:8px">Zählt auch als ${esc(ingName(i.p))}.</p>` : ''}${bs.length ? `<h2>Im Regal</h2><div class="list">${bs.map(b => `<button class="item" data-act="bottle" data-id="${esc(b.id)}"><span class="minis">${img(b)}</span><div><b>${esc(b.name)}</b></div><span class="n">${L.fmtCl(b.ml)}</span></button>`).join('')}</div>` : ''}${rs.length ? `<h2>${plural(rs.length, 'Cocktail', 'Cocktails')} damit</h2>` : '<p class="mut" style="margin-top:14px">Noch kein Rezept mit dieser Zutat.</p>'}${rs.length ? `<div class="list">${rs.map(rItem).join('')}</div>` : ''}${i.own ? '<div class="row" style="margin-top:20px"><button class="btn bad" data-act="deling">Zutat löschen</button></div>' : ''}</div>`, after() { stage?.dispose(); stage = new Stage($('#stage'), look(i.id)); } };
  },
  value() {
    const G = Object.fromEntries(D.GROUPS), sum = l => l.reduce((s, b) => s + worth(b), 0), val = sum(A.live), paid = A.live.reduce((s, b) => s + (b.price || 0), 0), no = A.live.filter(b => !(b.price > 0));
    const rows = D.GROUPS.map(([g]) => { const l = A.live.filter(b => (A.index.get(b.ing)?.g || 'other') === g); return { l: G[g], n: l.length, v: sum(l) }; }).filter(r => r.n).sort((a, b) => b.v - a.v || b.n - a.n), mx = Math.max(1, ...rows.map(r => r.v)), top = [...A.live].filter(b => b.price > 0).sort((a, b) => worth(b) - worth(a)).slice(0, 5);
    const sug = no.map(b => [b, V.priceFor(b, pricePool())]).filter(x => x[1]);
    return { title: 'Wert und Bestand', after() { if (!V.all().length) V.load().then(x => { if (x.length && view()?.kind === 'value') refresh(); }); }, html: `<p class="big">${val ? fr(val) : 'Noch keine Preise'}${info('uebersicht')}</p>${note('uebersicht')}<p class="mut">${val ? `Restwert. Voll gekauft hast du für ${fr(paid)}.` : 'Sobald eine Flasche einen Preis hat, steht hier der Wert.'}</p>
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
    return { title: 'Abzeichen', html: `<p class="big">${BADGES.filter(x => got[x.id]).length} von ${BADGES.length}${info('abzeichen')}</p>${note('abzeichen')}${b ? `<div class="sect badge1">${badgeSvg(b, !got[b.id])}<div><h3>${hid(b) ? 'Geheimes Abzeichen' : esc(b.t)}</h3><p>${hid(b) ? 'Bleibt geheim, bis du es findest.' : esc(b.x)}</p><small>${got[b.id] ? 'Freigeschaltet am ' + new Date(got[b.id]).toLocaleDateString(locale()) : 'Noch nicht freigeschaltet'}</small></div></div>` : ''}
      <div class="badges">${BADGES.map(x => `<button data-act="badge" data-id="${x.id}" aria-pressed="${v.sel === x.id}">${badgeSvg(x, !got[x.id])}<span>${hid(x) ? 'Geheim' : esc(x.t)}</span></button>`).join('')}</div>` };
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
    const own = Map.groupBy ? Map.groupBy(S.list('sources'), s => s.name) : S.list('sources').reduce((m, s) => m.set(s.name, [...(m.get(s.name) || []), s]), new Map()), cnt = V.all().reduce((m, r) => (m[r.src] = (m[r.src] || 0) + 1, m), {});
    return { title: 'Flaschenverzeichnis', html: `${head('Mitgeliefert', 'suche')}<div class="list">${Object.entries(cnt).map(([k, n]) => `<div class="item"><div><b>${esc(k)}</b><small>${n} Flaschen mit Preis, Stand ${V.STAND}</small></div></div>`).join('')}<div class="item"><div><b>Galaxus</b><small>${V.possible() ? 'Live-Suche beim Erfassen einer Flasche' : 'Live-Suche nur innerhalb von Claude'}</small></div></div></div>
      <h2>Eigene Listen</h2>${own.size ? `<div class="list">${[...own].map(([n, l]) => `<div class="item"><div><b>${esc(n)}</b><small>${l.reduce((s, x) => s + (x.rows?.length || 0), 0)} Flaschen</small></div><button class="x" data-act="delsrc" data-id="${esc(n)}" aria-label="${esc(n)} löschen">${icon(TRASH)}</button></div>`).join('')}</div>` : '<p class="mut">Noch keine. Lies unter «Listen und Sicherung» eine Händlerliste als Excel oder CSV ein.</p>'}<div class="row" style="margin-top:14px"><button class="btn ghost" data-act="sheet" data-id="daten">Liste einlesen</button></div>`, after() { if (!V.all().length) V.load().then(x => { if (x.length) refresh(); }); } };
  },
  anleitung: () => ({ title: 'Anleitung', html: T.ANLEITUNG.map(([t, x], i) => `<details class="doc" ${i ? '' : 'open'}><summary>${t}</summary>${x.map(p => `<p>${p}</p>`).join('')}</details>`).join('') + '<div class="row" style="margin-top:18px"><button class="btn ghost" data-act="tour">Rundgang starten</button></div>' }),
  wissen(v) {
    const K = [['', 'Alles'], ['bibel', 'Cocktail-Bibel'], ['drinks', 'Drinks'], ...D.GROUPS, ['technik', 'Technik'], ['glas', 'Gläser'], ['werkzeug', 'Werkzeuge']];
    return { title: 'Wissensbasis', html: `${head(v.arg ? K.find(k => k[0] === v.arg)[1] : 'Nachschlagen', 'wissen')}<input type="search" id="wq" placeholder="Suchen, z. B. Wermut oder Schütteln" aria-label="Wissensbasis durchsuchen" value="${esc(v.q || '')}"><div class="chips" style="margin-top:10px">${K.map(([k, l]) => chip('wcat', k, l, (v.arg || '') === k)).join('')}</div><div id="wl">${wissenList(v)}</div>` };
  },
  tool(v) { const g = W.GERAET.find(x => x[0] === v.arg); if (!g) return null; return artikel(g[1], g[2], g[3], { tool: g[0] }, g[0] === 'messbecher' ? '<div class="row" style="margin-top:18px"><button class="btn" data-act="sheet" data-id="jigger">Messbecher-Finder öffnen</button></div>' : VIDEOS[g[0]] ? videos(g[0], g[1]) : '', A.recipes.filter(r => toolsOf(r).includes(g[0]) && !['messbecher', 'barloeffel'].includes(g[0]))); },
  glas(v) { const g = W.GLAS[v.arg]; return g ? artikel(v.arg, `Fasst meist ${g[0]}`, [g[1]], { drink: { glass: v.arg, empty: 1 } }, '', A.recipes.filter(r => r.glass === v.arg)) : null; },
  technik(v) { const t = W.TECHNIK.find(x => x[0] === v.arg); return t ? artikel(t[1], t[2], t[3], { tool: t[4] }, videos(t[0], t[1])) : null; },
  kapitel(v) { const k = KAPITEL.find(x => x[0] === v.arg), i = KAPITEL.indexOf(k), n = KAPITEL[i + 1]; return k ? artikel(k[1], k[2], k[3], { tool: k[4] }, `${VIDEOS[k[0]] ? videos(k[0], k[1]) : ''}${n ? `<h2>Weiter</h2><div class="list"><button class="item" data-act="next" data-id="${n[0]}"><span class="minis">${pic('tool', n[4])}</span><div><b>${n[1]}</b><small>${n[2]}</small></div>${icon(NEXT)}</button></div>` : ''}`) : null; },
  filter: () => filterSheet(),
  jigger(v) {
    const j = v.j ||= { m: 'messen', a: { s: 'konisch' }, b: { s: 'konisch' }, ref: 5 }, unit = { messen: '', waage: 'g', zaehlen: '×' }[j.m];
    const num = (c, k, l, ph) => `<label class="lab">${l}<input inputmode="decimal" data-j="${c}.${k}" value="${esc(j[c][k] ?? '')}" placeholder="${ph}"></label>`;
    const cup = (c, t, ex) => `<div class="sect"><h3>${t}</h3>${j.m === 'messen' ? `<div class="chips wrap" style="margin:10px 0">${W.FORMEN.map(([k, l]) => chip('jform', `${c}:${k}`, l, j[c].s === k)).join('')}</div><div class="two">${num(c, 'd', 'Breite oben, cm', ex[0])}${j[c].s === 'konisch' ? num(c, 'e', 'Breite unten, cm', ex[1]) : ''}${num(c, 'h', 'Tiefe innen, cm', ex[2])}</div>` : j.m === 'waage' ? num(c, 'g', 'Gewicht des Wassers in Gramm', ex[3]) : num(c, 'n', 'So viele Löffel passen hinein', ex[4])}</div>`;
    return { title: 'Messbecher-Finder', form: true, html: `<div class="stage small" id="stage"></div>${head('Wie viel fasst dein Becher?', 'jigger')}<div class="seg three3">${[['messen', 'Abmessen'], ['waage', 'Wägen'], ['zaehlen', 'Löffel zählen']].map(([k, l]) => `<button type="button" data-act="jm" data-id="${k}" aria-pressed="${j.m === k}">${l}</button>`).join('')}</div>
      <p class="mut">${{ waage: 'Am genauesten. Leeren Becher auf die Küchenwaage stellen, auf null setzen, randvoll mit Wasser füllen und ablesen. 1 g Wasser ist 1 ml.', messen: 'Mit dem Lineal innen messen, ohne die Wandstärke. Zwei Millimeter Fehler machen schnell zehn Prozent aus, darum gleicht die App mit üblichen Grössen ab.', zaehlen: 'Ohne Waage und Lineal: Wasser mit einem Messlöffel einfüllen und zählen. Halbe Löffel gehen auch. Besteck fasst oft weniger als ein Messlöffel.' }[j.m]}</p>
      ${j.m === 'zaehlen' ? `<div class="chips wrap" style="margin-top:10px">${[[5, 'Teelöffel, 5 ml'], [15, 'Esslöffel, 15 ml'], [10, 'Spritze, 10 ml']].map(([k, l]) => chip('jref', k, l, j.ref === k)).join('')}</div>` : ''}
      ${cup('a', 'Grosser Becher', ['4.4', '1.9', '5', '40', '8'])}${cup('b', 'Kleiner Becher, falls vorhanden', ['3.7', '1.7', '3.4', '20', '4'])}<div id="jr">${jResult(j)}</div>
      <h2>Oder direkt wählen</h2><p class="mut" style="margin-bottom:8px">Steht die Grösse auf dem Becher, tippe sie hier an.</p><div class="chips wrap">${W.PAARE.filter(p => p[0] % 5 === 0).map(([x, y]) => chip('jset', `${y}:${x}`, `${L.fmtN(y / 10)} und ${L.fmtN(x / 10)} cl`, A.set.jigger?.a === y && A.set.jigger?.b === x)).join('')}</div>${A.set.jigger ? `<p class="sect">Dein Messbecher: <b>${cupsText()}</b>. In den Rezepten steht bei jeder Menge, wie du sie damit abmisst.<br><button type="button" class="btn bad" data-act="jset" data-id="">Entfernen</button></p>` : ''}`, after() { jStage(j); } };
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
    const o = v.arg && bottle(v.arg); if (!draft) draft = o ? { ...o, size: L.round1(o.size / 10), ml: L.round1(o.ml / 10) } : { name: '', ing: 'gin', size: 70, ml: 70, abv: 40, shape: 'round', glass: '#e4efee', liquid: '#dfeaea', label: '#f1ead6', cap: '#1b1d22', price: '', bought: '', note: '', photo: '', tq: '' };
    const d = draft, sw = (k, cs) => `<div class="sw">${(cs.some(c => c[0] === d[k]) ? cs : [[d[k], 'Eigene'], ...cs]).map(([c, l]) => `<label title="${esc(l)}"><input type="radio" name="${k}" value="${esc(c)}" aria-label="${esc(l)}" ${c === d[k] ? 'checked' : ''}><span style="background:${/^#[0-9a-f]{6}$/i.test(c) ? c : '#ccc'}"></span></label>`).join('')}</div>`;
    return { title: o ? 'Flasche bearbeiten' : 'Neue Flasche', form: true, html: `<form id="form" data-form="bottle">
      <div>${head(o ? 'Angaben und Preis suchen' : 'Im Verzeichnis suchen', 'suche', 'h3')}<input type="search" name="tq" aria-label="Verzeichnis durchsuchen" value="${esc(d.tq ?? '')}" placeholder="z. B. Campari, Gin, Bourbon" style="margin-top:8px"><div class="list" id="tpl" style="margin-top:8px"></div></div>
      <div class="pv"><img id="pv" alt="Vorschau"><label class="lab" style="color:#fff">Name<input name="name" required maxlength="80" value="${esc(d.name)}"></label></div>
      <div id="photobox">${head('Originaletikett', 'etikett', 'h3')}<label class="btn ghost wide" style="margin-top:8px">${d.photo || shot ? 'Anderes Bild wählen' : 'Bild oder Foto wählen'}<input type="file" id="photo" accept="image/*" class="vh"></label>${shot ? '' : `${picOf(d) ? `<a class="btn wide" style="margin-top:8px" href="${esc(picOf(d))}" target="_blank" rel="noopener noreferrer">Originalbild beim Händler öffnen</a>` : ''}<div class="paste" id="paste" contenteditable="true" role="textbox" aria-label="Kopiertes Bild einfügen" data-ph="${picOf(d) ? 'Bild dort lange antippen und kopieren. Dann hier lange antippen und einfügen.' : 'Kopiertes Bild? Hier lange antippen und einfügen.'}"></div>`}${shot ? `<div class="crop" id="crop"><canvas></canvas><div class="fr"><u></u><u></u><u></u><u></u></div></div><small>${shot.found ? 'Flasche erkannt: Umriss und Farben sind übernommen.' : 'Keine einzelne Flasche auf ruhigem Hintergrund erkannt. Zieh den Rahmen um das Etikett.'} Den Rahmen kannst du an den Ecken anpassen.</small>` : ''}${d.photo ? '<button type="button" class="btn bad" data-act="nophoto">Etikettbild entfernen</button>' : ''}</div>
      <label class="lab"><span>Zählt in Rezepten als ${info('zaehlt')}</span>${note('zaehlt')}<select name="ing">${ingOptions(d.ing)}</select></label>
      <div class="two"><label class="lab">Flaschengrösse in cl<input name="size" inputmode="decimal" required value="${esc(d.size)}"></label><label class="lab">Noch drin in cl<input name="ml" inputmode="decimal" required value="${esc(d.ml)}"></label><label class="lab">Alkohol in % Vol.<input name="abv" inputmode="decimal" value="${esc(d.abv)}"></label><label class="lab">Preis in CHF<input name="price" inputmode="decimal" value="${esc(d.price)}"></label></div>
      <div class="lab">Form<div class="shapes" role="radiogroup" aria-label="Form">${[...(d.form ? [['foto', 'Umriss vom Original']] : []), ...D.SHAPES].map(([k, l]) => `<label><input type="radio" name="shape" value="${k}" ${k === d.shape ? 'checked' : ''}><img data-shape="${k}" alt=""><span>${esc(l)}</span></label>`).join('')}</div></div>${d.form && d.shape === 'foto' ? `<label class="lab">Querschnitt<select name="cut">${options(CUTS, d.cut || 'rund')}</select></label>` : ''}<div class="lab">Glas${sw('glass', D.GLASS_COLORS)}</div><div class="lab">Inhalt${sw('liquid', D.LIQUID_COLORS)}</div>
      <div class="two"><label class="lab">Etikett<input type="color" name="label" value="${esc(d.label)}"></label><label class="lab">Verschluss<input type="color" name="cap" value="${esc(d.cap)}"></label></div>
      <label class="lab">Gekauft am<input type="date" name="bought" value="${esc(d.bought)}"></label><label class="lab">Notiz<textarea name="note" maxlength="1000">${esc(d.note)}</textarea></label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>`, after() { preview(); tpls(); if (shot) cropUi(); V.load().then(() => { if (view() === v) tpls(); }); } };
  },
  frecipe(v) {
    const o = v.arg && recipe(v.arg); if (!draft) { const c = o ? JSON.parse(JSON.stringify(o)) : { name: '', slots: [{ ing: 'gin', n: 4, u: 'cl' }], glass: 'Tumbler', method: 'Gerührt', garnish: '', steps: '', note: '', sig: true }; if (v.variant) { c.base = o.own && o.base ? o.base : o.id; delete c.id; c.name = `${tr(o.name)} ${tr('nach meiner Art')}`; c.sig = false; c.steps = stepsOf(o).map(tr).join('\n'); c.desc = tr(descOf(o)); } delete c.builtin; delete c.own; draft = c; }
    const d = draft, U = Object.entries(D.UNIT_LABEL);
    return { title: v.variant ? 'Eigene Variante' : o ? 'Rezept bearbeiten' : 'Neues Rezept', form: true, html: `<form id="form" data-form="recipe"><label class="lab">Name<input name="name" required maxlength="80" value="${esc(d.name)}"></label>${d.base && recipe(d.base) ? `<p class="mut">Variante von ${esc(recipe(d.base).name)}. Das Original bleibt unverändert.</p>` : ''}
      <div><h3>Zutaten für einen Drink</h3>${d.slots.map((s, i) => { const bs = A.bottles.filter(b => !b.gone && L.satisfies(A.index, b.ing, s.ing)); return `<div class="edit"><select name="s${i}ing" aria-label="Zutat">${ingOptions(s.ing)}</select><button type="button" class="x" data-act="rmslot" data-id="${i}" aria-label="Zutat entfernen">${icon(TRASH)}</button><input name="s${i}n" inputmode="decimal" aria-label="Menge" value="${esc(s.n)}"><select name="s${i}u" aria-label="Einheit">${options(U, s.u)}</select><span></span>${bs.length ? `<select class="pin" name="s${i}bottle" aria-label="Bestimmte Flasche">${options([['', 'Jede passende Flasche'], ...bs.map(b => [b.id, 'Nur ' + b.name])], s.bottle || '')}</select>` : ''}<label class="chk"><input type="checkbox" name="s${i}opt" ${s.opt ? 'checked' : ''}>Darf fehlen</label></div>`; }).join('')}<button type="button" class="btn ghost" style="margin-top:12px" data-act="addslot">Zutat hinzufügen</button></div>
      <div class="two"><label class="lab">Glas<input name="glass" list="gl" value="${esc(d.glass)}"></label><label class="lab">Art<input name="method" list="me" value="${esc(d.method)}"></label></div><datalist id="gl">${D.GLASSES.map(g => `<option value="${g}">`).join('')}</datalist><datalist id="me">${D.METHODS.map(g => `<option value="${g}">`).join('')}</datalist>
      <label class="lab">Garnitur<input name="garnish" value="${esc(d.garnish)}"></label><label class="lab">Beschrieb<textarea name="desc" maxlength="1000" placeholder="Wie schmeckt der Drink?">${esc(d.desc)}</textarea></label><label class="lab">Zubereitung, ein Schritt pro Zeile<textarea name="steps" rows="5" maxlength="3000">${esc(d.steps)}</textarea></label><label class="lab">Notiz<textarea name="note" maxlength="1000">${esc(d.note)}</textarea></label><label class="chk"><input type="checkbox" name="sig" ${d.sig ? 'checked' : ''}>Signature-Cocktail</label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>` };
  },
  fing() { draft ||= { l: '', g: 'mixer', p: '' }; return { title: 'Neue Zutat', form: true, html: `<form id="form" data-form="ing"><label class="lab">Name<input name="l" required maxlength="60" value="${esc(draft.l)}"></label><label class="lab">Gruppe<select name="g">${options(D.GROUPS, draft.g)}</select></label><label class="lab">Zählt auch als<select name="p"><option value="">Nichts anderes</option>${ingOptions(draft.p)}</select></label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>` }; },
};
const GLASS = g => W.GLAS[g];
/** Lernvideos: geprüfte Verweise und eine Suche. Es wird nichts eingebettet, YouTube öffnet erst nach dem Antippen. */
const videos = (id, title) => `<h2>Lernvideos</h2><div class="list">${(VIDEOS[id] || []).map(v => `<a class="item" href="${videoUrl(v)}" target="_blank" rel="noopener noreferrer"><span class="ic">${icon(PLAY)}</span><div><b data-nt>${esc(v[0])}</b><small>YouTube, ${v[2] === 'de' ? 'Deutsch' : 'Englisch'}</small></div>${icon(NEXT)}</a>`).join('')}<a class="item" href="${esc(suchUrl(tr(title) + ({ fr: ' cocktail recette', en: ' cocktail how to' }[lang] || ' Cocktail mixen')))}" target="_blank" rel="noopener noreferrer"><span class="ic">${icon('M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5')}</span><div><b>Auf YouTube suchen</b><small>Weitere Videos zu diesem Thema</small></div>${icon(NEXT)}</a></div>`;
/** Inhalt, Geschmack und Verwendung einer Flasche. Bekannte Marken haben einen eigenen Text, sonst gilt der ihrer Zutat. */
function flText(b) {
  const m = marke(b.name), w = W.WAS[b.ing]; if (!m && !w) return ''; const link = w ? `<button class="item" data-act="ing" data-id="${esc(b.ing)}"><span class="minis">${zimg(b.ing)}</span><div><b>${esc(ingName(b.ing))}</b><small>In der Wissensbasis nachlesen</small></div>${icon(NEXT)}</button>` : '';
  return `<h2>Was drin ist</h2><p class="lead">${m ? m.was : w[0]}</p><dl class="facts"><dt>Geschmack und Aromen</dt><dd>${m ? m.aroma : w[1]}</dd>${m ? `<dt>Passt am besten</dt><dd>${m.passt}</dd>` : ''}${w ? `<dt>Gut zu wissen</dt><dd>${w[2]}</dd>` : ''}</dl><div class="list" style="margin-top:12px">${link}</div>`;
}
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
  const sec = (t, k, l) => `<h3 class="day">${t}</h3><div class="chips wrap">${l.map(([id, x]) => one(k, id, x)).join('')}</div>`, n = treffer(f);
  const mine = [...new Set(A.live.map(b => b.ing))].filter(id => !f.mit.includes(id) && treffer({ ...f, mit: [...f.mit, id] })).slice(0, 12);
  return { title: 'Cocktails filtern', html: `${head('Was suchst du?', 'filter')}
    ${sec('Anlass', 'passt', PASST.filter(p => p[2] === 'anlass'))}${sec('Passt zum Essen', 'passt', PASST.filter(p => p[2] === 'essen'))}
    <h3 class="day">Möglich mit</h3><div class="chips wrap">${f.mit.map(id => one('mit', id, ingName(id))).join('')}${mine.map(id => one('mit', id, ingName(id))).join('')}</div><select id="flmit" aria-label="Zutat hinzufügen" style="margin-top:8px"><option value="">Andere Zutat wählen</option>${ingOptions('')}</select>
    ${sec('Geschmack', 'aroma', F.AROMA)}${sec('Stärke', 'staerke', F.STAERKE)}${sec('Glas', 'glas', Object.keys(W.GLAS).map(g => [g, g]))}${sec('Ohne', 'ohne', F.OHNE)}
    <div class="sticky"><button class="btn ghost" data-act="flreset" ${F.anzahl(f) ? '' : 'disabled'}>Zurücksetzen</button><button class="btn" data-act="flshow">${plural(n, 'Cocktail', 'Cocktails')} anzeigen</button></div>` };
}
/** Einkaufsmenge zu einer Zutat: aus den gewählten Rezepten, sonst aus der üblichen Menge */
const jeDrink = () => A.set.drinks || 6;
function menge(id) {
  const use = A.recipes.flatMap(r => { const s = r.slots.find(s => s.ing === id); return s ? [[r, s]] : []; }); if (!use.length) return null;
  const rez = use.filter(([r]) => A.pantryDocs.get(id)?.rez?.includes(r.id)), sort = use.map(x => x[1]).sort((a, b) => a.n - b.n), l = rez.length ? rez.map(x => x[1]) : [sort[sort.length >> 1]], n = jeDrink();
  const m = einkauf(id, l.map(s => [s, n]), isBottle(id) ? 700 : 0); if (!m) return null; const t = m.text || (m.ml >= 20 && id !== 'sugar' ? L.fmtCl(m.ml) + (m.n ? `, ${plural(m.n, 'Flasche', 'Flaschen')}` : '') : ''); return t ? { t: m.text && m.ml >= 20 ? `${t} (${L.fmtCl(m.ml)})` : t, rez: rez.map(x => x[0]) } : null;
}
/** Wissensartikel mit Modell, Text und passenden Cocktails */
const artikel = (title, sub, text, model, extra = '', rs = []) => ({ title, html: `<div class="stage small" id="stage"></div><div id="bt"><p class="big">${title}</p><p class="mut">${sub}</p>${text.map(x => x.t ? `<h2>${x.t}</h2>` : x.l ? `<ul class="bul">${x.l.map(y => `<li>${y}</li>`).join('')}</ul>` : `<p class="lead" style="margin-top:12px">${x}</p>`).join('')}${extra}${rs.length ? `<h2>${plural(rs.length, 'Cocktail', 'Cocktails')} damit</h2><div class="list">${rs.map(rItem).join('')}</div>` : ''}</div>`, after() { stage = new Stage($('#stage'), { ...model, name: title }); } });
function wissenList(v) {
  const c = v.arg || '', q = v.q || '', row = (act, id, p, t, x) => [t, `<button class="item" data-act="${act}" data-id="${esc(id)}"><span class="minis">${p}</span><div><b>${esc(t)}</b><small>${esc(x)}</small></div>${icon(NEXT)}</button>`], cut = y => { const x = tr(y); return x.length > 78 ? x.slice(0, x.lastIndexOf(' ', 76)) + ' …' : x; }, out = [], top = [];
  const add = (k, l, all) => { const rows = []; for (const [name, h] of all) if (q.trim() && hit(q, name)) { if (!c || c === k) top.push(h); } else rows.push(h); if ((!c || c === k) && rows.length) out.push(`${c && !q.trim() ? '<div style="height:14px"></div>' : `<h2>${l}</h2>`}<div class="list">${(c || q ? rows : rows.slice(0, 3)).join('')}${!c && !q && rows.length > 3 ? `<button class="item" data-act="wcat" data-id="${k}"><div><b>Alle ${rows.length} anzeigen</b></div></button>` : ''}</div>`); };
  add('bibel', 'Cocktail-Bibel', KAPITEL.filter(k => hit(q, k[1], k[2], ...k[3].flatMap(x => x.l || x.t || x))).map(k => row('kapitel', k[0], pic('tool', k[4]), k[1], k[2])));
  add('technik', 'Technik', W.TECHNIK.filter(t => hit(q, t[1], t[2], ...t[3])).map(t => row('technik', t[0], pic('tool', t[4]), t[1], t[2]))); add('werkzeug', 'Werkzeuge', W.GERAET.filter(t => hit(q, t[1], t[2], ...t[3])).map(t => row('tool', t[0], pic('tool', t[0]), t[1], t[2])));
  add('drinks', 'Drinks', A.recipes.filter(r => hit(q, r.name, descOf(r), ...tasteOf(r))).sort((a, b) => a.name.localeCompare(b.name, 'de')).map(r => row('recipe', r.id, pic('drink', r.id), r.name, tasteOf(r).join(', ') || r.slots.map(s => ingName(s.ing)).join(', '))));
  for (const [g, l] of D.GROUPS) add(g, l, A.ings.filter(i => i.g === g && W.WAS[i.id] && hit(q, i.l, ...W.WAS[i.id])).sort((a, b) => a.l.localeCompare(b.l, 'de')).map(i => row('ing', i.id, zimg(i.id), i.l, cut(W.WAS[i.id][0]))));
  add('glas', 'Gläser', Object.entries(W.GLAS).filter(([k, g]) => hit(q, k, ...g)).map(([k, g]) => row('glas', k, pic('glas', k), k, g[0])));
  if (top.length) out.unshift(`<h2>Treffer</h2><div class="list">${top.join('')}</div>`);
  return out.join('') || '<p class="none">Dazu steht noch nichts in der Wissensbasis.</p>';
}
// ---------- Messbecher ----------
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
let jT; function jStage(j) { const c = k => { const f = x => L.num(j[k][x]) || 0, o = { s: j[k].s, d: f('d'), e: j[k].s === 'konisch' ? f('e') || f('d') * .5 : f('d'), h: f('h') }; return j.m === 'messen' && o.d > .5 && o.h > .5 && o.d < 15 && o.h < 20 ? o : null; }, a = c('a'), b = c('b'), key = JSON.stringify([a, b]); if (stage && jStage.key === key && jStage.st === stage) return; stage?.dispose(); jStage.key = key; const el = $('#stage'); el.textContent = ''; jStage.st = stage = new Stage(el, { name: 'Messbecher', tool: a || b ? { id: 'messbecher', a: a || b, b: a && b ? b : null } : 'messbecher' }); }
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
    const pool = [...V.all(), ...S.list('sources').flatMap(s => (s.rows || []).map(r => ({ ...r, src: s.name }))), ...D.TEMPLATES.map(t => ({ ...t, src: 'Vorlage' }))], g = gx?.q === q ? gx.rows || [] : [];
    found = [...pool.filter(t => hit(q, t.name, ingName(t.ing), t.prod, t.land)).sort((a, b) => norm(b.name).startsWith(norm(q)) - norm(a.name).startsWith(norm(q)) || !!b.form - !!a.form).slice(0, view().more ? 60 : 8), ...g];
    const row = (t, k) => `<button type="button" class="item" data-act="tpl" data-id="${k}"><span class="minis"><img alt=""></span><div><b>${esc(t.name)}</b><small>${esc([ingName(t.ing), L.fmtCl(t.size), `${t.ca ? 'ca. ' : ''}${(t.abv || 0).toLocaleString('de-CH')} %`].join(', '))}<br>${esc(t.src)}</small></div>${t.price ? `<span class="n sm">${chf(t.price)}</span>` : ''}</button>`;
    const nPool = found.length - g.length; h = found.map(row).join('') + (!nPool && !g.length ? '<p class="none" style="padding:14px">Nichts im Verzeichnis. Such bei Galaxus oder trag die Flasche unten von Hand ein.</p>' : '') + (nPool === 8 && !view().more ? '<button type="button" class="item" data-act="more8"><div><b>Mehr anzeigen</b></div></button>' : '');
    if (V.possible() && gx?.q !== q) h += `<button type="button" class="item" data-act="galaxus"><div><b>Bei Galaxus suchen</b><small>Aktuelles Angebot mit Preis</small></div>${icon(NEXT)}</button>`;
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
async function takePhoto(file) {
  const d = draft, bmp = await bitmap(file);
  if (draft !== d) return; read(); const a = analyse(bmp, typicalLiquid(d.ing)); shot = { bmp, box: a?.box || [.12, .12, .76, .76], found: !!a, name: 'neu' };
  if (a) Object.assign(d, { form: a.form, shape: 'foto', glass: a.glass, liquid: a.liquid, label: a.label, cap: a.cap }); d.photo = labelUrl(); reform(); $('#photobox')?.scrollIntoView({ block: 'start' });
}
const labelUrl = () => crop(shot.bmp, shot.box).toDataURL('image/jpeg', .85);
function cropUi() {
  const el = $('#crop'), c = $('canvas', el), fr = $('.fr', el), k = Math.min(1, 900 / Math.max(shot.bmp.width, shot.bmp.height)); c.width = Math.round(shot.bmp.width * k); c.height = Math.round(shot.bmp.height * k); c.getContext('2d').drawImage(shot.bmp, 0, 0, c.width, c.height);
  const place = () => { const [x, y, w, h] = shot.box; Object.assign(fr.style, { left: x * 100 + '%', top: y * 100 + '%', width: w * 100 + '%', height: h * 100 + '%' }); }; place(); let g = null;
  fr.onpointerdown = e => { e.preventDefault(); fr.setPointerCapture(e.pointerId); g = { x: e.clientX, y: e.clientY, b: [...shot.box], c: [...fr.children].indexOf(e.target) }; };
  fr.onpointermove = e => { if (!g) return; const r = c.getBoundingClientRect(), dx = (e.clientX - g.x) / r.width, dy = (e.clientY - g.y) / r.height; let [x, y, w, h] = g.b, x2 = x + w, y2 = y + h; const cl = (v, a, b) => Math.min(b, Math.max(a, v));
    if (g.c < 0) { x = cl(x + dx, 0, 1 - w); y = cl(y + dy, 0, 1 - h); x2 = x + w; y2 = y + h; } else { if (g.c % 2) x2 = cl(x2 + dx, x + .06, 1); else x = cl(x + dx, 0, x2 - .06); if (g.c > 1) y2 = cl(y2 + dy, y + .06, 1); else y = cl(y + dy, 0, y2 - .06); } shot.box = [x, y, x2 - x, y2 - y]; place(); };
  fr.onpointerup = fr.onpointercancel = () => { if (!g) return; g = null; draft.photo = labelUrl(); preview(); };
}
const SUBMIT = {
  bottle(d) {
    const size = L.num(d.size), ml = L.num(d.ml), abv = d.abv === '' ? 0 : L.num(d.abv), price = d.price === '' || d.price == null ? null : L.num(d.price);
    if (!d.name.trim()) return 'Gib der Flasche einen Namen.'; if (!(size > 0 && size <= 1000)) return 'Die Flaschengrösse muss zwischen 0 und 1000 cl liegen.'; if (!(ml >= 0 && ml <= size)) return 'Der Inhalt muss zwischen 0 und der Flaschengrösse liegen.'; if (!(abv >= 0 && abv <= 96)) return 'Der Alkoholgehalt muss zwischen 0 und 96 % liegen.'; if (price !== null && !(price >= 0)) return 'Der Preis ist keine Zahl.';
    const { tq, ca, ...o } = d, old = o.id && bottle(o.id); delete o.demo; if (o.shape !== 'foto') { delete o.form; delete o.cut; } o.url = https(o.url); o.pic = https(o.pic); if (!o.pic) delete o.pic; const row = { ...o, name: d.name.trim(), size: L.round1(size * 10), ml: L.round1(ml * 10), abv, price, at: d.at || Date.now(), gone: false }; row.id ||= S.uid(); const drop = old?.photo && old.photo !== row.photo && !A.bottles.some(b => b.id !== row.id && b.photo === old.photo) ? old.photo : '';
    if (shot && row.photo) { const b = $('#form button.wide:not([type])'); if (b) b.disabled = true; $('#err').textContent = 'Etikett wird gespeichert …'; S.savePhoto(crop(shot.bmp, shot.box)).then(url => { row.photo = url; if (draft === d) fin(); }, x => { console.warn(x); if (draft === d) { $('#err').textContent = 'Das Etikett konnte nicht gespeichert werden. Versuche es nochmals oder entferne das Bild.'; if (b) b.disabled = false; } }); return ''; }
    fin(); return '';
    function fin() { save(S.put('bottles', row)); if (drop) save(S.dropPhoto(drop)); shot = null; done('bottle', row.id); }
  },
  recipe(d) {
    if (!d.name.trim()) return 'Gib dem Rezept einen Namen.'; if (!d.slots.length) return 'Ein Rezept braucht mindestens eine Zutat.'; const slots = [];
    for (const s of d.slots) { const n = L.num(s.n); if (!(n > 0)) return `Bei ${ingName(s.ing)} fehlt die Menge.`; const pin = s.bottle && bottle(s.bottle) && L.satisfies(A.index, bottle(s.bottle).ing, s.ing); slots.push({ ing: s.ing, n, u: s.u, ...(s.opt ? { opt: true } : {}), ...(pin ? { bottle: s.bottle } : {}) }); }
    const row = { ...d, name: d.name.trim(), slots, at: d.at || Date.now() }; row.id ||= S.uid(); save(S.put('recipes', row)); done('recipe', row.id);
  },
  ing(d) { if (!d.l.trim()) return 'Gib der Zutat einen Namen.'; if (A.ings.some(i => norm(i.l) === norm(d.l.trim()))) return 'Diese Zutat gibt es schon.'; save(S.put('ingredients', { id: 'eigen-' + S.uid(), l: d.l.trim(), g: d.g, p: d.p || null, own: true })); close(); },
};
/** Nach dem Speichern zur Detailansicht; lag sie schon darunter, dorthin zurück. */
function done(kind, id) { stack.pop(); if (view()?.kind === kind && view().arg === id) { draft = null; show(); } else open(kind, id); }

// ---------- Aktionen ----------
const pantrySet = (id, ch) => { const o = { ...(A.pantryDocs.get(id) || { id }), ...ch }; delete o.demo; return save(o.have || o.buy ? S.put('pantry', o) : S.del('pantry', id)); };
const needs = r => [...new Set(L.capacity(r, A.bottles, A.pantry, A.index).missing.map(i => r.slots[i].ing))].filter(id => !A.pantryDocs.get(id)?.buy);
const toggle = (l, id) => { const i = l.indexOf(id); i < 0 ? l.push(id) : l.splice(i, 1); };
const ACT = {
  tab(id) { ui.tab = id; saveUi(); scrollTo(0, 0); render(); }, back, close, sheet: id => open(id), recht: id => open('recht', id), value: () => open('value'), mixable() { ui.cf = 'jetzt'; ACT.tab('cocktails'); },
  info(k) { openInfo.has(k) ? openInfo.delete(k) : openInfo.add(k); document.querySelectorAll(`[data-note="${k}"]`).forEach(e => { e.hidden = !openInfo.has(k); }); document.querySelectorAll(`.i[data-id="${k}"]`).forEach(e => e.setAttribute('aria-expanded', openInfo.has(k))); },
  async applypics() {
    if (busy) return; const l = labelFits(); let n = 0, bad = 0; const say = t => { busy = t; if (view()?.kind === 'bilder') refresh(); };
    for (const [b, k] of l) { say(`Etikett ${n + bad + 1} von ${l.length}: ${b.name}`); try { const bmp = await bitmap(await B.blob(k)), a = analyse(bmp, typicalLiquid(b.ing)), url = await S.savePhoto(crop(bmp, a?.box || [.12, .12, .76, .76])), now = S.get('bottles', b.id); if (!now || now.photo) { S.dropPhoto(url); continue; } await S.put('bottles', { ...now, photo: url, ...(a ? { form: a.form, shape: 'foto', glass: a.glass, liquid: a.liquid, label: a.label, cap: a.cap } : {}) }); n++; } catch (e) { console.warn(e); bad++; } }
    say(''); toast(`${plural(n, 'Flasche trägt', 'Flaschen tragen')} jetzt das Originalbild${bad ? `, bei ${bad} hat es nicht geklappt` : ''}`);
  },
  async clearpics() { if (await ask('Bilddatei von diesem Gerät entfernen? Etiketten, die schon auf Flaschen liegen, bleiben.', 'Entfernen')) { try { await B.clear(); } catch (e) { console.warn(e); } refresh(); render(); } },
  fillprice() { let n = 0; for (const b of A.live) if (!(b.price > 0)) { const r = V.priceFor(b, pricePool()); if (r) { n++; save(S.put('bottles', { ...b, price: r.price, ...(https(r.url) ? { url: r.url } : {}) })); } } toast(`${plural(n, 'Preis', 'Preise')} übernommen`); },
  theme(v) { setMeta('settings', { theme: v }); }, fav(id) { const s = new Set(A.favs); s.has(id) ? s.delete(id) : s.add(id); setMeta('favs', { ids: [...s] }); }, badge(id) { view().sel = view().sel === id ? '' : id; refresh(); $('#sheet').scrollTop = 0; },
  zs(id) { ui.zs = id; ui.zg = ''; ui.q.zutaten = ''; $('#q').value = ''; render(); }, zg(id) { ui.zg = id; render(); }, got(id) { pantrySet(id, { buy: false, rez: null, ...(isBottle(id) ? {} : { have: true }) }); isBottle(id) ? toast(`${ingName(id)} gekauft`, 'Flasche erfassen', () => { ACT.tab('regal'); open('fbottle'); draft.ing = id; draft.shape = baseShape(id); draft.tq = ingName(id); reform(); }) : toast(`${ingName(id)} ist jetzt vorhanden`); },
  xgot(id) { setMeta('einkauf', { items: extras().filter(x => x.id !== id) }); toast('Erledigt'); }, xdel(id) { setMeta('einkauf', { items: extras().filter(x => x.id !== id) }); },
  bought() { for (const i of toBuy()) pantrySet(i.id, { buy: false, ...(isBottle(i.id) ? {} : { have: true }) }); if (extras().length) setMeta('einkauf', { items: [] }); toast('Eingekauft. Flaschen erfasst du im Regal.'); },
  needall() { const v = view(), r = recipe(v.arg), l = needs(r); for (const id of new Set(L.capacity(r, A.bottles, A.pantry, A.index).missing.map(i => r.slots[i].ing))) pantrySet(id, { buy: true, rez: [...new Set([...(A.pantryDocs.get(id)?.rez || []), r.id])] }); if (v.n > 1) setMeta('settings', { drinks: v.n }); toast(`${plural(l.length, 'Zutat', 'Zutaten')} auf der Einkaufsliste`); },
  wissen: id => open('wissen', id), wcat(id) { const v = view(); v.arg = id; show(); }, tool: id => open('tool', id), glas: id => open('glas', id), technik: id => open('technik', id),
  jm(id) { view().j.m = id; reform(); }, jform(x) { const [c, s] = x.split(':'); view().j[c].s = s; reform(); }, jref(x) { view().j.ref = +x; reform(); },
  jset(x) { const [a, b] = x.split(':').map(Number); setMeta('settings', { jigger: a || b ? { a: a || b, b: a && b ? b : 0 } : null }); derive(); reform(); toast(a || b ? 'Gespeichert. Die Rezepte zeigen jetzt die passenden Füllungen.' : 'Messbecher entfernt'); },
  laden() { if ($('#sheet').open) close(); gate('laden'); }, tour() { tour(0); }, news() { news(); },
  add() { open({ regal: 'fbottle', cocktails: 'frecipe', zutaten: 'fing' }[ui.tab]); },
  grp(id) { ui.grp = id; ui.empties = false; render(); }, empties() { ui.empties = !ui.empties; render(); }, cf(id) { ui.cf = id; render(); }, zf(id) { ui.zf = id; render(); }, lf(id) { ui.lf = id; render(); },
  bottle: id => open('bottle', id), recipe: id => open('recipe', id), ing: id => open('ing', id),
  have(id) { pantrySet(id, A.pantry.has(id) ? { have: false } : { have: true, buy: false }); }, buy(id) { const on = !A.pantryDocs.get(id)?.buy, v = view(); pantrySet(id, { buy: on, rez: on && v?.kind === 'recipe' ? [v.arg] : null }); if (on && v?.kind === 'recipe' && v.n > 1) setMeta('settings', { drinks: v.n }); }, dr(d) { setMeta('settings', { drinks: Math.min(60, Math.max(1, jeDrink() + +d)) }); },
  filter() { open('filter'); }, fl(x) { const i = x.indexOf(':'), k = x.slice(0, i), id = x.slice(i + 1), f = ui.fl; if (Array.isArray(f[k])) f[k] = f[k].includes(id) ? f[k].filter(y => y !== id) : [...f[k], id]; else f[k] = f[k] === id ? '' : id; render(); refresh(); }, flreset() { ui.fl = F.leer(); render(); refresh(); }, flshow() { ui.cf = 'alle'; close(); ACT.tab('cocktails'); },
  flgo(id) { ui.fl = { ...F.leer(), passt: [id] }; ui.q.cocktails = ''; ACT.flshow(); }, kapitel: id => open('kapitel', id), next: id => replace('kapitel', id),
  vwho(id) { const v = view(), l = names(v), i = l.findIndex(n => norm(n) === norm(id)); i < 0 ? l.push(id) : l.splice(i, 1); v.who = l.join(', '); if (v.kind === 'recipe' && l.length > v.n) v.n = l.length; refresh(); }, less() { const v = view(); v.n = Math.max(1, v.n - 1); refresh(); }, more() { const v = view(); v.n = Math.min(50, v.n + 1); refresh(); }, all() { view().all = true; refresh(); },
  pour(ml) { const b = bottle(view().arg); ml = +ml; if (!(ml > 0) || ml > b.ml) { toast('So viel ist nicht mehr drin.'); return; } pour({ name: b.name, n: 1, uses: [{ id: b.id, ml }], people: names(view()) }); },
  pourx() { const x = L.num($('#pml').value); if (!(x > 0)) { toast('Gib eine Menge in cl ein.'); return; } ACT.pour(x * 10); },
  mix() { const v = view(), r = recipe(v.arg), p = L.plan(r, A.bottles, A.pantry, A.index, v.n, v.picks); if (!p.ok) return; const t = v.at ? new Date(v.at).getTime() : 0, n = v.n, who = names(v); v.n = 1; v.who = ''; v.at = ''; pour({ name: r.name, recipe: r.id, n, uses: p.uses, people: who, at: t }); },
  async dellog(id) { const e = A.log.find(x => x.id === id); if (e && await ask(`«${e.name}» löschen? Die Menge kommt zurück in die Flasche.`)) unpour(e); },
  editbottle() { open('fbottle', view().arg); }, label() { open('fbottle', view().arg); $('#photobox').scrollIntoView({ block: 'start' }); V.load().then(() => { if (view()?.kind === 'fbottle' && !shot && picOf(draft)) { read(); reform(); } }); }, editrecipe() { open('frecipe', view().arg); }, variant() { open('frecipe', view().arg, { variant: true }); },
  again() { const { id, gone, opened, demo, price, bought, ...b } = bottle(view().arg); const n = { ...b, id: S.uid(), ml: b.size, at: Date.now() }; save(S.put('bottles', n)); replace('bottle', n.id); toast('Volle Flasche ins Regal gestellt'); },
  async delbottle() { const b = bottle(view().arg); if (!await ask(`${b.name} löschen? Einträge im Trinkbuch bleiben. Ist die Flasche nur leer, reicht es, den Stand auf 0 zu setzen.`)) return; if (b.photo && !A.bottles.some(x => x.id !== b.id && x.photo === b.photo)) save(S.dropPhoto(b.photo)); save(S.del('bottles', b.id)); },
  async delrecipe() { const r = recipe(view().arg); if (await ask(`${r.name} löschen?`)) save(S.del('recipes', r.id)); },
  async deling() { const id = view().arg; if (A.bottles.some(b => b.ing === id) || A.recipes.some(r => r.slots.some(s => s.ing === id))) { toast('Wird noch von einer Flasche oder einem Rezept verwendet.'); return; } if (await ask('Zutat löschen?')) save(S.del('ingredients', id)); },
  tpl(k) { const t = found[+k]; if (!t) return; read(); const { id, src, ca, land, prod, url, pic, ...o } = t, keep = !!draft.id;
    if (keep) Object.assign(draft, { price: t.price || draft.price, url: url || draft.url, pic: https(pic) || draft.pic || '', ...(draft.photo || draft.form ? {} : { ...(t.form ? { form: t.form, shape: 'foto', glass: t.glass, liquid: t.liquid, label: t.label, cap: t.cap } : {}) }), tq: '' });
    else { for (const x of ['form', 'cut', 'photo', 'price', 'prod', 'land', 'url', 'pic']) delete draft[x]; shot = null; Object.assign(draft, { glass: '#e4efee', label: '#f1ead6', cap: '#1b1d22' }, o, { shape: t.form ? 'foto' : t.shape || baseShape(t.ing), size: t.size / 10, ml: t.size / 10, price: t.price ?? '', prod: prod || '', land: land || '', url: https(url), pic: https(pic), tq: '' }); }
    const pic1 = !draft.photo && B.matchKey({ ...t, id }, B.keys(), V.all()), me = draft; if (pic1) B.blob(pic1).then(f => f && draft === me && usePhoto(f));
    show(); toast(keep ? 'Preis und Link übernommen' : t.ca ? 'Übernommen. Alkoholgehalt ist ein Richtwert, prüfe das Etikett.' : 'Übernommen'); },
  more8() { view().more = true; tpls(); },
  async galaxus() { read(); const q = draft.tq.trim(); if (!q) return; const me = gx = { q, busy: true }; tpls(); try { me.rows = await V.galaxus(q, i => A.index.get(i)?.g); } catch (e) { console.warn(e); me.err = V.why(e); } me.busy = false; if (gx === me) tpls(); },
  addslot() { read(); draft.slots.push({ ing: 'lemon', n: 2, u: 'cl' }); reform(); }, rmslot(i) { read(); draft.slots.splice(+i, 1); reform(); }, nophoto() { read(); draft.photo = ''; shot = null; reform(); },
  demo() { for (const [n, ml] of D.DEMO) save(S.put('bottles', { ...D.TEMPLATES.find(t => t.name === n), id: 'demo-' + norm(n).replace(/[^a-z0-9]+/g, '-'), ml, demo: true, at: Date.now() })); for (const id of D.DEMO_PANTRY) if (!A.pantryDocs.has(id)) save(S.put('pantry', { id, have: true, demo: true })); if ($('#sheet').open) close(); toast('Beispiele geladen. Entfernen kannst du sie unter «Mehr».'); },
  async undemo() { if (!await ask('Alle Beispielflaschen und zugehörigen Einträge entfernen?', 'Entfernen')) return; for (const c of ['bottles', 'log', 'pantry']) for (const x of S.list(c)) if (x.demo) save(S.del(c, x.id)); if ($('#sheet').open) close(); toast('Beispiele entfernt'); },
  async export() {
    const o = { app: 'shakerei', version: 2, date: new Date().toISOString() }; for (const c of S.COLLS) o[c] = S.list(c).map(x => ({ ...x })); for (const b of o.bottles) if (b.photo) b.photo = await S.inlinePhoto(b.photo);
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
  const x = { bottles: real(A.bottles), live, log, own: S.list('recipes'), value: live.reduce((s, b) => s + worth(b), 0), possible: live.length ? A.recipes.filter(r => A.cap.get(r.id).n > 0).length : 0, groups: new Set(live.map(b => A.index.get(b.ing)?.g)), people: new Set(log.flatMap(e => e.people.map(p => norm(p.name)))).size, done: { backup: !!A.set.backup } };
  const fresh = BADGES.filter(b => !got[b.id] && b.ok(x)); if (!fresh.length) return; for (const b of fresh) got[b.id] = Date.now(); setMeta('badges', { got });
  if (first && fresh.length > 1) toast(`Du hast schon ${fresh.length} Abzeichen. Sie stehen unter «Mehr».`); else { pops.push(...fresh); popBadge(); }
}, 700); }
function popBadge() {
  if (!pops.length || $('#pop').open) return; if (document.querySelector('dialog[open]') || $('#tour')) { setTimeout(popBadge, 1200); return; } const b = pops.shift(), d = $('#pop');
  d.innerHTML = `<div class="popin"><small>Abzeichen freigeschaltet</small>${badgeSvg(b)}<h2>${esc(b.t)}</h2><p>${esc(b.x)}</p><button class="btn wide" data-act="popok">Weiter</button></div>`; d.onclose = () => setTimeout(popBadge, 250); d.showModal();
}
ACT.popok = () => $('#pop').close();

// ---------- Neuigkeiten und Rundgang ----------
let nI = 0;
function news(auto) { const l = T.NEWS.filter(n => (lang === 'de' || tr(n.t) !== n.t) && (!auto || !A.set.seen || n.v.localeCompare(A.set.seen, 'de', { numeric: true }) > 0)).slice(0, 10), d = $('#pop'); if (!l.length) return; nI = 0; const draw = () => { const n = l[nI], last = nI === l.length - 1;
  d.innerHTML = `<div class="popin"><small>Neuigkeiten, Version ${T.VERSION}</small><span class="nic">${icon(n.ic)}</span><h2>${n.t}</h2><p>${n.x}</p>${n.go ? `<button class="chip" data-act="newsgo" data-id="${n.go}">${n.b}</button>` : ''}<div class="dots" aria-label="${nI + 1} von ${l.length}">${l.map((_, i) => `<i class="${i === nI ? 'on' : ''}"></i>`).join('')}</div><div class="row"><button class="btn ghost" data-act="newsend">Schliessen</button><button class="btn" data-act="${last ? 'newsend' : 'newsnext'}">${last ? 'Fertig' : 'Weiter'}</button></div></div>`; };
  ACT.newsnext = () => { nI = Math.min(l.length - 1, nI + 1); draw(); }; draw(); d.onclose = () => { if (A.set.seen !== T.VERSION) setMeta('settings', { seen: T.VERSION }); setTimeout(popBadge, 250); }; d.showModal(); }
ACT.newsend = () => $('#pop').close(); ACT.newsgo = id => { $('#pop').close(); if ($('#sheet').open) close(); if (id === 'add') { ACT.tab('regal'); ACT.add(); } else ACT.tab(id); };
function hello() { // neue Leute bekommen den Rundgang angeboten, bestehende die Neuigkeiten
  if (A.set.seen === T.VERSION || $('#sheet').open) return; if (A.bottles.length || A.log.length) { news(true); return; }
  const d = $('#pop'); d.innerHTML = `<div class="popin"><img class="appic big1" src="${I.svgUrl(appIcon())}" alt=""><h2>Willkommen</h2><p>Magst du dir die wichtigsten Funktionen in einer Minute zeigen lassen?</p><div class="row"><button class="btn ghost" data-act="popok">Später</button><button class="btn" data-act="tour">Rundgang starten</button></div><label class="lab2">Schon eine Sicherung? <u>Einlesen</u><input type="file" id="imp" class="vh" accept="application/json,.json"></label></div>`; d.onclose = () => { if (A.set.seen !== T.VERSION) setMeta('settings', { seen: T.VERSION }); }; d.showModal();
}
function tour(i) {
  if ($('#pop').open) $('#pop').close(); if ($('#sheet').open) close(); const s = T.TOUR[i]; if (!s) { endTour(); return; } const [tab, sel, t, x] = s; if (ui.tab !== tab) ACT.tab(tab); else scrollTo(0, 0);
  let el = $('#tour'); if (!el) { el = document.createElement('div'); el.id = 'tour'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); document.body.append(el); }
  const target = sel && $(sel), last = i === T.TOUR.length - 1; if (target && !target.closest('.fab')) { const y = target.getBoundingClientRect().top; if (y > innerHeight * .5) scrollBy(0, y - 120); }
  const r = target && !target.hidden ? target.getBoundingClientRect() : null, top = r ? Math.max(6, r.top - 6) : 0, h = r ? Math.min(r.height + 12, innerHeight * .42) : 0, left = r ? Math.max(6, r.left - 6) : 0;
  el.innerHTML = `${r ? `<div class="spot" style="top:${top}px;left:${left}px;width:${Math.min(innerWidth - left - 6, r.width + 12)}px;height:${h}px"></div>` : '<div class="shade"></div>'}<div class="tip" aria-live="polite"><small>${i + 1} von ${T.TOUR.length}</small><h2>${t}</h2><p>${x}</p><div class="row"><button class="btn ghost" data-act="tourend">Beenden</button><span style="flex:1"></span>${i ? `<button class="btn ghost" data-act="tourto" data-id="${i - 1}">Zurück</button>` : ''}<button class="btn" data-act="tourto" data-id="${i + 1}">${last ? 'Fertig' : 'Weiter'}</button></div></div>`;
  const tip = $('.tip', el), th = tip.offsetHeight; tip.style.top = (r ? (top + h + 12 + th < innerHeight - 10 ? top + h + 12 : Math.max(10, top - th - 12)) : (innerHeight - th) / 2) + 'px'; $('.btn:last-child', tip).focus({ preventScroll: true });
}
function endTour() { $('#tour')?.remove(); ACT.tab('regal'); setTimeout(popBadge, 400); }
ACT.tourend = endTour; ACT.tourto = i => tour(+i); addEventListener('keydown', e => { if (e.key === 'Escape' && $('#tour')) endTour(); });

function addShop(x) { x = x.trim(); if (!x) return; const i = A.ings.find(i => norm(i.l) === norm(x)); $('#shopx').value = ''; if (i) pantrySet(i.id, { buy: true }); else setMeta('einkauf', { items: [...extras(), { id: S.uid(), t: x }].slice(-200) }); }
function reform() { const y = $('#sheet').scrollTop; show(); $('#sheet').scrollTop = y; }
async function importFile(f) {
  let o; try { o = JSON.parse(await f.text()); } catch { /* unten gemeldet */ } if (!['shakerei', 'schnapsregal'].includes(o?.app)) { toast('Das ist keine Sicherung aus dieser App.'); return; }
  const ok = x => x && typeof x === 'object' && /^[\w-]{1,64}$/.test(x.id), rows = S.COLLS.flatMap(c => (Array.isArray(o[c]) ? o[c] : []).filter(ok).filter(x => c !== 'bottles' || (x.size > 0 && x.ml >= 0 && typeof x.name === 'string')).filter(x => !['recipes', 'people'].includes(c) || typeof x.name === 'string').filter(x => c !== 'recipes' || Array.isArray(x.slots)).filter(x => c !== 'ingredients' || typeof x.l === 'string').filter(x => c !== 'sources' || (typeof x.name === 'string' && Array.isArray(x.rows))).map(x => [c, x]));
  if (!await ask(`${rows.length} Einträge einlesen? Gleiche Einträge werden überschrieben, andere bleiben.`, 'Einlesen')) return;
  try { for (let i = 0; i < rows.length; i += 8) await Promise.all(rows.slice(i, i + 8).map(async ([c, x]) => { const e = c === 'bottles' && S.get(c, x.id); if (c === 'bottles' && x.photo) x = { ...x, photo: await S.takePhoto(x.photo) }; if (c === 'meta' && x.id === 'settings') x = { ...x, lang, terms: A.set.terms, setup: 1, seen: A.set.seen }; return S.put(c, e?.photo && !x.photo ? { ...x, photo: e.photo } : x); })); toast('Sicherung eingelesen'); } catch { /* gemeldet */ }
}

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && (ready || b.dataset.act === 'reload')) { if (b.classList.contains('i')) e.preventDefault(); ACT[b.dataset.act]?.(b.dataset.id, b); } });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'q') { ui.q[ui.tab] = t.value; render(); } else if (t.id === 'wq') { const v = view(); v.q = t.value; $('#wl').innerHTML = wissenList(v); paint($('#wl')); } else if (t.dataset.j) { const [c, k] = t.dataset.j.split('.'), j = view().j; j[c][k] = t.value; $('#jr').innerHTML = jResult(j); clearTimeout(jT); jT = setTimeout(() => { if (view()?.j === j) jStage(j); }, 350); } else if (t.id === 'lvl') { const ml = +t.value, max = +t.max, x = L.fmtCl(ml); stage?.set(ml); mark(ml); $('#lv').textContent = $('#lo').textContent = x; $('#lp').textContent = Math.round(ml / max * 100); $('#lo').style.setProperty('--p', ml / max); t.setAttribute('aria-valuetext', x); } else if (t.id === 'mixat') view().at = t.value; else if (t.id === 'who') { const v = view(); v.who = t.value; const l = names(v); $('#sbody').querySelectorAll('[data-act=vwho]').forEach(c => c.setAttribute('aria-pressed', l.some(n => norm(n) === norm(c.dataset.id)))); if ($('#each')) $('#each').textContent = eachText(l, v.n); }
  else if (t.form?.id === 'form' && t.name) { read(); if (t.form.dataset.form === 'bottle') { if (t.name === 'tq') tpls(); else preview(); } }
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.id === 'sort') { ui.sort = t.value; saveUi(); render(); }
  else if (t.id === 'lvl') { const b = bottle(view().arg), old = b.ml, ml = +t.value; if (ml === old) return; save(S.put('bottles', { ...b, ml, gone: false })); toast(`Stand auf ${L.fmtCl(ml)} gesetzt`, 'Rückgängig', () => { const x = S.get('bottles', b.id); if (x) save(S.put('bottles', { ...x, ml: old })); }); }
  else if (t.dataset.pick != null) { const v = view(); t.value ? v.picks[t.dataset.pick] = t.value : delete v.picks[t.dataset.pick]; refresh(); }
  else if (t.id === 'flmit') { if (t.value) ACT.fl('mit:' + t.value); } else if (t.id === 'appname') setMeta('settings', { name: t.value.trim().slice(0, 24) }); else if (t.id === 'icontxt') setMeta('settings', { icon: { ...I.DEFAULT, ...(A.set.icon || {}), txt: t.value.trim() } });
  else if (t.id === 'implist' && t.files[0]) { const f = t.files[0]; t.value = ''; await takeList(f); }
  else if (t.name === 'shape' || t.name === 'ing' && t.form?.dataset.form === 'bottle') { read(); reform(); }
  else if (/^s\d+ing$/.test(t.name || '')) { read(); draft.slots[+t.name.match(/\d+/)[0]].bottle = ''; reform(); }
  else if (t.id === 'imp' && t.files[0]) { const f = t.files[0]; t.value = ''; if ($('#pop').open) $('#pop').close(); await importFile(f); }
  else if (t.id === 'pics' && t.files.length) { const f = [...t.files]; t.value = ''; busy = 'Bilder werden eingelesen …'; refresh(); try { await V.load(); const n = await B.add(f); toast(`${plural(n, 'Bild', 'Bilder')} eingelesen`); } catch (x) { console.warn(x); toast(x.message || 'Die Datei konnte nicht gelesen werden.'); } busy = ''; if (view()?.kind === 'bilder') refresh(); render(); }
  else if (t.id === 'photo' && t.files[0]) { const f = t.files[0]; t.value = ''; await usePhoto(f); }
});
const usePhoto = async f => { try { toast('Bild wird ausgewertet …'); await takePhoto(f); toast('Etikett liegt auf der Flasche'); } catch (x) { console.warn(x); toast('Das Bild konnte nicht gelesen werden.'); } };
document.addEventListener('paste', e => { // kopiertes Bild übernehmen; in Textfeldern bleibt normales Einfügen
  if (view()?.kind !== 'fbottle') return; const box = e.target.closest?.('#paste'), f = [...(e.clipboardData?.files || [])].find(x => x.type.startsWith('image/')); if (f) { e.preventDefault(); usePhoto(f); } else if (box) { e.preventDefault(); toast('In der Zwischenablage ist kein Bild. Sichere es in Fotos und wähle es oben aus.'); }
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
  render(); const terms = A.set.terms === T.FASSUNG, list = [...(A.set.lang ? [] : ['sprache']), ...(terms ? [] : ['recht']), ...(!app && (first || got?.g) ? ['wahl', 'icon', 'laden', 'fertig'] : [])];
  if (list.length) await E.run(host, list, got?.g === 'laden' && terms ? 'laden' : ''); else if (first) host.save({ setup: 1 });
  identity(); setTimeout(hello, 400);
}

// ---------- Start ----------
const hot = window.claude?.hot;
hot?.snapshot?.(() => { if (view()?.form) read(); return { tab: ui.tab, stack: stack.filter(v => v.kind !== 'liste').map(({ kind, arg, n, who, at, picks, variant, q, j }) => ({ kind, arg, n, who, at, picks, variant, q, j })), draft: shot ? { ...draft, photo: '' } : draft }; });
let kept = null; const take = d => { kept = d || null; }; hot?.ready ? hot.ready(take) : take(hot?.data);
let queued = false; const changed = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); refresh(); if (E.open()) E.redraw(); identity(); }); };
try {
  await setLang(lang, false); await S.open(changed, () => toast('Speichern hat nicht geklappt. Bitte prüfe die Verbindung und versuche es nochmals.')); ready = true; B.load().then(() => { if (B.state()) { V.load(); if (ui.tab === 'mehr') render(); if (view()?.kind === 'bilder') refresh(); } });
  if (kept?.tab in TITLES) ui.tab = kept.tab; render();
  if (kept?.stack?.length && kept.stack.every(v => SHEETS[v.kind])) { stack = kept.stack; draft = kept.draft || null; show(); } else await entry();
} catch (e) { console.error(e); $('#main').innerHTML = `<div class="none"><p style="margin-bottom:16px">Das Regal konnte nicht geladen werden. ${esc(e.message)}</p><button class="btn" data-act="reload">Nochmals versuchen</button></div>`; }
