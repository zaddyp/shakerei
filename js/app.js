import * as D from './data.js';
import * as L from './logic.js';
import * as S from './store.js';
import { Stage, thumb } from './bottle3d.js';

const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TITLES = { regal: 'Schnapsregal', cocktails: 'Cocktails', zutaten: 'Zutaten', leute: 'Leute', trinkbuch: 'Trinkbuch' };
const icon = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
const TRASH = 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', CART = 'M3 4h3l2.5 11h9L20 8H7M10 20h.01M17 20h.01';

// ---------- Zustand ----------
const ui = { tab: 'regal', q: {}, grp: '', sort: 'group', empties: false, cf: 'alle', who: [], zf: 'alle', lf: '' };
try { Object.assign(ui, JSON.parse(localStorage.getItem('sr_ui') || '{}'), { q: {}, who: [] }); } catch { /* ohne Merkhilfe */ }
const saveUi = () => { try { localStorage.setItem('sr_ui', JSON.stringify({ tab: ui.tab, sort: ui.sort })); } catch { /* egal */ } };
let ready = false, stack = [], stage = null, draft = null;
const A = {}; // abgeleitete Daten, nach jeder Änderung neu

function derive() {
  A.bottles = S.list('bottles'); A.live = A.bottles.filter(b => !b.gone && b.ml > 0);
  A.custom = S.list('ingredients'); A.index = L.makeIndex(A.custom); A.ings = [...A.index.values()];
  A.pantryDocs = new Map(S.list('pantry').map(p => [p.id, p])); A.pantry = new Set([...A.pantryDocs.values()].filter(p => p.have).map(p => p.id));
  A.people = S.list('people').sort((a, b) => a.name.localeCompare(b.name, 'de')); A.log = S.list('log').sort((a, b) => b.at - a.at);
  A.recipes = [...S.list('recipes').map(r => ({ ...r, own: true, slots: Array.isArray(r.slots) ? r.slots : [] })), ...D.RECIPES].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  A.cap = new Map(A.recipes.map(r => [r.id, L.capacity(r, A.bottles, A.pantry, A.index)]));
  A.recipes.sort((a, b) => (A.cap.get(b.id).n > 0) - (A.cap.get(a.id).n > 0)); // mögliche zuerst, sonst alphabetisch
}
const recipe = id => A.recipes.find(r => r.id === id), bottle = id => A.bottles.find(b => b.id === id), person = id => A.people.find(p => p.id === id);
const ingName = id => A.index.get(id)?.l || 'Unbekannte Zutat';
const amount = s => ['stk', 'blatt'].includes(s.u) ? `${L.fmtN(s.n)} ${D.UNIT_LABEL[s.u]}` : `${L.fmtN(s.n)} ${D.UNIT_LABEL[s.u] || s.u}`;
const capText = c => c.n === Infinity ? '∞' : c.n >= 99 ? '99+' : String(c.n);
const fmtDay = t => new Date(t).toLocaleDateString('de-CH', { weekday: 'short', day: 'numeric', month: 'long', year: new Date(t).getFullYear() === new Date().getFullYear() ? undefined : 'numeric' });
const fmtTime = t => new Date(t).toLocaleTimeString('de-CH', { hour: '2-digit', minute: '2-digit' });
const localIso = t => { const d = new Date(t), p = x => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g, '');
const hit = (q, ...t) => { q = norm(q).trim(); return !q || q.split(/\s+/).every(w => norm(t.join(' ')).includes(w)); };

// ---------- Kleine Helfer ----------
let toastT;
function toast(msg, act, fn) { const t = $('#toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s); if (act) { const b = document.createElement('button'); b.textContent = act; b.onclick = () => { t.classList.remove('on'); fn(); }; t.append(b); } ($('#sheet').open ? $('#sheet') : document.body).append(t); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), act ? 7000 : 3200); }
const ask = (msg, ok = 'Löschen') => new Promise(res => { const d = $('#ask'); $('#askmsg').textContent = msg; $('#askyes').textContent = ok; const done = v => { d.close(); res(v); }; $('#askyes').onclick = () => done(true); $('#askno').onclick = () => done(false); d.oncancel = () => res(false); d.showModal(); });
const img = (b, extra = '') => `<img data-thumb="${esc(b.id)}" alt="" ${extra}>`;
const paint = root => root.querySelectorAll('img[data-thumb]').forEach(i => { const b = bottle(i.dataset.thumb); if (b) thumb(i, b); });
const chip = (act, id, label, on) => `<button class="chip" data-act="${act}" data-id="${esc(id)}" aria-pressed="${!!on}">${esc(label)}</button>`;
const search = ph => `<input type="search" id="q" placeholder="${ph}" aria-label="${ph}" value="${esc(ui.q[ui.tab] || '')}">`;
const options = (list, sel) => list.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('');
const ingOptions = sel => D.GROUPS.map(([g, l]) => `<optgroup label="${l}">${options(A.ings.filter(i => i.g === g).sort((a, b) => a.l.localeCompare(b.l, 'de')).map(i => [i.id, i.l]), sel)}</optgroup>`).join('');
const save = p => p.catch(() => { /* Meldung kommt aus dem Speicher */ });

// ---------- Seiten ----------
function render() {
  if (!ready) return; derive();
  $('#title').textContent = TITLES[ui.tab]; $('#fab').hidden = ui.tab === 'trinkbuch' || (ui.tab === 'regal' && !A.bottles.length);
  document.querySelectorAll('#tabs button').forEach(b => b.dataset.id === ui.tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  const m = $('#main'); if (m.dataset.tab !== ui.tab || !$('#body')) { m.dataset.tab = ui.tab; m.innerHTML = `${ui.tab === 'trinkbuch' || ui.tab === 'leute' ? '' : `<div class="tools">${search({ regal: 'Flasche suchen', cocktails: 'Cocktail oder Zutat suchen', zutaten: 'Zutat suchen' }[ui.tab])}</div>`}<div id="body"></div>`; }
  const sc = [...document.querySelectorAll('#body .chips')].map(c => c.scrollLeft);
  $('#body').innerHTML = PAGES[ui.tab](); if ($('.tools')) $('.tools').hidden = ui.tab === 'regal' && !A.bottles.length;
  document.querySelectorAll('#body .chips').forEach((c, i) => { c.scrollLeft = sc[i] || 0; }); fillRow(); paint(m); empties();
}
function fillRow() { const g = $('.boards'); if (!g) return; g.querySelectorAll('.pad').forEach(p => p.remove()); const n = getComputedStyle(g).gridTemplateColumns.split(' ').length, k = g.children.length; for (let i = k; i % n; i++) g.insertAdjacentHTML('beforeend', '<span class="bot pad"></span>'); }
addEventListener('resize', fillRow);
function empties() { document.querySelectorAll('img[data-demo]').forEach(i => { const [n, ml] = D.DEMO[+i.dataset.demo]; thumb(i, { ...D.TEMPLATES.find(t => t.name === n), ml }); }); }

const PAGES = {
  regal() {
    if (!A.bottles.length) return `<div class="shelf"><div class="empty"><div class="trio">${[0, 1, 3].map(i => `<img data-demo="${i}" alt="">`).join('')}</div><div class="plank"></div><h2>Dein Regal ist noch leer</h2><p>Erfasse deine erste Flasche. Aus gut ${Math.floor(D.TEMPLATES.length / 10) * 10} Vorlagen sind Form, Farbe und Volumenprozent schon ausgefüllt.</p><div class="row"><button class="btn" data-act="add">Flasche erfassen</button><button class="btn ghost" data-act="demo">Mit Beispielen ausprobieren</button></div></div></div>`;
    const G = Object.fromEntries(D.GROUPS), ord = D.GROUPS.map(g => g[0]), grp = b => A.index.get(b.ing)?.g || 'other';
    let v = A.bottles.filter(b => (ui.empties ? b.gone || b.ml <= 0 : !b.gone && b.ml > 0) && (!ui.grp || grp(b) === ui.grp) && hit(ui.q.regal, b.name, ingName(b.ing), b.note));
    const name = (a, b) => a.name.localeCompare(b.name, 'de');
    v.sort({ group: (a, b) => ord.indexOf(grp(a)) - ord.indexOf(grp(b)) || ingName(a.ing).localeCompare(ingName(b.ing), 'de') || name(a, b), name, level: (a, b) => a.ml / a.size - b.ml / b.size, neu: (a, b) => (b.at || 0) - (a.at || 0) }[ui.sort] || name);
    const total = A.live.reduce((s, b) => s + b.ml, 0), mix = A.recipes.filter(r => A.cap.get(r.id).n > 0).length, used = ord.filter(g => A.bottles.some(b => grp(b) === g)), gone = A.bottles.length - A.live.length;
    return `<div class="sum"><span><b>${A.live.length}</b>${A.live.length === 1 ? 'Flasche' : 'Flaschen'}</span><span><b>${(total / 1000).toLocaleString('de-CH', { maximumFractionDigits: 1 })} l</b>Inhalt</span><span><b>${mix}</b>Cocktails möglich</span></div>
    <div class="chips" style="margin-bottom:12px">${chip('grp', '', 'Alle', !ui.grp && !ui.empties)}${used.map(g => chip('grp', g, G[g], ui.grp === g && !ui.empties)).join('')}${gone ? chip('empties', '', `Leere (${gone})`, ui.empties) : ''}</div>
    <div class="row" style="margin-bottom:12px"><select id="sort" aria-label="Sortierung" style="width:auto">${options([['group', 'Nach Art'], ['name', 'Nach Name'], ['level', 'Wenig Inhalt zuerst'], ['neu', 'Neueste zuerst']], ui.sort)}</select></div>
    ${v.length ? `<div class="shelf"><div class="boards">${v.map(b => `<button class="bot" data-act="bottle" data-id="${esc(b.id)}" aria-label="${esc(b.name)}, noch ${L.fmtCl(b.ml)}"><i></i>${img(b)}<span>${esc(b.name)}</span><em class="${b.ml / b.size < .2 ? 'low' : ''}">${L.fmtCl(b.ml)}</em></button>`).join('')}</div></div>` : '<p class="none">Keine Flasche passt zu dieser Auswahl.</p>'}`;
  },
  cocktails() {
    const f = ui.cf, liked = r => ui.who.every(id => { const p = person(id); return !p || (p.likes?.[r.id] ?? 0) >= 0; }) && (!ui.who.length || ui.who.some(id => (person(id)?.likes?.[r.id] ?? 0) > 0));
    const v = A.recipes.filter(r => { const c = A.cap.get(r.id); return (f === 'alle' || (f === 'jetzt' && c.n > 0) || (f === 'fast' && c.n === 0 && c.missing.length === 1) || (f === 'eigene' && r.own)) && liked(r) && hit(ui.q.cocktails, r.name, r.note, ...r.slots.map(s => ingName(s.ing))); });
    const cnt = k => A.recipes.filter(r => { const c = A.cap.get(r.id); return k === 'jetzt' ? c.n > 0 : k === 'fast' ? c.n === 0 && c.missing.length === 1 : r.own; }).length;
    return `<div class="chips">${chip('cf', 'alle', 'Alle', f === 'alle')}${chip('cf', 'jetzt', `Jetzt möglich (${cnt('jetzt')})`, f === 'jetzt')}${chip('cf', 'fast', `1 Zutat fehlt (${cnt('fast')})`, f === 'fast')}${chip('cf', 'eigene', `Eigene (${cnt('eigene')})`, f === 'eigene')}</div>
    ${A.people.length ? `<p class="mut" style="margin:12px 0 6px">Heute dabei: zeigt, was jemand mag und niemand ablehnt</p><div class="chips">${A.people.map(p => chip('who', p.id, p.name, ui.who.includes(p.id))).join('')}</div>` : ''}
    <div style="height:14px"></div>${v.length ? `<div class="grid2">${[v.filter((_, i) => i < Math.ceil(v.length / 2)), v.filter((_, i) => i >= Math.ceil(v.length / 2))].filter(c => c.length).map(c => `<div class="list" style="margin-bottom:12px">${c.map(rItem).join('')}</div>`).join('')}</div>` : `<p class="none">${f === 'eigene' ? 'Noch kein eigenes Rezept. Öffne einen Klassiker und tippe auf «Eigene Variante», oder lege mit dem Plus ein neues an.' : 'Kein Cocktail passt zu dieser Auswahl.'}</p>`}`;
  },
  zutaten() {
    const by = new Map(A.ings.map(i => [i.id, A.live.filter(b => b.ing === i.id)])), has = i => by.get(i.id).length || A.pantry.has(i.id), unlock = {};
    for (const r of A.recipes) { const c = A.cap.get(r.id); if (c.n === 0 && c.missing.length === 1) { const s = r.slots[c.missing[0]]; if (!A.live.some(b => L.satisfies(A.index, b.ing, s.ing))) unlock[s.ing] = (unlock[s.ing] || 0) + 1; } }
    const buy = i => A.pantryDocs.get(i.id)?.buy, f = ui.zf;
    const v = A.ings.filter(i => (f === 'alle' || (f === 'da' && has(i)) || (f === 'fehlt' && !has(i)) || (f === 'kaufen' && buy(i))) && hit(ui.q.zutaten, i.l));
    const best = Object.entries(unlock).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return `<div class="chips">${chip('zf', 'alle', 'Alle', f === 'alle')}${chip('zf', 'da', 'Vorhanden', f === 'da')}${chip('zf', 'fehlt', 'Fehlt', f === 'fehlt')}${chip('zf', 'kaufen', `Einkaufsliste (${A.ings.filter(buy).length})`, f === 'kaufen')}</div>
    ${best.length && f !== 'kaufen' && !ui.q.zutaten ? `<h2>Lohnt sich als Nächstes</h2><div class="bars list" style="padding:14px">${best.map(([id, n]) => `<div><span>${esc(ingName(id))}</span><s style="width:${n / best[0][1] * 100}%"></s><b>+${n}</b></div>`).join('')}<small>So viele Cocktails wären mit dieser Zutat zusätzlich möglich.</small></div>` : ''}
    ${v.length ? D.GROUPS.map(([g, l]) => { const x = v.filter(i => i.g === g).sort((a, b) => a.l.localeCompare(b.l, 'de')); return x.length ? `<h2>${l}</h2><div class="list">${x.map(i => { const bs = by.get(i.id); return `<div class="item"><button class="x" data-act="have" data-id="${esc(i.id)}" aria-label="${esc(i.l)} vorhanden" aria-pressed="${!!has(i)}" ${bs.length ? 'disabled' : ''} style="color:var(${has(i) ? '--ok' : '--line'})">${has(i) ? icon('M5 12l5 5 9-10') : '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>'}</button><div data-act="ing" data-id="${esc(i.id)}" role="button" tabindex="0"><b>${esc(i.l)}</b><small>${bs.length ? `${plural(bs.length, 'Flasche', 'Flaschen')}, ${L.fmtCl(bs.reduce((s, b) => s + b.ml, 0))}` : has(i) ? 'Vorhanden' : unlock[i.id] ? `Fehlt, würde ${plural(unlock[i.id], 'Cocktail', 'Cocktails')} möglich machen` : 'Fehlt'}</small></div><button class="x" data-act="buy" data-id="${esc(i.id)}" aria-label="${esc(i.l)} auf die Einkaufsliste" aria-pressed="${!!buy(i)}" style="${buy(i) ? 'color:var(--brass)' : ''}">${icon(CART)}</button></div>`; }).join('')}</div>` : ''; }).join('') : `<p class="none">${f === 'kaufen' ? 'Die Einkaufsliste ist leer. Mit dem Einkaufswagen neben einer Zutat kommt sie hierhin.' : 'Keine Zutat gefunden.'}</p>`}`;
  },
  leute() {
    if (!A.people.length) return '<div class="none"><p style="margin-bottom:18px">Trag ein, wer bei dir trinkt. Danach merkt sich die App Vorlieben und wer wann was hatte.</p><button class="btn" data-act="add">Person hinzufügen</button></div>';
    return `<div class="list">${A.people.map(p => { const d = drinksOf(p.id), fav = Object.entries(p.likes || {}).filter(([, v]) => v === 2).map(([id]) => recipe(id)?.name).filter(Boolean); return `<button class="item" data-act="person" data-id="${esc(p.id)}"><div><b>${esc(p.name)}</b><small>${fav.length ? 'Liebt ' + esc(fav.slice(0, 3).join(', ')) : 'Noch keine Lieblingsdrinks'}</small></div><span class="n">${L.fmtN(d.n)}<small><br>Drinks</small></span></button>`; }).join('')}</div>`;
  },
  trinkbuch() {
    if (!A.log.length) return '<p class="none">Noch nichts eingetragen. Öffne einen Cocktail und tippe auf «Mixen und eintragen», oder schenke direkt aus einer Flasche ein. Der Füllstand wird dabei abgezogen.</p>';
    const log = A.log.filter(e => !ui.lf || e.people?.some(p => p.id === ui.lf)), n = e => ui.lf ? e.people.find(p => p.id === ui.lf).n : e.n, gr = e => (e.g || 0) * (ui.lf && e.n ? n(e) / e.n : 1);
    const now = new Date(), months = [...Array(6)].map((_, i) => { const a = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1), b = new Date(now.getFullYear(), now.getMonth() - 4 + i, 1), x = log.filter(e => e.at >= a && e.at < b); return { l: a.toLocaleDateString('de-CH', { month: 'long' }), n: x.reduce((s, e) => s + n(e), 0), g: x.reduce((s, e) => s + gr(e), 0) }; }), mx = Math.max(1, ...months.map(m => m.n)), cur = months[5];
    const top = {}; log.forEach(e => { top[e.name] = (top[e.name] || 0) + n(e); }); const tl = Object.entries(top).sort((a, b) => b[1] - a[1]).slice(0, 5), days = {}; log.slice(0, 200).forEach(e => (days[new Date(e.at).toDateString()] ||= []).push(e));
    return `${A.people.length ? `<div class="chips">${chip('lf', '', 'Alle', !ui.lf)}${A.people.map(p => chip('lf', p.id, p.name, ui.lf === p.id)).join('')}</div>` : ''}
    <p class="big">${plural(L.fmtN(cur.n), 'Drink', 'Drinks').replace(/^1 Drinks/, '1 Drink')} im ${cur.l}</p><p class="mut">Etwa ${Math.round(cur.g)} g reiner Alkohol. Ein Standarddrink enthält rund 10 bis 12 g.</p>
    <div class="grid2"><section><h2>Letzte sechs Monate</h2><div class="bars">${months.map(m => `<div><span>${m.l}</span><s style="width:${m.n / mx * 100}%"></s><b>${L.fmtN(m.n)}</b></div>`).join('')}</div></section><section><h2>Am häufigsten</h2><div class="bars">${tl.map(([k, x]) => `<div><span>${esc(k)}</span><s style="width:${x / tl[0][1] * 100}%"></s><b>${L.fmtN(x)}</b></div>`).join('')}</div></section></div>
    ${Object.values(days).map(d => `<h2>${fmtDay(d[0].at)}</h2><div class="list">${d.map(logItem).join('')}</div>`).join('')}`;
  },
};
const rItem = r => {
  const c = A.cap.get(r.id), pl = L.plan(r, A.bottles, A.pantry, A.index), bs = [...new Set(pl.uses.map(u => u.id))].slice(0, 3).map(bottle);
  return `<button class="item" data-act="recipe" data-id="${esc(r.id)}"><div><b>${esc(r.name)}</b><small>${esc(r.slots.map(s => ingName(s.ing)).join(', '))}</small></div><span class="minis">${bs.map(b => img(b)).join('')}</span>${c.n > 0 ? `<span class="n">${capText(c)}<small><br>${c.n === 1 ? 'Drink' : 'Drinks'}</small></span>` : `<span class="no">${c.missing.length === 1 ? 'Fehlt: ' + esc(ingName(r.slots[c.missing[0]].ing)) : `${c.missing.length} fehlen`}</span>`}</button>`;
};
const logItem = e => `<div class="item"><div><b>${e.n !== 1 ? L.fmtN(e.n) + '× ' : ''}${esc(e.name)}</b><small>${fmtTime(e.at)}${e.people?.length ? ', ' + e.people.map(p => esc(person(p.id)?.name || p.name || 'Jemand') + (p.n !== 1 ? ` (${L.fmtN(p.n)})` : '')).join(', ') : ''}${e.g ? `, ${Math.round(e.g)} g Alkohol` : ''}</small></div><button class="x" data-act="dellog" data-id="${esc(e.id)}" aria-label="Eintrag löschen">${icon(TRASH)}</button></div>`;
const drinksOf = id => { const m = {}; let n = 0; for (const e of A.log) { const p = e.people?.find(p => p.id === id); if (p) { n += p.n; m[e.name] = (m[e.name] || 0) + p.n; } } return { n, top: Object.entries(m).sort((a, b) => b[1] - a[1]) }; };

// ---------- Einschenken und Trinkbuch ----------
async function pour({ name, recipe: rid, n, uses, people, at }) { // uses: [{id, ml}]
  const sum = new Map(); for (const u of uses) sum.set(u.id, (sum.get(u.id) || 0) + u.ml);
  const list = [...sum].map(([id, ml]) => ({ id, ml: Math.min(ml, bottle(id).ml), abv: bottle(id).abv })), who = people.map(id => ({ id, name: person(id).name, n: Math.round(n / people.length * 100) / 100 }));
  const entry = { id: S.uid(), at: at || Date.now(), name, n, uses: list, people: who, g: L.round1(L.grams(list)), ...(rid ? { recipe: rid } : {}), ...(list.some(u => bottle(u.id).demo) ? { demo: true } : {}) };
  const jobs = [S.put('log', entry), ...list.map(u => { const b = bottle(u.id); return S.put('bottles', { ...b, ml: Math.max(0, L.round1(b.ml - u.ml)), opened: b.opened || Date.now() }); })];
  toast(`${name} eingetragen`, 'Rückgängig', () => unpour(entry)); await save(Promise.all(jobs));
}
async function unpour(e) { const jobs = [S.del('log', e.id)]; for (const u of e.uses || []) { const b = S.get('bottles', u.id); if (b) jobs.push(S.put('bottles', { ...b, gone: false, ml: Math.min(b.size, L.round1(b.ml + u.ml)) })); } await save(Promise.all(jobs)); }

// ---------- Blätter ----------
const view = () => stack.at(-1);
function open(kind, arg, extra = {}) { stack.push({ kind, arg, ...extra }); draft = null; show(); }
function replace(kind, arg) { stack.pop(); open(kind, arg); }
function close() { stack = []; draft = null; $('#sheet').close(); }
function back() { stack.pop(); draft = null; stack.length ? show() : $('#sheet').close(); }
function show() {
  derive(); stage?.dispose(); stage = null; const v = view(), d = $('#sheet'), r = SHEETS[v.kind](v); if (!r) { back(); return; }
  $('#stitle').textContent = r.title; $('#sbody').innerHTML = r.html; $('#back').style.visibility = stack.length > 1 ? '' : 'hidden'; if (!d.open) d.showModal(); d.scrollTop = 0; r.after?.(); paint(d); v.form = r.form;
}
function refresh() { // nach Datenänderung: Formulare in Ruhe lassen, 3D-Ansicht weiterlaufen lassen
  const v = view(); if (!v || v.form) return; const d = $('#sheet'), y = d.scrollTop, r = SHEETS[v.kind](v); if (!r) { back(); return; }
  if (stage && v.kind === 'bottle') { const t = document.createElement('div'); t.innerHTML = r.html; $('#bt').replaceWith($('#bt', t)); const b = bottle(v.arg); stage.set(b.ml); mark(b.ml); } else { $('#sbody').innerHTML = r.html; r.after?.(); }
  paint(d); d.scrollTop = y;
}
$('#sheet').addEventListener('close', () => { stage?.dispose(); stage = null; stack = []; draft = null; document.body.append($('#toast')); });
$('#sheet').addEventListener('cancel', e => { if (e.target.id !== 'sheet') return; e.preventDefault(); back(); });
$('#sheet').addEventListener('click', e => { if (e.target.id === 'sheet' && !view()?.form) close(); });
const mark = ml => { const m = $('#mark'), b = bottle(view().arg); if (!m || !stage) return; m.style.top = stage.y(Math.min(1, ml / b.size)) + 'px'; $('span', m).textContent = L.fmtCl(ml); };
const whoChips = v => A.people.length ? `<div class="chips wrap" style="margin-top:12px">${A.people.map(p => chip('vwho', p.id, p.name, v.who?.includes(p.id))).join('')}</div>` : '';

const SHEETS = {
  bottle(v) {
    const b = bottle(v.arg); if (!b) return null; const pct = Math.round(b.ml / b.size * 100);
    const uses = A.recipes.map(r => { const i = r.slots.findIndex(s => L.satisfies(A.index, b.ing, s.ing) && (!s.bottle || s.bottle === b.id) && L.slotMl(s) > 0); if (i < 0) return null; return { r, only: L.perBottle(r.slots[i], b), c: L.capacity(r, A.bottles, A.pantry, A.index, { [i]: b.id }) }; }).filter(Boolean).sort((x, y) => (y.c.n > 0) - (x.c.n > 0) || y.r.own - x.r.own || x.c.missing.length - y.c.missing.length || y.c.n - x.c.n);
    return { title: b.name, html: `<div class="stage" id="stage"><div class="scale" id="scale"></div></div><div id="bt">
      <p class="big">Noch ${L.fmtCl(b.ml)}</p><p class="mut">${pct} % von ${L.fmtCl(b.size)}, ${esc(ingName(b.ing))}${b.abv ? `, ${b.abv.toLocaleString('de-CH')} % Vol.` : ''}${b.demo ? ', Beispiel' : ''}</p>
      <div class="sect"><h3>Einschenken</h3>${whoChips(v)}<div class="row" style="margin-top:12px">${[2, 4, 6].map(c => `<button class="btn" data-act="pour" data-id="${c * 10}" ${b.ml < c * 10 ? 'disabled' : ''}>${c} cl</button>`).join('')}<input id="pml" inputmode="decimal" placeholder="cl" aria-label="Andere Menge in cl" style="width:76px"><button class="btn ghost" data-act="pourx">Einschenken</button></div></div>
      <div class="sect"><label class="lab" for="lvl"><h3>Stand von Hand setzen</h3></label><input type="range" id="lvl" min="0" max="${b.size}" step="5" value="${b.ml}"><small>Zum Abgleichen mit der echten Flasche. Wird nicht als getrunken gezählt.</small></div>
      <h2>Reicht noch für</h2>${uses.length ? `<div class="list">${uses.slice(0, v.all ? 99 : 8).map(({ r, only, c }) => `<button class="item" data-act="recipe" data-id="${esc(r.id)}"><div><b>${esc(r.name)}</b><small>${c.n > 0 ? (c.n < only && c.limit != null ? `Begrenzt durch ${esc(ingName(r.slots[c.limit].ing))}` : 'Alles da') : only < 1 ? 'Zu wenig in dieser Flasche' : 'Fehlt: ' + esc(c.missing.map(i => ingName(r.slots[i].ing)).join(', '))}</small></div>${c.n > 0 ? `<span class="n">${capText(c)}<small><br>${c.n === 1 ? 'Drink' : 'Drinks'}</small></span>` : ''}</button>`).join('')}${uses.length > 8 && !v.all ? `<button class="item" data-act="all"><div><b>Alle ${uses.length} anzeigen</b></div></button>` : ''}</div>` : '<p class="mut">Noch kein Rezept mit dieser Zutat.</p>'}
      ${b.note || b.price || b.bought || b.opened ? `<h2>Angaben</h2><p>${[b.price ? `CHF ${b.price.toFixed(2)}, das sind CHF ${(b.price / b.size * 40).toFixed(2)} pro 4 cl` : '', b.bought ? 'Gekauft am ' + new Date(b.bought + 'T12:00').toLocaleDateString('de-CH') : '', b.opened ? 'Offen seit ' + new Date(b.opened).toLocaleDateString('de-CH') : '', esc(b.note)].filter(Boolean).join('<br>')}</p>` : ''}
      <div class="row" style="margin-top:20px"><button class="btn ghost" data-act="editbottle">Bearbeiten</button><button class="btn ghost" data-act="again">Neue Flasche davon</button><button class="btn bad" data-act="delbottle">Löschen</button></div></div>`,
    after() {
      stage = new Stage($('#stage'), b, y => { const st = b.size > 400 ? 100 : b.size > 160 ? 50 : 20; let h = ''; for (let m = st; m <= b.size; m += st) { const big = m % (st * 2) === 0; h += `<u class="${big ? 'maj' : ''}" style="top:${y(m / b.size).toFixed(1)}px">${big ? `<span>${m / 10}</span>` : ''}</u>`; } $('#scale').innerHTML = h + '<strong id="mark"><span></span></strong>'; mark(bottle(b.id)?.ml ?? b.ml); });
    } };
  },
  recipe(v) {
    const r = recipe(v.arg); if (!r) return null; v.picks ||= {}; const n = v.n ||= 1; v.who ||= [];
    for (const [i, id] of Object.entries(v.picks)) if (!bottle(id)) delete v.picks[i];
    const c = L.capacity(r, A.bottles, A.pantry, A.index, v.picks), p = L.plan(r, A.bottles, A.pantry, A.index, n, v.picks), base = r.base && recipe(r.base), vars = A.recipes.filter(x => x.base === r.id);
    const g = L.grams(p.uses.map(u => ({ ml: u.ml, abv: bottle(u.id).abv }))) / n, cnt = A.log.filter(e => e.recipe === r.id).reduce((s, e) => s + e.n, 0);
    const row = (s, i) => {
      const bs = L.bottlesFor(s, A.bottles, A.index), u = p.uses.find(u => u.slot === i), ch = v.picks[i] || s.bottle || '', miss = p.missing.includes(i), own = bs.length > 0, b0 = u ? bottle(u.id) : bs.find(b => b.id === ch) || (own ? bs[0] : null), pan = A.pantry.has(s.ing);
      const per = b => L.slotMl(s) ? `reicht für ${L.perBottle(s, b)}` : 'vorhanden', diff = base ? diffText(base, s) : '';
      return `<div class="slot">${b0 ? img(b0) : `<i class="${pan ? 'have' : ''}"></i>`}<div><b>${esc(ingName(s.ing))}</b>${s.opt ? ' <small>nach Wunsch</small>' : ''}${diff ? `<br><small>${esc(diff)}</small>` : ''}</div><span class="q">${amount({ ...s, n: s.n * n })}</span>
      ${own ? `<div class="s ${miss ? 'miss' : ''}">${bs.length > 1 ? `<select data-pick="${i}" aria-label="Flasche für ${esc(ingName(s.ing))}">${options([['', `Automatisch: ${b0.name}`], ...bs.map(b => [b.id, `${b.name}, ${per(b)}`])], ch)}</select>` : `${esc(b0.name)}, noch ${L.fmtCl(b0.ml)}, ${per(b0)}`}${miss ? ` Zu wenig für ${plural(n, 'Drink', 'Drinks')}.` : ''}</div>` : pan ? '<div class="s">Vorhanden</div>' : `<div class="s ${s.opt ? '' : 'miss'}">${s.bottle && !bottle(s.bottle) ? 'Die gewählte Flasche ist nicht mehr da. ' : ''}Fehlt <button class="chip" data-act="have" data-id="${esc(s.ing)}">Habe ich</button> <button class="chip" data-act="buy" data-id="${esc(s.ing)}" aria-pressed="${!!A.pantryDocs.get(s.ing)?.buy}">Einkaufsliste</button></div>`}</div>`; };
    return { title: r.name, html: `<p class="big">${c.n > 0 ? (c.n === Infinity ? 'Alles vorhanden' : `Reicht noch für ${c.n >= 99 ? '99 und mehr' : c.n} ${c.n === 1 ? 'Drink' : 'Drinks'}`) : 'Noch nicht möglich'}</p>
      <p class="mut">${c.n > 0 && c.limit != null ? `Zuerst ausgehen wird: ${esc(ingName(r.slots[c.limit].ing))}. ` : ''}${esc([r.glass, r.method].filter(Boolean).join(', '))}${g ? `, etwa ${Math.round(g)} g Alkohol pro Drink` : ''}</p>
      ${r.own ? `<p class="mut">${r.sig ? 'Signature-Cocktail' : 'Eigenes Rezept'}${base ? `, Variante von <button class="chip" data-act="recipe" data-id="${esc(base.id)}">${esc(base.name)}</button>` : ''}</p>` : ''}
      <div class="sect"><div class="row"><h3 style="flex:1">Zutaten</h3><span class="step"><button data-act="less" aria-label="Weniger Drinks">−</button><b>${n}</b><button data-act="more" aria-label="Mehr Drinks">+</button></span></div>${r.slots.map(row).join('')}</div>
      <div class="sect"><h3>Für wen?</h3>${A.people.length ? whoChips(v) + (v.who.length && v.who.length !== n ? `<p class="mut" style="margin-top:8px">Je ${L.fmtN(n / v.who.length)} Drinks</p>` : '') : '<p class="mut">Leute kannst du im Bereich «Leute» anlegen.</p>'}<label class="lab" style="margin-top:12px">Zeitpunkt, leer heisst jetzt<input type="datetime-local" id="mixat" max="${localIso(Date.now() + 864e5)}" value="${esc(v.at || '')}"></label><button class="btn wide" style="margin-top:12px" data-act="mix" ${p.ok ? '' : 'disabled'}>${n === 1 ? 'Mixen und eintragen' : `${n} Drinks mixen und eintragen`}</button></div>
      ${r.steps || r.garnish ? `<h2>Zubereitung</h2><p class="lead">${esc(r.steps)}</p>${r.garnish ? `<p style="margin-top:6px">Garnitur: ${esc(r.garnish)}</p>` : ''}` : ''}${r.note ? `<h2>Notiz</h2><p>${esc(r.note)}</p>` : ''}
      ${A.people.length ? `<h2>Wer mag ihn?</h2><div class="chips wrap">${A.people.map(p => likeChip(p.id, r.id, p.name, p.likes?.[r.id])).join('')}</div><small>Antippen wechselt zwischen mag, liebt, mag nicht und offen.</small>` : ''}
      ${vars.length ? `<h2>Eigene Varianten</h2><div class="list">${vars.map(rItem).join('')}</div>` : ''}${cnt ? `<p class="mut" style="margin-top:16px">Bisher ${L.fmtN(cnt)}-mal gemixt.</p>` : ''}
      <div class="row" style="margin-top:20px"><button class="btn ghost" data-act="variant">Eigene Variante</button>${r.own ? '<button class="btn ghost" data-act="editrecipe">Bearbeiten</button><button class="btn bad" data-act="delrecipe">Löschen</button>' : ''}</div>` };
  },
  ing(v) {
    const i = A.index.get(v.arg); if (!i) return null; const rs = A.recipes.filter(r => r.slots.some(s => L.satisfies(A.index, i.id, s.ing) || s.ing === i.id)), bs = A.live.filter(b => L.satisfies(A.index, b.ing, i.id));
    return { title: i.l, html: `${i.p ? `<p class="mut">Zählt auch als ${esc(ingName(i.p))}.</p>` : ''}${bs.length ? `<h2>Im Regal</h2><div class="list">${bs.map(b => `<button class="item" data-act="bottle" data-id="${esc(b.id)}"><span class="minis">${img(b)}</span><div><b>${esc(b.name)}</b></div><span class="n">${L.fmtCl(b.ml)}</span></button>`).join('')}</div>` : ''}<h2>${plural(rs.length, 'Cocktail', 'Cocktails')} damit</h2>${rs.length ? `<div class="list">${rs.map(rItem).join('')}</div>` : ''}${i.own ? '<div class="row" style="margin-top:20px"><button class="btn bad" data-act="deling">Zutat löschen</button></div>' : ''}` };
  },
  person(v) {
    const p = person(v.arg); if (!p) return null; const d = drinksOf(p.id), lk = Object.entries(p.likes || {}).filter(([id, x]) => x && recipe(id)).sort((a, b) => b[1] - a[1]), ev = A.log.filter(e => e.people?.some(x => x.id === p.id)).slice(0, 20);
    const poss = lk.filter(([id, x]) => x > 0 && A.cap.get(id).n > 0);
    return { title: p.name, html: `<p class="big">${L.fmtN(d.n)} ${d.n === 1 ? 'Drink' : 'Drinks'} bisher</p>${p.note ? `<p class="mut">${esc(p.note)}</p>` : ''}${poss.length ? `<h2>Kannst du jetzt mixen</h2><div class="list">${poss.map(([id]) => rItem(recipe(id))).join('')}</div>` : ''}
      <h2>Vorlieben</h2>${lk.length ? `<div class="chips wrap">${lk.map(([id, x]) => likeChip(p.id, id, recipe(id).name, x)).join('')}</div>` : '<p class="mut">Noch nichts notiert.</p>'}<select data-addlike="${esc(p.id)}" aria-label="Cocktail hinzufügen" style="margin-top:12px">${options([['', 'Cocktail hinzufügen …'], ...A.recipes.filter(r => !p.likes?.[r.id]).map(r => [r.id, r.name])], '')}</select>
      ${d.top.length ? `<h2>Am häufigsten</h2><div class="bars">${d.top.slice(0, 5).map(([k, x]) => `<div><span>${esc(k)}</span><s style="width:${x / d.top[0][1] * 100}%"></s><b>${L.fmtN(x)}</b></div>`).join('')}</div>` : ''}${ev.length ? `<h2>Zuletzt</h2><div class="list">${ev.map(e => logItem(e).replace(`<small>`, `<small>${fmtDay(e.at)}, `)).join('')}</div>` : ''}
      <div class="row" style="margin-top:20px"><button class="btn ghost" data-act="editperson">Bearbeiten</button><button class="btn bad" data-act="delperson">Löschen</button></div>` };
  },
  settings() {
    const demo = A.bottles.some(b => b.demo);
    return { title: 'Einstellungen', html: `<h2>Speicher</h2><p>${S.kind === 'cloud' ? 'Deine Daten liegen in deinem Claude-Konto und sind auf allen Geräten gleich, auf denen du angemeldet bist.' : 'Deine Daten liegen nur in diesem Browser auf diesem Gerät.'}</p>
      <h2>Sicherung</h2><p class="mut">Alle Flaschen, eigenen Rezepte, Leute und Einträge in einer Datei. Etikettfotos sind ${S.kind === 'cloud' ? 'nicht dabei' : 'dabei'}.</p><div class="row" style="margin-top:12px"><button class="btn" data-act="export">Sicherung speichern</button></div><label class="lab" style="margin-top:14px">Sicherung einlesen<input type="file" id="imp" accept="application/json,.json"></label>
      ${demo ? '<h2>Beispiele</h2><button class="btn ghost" data-act="undemo">Beispiele entfernen</button>' : A.bottles.length ? '' : '<h2>Beispiele</h2><button class="btn ghost" data-act="demo">Beispielregal laden</button>'}
      <h2>Rezepte und Vorlagen</h2><p class="mut">${D.RECIPES.length} klassische Rezepte sind fest dabei. Mengen, Alkoholgehalt und Flaschenformen der Vorlagen sind Richtwerte und je nach Abfüllung verschieden. Beim Erfassen lässt sich alles anpassen.</p>` };
  },
  // Formulare: draft ist die Quelle, damit nach einem Neuladen nichts verloren geht
  fbottle(v) {
    const o = v.arg && bottle(v.arg); if (!draft) draft = o ? { ...o, size: L.round1(o.size / 10), ml: L.round1(o.ml / 10) } : { name: '', ing: 'gin', size: 70, ml: 70, abv: 40, shape: 'round', glass: '#e4efee', liquid: '#dfeaea', label: '#f1ead6', cap: '#1b1d22', price: '', bought: '', note: '', photo: '', tq: '' };
    const d = draft, sw = (k, cs) => `<div class="sw">${(cs.some(c => c[0] === d[k]) ? cs : [[d[k], 'Eigene'], ...cs]).map(([c, l]) => `<label title="${esc(l)}"><input type="radio" name="${k}" value="${esc(c)}" aria-label="${esc(l)}" ${c === d[k] ? 'checked' : ''}><span style="background:${/^#[0-9a-f]{6}$/i.test(c) ? c : '#ccc'}"></span></label>`).join('')}</div>`;
    return { title: o ? 'Flasche bearbeiten' : 'Neue Flasche', form: true, html: `<form id="form" data-form="bottle">
      ${o ? '' : `<label class="lab">Vorlage suchen<input type="search" name="tq" value="${esc(d.tq)}" placeholder="z. B. Campari, Gin, Bourbon"></label><div class="list" id="tpl"></div>`}
      <div class="pv"><img id="pv" alt="Vorschau"><label class="lab" style="color:#fff">Name<input name="name" required maxlength="80" value="${esc(d.name)}"></label></div>
      <label class="lab">Zählt in Rezepten als<select name="ing">${ingOptions(d.ing)}</select></label>
      <div class="two"><label class="lab">Flaschengrösse in cl<input name="size" inputmode="decimal" required value="${esc(d.size)}"></label><label class="lab">Noch drin in cl<input name="ml" inputmode="decimal" required value="${esc(d.ml)}"></label><label class="lab">Alkohol in % Vol.<input name="abv" inputmode="decimal" value="${esc(d.abv)}"></label><label class="lab">Preis in CHF<input name="price" inputmode="decimal" value="${esc(d.price)}"></label></div>
      <label class="lab">Form<select name="shape">${options(D.SHAPES, d.shape)}</select></label><div class="lab">Glas${sw('glass', D.GLASS_COLORS)}</div><div class="lab">Inhalt${sw('liquid', D.LIQUID_COLORS)}</div>
      <div class="two"><label class="lab">Etikett<input type="color" name="label" value="${esc(d.label)}"></label><label class="lab">Verschluss<input type="color" name="cap" value="${esc(d.cap)}"></label></div>
      <label class="lab">Foto vom Etikett, kommt auf die 3D-Flasche<input type="file" id="photo" accept="image/*"></label>${d.photo ? '<button type="button" class="btn ghost" data-act="nophoto">Foto entfernen</button>' : ''}
      <label class="lab">Gekauft am<input type="date" name="bought" value="${esc(d.bought)}"></label><label class="lab">Notiz<textarea name="note" maxlength="1000">${esc(d.note)}</textarea></label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>`, after() { preview(); tpls(); } };
  },
  frecipe(v) {
    const o = v.arg && recipe(v.arg); if (!draft) { const c = o ? JSON.parse(JSON.stringify(o)) : { name: '', slots: [{ ing: 'gin', n: 4, u: 'cl' }], glass: 'Tumbler', method: 'Gerührt', garnish: '', steps: '', note: '', sig: true }; if (v.variant) { c.base = o.own && o.base ? o.base : o.id; delete c.id; c.name = `${o.name} ${'nach meiner Art'}`; c.sig = false; } delete c.builtin; delete c.own; draft = c; }
    const d = draft, U = Object.entries(D.UNIT_LABEL);
    return { title: v.variant ? 'Eigene Variante' : o ? 'Rezept bearbeiten' : 'Neues Rezept', form: true, html: `<form id="form" data-form="recipe"><label class="lab">Name<input name="name" required maxlength="80" value="${esc(d.name)}"></label>${d.base && recipe(d.base) ? `<p class="mut">Variante von ${esc(recipe(d.base).name)}. Das Original bleibt unverändert.</p>` : ''}
      <div><h3>Zutaten für einen Drink</h3>${d.slots.map((s, i) => { const bs = A.bottles.filter(b => !b.gone && L.satisfies(A.index, b.ing, s.ing)); return `<div class="edit"><select name="s${i}ing" aria-label="Zutat">${ingOptions(s.ing)}</select><button type="button" class="x" data-act="rmslot" data-id="${i}" aria-label="Zutat entfernen">${icon(TRASH)}</button><input name="s${i}n" inputmode="decimal" aria-label="Menge" value="${esc(s.n)}"><select name="s${i}u" aria-label="Einheit">${options(U, s.u)}</select><span></span>${bs.length ? `<select class="pin" name="s${i}bottle" aria-label="Bestimmte Flasche">${options([['', 'Jede passende Flasche'], ...bs.map(b => [b.id, 'Nur ' + b.name])], s.bottle || '')}</select>` : ''}<label class="chk"><input type="checkbox" name="s${i}opt" ${s.opt ? 'checked' : ''}>Darf fehlen</label></div>`; }).join('')}<button type="button" class="btn ghost" style="margin-top:12px" data-act="addslot">Zutat hinzufügen</button></div>
      <div class="two"><label class="lab">Glas<input name="glass" list="gl" value="${esc(d.glass)}"></label><label class="lab">Art<input name="method" list="me" value="${esc(d.method)}"></label></div><datalist id="gl">${D.GLASSES.map(g => `<option value="${g}">`).join('')}</datalist><datalist id="me">${D.METHODS.map(g => `<option value="${g}">`).join('')}</datalist>
      <label class="lab">Garnitur<input name="garnish" value="${esc(d.garnish)}"></label><label class="lab">Zubereitung<textarea name="steps" maxlength="3000">${esc(d.steps)}</textarea></label><label class="lab">Notiz<textarea name="note" maxlength="1000">${esc(d.note)}</textarea></label><label class="chk"><input type="checkbox" name="sig" ${d.sig ? 'checked' : ''}>Signature-Cocktail</label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>` };
  },
  fperson(v) { const o = v.arg && person(v.arg); draft ||= o ? { ...o } : { name: '', note: '', likes: {} }; return { title: o ? 'Person bearbeiten' : 'Neue Person', form: true, html: `<form id="form" data-form="person"><label class="lab">Name<input name="name" required maxlength="60" value="${esc(draft.name)}"></label><label class="lab">Notiz, z. B. Allergien oder «lieber herb»<textarea name="note" maxlength="500">${esc(draft.note)}</textarea></label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>` }; },
  fing() { draft ||= { l: '', g: 'mixer', p: '' }; return { title: 'Neue Zutat', form: true, html: `<form id="form" data-form="ing"><label class="lab">Name<input name="l" required maxlength="60" value="${esc(draft.l)}"></label><label class="lab">Gruppe<select name="g">${options(D.GROUPS, draft.g)}</select></label><label class="lab">Zählt auch als<select name="p"><option value="">Nichts anderes</option>${ingOptions(draft.p)}</select></label><p class="err" id="err" role="alert"></p><button class="btn wide">Speichern</button></form>` }; },
};
const LIKE = { 2: 'liebt', 1: 'mag', '-1': 'mag nicht' };
const likeChip = (p, r, label, v) => `<button class="chip like" data-act="like" data-id="${esc(p)}" data-r="${esc(r)}" data-v="${v || 0}" aria-label="${esc(label)}: ${LIKE[v] || 'offen'}">${esc(label)}${v ? ` <span aria-hidden="true">(${LIKE[v]})</span>` : ''}</button>`;
function diffText(base, s) { const o = base.slots.find(x => x.ing === s.ing); if (!o) return 'im Original nicht dabei'; return o.n === s.n && o.u === s.u ? '' : `im Original ${amount(o)}`; }

// ---------- Formulare ----------
function read() { // Eingaben in draft übernehmen
  const f = $('#form'); if (!f || !draft) return; for (const e of f.elements) { if (!e.name || (e.type === 'radio' && !e.checked)) continue; const v = e.type === 'checkbox' ? e.checked : e.value, m = e.name.match(/^s(\d+)(\w+)$/); if (m && f.dataset.form === 'recipe') { const s = draft.slots[m[1]]; if (s) s[m[2]] = v; } else draft[e.name] = v; }
}
function preview() { const i = $('#pv'); if (i) thumb(i, { ...draft, size: (L.num(draft.size) || 70) * 10, ml: (L.num(draft.ml) || 0) * 10, abv: L.num(draft.abv) || 0 }); }
function tpls() { const e = $('#tpl'); if (!e) return; const q = draft.tq || '', l = q.trim() ? D.TEMPLATES.filter(t => hit(q, t.name, ingName(t.ing))).slice(0, 6) : []; e.innerHTML = l.map(t => `<button type="button" class="item" data-act="tpl" data-id="${esc(t.name)}"><span class="minis"><img alt=""></span><div><b>${esc(t.name)}</b><small>${esc(ingName(t.ing))}, ${t.abv.toLocaleString('de-CH')} %</small></div></button>`).join('') || (q.trim() ? '<p class="none" style="padding:14px">Keine Vorlage. Trag die Flasche unten von Hand ein.</p>' : ''); e.querySelectorAll('img').forEach((i, k) => thumb(i, { ...l[k], ml: l[k].size })); }
const SUBMIT = {
  bottle(d) {
    const size = L.num(d.size), ml = L.num(d.ml), abv = d.abv === '' ? 0 : L.num(d.abv), price = d.price === '' || d.price == null ? null : L.num(d.price);
    if (!d.name.trim()) return 'Gib der Flasche einen Namen.'; if (!(size > 0 && size <= 1000)) return 'Die Flaschengrösse muss zwischen 0 und 1000 cl liegen.'; if (!(ml >= 0 && ml <= size)) return 'Der Inhalt muss zwischen 0 und der Flaschengrösse liegen.'; if (!(abv >= 0 && abv <= 96)) return 'Der Alkoholgehalt muss zwischen 0 und 96 % liegen.'; if (price !== null && !(price >= 0)) return 'Der Preis ist keine Zahl.';
    const { tq, ...o } = d, old = o.id && bottle(o.id); delete o.demo; const row = { ...o, name: d.name.trim(), size: L.round1(size * 10), ml: L.round1(ml * 10), abv, price, at: d.at || Date.now(), gone: false }; row.id ||= S.uid(); if (old?.photo && old.photo !== row.photo) save(S.dropPhoto(old.photo));
    save(S.put('bottles', row)); done('bottle', row.id);
  },
  recipe(d) {
    if (!d.name.trim()) return 'Gib dem Rezept einen Namen.'; if (!d.slots.length) return 'Ein Rezept braucht mindestens eine Zutat.'; const slots = [];
    for (const s of d.slots) { const n = L.num(s.n); if (!(n > 0)) return `Bei ${ingName(s.ing)} fehlt die Menge.`; const pin = s.bottle && bottle(s.bottle) && L.satisfies(A.index, bottle(s.bottle).ing, s.ing); slots.push({ ing: s.ing, n, u: s.u, ...(s.opt ? { opt: true } : {}), ...(pin ? { bottle: s.bottle } : {}) }); }
    const row = { ...d, name: d.name.trim(), slots, at: d.at || Date.now() }; row.id ||= S.uid(); save(S.put('recipes', row)); done('recipe', row.id);
  },
  person(d) { if (!d.name.trim()) return 'Gib einen Namen ein.'; const row = { ...d, name: d.name.trim() }; row.id ||= S.uid(); save(S.put('people', row)); done('person', row.id); },
  ing(d) { if (!d.l.trim()) return 'Gib der Zutat einen Namen.'; if (A.ings.some(i => norm(i.l) === norm(d.l.trim()))) return 'Diese Zutat gibt es schon.'; save(S.put('ingredients', { id: 'eigen-' + S.uid(), l: d.l.trim(), g: d.g, p: d.p || null, own: true })); close(); },
};
/** Nach dem Speichern zur Detailansicht; lag sie schon darunter, dorthin zurück. */
function done(kind, id) { stack.pop(); if (view()?.kind === kind && view().arg === id) { draft = null; show(); } else open(kind, id); }

// ---------- Aktionen ----------
const pantrySet = (id, ch) => { const o = { ...(A.pantryDocs.get(id) || { id }), ...ch }; delete o.demo; return save(o.have || o.buy ? S.put('pantry', o) : S.del('pantry', id)); };
const toggle = (l, id) => { const i = l.indexOf(id); i < 0 ? l.push(id) : l.splice(i, 1); };
const ACT = {
  tab(id) { ui.tab = id; saveUi(); scrollTo(0, 0); render(); }, settings() { if (ready) open('settings'); }, back, close,
  add() { open({ regal: 'fbottle', cocktails: 'frecipe', zutaten: 'fing', leute: 'fperson' }[ui.tab]); },
  grp(id) { ui.grp = id; ui.empties = false; render(); }, empties() { ui.empties = !ui.empties; render(); }, cf(id) { ui.cf = id; render(); }, zf(id) { ui.zf = id; render(); }, lf(id) { ui.lf = id; render(); }, who(id) { toggle(ui.who, id); render(); },
  bottle: id => open('bottle', id), recipe: id => open('recipe', id), ing: id => open('ing', id), person: id => open('person', id),
  have(id) { pantrySet(id, A.pantry.has(id) ? { have: false } : { have: true, buy: false }); }, buy(id) { pantrySet(id, { buy: !A.pantryDocs.get(id)?.buy }); },
  vwho(id) { const v = view(); v.who ||= []; toggle(v.who, id); if (v.kind === 'recipe' && v.who.length > v.n) v.n = v.who.length; refresh(); }, less() { const v = view(); v.n = Math.max(1, v.n - 1); refresh(); }, more() { const v = view(); v.n = Math.min(50, v.n + 1); refresh(); }, all() { view().all = true; refresh(); },
  pour(ml) { const b = bottle(view().arg); ml = +ml; if (!(ml > 0) || ml > b.ml) { toast('So viel ist nicht mehr drin.'); return; } pour({ name: b.name, n: 1, uses: [{ id: b.id, ml }], people: view().who || [] }); },
  pourx() { const x = L.num($('#pml').value); if (!(x > 0)) { toast('Gib eine Menge in cl ein.'); return; } ACT.pour(x * 10); },
  mix() { const v = view(), r = recipe(v.arg), p = L.plan(r, A.bottles, A.pantry, A.index, v.n, v.picks); if (!p.ok) return; const t = v.at ? new Date(v.at).getTime() : 0, n = v.n, who = v.who; v.n = 1; v.who = []; v.at = ''; pour({ name: r.name, recipe: r.id, n, uses: p.uses, people: who, at: t }); },
  async dellog(id) { const e = A.log.find(x => x.id === id); if (e && await ask(`«${e.name}» löschen? Die Menge kommt zurück in die Flasche.`)) unpour(e); },
  editbottle() { open('fbottle', view().arg); }, editrecipe() { open('frecipe', view().arg); }, editperson() { open('fperson', view().arg); }, variant() { open('frecipe', view().arg, { variant: true }); },
  again() { const { id, gone, opened, demo, price, bought, ...b } = bottle(view().arg); const n = { ...b, id: S.uid(), ml: b.size, at: Date.now() }; save(S.put('bottles', n)); replace('bottle', n.id); toast('Volle Flasche ins Regal gestellt'); },
  async delbottle() { const b = bottle(view().arg); if (!await ask(`${b.name} löschen? Einträge im Trinkbuch bleiben. Ist die Flasche nur leer, reicht es, den Stand auf 0 zu setzen.`)) return; if (b.photo && !A.bottles.some(x => x.id !== b.id && x.photo === b.photo)) save(S.dropPhoto(b.photo)); save(S.del('bottles', b.id)); },
  async delrecipe() { const r = recipe(view().arg); if (await ask(`${r.name} löschen?`)) save(S.del('recipes', r.id)); }, async delperson() { const p = person(view().arg); if (await ask(`${p.name} löschen? Einträge im Trinkbuch bleiben.`)) save(S.del('people', p.id)); },
  async deling() { const id = view().arg; if (A.bottles.some(b => b.ing === id) || A.recipes.some(r => r.slots.some(s => s.ing === id))) { toast('Wird noch von einer Flasche oder einem Rezept verwendet.'); return; } if (await ask('Zutat löschen?')) save(S.del('ingredients', id)); },
  like(id, el) { const p = person(id), r = el.dataset.r, nx = { 0: 1, 1: 2, 2: -1, '-1': 0 }[p.likes?.[r] || 0], likes = { ...(p.likes || {}) }; nx ? likes[r] = nx : delete likes[r]; save(S.put('people', { ...p, likes })); },
  tpl(n) { const t = D.TEMPLATES.find(t => t.name === n); read(); Object.assign(draft, t, { size: t.size / 10, ml: t.size / 10, tq: '' }); show(); }, addslot() { read(); draft.slots.push({ ing: 'lemon', n: 2, u: 'cl' }); reform(); }, rmslot(i) { read(); draft.slots.splice(+i, 1); reform(); }, nophoto() { read(); draft.photo = ''; reform(); },
  demo() { for (const [n, ml] of D.DEMO) save(S.put('bottles', { ...D.TEMPLATES.find(t => t.name === n), id: 'demo-' + norm(n).replace(/[^a-z0-9]+/g, '-'), ml, demo: true, at: Date.now() })); for (const id of D.DEMO_PANTRY) if (!A.pantryDocs.has(id)) save(S.put('pantry', { id, have: true, demo: true })); if ($('#sheet').open) close(); toast('Beispiele geladen. Entfernen kannst du sie in den Einstellungen.'); },
  async undemo() { if (!await ask('Alle Beispielflaschen und zugehörigen Einträge entfernen?', 'Entfernen')) return; for (const c of ['bottles', 'log', 'pantry']) for (const x of S.list(c)) if (x.demo) save(S.del(c, x.id)); close(); },
  async export() { const o = { app: 'schnapsregal', version: 1, date: new Date().toISOString() }; for (const c of S.COLLS) o[c] = S.list(c).map(x => S.kind === 'cloud' && c === 'bottles' ? { ...x, photo: '' } : x); const d = new Date(), p = x => String(x).padStart(2, '0'); try { await S.saveFile(`schnapsregal-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`, JSON.stringify(o, null, 1)); } catch (e) { if (e?.code !== 'declined') toast('Die Datei konnte nicht gespeichert werden.'); } },
  reload() { location.reload(); },
};
function reform() { const y = $('#sheet').scrollTop; show(); $('#sheet').scrollTop = y; }
async function importFile(f) {
  let o; try { o = JSON.parse(await f.text()); } catch { /* unten gemeldet */ } if (o?.app !== 'schnapsregal') { toast('Das ist keine Schnapsregal-Sicherung.'); return; }
  const ok = x => x && typeof x === 'object' && /^[\w-]{1,64}$/.test(x.id), rows = S.COLLS.flatMap(c => (Array.isArray(o[c]) ? o[c] : []).filter(ok).filter(x => c !== 'bottles' || (x.size > 0 && x.ml >= 0 && typeof x.name === 'string')).filter(x => !['recipes', 'people'].includes(c) || typeof x.name === 'string').filter(x => c !== 'recipes' || Array.isArray(x.slots)).filter(x => c !== 'ingredients' || typeof x.l === 'string').map(x => [c, x]));
  if (!await ask(`${rows.length} Einträge einlesen? Gleiche Einträge werden überschrieben, andere bleiben.`, 'Einlesen')) return;
  try { for (let i = 0; i < rows.length; i += 8) await Promise.all(rows.slice(i, i + 8).map(([c, x]) => { const e = c === 'bottles' && S.get(c, x.id); return S.put(c, e?.photo && !x.photo ? { ...x, photo: e.photo } : x); })); toast('Sicherung eingelesen'); } catch { /* gemeldet */ }
}

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled && (ready || b.dataset.act === 'reload')) ACT[b.dataset.act]?.(b.dataset.id, b); });
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role=button][data-act]')) { e.preventDefault(); e.target.click(); } });
document.addEventListener('input', e => {
  const t = e.target; if (t.id === 'q') { ui.q[ui.tab] = t.value; render(); } else if (t.id === 'lvl') { stage?.set(+t.value); mark(+t.value); } else if (t.id === 'mixat') view().at = t.value;
  else if (t.form?.id === 'form' && t.name) { read(); if (t.form.dataset.form === 'bottle') { if (t.name === 'tq') tpls(); else preview(); } }
});
document.addEventListener('change', async e => {
  const t = e.target; if (t.id === 'sort') { ui.sort = t.value; saveUi(); render(); }
  else if (t.id === 'lvl') { const b = bottle(view().arg), old = b.ml, ml = +t.value; if (ml === old) return; save(S.put('bottles', { ...b, ml, gone: false })); toast(`Stand auf ${L.fmtCl(ml)} gesetzt`, 'Rückgängig', () => { const x = S.get('bottles', b.id); if (x) save(S.put('bottles', { ...x, ml: old })); }); }
  else if (t.dataset.pick != null) { const v = view(); t.value ? v.picks[t.dataset.pick] = t.value : delete v.picks[t.dataset.pick]; refresh(); }
  else if (t.dataset.addlike) { const p = person(t.dataset.addlike); if (t.value) save(S.put('people', { ...p, likes: { ...(p.likes || {}), [t.value]: 1 } })); }
  else if (/^s\d+ing$/.test(t.name || '')) { read(); draft.slots[+t.name.match(/\d+/)[0]].bottle = ''; reform(); }
  else if (t.id === 'imp' && t.files[0]) { await importFile(t.files[0]); t.value = ''; }
  else if (t.id === 'photo' && t.files[0]) { const d = draft; try { toast('Foto wird vorbereitet …'); const url = await S.savePhoto(t.files[0]); if (draft === d) { read(); draft.photo = url; reform(); toast('Foto liegt auf dem Etikett'); } } catch (x) { console.warn(x); toast('Das Foto konnte nicht übernommen werden.'); } }
});
document.addEventListener('submit', e => { e.preventDefault(); const f = e.target; if (f.id !== 'form') return; read(); const m = SUBMIT[f.dataset.form](draft); if (m) $('#err').textContent = m; });

// ---------- Start ----------
const hot = window.claude?.hot;
hot?.snapshot?.(() => { if (view()?.form) read(); return { tab: ui.tab, stack: stack.map(({ kind, arg, n, who, at, picks, variant }) => ({ kind, arg, n, who, at, picks, variant })), draft }; });
let kept = null; const take = d => { kept = d || null; }; hot?.ready ? hot.ready(take) : take(hot?.data);
let queued = false; const changed = () => { if (queued) return; queued = true; queueMicrotask(() => { queued = false; render(); refresh(); }); };
try {
  await S.open(changed, () => toast('Speichern hat nicht geklappt. Bitte prüfe die Verbindung und versuche es nochmals.')); ready = true;
  if (kept?.tab in TITLES) ui.tab = kept.tab; render();
  if (kept?.stack?.length && kept.stack.every(v => SHEETS[v.kind])) { stack = kept.stack; draft = kept.draft || null; show(); }
} catch (e) { console.error(e); $('#main').innerHTML = `<div class="none"><p style="margin-bottom:16px">Das Regal konnte nicht geladen werden. ${esc(e.message)}</p><button class="btn" data-act="reload">Nochmals versuchen</button></div>`; }
