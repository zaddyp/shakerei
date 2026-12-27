// Cocktail-Filter: Anlass, Essen, Geschmack, Stärke, Glas, «Möglich mit» und «Ohne». Reine Logik ohne DOM.
import { satisfies, slotMl, grams } from './logic.js';
import { DRINKS, tasteOf } from './drinks.js';
import { BIBEL } from './bibel.js';

const ABV = { spirit: 40, liqueur: 20, bitter: 25, wine: 16 }, EIGEN = { aperol: 11, angostura: 45, 'orange-bitters': 40, peychauds: 35, 'amaro-nonino': 35, cynar: 16.5, fernet: 39, gentian: 18, prosecco: 11, champagne: 12, 'red-wine': 13, 'triple-sec': 40, cointreau: 40, curacao: 40, maraschino: 32, 'chartreuse-green': 55, 'chartreuse-yellow': 43, benedictine: 40, drambuie: 40, absinthe: 60, pimms: 25, limoncello: 28, amaretto: 28, 'cherry-liqueur': 24, 'mint-liqueur': 24, cacao: 24 };
/** Geschätzter Alkohol eines Rezepts in Gramm, unabhängig vom Regal */
export const gramm = (r, index) => grams(r.slots.filter(s => !s.opt).map(s => ({ ml: slotMl(s), abv: EIGEN[s.ing] ?? ABV[index.get(s.ing)?.g] ?? 0 })));
export const ohneAlkohol = (r, index) => gramm(r, index) < .5;

export const STAERKE = [['ohne', 'Ohne Alkohol', g => g < .5], ['leicht', 'Leicht', g => g >= .5 && g < 14], ['mittel', 'Mittel', g => g >= 14 && g < 19], ['stark', 'Kräftig', g => g >= 19]];
export const AROMA = [['frisch', 'Frisch', /frisch|leicht(?! süss)|lang|spritzig/], ['sauer', 'Sauer', /sauer/], ['suess', 'Süss', /süss/], ['bitter', 'Bitter und herb', /bitter|herb/], ['fruchtig', 'Fruchtig', /frucht|beer|tropisch|orange|apfel/], ['wuerzig', 'Würzig und kräutrig', /würzig|kräut|minz|anis|malz/i], ['rauchig', 'Rauchig', /rauch/], ['cremig', 'Cremig', /crem|samt|seidig|luftig/], ['scharf', 'Scharf', /scharf/], ['kaffee', 'Kaffee', /kaffee|geröstet/i]];
export const OHNE = [['ei', 'Ei', ['egg-white']], ['milch', 'Milch', ['cream', 'cream-liqueur']], ['mandel', 'Mandeln und Nüsse', ['orgeat', 'amaretto', 'nut']], ['koffein', 'Koffein', ['coffee', 'espresso', 'coffee-liqueur', 'cola', 'tea']]];

/** Wozu ein Drink passt, eigene Varianten erben vom Original */
export const passtZu = r => String(BIBEL[r.id]?.a || DRINKS[r.id]?.a || (r.base && (BIBEL[r.base]?.a || DRINKS[r.base]?.a)) || '').split(' ').filter(Boolean);
export const leer = () => ({ passt: [], aroma: [], staerke: '', glas: '', mit: [], ohne: [] });
export const anzahl = f => f.passt.length + f.aroma.length + f.mit.length + f.ohne.length + !!f.staerke + !!f.glas;
const drin = (r, id, index) => r.slots.some(s => satisfies(index, s.ing, id) || satisfies(index, id, s.ing));
/** Alle Kriterien müssen zutreffen. */
export function trifft(r, f, index) {
  const p = passtZu(r), t = (tasteOf(r).length ? tasteOf(r) : tasteOf({ id: r.base })).join(' ');
  return f.passt.every(x => p.includes(x)) && f.aroma.every(x => AROMA.find(a => a[0] === x)[2].test(t)) && (!f.staerke || STAERKE.find(s => s[0] === f.staerke)[2](gramm(r, index))) && (!f.glas || r.glass === f.glas)
    && f.mit.every(id => drin(r, id, index)) && !f.ohne.some(x => { const l = OHNE.find(o => o[0] === x)[2]; return r.slots.some(s => !s.opt && l.includes(s.ing)); });
}
/** Verwandte Drinks: im Hintergrundtext genannt, sonst mit den meisten gemeinsamen Zutaten */
export function verwandt(r, all, n = 4) {
  const k = BIBEL[r.id] || DRINKS[r.id] || {}, text = [k.v, k.w, k.b, DRINKS[r.id]?.b].join(' '), mine = new Set(r.slots.map(s => s.ing));
  const hits = all.filter(x => x.id !== r.id && !x.own && text.includes(x.name)), rest = all.filter(x => x.id !== r.id && !x.own && !hits.includes(x)).map(x => { const s = new Set(x.slots.map(q => q.ing)), c = [...s].filter(i => mine.has(i)).length; return [x, c / (s.size + mine.size - c)]; }).filter(x => x[1] >= .4).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  return [...hits, ...rest].slice(0, n);
}
