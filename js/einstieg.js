// Zugang zur App: Sprache, Bestimmungen, Icon wählen, Icon gestalten, App laden.
import * as G from './geraet.js';
import * as I from './symbol.js';
import { LANGS, lang, setLang } from './sprache.js';
import { BEDINGUNGEN, FASSUNG, STAND } from './texte.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = p => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
let H = null, steps = [], at = 0, end = null, other = '', saved = false, own = false; // H: { set(), save(änderungen), privacy(), backup(), hasData(), toast() }
const box = () => { let d = document.getElementById('gate'); if (!d) { d = document.createElement('dialog'); d.id = 'gate'; d.addEventListener('cancel', e => e.preventDefault()); document.body.append(d); } return d; };
const icon = () => I.svgUrl(I.appSvg(H.set().icon || {}, H.name()));
export const TITLE = { sprache: 'Sprache', recht: 'Bestimmungen', wahl: 'Dein Icon', icon: 'Icon gestalten', laden: 'App laden', fertig: 'Wechsle in die App' };
/** Bedienelemente für das Icon, auch unter «Mehr» verwendet */
export function designer(c, name, ph) {
  const sw = (k, l, f) => `<div class="icons">${l.map(x => `<button type="button" data-act="seticon" data-id="${k}:${x[0]}" aria-pressed="${c[k] === x[0]}" aria-label="${x[1]}" title="${x[1]}">${f(x)}</button>`).join('')}</div>`;
  return `<label class="lab">Name der App<input id="appname" maxlength="24" autocomplete="off" value="${esc(name)}" placeholder="${esc(ph)}"></label>
    <h2>Symbol</h2>${sw('sym', I.SYM, x => `<img src="${I.svgUrl(I.appSvg({ ...c, lab: 'none', oben: '', sym: x[0] }, name || ph))}" alt="">`)}
    <h2>Hintergrund</h2>${sw('bg', I.BG, x => `<i style="background:linear-gradient(135deg,${x[2]},${x[3]})"></i>`)}
    <h2>Farbe des Symbols</h2>${sw('fg', I.FG, x => x[2] ? `<i style="background:${x[2]}"></i>` : '<i class="auto">A</i>')}
    <h2>Beschriftung</h2><div class="seg three3">${I.LABEL.map(([v, l]) => `<button type="button" data-act="seticon" data-id="lab:${v}" aria-pressed="${c.lab === v}">${l}</button>`).join('')}</div>${c.lab === 'eigen' ? `<input id="icontxt" maxlength="16" aria-label="Eigener Text" style="margin-top:10px" value="${esc(c.txt)}">` : ''}
    <label class="lab" style="margin-top:14px">Text über dem Symbol (freiwillig)<input id="iconoben" maxlength="16" autocomplete="off" value="${esc(c.oben)}"></label>`;
}
const stepsHtml = l => `<ol class="how">${l.map(([s, t]) => `<li><span class="ic">${ic(G.SIGN[s])}</span><span>${t}</span></li>`).join('')}</ol>`;
const DEV = [['ios', 'iPhone'], ['ipad', 'iPad'], ['android', 'Android'], ['windows', 'Windows'], ['mac', 'Mac'], ['linux', 'Linux']];
/** Anleitung für das erkannte Gerät, darunter alle anderen */
export function guide() {
  const d = G.detect(), g = G.guideFor(d), sel = other || d.os, l = G.GUIDE[sel === 'ipad' ? 'ios' : sel];
  return `${d.app ? `<div class="hint1">${ic(G.SIGN.compass)}<p>Du bist im Browser einer anderen App. Dort lässt sich nichts installieren. Kopiere die Adresse und öffne sie in ${d.os === 'android' ? 'Chrome' : 'Safari'}.</p></div><button type="button" class="btn wide" data-act="gcopy">Adresse kopieren</button>` : ''}
    <p class="dev"><span>Erkannt</span><b data-nt>${d.name}</b></p>${G.canPrompt() ? '<p>Dein Browser kann die App direkt installieren. Ein Tipp genügt.</p><button type="button" class="btn wide" data-act="ginstall">Jetzt installieren</button>' : stepsHtml(g[2])}
    ${(d.os === 'ios' || d.os === 'ipad') && !d.app && !G.canPrompt() ? '<p class="mut">Siehst du unten einen Kompass, tippe zuerst darauf. Dann öffnet sich die Seite richtig in Safari.</p>' : ''}
    <details class="doc" ${other ? 'open' : ''}><summary>Anderes Gerät oder anderer Browser</summary><div class="chips">${DEV.map(([k, t]) => `<button type="button" class="chip" data-act="gdev" data-id="${k}" aria-pressed="${sel === k}">${t}</button>`).join('')}</div>${l.map(x => `<h3>${x[1]}</h3>${stepsHtml(x[2])}`).join('')}<button type="button" class="btn ghost" data-act="gcopy">Adresse kopieren</button></details>`;
}
const move = () => H.hasData() && (G.inClaude || /ios|ipad/.test(G.detect().os)) ? `<div class="sect"><b>Deine Flaschen mitnehmen</b><p>Die installierte App hat einen eigenen Speicher. Speichere hier eine Sicherung und lies sie dort beim ersten Start ein.</p><button type="button" class="btn ghost" style="margin-top:10px" data-act="gbackup">${saved ? 'Sicherung gespeichert' : 'Sicherung speichern'}</button></div>` : '';
const V = {
  sprache: () => [`<img class="appic big1" src="${icon()}" alt=""><h2 class="gt">Willkommen</h2><p class="mut c" data-nt>Wähle deine Sprache<br>Choose your language<br>Choisis ta langue</p><div class="langs">${LANGS.map(([k, t]) => `<button type="button" data-act="glang" data-id="${k}" aria-pressed="${k === lang}" lang="${k}" data-nt>${t}</button>`).join('')}</div>`, 'Weiter', 'gnext'],
  recht: () => [`<h2 class="gt">Bestimmungen</h2><p>Kurz und ohne Kleingedrucktes. Mit «Akzeptieren» stimmst du zu und bestätigst, dass du 18 Jahre alt bist.</p>${BEDINGUNGEN.map(([t, l]) => `<h3>${t}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}<details class="doc"><summary>Datenschutz</summary><ul>${H.privacy().map(x => `<li>${x}</li>`).join('')}</ul></details><p class="mut">${STAND}</p>`, 'Akzeptieren', 'gterms'],
  wahl: () => [`<h2 class="gt">Welches Icon möchtest du?</h2><p>So liegt die App auf deinem Gerät. Beides kannst du später ändern.</p><div class="pick"><button type="button" data-act="gpick" data-id="std" aria-pressed="${!own}"><img src="${I.svgUrl(I.appSvg({}, 'Shakerei'))}" alt=""><b>Standardicon</b><small>Martiniglas auf Petrol</small></button><button type="button" data-act="gpick" data-id="own" aria-pressed="${own}"><span class="mix">${[['shaker', 'bordeaux'], ['tiki', 'bernstein'], ['limette', 'basilikum'], ['coupette', 'violett']].map(([sym, bg]) => `<img src="${I.svgUrl(I.appSvg({ sym, bg, lab: 'none' }))}" alt="">`).join('')}</span><b>Eigenes Icon</b><small>Symbol, Farben und Name wählen</small></button></div>`, 'Weiter', 'gnext'],
  icon: () => [`<div class="phone"><img src="${icon()}" alt="Vorschau des Icons"><b data-nt>${esc(H.name())}</b></div>${designer({ ...I.DEFAULT, ...(H.set().icon || {}) }, H.set().name || '', 'Shakerei')}`, 'Weiter', 'gnext'],
  laden: () => {
    const top = `<div class="phone"><img src="${icon()}" alt=""><b data-nt>${esc(H.name())}</b></div><h2 class="gt">App laden</h2>`;
    if (G.inClaude) return [`${top}<p>Deine App zum Installieren liegt unter einer eigenen Adresse. Sprache, Zustimmung und Icon kommen mit, dort geht es direkt mit der Installation weiter.</p>${move()}<a class="btn wide" style="margin-top:14px" target="_blank" rel="noopener" href="${esc(G.WEB + '#' + hash('laden'))}">Weiter zur Installation</a><p class="mut">Öffnet sich die Seite nicht, kopiere die Adresse und füge sie in deinem Browser ein.</p><button type="button" class="btn ghost" data-act="gcopy">Adresse kopieren</button>`, 'Hier in Claude weiter', 'gend', true];
    return [`${top}${guide()}${move()}`, G.canPrompt() ? 'Im Browser weiter' : 'Ich habe installiert', G.canPrompt() ? 'gend' : 'gdone', G.canPrompt(), G.canPrompt() ? '' : '<button type="button" class="btn ghost" data-act="gend">Im Browser weiter</button>'];
  },
  fertig: () => { const o = G.detect().os; return [`<div class="phone"><img src="${icon()}" alt=""><b data-nt>${esc(H.name())}</b></div><h2 class="gt">Wechsle in die App</h2><p class="c">${{ ios: 'Schliesse den Browser und tippe auf dem Home-Bildschirm auf dein neues Icon.', ipad: 'Schliesse den Browser und tippe auf dem Home-Bildschirm auf dein neues Icon.', android: 'Tippe auf dem Startbildschirm oder in der App-Übersicht auf dein neues Icon.' }[o] || 'Die App öffnet sich in einem eigenen Fenster. Du findest sie auch im Startmenü oder im Dock.'}</p>${/ios|ipad/.test(o) ? '<p class="c mut">Erfasse deine Flaschen erst dort. Die App und der Browser teilen sich keinen Speicher.</p>' : ''}`, 'Doch im Browser weiter', 'gend', true, '<button type="button" class="btn ghost" data-act="gback">Zurück zur Anleitung</button>']; },
};
const hash = (g = '') => { const s = H.set(); return G.pack({ l: lang, t: s.terms || '', n: s.name || '', i: s.icon || null, g }); };
function draw(top) {
  const d = box(), k = steps[at], [html, next, act, soft, extra] = V[k](), main = steps.filter(x => x !== 'fertig'), sc = d.querySelector('.gb')?.scrollTop || 0;
  d.setAttribute('aria-label', TITLE[k]); drawn = JSON.stringify([k, H.set().icon]);
  d.innerHTML = `<div class="gh">${at && k !== 'fertig' ? `<button type="button" class="round" data-act="gback" aria-label="Zurück">${ic('M15 5l-7 7 7 7')}</button>` : '<span class="round0"></span>'}<div class="dots">${k === 'fertig' ? '' : main.map((_, i) => `<i class="${i <= at ? 'on' : ''}"></i>`).join('')}</div><span class="round0"></span></div><div class="gb g-${k}" tabindex="-1">${html}</div><div class="gf"><button type="button" class="btn wide ${soft ? 'ghost' : ''}" data-act="${act}">${next}</button>${extra || ''}</div>`;
  const b = d.querySelector('.gb'); b.scrollTop = top ? 0 : sc; if (!d.open) d.showModal(); if (top) b.focus({ preventScroll: true });
}
/** Neu zeichnen, wenn sich im Hintergrund etwas geändert hat */
let drawn = '';
export const redraw = () => {
  if (!end) return; const d = box(), k = JSON.stringify([steps[at], H.set().icon]);
  if (steps[at] === 'icon' && k === drawn) { d.querySelector('.phone img').src = icon(); d.querySelector('.phone b').textContent = H.name(); return; } // nur der Name: Knöpfe stehen lassen, sonst geht der nächste Tipp verloren
  if (steps[at] === 'icon' || steps[at] === 'laden') draw();
};
const publish = () => { if (G.inClaude) return Promise.resolve(); const h = hash(); if (steps[at] === 'laden' || steps[at] === 'fertig') history.replaceState(null, '', '#' + h); return G.identity(H.set().icon, H.name(), h, lang); };
async function go(i) { at = i; draw(true); if (steps[at] === 'laden') { await publish(); draw(); } }
function finish() { const f = end; end = null; box().close(); if (!G.inClaude && location.hash.includes('start=')) history.replaceState(null, '', location.pathname + location.search); H.save({ setup: 1 }); f?.(); }
export const open = () => !!end;
/** Startet den Ablauf bei einem Schritt und löst auf, wenn er durch ist. */
export function run(host, list, from) { H = host; steps = list; own = !!H.set().icon; other = ''; return new Promise(r => { end = r; go(Math.max(0, list.indexOf(from || list[0]))); }); }
async function copy() { const u = G.WEB + '#' + hash('laden'), url = G.inClaude || /github\.io$/.test(location.hostname) ? u : location.href; try { await navigator.clipboard.writeText(url); H.toast('Adresse kopiert'); } catch { const i = document.createElement('input'); i.value = url; i.readOnly = true; (box().querySelector('.gb') || document.body).append(i); i.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* von Hand */ } if (ok) { i.remove(); H.toast('Adresse kopiert'); } else H.toast('Bitte die Adresse unten markieren und kopieren.'); } }
export const ACTIONS = {
  async glang(l) { await setLang(l); H.save({ lang: l }); if (end) draw(); },
  gterms() { H.save({ terms: FASSUNG }); at + 1 < steps.length ? go(at + 1) : finish(); },
  gpick(v) { own = v === 'own'; draw(); },
  gnext() { let n = at + 1; if (steps[at] === 'sprache') H.save({ lang }); // auch ohne Tipp auf eine Sprache gilt die vorgewählte
    if (steps[at] === 'wahl' && !own) { if (H.set().icon) H.save({ icon: null }); n = steps.indexOf('laden'); } n < steps.length ? go(n) : finish(); },
  gback() { let n = at - 1; if (steps[at] === 'laden' && !own) n = steps.indexOf('wahl'); go(Math.max(0, n)); },
  gdev(k) { other = k; end ? draw() : H?.refresh?.(); },
  gend: finish, gdone() { H.save({ setup: 1 }); go(steps.indexOf('fertig')); },
  async gbackup() { if (await H.backup()) { saved = true; if (end) draw(); } },
  async ginstall() { try { if (await G.install()) { if (end) ACTIONS.gdone(); else H?.toast('App installiert'); } else { if (end) draw(); else H?.refresh?.(); } } catch (e) { console.warn(e); if (end) draw(); } },
  gcopy: copy,
};
export const useHost = h => { H = h; };
G.onInstall(w => { if (!H) return; if (w === 'control') { publish(); return; } if (w === 'done' && end && steps[at] === 'laden') { ACTIONS.gdone(); return; } if (end && steps[at] === 'laden') draw(); else if (!end) H.refresh?.(); });
