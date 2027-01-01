// Trinkbuch filtern: nach Jahr, Monat, Tag, Personen, Runde und Art. Reine Rechnung ohne DOM, getestet in test/v318.test.mjs.
import { beginn, schluss } from './runde.js';
/** jahr, monat (1 bis 12) und tag sind Zahlen oder ''. runde: '', 'ja', 'nein' oder die Kennung einer Runde */
export const leer = () => ({ jahr: '', monat: '', tag: '', leute: [], runde: '', art: '' });
export const ARTEN = [['cocktail', 'Cocktails'], ['bier', 'Bier'], ['wein', 'Wein'], ['moscato', 'Moscato d’Asti'], ['anderes', 'Anderes']];
const artVon = e => e.recipe ? 'cocktail' : ['bier', 'wein', 'moscato'].includes(e.art) ? e.art : 'anderes', in_ = (r, t) => t >= beginn(r) && t <= schluss(r), teile = t => { const d = new Date(t); return [d.getFullYear(), d.getMonth() + 1, d.getDate()]; };
export const anzahl = f => (f.jahr ? 1 : 0) + f.leute.length + (f.runde ? 1 : 0) + (f.art ? 1 : 0);
export function passt(e, f, runden) {
  const [j, m, t] = teile(e.at); if ((f.jahr && j !== f.jahr) || (f.monat && m !== f.monat) || (f.tag && t !== f.tag)) return false;
  if (f.leute.length && !e.people.some(p => f.leute.includes(p.name))) return false; if (f.art && artVon(e) !== f.art) return false;
  if (!f.runde) return true; const r = f.runde === 'ja' || f.runde === 'nein' ? runden : runden.filter(x => x.id === f.runde); return r.some(x => in_(x, e.at)) === (f.runde !== 'nein');
}
export const filtern = (log, f, runden) => log.filter(e => passt(e, f, runden));
/** Anzahl Drinks eines Eintrags: nur der Teil der gewählten Personen, ohne Auswahl alles */
export const teil = (e, leute) => leute.length ? e.people.filter(p => leute.includes(p.name)).reduce((s, p) => s + p.n, 0) : e.n;
/** Welche Jahre, Monate und Tage Einträge haben, neueste zuerst. Gibt es nur ein Jahr, sind dessen Monate gleich wählbar. */
export function zeiten(log, f) {
  const l = log.map(e => teile(e.at)), neu = x => [...new Set(x)].sort((a, b) => b - a), jahre = neu(l.map(x => x[0])), jahr = f.jahr || (jahre.length === 1 ? jahre[0] : '');
  return { jahre, jahr, monate: jahr ? neu(l.filter(x => x[0] === jahr).map(x => x[1])) : [], tage: jahr && f.monat ? neu(l.filter(x => x[0] === jahr && x[1] === f.monat).map(x => x[2])) : [] };
}
/** Neuer Filter nach einer Wahl. Nochmals dasselbe antippen hebt sie auf. */
export function waehle(f, k, id, jahr = f.jahr) {
  const x = +id, um = (a, b) => a === b ? '' : b;
  if (k === 'jahr') return { ...f, jahr: um(f.jahr, x), monat: '', tag: '' }; if (k === 'monat') { const m = um(f.monat, x); return { ...f, jahr: m ? jahr : f.jahr, monat: m, tag: '' }; } if (k === 'tag') return { ...f, tag: um(f.tag, x) };
  if (k === 'zeit') return { ...f, jahr: '', monat: '', tag: '' }; if (k === 'leute') return { ...f, leute: f.leute.includes(id) ? f.leute.filter(y => y !== id) : [...f.leute, id] };
  if (k === 'runde') { const r = um(f.runde, id); return { ...f, runde: r, ...(r && r !== 'ja' && r !== 'nein' ? { jahr: '', monat: '', tag: '' } : {}) }; } return { ...f, [k]: um(f[k], id) };
}
