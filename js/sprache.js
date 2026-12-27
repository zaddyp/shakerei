// Sprachen. Die App ist auf Deutsch geschrieben; für Englisch und Französisch werden sichtbare Texte beim Einfügen ersetzt.
// texte.* enthält die Oberfläche, inhalt.* Drinks und Wissen. Schlüssel ist der deutsche Text. Zahlen stehen als «#», eingesetzte Namen als «{}».
export const LANGS = [['de', 'Deutsch'], ['en', 'English'], ['fr', 'Français']];
const LOCALE = { de: 'de-CH', en: 'en-GB', fr: 'fr-CH' }, NUM = /\d[\d.,:’'%]*\d%?|\d%?/g, ATTR = ['placeholder', 'aria-label', 'aria-valuetext', 'title', 'alt', 'label', 'data-ph'];
const known = l => LANGS.some(x => x[0] === l) ? l : '';
const guess = () => { for (const n of navigator.languages || [navigator.language || 'de']) { const l = known(String(n).slice(0, 2).toLowerCase()); if (l) return l; } return 'en'; };
let stored = ''; try { stored = known(localStorage.getItem('sr_lang')); } catch { /* ohne Merkhilfe */ }
export let lang = stored || (typeof navigator === 'undefined' ? 'de' : guess());
export const locale = () => LOCALE[lang];
let dict = null, rules = []; const seen = new WeakMap(), done = new Map(), miss = new Set();
const flat = s => s.replace(/\s+/g, ' ').trim();
const rx = p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), DIGIT = String.raw`(\d[\d.,:’'%]*\d%?|\d%?)`;
/** Muster mit Platzhaltern: {} steht für einen eingesetzten Text, # für eine Zahl */
const compile = d => Object.entries(d).filter(([k]) => k.includes('{}')).sort((a, b) => b[0].replace(/\{\}/g, '').length - a[0].replace(/\{\}/g, '').length).map(([k, v]) => [new RegExp('^' + k.split(/(\{\}|#)/).map(p => p === '{}' ? '(.+?)' : p === '#' ? DIGIT : rx(p)).join('') + '$'), k.match(/\{\}|#/g), v]);

/** Übersetzt einen Text; unbekannte Texte bleiben, wie sie sind. */
export function tr(text) {
  if (lang === 'de' || !dict || !text) return text;
  const s = flat(text); if (!/\p{L}/u.test(s)) return text;
  let out = done.get(s); if (out === undefined) { out = find(s); done.set(s, out); }
  if (out === null) return text;
  return text.match(/^\s*/)[0] + out + text.match(/\s*$/)[0];
}
function find(s, quiet) {
  if (dict[s] !== undefined) return dict[s];
  const nums = s.match(NUM) || [], key = s.replace(NUM, '#');
  if (nums.length && dict[key] !== undefined) { let i = 0; return dict[key].replace(/#/g, () => nums[i++] ?? ''); }
  for (const [re, kinds, v] of rules) { const m = s.match(re); if (!m) continue; const q = { '{}': [], '#': [] }; kinds.forEach((k, i) => q[k].push(k === '#' ? m[i + 1] : find(m[i + 1], true) ?? m[i + 1])); return v.replace(/\{\}|#/g, k => q[k].shift() ?? ''); }
  if (s.includes(', ') && !/[.?!]$|\. /.test(s)) { const l = s.split(', '), t = l.map(x => find(x, true)); if (t.some(x => x !== null)) return t.map((x, i) => x ?? l[i]).join(', '); } // Aufzählungen
  if (!quiet) miss.add(s); return null;
}
/** Was noch ohne Übersetzung ist (für die Prüfung beim Entwickeln) */
export const missing = () => [...miss];
const skip = el => el?.closest?.('script,style,[data-nt]');
function text(n) { if (skip(n.parentElement)) return; const cur = n.data, s = seen.get(n), src = s && s.out === cur ? s.src : cur, out = tr(src); if (out !== cur) n.data = out; seen.set(n, { src, out }); }
function attrs(el) { if (skip(el)) return; for (const a of ATTR) { const cur = el.getAttribute(a); if (cur === null) continue; const key = '_tr_' + a, s = el[key], src = s && s.out === cur ? s.src : cur, out = tr(src); el[key] = { src, out }; if (out !== cur) el.setAttribute(a, out); } }
function walk(root) {
  if (root.nodeType === 3) return text(root); if (root.nodeType !== 1) return; attrs(root);
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); while (w.nextNode()) w.currentNode.nodeType === 3 ? text(w.currentNode) : attrs(w.currentNode);
}
let watcher = null;
function watch() {
  watcher ||= new MutationObserver(l => { for (const m of l) { if (m.type === 'childList') m.addedNodes.forEach(walk); else if (m.type === 'characterData') text(m.target); else attrs(m.target); } });
  watcher.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
}
export async function setLang(l, keep = true) {
  l = known(l) || lang; const d = l === 'de' ? null : Object.assign({}, ...(await Promise.all([import(`./inhalt.${l}.js`), import(`./texte.${l}.js`)])).map(m => m.default));
  lang = l; dict = d; rules = d ? compile(d) : []; done.clear(); if (keep) try { localStorage.setItem('sr_lang', l); } catch { /* egal */ }
  document.documentElement.lang = LOCALE[l]; walk(document.body); if (l !== 'de' || watcher) watch();
}
